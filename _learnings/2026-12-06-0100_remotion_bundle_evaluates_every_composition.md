# Remotion evaluates every composition when it bundles: one Short's new caption layout breaks all renders

**Symptom:** after switching decoy to the new caption profile (`{"layout": "portrait_v2"}` in its `episode.json`,
rebuilt and synced), rendering a different composition (`stills.py OwnVoice ...`) failed with

    decoy_popcorn timeline: layout is portrait_v2, this composition needs portrait captions (rebuild: ...)

The same happened with bayes_test the same night (2026-12-05).

**Cause:** `render/src/Root.tsx` imports every composition module, and each module calls `loadTimeline(TL, name,
layout)` at import time. Remotion's bundle evaluates all of them, so one stale `loadTimeline(..., "portrait")` call
stops every render and still, not only that Short's.

**Consequence / rule:** when a Short moves to `portrait_v2`, change its composition's `loadTimeline(...)` layout in the
same step as `episode.json`, before `sync_short.py`. (Cue words are similar: a changed script word that a composition
waits for, `S.at(beat, "word")`, fails only when that composition renders; render one still of each changed
composition before a long batch: the yawning hook cue «կհորանջես» stopped a 5-video batch on 2026-12-06.)
