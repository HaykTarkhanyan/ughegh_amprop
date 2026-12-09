# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools==4.60.1"]
# ///
"""Build a webinar banner for the Idiot Brain series: SVG source + PNG, two sizes.

Run:  uv run 01_idiot_brain/banner/build_banner.py                (webinar 1, ~20 s: four headless Edge renders)
      uv run 01_idiot_brain/banner/build_banner.py --webinar 2    (~4 s: two renders, v2 look only; any of 2-8)
      uv run 01_idiot_brain/banner/build_banner.py --thumbnails   (YouTube thumbnails of all 8 webinars, ~1-2 min;
                                                                   add --webinar N for one, ~10-30 s; see THUMBS)
Out:  webinar 1:  01_idiot_brain/banner/out/<version>/...   (both versions; the slides' title_banner.pdf comes from v2_glazz)
      webinar N:  01_idiot_brain/banner/out/webinar0N/...   (v2_glazz, the look chosen in DECISIONS.md #5)
      banner_1920x1080.{svg,png}  - post (16:9)
      banner_1600x640.{svg,png}   - Discord event cover (2.5:1)
      thumbnails/webinar0N_thumbnail.{svg,png}  - YouTube thumbnail, 1920x1080, no date/time/place
Versions differ only in the title look (VERSIONS below). Edit WEBINARS to change the wording.
Fonts: assets/fonts (fonter.am), emoji: assets/emoji (Twemoji 15.1.0).
"""
import argparse
import base64
import logging
import math
import struct
import subprocess
import tempfile
import time
from pathlib import Path
from xml.sax.saxutils import escape

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ASSETS = HERE / "assets"
OUT = HERE / "out"
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

(ROOT / "logs").mkdir(exist_ok=True)
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    handlers=[logging.StreamHandler(), logging.FileHandler(ROOT / "logs" / "build_banner.log", encoding="utf-8")],
)
log = logging.getLogger("build_banner")

# Loose emoji around the layout: each webinar names 6 (wide) and 3 (cover), placed at these (x, y, size, rotation)
DECOR_WIDE_AT = [(1480, 40, 96, -12), (880, 205, 80, 14), (1110, 900, 104, -10),
                 (1420, 935, 88, 18), (1700, 905, 100, 8), (1810, 60, 84, 0)]
DECOR_COVER_AT = [(760, 40, 70, -12), (1440, 548, 70, -10), (1300, 560, 64, 8)]
NO_DATE = "Ամսաթիվը՝ շուտով"  # shown when "date" is None; the time is then left out too

# Chips: at most four short labels that make sense without the slides (five longer ones push the date off)
WEBINARS = {
    1: {
        "tag": "Վեբինար #1",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("rollercoaster", "ծովախտ"), ("doughnut", "ախորժակ"), ("sleep", "քուն"),
                  ("scream", "վախ"), ("thought", "հիշողություն")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": "Ուրբաթ, հոկտեմբերի 23",
        "time": "18:30",
        "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Ուղեղը չի", "արձագանքում"],
        "error_hint": "Սպասե՞լ, թե՞ փակել",
        "buttons": ["Սպասել", "Փակել"],
        "decor_wide": ["zzz", "question", "nausea", "key", "cake", "cyclone"],
        "decor_cover": ["zzz", "nausea", "cake"],
    },
    2: {  # chapter 2, memory
        "tag": "Վեբինար #2",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("door", "մոռացկոտություն"), ("eyes", "դեմք ու անուն"), ("wine", "ալկոհոլ"),
                  ("magnifier", "կեղծ հիշողություն")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        # was Friday 30 Oct, 18:30; postponed, and Hayk (2026-11-12): no date at all, since this banner is
        # also the deck's title slide (show_date=False drops the date and time, not even NO_DATE)
        "date": None, "time": None, "show_date": False,
        "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Ֆայլը", "չի գտնվել"],
        "error_hint": "Փնտրե՞լ, թե՞ հորինել",
        "buttons": ["Փնտրել", "Հորինել"],
        "decor_wide": ["floppy", "question", "puzzle", "key", "mirror", "thought"],
        "decor_cover": ["floppy", "puzzle", "key"],
    },
    3: {  # chapter 3, fear; dates for 3-8 not set yet (2026-10-26)
        "tag": "Վեբինար #3",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("clover", "սնահավատություն"), ("spider", "ֆոբիաներ"), ("pumpkin", "սարսափ ֆիլմեր"),
                  ("thumbsdown", "քննադատություն")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Վտանգ է", "հայտնաբերվել"],
        "error_hint": "Կռվե՞լ, թե՞ փախչել",
        "buttons": ["Կռվել", "Փախչել"],
        "decor_wide": ["bat", "ghost", "snake", "spiderweb", "hauntedhouse", "blackcat"],
        "decor_cover": ["bat", "snake", "ghost"],
    },
    4: {  # chapter 4, intelligence
        "tag": "Վեբինար #4",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("numbers", "IQ թեստեր"), ("loudspeaker", "ինքնավստահություն"), ("puzzle", "խաչբառեր"),
                  ("giraffe", "հասակ ու խելք")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Խելքը չի", "հաջողվում չափել"],
        "error_hint": "Ստուգե՞լ, թե՞ վստահել",
        "buttons": ["Ստուգել", "Վստահել"],
        "decor_wide": ["graduation", "question", "chess", "abacus", "exploding", "glasses"],
        "decor_cover": ["graduation", "chess", "exploding"],
    },
    5: {  # chapter 5, perception
        "tag": "Վեբինար #5",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("nose", "հոտ ու համ"), ("eye", "տեսողություն"), ("ear", "լսողություն"),
                  ("headphones", "ուշադրություն")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Իրականությունը", "բեռնված է 1%-ով"],
        "error_hint": "Տեսնե՞լ, թե՞ գուշակել",
        "buttons": ["Տեսնել", "Գուշակել"],
        "decor_wide": ["rose", "eyes", "bread", "candy", "magicwand", "feather"],
        "decor_cover": ["rose", "bread", "magicwand"],
    },
    6: {  # chapter 6, personality
        "tag": "Վեբինար #6",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("masks", "անհատականության թեստեր"), ("angry", "զայրույթ"), ("rocket", "մոտիվացիա"),
                  ("laughing", "հումոր")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Անձը", "չի գտնվել"],
        "error_hint": "Բարկանա՞լ, թե՞ ծիծաղել",
        "buttons": ["Բարկանալ", "Ծիծաղել"],
        "decor_wide": ["crystalball", "question", "volcano", "railway", "joker", "rofl"],
        "decor_cover": ["crystalball", "volcano", "joker"],
    },
    7: {  # chapter 7, other people ("Group hug!")
        "tag": "Վեբինար #7",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("carrot", "համոզում"), ("brokenheart", "սեր ու բաժանում"), ("people", "խմբի ուժը"),
                  ("imp", "դաժանություն")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Իսկ մարդիկ", "ի՞նչ կասեն"],
        "error_hint": "Գրկե՞լ, թե՞ հեռանալ",
        "buttons": ["Գրկել", "Հեռանալ"],
        "decor_wide": ["hug", "handshake", "sheep", "clapping", "loveletter", "kiss"],
        "decor_cover": ["hug", "handshake", "sheep"],
    },
    8: {  # chapter 8 + afterword, mental health; the popup stays gentle (no joke about the illnesses themselves)
        "tag": "Վեբինար #8",
        "title": ["Ապուշ", "ուղեղը"],
        "chips": [("raincloud", "դեպրեսիա"), ("battery", "սթրես"), ("monkey", "կախվածություն"),
                  ("speakinghead", "հալյուցինացիաներ")],
        "credit": "Դին Բըրնեթի «The Idiot Brain» գրքի հիման վրա",
        "date": None, "time": None, "place": "Zoom",
        "window_title": "ուղեղ.exe",
        "error": ["Տեղի է ունեցել", "անսպասելի սխալ"],
        "error_hint": "Սա թուլություն չէ",
        "buttons": ["Հասկանալ", "Աջակցել"],
        "decor_wide": ["raincloud", "question", "sunbehindcloud", "lotus", "rainbow", "sunrise"],
        "decor_cover": ["sunbehindcloud", "rainbow", "lotus"],
    },
}
TEXT = WEBINARS[1]  # replaced in main() by --webinar

PLUM, PINK, CREAM, WHITE = "#4A2340", "#F7A8C4", "#FFF6EC", "#FFFDF9"
PEACH, LAVENDER, MINT, BUTTER, BLUSH = "#FFD9C2", "#D9C8F5", "#B5E8D5", "#FFE8A3", "#FF8FA8"

# YouTube thumbnails (--thumbnails): no date, time or place. Topic = the chapter name the decks use, the speech
# bubble = the banner popup's line (bubble=None), the mascot mood comes from slides/common/art (build_art.py).
# props = 3 emoji from assets/emoji (at PROPS_AT unless props_at is given). hero="series": the big text is the
# series name and the topic goes in a chip under it. Webinar 8 stays gentle: a calm mood and the popup's "not a
# weakness" line.
PROPS_AT = [(800, 860, 180, -12), (1780, 430, 130, 16), (96, 880, 150, -8)]
THUMBS = {
    # Hayk's pick from four takes (2026-10-27): the series name big, the bubble from the deck's brain-thoughts frame
    1: dict(hero="series", topic=["Մարմնի", "կառավարում"], mood="sick", bg=PEACH, bubble=["Թույն է։", "Փսխե՛լ"],
            props=["rollercoaster", "doughnut", "zzz"], props_at=[(870, 820, 170, -12), (1780, 430, 130, 16),
                                                                  (700, 160, 140, -8)]),
    2: dict(topic=["Հիշողություն"], mood="confused", bg=LAVENDER, props=["floppy", "puzzle", "question"]),
    3: dict(topic=["Վախ"], mood="scared", bg=PLUM, props=["ghost", "pumpkin", "snake"]),  # dark emoji vanish on plum
    4: dict(topic=["Խելք"], mood="smug", bg=BUTTER, props=["graduation", "exploding", "chess"]),
    5: dict(topic=["Ընկալում"], mood="panic", bg=MINT, props=["eye", "ear", "nose"]),
    6: dict(topic=["Անհատա-", "կանություն"], mood="angry", bg=PEACH, props=["masks", "volcano", "joker"]),
    7: dict(topic=["Ուրիշ", "մարդիկ"], mood="happy", bg=LAVENDER, props=["hug", "handshake", "clapping"]),
    8: dict(topic=["Երբ ուղեղը", "փչանում է"], mood="thinking", bg=MINT, props=["sunbehindcloud", "rainbow", "lotus"],
            bubble=["Սա թուլություն չէ"]),
}
YOUTUBE_MAX_BYTES = 2 * 1024 * 1024  # the upload limit from the YouTube mobile app (desktop allows more)

FONTS = {
    ("Bubble", 400): "MyBubbleFont-Regular.ttf",
    ("Glazz", 400): "GlazzArm-Regular.ttf",
    ("Mardoto", 400): "Mardoto-Regular.ttf",
    ("Mardoto", 500): "Mardoto-Medium.ttf",
    ("Mardoto", 700): "Mardoto-Bold.ttf",
    ("Mardoto", 900): "Mardoto-Black.ttf",
}
# title look per version (DECISIONS.md #4, #5); stroke / shadow_stroke = plum outline width as a share of the font size
VERSIONS = {
    "v1_bubble": dict(family="Bubble", fill=PINK, stroke=0.06, shadow=PLUM, shadow_stroke=0),
    "v2_glazz": dict(family="Glazz", fill=PLUM, stroke=0, shadow=MINT, shadow_stroke=0),
}


def b64(path):
    return base64.b64encode(path.read_bytes()).decode("ascii")


class Metrics:
    """Glyph coverage and advance widths, so text can be checked and boxes sized to fit."""

    def __init__(self, path):
        font = TTFont(path)
        self.cmap, self.hmtx, self.upm = font.getBestCmap(), font["hmtx"].metrics, font["head"].unitsPerEm
        self.glyphs = font.getGlyphSet()

    def ink(self, s, size):
        """(height above baseline, depth below baseline) of the actual letter shapes in s."""
        self.check(s)
        top, bottom = 0, 0
        for c in s:
            if c.isspace():
                continue
            pen = BoundsPen(self.glyphs)
            self.glyphs[self.cmap[ord(c)]].draw(pen)
            if pen.bounds:
                bottom, top = min(bottom, pen.bounds[1]), max(top, pen.bounds[3])
        return top * size / self.upm, -bottom * size / self.upm

    def check(self, s):
        missing = sorted({c for c in s if not c.isspace() and ord(c) not in self.cmap})
        if missing:
            raise ValueError(f"font has no glyphs for {''.join(missing)!r} in {s!r}")

    def width(self, s, size):
        self.check(s)
        return sum(self.hmtx[self.cmap[ord(c)]][0] for c in s if ord(c) in self.cmap) * size / self.upm


METRICS = {key: Metrics(ASSETS / "fonts" / f) for key, f in FONTS.items()}
FONT_FACES = {
    (fam, wt): f"@font-face{{font-family:'{fam}';font-weight:{wt};src:url(data:font/ttf;base64,{b64(ASSETS / 'fonts' / f)}) format('truetype');}}"
    for (fam, wt), f in FONTS.items()
}
EMOJI = {p.stem: b64(p) for p in (ASSETS / "emoji").glob("*.svg")}
MASCOT = b64(HERE / "mascot.svg")


def text(x, y, s, family="Mardoto", weight=700, size=40, fill=PLUM, anchor="start", extra=""):
    METRICS[(family, weight)].check(s)
    return (f'<text x="{x:.1f}" y="{y:.1f}" font-family="{family}" font-weight="{weight}" font-size="{size:.1f}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{escape(s)}</text>')


def fit(s, family, weight, size, max_w):
    w = METRICS[(family, weight)].width(s, size)
    return size if w <= max_w else size * max_w / w


def emoji(name, x, y, size, rot=0):
    return (f'<image href="data:image/svg+xml;base64,{EMOJI[name]}" x="{x:.1f}" y="{y:.1f}" width="{size}" height="{size}" '
            f'transform="rotate({rot} {x + size / 2:.1f} {y + size / 2:.1f})"/>')


def circle(cx, cy, r, fill, opacity):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" opacity="{opacity}"/>'


def pill(x, y, h, s, fill, size, weight=700, icon=None, shadow=6, stroke=5):
    """Rounded label with a hard plum shadow; returns (svg, width)."""
    pad = h * 0.38
    icon_w = h * 0.64 + 12 if icon else 0
    w = 2 * pad + icon_w + METRICS[("Mardoto", weight)].width(s, size)
    parts = [f'<rect x="{x + shadow}" y="{y + shadow}" width="{w:.1f}" height="{h}" rx="{h / 2}" fill="{PLUM}"/>',
             f'<rect x="{x}" y="{y}" width="{w:.1f}" height="{h}" rx="{h / 2}" fill="{fill}" stroke="{PLUM}" stroke-width="{stroke}"/>']
    if icon:
        parts.append(emoji(icon, x + pad, y + h * 0.18, h * 0.64))
    parts.append(text(x + pad + icon_w, y + h / 2 + size * 0.36, s, weight=weight, size=size))
    return "\n".join(parts), w


def chip_rows(x0, y0, max_x, h, size, gap):
    """Topic chips (emoji + word), wrapped onto new rows; returns (svg, bottom y)."""
    out, x, y = [], x0, y0
    for icon, label in TEXT["chips"]:
        svg, w = pill(x, y, h, label, WHITE, size, icon=icon, shadow=5, stroke=4)
        if x + w > max_x and x > x0:
            x, y = x0, y + h + gap
            svg, w = pill(x, y, h, label, WHITE, size, icon=icon, shadow=5, stroke=4)
        out.append(svg)
        x += w + gap
    return "\n".join(out), y + h


def outline(width):
    return f'stroke="{PLUM}" stroke-width="{width:.1f}" paint-order="stroke" stroke-linejoin="round"' if width else ""


def title(x, top, style, size, lines=None):
    """Two-line title with a hard offset shadow, letters starting exactly at `top`; returns (svg, y where the ink ends)."""
    family = style["family"]
    m = METRICS[(family, 400)]
    out, y = [], top
    for s in lines or TEXT["title"]:
        rise, drop = m.ink(s, size)
        base = y + rise
        out.append(text(x + size * 0.05, base + size * 0.05, s, family, 400, size, fill=style["shadow"],
                        extra=outline(size * style["shadow_stroke"])))
        out.append(text(x, base, s, family, 400, size, fill=style["fill"], extra=outline(size * style["stroke"])))
        y = base + drop + size * 0.12
    return "\n".join(out), y - size * 0.12


def date_row(x, y, icon, size, gap=40):
    parts = []
    items = []
    if TEXT.get("show_date", True):
        items.append(("spiral_calendar", TEXT["date"] or NO_DATE))
        if TEXT["date"]:
            items.append(("clock_630", TEXT["time"]))
    items.append(("laptop", TEXT["place"]))
    for name, s in items:
        parts.append(emoji(name, x, y - icon * 0.82, icon))
        x += icon + 12
        parts.append(text(x, y, s, size=size))
        x += METRICS[("Mardoto", 700)].width(s, size) + gap
    return "\n".join(parts)


def spinner(cx, cy, r=24, dot=6.5):
    """'Loading' ring of 8 dots, fading - the brain is frozen."""
    dots = []
    for k in range(8):
        a = k * 45
        dots.append(f'<circle cx="{r}" cy="0" r="{dot}" fill="{PLUM}" opacity="{(k + 1) / 8:.2f}" transform="rotate({a})"/>')
    return f'<g transform="translate({cx} {cy})">{"".join(dots)}</g>'


def button(x, y, w, h, s, fill, size=34):
    return (f'<rect x="{x + 6}" y="{y + 6}" width="{w}" height="{h}" rx="16" fill="{PLUM}"/>'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="16" fill="{fill}" stroke="{PLUM}" stroke-width="5"/>'
            + text(x + w / 2, y + h / 2 + 12, s, size=size, anchor="middle"))


def window(transform):
    """The 'Brain.exe is not responding' popup, drawn in an 800x600 local box."""
    W, H, R, BAR = 800, 600, 26, 88
    p = [f'<g transform="{transform}">',
         f'<rect x="16" y="16" width="{W}" height="{H}" rx="{R}" fill="{PLUM}"/>',
         f'<rect x="0" y="0" width="{W}" height="{H}" rx="{R}" fill="{WHITE}" stroke="{PLUM}" stroke-width="6"/>',
         f'<path d="M0,{BAR} V{R} A{R},{R} 0 0 1 {R},0 H{W - R} A{R},{R} 0 0 1 {W},{R} V{BAR} Z" '
         f'fill="{PINK}" stroke="{PLUM}" stroke-width="6" stroke-linejoin="round"/>',
         emoji("warning", 26, 16, 56),
         text(98, 60, TEXT["window_title"], size=38)]
    for i, (fill, kind) in enumerate([(WHITE, "min"), (WHITE, "max"), (BLUSH, "close")]):
        bx, by = W - 20 - 46 - (2 - i) * 58, 21
        cx, cy = bx + 23, by + 23
        glyph = {"min": f"M{cx - 11},{cy + 8} H{cx + 11}",
                 "max": f"M{cx - 10},{cy - 10} h20 v20 h-20 z",
                 "close": f"M{cx - 10},{cy - 10} L{cx + 10},{cy + 10} M{cx + 10},{cy - 10} L{cx - 10},{cy + 10}"}[kind]
        p += [f'<rect x="{bx}" y="{by}" width="46" height="46" rx="10" fill="{fill}" stroke="{PLUM}" stroke-width="5"/>',
              f'<path d="{glyph}" fill="none" stroke="{PLUM}" stroke-width="5" stroke-linecap="round"/>']
    p.append(f'<image href="data:image/svg+xml;base64,{MASCOT}" x="10" y="128" width="380" height="362"/>')
    p.append(spinner(372, 150))
    size = min(fit(s, "Mardoto", 900, 56, 360) for s in TEXT["error"])
    y = 250
    for s in TEXT["error"]:
        p.append(text(412, y, s, weight=900, size=size))
        y += size * 1.15
    hint_size = fit(TEXT["error_hint"], "Mardoto", 500, 30, 360)
    p.append(text(412, y + 22, TEXT["error_hint"], weight=500, size=hint_size, extra='opacity="0.75"'))
    # both labels share one size, shrunk only if the longer one would not fit inside its 170 px button
    bsize = min(fit(s, "Mardoto", 700, 34, 146) for s in TEXT["buttons"])
    p.append(button(412, 480, 170, 78, TEXT["buttons"][0], MINT, bsize))
    p.append(button(602, 480, 170, 78, TEXT["buttons"][1], PEACH, bsize))
    p.append("</g>")
    return "\n".join(p)


def background(W, H, blobs):
    return (f'<rect width="{W}" height="{H}" fill="{CREAM}"/>'
            f'<defs><pattern id="dots" width="44" height="44" patternUnits="userSpaceOnUse">'
            f'<circle cx="22" cy="22" r="3" fill="{PLUM}" opacity="0.07"/></pattern></defs>'
            f'<rect width="{W}" height="{H}" fill="url(#dots)"/>' + "".join(blobs))


def wide(style):
    W, H = 1920, 1080
    body = [background(W, H, [circle(1720, 140, 330, PEACH, 0.6), circle(120, 1010, 300, LAVENDER, 0.5),
                              circle(980, 1110, 230, MINT, 0.5), circle(880, 40, 120, BUTTER, 0.7)])]
    body.append(pill(110, 80, 74, TEXT["tag"], LAVENDER, 38)[0])
    tsize = min(fit(s, style["family"], 400, 210, 820) for s in TEXT["title"])
    svg, title_end = title(100, 80 + 74 + 56, style, tsize)
    body.append(svg)
    chips, bottom = chip_rows(110, title_end + 56, 960, 74, 34, 18)
    body.append(chips)
    body.append(text(112, bottom + 64, TEXT["credit"], weight=500, size=32, extra='opacity="0.85"'))
    if bottom + 160 > H - 40:
        raise ValueError(f"wide: the chips end at y={bottom:.0f}, so the date row falls off the banner; use fewer or shorter chips")
    body.append(date_row(110, bottom + 160, 46, 38))
    body.append(window("translate(1035 205) rotate(3 400 300)"))
    body += [emoji(name, *at) for name, at in zip(TEXT["decor_wide"], DECOR_WIDE_AT, strict=True)]
    return W, H, "\n".join(body)


def cover(style):
    W, H = 1600, 640
    body = [background(W, H, [circle(1500, 60, 220, PEACH, 0.6), circle(40, 640, 200, LAVENDER, 0.5),
                              circle(830, 700, 160, MINT, 0.5)])]
    body.append(pill(64, 30, 56, TEXT["tag"], LAVENDER, 28, shadow=5, stroke=4)[0])
    tsize = min(fit(s, style["family"], 400, 130, 560) for s in TEXT["title"])
    svg, title_end = title(56, 30 + 56 + 34, style, tsize)
    body.append(svg)
    chips, bottom = chip_rows(64, title_end + 34, 830, 54, 26, 12)
    body.append(chips)
    if bottom + 40 > 616 - 40:
        raise ValueError(f"cover: the chips end at y={bottom:.0f}, so the credit line runs into the date row; use fewer or shorter chips")
    body.append(text(66, bottom + 40, TEXT["credit"], weight=500, size=22, extra='opacity="0.85"'))
    body.append(date_row(64, 616, 34, 28, gap=30))
    body.append(window("translate(905 66) scale(0.76) rotate(3 400 300)"))
    body += [emoji(name, *at) for name, at in zip(TEXT["decor_cover"], DECOR_COVER_AT, strict=True)]
    return W, H, "\n".join(body)


def sunburst(cx, cy, fill, opacity, n=18, r=2200):
    """Comic rays behind the mascot: n wedges, each half a step wide."""
    step = 2 * math.pi / n
    wedges = []
    for k in range(n):
        a0, a1 = k * step, k * step + step / 2
        wedges.append(f"M{cx},{cy} L{cx + r * math.cos(a0):.0f},{cy + r * math.sin(a0):.0f} "
                      f"L{cx + r * math.cos(a1):.0f},{cy + r * math.sin(a1):.0f} Z")
    return f'<path d="{" ".join(wedges)}" fill="{fill}" opacity="{opacity}"/>'


def speech_bubble(x, y, lines, w, tip, size_max=76):
    """White comic bubble with a hard plum shadow and a tail ending at `tip`; text centred, one size for all lines."""
    size = min(fit(s, "Mardoto", 900, size_max, w - 90) for s in lines)
    h = 70 + size * 1.12 * len(lines)
    r, tx = 44, min(max(tip[0] - 70, x + 80), x + w - 180)  # tail base on the bottom edge, under the tip
    d = (f"M{x + r},{y} H{x + w - r} A{r},{r} 0 0 1 {x + w},{y + r} V{y + h - r} A{r},{r} 0 0 1 {x + w - r},{y + h} "
         f"H{tx + 110} L{tip[0]},{tip[1]} L{tx},{y + h} H{x + r} A{r},{r} 0 0 1 {x},{y + h - r} V{y + r} "
         f"A{r},{r} 0 0 1 {x + r},{y} Z")
    out = [f'<path d="{d}" fill="{PLUM}" transform="translate(10 10)"/>',
           f'<path d="{d}" fill="{WHITE}" stroke="{PLUM}" stroke-width="8" stroke-linejoin="round"/>']
    base = y + 35 + size * 0.86
    for s in lines:
        out.append(text(x + w / 2, base, s, weight=900, size=size, anchor="middle"))
        base += size * 1.12
    return "\n".join(out)


def thumbnail(n):
    """YouTube thumbnail, 1920x1080: episode sticker, big topic, the mascot in a mood saying the popup line.
    The bottom-right corner stays free of text: YouTube covers it with the video length."""
    W, H = 1920, 1080
    t = THUMBS[n]
    dark = t["bg"] == PLUM
    mood_svg = HERE.parent / "slides" / "common" / "art" / f"mascot_{t['mood']}.svg"
    if not mood_svg.exists():
        raise FileNotFoundError(f"{mood_svg} is missing; run slides/common/build_art.py first")
    mx, my, mw = 1000, 300, 860  # mascot box; the art is 420x400
    body = [f'<rect width="{W}" height="{H}" fill="{t["bg"]}"/>',
            sunburst(mx + mw / 2, my + 360, CREAM if dark else WHITE, 0.10 if dark else 0.45)]
    # episode sticker and series name, top left
    body.append(f'<g transform="rotate(-6 200 170)">'
                f'<circle cx="210" cy="180" r="104" fill="{PLUM}"/>'
                f'<circle cx="200" cy="170" r="104" fill="{BLUSH}" stroke="{PLUM}" stroke-width="9"/>'
                + text(200, 170 + 46, f"#{n}", weight=900, size=fit(f"#{n}", "Mardoto", 900, 128, 160),
                       fill=WHITE, anchor="middle", extra=outline(10)) + "</g>")
    series = t.get("hero") == "series"
    if not series:
        body.append(pill(336, 112, 106, "Ապուշ ուղեղը", WHITE, 60, weight=900, shadow=8, stroke=6)[0])
    # big text (the topic, or the series name): Glazz, as big as the longest line allows, centred in the left column
    style = dict(family="Glazz", fill=CREAM if dark else PLUM, stroke=0, shadow=BLUSH if dark else WHITE, shadow_stroke=0)
    lines = TEXT["title"] if series else t["topic"]
    top, bottom = (280, 860) if series else (320, 960)  # a series hero leaves room for the topic chip under it
    tsize = min(fit(s, "Glazz", 400, 300, 880) for s in lines)
    block = title(96, 0, style, tsize, lines=lines)[1]
    svg, end = title(96, top + (bottom - top - block) / 2, style, tsize, lines=lines)
    body.append(svg)
    if series:
        body.append(pill(104, end + 56, 100, " ".join(t["topic"]), WHITE, 54, weight=900, shadow=8, stroke=6)[0])
        end += 56 + 100
    if end > H - 60:
        raise ValueError(f"thumbnail {n}: the text ends at y={end:.0f}, past the bottom; shorten or split it")
    body.append(f'<image href="data:image/svg+xml;base64,{b64(mood_svg)}" x="{mx}" y="{my}" width="{mw}" '
                f'height="{mw * 400 / 420:.0f}" transform="rotate(-4 {mx + mw / 2} {my + 400})"/>')
    body.append(f'<g transform="rotate(-3 1400 190)">'
                + speech_bubble(985, 60, t.get("bubble") or WEBINARS[n]["error"], 830, (1330, 395)) + "</g>")
    for name, (x, y, size, rot) in zip(t["props"], t.get("props_at", PROPS_AT), strict=True):
        body.append(emoji(name, x, y, size, rot))
    return W, H, "\n".join(body)


def svg_doc(W, H, body, title_family):
    """Embed Mardoto plus this version's title font only, so each SVG carries no unused font."""
    css = "".join(face for (fam, _), face in FONT_FACES.items() if fam in ("Mardoto", title_family))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">\n'
            f"<style>{css}</style>\n{body}\n</svg>\n")


def render(svg_path, png_path, W, H):
    """Screenshot the SVG with headless Edge; fail if the PNG is missing, stale or the wrong size."""
    profile = Path(tempfile.gettempdir()) / "build_banner_edge_profile"
    started = time.time()
    cmd = [str(EDGE), "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={profile}",
           f"--window-size={W},{H}", f"--screenshot={png_path}", svg_path.as_uri()]
    subprocess.run(cmd, check=True, capture_output=True, timeout=120)
    if not png_path.exists() or png_path.stat().st_mtime < started - 1:
        raise RuntimeError(f"Edge did not write {png_path}")
    w, h = struct.unpack(">II", png_path.read_bytes()[16:24])
    if (w, h) != (W, H):
        raise RuntimeError(f"{png_path.name}: rendered {w}x{h}, expected {W}x{H}")


def main():
    global TEXT
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--webinar", type=int, choices=sorted(WEBINARS), help="default 1; with --thumbnails, only that one")
    p.add_argument("--thumbnails", action="store_true", help="build YouTube thumbnails (all webinars) instead")
    args = p.parse_args()
    t0 = time.time()
    if args.thumbnails:
        out = OUT / "thumbnails"
        out.mkdir(parents=True, exist_ok=True)
        for n in [args.webinar] if args.webinar else sorted(THUMBS):
            TEXT = WEBINARS[n]
            W, H, body = thumbnail(n)
            svg, png = out / f"webinar{n:02d}_thumbnail.svg", out / f"webinar{n:02d}_thumbnail.png"
            svg.write_text(svg_doc(W, H, body, "Glazz"), encoding="utf-8")
            render(svg, png, W, H)
            if png.stat().st_size > YOUTUBE_MAX_BYTES:
                raise ValueError(f"{png.name}: {png.stat().st_size / 1024:.0f} KB, over YouTube's 2 MB limit")
            log.info(f"thumbnail {n}/{len(THUMBS)}: png {png.stat().st_size / 1024:.0f} KB, {time.time() - t0:.0f} s")
        log.info(f"done in {time.time() - t0:.1f} s")
        return
    n = args.webinar or 1
    TEXT = WEBINARS[n]
    # webinar 1 keeps both looks and its old paths; later webinars get the chosen v2 look only
    versions = VERSIONS if n == 1 else {"v2_glazz": VERSIONS["v2_glazz"]}
    for version, style in versions.items():
        out = OUT / version if n == 1 else OUT / f"webinar{n:02d}"
        out.mkdir(parents=True, exist_ok=True)
        for name, build in (("banner_1920x1080", wide), ("banner_1600x640", cover)):
            W, H, body = build(style)
            svg, png = out / f"{name}.svg", out / f"{name}.png"
            svg.write_text(svg_doc(W, H, body, style["family"]), encoding="utf-8")
            render(svg, png, W, H)
            log.info(f"{version}/{name}: svg {svg.stat().st_size / 1024:.0f} KB, png {png.stat().st_size / 1024:.0f} KB")
    log.info(f"done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
