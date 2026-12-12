# Gemini Batch API for TTS (and other Gemini calls): half price, worked well

**Bring up:** the owner says using the Gemini Batch API for text-to-speech was a clever idea. Consider it for the
shorts here: `03_shorts/tools/tts_gemini.py` (TTS), and possibly `03_shorts/tools/gemini_review.py` and
`03_shorts/tools/non_essential/transcribe_check.py` (other generateContent calls), whose spend is in
`03_shorts/tts_ledger.csv` and `03_shorts/gemini_ledger.csv`.

**Where it came from:** a session in `sample_problems_qysu` on 2026-12-11 (owner: "in ughegh_amprop claude inbox
write that gemini batch is clever idea"). There the 100 prisoners video was voiced with one batch job.

**What was measured there:**

- 28 narration clips (11,692 Armenian characters, 14.8 min of speech, `gemini-3.8-flash-tts`, voice Sadaltager): about
  $0.10 at batch prices against about $0.22 at the standard price; the job finished in under 3 minutes (the Batch API
  only promises 24 hours).
- Batch pricing for 3.8 Flash TTS (pricing page via Context7, 2026-12-11): $0.25 text / $4.50 audio per 1M tokens
  through 2026-12-31, doubling from 2027-01-01 (the standard price is twice that).
- The batch call needs a project with billing: with the key `GEMINI_API_KEY_VOICE` it failed with HTTP 400
  FAILED_PRECONDITION; `GEMINI_API_KEY` worked.
- Inline requests (one `batchGenerateContent` call with every clip, each with `metadata.key`), then poll
  `GET v1beta/<batch name>` and read `response.inlinedResponses`; the audio comes back as in a normal call.

**Files to copy from:** `sample_problems_qysu/animations/tools/tts_gemini.py`, subcommands `batch-submit` and
`batch-fetch` (reuses unchanged clips, writes `batch.json`, then the clips and `manifest.json`, one ledger row per clip
marked "(batch)"); `sample_problems_qysu/DECISIONS.md` #45.

**Caveat:** a batch is worth it for a whole video's narration; for a single re-voiced line the normal endpoint is
simpler and the saving is a fraction of a cent.

**Done 2026-12-12:** Hayk said "add the batch api, sure"; `03_shorts/tools/tts_gemini.py` got `batch-submit` / `batch-fetch` (DECISIONS #67), with offline tests in `tests/test_tools.py` and one real two-line batch.
