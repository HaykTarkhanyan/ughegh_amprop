You are helping plan topics for an Armenian educational short-video channel («Ուղեղ Ամպրոպ», "Brainstorm"). Work independently and bring your own ideas.

## The channel
- Vertical Shorts/Reels/TikTok, 1:40 to 2:50 long, Armenian narration, animation made in code (Remotion) mixed with real photos (Wikimedia Commons), word-by-word captions.
- Each video has ONE idea plus one extension; the hook (a claim or puzzle) lands in the first 3 seconds; there is one "showcase" moment that animation can make vivid (a simulation, a diagram that moves, a before/after, a map, a count).
- Honest about evidence: says what is a story and what is data; no myths repeated as facts; a topic whose famous version is a myth is welcome if the video corrects it.
- A local Armenian anchor (a place, object, number in drams, Armenian history or science) is a bonus, not a requirement.
- The owner first focused on thinking errors (statistics, psychology) and "why is it so" questions, but now explicitly wants BROAD VARIETY across many areas, not a narrow concentration.

## Do not repeat
Read these files in the repository (current directory) and do not propose anything already listed in them, or close variants:
- 03_shorts/TOPIC_PLAN.md (picked topics and candidates C1-C6, T1-T20, W1-W20)
- 03_shorts/topic_picker_broad.json (round 1, 107 topics)
- 03_shorts/topic_picker_round2.json (round 2, 96 topics)
- 03_shorts/TOPIC_IDEAS.md (history and art list)
- the existing video folders in 03_shorts/ (each folder name is a made or drafted video: survivorship, Bayes, Simpson, regression, decoy, IKEA effect, friendship paradox, Dmanisi, painted statues, Petrov, crypto, zero-knowledge, own voice, the 7-day week, the 60-minute hour, QWERTY, map projections, luggage wheels, yawning, English spelling, kids TV, waiting, Mashtots)

## What to deliver
80 to 100 NEW topic ideas across at least 12 different areas (for example: biology, medicine, chemistry, physics, astronomy, earth science, technology and engineering, computing and the internet, mathematics, economics and business, psychology and behaviour, language and writing, history and archaeology, art, music, sport, food, geography, law and society, design of everyday things, animals, Armenia). Favour ideas that are surprising AND well documented, that a curious 15-35-year-old would want to watch, and that have a clear visual showcase. Avoid party politics, graphic violence and medical advice.

For each idea give:
- "id": "CX1", "CX2", ... (unique)
- "title": the hook, short (a question or a surprising claim, max ~12 words, in English)
- "note": one or two sentences: the explanation or twist, and what the showcase animation would show
- "detail": a list with one string: "to verify: <the specific facts/numbers that must be checked>, confidence: high/medium/low"

## Output format
Your FINAL message must be ONLY a JSON object (no prose, no code fences) in exactly this shape, ready for a picker page:
{"title": "Topic picker: Codex's suggestions", "subtitle": "<one sentence>", "date": "2026-11-28",
 "tags": {"pick": {"label": "pick", "color": "#0033A0"}},
 "sections": [{"id": "<area-id>", "title": "<Area name>", "tag": "pick",
               "groups": [{"title": "<Area name>", "items": [{"id": "CX1", "title": "...", "note": "...", "detail": ["to verify: ..., confidence: ..."]}]}]}],
 "note_prompt": "Anything else? New ideas, topics to drop, or which to do first."}
Do not modify any files.
