"""What did each film cost? Adds up the three ledgers (tools/ledger.py) per film and writes a page, analytics/spend.html (not in git).

    python tools/non_essential/spend.py            (~1 s, from 03_shorts/)
    python tools/non_essential/spend.py --sync     first asks Google Cloud's audit log how long our machines really ran (~20 s, changes nothing there); for machines that switched themselves off

"In use" is the newest clip of a beat that the film's manifest has now; every other clip was paid for and replaced. Dollars are list prices, no bill: money is the voice and the Gemini calls, credit is Google Cloud's trial credit (ends 19 February 2027).
"""
import argparse
import html
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from datetime import datetime
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(SHORTS / "tools"))
import ledger  # noqa: E402
from runlog import setup  # noqa: E402

GCLOUD = Path.home() / "AppData/Local/Google/Cloud SDK/google-cloud-sdk/bin/gcloud.cmd"
OURS = re.compile(r"(nbox|rbox)-")
BLUE, ORANGE, RED, GREY = "#0033A0", "#F2A800", "#D90012", "#8A8F98"


def sync(log) -> None:
    fmt = "json(timestamp,severity,protoPayload.methodName,protoPayload.resourceName)"
    r = subprocess.run([str(GCLOUD), "logging", "read", "resource.type=gce_instance AND protoPayload.methodName:instances", "--freshness=60d", "--limit=5000", f"--format={fmt}"],
                       capture_output=True, text=True, encoding="utf-8", check=True)
    times = defaultdict(list)
    for x in json.loads(r.stdout):
        p, t = x["protoPayload"], datetime.fromisoformat(x["timestamp"][:19] + "+00:00").astimezone().replace(tzinfo=None)
        if p["methodName"].endswith(("insert", "delete", "guestTerminate", "deferredDelete")) and x.get("severity") != "ERROR":
            times[p["resourceName"].split("/")[-1]].append((t, p["methodName"].endswith("insert")))
    rows = ledger.read(ledger.RENDER)
    for r in rows:
        ends = sorted(t for t, on in times.get(r["name"], []) if not on and t > datetime.fromisoformat(r["start"]))
        if r["where"] == "google cloud" and not r["minutes"] and ends:
            m = (ends[0] - datetime.fromisoformat(r["start"])).total_seconds() / 60
            r["minutes"], r["usd_est"] = f"{m:.1f}", f"{ledger.USD_PER_HOUR[r['machine']] * m / 60:.3f}"
            log.info("%s ran %.0f min, $%s", r["name"], m, r["usd_est"])
    unknown = [n for n, t in times.items() if OURS.match(n) and not all(on for _, on in t) and n not in {r["name"] for r in rows}]
    if unknown:
        log.warning("machines of ours without a row: %s", ", ".join(unknown))
    ledger.rewrite(ledger.RENDER, ledger.RENDER_FIELDS, rows)


def in_use(rows: list[dict]) -> set[int]:
    """The rows (by number) whose clip the film has now."""
    newest = {}
    for film in {r["film"] for r in rows}:
        man = SHORTS / film / "audio" / "manifest.json"
        beats = json.loads(man.read_text(encoding="utf-8")).get("beats", {}) if man.exists() else {}
        for i, r in enumerate(rows):
            b = beats.get(r["beat"]) if r["film"] == film else None
            if b and (r["text_id"] == ledger.text_id(b["text"]) if r["text_id"] else int(r["chars"]) == len(b["text"])):
                newest[film, r["beat"]] = i
    return set(newest.values())


def add_up() -> dict:
    tts, films = ledger.read(ledger.TTS), defaultdict(Counter)
    used = in_use(tts)
    for i, r in enumerate(tts):
        k = "used" if i in used else "replaced"
        films[r["film"]][k] += float(r["usd_est"])
        films[r["film"]][k + "_n"] += 1
    for r in ledger.read(ledger.GEMINI):
        films[r["film"]]["checks"] += float(r["usd_est"])
    runs = ledger.read(ledger.RENDER)
    for r in runs:
        names = r["films"].split() or [f"({r['what']})"]
        for f in names:
            films[f]["credit"] += float(r["usd_est"] or 0) / len(names)
            films[f]["colab_min"] += float(r["minutes"] or 0) if r["where"] == "colab" else 0
            films[f]["renders"] += 1
    out = []
    for f, c in films.items():
        pub = SHORTS / f / "published.json"
        out.append({"film": f, "out": pub.exists(), **{k: c[k] for k in ("used", "replaced", "checks", "credit", "used_n", "replaced_n", "colab_min", "renders")}, "money": c["used"] + c["replaced"] + c["checks"]})
    return {"films": sorted(out, key=lambda o: -o["money"]), "runs": runs, "why": Counter(r["why"] for r in tts), "first": tts[0]["datetime"][:10], "last": tts[-1]["datetime"][:10]}


def bars(rows: list[tuple[str, list[tuple[float, str]], str]], top: float) -> str:
    """One line per row: name, coloured pieces, the amount at the end of the bar."""
    out = []
    for name, parts, label in rows:
        p = "".join(f'<i style="width:{100 * v / top:.2f}%;background:{c}"></i>' for v, c in parts if v > 0)
        out.append(f'<div class="r"><span class="n">{html.escape(name)}</span><span class="b">{p}<b>{label}</b></span></div>')
    return '<div class="bars">' + "".join(out) + "</div>"


def cents(v: float) -> str:
    return f"${v:.2f}" if v >= 1 else f"{100 * v:.1f} cents"


def page(d: dict) -> str:
    F = d["films"]; T = {k: sum(o[k] for o in F) for k in ("used", "replaced", "checks", "credit", "money", "used_n", "replaced_n", "colab_min")}
    voiced = [o for o in F if o["used_n"] and not o["film"].startswith("(")]
    mid = sorted(o["money"] for o in voiced)[len(voiced) // 2]; out = [o for o in F if o["out"]]
    again = sorted((o for o in F if o["replaced_n"] and not o["film"].startswith("(")), key=lambda o: -o["replaced"])
    cred = sorted((o for o in F if o["credit"] > 0.005), key=lambda o: -o["credit"]); g = [r for r in d["runs"] if r["where"] == "google cloud"]
    key = f'<p class="k"><i style="background:{BLUE}"></i> voice in the film now <i style="background:{ORANGE}"></i> voice that was replaced <i style="background:{GREY}"></i> Gemini checks</p>'
    pieces = lambda o: [(o["used"], BLUE), (o["replaced"], ORANGE), (o["checks"], GREY)]
    S = [("sum", "In short", f'''<p class="big">{len(voiced)} voiced films cost <b>${T["money"]:.2f}</b> of money and <b>${T["credit"]:.2f}</b> of Google's trial credit, from {d["first"]} to {d["last"]}.</p>'''
          + bars([("Voice in the films now", [(T["used"], BLUE)], f"${T['used']:.2f}, {T['used_n']} clips"), ("Voice that was replaced", [(T["replaced"], ORANGE)], f"${T['replaced']:.2f}, {T['replaced_n']} clips"), ("Gemini checks and reviews", [(T["checks"], GREY)], f"${T['checks']:.2f}")], T["used"] * 1.35)
          + f"<p>A typical film costs {cents(mid)} (the middle one of {len(voiced)}). Remakes are {100 * T['replaced'] / (T['used'] + T['replaced']):.0f}% of the voice money. Colab rendered {T['colab_min'] / 60:.1f} hours for free.</p><p class='s'>List prices, no bill. Not in here, because it isn't counted per film: the two Claude plans and the ChatGPT plan.</p>"),
         ("out", "Films that are out", key + bars([(o["film"], pieces(o), f"{cents(o['money'])} + {cents(o['credit'])} credit" if o["credit"] else cents(o["money"])) for o in out], max(o["money"] for o in out) * 1.5)),
         ("remakes", "Remakes", "<p>Clips that were paid for and then replaced. Nearly always the text had changed: " + ", ".join(f"{k} {v}" for k, v in d["why"].most_common() if k not in ("first", "test")) + ".</p>" + bars([(o["film"], [(o["replaced"], ORANGE)], f"{cents(o['replaced'])}, {o['replaced_n']} clips") for o in again[:25]], again[0]["replaced"] * 1.45)),
         ("credit", "Google Cloud credit per film", f"<p>{len(g)} machines, {sum(float(r['minutes'] or 0) for r in g) / 60:.0f} hours. A machine that rendered several films is split evenly.</p>" + bars([(o["film"], [(o["credit"], RED)], f"${o['credit']:.2f}") for o in cred], cred[0]["credit"] * 1.3)),
         ("all", "All films, money only", key + bars([(o["film"], pieces(o), cents(o["money"])) for o in F if o["money"] > 0], F[0]["money"] * 1.25))]
    toc = "".join(f'<a href="#{i}">{t}</a>' for i, t, _ in S); body = "".join(f'<details open id="{i}"><summary>{t}</summary>{b}</details>' for i, t, b in S)
    return f'''<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>What the films cost</title><style>
body{{font:16px/1.5 system-ui,sans-serif;margin:0;color:#1b1d22;background:#fbfaf7}}main{{max-width:900px;margin:0 auto;padding:24px}}nav a{{display:block;padding:4px 0;color:{BLUE};text-decoration:none}}nav{{padding:24px 24px 0}}
@media(min-width:1180px){{nav{{position:fixed;left:0;top:0;width:210px}}main{{margin-left:max(250px,calc(50vw - 450px))}}}}summary{{font-size:22px;font-weight:700;margin:26px 0 10px;cursor:pointer}}.big{{font-size:20px}}.s{{color:#5c616b}}
.r{{display:flex;align-items:center;margin:3px 0}}.n{{width:230px;flex:none;font-size:14px;overflow:hidden;text-overflow:ellipsis}}.b{{flex:1;display:flex;align-items:center;height:20px}}.b i{{height:16px;display:block;flex:none}}.b b{{font-size:13px;font-weight:600;margin-left:8px;white-space:nowrap}}.k i{{display:inline-block;width:12px;height:12px;margin:0 5px 0 14px}}
@media(max-width:600px){{.n{{width:130px}}}}</style><nav>{toc}</nav><main><h1>What the films cost</h1>{body}</main></html>'''


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--sync", action="store_true")
    a = ap.parse_args()
    log = setup("spend")
    if a.sync:
        sync(log)
    d = add_up()
    f = SHORTS / "analytics" / "spend.html"
    f.write_text(page(d), encoding="utf-8")
    log.info("money $%.2f (replaced voice $%.2f), credit $%.2f, %d films -> %s", *(sum(o[k] for o in d["films"]) for k in ("money", "replaced", "credit")), len(d["films"]), f)


if __name__ == "__main__":
    main()
