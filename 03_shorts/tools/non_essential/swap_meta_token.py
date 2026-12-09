"""Replace META_PAGE_TOKEN with a new Page token, checked before it is saved. Logs no token: only types, lengths, scopes.

When: the Meta token loses access (data access ends 2027-03-05, or `publish.py check` fails), or the app gets a new
permission (2026-12-09: instagram_manage_insights). Make the user token first (PUBLISHING.md, "Meta API ready"):
Graph API Explorer > Generate Access Token, then the Access Token Debugger's "Extend Access Token". Copy the extended
USER token to the clipboard, then from 03_shorts/:
    python tools/non_essential/swap_meta_token.py
Steps: the user token's scopes -> /me/accounts -> the Page token of META_PAGE_ID (must be type PAGE with every scope
in NEED) -> one Instagram insights call with it -> only then META_PAGE_TOKEN is rewritten in api_keys.env (the old
file kept as api_keys.env.bak_<time>) -> the clipboard is overwritten. Runtime: ~3 s.
"""
import shutil
import subprocess
import sys
import time
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import publish as P  # noqa: E402
import requests  # noqa: E402
from runlog import setup  # noqa: E402

NEED = {"instagram_manage_insights", "instagram_basic", "pages_read_engagement", "pages_show_list",
        "pages_manage_posts", "instagram_content_publish", "business_management"}


def debug(tok):
    d = requests.get(f"{P.GRAPH}/debug_token", params={"input_token": tok, "access_token": tok}, timeout=20).json()
    if "error" in d:
        raise SystemExit(f"debug_token: {d['error'].get('message')}")
    return d["data"]


def main():
    log = setup("swap_meta_token")
    t0 = time.time()
    user = subprocess.run(["powershell", "-NoProfile", "-Command", "Get-Clipboard -Raw"], capture_output=True, text=True).stdout.strip()
    if not user.startswith("EAA") or len(user) < 100:
        raise SystemExit(f"the clipboard does not hold a Meta token (length {len(user)}): copy the extended user token first")
    d = debug(user)
    log.info(f"user token: type {d.get('type')}, valid {d.get('is_valid')}, length {len(user)}, "
             f"expires {datetime.fromtimestamp(d['expires_at']) if d.get('expires_at') else 'never'}")
    log.info(f"user scopes: {sorted(d.get('scopes', []))}")
    missing = NEED - set(d.get("scopes", []))
    if missing:
        raise SystemExit(f"the user token lacks {sorted(missing)}: tick them on the consent screen and try again")

    pages = requests.get(f"{P.GRAPH}/me/accounts", params={"fields": "id,name,access_token", "access_token": user}, timeout=20).json()
    if "error" in pages:
        raise SystemExit(f"/me/accounts: {pages['error'].get('message')}")
    page_id = P.secret("META_PAGE_ID")
    page = next((p for p in pages["data"] if p["id"] == page_id), None)
    if page is None:
        raise SystemExit(f"Page {page_id} not in /me/accounts (got {[p['id'] for p in pages['data']]})")
    ptok = page["access_token"]
    pd = debug(ptok)
    log.info(f"page token: type {pd.get('type')}, expires_at {pd.get('expires_at')} (0 = never), length {len(ptok)}")
    if pd.get("type") != "PAGE" or NEED - set(pd.get("scopes", [])):
        raise SystemExit(f"page token not usable: type {pd.get('type')}, missing {sorted(NEED - set(pd.get('scopes', [])))}")

    media = requests.get(f"{P.GRAPH}/{P.secret('META_IG_USER_ID')}/media",
                         params={"fields": "id,permalink", "limit": 1, "access_token": ptok}, timeout=20).json()
    m = media["data"][0]
    ins = requests.get(f"{P.GRAPH}/{m['id']}/insights", params={"metric": "views,reach", "access_token": ptok}, timeout=20).json()
    if "error" in ins:
        raise SystemExit(f"Instagram insights refused: {ins['error'].get('code')} {ins['error'].get('message')} (token NOT saved)")
    log.info(f"Instagram insights OK: {m['permalink']} {({x['name']: x['values'][0]['value'] for x in ins['data']})}")

    env = P.ENV_FILE
    lines = env.read_text(encoding="utf-8").splitlines(keepends=True)
    hits = [i for i, ln in enumerate(lines) if ln.strip().startswith("META_PAGE_TOKEN=")]
    if len(hits) != 1:
        raise SystemExit(f"expected one META_PAGE_TOKEN line in {env}, found {len(hits)}")
    backup = env.with_name(env.name + f".bak_{datetime.now():%Y%m%d-%H%M}")
    shutil.copy2(env, backup)
    nl = "\r\n" if lines[hits[0]].endswith("\r\n") else "\n"
    lines[hits[0]] = f"META_PAGE_TOKEN={ptok}{nl}"
    env.write_text("".join(lines), encoding="utf-8")
    log.info(f"META_PAGE_TOKEN replaced in {env} (old file kept as {backup.name})")
    subprocess.run(["powershell", "-NoProfile", "-Command", "Set-Clipboard -Value 'cleared'"], check=True)
    log.info(f"clipboard overwritten; done in {time.time() - t0:.1f} s")


if __name__ == "__main__":
    main()
