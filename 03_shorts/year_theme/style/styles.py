"""Four style frames (1080 x 1920) of one moment of the yearly theme Short: the walker at a fork of the year. SVG in HTML."""
import math
import random
from pathlib import Path

OUT = Path(__file__).with_name("styles")
OUT.mkdir(exist_ok=True)
R = random.Random(509)


def d(pts, closed=False, k=6.0):
    """A smooth curve through the points (Catmull-Rom as Beziers)."""
    n = len(pts)
    g = (lambda i: pts[i % n]) if closed else (lambda i: pts[min(max(i, 0), n - 1)])
    s = f"M{pts[0][0]:.1f},{pts[0][1]:.1f}"
    for i in range(n if closed else n - 1):
        a, b, c, e = g(i - 1), g(i), g(i + 1), g(i + 2)
        s += f"C{b[0] + (c[0] - a[0]) / k:.1f},{b[1] + (c[1] - a[1]) / k:.1f} {c[0] - (e[0] - b[0]) / k:.1f},{c[1] - (e[1] - b[1]) / k:.1f} {c[0]:.1f},{c[1]:.1f}"
    return s + ("Z" if closed else "")


def along(pts, n):
    """n points spread evenly over the polyline of a densely sampled smooth curve."""
    dense = []
    for i in range(len(pts) - 1):
        a, b, c, e = pts[max(i - 1, 0)], pts[i], pts[i + 1], pts[min(i + 2, len(pts) - 1)]
        for j in range(40):
            t = j / 40
            dense.append(tuple(.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t ** 3) for q in (0, 1)))
    dense.append(pts[-1])
    acc = [0]
    for p, q in zip(dense, dense[1:]):
        acc.append(acc[-1] + math.dist(p, q))
    out, i = [], 0
    for m in range(n):
        want = acc[-1] * m / (n - 1)
        while i < len(acc) - 2 and acc[i + 1] < want:
            i += 1
        out.append(dense[i])
    return out


def page(name, defs, body, bg):
    (OUT / f"{name}.html").write_text(f'<!doctype html><meta charset="utf-8"><style>body{{margin:0;background:{bg}}}svg{{display:block}}</style><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>{defs}</defs>{body}</svg>', encoding="utf-8")


GRAIN = '<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .2  0 0 0 {a} -{b}"/></filter>'

# ---------------------------------------------------------------- 1 thread on cloth
P = [(470, 1990), (420, 1790), (590, 1640), (640, 1490)]
MAIN = [(700, 1330), (800, 1180), (680, 1040), (420, 960), (330, 820), (520, 700), (800, 660), (860, 520), (700, 400), (760, 230), (930, 90), (1010, -40)]
defs = f'''
<pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#EBDDC5"/><rect width="4" height="4" fill="#E0CFB2"/><rect x="4" y="4" width="4" height="4" fill="#E0CFB2"/><path d="M0 3.6H4M4 7.6H8M3.6 4V8M7.6 0V4" stroke="#C9B492" stroke-width=".8"/></pattern>
<pattern id="felt" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1L2 0M3 4L5 3M1 4L2 3M4 1L5 2" stroke="#000" stroke-opacity=".10" stroke-width=".9"/></pattern>
<filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="3" dy="8" stdDeviation="6" flood-color="#4A3320" flood-opacity=".42"/></filter>
<filter id="fuzz" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter>
<filter id="blotch" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .15  0 0 0 .7 -.28"/></filter>
<radialGradient id="vig" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#3A2413" stop-opacity="0"/><stop offset="1" stop-color="#3A2413" stop-opacity=".38"/></radialGradient>'''


def yarn(path, w, c, light, dark):
    return (f'<g filter="url(#sh)"><path d="{path}" fill="none" stroke="{dark}" stroke-width="{w}" stroke-linecap="round"/><path d="{path}" fill="none" stroke="{c}" stroke-width="{w * .82:.1f}" stroke-linecap="round"/>'
            f'<path d="{path}" fill="none" stroke="{light}" stroke-width="{w * .5:.1f}" stroke-dasharray="{w * .12:.1f} {w * .2:.1f}" stroke-opacity=".42"/><path d="{path}" fill="none" stroke="{dark}" stroke-width="{w * .8:.1f}" stroke-dasharray="{w * .07:.1f} {w * .57:.1f}" stroke-opacity=".55"/></g>')


def patch(pts, c, stitch, inset=None):
    q = d(pts, True)
    return (f'<g filter="url(#sh)"><g filter="url(#fuzz)"><path d="{q}" fill="{c}"/><path d="{q}" fill="url(#felt)"/></g></g>'
            f'<path d="{d(inset or pts, True)}" fill="none" stroke="{stitch}" stroke-width="5" stroke-linecap="round" stroke-dasharray="17 13"/>')


def shrink(pts, m):
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    return [(cx + (x - cx) * m[0], cy + (y - cy) * m[1]) for x, y in pts]


hill1 = [(-80, 1500), (150, 1350), (420, 1420), (700, 1390), (960, 1290), (1180, 1380), (1180, 2020), (540, 2040), (-80, 2020)]
hill2 = [(-90, 1060), (120, 900), (350, 880), (520, 1000), (420, 1180), (150, 1230), (-90, 1210)]
hill3 = [(560, 900), (760, 760), (1000, 780), (1180, 880), (1180, 1130), (960, 1180), (690, 1110)]
sun = [(250 + 150 * math.cos(a), 420 + 150 * math.sin(a)) for a in [i * math.tau / 10 for i in range(10)]]
cloud = [(560, 330), (520, 270), (600, 220), (680, 180), (770, 220), (860, 230), (880, 310), (780, 345), (660, 345)]
b = '<rect width="1080" height="1920" fill="url(#weave)"/><rect width="1080" height="1920" filter="url(#blotch)" opacity=".55"/>'
b += patch(sun, "#E9A93A", "#FFF3D6", shrink(sun, (.86, .86))) + patch(hill3, "#7FA08B", "#EAF1E6", shrink(hill3, (.94, .88))) + patch(hill2, "#4F7C82", "#DDEBE6", shrink(hill2, (.92, .88)))
b += patch(cloud, "#F7F1E6", "#B9A98E", shrink(cloud, (.9, .78))) + patch(hill1, "#C9764F", "#FBE6CF", shrink(hill1, (.985, .955)))
for (x, y), c in zip(along(MAIN, 14)[2:-1], ["#FFF3D6", "#4F7C82", "#E9A93A", "#F7F1E6", "#2F4A5C", "#FFF3D6", "#E9A93A", "#7FA08B", "#F7F1E6", "#2F4A5C", "#E9A93A"]):
    b += f'<g filter="url(#sh)"><circle cx="{x:.0f}" cy="{y:.0f}" r="38" fill="{c}"/><circle cx="{x:.0f}" cy="{y:.0f}" r="29" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="4"/></g>' + "".join(f'<circle cx="{x + a:.0f}" cy="{y + z:.0f}" r="4" fill="#3A2413" fill-opacity=".75"/>' for a in (-7, 7) for z in (-7, 7))
# the resolution: a grey thread pulled straight at one flag, already torn
b += yarn("M640,1490L470,1306", 9, "#8C8C94", "#C9C9CF", "#5C5C66") + yarn("M390,1222L120,935", 9, "#8C8C94", "#C9C9CF", "#5C5C66")
b += "".join(f'<path d="M{x},{y}q{R.randint(-26, 10)},{R.randint(-24, 4)} {R.randint(-34, 6)},{R.randint(-40, -10)}" stroke="#8C8C94" stroke-width="3" fill="none"/>' for x, y in [(470, 1306)] * 5)
b += "".join(f'<path d="M{x},{y}q{R.randint(-4, 26)},{R.randint(0, 24)} {R.randint(4, 34)},{R.randint(6, 38)}" stroke="#8C8C94" stroke-width="3" fill="none"/>' for x, y in [(390, 1222)] * 5)
b += '<g filter="url(#sh)"><path d="M120 940V800" stroke="#5A3B22" stroke-width="10" stroke-linecap="round"/><path d="M124 802L212 832L124 866Z" fill="#8C8C94"/></g>'
b += yarn(d(P + MAIN), 24, "#C8322F", "#F0796B", "#8E1F22")


def felt_man(x, y):
    s = f'<g transform="translate({x},{y})"><g filter="url(#sh)"><g filter="url(#fuzz)">'
    s += '<path d="M-26 -8L-46 92L-14 92L0 22L20 92L52 88L26 -10Z" fill="#2F4A5C"/><path d="M-52 -10Q-58 -120 -8 -150Q46 -150 56 -10Q0 14 -52 -10Z" fill="#E9A93A"/><path d="M34 -118Q92 -96 104 -40L82 -28Q66 -70 24 -84Z" fill="#E9A93A"/>'
    s += '<circle cx="2" cy="-192" r="46" fill="#F3C9A4"/><path d="M-48 -196Q-44 -252 4 -252Q52 -250 50 -200Q20 -222 -48 -196Z" fill="#5A3B22"/></g></g>'
    s += '<path d="M-42 -20Q-46 -112 -6 -138Q36 -138 46 -20" fill="none" stroke="#FFF3D6" stroke-width="4" stroke-linecap="round" stroke-dasharray="12 10"/><circle cx="16" cy="-190" r="5" fill="#3A2413"/><circle cx="36" cy="-190" r="5" fill="#3A2413"/><path d="M18 -170Q27 -162 36 -171" stroke="#3A2413" stroke-width="4" fill="none" stroke-linecap="round"/>'
    ball = "".join(f'<ellipse cx="112" cy="-12" rx="{34 - i * 1.5:.0f}" ry="{13 + i * 5}" transform="rotate({i * 37} 112 -12)" fill="none" stroke="#F0796B" stroke-width="4"/>' for i in range(5))
    return s + f'<g filter="url(#sh)"><circle cx="112" cy="-12" r="37" fill="#C8322F"/>{ball}</g></g>'


b += felt_man(560, 1470) + '<rect width="1080" height="1920" fill="url(#vig)"/>'
page("thread", defs, b, "#EBDDC5")

# ---------------------------------------------------------------- 2 one line of ink
defs = GRAIN.replace("{a}", ".5").replace("{b}", ".22") + '''
<filter id="ink" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="5"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
<filter id="wash" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="4" seed="21" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="80" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="3" seed="2"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.5 -.05" result="m"/><feComposite in="s" in2="m" operator="in"/></filter>'''
line = [(-40, 1560), (90, 1552), (210, 1562), (300, 1545)]
# the walker, drawn without lifting the pen: leg, body, head, body, leg
man = [(330, 1500), (352, 1430), (372, 1392), (356, 1330), (366, 1268), (398, 1236), (392, 1206), (366, 1176), (376, 1128), (424, 1116), (456, 1146), (450, 1190), (418, 1212), (412, 1238), (440, 1262), (476, 1318), (520, 1334), (478, 1330), (446, 1300), (440, 1352), (424, 1392), (452, 1440), (486, 1492), (520, 1548)]
road = [(600, 1562), (720, 1530), (800, 1450), (760, 1350), (640, 1290), (620, 1200), (730, 1130), (880, 1120), (960, 1040), (900, 950), (760, 930), (640, 880)]
book = [(560, 850), (470, 800), (380, 812), (300, 850), (296, 760), (300, 700), (390, 668), (470, 700), (472, 790), (478, 704), (560, 668), (650, 700), (650, 830), (560, 816), (480, 800)]
hills = [(400, 900), (240, 930), (120, 860), (90, 720), (190, 560), (300, 470), (380, 540), (450, 600), (550, 470), (660, 340), (735, 410), (785, 480), (850, 500)]
spiral = [(850 + (30 + 9.2 * a) * math.cos(a + 1.2), 330 + (30 + 9.2 * a) * math.sin(a + 1.2)) for a in [12.5 - i * .52 for i in range(24)]]
one = line + man + road + book + hills + spiral
b = '<rect width="1080" height="1920" fill="#F7F2E8"/>'
b += '<g style="mix-blend-mode:multiply"><circle cx="850" cy="330" r="175" fill="#F2825B" filter="url(#wash)" opacity=".9"/><ellipse cx="470" cy="760" rx="215" ry="105" fill="#F2825B" filter="url(#wash)" opacity=".55"/><ellipse cx="418" cy="1330" rx="90" ry="150" fill="#F2825B" filter="url(#wash)" opacity=".5"/></g>'
b += f'<path d="{d(one)}" fill="none" stroke="#1F2A44" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" filter="url(#ink)"/>'
b += '<path d="M800 1450C880 1420 960 1440 1010 1400" fill="none" stroke="#1F2A44" stroke-width="7" stroke-dasharray="3 20" stroke-linecap="round" opacity=".75"/><path d="M1010 1400V1290M1010 1292L950 1318L1010 1342" fill="none" stroke="#1F2A44" stroke-width="7" stroke-linejoin="round" stroke-linecap="round" opacity=".75" filter="url(#ink)"/>'
b += '<rect width="1080" height="1920" filter="url(#grain)" opacity=".5"/>'
page("line", defs, b, "#F7F2E8")

# ---------------------------------------------------------------- 3 paper layers lit from behind
defs = GRAIN.replace("{a}", ".9").replace("{b}", ".42") + '''
<filter id="lay" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#1A0B2E" flood-opacity=".6"/></filter>
<filter id="low" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#5A1E3A" flood-opacity=".5"/></filter>
<radialGradient id="glow" cx=".55" cy=".3" r=".62"><stop offset="0" stop-color="#FFF9E3"/><stop offset=".32" stop-color="#FFE2A8"/><stop offset=".7" stop-color="#FFB37A"/><stop offset="1" stop-color="#F28A6C"/></radialGradient>'''


def frame(cols, c, wob, trees=0):
    """One sheet with an uneven hole; cols = (left, right, top, bottom) of the hole."""
    l, r, t, bt = cols
    pts, n = [], 26
    for i in range(n):
        a = i / n * math.tau
        x, y = math.cos(a), math.sin(a)
        k = 1 / max(abs(x), abs(y)) ** .55
        pts.append(((l + r) / 2 + (r - l) / 2 * x * k + R.uniform(-wob, wob), (t + bt) / 2 + (bt - t) / 2 * y * k + R.uniform(-wob, wob)))
    s = f'<path fill-rule="evenodd" d="M-100-100H1180V2020H-100Z{d(pts, True)}" fill="{c}"/>'
    for i in range(trees):
        side = R.random() < .5
        x, y, h = (l - 10 + R.uniform(-20, 60) if side else r + 10 - R.uniform(-20, 60)), bt - R.uniform(20, 330), R.uniform(130, 230)
        s += f'<path d="M{x - 5} {y}V{y - h * .4}H{x + 5}V{y}Z" fill="{c}"/>' + "".join(f'<path d="M{x - h * w:.0f} {y - h * q:.0f}L{x} {y - h * (q + .42):.0f}L{x + h * w:.0f} {y - h * q:.0f}Z" fill="{c}"/>' for w, q in ((.27, .2), (.21, .42), (.14, .62)))
    return f'<g filter="url(#lay)">{s}</g>'


b = '<rect width="1080" height="1920" fill="url(#glow)"/><circle cx="600" cy="520" r="120" fill="#FFFDF2" filter="url(#low)"/>'
hl = lambda pts, c: f'<path d="{d(pts)}L1180,2020L-100,2020Z" fill="{c}" filter="url(#lay)"/>'
b += hl([(-60, 860), (160, 760), (380, 830), (600, 720), (820, 800), (1140, 700)], "#F9A273") + hl([(-60, 1010), (200, 930), (430, 990), (700, 880), (900, 960), (1140, 880)], "#EF7F6B") + hl([(-60, 1200), (180, 1130), (460, 1170), (760, 1080), (1140, 1130)], "#D95F72")


def ribbon(pts, w0, w1):
    q = along(pts, 60)
    lft, rgt = [], []
    for i, p in enumerate(q):
        a, c = q[max(i - 1, 0)], q[min(i + 1, len(q) - 1)]
        ang, w = math.atan2(c[1] - a[1], c[0] - a[0]) + math.pi / 2, w0 + (w1 - w0) * (i / 59) ** .8
        lft.append((p[0] + w * math.cos(ang), p[1] + w * math.sin(ang)))
        rgt.append((p[0] - w * math.cos(ang), p[1] - w * math.sin(ang)))
    return d(lft + rgt[::-1], True)


b += f'<g filter="url(#low)"><path d="{ribbon([(540, 1500), (420, 1310), (330, 1210), (400, 1120), (300, 1040), (330, 960), (280, 890)], 34, 5)}" fill="#F7D9C6"/><path d="{ribbon([(500, 2000), (610, 1760), (520, 1560), (640, 1400), (760, 1290), (640, 1180), (700, 1090), (790, 1010), (690, 940), (730, 870), (680, 800), (640, 740)], 104, 5)}" fill="#FFF6E6"/></g>'
b += '<g filter="url(#low)" transform="translate(560,1500)"><path d="M-20 -6L-42 76H-20L0 16L18 76H42L22 -8Z" fill="#2B1B4A"/><path d="M-38 -4Q-44 -92 -4 -112Q38 -110 40 -4Q0 12 -38 -4Z" fill="#3B2568"/><circle cx="0" cy="-142" r="33" fill="#2B1B4A"/><path d="M26 -84L74 -58L66 -46L18 -66Z" fill="#3B2568"/><circle cx="84" cy="-56" r="19" fill="#FFE2A8"/><path d="M84 -70L89 -56L84 -42L79 -56Z" fill="#D9365B"/></g>'
b += '<path d="M-60 930Q200 880 460 940T1140 900V1010Q800 960 520 1030T-60 1010Z" fill="#fff" opacity=".20"/><path d="M-60 780Q260 740 520 800T1140 770V850Q800 820 520 880T-60 850Z" fill="#fff" opacity=".28"/>'
b += frame((95, 985, 250, 1790), "#A9437A", 26) + frame((55, 1025, 170, 1850), "#6C2F74", 24) + frame((10, 1070, 90, 1900), "#3F2162", 24) + frame((-30, 1110, 20, 1950), "#24134A", 22)
b += '<rect width="1080" height="1920" filter="url(#grain)" opacity=".35"/>'
page("paper", defs, b, "#24134A")

# ---------------------------------------------------------------- 4 a three-ink print
defs = '''
<filter id="rough" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
<filter id="worn" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .96  0 0 0 0 .93  0 0 0 0 .87  0 0 0 3.2 -1.85"/></filter>
<pattern id="dotB" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="8" cy="8" r="4.6" fill="#1F4E9E"/></pattern>
<pattern id="dotR" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(62)"><circle cx="7.5" cy="7.5" r="4.4" fill="#F2543D"/></pattern>
<pattern id="dotS" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="8" cy="8" r="2.5" fill="#1F4E9E"/></pattern>'''
MUL = 'style="mix-blend-mode:multiply"'
rays = lambda r0, r1, n, w: "".join(f'<path d="M{540 + r0 * math.cos(a - w):.0f} {590 + r0 * math.sin(a - w):.0f}L{540 + r1 * math.cos(a):.0f} {590 + r1 * math.sin(a):.0f}L{540 + r0 * math.cos(a + w):.0f} {590 + r0 * math.sin(a + w):.0f}Z"/>' for a in [i * math.tau / n - math.pi / 2 for i in range(n)])
star = lambda r1, r0, turn: 'M' + 'L'.join(f'{540 + (r0 if i % 2 else r1) * math.cos(turn - math.pi / 2 + i * math.pi / 4):.0f} {590 + (r0 if i % 2 else r1) * math.sin(turn - math.pi / 2 + i * math.pi / 4):.0f}' for i in range(8)) + 'Z'
land = lambda pts: f"{d(pts)}L1200,2020L-120,2020Z"
h1, h2, h3 = [(-120, 1120), (150, 980), (420, 1060), (700, 940), (1200, 1090)], [(-120, 1290), (260, 1200), (560, 1270), (860, 1150), (1200, 1230)], [(-120, 1560), (250, 1470), (600, 1500), (900, 1400), (1200, 1450)]
way = ribbon([(430, 2010), (560, 1800), (470, 1620), (600, 1480), (720, 1370), (600, 1270), (660, 1180), (740, 1110), (660, 1050), (690, 1000)], 120, 7)
side = ribbon([(540, 1600), (380, 1440), (300, 1350), (350, 1270), (250, 1190), (270, 1110)], 46, 6)
b = '<rect width="1080" height="1920" fill="#F5EDDE"/>'
b += f'<g {MUL} filter="url(#rough)" transform="translate(7,-6)"><circle cx="540" cy="590" r="330" fill="#FFC83D"/><path d="{land(h3)}" fill="#FFC83D"/><path d="{land(h1)}" fill="#FFC83D" fill-opacity=".55"/></g>'
b += f'<g {MUL} filter="url(#rough)" transform="translate(-6,5)"><path d="{star(300, 66, 0)}" fill="#F2543D"/><path d="{star(205, 66, math.pi / 4)}" fill="url(#dotR)"/><path d="{land(h2)}" fill="url(#dotR)"/><path d="{way}{side}" fill="#F5EDDE" style="mix-blend-mode:normal"/></g>'
b += f'<g {MUL} filter="url(#rough)" transform="translate(4,3)"><rect width="1080" height="1000" fill="url(#dotS)" opacity=".55"/><circle cx="540" cy="590" r="372" fill="none" stroke="#1F4E9E" stroke-width="13"/>'
b += "".join(f'<path d="M{540 + 372 * math.cos(a):.0f} {590 + 372 * math.sin(a):.0f}L{540 + (415 if i % 3 else 440) * math.cos(a):.0f} {590 + (415 if i % 3 else 440) * math.sin(a):.0f}" stroke="#1F4E9E" stroke-width="{12 if i % 3 else 20}"/>' for i, a in enumerate(j * math.tau / 12 - math.pi / 2 for j in range(12)))
b += f'<path fill-rule="evenodd" d="{land(h1)}" fill="url(#dotB)"/></g>'
b += f'<g filter="url(#rough)"><path d="{land(h2)}" fill="#F5EDDE"/><path d="{land(h2)}" fill="url(#dotR)" transform="translate(-6,5)"/><path d="{land(h3)}" fill="#FFC83D"/><path d="{land(h3)}" fill="url(#dotB)" opacity=".8"/><path d="{side}" fill="#F5EDDE"/><path d="{way}" fill="#F5EDDE"/><path d="{way}" fill="none" stroke="#1F4E9E" stroke-width="7"/><path d="{side}" fill="none" stroke="#1F4E9E" stroke-width="6"/><path d="{way}" fill="#F5EDDE"/></g>'
b += f'<g filter="url(#rough)"><g fill="#1F4E9E" transform="translate(545,1690)"><path d="M-30 -10L-58 104H-24L2 28L28 104H62L32 -12Z"/><path d="M-54 -4Q-62 -128 -6 -156Q54 -152 56 -4Q0 16 -54 -4Z"/><circle cx="0" cy="-200" r="48"/><path d="M36 -118L104 -82L92 -62L22 -92Z"/></g><g transform="translate(539,1695)" {MUL}><path d="M-54 -4Q-62 -128 -6 -156Q54 -152 56 -4Q0 16 -54 -4Z" fill="#F2543D"/></g></g>'
b += f'<g transform="translate(660,1606)" filter="url(#rough)"><circle r="32" fill="#F5EDDE" stroke="#1F4E9E" stroke-width="8"/><path d="M0 -21L9 0L0 21L-9 0Z" fill="#F2543D"/></g>'
b += '<rect width="1080" height="1920" filter="url(#worn)"/>'
page("print", defs, b, "#F5EDDE")
print("ok")
