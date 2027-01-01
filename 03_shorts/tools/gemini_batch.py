"""Gemini calls at half price: everything goes through the Batch API (Aik, 2 January 2027: "make sure thats the case ALWAYS"; DECISIONS #112).

`ask(model, {key: body}, api key name)` sends all bodies as one batch, waits and returns {key: response}. Usually 1 to 4 minutes, Google promises 24 hours; run it in the background.
All bodies together have to stay under 20 MB. A call at once and at full price needs the caller's `--now`.
"""
import json
import logging
import time
from datetime import datetime

log = logging.getLogger("gemini_batch")
LIMIT = 19_000_000


def ask(model: str, bodies: dict[str, dict], key_name: str, name: str = "shorts", every: float = 12) -> dict[str, dict]:
    from tts_gemini import API, api_key, find_inlined, request
    size = len(json.dumps(bodies))
    if size > LIMIT:
        raise SystemExit(f"{size / 1e6:.0f} MB are too much for one batch (20 MB): make the clips smaller or send them in two calls")
    key = api_key(key_name)
    r = request("POST", f"{API}/models/{model}:batchGenerateContent", key, {"batch": {"display_name": f"{name}-{datetime.now():%m%d-%H%M}", "input_config": {"requests": {"requests": [{"request": b, "metadata": {"key": k}} for k, b in bodies.items()]}}}})
    batch, t0 = r.get("name") or r.get("metadata", {}).get("name"), time.time()
    log.info("batch %s: %d calls sent, half price", batch, len(bodies))
    while True:
        st = request("GET", f"{API}/{batch}", key)
        state = st.get("metadata", {}).get("state") or st.get("state") or "?"
        if state.endswith(("_FAILED", "_CANCELLED", "_EXPIRED")):
            raise SystemExit(f"batch ended in {state}: {json.dumps(st.get('error', st))[:600]}")
        if st.get("done") or state.endswith("_SUCCEEDED"):
            break
        log.info("batch: %s, %.0f s", state, time.time() - t0)
        time.sleep(every)
    out = {}
    for it in find_inlined(st) or []:
        k = (it.get("metadata") or {}).get("key")
        if "response" not in it:
            raise SystemExit(f"{k}: {json.dumps(it.get('error', it))[:400]}")
        out[k] = it["response"]
    if set(out) != set(bodies):
        raise SystemExit(f"no answer for {sorted(set(bodies) - set(out))}")
    return out
