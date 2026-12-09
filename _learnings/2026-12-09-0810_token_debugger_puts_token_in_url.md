# Meta's Access Token Debugger puts the token in the URL, and Playwright prints every URL

**Symptom:** while making the new Meta token in the Playwright browser (2026-12-09), every token was kept out of the
session: inputs blurred before screenshots, values moved only by Ctrl+A / Ctrl+C, scripts returning lengths only.
Then clicking **Debug** on https://developers.facebook.com/tools/debug/accesstoken/ navigated to
`...accesstoken/?access_token=EAA...&version=v27.0`, and the Playwright tool output printed that URL (three times,
once per later action on the page). The short-lived user token (expiry 10:00 that day) ended up in the transcript.

**Cause:** the Debugger's Debug button is a GET form; Playwright MCP reports `Page URL` after each action.

**Consequences / fix:**
- Never press Debug with a real token in Playwright; Extend only appears after Debug, so the Debugger cannot be
  used from Playwright without this leak. Safer route next time: extend outside the browser
  with `GET /oauth/access_token?grant_type=fb_exchange_token&client_id=<app id>&client_secret=<app secret>&fb_exchange_token=<token>`
  from a script (needs the app secret in `api_keys.env`, from the app dashboard > Settings > Basic), so no page ever
  holds the token in its URL. Or let Hayk do the Debugger step in his own browser.
- Playwright saves a snapshot `.yml` after each action into `.playwright-mcp/` (git-ignored); 15 of 53 files from the
  flow held tokens and were deleted by exact name afterwards. Delete them the same way every time.
- What worked: `navigator.clipboard.writeText` is blocked in the Playwright browser ("NotAllowedError"); selecting the
  field and pressing Ctrl+A, Ctrl+C copies to the Windows clipboard. Check it by length only
  (`(Get-Clipboard -Raw).Length`). `tools/non_essential/swap_meta_token.py` then reads the clipboard.
