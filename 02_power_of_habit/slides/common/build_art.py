# /// script
# requires-python = ">=3.10"
# dependencies = []
# ///
"""Build the vector art The Power of Habit decks use: Twemoji icons and the lab-rat mascot in several moods.

Run:  uv run 02_power_of_habit/slides/common/build_art.py     (~30-60 s, most of it two headless Edge prints)
Out:  02_power_of_habit/slides/common/art/emoji.pdf     one Twemoji 15.1.0 icon per page (square)
      02_power_of_habit/slides/common/art/mascot.pdf    one rat mood per page (420x400)
      02_power_of_habit/slides/common/art/mascot_<mood>.svg  the same moods as SVG, for inspection and reuse
      02_power_of_habit/slides/common/art/art_index.tex  \\artpage{<kind>}{<name>}{<page>} lines read by preamble.tex
In LaTeX: \\emoji{cigarette}, \\bigemoji[2cm]{brain}, \\mascot[3cm]{thinking}. An unknown name stops the build.
Same approach as 01_idiot_brain/slides/common/build_art.py (headless Edge prints SVG pages to a vector PDF);
the SVGs are cached in art/twemoji/.
"""
import base64
import logging
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
ART = HERE / "art"
CACHE = ART / "twemoji"
EDGE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
TWEMOJI = "https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg/{}.svg"

(ROOT / "logs").mkdir(exist_ok=True)
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(message)s",
    handlers=[logging.StreamHandler(), logging.FileHandler(ROOT / "logs" / "build_art_power_of_habit.log", encoding="utf-8")],
)
log = logging.getLogger("build_art_power_of_habit")

# name used in LaTeX -> Twemoji file name (code points, lowercase hex)
EMOJI = {
    # general signs, boxes and the Telegram frame
    "warning": "26a0", "question": "2753", "check": "2705", "cross": "274c", "hand": "270b", "speech": "1f4ac",
    "testtube": "1f9ea", "microscope": "1f52c", "book": "1f4d6", "books": "1f4da", "bulb": "1f4a1", "phone": "1f4f1",
    "computer": "1f4bb", "pin": "1f4cc", "target": "1f3af", "repeat": "1f501", "sparkles": "2728", "chart": "1f4ca",
    "people": "1f465", "brain": "1f9e0", "hourglass": "23f3", "memo": "1f4dd", "thinking": "1f914", "clock": "23f0",
    # prologue: Lisa Allen, everyday habits, Kufa
    "cigarette": "1f6ac", "wine": "1f377", "money": "1f4b8", "runner": "1f3c3", "desert": "1f3dc", "camel": "1f42a",
    "pen": "1f58a", "taxi": "1f695", "house": "1f3e0", "ring": "1f48d", "graduation": "1f393", "sunrise": "1f305",
    "shower": "1f6bf", "toothbrush": "1faa5", "doughnut": "1f369", "shoe": "1f45f", "car": "1f697", "email": "1f4e7",
    "burger": "1f354", "salad": "1f957", "tv": "1f4fa", "kebab": "1f959", "crowd": "1f46b", "helmet": "1fa96",
    "flashlight": "1f526", "stone": "1faa8", "fire": "1f525",
    # chapter 1: the maze, the basal ganglia, the loop
    "rat": "1f400", "cheese": "1f9c0", "chocolate": "1f36b", "bell": "1f514", "lightning": "26a1", "zzz": "1f4a4",
    "key": "1f511", "trophy": "1f3c6", "gift": "1f381", "onion": "1f9c5",
    # added 2026-10-27 for the chapter agents (webinars 2-9); the art is frozen while they work
    # general: faces, hands, signs
    "smile": "1f604", "grin": "1f600", "worried": "1f61f", "sad": "1f622", "scream": "1f631", "nerd": "1f913",
    "facepalm": "1f926", "shrug": "1f937", "thumbsup": "1f44d", "thumbsdown": "1f44e", "clap": "1f44f",
    "pointright": "1f449", "eyes": "1f440", "ear": "1f442", "nose": "1f443", "star": "2b50", "party": "1f389",
    "calendar": "1f4c5", "clipboard": "1f4cb", "lock": "1f512", "unlock": "1f513", "puzzle": "1f9e9",
    "magnet": "1f9f2", "seedling": "1f331", "chartup": "1f4c8", "chartdown": "1f4c9", "gear": "2699",
    "scale": "2696", "newspaper": "1f4f0", "megaphone": "1f4e3", "moneybag": "1f4b0", "world": "1f30d",
    "muscle": "1f4aa", "battery": "1f50b", "lowbattery": "1faab", "handshake": "1f91d", "pray": "1f64f",
    "family": "1f46a", "baby": "1f476",
    # ch2 craving: Pepsodent, Febreze, the monkey Julio
    "tooth": "1f9b7", "monkey": "1f412", "juice": "1f9c3", "skunk": "1f9a8", "lotion": "1f9f4", "soap": "1f9fc",
    "broom": "1f9f9", "sponge": "1f9fd", "shoppingbags": "1f6cd", "croissant": "1f950", "basket": "1f9fa",
    # ch3 golden rule: Tony Dungy, AA, nail biting
    "football": "1f3c8", "stadium": "1f3df", "beer": "1f37a", "nail": "1f485", "church": "26ea", "bandage": "1fa79",
    "candle": "1f56f", "brokenheart": "1f494",
    # ch4 keystone habits: Alcoa, Michael Phelps, food journals, small wins
    "factory": "1f3ed", "worker": "1f477", "safetyvest": "1f9ba", "swimmer": "1f3ca", "medal": "1f947",
    "goggles": "1f97d", "videotape": "1f4fc", "notebook": "1f4d3", "bed": "1f6cf", "forkknife": "1f374",
    # ch5 Starbucks: willpower, cookies and radishes, marshmallows
    "coffee": "2615", "cookie": "1f36a", "carrot": "1f955", "cook": "1f9d1-200d-1f373", "receipt": "1f9fe",
    "angry": "1f620", "hospital": "1f3e5", "crutch": "1fa7c", "candy": "1f36c",
    # ch6 crisis: Rhode Island Hospital, King's Cross fire
    "metro": "1f687", "stethoscope": "1fa7a", "healthworker": "1f9d1-200d-2695-fe0f", "firetruck": "1f692",
    "siren": "1f6a8", "dove": "1f54a", "whiteflag": "1f3f3", "map": "1f5fa",
    # ch7 Target: prediction, coupons, Hey Ya
    "cart": "1f6d2", "pregnant": "1f930", "babybottle": "1f37c", "ticket": "1f3ab", "radio": "1f4fb",
    "music": "1f3b5", "headphones": "1f3a7", "magnifier": "1f50d", "creditcard": "1f4b3", "detective": "1f575",
    "sandwich": "1f96a",
    # ch8 movements: Montgomery, Saddleback
    "bus": "1f68c", "busstop": "1f68f", "fist": "270a", "holdinghands": "1f9d1-200d-1f91d-200d-1f9d1",
    "chains": "26d3", "police": "1f46e",
    # ch9 free will: gambling, sleep terrors; afterword and appendix
    "slotmachine": "1f3b0", "dice": "1f3b2", "spade": "2660", "sleeping": "1f634", "minibus": "1f690",
    "pill": "1f48a", "night": "1f303",
}

# --- the mascot: a cute lab rat (MIT's maze rats, chapter 1), drawn in a 420x400 box -----------------------------
# No red, blue or orange in the rat: in these decks those colours mean cue, routine and reward.
INK, FUR, PINK, WHITE = "#1F2340", "#F4F1EB", "#F6A9BD", "#FFFFFF"


def stroke(d, color, w):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}"/>'


def limb(d, w=20, color=FUR):
    """An arm or the tail: an ink outline around a coloured stroke."""
    return stroke(d, INK, w + 10) + stroke(d, color, w)


def arms(pose):
    if pose == "up":  # cheering
        ds = ["M140,250 Q100,230 92,182", "M280,250 Q320,230 328,182"]
        hands = [(92, 176), (328, 176)]
    elif pose == "chin":  # one paw at the chin, thinking
        ds = ["M140,262 Q110,262 112,300", "M278,256 Q300,232 262,214"]
        hands = [(112, 304), (258, 212)]
    else:  # down, by the belly
        ds = ["M142,262 Q112,272 116,306", "M278,262 Q308,272 304,306"]
        hands = [(116, 310), (304, 310)]
    out = "".join(limb(d, 18) for d in ds)
    return out + "".join(f'<circle cx="{x}" cy="{y}" r="14" fill="{PINK}" stroke="{INK}" stroke-width="6"/>'
                         for x, y in hands)


def body():
    tail = limb("M300,320 C370,338 398,284 368,252 C346,230 318,256 342,272", 12, PINK)
    feet = "".join(f'<ellipse cx="{x}" cy="364" rx="30" ry="14" fill="{PINK}" stroke="{INK}" stroke-width="6"/>'
                   for x in (168, 252))
    torso = (f'<ellipse cx="210" cy="285" rx="100" ry="85" fill="{FUR}" stroke="{INK}" stroke-width="8"/>'
             f'<ellipse cx="210" cy="300" rx="58" ry="52" fill="{WHITE}"/>')
    ears = "".join(f'<circle cx="{x}" cy="74" r="50" fill="{FUR}" stroke="{INK}" stroke-width="8"/>'
                   f'<circle cx="{x}" cy="78" r="30" fill="{PINK}"/>' for x in (124, 296))
    head = f'<ellipse cx="210" cy="150" rx="104" ry="92" fill="{FUR}" stroke="{INK}" stroke-width="8"/>'
    return tail + feet + torso, ears + head


def eyes(dx=0, dy=0, r=13):
    out = "".join(f'<ellipse cx="{cx}" cy="140" rx="23" ry="27" fill="{WHITE}" stroke="{INK}" stroke-width="6"/>'
                  for cx in (172, 248))
    for cx in (172, 248):
        x, y = cx + dx, 144 + dy
        out += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="{INK}"/>'
                f'<circle cx="{x - 5}" cy="{y - 6}" r="{max(3, r * 0.38):.0f}" fill="{WHITE}"/>')
    return out


SNOUT = (f'<ellipse cx="210" cy="196" rx="38" ry="25" fill="{WHITE}" stroke="{INK}" stroke-width="5"/>'
         f'<ellipse cx="210" cy="180" rx="12" ry="9" fill="{PINK}" stroke="{INK}" stroke-width="4"/>'
         + "".join(stroke(d, INK, 3.5) for d in ("M176,192 L118,182", "M176,200 L120,206",
                                                 "M244,192 L302,182", "M244,200 L300,206")))
CHEEKS = "".join(f'<ellipse cx="{x}" cy="186" rx="17" ry="10" fill="{PINK}" opacity="0.6"/>' for x in (134, 286))
TEETH = f'<rect x="203" y="205" width="14" height="13" rx="2" fill="{WHITE}" stroke="{INK}" stroke-width="3"/>'


def mouth(d):
    return stroke(d, INK, 5)


# mood -> (arm pose, face svg)
MOODS = {
    "happy": ("up", eyes(0, -4) + CHEEKS + SNOUT + mouth("M192,204 Q210,222 228,204") + TEETH
              + stroke("M150,104 Q170,92 192,102", INK, 6) + stroke("M228,102 Q250,92 270,104", INK, 6)),
    "thinking": ("chin", eyes(-8, -10, 12) + CHEEKS + SNOUT + mouth("M200,210 L222,207")
                 + stroke("M150,106 L192,102", INK, 6) + stroke("M228,96 Q250,86 270,98", INK, 6)
                 + f'<g fill="{INK}" opacity="0.55"><circle cx="330" cy="70" r="7"/><circle cx="352" cy="44" r="10"/>'
                   f'<circle cx="382" cy="16" r="13"/></g>'),
    "surprised": ("up", eyes(0, 0, 9) + CHEEKS + SNOUT
                  + f'<ellipse cx="210" cy="214" rx="9" ry="11" fill="{INK}"/>'
                  + stroke("M150,96 Q170,82 192,94", INK, 6) + stroke("M228,94 Q250,82 270,96", INK, 6)
                  + stroke("M352,60 l10,-34 M372,74 l26,-22 M334,52 l-2,-34", INK, 7)),
    "determined": ("down", eyes(0, 4, 13) + CHEEKS + SNOUT + mouth("M196,206 Q210,214 224,206") + TEETH
                   + stroke("M148,104 L194,118", INK, 7) + stroke("M226,118 L272,104", INK, 7)),
    "craving": ("down", eyes(14, 2, 15) + CHEEKS + SNOUT + mouth("M194,206 Q210,220 226,206") + TEETH
                + f'<path d="M232,222 q9,14 0,22 q-9,-8 0,-22 z" fill="#9ED8F5" stroke="{INK}" stroke-width="3"/>'
                + stroke("M150,104 Q170,94 192,102", INK, 6) + stroke("M228,102 Q250,94 270,104", INK, 6)),
    # added 2026-10-27 for the chapter agents
    "sad": ("down", eyes(0, 8, 12) + CHEEKS + SNOUT + mouth("M194,216 Q210,204 226,216")
            + stroke("M150,108 L190,96", INK, 6) + stroke("M230,96 L270,108", INK, 6)
            + f'<path d="M150,168 q10,16 0,24 q-10,-8 0,-24 z" fill="#9ED8F5" stroke="{INK}" stroke-width="3"/>'),
    "scared": ("up", eyes(0, 0, 7) + CHEEKS + SNOUT
               + f'<ellipse cx="210" cy="216" rx="11" ry="14" fill="{INK}"/>'
               + stroke("M150,100 L190,90", INK, 6) + stroke("M230,90 L270,100", INK, 6)
               + f'<path d="M324,96 q12,18 0,27 q-12,-9 0,-27 z" fill="#9ED8F5" stroke="{INK}" stroke-width="3"/>'
               + stroke("M40,150 l-14,-6 M38,176 l-16,0 M380,150 l14,-6 M382,176 l16,0", INK, 5)),
    "sleepy": ("down", CHEEKS + SNOUT + mouth("M202,210 Q210,216 218,210")
               + stroke("M150,142 Q172,156 194,142", INK, 6) + stroke("M226,142 Q248,156 270,142", INK, 6)
               + stroke("M320,58 h22 l-22,24 h22 M352,22 h28 l-28,30 h28", INK, 6)),
    "confused": ("down", eyes(8, -6, 12) + CHEEKS + SNOUT + mouth("M196,210 q8,-6 14,0 q8,6 14,0")
                 + stroke("M150,104 L192,104", INK, 6) + stroke("M228,94 Q250,80 270,96", INK, 6)
                 + f'<text x="326" y="86" font-family="Arial, sans-serif" font-weight="900" font-size="78" '
                   f'fill="{INK}">?</text>'),
    "angry": ("down", eyes(0, 6, 11) + CHEEKS + SNOUT + mouth("M194,216 Q210,204 226,216") + TEETH
              + stroke("M146,96 L194,116", INK, 8) + stroke("M226,116 L274,96", INK, 8)
              + stroke("M330,70 q10,-14 0,-28 M352,74 q10,-14 0,-28 M374,78 q10,-14 0,-28", INK, 6)),
}


def mascot_svg(mood):
    pose, face = MOODS[mood]
    lower, head = body()
    # arms last: the thinking paw rests on the face, and raised arms clear the head anyway
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 400" width="420" height="400">'
            f'<g stroke-linecap="round" stroke-linejoin="round">{lower}{head}{face}{arms(pose)}</g></svg>')


def fetch(name, code):
    path = CACHE / f"{code}.svg"
    if not path.exists():
        with urllib.request.urlopen(TWEMOJI.format(code), timeout=30) as r:  # raises on 404
            path.write_bytes(r.read())
        log.info(f"downloaded {name} ({code})")
    return path.read_bytes()


def print_pdf(svgs, w, h, pdf):
    """One page per SVG, printed by headless Edge; fails if the page count is wrong."""
    imgs = "".join(f'<img src="data:image/svg+xml;base64,{base64.b64encode(s).decode("ascii")}">' for s in svgs)
    html = (f"<!doctype html><html><head><style>@page{{size:{w}px {h}px;margin:0}}html,body{{margin:0;padding:0}}"
            f"img{{display:block;width:{w}px;height:{h}px;break-after:page}}img:last-child{{break-after:auto}}</style>"
            f"</head><body>{imgs}</body></html>")
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "art.html"
        page.write_text(html, encoding="utf-8")
        profile = Path(tempfile.gettempdir()) / "build_art_power_of_habit_edge_profile"
        started = time.time()
        subprocess.run([str(EDGE), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        f"--user-data-dir={profile}", f"--print-to-pdf={pdf}", page.as_uri()],
                       check=True, capture_output=True, timeout=180)
    if not pdf.exists() or pdf.stat().st_mtime < started - 1:
        raise RuntimeError(f"Edge did not write {pdf}")
    out = subprocess.run(["pdfinfo", str(pdf)], check=True, capture_output=True, text=True).stdout
    pages = int(next(l.split()[-1] for l in out.splitlines() if l.startswith("Pages:")))
    if pages != len(svgs):
        raise RuntimeError(f"{pdf.name}: {pages} pages, expected {len(svgs)}")


def main():
    t0 = time.time()
    CACHE.mkdir(parents=True, exist_ok=True)
    emoji = {name: fetch(name, code) for name, code in EMOJI.items()}
    print_pdf(list(emoji.values()), 360, 360, ART / "emoji.pdf")
    moods = {m: mascot_svg(m).encode("utf-8") for m in MOODS}
    for m, s in moods.items():
        (ART / f"mascot_{m}.svg").write_bytes(s)
    print_pdf(list(moods.values()), 420, 400, ART / "mascot.pdf")
    index = [f"\\artpage{{emoji}}{{{n}}}{{{i}}}" for i, n in enumerate(emoji, 1)]
    index += [f"\\artpage{{mascot}}{{{m}}}{{{i}}}" for i, m in enumerate(moods, 1)]
    (ART / "art_index.tex").write_text("\n".join(index) + "\n", encoding="utf-8")
    log.info(f"{len(emoji)} emoji, {len(moods)} mascot moods; done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
