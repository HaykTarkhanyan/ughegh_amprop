"""Build the channel's website into docs/, which GitHub Pages publishes (https://hayktarkhanyan.github.io/ughegh_amprop/).

Reads website/site.json (groups, planned videos, webinars) and every video's publish.json, published.json, beats.hy.json and cover in 03_shorts/.
Writes only its own files; docs/privacy.html stays as it is (the Meta app links to it, DECISIONS #89).

Usage (from the repo root): python website/build.py      (~5 s; then commit docs/ and push, live after about a minute)
"""
import html
import io
import json
import logging
import re
import shutil
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
S, OUT = ROOT / "03_shorts", ROOT / "docs"
BASE = "https://hayktarkhanyan.github.io/ughegh_amprop/"
ASK = "Գրիր մեկնաբանություններում։"  # the site has no comments: this closing line of the captions stays out
MENU = [("videos/", "Տեսանյութեր"), ("webinars/", "Վեբինարներ"), ("about/", "Մեր մասին")]
ABOUT = "Կարճ տեսանյութեր գիտության ու առօրյա հարցերի մասին՝ հայերեն"
log = logging.getLogger("build_site")
e = html.escape


def load(p):
    return json.loads(p.read_text(encoding="utf-8"))


def youtube_id(url):
    m = re.search(r"(?:v=|youtu\.be/|/shorts/)([\w-]{11})", url)
    if not m:
        raise SystemExit(f"no YouTube id in {url!r}")
    return m.group(1)


def video(short):
    """One video from its folder; `at` = when it went or goes public, None = not on YouTube yet."""
    d = S / short
    m, pub = load(d / "publish.json"), d / "published.json"
    yt = load(pub).get("youtube") if pub.exists() else None
    v = {"short": short, "slug": short.replace("_", "-"), "title": m["title"], "text": m["caption"].strip().removesuffix(ASK).strip(), "notes": m.get("notes", []), "links": m.get("links", []),
         "long": m.get("long_video"), "yt": None, "at": None, "beats": [b["text"] for b in load(d / "beats.hy.json")]}
    if yt:
        v["yt"], v["at"] = youtube_id(yt["url"]), datetime.fromisoformat((yt.get("publish_at") or yt["at"]).replace("Z", "+00:00"))
    credits = d / "assets" / "credits.txt"
    v["credits"] = credits.read_text(encoding="utf-8").strip() if credits.exists() else ""
    if not (S / f"covers/{short}.jpg").exists():
        raise SystemExit(f"{short}: covers/{short}.jpg is missing (tools/make_covers.py)")
    return v


def short_text(t, most=180):
    """Whole sentences up to `most` characters for search results and shared links; a very long first sentence is cut between words."""
    out = ""
    for s in re.findall(r"[^։]+։?", t):
        if len(out + s) > most:
            break
        out += s
    return out.strip() or t[:most].rsplit(" ", 1)[0] + "..."


def live(v):
    return v["at"] is not None and v["at"] <= datetime.now(timezone.utc)


def pictures(v):
    im = Image.open(S / f"covers/{v['short']}.jpg").convert("RGB")
    grid = im.crop((0, 240, 1080, 1680))
    grid.resize((540, 720), Image.LANCZOS).save(OUT / f"img/{v['slug']}.webp", quality=80)
    if v["yt"]:  # the wide picture for shared links
        share = im.resize((1200, 2133)).crop((0, 750, 1200, 1380)).filter(ImageFilter.GaussianBlur(40))
        share.paste(grid.resize((472, 630), Image.LANCZOS), (364, 0))
        share.save(OUT / f"img/{v['slug']}-share.jpg", quality=84)


def small_font(src, dst, text, weights=None):
    f = TTFont(src)
    if weights:  # keep the weight axis from 400 to 900; the font is saved and read again, because subsetting a freshly limited one fails
        f = instancer.instantiateVariableFont(f, {"wght": weights} | ({"wdth": 100} if any(a.axisTag == "wdth" for a in f["fvar"].axes) else {}))
        buf = io.BytesIO()
        f.save(buf)
        f = TTFont(io.BytesIO(buf.getvalue()))
    o = subset.Options(flavor="woff2", layout_features=["*"])
    sub = subset.Subsetter(o)
    sub.populate(text=text)
    sub.subset(f)
    f.flavor = "woff2"
    f.save(dst)


def name():
    out, i, cols = "", 0, ["c1", "c2", "c3"]
    for ch in ["Ու", *"ղեղ Ամպրոպ"]:
        out += " " if ch == " " else f'<i class="{cols[i % 3]}">{ch}</i>'
        i += ch != " "
    return f'<span class="name" aria-hidden="true">{out}</span><span class="sr">Ուղեղ Ամպրոպ</span>'


def page(path, title, body, desc=ABOUT, share="img/share.jpg", here="", facts=None):
    root = "../" * path.count("/") or "./"
    if path == "404.html":
        root = "/ughegh_amprop/"
    url = BASE + path.removesuffix("index.html")
    menu = "".join(f'<a href="{root}{u}"{" aria-current=page" if u == here else ""}>{t}</a>' for u, t in MENU)
    foot = "".join(f'<a href="{u}">{t}</a>' for t, u in SITE["links"])
    full = title if title == "Ուղեղ Ամպրոպ" else f"{title} | Ուղեղ Ամպրոպ"
    p = OUT / path
    p.parent.mkdir(parents=True, exist_ok=True)
    data = f'<script type="application/ld+json">{json.dumps(facts, ensure_ascii=False).replace("<", chr(92) + "u003c")}</script>' if facts else ""
    p.write_text(f"""<!doctype html>
<html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{e(full)}</title>
<meta name="description" content="{e(desc)}"><meta name="referrer" content="strict-origin-when-cross-origin"><meta name="theme-color" content="#FFF8F5"><link rel="canonical" href="{url}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{url}"><meta property="og:type" content="website"><meta property="og:locale" content="hy_AM"><meta property="og:image" content="{BASE}{share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(title)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{root}img/icon.png"><link rel="preload" href="{root}noto.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="{root}site.css?{STAMP}"><script src="{root}site.js?{STAMP}" defer></script>{data}</head>
<body><a class="skip" href="#main">Անցնել բովանդակությանը</a><header><a class="home" href="{root}">{name()}</a><nav aria-label="Գլխավոր ցանկ">{menu}</nav></header><main id="main">{body.replace("@/", root)}</main>
<footer><nav aria-label="Մեր էջերը">{foot}</nav><p><a href="{SITE["form"]}">Առաջարկել թեմա կամ նշել սխալ</a></p><p><a href="{root}privacy.html">Privacy</a></p></footer></body></html>
""", encoding="utf-8", newline="\n")


def player(v, tag=""):
    return (f'<a class="player" href="https://youtu.be/{v["yt"]}" data-yt="{v["yt"]}" aria-label="Դիտել՝ {e(v["title"])}"><img src="@/img/{v["slug"]}.webp" width="540" height="720" alt="{e(v["title"])}" fetchpriority="high">'
            f'{tag}<span class="play"></span></a>')


def card(v):
    pic = f'<img src="@/img/{v["slug"]}.webp" width="540" height="720" alt="{e(v["title"])}" loading="lazy">'
    if live(v):
        return f'<a class="card" href="@/v/{v["slug"]}/">{pic}</a>'
    if v["yt"]:  # scheduled: site.js opens the card when the time has come
        return f'<a class="card soon" data-at="{v["at"].isoformat()}" data-href="@/v/{v["slug"]}/">{pic}<b>Շուտով</b></a>'
    return f'<div class="card soon">{pic}<b>Շուտով</b></div>'


def todo(titles, more=""):
    return f'<div class="todo"><h3>Դեռ անելիք</h3><p>Այս թեմաների վրա դեռ աշխատում ենք։</p><ul>{"".join(f"<li>{e(t)}</li>" for t in titles)}</ul>{more}</div>'


def plans(g, first):
    """The planned videos of one group behind one line; open when the group has nothing else. `#plans` opens them all (site.js)."""
    if not g["todo"]:
        return ""
    return (f'<details class="plans"{" id=plans" if first else ""}{"" if g["videos"] else " open"}><summary>Դեռ անելիք ({len(g["todo"])})</summary><p>Այս թեմաների վրա դեռ աշխատում ենք։</p>'
            f'<ul>{"".join(f"<li>{e(t)}</li>" for t in g["todo"].values())}</ul></details>')


def head(g, tag="h2"):
    return f'<{tag} class="h" style="--c:{g["colour"]}">{g["name"]}<img src="@/img/{g["art"]}.png" alt="" width="60" height="56" loading="lazy"></{tag}>'


def order(vs):
    """Live ones first, the newest on top; then the finished ones that are still to come."""
    now = [v for v in vs if live(v)]
    return sorted(now, key=lambda v: v["at"], reverse=True) + sorted((v for v in vs if not live(v)), key=lambda v: (v["at"] is None, v["at"] or 0))


def fold(title, body):
    return f"<details><summary>{title}</summary>{body}</details>" if body else ""


def video_facts(v):
    """The video in the words of schema.org, so that Google knows the page is there to watch it (DECISIONS #105). It asks for the moment with its time zone."""
    return {"@context": "https://schema.org", "@type": "VideoObject", "name": v["title"], "description": short_text(v["text"]), "thumbnailUrl": [f'{BASE}img/{v["slug"]}-share.jpg'],
            "uploadDate": v["at"].isoformat(timespec="seconds"), "embedUrl": f'https://www.youtube.com/embed/{v["yt"]}', "url": f'{BASE}v/{v["slug"]}/', "inLanguage": "hy",
            "creator": {"@type": "Organization", "name": "Ուղեղ Ամպրոպ", "url": BASE}}


def video_page(v, g, groups, all_live):
    mates = [x for x in order(g["v"]) if live(x) and x is not v]
    rest = [x for x in all_live if x is not v and x not in mates]
    nxt = (mates + rest)[:4]
    more = ""
    if v["long"] == "zero_knowledge":
        more = f'<a class="btn" href="https://youtu.be/{youtube_id(load(S / "zero_knowledge/published.json")["youtube"]["url"])}">Երկար տարբերակը</a>'
    elif v["long"]:
        more = '<a class="btn" href="@/webinars/">Երկար տեսանյութը</a>'
    notes = "<ul>" + "".join(f"<li>{e(n)}</li>" for n in v["notes"]) + "</ul>" if v["notes"] else ""
    links = "<ul>" + "".join(f'<li><a href="{e(u)}">{e(t)}</a></li>' for t, u in v["links"]) + "</ul>" if v["links"] else ""
    if v["credits"]:
        links += "<p class=small>" + "<br>".join(e(x) for x in v["credits"].splitlines()) + "</p>"
    body = (f'<article class="one"><div class="p">{player(v)}</div><div class="t"><p class="kick"><a href="@/videos/#{g["id"]}">{g["name"]}</a></p><h1>{e(v["title"])}</h1>'
            f'<div class="btns"><button class="btn" data-share hidden>Ուղարկել ընկերոջը</button>{more}<a class="lnk" href="https://youtu.be/{v["yt"]}">Դիտել YouTube-ում</a><span role="status" class="small"></span></div></div>'
            f'<section class="n"><h2 class="plain">Դիտիր նաև</h2><div class="g">{"".join(card(x) for x in nxt)}</div></section>'
            f'<div class="d"><p>{e(v["text"])}</p>{fold("Ճշգրտումներ", notes)}{fold("Աղբյուրներ", links)}{fold("Ամբողջական տեքստը", "".join(f"<p>{e(t)}</p>" for t in v["beats"]))}</div></article>')
    page(f'v/{v["slug"]}/index.html', v["title"], body, desc=short_text(v["text"]), share=f'img/{v["slug"]}-share.jpg', facts=video_facts(v))


def main():
    global SITE, STAMP
    t0 = time.time()
    SITE, STAMP = load(ROOT / "website/site.json"), datetime.now().strftime("%m%d%H%M")
    groups = SITE["groups"]
    for g in groups:
        g["v"] = [video(s) for s in g["videos"]]
    known = {s for g in groups for s in [*g["videos"], *g["todo"]]} | set(SITE["same_page"])
    english = {p.parent.name for p in S.glob("*/beats.en.json")}  # English films have their own channel, this site is the Armenian one's
    lost = {x["folder"] for x in load(S / "episodes.json")} - known - english
    ready = {s for g in groups for s in g["todo"] if (S / s / "publish.json").exists() and "NOT YET" not in (load(S / s / "publish.json").get("approved") or "")}  # no cover on the site before Aik has seen it
    if lost or ready:
        raise SystemExit(f"site.json: not in any group: {sorted(lost)}; has a publish.json, move it from todo to videos: {sorted(ready)}")
    (OUT / "img").mkdir(parents=True, exist_ok=True)
    (OUT / ".nojekyll").write_text("", encoding="utf-8")
    every = [v for g in groups for v in g["v"]]
    for v in every:
        pictures(v)
    B = S / "assets/brand"
    for src, dst, h in ((B / "mascot_cutout.png", "brain.png", 168), (B / "doodles/doodle_triangle.png", "tri.png", 168), (B / "doodles/doodle_square_yellow.png", "sq.png", 168), (B / "mascot_cutout.png", "icon.png", 96)):
        im = Image.open(src).convert("RGBA")
        im.resize((round(im.width * h / im.height), h), Image.LANCZOS).save(OUT / "img" / dst, optimize=True)
    banner = Image.open(B / "banner/yt_banner.png").convert("RGB")
    banner.crop((680, 430, 1880, 1060)).save(OUT / "img/share.jpg", quality=86)
    small_font(ROOT / "01_idiot_brain/banner/assets/fonts/GlazzArm-Regular.ttf", OUT / "glazz.woff2", "Ուղեղ Ամպրոպու")
    armenian = "".join(chr(c) for c in [*range(0x20, 0x7F), *range(0x531, 0x590), 0xA0, 0xAB, 0xB7, 0xBB, 0x2019, 0x2026])
    small_font(S / "assets/fonts/NotoSansArmenian-Variable.ttf", OUT / "noto.woff2", armenian, (400, 900))
    for f in ("site.css", "site.js"):
        shutil.copyfile(ROOT / "website" / f, OUT / f)

    now = order(every)
    all_live = [v for v in now if live(v)]
    hero, body = all_live[0], ""
    for g in groups:
        vs = [v for v in order(g["v"]) if v is not hero]
        if vs:  # a group whose only video is the big one on top waits for its second
            body += f'<section>{head(g)}<div class="g">{"".join(card(v) for v in vs[:4])}</div><a class="all" href="@/videos/#{g["id"]}" aria-label="Տեսնել բոլորը՝ {g["name"]}">Տեսնել բոլորը</a></section>'
    titles = {s: t for g in groups for s, t in g["todo"].items()}
    webs = "".join(f'<a class="web" href="@/webinars/#webinar-{w["n"]}"><img src="@/img/webinar-{w["n"]}.webp" width="640" height="360" alt="{e(w["title"])}" loading="lazy"></a>' for w in SITE["webinars"])
    page("index.html", "Ուղեղ Ամպրոպ", f'<h1 class="sr">Ուղեղ Ամպրոպ</h1><p class="what">{ABOUT}։</p><div class="new">{player(hero, "<b class=tag>Նոր</b>")}<a class="all" href="@/v/{hero["slug"]}/">Տեքստն ու աղբյուրները</a></div>{body}<section><h2 class="plain">Վեբինարներ</h2><div class="g wide">{webs}</div></section>'
         f'<section>{todo([titles[s] for s in SITE["home_todo"]], "<a href=@/videos/#plans>Բոլոր պլանները</a>")}</section>')
    page("videos/index.html", "Տեսանյութեր", '<h1 class="big">Տեսանյութեր</h1><nav class="jump" aria-label="Խմբեր">' + "".join(f'<a href="#{g["id"]}">{g["name"]}</a>' for g in groups) + "</nav>"
         + "".join(f'<section id="{g["id"]}">{head(g)}<div class="g">{"".join(card(v) for v in order(g["v"]))}</div>{plans(g, g is groups[0])}</section>' for g in groups), here="videos/",
         desc="Ուղեղ Ամպրոպի բոլոր տեսանյութերը՝ ըստ խմբերի. " + ", ".join(g["name"] for g in groups) + "։")
    (OUT / "webinars").mkdir(exist_ok=True)
    w_html = ""
    for w in SITE["webinars"]:
        Image.open(ROOT / w["thumb"]).convert("RGB").resize((960, 540), Image.LANCZOS).save(OUT / f"img/webinar-{w['n']}.webp", quality=80)
        shutil.copyfile(ROOT / w["pdf"], OUT / f"webinars/{w['n']}.pdf")
        w_html += (f'<section id="webinar-{w["n"]}"><h2 class="plain">{w["n"]}. {w["title"]}</h2><a class="player land" href="https://youtu.be/{w["youtube"]}" data-yt="{w["youtube"]}" aria-label="Դիտել՝ {w["title"]}"><img src="@/img/webinar-{w["n"]}.webp" width="960" height="540" alt="{w["title"]}"><span class="play"></span></a>'
                   f'<p class="btns"><a class="btn" href="@/webinars/{w["n"]}.pdf" aria-label="Սլայդները՝ {w["title"]} (PDF)">Սլայդները (PDF, {f"{(ROOT / w['pdf']).stat().st_size / 1e6:.1f}".replace(".", ",")} ՄԲ)</a></p></section>')
    page("webinars/index.html", "Վեբինարներ", '<div class="narrow"><h1 class="big">Վեբինարներ</h1><p>Երկար զրույցներ Դին Բըրնեթի «Ապուշ ուղեղը» գրքի մասին։</p>' + w_html + "</div>", here="webinars/",
         desc="Երկար զրույցներ Դին Բըրնեթի «Ապուշ ուղեղը» գրքի մասին՝ տեսագրությունները և սլայդները։")
    page("about/index.html", "Մեր մասին", '<div class="narrow"><h1 class="big">Մեր մասին</h1><img class="mascot" src="@/img/brain.png" alt="" width="150">'
         f"<p>{ABOUT}։</p>" "<p>Մտքիս որ ինչ-որ թեմա փչում ա Claude Code-ի հետ վիդեո ենք սարքում։ Հուսամ օգտակար ա :^)</p><p><b>Aik Tarkhanyan</b></p>"
         "<p>Տեսանյութերի ձայնը հիմնականում գեներացված է արհեստական բանականությամբ։ Ամեն տեսանյութի էջում կան աղբյուրները, ճշգրտումներն ու ամբողջական տեքստը։</p>"
         f'<p class="btns"><a class="btn" href="{SITE["form"]}">Առաջարկել թեմա կամ նշել սխալ</a></p>'
         '<h2 class="plain" lang="en">In English</h2><p lang="en">Ughegh Amprop ("Brainstorm") makes short animated videos in Armenian about science, maths and everyday questions, together with Claude Code. The narrator\'s voice is mostly AI-generated. Sources and corrections are on every video\'s page.</p></div>', here="about/",
         desc="Ուղեղ Ամպրոպի մասին։ Ամեն տեսանյութի էջում կան աղբյուրները, ճշգրտումներն ու ամբողջական տեքստը։")
    page("404.html", "Էջը չգտնվեց", '<div class="narrow"><h1 class="big">Էջը չգտնվեց</h1><p class="btns"><a class="btn" href="@/">Գլխավոր էջ</a></p></div>')
    for g in groups:
        for v in g["v"]:
            if v["yt"]:
                video_page(v, g, groups, all_live)
    urls = ["", *(u for u, _ in MENU), *(f"v/{v['slug']}/" for v in all_live)]
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{BASE}{u}</loc></url>" for u in urls) + "</urlset>\n", encoding="utf-8", newline="\n")
    if not (OUT / "privacy.html").exists():
        raise SystemExit("docs/privacy.html is gone; the Meta app links to it")
    size = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
    log.info(f"{len(all_live)} live, {len(every) - len(all_live)} coming, {sum(len(g['todo']) for g in groups)} planned; {size / 1e6:.1f} MB in docs/, {time.time() - t0:.1f} s")


if __name__ == "__main__":
    sys.path.insert(0, str(S / "tools"))
    from runlog import setup
    log = setup("build_site")
    main()
