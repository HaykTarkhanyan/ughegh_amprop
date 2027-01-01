// Light on a real photograph: night, a lamp that moves, cracks that shine, single stones that light up, lava that fills a valley, all in one program for the graphics chip.
// A photo comes with a depth map, so the camera can lean a little to the side and the near stones move more than the far ones. First used in stone_symphony;
// the maps (depth, which stone is which, the cracks, how high the ground is) are made by tools/non_essential/stone_assets.py.
// `Crust` is the same idea without a photo: a skin of lava seen from above, whose net of cracks grows and gets more regular. Its stones are known in TypeScript too (`cell`, `corner`), for lines drawn over it.
import React, { useEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { cancelRender, continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";

export type P2 = [number, number];
export const CX = 540, CY = 800; // where the point looked at stands on the page
// c: the point of the photo (in its pixels) at CX, CY; z: page pixels for one photo pixel; par: how far (photo pixels) the camera leans; piv: the depth that stays where it is
export type RockView = { c: P2; z: number; par?: P2; piv?: number };
export const onPage = (v: RockView, q: P2, d = v.piv ?? 0.5): P2 => { const p = v.par ?? [0, 0], k = d - (v.piv ?? 0.5); return [CX + (q[0] - p[0] * k - v.c[0]) * v.z, CY + (q[1] - p[1] * k - v.c[1]) * v.z]; };

const COMMON = `
precision highp float; varying vec2 vUv; uniform float uT; uniform float uA;
// whole numbers only: the usual fract(p*123.34) is rounded differently from chip to chip, and on Colab's T4 single tiles of the noise jumped (1 January 2027)
float h21(vec2 p){ uvec2 q=uvec2(ivec2(floor(p+.5)))*uvec2(1597334673u,3812015801u); uint n=(q.x^q.y)*1597334673u; n^=n>>15; return float(n&0xffffffu)/16777215.; }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return s; }
vec3 lava(vec2 p,float t){ vec2 q=vec2(fbm(p+.10*t),fbm(p+5.2-.08*t)); float f=fbm(p*1.3+2.2*q+vec2(.0,.06*t));
  vec3 c=mix(vec3(.10,.008,.002),vec3(.85,.10,.006),smoothstep(.30,.56,f)); return mix(c,vec3(1.25,.62,.12),smoothstep(.56,.80,f)); }
vec3 toPage(vec3 c){ c=c*(1.+c*.12)/(1.+c*.55); return pow(clamp(c*1.28,0.,1.),vec3(1./2.2)); }
`;
const VERT = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }";

const ROCK = COMMON + `
uniform sampler2D uPhoto,uDepth,uId,uLine,uElev,uLit; uniform vec2 uSize,uC,uPar; uniform float uZ,uPiv,uRel,uNight,uAmb,uSat,uHot,uLineK,uWarm,uLevel,uCool,uWater,uFloor,uFlat;
uniform vec4 uSpot,uWave; uniform vec3 uSpotCol;
vec2 at(vec2 q){ return vec2(q.x/uSize.x,1.-q.y/uSize.y); }
float dep(vec2 q){ return texture2D(uDepth,at(q)).r; }
void main(){
  vec2 sp=vec2(vUv.x*1080.,(1.-vUv.y)*1920.), p=uC+(sp-vec2(${CX}.,${CY}.))/uZ, q=p;
  for(int i=0;i<8;i++) q=mix(q,p+uPar*(dep(q)-uPiv),.75);
  vec2 uv=at(q); vec3 c=pow(texture2D(uPhoto,uv).rgb,vec3(2.2)); float L=dot(c,vec3(.3,.6,.1));
  vec3 n=normalize(vec3((texture2D(uDepth,uv).gb*2.-1.)*uRel,1.)); // the map holds depth in red, which way the stone faces in green and blue
  vec3 day=mix(vec3(L),c,uSat), base=mix(day,mix(c,vec3(L)*vec3(.46,.66,1.10),.78)*uAmb,uNight);
  // the lamp: a warm spot near the stone
  vec3 ld=vec3((uSpot.xy-q)/uSpot.z,.5); base+=mix(vec3(L),c,.8)*uSpotCol*exp(-dot(ld.xy,ld.xy)*1.7)*(.25+1.25*max(0.,dot(n,normalize(ld))))*uSpot.w;
  // single stones
  float id=floor(texture2D(uId,uv).r*255.+.5); vec4 l=texture2D(uLit,vec2((id+.5)/256.,.5)); base+=(c*3.4+.045)*pow(l.rgb,vec3(2.2))*l.a*1.6*step(.5,id);
  // the cracks: white as a drawn line, orange as heat
  vec2 ln=texture2D(uLine,uv).rg; float wv=1.-smoothstep(uWave.z-uWave.w,uWave.z,distance(q,uWave.xy));
  base+=mix(vec3(.80,.90,1.),vec3(1.1,.26,.03),uWarm)*(ln.r*1.5+ln.g*mix(.16,.75,uWarm))*uLineK*wv;
  if(uHot>.001) base=mix(base,lava(q/210.,uT)*(.5+1.6*sqrt(L)),uHot);
  // a valley that fills: everything lower than uLevel lies under the lava (uCool: its skin), or under what is left of it while the river cuts (uWater)
  if(uLevel>.001){
    float el=texture2D(uElev,uv).r, far=max(q.y-430.,30.), nz=(fbm(vec2(q.x/90.,q.y/60.))-.5)*(1.-uFlat*.6), lv=uLevel+nz*.05*(1.-step(.985,uLevel));
    vec2 f=mix(vec2((q.x-960.)/far*3.2,2600./far),q/26.,uFlat); // seen from the other rim, or on a map straight from above
    float cov=smoothstep(.012,-.012,el-lv)*step(el,.995);
    vec3 molten=lava(f*1.15+vec2(0.,-.10*uT),uT)*1.25, skin=mix(vec3(.018,.02,.026),vec3(.075,.078,.086),fbm(f*5.))*(.8+.5*fbm(f*1.3));
    float veins=smoothstep(.06,.0,abs(fbm(f*2.3+7.)-.5))*(1.-uCool); vec3 top=mix(molten,skin,smoothstep(0.,1.,uCool*1.25-.25*fbm(f*2.)))+vec3(1.,.22,.02)*veins*.5;
    float rip=fbm(vec2(f.x*9.,f.y*13.+uT*2.4)), bed=abs(f.x-(1.15+.85*sin(f.y*1.9+.4)+.25*sin(f.y*4.7))); vec3 wat=mix(vec3(.02,.12,.22),vec3(.45,.85,1.1),pow(rip,2.2)*1.6); top=mix(top*1.25,wat,uWater*smoothstep(.62,.48,bed)); top+=vec3(.05,.16,.24)*uWater*exp(-max(0.,bed-.48)*4.)*.6;
    float hot=(1.-uCool)*(1.-uWater); base+=vec3(1.,.27,.05)*(.10+2.6*L)*exp(-max(0.,el-lv)*6.5)*(1.-cov)*step(el,.995)*hot*1.3*(1.-uFlat);
    base=mix(base,top,cov);
    if(uFlat>.5&&hot>.01){ float g=0.; for(int i=0;i<12;i++){ float a=float(i)*.5236; for(int j=1;j<=3;j++){ float e2=texture2D(uElev,at(q+vec2(cos(a),sin(a))*float(j)*11.)).r; g+=step(e2,lv)*step(e2,.99)/float(j); } } base+=vec3(1.,.26,.04)*g*.030*(1.-cov)*hot; } // its glow on the land
  }
  base*=mix(1.,smoothstep(1500.,1180.,sp.y)*.94+.06,uFloor); // dark under the captions
  base*=smoothstep(uSize.y-4.,uSize.y-260.,q.y)*smoothstep(-4.,90.,q.y)*smoothstep(-2.,10.,q.x)*smoothstep(uSize.x+2.,uSize.x-10.,q.x); // and where the photo ends
  gl_FragColor=vec4(toPage(base),uA);
}`;

// ---------------------------------------------------------------- the skin of lava from above: stones are the cells round points of a six-sided lattice, moved by `mess`
export const N = 32;
const OFF = Array.from({ length: N * N }, (_, i) => [random(`rl-x${i}`) - 0.5, random(`rl-y${i}`) - 0.5] as P2);
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const site = (i: number, j: number, mess: number): P2 => { const o = OFF[mod(j, N) * N + mod(i, N)]; return [i + j * 0.5 + o[0] * mess, j * 0.8660254 + o[1] * mess]; };
const circum = (a: P2, b: P2, c: P2): P2 => { const bx = b[0] - a[0], by = b[1] - a[1], cx = c[0] - a[0], cy = c[1] - a[1], d = 2 * (bx * cy - by * cx), b2 = bx * bx + by * by, c2 = cx * cx + cy * cy; return [a[0] + (cy * b2 - by * c2) / d, a[1] + (bx * c2 - cx * b2) / d]; };
// where the three stones (i,j), (i+1,j), (i,j+1) meet (up) or (i+1,j+1), (i+1,j), (i,j+1) (down)
export const corner = (i: number, j: number, up: boolean, mess: number): P2 => up ? circum(site(i, j, mess), site(i + 1, j, mess), site(i, j + 1, mess)) : circum(site(i + 1, j + 1, mess), site(i + 1, j, mess), site(i, j + 1, mess));
// the six corners of a stone, in order
export const cell = (i: number, j: number, mess: number): P2[] => [corner(i, j, true, mess), corner(i - 1, j, false, mess), corner(i - 1, j, true, mess), corner(i - 1, j - 1, false, mess), corner(i, j - 1, true, mess), corner(i, j - 1, false, mess)];
// u: lattice units; z: page pixels for one unit
export type CrustView = { c: P2; z: number };
export const onCrust = (v: CrustView, q: P2): P2 => [CX + (q[0] - v.c[0]) * v.z, CY + (q[1] - v.c[1]) * v.z];

const CRUST = COMMON + `
uniform sampler2D uOff; uniform vec2 uC; uniform float uZ,uMess,uGrow,uOpen,uHeat,uSkin,uGlow,uFloor; uniform vec2 uFrom;
vec2 st(vec2 k){ vec2 o=texture2D(uOff,(mod(k,${N}.)+.5)/${N}.).rg-.5; return vec2(k.x+k.y*.5,k.y*.8660254)+o*uMess; }
void main(){
  vec2 sp=vec2(vUv.x*1080.,(1.-vUv.y)*1920.), p=uC+(sp-vec2(${CX}.,${CY}.))/uZ; vec2 k0=vec2(0.); k0.y=floor(p.y/.8660254+.5); k0.x=floor(p.x-k0.y*.5+.5);
  float best=9.; vec2 bk=k0,br=vec2(0.); for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 k=k0+vec2(float(i),float(j)),r=st(k)-p; float d=dot(r,r); if(d<best){ best=d; bk=k; br=r; } }
  float ed=9.; vec2 en=vec2(0.); for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ if(i==0&&j==0) continue; vec2 k=bk+vec2(float(i),float(j)),r=st(k)-p,m=r-br; float l=length(m),d=dot(.5*(br+r),m/l); if(d<ed){ ed=d; en=m/l; } }
  // the cracks run outwards from uFrom, each in its own time
  float when=distance(p,uFrom)*.16+.55*fbm(p*.9+3.)+.25*vn(p*3.1), on=smoothstep(0.,.22,uGrow*2.2-when), w=uOpen*on*(.75+.5*fbm(p*6.));
  float crack=smoothstep(w,w*.55,ed)*step(.0005,w), rnd=h21(mod(bk,97.)+.5);
  float tex=fbm(p*5.5)*.55+fbm(p*21.)*.45; vec3 stone=mix(vec3(.035,.037,.044),vec3(.20,.195,.19),tex)*mix(.95,.72+.5*rnd,on);
  vec3 nn=normalize(vec3(-en*smoothstep(.16,.0,ed-w)*.9*on+(vec2(fbm(p*9.),fbm(p*9.+4.))-.47)*.9,1.)); stone*=.55+1.1*max(0.,dot(nn,normalize(vec3(-.5,-.75,.9))));
  vec3 melt=lava(p*1.05+vec2(0.,.03*uT),uT); float plates=smoothstep(-.18,.22,uSkin*1.5-fbm(p*1.7+.02*uT)-.25); vec3 top=mix(melt,stone,plates)+vec3(1.,.30,.05)*(1.-plates)*plates*2.2; // the rim of a plate glows
  top+=vec3(.9,.16,.02)*uHeat*plates*(.05+.22*smoothstep(.35,.0,ed)*on); // still hot below
  vec3 deep=mix(vec3(.004),lava(p*2.6,uT)*1.5,uHeat); vec3 c=mix(top,deep,crack);
  c+=vec3(1.,.25,.03)*uHeat*on*exp(-ed*16.)*.55*(1.-crack)+vec3(.85,.93,1.)*uGlow*on*(smoothstep(.030,.004,ed)*1.2+exp(-ed*15.)*.16);
  c*=mix(1.,smoothstep(1500.,1180.,sp.y)*.94+.06,uFloor); gl_FragColor=vec4(toPage(c),uA);
}`;

// ---------------------------------------------------------------- putting it on the page
const files = new Map<string, THREE.Texture>();
const black = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); black.needsUpdate = true;
const offTex = (() => { const d = new Uint8Array(N * N * 4); OFF.forEach((o, i) => { d[4 * i] = Math.round((o[0] + 0.5) * 255); d[4 * i + 1] = Math.round((o[1] + 0.5) * 255); d[4 * i + 3] = 255; o[0] = d[4 * i] / 255 - 0.5; o[1] = d[4 * i + 1] / 255 - 0.5; }); const t = new THREE.DataTexture(d, N, N); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
// every picture is loaded before the first frame; maps of numbers are not smoothed
export const usePictures = (list: string[], exact: string[] = []): boolean => {
  const all = [...list, ...exact], [ok, set] = useState(() => all.every((f) => files.has(f)));
  useEffect(() => {
    if (ok) return;
    const h = delayRender("the photographs and their maps"), L = new THREE.TextureLoader();
    Promise.all(all.map((f) => L.loadAsync(staticFile(f)).then((t) => { t.colorSpace = THREE.NoColorSpace; if (exact.includes(f)) { t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; } else t.anisotropy = 8; files.set(f, t); })))
      .then(() => { set(true); continueRender(h); }).catch((e) => cancelRender(e));
  }, []);
  return ok;
};
const Quad: React.FC<{ frag: string; u: Record<string, unknown>; order: number }> = ({ frag, u, order }) => {
  const m = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms: Object.fromEntries(Object.keys(u).map((k) => [k, { value: u[k] }])), transparent: true, depthTest: false, depthWrite: false }), [frag]);
  for (const k of Object.keys(u)) m.uniforms[k].value = u[k];
  return <mesh frustumCulled={false} renderOrder={order} material={m}><planeGeometry args={[2, 2]} /></mesh>;
};
export type Photo = { dir: string; name: string; size: P2; id?: boolean; line?: boolean; elev?: boolean };
export type RockP = { photo: Photo; view: RockView; t: number; a?: number; night?: number; amb?: number; sat?: number; rel?: number; spot?: { at: P2; r: number; k: number; col?: string }; lit?: (readonly [id: number, color: string, k: number])[]; line?: number; warm?: number; wave?: { at: P2; r: number; soft?: number }; hot?: number; level?: number; cool?: number; water?: number; floor?: number; flat?: boolean };
const LIT = new Map<number, THREE.DataTexture>();
const litTex = (slot: number, lit: RockP["lit"]) => {
  let t = LIT.get(slot); if (!t) { t = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1); t.magFilter = t.minFilter = THREE.NearestFilter; LIT.set(slot, t); }
  const d = t.image.data as Uint8Array; d.fill(0); const c = new THREE.Color();
  for (const [id, col, k] of lit ?? []) { c.set(col).getRGB(c, THREE.SRGBColorSpace); d[4 * id] = 255 * c.r; d[4 * id + 1] = 255 * c.g; d[4 * id + 2] = 255 * c.b; d[4 * id + 3] = 255 * Math.max(0, Math.min(1, k)); }
  t.needsUpdate = true; return t;
};
const file = (p: Photo, k: string, on = true) => (on ? files.get(`${p.dir}/${p.name}${k}`) ?? black : black);
export const Rock: React.FC<RockP & { order?: number }> = ({ photo: P, view: v, t, a = 1, night = 1, amb = 0.16, sat = 0.8, rel = 1.6, spot, lit, line = 0, warm = 0, wave, hot = 0, level = 0, cool = 0, water = 0, floor = 1, flat, order = 0 }) => {
  const col = new THREE.Color(spot?.col ?? "#FFD9A0");
  return <Quad frag={ROCK} order={order} u={{ uT: t, uA: a, uPhoto: file(P, ".jpg"), uDepth: file(P, "_z.jpg"), uId: file(P, "_id.png", P.id), uLine: file(P, "_line.png", P.line), uElev: file(P, "_elev.png", P.elev), uLit: litTex(order, lit), uSize: new THREE.Vector2(...P.size), uC: new THREE.Vector2(...v.c), uPar: new THREE.Vector2(...(v.par ?? [0, 0])), uZ: v.z, uPiv: v.piv ?? 0.5, uRel: rel,
    uNight: night, uAmb: amb, uSat: sat, uHot: hot, uLineK: line, uWarm: warm, uLevel: level, uCool: cool, uWater: water, uFloor: floor, uFlat: flat ? 1 : 0, uSpot: new THREE.Vector4(...(spot?.at ?? [0, 0]), spot?.r ?? 1, spot?.k ?? 0), uSpotCol: new THREE.Vector3(col.r, col.g, col.b), uWave: new THREE.Vector4(...(wave?.at ?? [0, 0]), wave?.r ?? 1e6, wave?.soft ?? 200) }} />;
};
export type CrustP = { view: CrustView; t: number; a?: number; mess: number; grow: number; open?: number; heat?: number; skin?: number; glow?: number; from?: P2; floor?: number };
export const Crust: React.FC<CrustP & { order?: number }> = ({ view: v, t, a = 1, mess, grow, open = 0.05, heat = 0, skin = 1, glow = 0, from = [0, 0], floor = 1, order = 0 }) =>
  <Quad frag={CRUST} order={order} u={{ uT: t, uA: a, uOff: offTex, uC: new THREE.Vector2(...v.c), uZ: v.z, uMess: mess, uGrow: grow, uOpen: open, uHeat: heat, uSkin: skin, uGlow: glow, uFrom: new THREE.Vector2(...from), uFloor: floor }} />;
export const Light: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThreeCanvas width={1080} height={1920} style={{ position: "absolute", inset: 0 }} orthographic flat linear gl={{ antialias: false, alpha: true, toneMapping: THREE.NoToneMapping }} camera={{ position: [0, 0, 1] }}>{children}</ThreeCanvas>
);
export const picturesOf = (ps: Photo[]): [string[], string[]] => [ps.flatMap((p) => [".jpg", "_z.jpg", ...(p.line ? ["_line.png"] : []), ...(p.elev ? ["_elev.png"] : [])].map((k) => `${p.dir}/${p.name}${k}`)), ps.filter((p) => p.id).map((p) => `${p.dir}/${p.name}_id.png`)];
