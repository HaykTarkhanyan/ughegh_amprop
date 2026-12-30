"""Whose turn is it? One list of every Short that is not out yet, grouped by who has to act next (DECISIONS #74).

Everything is read from the files, like the tracker: published.json, the final in render/out/final, the drafts and the
comments on their review pages, episodes.json (approvals), and the release order of plan_board.json.

    AIK     a final to approve, a draft to watch (all its comments are worked in), or a post on Facebook, which goes up
            by hand (DECISIONS #86). Instagram too, but its links stay out of this public repo, so nothing here can track it
    CLAUDE  open comments, or an approved Short to finish, to give its cover (DECISIONS #85) or to schedule
    LATER   drafts in the old Remotion look (redrawn in Manim when their turn comes, DECISIONS #65), and scripts
            without a draft
    A Short Aik dropped ("dropped": "<date, why>" in its episode.json) is only counted; its files stay.

Usage (from 03_shorts/): python tools/shorts.py next [--all] [--json]
    --all lists the LATER group by name; --json prints everything for another tool.
Runtime: under 2 s. No network.
"""
import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(SHORTS / "tools"), str(SHORTS / "manim")]
import lang  # noqa: E402
from validate_episode import script_shas  # noqa: E402

PLATFORMS = ("youtube", "facebook", "tiktok")  # not instagram: its links are not recorded since 28 December 2026
BY_HAND = ("facebook",)  # Claude does not post on Meta's pages (DECISIONS #86)
OUT = SHORTS / "render" / "out"


def read(p: Path, default):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def when(entry: dict) -> datetime | None:
    """The moment a post is or becomes public."""
    raw = entry.get("public_at") or entry.get("publish_at") or entry.get("at")
    # some entries carry a note after the time: "2026-12-14T19:00:00+04:00 (public page createTime)"
    return datetime.fromisoformat(raw.split(" ")[0].replace("Z", "+00:00")).astimezone() if raw else None


def open_comments(folder: Path) -> list[dict]:
    return [c for f in folder.glob("*.comments.json") for c in read(f, {"comments": []})["comments"]
            if not (c.get("doneAt") or c.get("resolvedAt"))]


def final_of(name: str, drafts: list[Path]) -> Path | None:
    """The final render: what publish.json names, else <Id>_final.mp4 or <Id>.mp4 under the ids its drafts use."""
    named = read(SHORTS / name / "publish.json", {}).get("video")
    ids = {p.name.split("_v")[0] for p in drafts if "_v" in p.name} | {"".join(w.capitalize() for w in name.split("_"))}
    paths = ([SHORTS / named] if named else []) + [OUT / "final" / f"{i}{end}.mp4" for i in sorted(ids) for end in ("_final", "")]
    return next((p for p in paths if p.exists()), None)


def state(name: str, approved: str | None, three: str, now: datetime) -> dict:
    """One Short: whose turn, what to do, since when (days)."""
    d = SHORTS / name
    posts = {k: v for k, v in read(d / "published.json", {}).items() if k in PLATFORMS}
    row = {"short": name, "turn": None, "todo": "", "days": None, "file": None}
    if posts:
        times = [t for t in map(when, posts.values()) if t]
        missing = [p for p in (PLATFORMS if lang.channel_of(d) == "hy" else ("youtube",)) if p not in posts]  # the English channel is on YouTube only (DECISIONS #100)
        future = [t for t in times if t > now]
        row["turn"] = "scheduled" if future else "live"
        if future:
            row["todo"] = f"goes out {min(future):%d %b %H:%M}"
        if ours := [p for p in missing if p not in BY_HAND]:
            row |= {"turn": "claude", "todo": f"post on {', '.join(ours)} too"}
        elif missing:
            row |= {"turn": "aik", "todo": f"by hand: {', '.join(missing)} (or give the link)"}
        return row
    if read(d / "episode.json", {}).get("dropped"):
        return row | {"turn": "dropped"}
    folder = OUT / "drafts" / name
    drafts = sorted(folder.glob("*.mp4"), key=lambda p: p.stat().st_mtime)
    ok = approved in {h[:12] for h in script_shas(lang.beats_path(d))}
    final, comments = final_of(name, drafts), open_comments(folder)
    age = lambda ts: (now - datetime.fromtimestamp(ts).astimezone()).days  # noqa: E731
    if comments:
        first = min(datetime.fromisoformat(c["createdAt"].replace("Z", "+00:00")) for c in comments)
        row |= {"turn": "claude", "todo": f"work in {len(comments)} comment(s)", "days": (now - first.astimezone()).days}
    elif final:
        row |= {"turn": "claude" if ok else "aik", "todo": ("schedule the final" if (SHORTS / "covers" / f"{name}.jpg").exists() else "make its cover (tools/make_covers.py), then schedule") if ok else "approve the final",
                "days": age(final.stat().st_mtime), "file": final}
    elif drafts and ((SHORTS / "manim" / "scenes" / f"{name}.py").exists() or f"data/{name.removesuffix('_en')}.json" in three):
        row |= {"turn": "claude" if ok else "aik", "todo": "render the final" if ok else f"watch {drafts[-1].name}",
                "days": age(drafts[-1].stat().st_mtime), "file": drafts[-1]}
    elif drafts:
        row |= {"turn": "later", "todo": "old Remotion look, redraw in Manim"}
    else:
        row |= {"turn": "later", "todo": "no draft yet"}
    if row["file"]:
        row["file"] = row["file"].relative_to(SHORTS).as_posix()
    return row


def rows(now: datetime | None = None) -> list[dict]:
    now = now or datetime.now().astimezone()
    approved = {e["folder"]: e.get("approved_sha") for e in read(SHORTS / "episodes.json", [])}
    three = "".join(p.read_text(encoding="utf-8") for p in (SHORTS / "render" / "src" / "three").glob("*.tsx"))
    order = {n: i for i, n in enumerate(read(SHORTS / "plan_board.json", {"release": []})["release"])}
    names = sorted((p.name for p in lang.folders(root=SHORTS)), key=lambda n: (order.get(n, 999), n))
    return [state(n, approved.get(n), three, now) for n in names]


def show(rs: list[dict], everything: bool) -> str:
    by = {t: [r for r in rs if r["turn"] == t] for t in ("aik", "claude", "scheduled", "later", "live", "dropped")}
    out = []
    for turn, title in (("aik", "AIK'S TURN"), ("claude", "CLAUDE'S TURN"), ("scheduled", "SCHEDULED")):
        out.append(f"{title} ({len(by[turn])})" + ("" if by[turn] else ": nothing"))
        # finals first, then what has waited the shortest: the newest drafts are in the current look
        for r in sorted(by[turn], key=lambda r: ("final" not in r["todo"], r["days"] if r["days"] is not None else -1)):
            out.append(f"  {r['short']:22s} {r['todo']:44s} {'' if r['days'] is None else str(r['days']) + ' d'}")
    groups: dict[str, list[str]] = {}
    for r in by["later"]:
        groups.setdefault(r["todo"], []).append(r["short"])
    out.append(f"LATER ({len(by['later'])})")
    out += [f"  {len(v)} {k}" + (f": {', '.join(v)}" if everything else "") for k, v in groups.items()]
    out.append(f"OUT ({len(by['live'])})" + (f", DROPPED ({len(by['dropped'])})" if by["dropped"] else ""))
    if not by["scheduled"]:
        out.append("Nothing is scheduled.")
    if not OUT.exists():  # git-ignored, so a fresh clone or a cloud session has none of it
        out.insert(0, f"WARNING: {OUT.relative_to(SHORTS).as_posix()} is not on this machine: drafts, finals and review comments are "
                      "missing below.\n'no draft yet' and 'nothing' mean unknown here. Run this on Aik's laptop.\n")
    return "\n".join(out)


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("command", choices=["next"])
    ap.add_argument("--all", action="store_true", help="name every Short in the LATER group")
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    rs = rows()
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(rs, ensure_ascii=False, indent=1) if a.json else show(rs, a.all))


if __name__ == "__main__":
    main()
