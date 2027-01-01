// Look "carved book" (05_book_lover/STYLES.md): the whole film happens inside one thick open book. Pictures are cut into its pages, sheet by sheet, or stacked up out of them;
// every step one sees is one printed sheet. No drawings and no 3D models: a height field (how many sheets are cut away or piled up at a point) is drawn in one shader pass,
// a second pass looks at it from above: finds the sheet under every pixel, its shadow, the print on it. Anything that can be given as heights can become a scene.
// One meaning per colour: paper is white, red is the thing the sentence is about (the 21, then the nose).
import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender } from "remotion";
import type { Cue } from "../series/sfx";
import { PHRASES, SAY, SERIF, Voice, clamp, mix, phraseAt, ramp, rnd, serifLoaded, spring, useT } from "./common";

const W = 1080, H = 1920, FW = 960, FH = 1590; // the height field covers x -100..1180, y -100..2020 of the page
const QUAD = `#version 300 es
in vec2 a; out vec2 v; void main(){ v = a*0.5+0.5; gl_Position = vec4(a,0.,1.); }`;

// ---------------------------------------------------------------- pass 1: heights in sheets, 0 = the page, negative = cut away
const FIELD = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D sdf; uniform vec4 sdfBox; uniform float depth, morph, tt, noseK, blink, brow, smile; uniform vec2 look; uniform float cross_; uniform float punch[21];
float g2(vec2 p, vec2 s){ p/=s; return exp(-dot(p,p)); }
float number(vec2 p){
  vec2 uv=(p-sdfBox.xy)/sdfBox.zw; float h=0.;
  if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))) h=-clamp(texture(sdf,uv).r/2.5,0.,depth);
  for(int i=0;i<21;i++){ vec2 c=vec2(540.+float(i%7-3)*126.,1034.+float(i/7)*104.); float d=length(p-c); h=min(h,-clamp((38.-d)*1.1,0.,21.)*punch[i]); }
  return h;
}
float dark=0., red_=0.;
float face(vec2 p){
  vec2 u=(p-vec2(540.,765.))/455.; float x=u.x, y=u.y, ax=abs(x);
  float rim=(1.-length(u/vec2(1.03,1.25)))*455.;                 // inside the recess: positive
  float cut=-clamp(rim/3.4,0.,21.);
  float w=0.80-0.20*smoothstep(0.15,1.05,y);
  float e=1.-(x*x)/(w*w)-(y*y)/(1.08*1.08);
  float ear=0.30*sqrt(max(0.,1.-pow((ax-0.80)/0.105,2.)-pow((y+0.02)/0.20,2.))); ear-=0.10*g2(vec2(ax-0.80,y+0.02),vec2(0.05,0.11));
  if(e<=0.&&ear<=0.) return cut;
  float z=pow(max(e,0.),0.42)*0.66;
  z+=0.06*g2(vec2(ax-0.40,y-0.24),vec2(0.2,0.2));                 // cheeks
  z-=0.17*g2(vec2(ax-0.29,y+0.15),vec2(0.19,0.12));               // sockets
  vec2 b=vec2(ax-0.30,y+0.355+brow*0.075+0.30*(ax-0.30)*(ax-0.30)*4.-0.16*(ax-0.30)*brow);  // brows, thick
  z+=0.12*exp(-pow(b.y/0.055,2.))*smoothstep(0.26,0.16,abs(b.x));
  vec2 ey=vec2(ax-0.29,y+0.14); float lid=mix(1.,0.06,blink);
  float ball=1.-pow(ey.x/0.145,2.)-pow(ey.y/0.088,2.); z+=0.13*sqrt(max(ball,0.));
  float open=1.-pow(ey.x/0.128,2.)-pow(ey.y/(0.072*lid),2.);
  vec2 pu=vec2(x-sign(x)*0.29,y+0.14)-look*vec2(0.05,0.022)+vec2(sign(x)*cross_*0.055,0.); float pup=length(pu);
  if(open>0.&&blink<0.9){ z-=0.035; if(pup<0.064){ z-=0.30*smoothstep(0.064,0.05,pup); dark=1.; } }
  float m=noseK, ty=0.215+0.075*m, k=clamp((y+0.33)/(ty+0.33),0.,1.);  // the nose: one body from the brows to the tip, with a hump, and two wings
  float half_=mix(0.050+0.022*m,0.100+0.060*m,pow(k,1.5)), ridge=(0.10+0.24*k*k)+m*(0.34*sin(min(k*1.12,1.)*1.45)+0.16*exp(-pow((k-0.42)/0.17,2.)));
  float side=sqrt(max(0.,1.-pow(ax/(half_*1.35),2.))), endY=1.-smoothstep(ty-0.01,ty+0.085+0.035*m,y);
  float body=ridge*side*smoothstep(-0.37,-0.24,y)*sqrt(max(endY,0.));
  vec2 tq=vec2(x/(0.125+0.045*m),(y-ty+0.005)/(0.105+0.035*m)); float tip=(0.38+0.50*m)*sqrt(max(0.,1.-dot(tq,tq)));
  vec2 wq=vec2((ax-0.120-0.072*m)/(0.072+0.026*m),(y-ty-0.022)/(0.082+0.028*m)); float wing=(0.20+0.27*m)*sqrt(max(0.,1.-dot(wq,wq)));
  float nose=max(body,max(tip,wing)); red_=smoothstep(0.02,0.07,nose-0.10*(1.-min(m,1.))-0.06*max(m-1.,0.));
  float ly=y-0.560+0.34*smile*x*x; z+=0.10*g2(vec2(x,ly-0.062),vec2(0.155,0.042))+0.075*g2(vec2(ax-0.055,ly+0.045),vec2(0.10,0.030)); z-=0.17*g2(vec2(x,ly),vec2(0.235,0.015)); z-=0.05*g2(vec2(ax-0.245,ly),vec2(0.035,0.05));
  z+=0.08*g2(vec2(x,y-0.80),vec2(0.17,0.10));
  float hl=y+0.66-0.16*cos(x*3.2); float hair=smoothstep(0.03,-0.05,hl); z+=hair*(0.10+0.035*sin((x*1.0+sin(y*5.)*0.1)*62.));
  z+=nose;
  return max(cut,-21.+21.*max(z,ear));
}
void main(){
  vec2 p=vec2(v.x*1280.-100.,v.y*2120.-100.);
  float a=number(p), b=face(p), r=length(p-vec2(540.,700.));
  for(int i=0;i<2;i++){ float q=r-(tt-(i==0?1.55:3.12))*(i==0?1250.:1500.); a+=(i==0?5.:3.)*exp(-pow(q/70.,2.))*step(0.,q+400.)*step(r,1400.); }
  float k=clamp(morph*1.7-r/1300.,0.,1.); k=k*k*(3.-2.*k);
  float h=mix(a,b,k);
  vec2 q=abs(p-vec2(544.,960.))-vec2(506.,900.); float out_=max(q.x,q.y);           // the page's own edge; below it the block of sheets shows a little
  if(out_>0.) h=out_<26.? -out_*0.9 : -60.;
  o=vec4(h,dark*step(0.5,k),red_*k,1.);
}`;

// ---------------------------------------------------------------- pass 2: the book from above
const VIEW = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D f, ink; uniform vec2 eye, foc; uniform float zoom, redUp, tt, redFloor;
const float DZ=12.5, ZC=2500.; const vec2 L=vec2(-0.62,-0.78);
float hf(vec2 p){ return texture(f,(p+100.)/vec2(1280.,2120.)).r; }
float hash(float n){ return fract(sin(n*91.7)*4375.85); }
float n2(vec2 p){ vec2 i=floor(p),q=fract(p); q=q*q*(3.-2.*q); float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),b=fract(sin(dot(i+vec2(1,0),vec2(127.1,311.7)))*43758.5),c=fract(sin(dot(i+vec2(0,1),vec2(127.1,311.7)))*43758.5),d=fract(sin(dot(i+vec2(1,1),vec2(127.1,311.7)))*43758.5); return mix(mix(a,b,q.x),mix(c,d,q.x),q.y); }
void main(){
  vec2 s=vec2(v.x*1080.,(1.-v.y)*1920.), P=(s-vec2(540.,800.))/zoom+foc; // what the eye sees on the plane of the page
  float lay=-99.; vec2 q=P;
  for(int i=18;i>=-24;i--){ float z=float(i)*DZ; vec2 c=P-(P-eye)*z/ZC; if(hf(c)>=float(i)){ lay=float(i); q=c; break; } }
  vec3 col; float z=lay*DZ, sh=0., ao=0.;
  bool table=lay<-30.; if(table){ z=-25.*DZ; q=P-(P-eye)*z/ZC; }
  float here=table?-25.:lay;
  for(int i=0;i<22;i++){ float t=3.+pow(float(i)/21.,1.7)*330.; vec2 c=q+L*t; float up=floor(hf(c))*DZ-(z+t*0.62); if(hf(c)>-40.) sh=max(sh,clamp(up/(5.+t*0.16),0.,1.)); }
  for(int i=0;i<16;i++){ float a=float(i)*2.39996, r=8.+float(i)*6.5; float d=(hf(q+vec2(cos(a),sin(a))*r)-here)*DZ; if(d<600.) ao+=clamp(d/(r*1.6),0.,1.); }
  ao/=16.;
  if(table){ float w=n2(q*vec2(0.9,0.06))*0.5+n2(q*vec2(0.06,0.9))*0.5; col=mix(vec3(.055,.16,.165),vec3(.085,.225,.225),w); }
  else {
    float j=hash(here+40.);
    col=mix(vec3(.965,.935,.87),vec3(.92,.83,.69),clamp(-here/21.,0.,1.)*0.85)*(0.975+0.035*j);
    vec2 tx=(q+vec2((60.*hash(here*3.1)-30.)*step(.5,abs(here)),(hash(here*7.3)-.5)*900.*step(.5,abs(here))))/vec2(1080.,1920.);
    float i_=texture(ink,fract(tx)).r*smoothstep(64.,86.,q.x)*smoothstep(1014.,996.,q.x);
    float red=max(redFloor*smoothstep(-15.,-20.,here), redUp*texture(f,(q+100.)/vec2(1280.,2120.)).b);
    col=mix(col,vec3(.80,.155,.085)*(0.94+0.1*j),red);
    col*=1.-i_*(here>-0.5&&here<0.5?0.50:0.24)*(1.-0.6*red);
    col=mix(col,vec3(.13,.07,.07),texture(f,(q+100.)/vec2(1280.,2120.)).g*0.92);
    col*=1.-0.35*exp(-max(q.x-38.,0.)/30.);
    col*=0.97+0.05*n2(q*0.45)+0.02*n2(q*2.1);
    vec2 e=vec2(2.2,0.); vec2 gr=vec2(hf(q+e.xy)-hf(q-e.xy),hf(q+e.yx)-hf(q-e.yx))/4.4; float gl=length(gr);
    float d=(hf(q)-here)/max(gl,1e-3); if(gl>0.004){ float ed=smoothstep(3.0,0.4,d); float lit=dot(normalize(gr),-L); col*=1.+ed*(0.16*lit+0.02); }
  }
  float shade=(1.-0.60*sh)*(1.-0.85*ao);
  col*=mix(vec3(.50,.40,.42),vec3(1.06,1.03,.98),shade);
  float vg=length((s-vec2(540.,800.))/vec2(1000.,1400.)); col*=1.-0.30*smoothstep(.45,1.15,vg);
  o=vec4(pow(clamp(col,0.,1.),vec3(.94)),1.);
}`;

// ---------------------------------------------------------------- textures
// distance to the outline of a text, in page px, positive inside (exact transform after Felzenszwalb)
const sdfOf = (paint: (x: CanvasRenderingContext2D) => void, w: number, h: number) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d")!; paint(x);
  const a = x.getImageData(0, 0, w, h).data, INF = 1e12;
  const edt = (g: Float64Array) => {
    const one = (get: (i: number) => number, set: (i: number, d: number) => void, n: number) => {
      const v = new Int32Array(n), z = new Float64Array(n + 1), fv = new Float64Array(n); for (let i = 0; i < n; i++) fv[i] = get(i);
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < n; q++) { let s = 0; do { const r = v[k]; s = (fv[q] - fv[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; set(q, fv[v[j]] + (q - v[j]) ** 2); }
    };
    for (let i = 0; i < w; i++) one((j) => g[j * w + i], (j, d) => { g[j * w + i] = d; }, h);
    for (let j = 0; j < h; j++) one((i) => g[j * w + i], (i, d) => { g[j * w + i] = d; }, w);
    return g;
  };
  const inn = new Float64Array(w * h), out = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) { const on = a[i * 4 + 3] > 127; inn[i] = on ? INF : 0; out[i] = on ? 0 : INF; }
  edt(inn); edt(out);
  const f = new Float32Array(w * h); for (let i = 0; i < w * h; i++) f[i] = Math.sqrt(inn[i]) - Math.sqrt(out[i]);
  return f;
};
// Hovhannes Tumanyan, the beginning of «Քաջ Նազարը» (1912), as the print on the sheets
const PRINT = "Լինում է, չի լինում մի խեղճ մարդ, անունը Նազար։ Էս Նազարը մի անշնորհք ու ալարկոտ մարդ է լինում։ Էնքան էլ վախկոտ, էնքան էլ վախկոտ, որ մենակ ոտը ոտի առաջ չէր դնիլ, թեկուզ սպանեիր։ Օրը մինչև իրիկուն կնկա կողքը կտրած՝ նրա հետ էլ դուրս էր գնում, նրա հետ էլ տուն գալի։ Դրա համար էլ անունը դնում են Վախկոտ Նազար։";
const inkCanvas = () => {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.fillStyle = "#fff"; x.font = `500 22px ${SERIF}`;
  const words = PRINT.split(" "); let n = 0;
  for (let y = 40; y < H - 8; y += 35) {
    const line: string[] = []; let w = 0; const indent = rnd(y) < 0.1 ? 50 : 0;
    for (;;) { const s = words[n % words.length], sw = x.measureText(s).width; if (w + sw + line.length * 8 > 880 - indent) break; line.push(s); w += sw; n++; }
    const gap = (880 - indent - w) / Math.max(1, line.length - 1); let px = 100 + indent; for (const s of line) { x.fillText(s, px, y); px += x.measureText(s).width + gap; }
  }
  return c;
};

type GL = { gl: WebGL2RenderingContext; field: WebGLProgram; view: WebGLProgram; fb: WebGLFramebuffer; tf: WebGLTexture; ts: WebGLTexture; ti: WebGLTexture };
const SB = { w: 1000, h: 680, x: 40, y: 262 };
const setup = (cv: HTMLCanvasElement): GL => {
  const gl = cv.getContext("webgl2", { preserveDrawingBuffer: true, antialias: false })!; if (!gl) throw new Error("no webgl2");
  if (!gl.getExtension("EXT_color_buffer_float")) throw new Error("no float targets");
  const prog = (fs: string) => {
    const p = gl.createProgram()!;
    for (const [ty, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fs]] as const) { const s = gl.createShader(ty)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader"); gl.attachShader(p, s); }
    gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link"); return p;
  };
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (fill: () => void, wrap: number) => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); fill(); for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, x); return t; };
  const tf = tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, FW, FH, 0, gl.RGBA, gl.HALF_FLOAT, null), gl.CLAMP_TO_EDGE);
  const d = sdfOf((x) => { x.font = `900 830px ${SERIF}`; x.textAlign = "center"; x.letterSpacing = "-4px"; x.fillText("21", SB.w / 2, 640); }, SB.w, SB.h);
  const ts = tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, SB.w, SB.h, 0, gl.RED, gl.FLOAT, d), gl.CLAMP_TO_EDGE);
  const ti = tex(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, inkCanvas()), gl.REPEAT);
  const fb = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tf, 0);
  return { gl, field: prog(FIELD), view: prog(VIEW), fb, tf, ts, ti };
};

const draw = (g: GL, t: number, own?: { data: Float32Array; eye: number[]; zoom: number }) => {
  const { gl } = g;
  const set = (p: WebGLProgram, u: Record<string, number | number[]>) => { gl.useProgram(p); for (const [k, x] of Object.entries(u)) { const l = gl.getUniformLocation(p, k); if (typeof x === "number") gl.uniform1f(l, x); else if (x.length === 2) gl.uniform2fv(l, x); else if (x.length === 4) gl.uniform4fv(l, x); else gl.uniform1fv(l, x); } };
  const bind = (p: WebGLProgram, names: [string, WebGLTexture][]) => names.forEach(([n, tx], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(gl.getUniformLocation(p, n), i); });
  const morph = ramp(t, SAY.ask - 0.25, 1.15), nose = spring(t, SAY.nose - 0.06, 8.5, 0.36);
  const punch = Array.from({ length: 21 }, (_, i) => (i < 4 ? 1 : ramp(t, 0.08 + (i - 4) * 0.078, 0.1)));
  const bl = (at: number) => Math.max(0, 1 - Math.abs(t - at) / 0.1), blink = Math.min(1, bl(5.25) + bl(6.93) + bl(8.45));
  const look = t < 5.35 ? [0, 0] : t < SAY.nose ? [mix(0, -0.9, ramp(t, 5.35, 0.18)) + mix(0, 1.8, ramp(t, 5.95, 0.2)), 0] : [mix(0.9, 0, ramp(t, SAY.nose, 0.15)) , mix(0, 0.9, ramp(t, SAY.nose + 0.45, 0.25))];
  if (own) { gl.bindTexture(gl.TEXTURE_2D, g.tf); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, FW, FH, 0, gl.RGBA, gl.FLOAT, own.data); }
  else {
  gl.bindFramebuffer(gl.FRAMEBUFFER, g.fb); gl.viewport(0, 0, FW, FH);
  set(g.field, { sdfBox: [SB.x, SB.y, SB.w, SB.h], depth: mix(16, 21, ramp(t, 0, 1.35)), morph, tt: t, noseK: nose, cross_: 1.15 * ramp(t, SAY.nose + 0.42, 0.22) * (1 - ramp(t, 8.45, 0.15)), blink, brow: ramp(t, 4.5, 0.3) + 0.6 * nose, smile: 0.2 + 0.8 * ramp(t, 7.8, 0.5), look, "punch[0]": punch });
  bind(g.field, [["sdf", g.ts]]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
  const a = 0.5 * t - 1.1;
  set(g.view, { eye: own?.eye ?? [540 + 760 * Math.sin(a), 820 + 380 * Math.cos(a * 0.8)], foc: [540, own ? 860 : 800 - 18 * ramp(t, SAY.nose, 0.6)], zoom: own?.zoom ?? 1.0 + 0.045 * (t / 9.6) + 0.05 * ramp(t, SAY.nose - 0.1, 0.5), redUp: own ? 1 : ramp(t, SAY.nose - 0.05, 0.2), redFloor: 1, tt: t });
  bind(g.view, [["f", g.tf], ["ink", g.ti]]); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
};

// ---------------------------------------------------------------- captions: lines cut out of a book and laid on the page
const Strips: React.FC = () => {
  const t = useT(), p = phraseAt(t); if (!p) return null;
  const n = PHRASES.indexOf(p), rows: (typeof p.words)[] = []; let len = 99;
  for (const w of p.words) { if (len + w.w.length > 19) { rows.push([]); len = 0; } rows[rows.length - 1].push(w); len += w.w.length + 1; }
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 1352, textAlign: "center" }}>
      {rows.map((r, i) => {
        const k = spring(t, p.from + 0.02 + i * 0.07, 14, 0.7), tilt = (rnd(n * 7 + i) - 0.5) * 3.2, cut = (j: number) => (rnd(n * 31 + i * 7 + j) * 7).toFixed(1);
        return (
          <div key={i} style={{ marginTop: i ? 6 : 0, transform: `translateY(${(1 - k) * 120}px) rotate(${tilt + (1 - k) * 8}deg)`, opacity: clamp(k * 3), filter: "drop-shadow(0 9px 7px rgba(40,16,10,0.55))" }}>
            <span style={{ display: "inline-block", padding: "4px 34px 12px", background: "linear-gradient(180deg,#FFFCF4,#F3EAD8)", clipPath: `polygon(0 ${cut(1)}px, 34% ${cut(2)}px, 70% ${cut(3)}px, 100% ${cut(4)}px, calc(100% - ${cut(5)}px) 100%, 60% calc(100% - ${cut(6)}px), 0.6% calc(100% - ${cut(7)}px))`, fontFamily: SERIF, fontWeight: 800, fontStretch: "88%", fontSize: 76, lineHeight: 1.16, color: "#2A1A16", whiteSpace: "nowrap" }}>
              {r.map((w, j) => <span key={j} style={{ color: t >= w.at - 0.03 ? "#C22A14" : "#2A1A16", marginLeft: j ? 21 : 0 }}>{w.w}</span>)}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const CUES: Cue[] = [{ t: 0.05, name: "tick" }, { t: 0.4, name: "tick" }, { t: 0.75, name: "tick" }, { t: 1.1, name: "tick" }, { t: 1.5, name: "thud", gain: 0.3 }, { t: 3.1, name: "thud", gain: 0.16 }, { t: SAY.ask - 0.35, name: "swish", gain: 0.3 }, { t: SAY.nose - 0.02, name: "pop", gain: 0.4 }, { t: 7.85, name: "ding", gain: 0.2 }];

export const Carved: React.FC = () => {
  const t = useT(), ref = useRef<HTMLCanvasElement>(null), g = useRef<GL | null>(null);
  const [ready, setReady] = useState(false), [wait] = useState(() => delayRender("carved book"));
  useLayoutEffect(() => { serifLoaded.then(() => document.fonts.load(`900 100px BookSerif`, "21ա")).then(() => { g.current = setup(ref.current!); setReady(true); continueRender(wait); }).catch((e) => cancelRender(e)); }, [wait]);
  useLayoutEffect(() => { if (ready && g.current) draw(g.current, t); }, [ready, t]);
  return (<AbsoluteFill style={{ background: "#0E2A2A" }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /><Strips /><Voice cues={CUES} /></AbsoluteFill>);
};

// ---------------------------------------------------------------- three more pictures of the film as stills (house, shoes, 66): the heights come from plain 2D drawings, blown up by
// their distance transform. This is the way a full film would be made: draw a silhouette, say how high and how round it is.
type Sh = { d: string; h: number; round: number; base?: number; red?: boolean; cut?: boolean }; // h: sheets above `base`; round: px over which it rises
const fieldOf = (shapes: Sh[]) => {
  const k = FW / 1280, out = new Float32Array(FW * FH * 4), box = { x0: 38, x1: 1050, y0: 60, y1: 1860 };
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = i / k - 100, y = j / k - 100, q = Math.max(Math.abs(x - 544) - 506, Math.abs(y - 960) - 900); out[(j * FW + i) * 4] = q > 0 ? (q < 26 ? -q * 0.9 : -60) : 0; }
  for (const s of shapes) {
    const f = sdfOf((c) => { c.scale(k, k); c.translate(100, 100); c.fill(new Path2D(s.d)); }, FW, FH);
    for (let n = 0; n < FW * FH; n++) { if (f[n] <= 0) continue; const x = (n % FW) / k - 100, y = Math.floor(n / FW) / k - 100; if (x < box.x0 || x > box.x1 || y < box.y0 || y > box.y1) continue;
      const u = clamp(f[n] / k / s.round), z = s.cut ? out[n * 4] - s.h * u : (s.base ?? -21) + s.h * Math.sqrt(1 - (1 - u) * (1 - u)); if (s.cut) out[n * 4] = Math.max(-21, z); else if (z > out[n * 4] || (s.base ?? -21) + s.h > out[n * 4]) { out[n * 4] = Math.max(out[n * 4], z); out[n * 4 + 2] = s.red ? 1 : 0; } }
  }
  return out;
};
const SHOE = (x: number, y: number, k: number) => { const p = (a: number, b: number) => `${x + a * k} ${y + b * k}`; return {
  sole: `M${p(-250, 92)} C${p(-262, 132)} ${p(-240, 150)} ${p(-200, 150)} L${p(228, 150)} C${p(286, 150)} ${p(290, 104)} ${p(270, 84)} L${p(-240, 84)}Z`,
  top: `M${p(-240, 100)} C${p(-250, 20)} ${p(-236, -90)} ${p(-214, -150)} C${p(-150, -128)} ${p(-96, -130)} ${p(-54, -156)} C${p(-20, -90)} ${p(40, -44)} ${p(120, -24)} C${p(214, -4)} ${p(276, 30)} ${p(272, 100)}Z`,
  lace: [0, 1, 2, 3].map((i) => `M${p(-58 + i * 40, -98 + i * 28)} L${p(-4 + i * 40, -130 + i * 28)} L${p(8 + i * 40, -112 + i * 28)} L${p(-46 + i * 40, -80 + i * 28)}Z`).join(""),
  cuff: `M${p(-206, -136)} C${p(-150, -112)} ${p(-100, -114)} ${p(-62, -138)} C${p(-96, -96)} ${p(-160, -92)} ${p(-206, -136)}Z` }; };
const rect = (x: number, y: number, w: number, h: number, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
const arch = (x: number, y: number, w: number, h: number) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
const MORE: (() => Sh[])[] = [
  () => [{ d: rect(96, 210, 890, 1080, 60), h: 21, round: 80, cut: true }, { d: "M150 1250V690L540 400L930 690V1250Z", h: 13, round: 10 }, { d: "M110 700L540 350L970 700L930 740L540 440L150 740Z", h: 20, round: 26 }, { d: rect(740, 400, 74, 190), h: 17, round: 8 },
    ...[0, 1].flatMap((r) => [0, 1, 2].map((c): Sh => ({ d: r === 1 && c === 1 ? arch(470, 960, 140, 290) : arch(215 + c * 245, 690 + r * 270, 160, 180), h: r === 1 && c === 1 ? 21 : 9, round: 6, cut: true }))), { d: "M496 1250V1040A44 44 0 0 1 584 1040V1250Z", h: 12, round: 14, red: true }, { d: rect(450, 1236, 180, 20), h: 18, round: 6 }],
  () => { const a = SHOE(470, 560, 1.18), b = SHOE(610, 1010, 1.18); return [{ d: rect(96, 260, 890, 1030, 70), h: 21, round: 80, cut: true }, { d: a.top, h: 15, round: 90 }, { d: a.sole, h: 17, round: 16 }, { d: a.lace, h: 18, round: 8 }, { d: a.cuff, h: 9, round: 12, cut: true }, { d: b.top, h: 22, round: 95, red: true }, { d: b.sole, h: 23, round: 16 }, { d: b.lace, h: 26, round: 8 }, { d: b.cuff, h: 10, round: 12, cut: true }]; },
  () => Array.from({ length: 84 }, (_, i): Sh => { const x = 120 + (i % 12) * 77, y = 1010 - 0 + Math.floor(i / 12) * 0, r = Math.floor(i / 12), cy = 360 + r * 128, q = rect(x - 30, cy - 46, 60, 92, 14); void y; return i < 21 ? { d: q, h: 7, round: 12, cut: true } : i === 65 ? { d: q, h: 17, round: 24, base: 0, red: true } : i < 65 ? { d: q, h: 14, round: 24, cut: true } : { d: q, h: 2, round: 6, cut: true }; }),
];
export const CarvedMore: React.FC = () => {
  const t = useT(), i = Math.min(MORE.length - 1, Math.floor(t)), ref = useRef<HTMLCanvasElement>(null), g = useRef<GL | null>(null), [ready, setReady] = useState(false), [wait] = useState(() => delayRender("carved stills"));
  useLayoutEffect(() => { serifLoaded.then(() => { g.current = setup(ref.current!); setReady(true); continueRender(wait); }).catch((e) => cancelRender(e)); }, [wait]);
  useLayoutEffect(() => { if (ready && g.current) draw(g.current, 0, { data: fieldOf(MORE[i]()), eye: [1150, 300], zoom: 1.02 }); }, [ready, i]);
  return <AbsoluteFill style={{ background: "#0E2A2A" }}><canvas ref={ref} width={W} height={H} style={{ width: W, height: H }} /></AbsoluteFill>;
};
