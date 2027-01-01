"""The review page for Aik: one standalone HTML with the samples inside (videos, voices, frames as data), a section per part, an outline at the left, questions with IDs.
    python 04_everyday_science/make_review.py            -> 04_everyday_science/review_2027-01-01.html   (~5 s)
    python -I ~/.claude/skills/html-review/scripts/review.py open "<that file>"
The script comes from 03_shorts/one_centimetre/beats.hy.json, topics and names from README.md, so the page never says something else than the files."""
import base64
import html
import json
import re
import subprocess
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = HERE / "review_2027-01-01.html"
LOOKS = [
    ("A", "EsTable", "Սեղան", "the kitchen table", "Everyday things play the parts, at their real size. A match walks along a ruler and pulls a matchbox on shirt buttons. One centimetre is one centimetre, and effort sets its head on fire.",
     "Its idea is the channel's idea. Works with the sound off. The set serves every topic, and it brings a name, a logo and a cover with it.", "A match has no face. Seventy-five seconds of it are not proven, only nine."),
    ("B", "EsScan", "Ռենտգեն", "the airport scanner", "One sees through everything, in the colours of a luggage scanner: orange for living things and plastic, green for glass, blue for metal. The red line is the way the load takes.",
     "The strongest single picture, and the only look that shows the answer itself: the red line jumps from the wheels into the bones.", "Cold. Many topics (coffee, paper, spaghetti) have no inside. Every object has to be built twice."),
    ("C", "EsCollage", "Կտրոն", "paper cuttings", "Real photographs, cut out and moved by hand, ten pictures a second. The man wears the black suit of Étienne-Jules Marey from 1883, the first motion capture, with the head of a skater of 1910. Words fall on things.",
     "The most wit, and nobody else in Armenia has it. Good for people and places.", "Every film needs its own photographs, found and cut by hand. Exact things are hard to show."),
    ("D", "EsPrint", "Տպագիր", "two inks", "A science magazine of the seventies: two inks, dots, plain shapes. When it gets heavy, the whole page changes its ink.",
     "The clearest of the four and quick to make.", "The look one has seen most often elsewhere. Little surprise after the third film."),
]


def data(p: Path, mime: str) -> str:
    return f"data:{mime};base64,{base64.b64encode(p.read_bytes()).decode()}"


def strip(mp4: Path, tmp: Path) -> Path:
    o = tmp / f"{mp4.stem}.jpg"
    pick = "+".join(f"eq(n\\,{n})" for n in (20, 92, 138, 255))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf", f"select='{pick}',scale=300:-1,tile=4x1:padding=6:color=white", "-frames:v", "1", "-q:v", "3", str(o)], check=True)
    return o


def md(s: str) -> str:
    s = html.escape(s, quote=False)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r'<a href="\2">\1</a>', s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)


def table(readme: str, head: str) -> str:
    """a Markdown table that follows the heading, as HTML"""
    part = readme.split(f"\n## {head}\n", 1)[1].split("\n## ", 1)[0]
    rows = [[c.strip() for c in ln.strip().strip("|").split("|")] for ln in part.splitlines() if ln.startswith("|")]
    o = "<table><tr>" + "".join(f"<th>{md(c)}</th>" for c in rows[0]) + "</tr>"
    return o + "".join("<tr>" + "".join(f"<td>{md(c)}</td>" for c in r) + "</tr>" for r in rows[2:]) + "</table>"


def question(i: str, ask: str, rec: str, options: list[str]) -> str:
    return f'<div class="q" id="{i}"><h3>{i}. {md(ask)}</h3><p class="rec"><b>I would take:</b> {md(rec)}</p><ul>' + "".join(f"<li>{md(x)}</li>" for x in options) + "</ul></div>"


def main() -> None:
    readme = (HERE / "README.md").read_text(encoding="utf-8")
    beats = json.loads((ROOT / "03_shorts/one_centimetre/beats.hy.json").read_text(encoding="utf-8"))
    plan = (ROOT / "03_shorts/one_centimetre/PLAN.md").read_text(encoding="utf-8")
    length = re.search(r"(\d+ beats, [^:]+: ~\d+ s of speech, ~[\d:]+)", plan).group(1)
    with tempfile.TemporaryDirectory() as tmp:
        looks = ""
        for k, cid, hy, en, what, good, bad in LOOKS:
            mp4 = HERE / "styles/samples" / f"{cid}.mp4"
            looks += f'''<article class="look{' best' if k == 'A' else ''}"><h3>{k}. {hy} <small>{en}</small>{'<span class="tagr">recommended</span>' if k == 'A' else ''}</h3>
<div class="two"><video controls preload="metadata" playsinline loop src="{data(mp4, 'video/mp4')}"></video><div><p>{what}</p><p><b>For it.</b> {good}</p><p><b>Against it.</b> {bad}</p><img alt="four frames of look {k}" src="{data(strip(mp4, Path(tmp)), 'image/jpeg')}"></div></div></article>'''
        voices = ""
        for v, note in (("Sadaltager", "the usual voice of «Ուղեղ Ամպրոպ», 9.0 s, used in the samples"), ("Autonoe", "11.5 s for the same words"), ("Achird", "10.2 s for the same words")):
            m = HERE / f"styles/voices/{v}.mp3"
            voices += f'<div class="voice"><b>{v}</b><span>{note}</span><audio controls src="{data(m, "audio/mpeg")}"></audio></div>'
    script = "".join(f'<tr><td class="n">{i}</td><td class="hy">{html.escape(b["text"])}' + (f'<div class="scr">{html.escape(b["screen"].replace("|", " / "))}</div>' if b.get("screen") else "")
                     + (f'<div class="src">{html.escape(b["screen_small"])}</div>' if b.get("screen_small") else "") + f'</td><td class="vis">{html.escape(b["visual"])}</td></tr>' for i, b in enumerate(beats, 1))
    parts = [
        ("short", "In short", '''<p><b>Everyday Science</b> in Armenian: one ordinary thing, one question, one answer that you can try at home the same evening. Ready: the brief, the script of the first film (checked twice), four looks as moving samples. No accounts, nothing posted.</p>
<ul><li><b>Look:</b> A, the kitchen table.</li><li><b>Name:</b> «Լուցկի» (a match), with «առօրյա գիտություն» under it.</li>
<li><b>The first film in one sentence:</b> on wheels the floor holds the suitcase and it travels in a straight line; on your back your muscles hold it and carry it up and down with every step.</li></ul>
<p class="warn"><b>Two things you should know first.</b> (1) Your question already has a film: <code>luggage_wheels</code>, third draft, waiting for you since 22 December. Its title says wheels, its script answers exactly this. I wrote a new one with another way in; see ES4. (2) 57 films wait for a first look from you on «Ուղեղ Ամպրոպ». A second channel costs time that the first one is short of; see ES7.</p>'''),
        ("looks", "Four looks", f'<p>The same nine seconds, the same voice, the same walk, so that only the look differs. Sound on. Drawn by code, no image or video models. <button id="all">Play all four together (without sound)</button></p>{looks}<p>How each look would show spaghetti, the kettle and the wet T-shirt, and what I redid after seeing my own frames: <code>04_everyday_science/styles/README.md</code>.</p>'),
        ("film", "The first film: «1 սանտիմետր»", f'''<p>{html.escape(length)}. It goes to the friend who flies in the heaviest boots so that the suitcase stays under 10 kilos. Select any words and press C to comment.</p>
<table class="script"><colgroup><col style="width:36px"><col style="width:54%"><col></colgroup><tr><th></th><th>Voice, and below it what stands on screen</th><th>Picture</th></tr>{script}</table>
<h3>What the two checks changed</h3><ul><li><b>A false number went out.</b> The first version said that a kilogram on the back costs "two to three times as much" as in a rolling case. That was my division of two different studies. Now it is one experiment that measured both in the same eight people: a cart of 100 kg and a backpack of 20 kg, on smooth asphalt.</li>
<li><b>The answer comes earlier,</b> as the first word after the question. An Indian experiment (seven ways to carry 30 kg, hands were the worst) stood in between; it is good for the posting text.</li>
<li><b>The muscle is explained by its motors,</b> not by fibres that take turns.</li><li><b>"Six times" now says of what:</b> of weight added to the shoes against the same weight added on the back.</li></ul>
<p><b>The weakest number</b> is this six: one study, five men. Thirty-four soldiers in 2023 show the same direction (boots 600 g heavier, 6 to 9% more oxygen). The cart experiment I could not open again; its numbers come from the fact sheet of the older film, where the full text was read. Everything sentence by sentence: <code>03_shorts/one_centimetre/FACTS.md</code>.</p>'''),
        ("names", "Names", "<p>No YouTube channel with one of these names turned up in YouTube's own search today; TikTok and Instagram I did not check.</p>" + table(readme, "Names")),
        ("topics", "Twelve first topics", "<p>None of them is in the lists of the other channel. I read the abstracts of these papers, not the whole texts; each film gets its own fact sheet.</p>" + table(readme, "Twelve first topics")),
        ("channel", "How it differs from «Ուղեղ Ամպրոպ»", table(readme, "How it differs from «Ուղեղ Ամպրոպ»") + "<p>The test for a topic: <b>can the viewer try it tonight with something from the kitchen or the hall?</b> The whole brief: <code>04_everyday_science/README.md</code>.</p>"),
        ("voices", "Three voices", f"<p>The opening, 134 characters each. I can't hear them, so this is yours.</p>{voices}"),
        ("questions", "Questions for you", "".join([
            question("ES1", "Which look?", "**A**, the kitchen table. Second choice C.", ["A, the kitchen table", "B, the scanner", "C, paper cuttings", "D, two inks", "a mixture: for example A, and the scanner only for a look inside"]),
            question("ES2", "Which name?", "**«Լուցկի»**, if you take look A; otherwise «Առօրյա գիտություն».", ["«Լուցկի»", "«Առօրյա գիտություն»", "«Ռենտգեն» (with look B)", "«Բա ինչի՞»", "«Գրպանի գիտություն»", "another one"]),
            question("ES3", "May finished drafts move over from «Ուղեղ Ամպրոպ»?", "**not now.** First one film in the new look. Then decide about rice_cooker, hand_warmer, microwave, hand_dryer, snowman_coat, headphone_knots, mint_cold, paper_fold and sewing_machine.", ["leave them where they are", "move them as they are (clay people, so the channel would have two looks)", "draw them again in the new look (a new scene for each)"]),
            question("ES4", "What about the old suitcase film, `luggage_wheels`?", "**drop it.** Two films with one question compete, and the new one is easier to try and ends better.", ["drop the old one", "publish both, the old one on «Ուղեղ Ամպրոպ»", "take the old script and draw it in the new look"]),
            question("ES5", "Is the script all right?", "**yes, as it stands,** after your read of the Armenian. I am least sure of «Բայց կիլոգրամը մեջքից էլ թանկ տեղ ունի» and of «մի թիզ հեռու».", ["yes", "with changes: comment on the lines above"]),
            question("ES6", "Whose voice?", "**Sadaltager,** because we know how it reads Armenian numbers and questions. The reason against it: both channels would sound like one.", ["Sadaltager", "Autonoe", "Achird", "you read it yourself"]),
            question("ES7", "When does it start?", "**when three films are finished,** then one a week on a fixed day, so that it takes little from the first channel.", ["three films first, then weekly", "the first film as soon as it is done", "after the queue of «Ուղեղ Ամպրոպ» is shorter"]),
        ])),
    ]
    toc = "".join(f'<a href="#{i}">{html.escape(t)}</a>' for i, t, _ in parts)
    body = "".join(f'<details open id="{i}"><summary>{html.escape(t)}</summary>{b}</details>' for i, t, b in parts)
    OUT.write_text(f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Everyday Science: four looks and a first film</title><style>
:root{{--ink:#1d2433;--dim:#5d6678;--line:#d9dde5;--red:#c9301f;--bg:#f7f8fa}}*{{box-sizing:border-box}}body{{margin:0;font:17px/1.55 "Segoe UI","Noto Sans Armenian",sans-serif;color:var(--ink);background:var(--bg)}}
nav{{position:fixed;left:0;top:0;bottom:0;width:250px;padding:28px 18px;border-right:1px solid var(--line);background:#fff;overflow:auto}}nav b{{display:block;margin-bottom:14px}}nav a{{display:block;color:var(--dim);text-decoration:none;padding:6px 10px;border-left:3px solid transparent}}nav a.on{{color:var(--ink);border-color:var(--red);font-weight:600}}
main{{margin-left:250px;padding:34px 44px 90px;max-width:1240px}}h1{{font-size:34px;line-height:1.2;margin:0 0 20px}}details{{background:#fff;border:1px solid var(--line);border-radius:10px;padding:6px 26px 18px;margin:0 0 20px}}summary{{font-size:24px;font-weight:700;padding:12px 0;cursor:pointer}}h3{{font-size:20px;margin:24px 0 8px}}h3 small{{color:var(--dim);font-weight:400;margin-left:8px}}
.tagr{{background:var(--red);color:#fff;font-size:14px;border-radius:4px;padding:3px 9px;margin-left:12px;vertical-align:middle}}.look{{border-top:1px solid var(--line);padding-bottom:16px}}.look.best{{border-top:4px solid var(--red)}}.two{{display:grid;grid-template-columns:330px 1fr;gap:26px;align-items:start}}.two video{{width:330px;border-radius:8px;background:#000}}.two img{{width:100%;max-width:660px;border-radius:6px}}
table{{border-collapse:collapse;width:100%;font-size:16px;margin:10px 0}}td,th{{border-bottom:1px solid var(--line);padding:9px 10px;text-align:left;vertical-align:top}}th{{color:var(--dim);font-weight:600}}.script{{table-layout:fixed}}.hy{{font-size:18px}}.scr{{margin-top:8px;font-weight:700;color:var(--red)}}.src{{color:var(--dim);font-size:14px;margin-top:4px}}.vis{{color:var(--dim);font-size:15px}}.n{{color:var(--dim)}}
.q{{border-left:4px solid var(--line);padding:2px 0 4px 18px;margin:18px 0}}.q h3{{margin:6px 0}}.rec{{margin:4px 0}}.q ul{{margin:4px 0}}.warn{{background:#fff4e8;border-left:4px solid #e08a1e;padding:12px 16px}}.voice{{display:flex;gap:18px;align-items:center;margin:10px 0;flex-wrap:wrap}}.voice b{{width:110px}}.voice span{{flex:1;color:var(--dim)}}code{{background:#eef0f4;border-radius:4px;padding:1px 5px;font-size:15px}}button{{font:inherit;padding:5px 14px;border:1px solid var(--ink);background:#fff;border-radius:6px;cursor:pointer}}
@media(max-width:1000px){{nav{{position:static;width:auto;border:0}}main{{margin:0;padding:20px}}.two{{grid-template-columns:1fr}}}}</style></head><body>
<nav><b>Everyday Science</b>{toc}</nav><main><h1>Everyday Science: a brief, a first film and four looks</h1>{body}</main><script>
const V=[...document.querySelectorAll('.look video')];document.getElementById('all').onclick=()=>V.forEach(v=>{{v.muted=true;v.currentTime=0;v.play()}});V.forEach(v=>v.addEventListener('volumechange',()=>{{if(!v.muted)V.forEach(o=>{{if(o!==v)o.muted=true}})}}));
const A=[...document.querySelectorAll('nav a')],S=A.map(a=>document.querySelector(a.getAttribute('href')));const f=()=>{{let k=0;S.forEach((s,i)=>{{if(s.getBoundingClientRect().top<140)k=i}});A.forEach((a,i)=>a.classList.toggle('on',i===k))}};addEventListener('scroll',f,{{passive:true}});f();
</script></body></html>''', encoding="utf-8")
    print(f"{OUT} {OUT.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
