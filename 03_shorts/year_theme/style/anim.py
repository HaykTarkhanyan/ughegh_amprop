"""The moving style test: one page with draw(t), t in seconds (0 to 9). Parts come from styles.py."""
import re
from pathlib import Path

import styles as S

OUT = Path(__file__).with_name("styles")
red = S.d(S.P + S.MAIN)
btn = S.along(S.MAIN, 14)[2:-1]
cols = ["#FFF3D6", "#4F7C82", "#E9A93A", "#F7F1E6", "#2F4A5C", "#FFF3D6", "#E9A93A", "#7FA08B", "#F7F1E6", "#2F4A5C", "#E9A93A"]
defs = f'''
<pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#EBDDC5"/><rect width="4" height="4" fill="#E0CFB2"/><rect x="4" y="4" width="4" height="4" fill="#E0CFB2"/><path d="M0 3.6H4M4 7.6H8M3.6 4V8M7.6 0V4" stroke="#C9B492" stroke-width=".8"/></pattern>
<pattern id="felt" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1L2 0M3 4L5 3M1 4L2 3M4 1L5 2" stroke="#000" stroke-opacity=".10" stroke-width=".9"/></pattern>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="6" flood-color="#4A3320" flood-opacity=".42"/></filter>
<filter id="fuzz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence id="boil" type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="blotch" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .15  0 0 0 .7 -.28"/></filter>
<radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#3A2413" stop-opacity="0"/><stop offset="1" stop-color="#3A2413" stop-opacity=".38"/></radialGradient>
<mask id="sew" maskUnits="userSpaceOnUse" x="0" y="-60" width="1080" height="2060"><path id="sewn" d="{red}" fill="none" stroke="#fff" stroke-width="70" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></mask>'''


def g(i, body, cx=540, cy=960):
    return f'<g id="{i}" data-c="{cx},{cy}">{body}</g>'


b = '<rect width="1080" height="1920" fill="url(#weave)"/><rect width="1080" height="1920" filter="url(#blotch)" opacity=".55"/>'
b += g("sun", S.patch(S.sun, "#E9A93A", "#FFF3D6", S.shrink(S.sun, (.86, .86))), 250, 420)
b += g("h3", S.patch(S.hill3, "#7FA08B", "#EAF1E6", S.shrink(S.hill3, (.94, .88))), 870, 960)
b += g("h2", S.patch(S.hill2, "#4F7C82", "#DDEBE6", S.shrink(S.hill2, (.92, .88))), 220, 1060)
b += g("cloud", S.patch(S.cloud, "#F7F1E6", "#B9A98E", S.shrink(S.cloud, (.9, .78))), 720, 280)
b += S.patch(S.hill1, "#C9764F", "#FBE6CF", S.shrink(S.hill1, (.985, .955)))
for i, ((x, y), c) in enumerate(zip(btn, cols)):
    b += g(f"b{i}", f'<g filter="url(#sh)"><circle cx="{x:.0f}" cy="{y:.0f}" r="38" fill="{c}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="29" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="4"/></g>'
           + "".join(f'<circle cx="{x + p:.0f}" cy="{y + q:.0f}" r="4" fill="#3A2413" fill-opacity=".75"/>' for p in (-8, 8) for q in (-8, 8)), round(x), round(y))
b += g("flag", '<g filter="url(#sh)"><path d="M120 940V800" stroke="#5A3B22" stroke-width="10" stroke-linecap="round"/><path d="M124 802L212 832L124 866Z" fill="#8C8C94"/></g>', 120, 940)
grey = lambda i: f'<g id="{i}" filter="url(#sh)"><path class="e" fill="none" stroke="#5C5C66" stroke-width="9" stroke-linecap="round"/><path class="e" fill="none" stroke="#A2A2AB" stroke-width="6.5" stroke-linecap="round"/></g>'
b += grey("ga") + grey("gb")
b += f'<g mask="url(#sew)">{S.yarn(red, 24, "#C8322F", "#F0796B", "#8E1F22")}</g>'
man = S.felt_man(560, 1470)
ball = man.index('<g filter="url(#sh)"><circle cx="112"')
b += '<g id="man" data-c="560,1560">' + man[:ball] + "</g></g>" + '<g id="ball" data-c="672,1458"><g transform="translate(560,1470)">' + man[ball:] + "</g>"
b += '<g id="needle" filter="url(#sh)"><path d="M0 0L-74 7Q-84 0 -74 -7Z" fill="#D9DCE2" stroke="#8A8F99" stroke-width="2"/><ellipse cx="-64" cy="0" rx="7" ry="2.6" fill="#5C5C66"/></g>'
b += '<rect width="1080" height="1920" fill="url(#vig)"/>'
js = """
const $ = (i) => document.getElementById(i), cl = (x) => Math.max(0, Math.min(1, x)), ease = (x) => 1 - (1 - cl(x)) ** 3;
const pop = (x) => { x = cl(x); return x === 0 ? 0 : 1 + 1.9 * (x - 1) ** 3 + .9 * (x - 1) ** 2; };
const path = $("sewn"), L = path.getTotalLength(), HAND = [474, 1412], FLAG = [120, 812];
const rnd = (n) => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const put = (id, k, rot = 0, flip = 1) => { const e = $(id), [x, y] = e.dataset.c.split(",").map(Number); e.style.display = k <= .01 ? "none" : ""; e.setAttribute("transform", `translate(${x},${y}) rotate(${rot}) scale(${k * flip},${k}) translate(${-x},${-y})`); };
const thread = (id, d) => { $(id).style.display = d ? "" : "none"; if (d) $(id).querySelectorAll(".e").forEach((p) => p.setAttribute("d", d)); };
// where along the red thread every button lies (0 to 1)
const near = (x, y) => { let b = 0, m = 1e9; for (let i = 0; i <= 600; i++) { const p = path.getPointAtLength(L * i / 600), q = Math.hypot(p.x - x, p.y - y); if (q < m) { m = q; b = i / 600; } } return b; };
const B = [...Array(11).keys()].map((i) => near(...$("b" + i).dataset.c.split(",").map(Number)));
window.draw = (t) => {
  const f = Math.round(t * 12), SNAP = 2.5;
  $("boil").setAttribute("seed", 3 + (Math.floor(f / 3) % 4));
  // the tight grey thread: pulled out, trembling, torn
  put("flag", pop(t / .4));
  const pull = ease((t - .35) / .8), a = cl((t - 1.3) / 1.2);
  if (t < SNAP) {
    const x = HAND[0] + (FLAG[0] - HAND[0]) * pull, y = HAND[1] + (FLAG[1] + 60 - HAND[1]) * pull, w = (f % 2 ? 1 : -1) * 13 * a;
    thread("ga", pull > 0 ? `M${HAND}Q${(HAND[0] + x) / 2 + w},${(HAND[1] + y) / 2 + w} ${x},${y}` : ""); thread("gb", "");
  } else {
    const k = ease((t - SNAP) / .5), s = ease((t - SNAP) / 1.1), drop = 1 - ease((t - 3.4) / .6);
    thread("ga", drop > .05 ? `M${HAND}q${-70 * (1 - k) - 14},${-90 * (1 - k) + 46 * k} ${-150 * (1 - k) - 34 * k},${-170 * (1 - k) + 100 * k}q${-60 * k},${30 * k} ${-26 * k},${74 * k}` : "");
    thread("gb", `M${FLAG[0]},${FLAG[1] + 60}q${150 * (1 - k) + 26 * k},${170 * (1 - k) + 60 * k} ${190 * (1 - k) - 18 * k},${230 * (1 - k) + 128 * s}q${30 * k},${34 * k} ${54 * k},${10 * k}`);
  }
  const lean = t < SNAP ? 7 * a : -9 * (1 - ease((t - SNAP) / .7)) * Math.cos((t - SNAP) * 9);
  const turn = t < 3.35 ? -1 : t < 3.45 ? .25 : 1;  // looks at the flag, then turns to the red thread
  put("man", 1, t < 3.35 ? lean : 1.6 * Math.sin(f * .9), turn);
  // the red thread comes in from below, from last year; the walker takes it, and it sews itself up the year
  const s = cl((t - 3.5) / 4.4), sew = (s < .5 ? 2 * s * s : 1 - (2 - 2 * s) ** 2 / 2), on = t >= 3.5;
  path.setAttribute("stroke-dashoffset", on ? 1 - sew : 1);
  const p = path.getPointAtLength(L * sew), q = path.getPointAtLength(L * Math.min(1, sew + .004));
  $("needle").style.display = on && s < 1 ? "" : "none";
  $("needle").setAttribute("transform", `translate(${p.x},${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 57.3 + 9 * (f % 2)}) translate(70,0)`);
  const when = (u) => cl((sew - u) * 14) * (on ? 1 : 0);
  B.forEach((u, i) => put("b" + i, pop(when(u - .02)), (rnd(i) - .5) * 60 * (1 - when(u - .02))));
  put("ball", pop(when(.15)));
  put("h3", pop(when(.33)), -8 * (1 - when(.33))); put("h2", pop(when(.44)), 8 * (1 - when(.44))); put("sun", pop(when(.62)), -40 * (1 - when(.62))); put("cloud", pop(when(.74)), 14 * (1 - when(.74)));
};
draw(0);
"""
(OUT / "anim.html").write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0;background:#EBDDC5;overflow:hidden}}svg{{display:block;width:100vw;height:100vh}}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920"><defs>{defs}</defs>{b}</svg><script>{js}</script>', encoding="utf-8")
assert b.count("<g") == b.count("</g>"), (b.count("<g"), b.count("</g>"))
print("ok", len(re.findall("filter=", b)), "filtered parts")
