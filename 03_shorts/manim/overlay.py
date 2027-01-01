"""All-Manim Shorts (DECISIONS #64): the captions, the subscribe end card and the sound mix that Remotion's ManimShort
composition lays over a Manim picture (render/src/series/ManimShort.tsx), drawn and mixed by Manim itself, so a
Short's draft and its final come out of one Manim render with no Remotion step.

Ported number for number from the Remotion code:
  captions  render/src/series/captions.tsx CaptionsV2 in the "marker" style (paper and chalk looks)
  end card  render/src/series/kit.tsx SubscribeEnd and endCardTiming (the mascot pops up, taps «Բաժանորդագրվիր», hops
            to the like button, a heart pops) with its six sound cues
  sound     render/src/series/sfx.tsx (gains, the 1.5 s cap per cue) and ManimShort's narration track
  looks     render/src/series/looks.ts (paper, chalk)
tests/test_manim_tools.py checks the copied numbers against those files, so a change there fails the tests until it is
copied here too.

paper.ShortScene uses this when the scene class sets ALL_MANIM = True (new scenes do) or SHORTS_ALL_MANIM=1.

How it draws: manim decides which mobjects to draw when an animation starts and draws only those (with points) until it
ends, so nothing here is added or replaced mid-animation. A fixed set of mobjects (the caption text as one VMobject of
all its glyph outlines, the highlighter swipe, the end card's parts, the mascot image) is created once, always has
points, and gets new points, colours and opacity in place every frame from the scene time; hidden parts are fully
transparent. The parts are fixed to the screen: each frame maps them through the current camera frame.
"""
import math
from pathlib import Path

import numpy as np
from manim import ORIGIN, Group, ImageMobject, RoundedRectangle, VMobject, config

from paper import PX, SHORTS, P, _face, px, sw

RENDER = SHORTS / "render"
SFX_DIR = RENDER / "public" / "sfx"
MASCOT = RENDER / "public" / "brand" / "mascot.png"
Z = 900  # over everything a scene draws (brain_kit's caption-band guard is 60)

# ---- looks.ts (LOOKS.paper, LOOKS.chalk): the colours the captions and the end card use
LOOKS = {
    "paper": {"ink": "#2E2933", "dim": "#7D7482", "faint": "#D8CEC4", "panel": "#FFFFFF", "hot": "#EC5A92",
              "bone": "#EC5A92", "headLine": "#2E2933", "lineW": 6, "sticker": None,
              "cap": {"style": "marker", "ink": "#2E2933", "hi": "#FFD43B", "shadow": None}},
    "chalk": {"ink": "#F3F1E7", "dim": "#AEB9B3", "faint": "#8A9A93", "panel": "#3A4A44", "hot": "#FF8DB4",
              "bone": "#E0558A", "headLine": "#F3F1E7", "lineW": 6, "sticker": "#F3F1E7",
              # "0 2px 6px rgba(0,0,0,0.35)": a soft dark halo 2 px down (drawn as three layers, see _Captions)
              "cap": {"style": "marker", "ink": "#F3F1E7", "hi": "#B8891E", "shadow": (2, 6, 0.35)}},
}

# ---- sfx.tsx: the level of each sound (linear volume) and how long a cue may play
SFX_GAIN = {"pop": 0.18, "pluck": 0.2, "pluck1": 0.2, "pluck2": 0.2, "pluck3": 0.2, "pluck4": 0.22, "tick": 0.15,
            "click": 0.2, "ding": 0.3, "chime": 0.3, "swish": 0.12, "thud": 0.2, "whoosh": 0.1, "moo": 0.9, "ten": 0.22, "strum": 0.2, "crunch": 0.5,
            "stone1": 0.26, "stone2": 0.26, "stone3": 0.26, "stone4": 0.26, "stone5": 0.26, "stone6": 0.26, "stone7": 0.26, "stone8": 0.26, "stones": 0.5, "stone_end": 0.34, "saw": 0.16, "clatter": 0.3}
SFX_DUR = {"moo": 3.2, "ten": 3, "strum": 2.4, "stones": 2.2, "stone_end": 3, "clatter": 1.8}
SFX_CAP_S = 1.5

# ---- captions.tsx CaptionsV2 (portrait_v2: tools/build_timeline.py measures the pages for exactly this box)
CAP_LEFT, CAP_W, CAP_TOP = 160, 760, 1210
CAP_MARGIN = 14  # margin: 0 14px on every word
CAP_WEIGHT = 750
CAP_LINE = 1.15  # lineHeight
CAP_HOLD = 0.5  # a page stays up at most this long after its last word

# ---- kit.tsx SubscribeEnd / endCardTiming
END_CARD_S = 3.8
END_CARD_AFTER = 0.6  # the card starts this long after the last spoken word
LIKE_AT = (985, 1140)
END_CARD_CUES = [(0.05, "pop"), (0.95, "click"), (1.05, "ding"), (1.5, "swish"), (2.42, "click"), (2.5, "chime")]
PILL_AT = (420, 1250)
PILL_PAD = (18, 34)  # padding: 18px 34px
PILL_SIZE, PILL_WEIGHT, PILL_RADIUS = 42, 900, 44
PILL_TEXT, PILL_DONE = "Բաժանորդագրվիր", "Բաժանորդագրված"  # the done text is «✓ Բաժանորդագրված»
CHECK_EM = 0.78  # the ✓ comes from a fallback font in Chrome (Noto Sans Armenian has none): its advance, in em
MASCOT_W = 300
HEART = [((0, 12), (-16, -2), (-14, -18), (0, -10)), ((0, -10), (14, -18), (16, -2), (0, 12))]  # kit.tsx HEART


# ---- theme.ts: easing and springs
def _bezier(x1: float, y1: float, x2: float, y2: float):
    """CSS cubic-bezier(x1, y1, x2, y2) as a function of progress 0..1 (Remotion's Easing.bezier)."""
    def f(x: float) -> float:
        if x <= 0:
            return 0.0
        if x >= 1:
            return 1.0
        lo, hi = 0.0, 1.0
        for _ in range(40):
            u = (lo + hi) / 2
            bx = 3 * (1 - u) ** 2 * u * x1 + 3 * (1 - u) * u ** 2 * x2 + u ** 3
            lo, hi = (u, hi) if bx < x else (lo, u)
        u = (lo + hi) / 2
        return 3 * (1 - u) ** 2 * u * y1 + 3 * (1 - u) * u ** 2 * y2 + u ** 3
    return f


EASE_OUT = _bezier(0.16, 1, 0.3, 1)


def LINEAR(x: float) -> float:  # noqa: N802 (named like the easing it stands for)
    return x


def clamp01(x: float) -> float:
    return min(1.0, max(0.0, x))


def ramp(t: float, t0: float, dur: float, ease=EASE_OUT) -> float:
    return ease(clamp01((t - t0) / dur))


def pop(t: float, t0: float, stiffness: float = 9, damping: float = 0.55) -> float:
    x = t - t0
    if x <= 0:
        return 0.0
    return 1 - math.exp(-stiffness * damping * x) * math.cos(stiffness * math.sqrt(1 - damping * damping) * x)


def lerp(a: float, b: float, k: float) -> float:
    return a + (b - a) * k


# ---- geometry helpers: Remotion px in, Manim points out
def _text(text: str, size: float, weight: int) -> tuple[np.ndarray, float]:
    """The outlines of one line of Noto Sans Armenian text as one points array, baseline-left at ORIGIN (Manim units),
    and its advance width in px."""
    face = _face("noto", weight)
    g = face.shape(text)
    g.scale(size / PX / face.upem, about_point=ORIGIN)
    pts = [m.points for m in g.family_members_with_points()]
    return (np.concatenate(pts) if pts else np.zeros((0, 3))), g.advance * size / face.upem


def _baseline(size: float, line: float | None) -> float:
    """Distance from the top of a CSS line box to the text's baseline, in px: half-leading plus the ascent (the font's
    hhea metrics, which Chrome uses here: USE_TYPO_METRICS is set and typo equals hhea). line=None: line-height normal."""
    face = _face("noto", CAP_WEIGHT)
    hh = face.tt["hhea"]
    asc, desc, gap = hh.ascent / face.upem, -hh.descent / face.upem, hh.lineGap / face.upem
    lh = (asc + desc + gap) * size if line is None else line * size
    return (lh - (asc + desc) * size) / 2 + asc * size


def _rounded_box(x0: float, y0: float, x1: float, y1: float, r: float) -> np.ndarray:
    """Points of a rounded rectangle given by its px corners (CSS border-radius r, clamped as CSS clamps it)."""
    w, h = x1 - x0, y1 - y0
    r = max(0.0, min(r, w / 2, h / 2))
    if w <= 0 or h <= 0:
        return np.zeros((0, 3))
    m = RoundedRectangle(width=px(w), height=px(h), corner_radius=px(max(r, 0.01)))
    return m.points + P((x0 + x1) / 2, (y0 + y1) / 2)


def _heart(cx: float, cy: float, scale: float, tx: float = 0.0, ty: float = 0.0) -> np.ndarray:
    """kit.tsx's HEART path under SVG transform translate(tx ty) scale(scale), its origin at screen px (cx, cy)."""
    pts = []
    for seg in HEART:
        pts += [P(cx + tx + scale * x, cy + ty + scale * y) for x, y in seg]
    return np.array(pts)


def _check(x: float, baseline: float, size: float) -> np.ndarray:
    """A ✓ as a stroke (a polyline as straight cubic segments), its box one CHECK_EM wide at font size `size`."""
    w = CHECK_EM * size
    corners = [(x + 0.12 * w, baseline - 0.36 * size), (x + 0.38 * w, baseline - 0.08 * size),
               (x + 0.92 * w, baseline - 0.66 * size)]
    pts = []
    for (ax, ay), (bx, by) in zip(corners, corners[1:]):
        a, b = P(ax, ay), P(bx, by)
        pts += [a, a + (b - a) / 3, a + 2 * (b - a) / 3, b]
    return np.array(pts)


def _rotate(points: np.ndarray, deg_css: float, about: np.ndarray) -> np.ndarray:
    """CSS rotate(deg): positive turns clockwise on screen, so manim's (y-up) angle is minus that."""
    a = -math.radians(deg_css)
    c, s = math.cos(a), math.sin(a)
    d = points - about
    out = points.copy()
    out[:, 0] = about[0] + c * d[:, 0] - s * d[:, 1]
    out[:, 1] = about[1] + s * d[:, 0] + c * d[:, 1]
    return out


HIDDEN = np.array([P(-40, -40)] * 4)  # a point-sized curve off screen: hidden parts keep points (see the docstring)


def _vm(stroke: bool = False) -> VMobject:
    m = VMobject(fill_opacity=0, stroke_width=0 if not stroke else 1, stroke_opacity=0)
    m.set_points(HIDDEN.copy())
    m.no_boil = True  # paper.BoilCamera: the overlay never wobbles
    return m


class Overlay:
    """The captions and the end card of one Short, fixed to the screen, drawn from the scene's time. Create it in the
    scene's setup(); it adds its mobjects to the scene and updates them every frame."""

    def __init__(self, scene, look: str):
        if look not in LOOKS:
            raise ValueError(f"no all-Manim look {look!r}; one of {sorted(LOOKS)} (port it from looks.ts)")
        self.scene = scene
        self.L = LOOKS[look]
        T = scene.T
        self.pages = [p for b in T.data["beats"] for p in b["pages"]]
        if not self.pages:
            raise ValueError(f"{scene.SHORT}: the timeline has no caption pages (tools/build_timeline.py)")
        self.card_from = T.end_card
        self.cap_end = self.card_from + 0.3  # endCardTiming captionsEnd
        self._layouts: dict[int, tuple[list[dict], float]] = {}
        self._key = None
        cap = self.L["cap"]
        # captions, back to front: the highlighter swipe, the text's shadow layers (chalk; CSS paints a text-shadow over
        # the swipe, which sits behind the whole text), the text
        self.shadow = [_vm(stroke=True) for _ in range(3)] if cap["shadow"] else []
        self.swipe = _vm()
        self.text = _vm()
        # the end card, back to front: the pill, its text and ✓, the sparks, the hearts, the mascot
        self.pill = _vm(stroke=True)
        self.pill_text = _vm()
        self.pill_check = _vm(stroke=True)
        self.sparks = _vm()
        self.heart = _vm(stroke=True)
        self.small_hearts = [_vm() for _ in range(3)]
        self.mascot = self._mascot_image()
        self.mascot_rest = self.mascot.points.copy()
        self.mascot.set_opacity(0)
        self._mascot_on = False
        parts = [*self.pill_and_card(), self.swipe, *self.shadow, self.text]
        self.group = Group(*parts).set_z_index(Z)
        self.group.add_updater(lambda m, dt: self.update(self.scene.now))  # dt: a time-based updater, so waits redraw
        scene.add(self.group)
        self.update(0.0)

    def pill_and_card(self) -> list:
        return [self.pill, self.pill_text, self.pill_check, self.sparks, self.heart, *self.small_hearts, self.mascot]

    def _mascot_image(self) -> ImageMobject:
        from PIL import Image
        im = Image.open(MASCOT).convert("RGBA")
        w_src = im.width
        self.mascot_h = MASCOT_W * im.height / im.width  # the CSS box: 300 px wide at the image's aspect
        if self.L["sticker"]:
            # four drop-shadows of 4 px in the sticker colour (kit.tsx), in source pixels
            d = round(4 * w_src / MASCOT_W)
            big = Image.new("RGBA", (im.width + 2 * d, im.height + 2 * d), (0, 0, 0, 0))
            alpha = Image.new("L", big.size, 0)
            for dx, dy in ((d, 0), (-d, 0), (0, d), (0, -d)):
                alpha.paste(im.getchannel("A"), (d + dx, d + dy), im.getchannel("A"))
            edge = Image.new("RGBA", big.size, self.L["sticker"])
            edge.putalpha(alpha)
            big.alpha_composite(edge)
            big.alpha_composite(im, (d, d))
            im = big
        m = ImageMobject(np.array(im))
        m.set(width=px(MASCOT_W * im.width / w_src)).move_to(ORIGIN)
        m.no_boil = True
        return m

    # ---------------------------------------------------------------- per frame
    def update(self, t: float):
        cam = self.scene.camera.frame
        s = cam.width / config.frame_width
        c = cam.get_center()
        cap = self._caption_state(t)
        card = round(t - self.card_from, 4) if t >= self.card_from else None
        key = (cap, card, round(s, 6), tuple(np.round(c, 6)))
        if key == self._key:
            return
        self._key = key
        place = lambda pts: pts * s + c  # noqa: E731  screen-fixed: through the current camera frame
        self._draw_captions(cap, place, s)
        self._draw_card(card, place, s)

    def _caption_state(self, t: float):
        """(page index, current word, its highlighter progress, the page's appear progress), or None: CaptionsV2."""
        pages = self.pages
        for i, p in enumerate(pages):
            until = min(pages[i + 1]["start"] - 0.05, p["end"] + CAP_HOLD) if i + 1 < len(pages) else self.cap_end - 0.3
            if p["start"] - 0.05 <= t < until:
                appear = clamp01((t - (p["start"] - 0.05)) / 0.12)
                cur = -1
                for k, w in enumerate(p["words"]):
                    if t >= w["start"] - 0.02:
                        cur = k
                k_in = clamp01((t - p["words"][cur]["start"] + 0.02) / 0.1) if cur >= 0 else 0.0
                return i, cur, round(k_in, 4), round(appear, 4)
        return None

    def _layout(self, i: int) -> tuple[list[dict], float]:
        """Each word's outline points (placed), left edge, width and line top, in px, for page i: greedy wrapping of
        inline-block words (width plus 2 x 14 px margin) in the 760 px box, each line centred, as the browser does."""
        if i not in self._layouts:
            page = self.pages[i]
            size = page["size"]
            words = [_text(w["w"], size, CAP_WEIGHT) for w in page["words"]]
            lines, cur = [[]], 0.0
            for k, (_, adv) in enumerate(words):
                need = adv + 2 * CAP_MARGIN
                if cur > 0 and cur + need > CAP_W:
                    lines.append([])
                    cur = 0.0
                lines[-1].append(k)
                cur += need
            lh = CAP_LINE * size
            base = _baseline(size, CAP_LINE)
            out: list[dict] = [{}] * len(words)
            for li, ks in enumerate(lines):
                x = CAP_LEFT + (CAP_W - sum(words[k][1] + 2 * CAP_MARGIN for k in ks)) / 2
                top = CAP_TOP + li * lh
                for k in ks:
                    left = x + CAP_MARGIN
                    out[k] = {"pts": words[k][0] + P(left, top + base), "left": left, "w": words[k][1], "top": top}
                    x += words[k][1] + 2 * CAP_MARGIN
            self._layouts[i] = (out, lh)
        return self._layouts[i]

    def _draw_captions(self, state, place, s: float):
        cap = self.L["cap"]
        if state is None:
            for m in (*self.shadow, self.swipe, self.text):
                m.set_points(HIDDEN.copy())
                m.set_fill(opacity=0).set_stroke(opacity=0)
            return
        i, cur, k_in, appear = state
        words, lh = self._layout(i)
        drop = np.array([0.0, -px((1 - appear) * 16), 0.0])  # translateY((1 - appear) * 16px)
        pts = np.concatenate([w["pts"] for w in words if len(w["pts"])]) + drop
        self.text.set_points(place(pts))
        self.text.set_fill(cap["ink"], opacity=appear)
        if cap["shadow"]:
            dy, blur, alpha = cap["shadow"]
            # a Gaussian halo approximated by three layers: the glyphs, and the glyphs grown by blur/2 and blur px
            for m, grow in zip(self.shadow, (0.0, blur / 2, blur)):
                m.set_points(place(pts + np.array([0.0, -px(dy), 0.0])))
                m.set_fill("#000000", opacity=alpha / 3 * appear)
                m.set_stroke("#000000", width=sw(2 * grow) * s, opacity=(alpha / 3 * appear) if grow else 0)
        if cur >= 0 and k_in > 0:
            w = words[cur]
            x0, y0 = w["left"] - 10, w["top"] + 0.5 * lh
            box = _rounded_box(x0, y0, x0 + (w["w"] + 20) * k_in, y0 + 0.42 * lh, 10)
            box = _rotate(box, -1.5, P(x0 + (w["w"] + 20) * k_in / 2, y0 + 0.21 * lh))
            self.swipe.set_points(place(box + drop))
            self.swipe.set_fill(cap["hi"], opacity=appear)
        else:
            self.swipe.set_points(HIDDEN.copy())
            self.swipe.set_fill(opacity=0)

    def _draw_card(self, k, place, s: float):
        L = self.L
        if k is None:
            for m in self.pill_and_card():
                if m is self.mascot:
                    if self._mascot_on:
                        m.set_opacity(0)
                        self._mascot_on = False
                else:
                    m.set_points(HIDDEN.copy())
                    m.set_fill(opacity=0).set_stroke(opacity=0)
            return
        up = min(1.08, pop(k, 0, 8, 0.55))
        lean1 = ramp(k, 0.7, 0.3, EASE_OUT) * (1 - ramp(k, 1.2, 0.3))
        press1 = ramp(k, 0.95, 0.08) * (1 - ramp(k, 1.1, 0.15))
        done = k >= 1.05
        spark = ramp(k, 1.05, 0.6)
        hop = ramp(k, 1.5, 0.75, LINEAR)
        arc = math.sin(math.pi * hop) * 180
        lean2 = ramp(k, 2.3, 0.25, EASE_OUT) * (1 - ramp(k, 2.75, 0.3))
        liked = ramp(k, 2.5, 0.5)
        wave = math.sin((k - 3.0) * 12) * 6 if k > 3.0 else 0.0
        mx = lerp(lerp(120, 170, lean1), LIKE_AT[0] - 300, hop) + 30 * lean2
        my = lerp(lerp(1560, 1110, min(1.0, up)), LIKE_AT[1] - 70, hop) - arc + 10 * lean2

        # the pill: an inline-block span (padding 18/34, a lineW border, radius 44) in a div at (420, 1250), scaled about
        # the div's left middle; text white on bone, then «✓ Բաժանորդագրված» in dim on panel with a faint border
        bw = L["lineW"]
        tpts, adv = _text(PILL_DONE if done else PILL_TEXT, PILL_SIZE, PILL_WEIGHT)
        space = _text(" ", PILL_SIZE, PILL_WEIGHT)[1]
        text_w = adv + (CHECK_EM * PILL_SIZE + space if done else 0)
        content_h = PILL_SIZE * 1.36  # line-height normal: (ascent + descent + line gap) / em of Noto Sans Armenian
        x0, y0 = PILL_AT
        x1, y1 = x0 + text_w + 2 * PILL_PAD[1] + 2 * bw, y0 + content_h + 2 * PILL_PAD[0] + 2 * bw
        origin = P(x0, (y0 + y1) / 2)
        scale = (0.7 + 0.3 * min(1.0, up)) * (1 - 0.1 * press1)
        opacity = clamp01(up * 2) * (1 - ramp(k, 1.9, 0.4))
        sc = lambda pts: place((pts - origin) * scale + origin)  # noqa: E731
        box = _rounded_box(x0 + bw / 2, y0 + bw / 2, x1 - bw / 2, y1 - bw / 2, PILL_RADIUS - bw / 2)
        self.pill.set_points(sc(box))
        self.pill.set_fill(L["panel"] if done else L["bone"], opacity=opacity)
        self.pill.set_stroke(L["faint"] if done else L["headLine"], width=sw(bw) * scale * s, opacity=opacity)
        bx = x0 + bw + PILL_PAD[1]
        base = y0 + bw + PILL_PAD[0] + _baseline(PILL_SIZE, None)
        if done:
            self.pill_check.set_points(sc(_check(bx, base, PILL_SIZE)))
            self.pill_check.set_stroke(L["dim"], width=sw(0.13 * PILL_SIZE) * scale * s, opacity=opacity)
            bx += CHECK_EM * PILL_SIZE + space
        else:
            self.pill_check.set_points(HIDDEN.copy())
            self.pill_check.set_stroke(opacity=0)
        self.pill_text.set_points(sc(tpts + P(bx, base)))
        self.pill_text.set_fill(L["dim"] if done else "#FFFFFF", opacity=opacity)
        # five sparks (12 px dots) inside the scaled div, flying out from (40, 40) after the press
        if spark > 0:
            dots = []
            for j in range(5):
                a = math.radians(-150 + j * 30)
                cx = x0 + 40 + math.cos(a) * (30 + 50 * spark) + 6
                cy = y0 + 40 + math.sin(a) * (30 + 50 * spark) + 6
                dots.append(_rounded_box(cx - 6, cy - 6, cx + 6, cy + 6, 6))
            self.sparks.set_points(sc(np.concatenate(dots)))
            self.sparks.set_fill(L["hot"], opacity=(1 - spark) * opacity)
        else:
            self.sparks.set_points(HIDDEN.copy())
            self.sparks.set_fill(opacity=0)
        # the like: a heart that pops where the platform's like button sits, and three small ones floating up
        if liked > 0:
            hs = 3.4 * min(1.15, pop(k, 2.5, 10, 0.45))
            self.heart.set_points(place(_heart(*LIKE_AT, hs)))
            o = 1 - ramp(k, 3.2, 0.5)
            self.heart.set_fill(L["bone"], opacity=o)
            self.heart.set_stroke(L["headLine"], width=sw(2.5 * hs) * s, opacity=o)
            for j, m in enumerate(self.small_hearts):
                f = ramp(k, 2.6 + j * 0.12, 0.9, LINEAR)
                tx, ty = (j - 1) * 40 + 10 * math.sin(f * 6 + j), -60 - 180 * f
                m.set_points(place(_heart(*LIKE_AT, 1.1 - 0.4 * f, tx, ty)))
                m.set_fill(L["bone"], opacity=1 - f if f > 0 else 0)
        else:
            for m in (self.heart, *self.small_hearts):
                m.set_points(HIDDEN.copy())
                m.set_fill(opacity=0).set_stroke(opacity=0)
        # the mascot: a 300 px wide box with its top-left at (mx, my), rotated about 50% / 90% of the box; the image is
        # centred on the box (with a sticker edge it is padded evenly, so its centre stays the box's centre)
        centre = P(mx + MASCOT_W / 2, my + self.mascot_h / 2)
        pts = _rotate(self.mascot_rest + centre, lerp(-4, 16, max(lean1, lean2)) + wave,
                      P(mx + MASCOT_W / 2, my + 0.9 * self.mascot_h))
        self.mascot.points = place(pts)
        if not self._mascot_on:
            self.mascot.set_opacity(1)
            self._mascot_on = True


def end_card_cues(card_from: float) -> list[dict]:
    """The end card's six sounds as cues in seconds (kit.tsx SubscribeEnd)."""
    return [{"t": round(card_from + dt, 3), "name": name} for dt, name in END_CARD_CUES]


def mix_sound(scene, cues: list[dict], narration: Path, t0: float, t1: float) -> dict:
    """Lay the narration and every cue on the render's sound track, for the video stretch t0..t1 (scene seconds):
    the narration at full level, each cue at its own gain or sfx.tsx's, cut at 1.5 s (the moo at 3.2 s), started on
    its frame as Remotion does. The track is padded with silence to the video's length (the mux stops at the shorter
    stream). Returns the mix's sample peak, so the caller can report clipping."""
    from pydub import AudioSegment
    fps = config.frame_rate
    fw = scene.renderer.file_writer
    length_ms = int(round((t1 - t0) * 1000))
    # stereo with the mono sounds at full level in both channels, as Remotion mixes them: left mono, manim's AAC step
    # spreads it over two channels at -3 dB each, and the Short came out 3 dB quieter than the Remotion finals (measured
    # 2026-12-12 on bulls_cows: -16.9 against -13.9 LUFS over the same 6.7 s)
    track = AudioSegment.silent(duration=length_ms, frame_rate=48000).set_channels(2)
    narr = AudioSegment.from_file(narration)
    track = track.overlay(narr[int(round(t0 * 1000)):])
    used = 0
    for c in cues:
        t = round(c["t"] * fps) / fps - t0
        if t < 0 or t >= t1 - t0:
            continue
        name = c["name"]
        seg = AudioSegment.from_file(SFX_DIR / f"{name}.wav")
        seg = seg[:int(SFX_DUR.get(name, SFX_CAP_S) * 1000)]
        gain = c.get("gain", SFX_GAIN[name])
        track = track.overlay(seg.apply_gain(20 * math.log10(gain)), position=int(round(t * 1000)))
        used += 1
    peak = track.max / track.max_possible_amplitude
    fw.add_audio_segment(track, 0.0)
    return {"cues": used, "peak_dbfs": round(20 * math.log10(max(peak, 1e-9)), 2), "seconds": round(len(track) / 1000, 3)}
