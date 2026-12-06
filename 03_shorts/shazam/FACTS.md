# Shazam: fact sheet

Checked on 2026-12-06 by the scriptwriting agent. Every row was read in the source itself (the paper's PDF text, Apple's
own pages), not in a retelling. The script may use only rows rated high or medium.

## Verdict on the premise

**True, with one framing to keep honest.** The method the Short explains is the one Shazam's co-founder Avery Wang
published in 2003: spectrogram peaks ("constellation map"), hashed in pairs, matched by a common time offset. Apple's
current developer documentation still describes a compact time-frequency "signature" of a recording matched against
reference signatures, but it does not publish today's exact algorithm. So the script says "the method", "its author"
and shows `Avery Wang, 2003` on screen; it never claims the 2026 app runs the 2003 code unchanged.

## Sources

- **W03**: Avery Li-Chun Wang, "An Industrial-Strength Audio Search Algorithm", ISMIR 2003.
  https://www.ee.columbia.edu/~dpwe/papers/Wang03-shazam.pdf (full text read, 7 pages).
- **APL-KIT**: Apple Developer Documentation, ShazamKit overview. https://developer.apple.com/documentation/shazamkit
  (read through its JSON: https://developer.apple.com/tutorials/data/documentation/shazamkit.json).
- **APL-20**: Apple Newsroom, "Shazam turns 20", August 2022. https://www.apple.com/uk/newsroom/2022/08/shazam-turns-20/
- **APL-SUP**: Apple Support, Shazam User Guide, "Identify a song".
  https://support.apple.com/en-hk/guide/shazam/dev9748744b6/web

## Claims

| # | Claim (as the script uses it) | Source and what it says | Confidence |
|---|---|---|---|
| 1 | Shazam finds a song in a few seconds, in noise, among millions | W03 abstract: "capable of quickly identifying a short segment of music captured through a cellphone microphone in the presence of foreground voices and other dominant noise ... out of a database of over a million tracks"; section 1: "over 1.8M tracks in the database", samples of "up to 15 seconds". APL-KIT: "Matches can occur even when the captured audio is noisy, such as with a partial recording of background music playing in a restaurant." | high |
| 2 | A sound can be drawn as time (left to right), pitch (bottom to top), loudness (brightness): a spectrogram | W03 section 2.1 works on a "spectrogram" and "time-frequency" points with "energy content". Standard signal processing. | high |
| 3 | Only the brightest points are kept; even their brightness is thrown away | W03 2.1: "A time-frequency point is a candidate peak if it has a higher energy content than all its neighbors in a region centered around the point"; "a complicated spectrogram ... may be reduced to a sparse set of coordinates ... Notice that at this point the amplitude component has been eliminated." | high |
| 4 | The author called the result a constellation map because it looks like a star field | W03 2.1: "We term the sparse coordinate lists 'constellation maps' since the coordinate scatter plots often resemble a star field." | high |
| 5 | Peaks are chosen because they survive noise; noise adds extra points and deletes some | W03 2.1: "We settled on spectrogram peaks, due to their robustness in the presence of noise"; "the highest amplitude peaks are most likely to survive the distortions"; "The number of matching points will be significant in the presence of spurious peaks injected due to noise ... even if many of the correct points have been deleted." | high |
| 6 | The transparent film: slide the clip's stars over the song's stars until they coincide | W03 2.1: "If you put the constellation map of a database song on a strip chart, and the constellation map of a short matching audio sample ... on a transparent piece of plastic, then slide the latter over the former, at some point a significant number of points will coincide when the proper time offset is located". | high |
| 7 | Already in 2003 Shazam's database held nearly a billion seconds of music | W03 2.1: "a large universe of points in a strip-chart universe with dimensions of bandlimited frequency versus nearly a billion seconds in the database"; section 1: "nearly 2M tracks", "over 1.8M tracks". | high |
| 8 | Stars are joined in pairs; a pair gives three numbers: two pitches and the time between | W03 2.2: "pairs of time-frequency points are combinatorially associated. Anchor points are chosen, each anchor point having a target zone ... each pair yielding two frequency components plus the time difference between the points"; "each hash can be packed into a 32-bit unsigned integer". | high |
| 9 | A pair is about a million times rarer (more specific) than a single point | W03 2.2: "if each frequency component is 10 bits, and the Δt component is also 10 bits, then matching a pair of points yields 30 bits of information, versus only 10 for a single point. Then the specificity of the hash would be about a million times greater". It is Wang's worked example, hence "մոտ միլիոն անգամ". | high (as his example) |
| 10 | The same single peak exists in thousands of songs | Follows from claim 9: with a 1024-bin frequency axis ("only at most 10 bits of frequency data per peak") any pitch occurs in practically every track. "Thousands" is a safe understatement; not a quoted number. | medium |
| 11 | Shazam knows in advance which fingerprint sits in which song at which second | W03 2.2: "To create a database index, the above operation is carried out on each track ... to generate a corresponding list of hashes and their associated offset times. Track IDs may also be appended". | high |
| 12 | The phone itself turns the clip into fingerprints | APL-KIT: "the Shazam app converts the sound stream from a device's microphone into a query signature and searches for a match in the Shazam music catalog"; the signature "is much smaller than the original audio" and "a one-way conversion". APL-SUP: "Shazam doesn't record or store the audio it detects". (In 2003 the audio itself went to the server through a phone call.) | high for today's app |
| 13 | Many hints that agree on one song and one time shift mean a match | W03 2.3: matching hashes give "time pairs ... distributed into bins according to the track ID"; "detecting a significant cluster of points forming a diagonal line within the scatterplot"; "we calculate a histogram of these δt values and scan for a peak ... The score of the match is the number of matching points in the histogram peak." The film "being put there" is our picture of that offset peak, not a separate step of the algorithm. | high (picture simplified) |
| 14 | On-screen note: 1-2% of the fingerprints are enough | W03 3.1: "from a heavily corrupted 15 second sample, a statistically significant match can be determined with only about 1-2% of the generated hash tokens actually surviving and contributing to the offset cluster." | high |
| 15 | Shazam knows the recording, not the song; the method is not meant for live playing | W03 3.3: "The algorithm was designed specifically to target recognition of sound files that are already present in the database. It is not expected to generalize to live recordings." Also: "Given a multitude of different performances of the same song by an artist, the algorithm can pick the correct one even if they are virtually indistinguishable by the human ear." APL-KIT: "Find information about a specific audio recording". | high |
| 16 | In a live performance the stars land in slightly different places | Our explanation of claim 15, supported by the same passage: live artists would need "extremely accurate and reproducible timing (with millisecond precision)" to match. Not a measured statement, so the picture is tagged «մոդելավորում». | medium |
| 17 | When Shazam did recognise songs at several concerts, the author wrote that lip-synching was the likelier explanation | W03 3.3: "we have anecdotally discovered several artists in concert who apparently either have extremely accurate and reproducible timing (with millisecond precision), or are more plausibly lip synching." An anecdote in the paper, no names, no count. | high (as an anecdote he reports) |

## Numbers on screen (all from W03 unless noted)

- `1,8 միլիոն երգ` (source line of the search beat): "over 1.8M tracks".
- `մոտ 1 000 000 000 վայրկյան`: "nearly a billion seconds".
- `×1 000 000`: "about a million times greater" specificity (claim 9).
- `1-2%`: claim 14.
- `համընկավ 11-ը 14-ից`, `2-ը 14-ից`, `երգ Բ · 0:47`, the 45 stars, 20 + 6 noise dots, 9 lost stars: **not facts**, they
  come from our own computed demo (a synthetic melody, seed 509) and must be replaced by whatever the demo really
  produces. The demo is tagged «մոդելավորում» on screen.

## Left out of the script (true, checked, for the description or a later video)

- Shazam started as a phone service: "August 2002: Shazam launches as a text message service based in the UK. At the
  time, users could identify songs by dialing '2580' on their phone and holding it up as a song played. They were then
  sent an SMS message telling them the song title and the name of the artist." (APL-20). Wang's paper gives the same
  flow and "up to 15 seconds of audio". High.
- "July 2008: Shazam launches on the brand-new App Store"; "September 2018: Shazam joins the Apple family"; "more than
  225 million global monthly users"; 70 billion recognitions by August 2022 (APL-20). High, but dated 2022.
- Speed: "The service can find a matching track for a heavily corrupted audio sample within a few hundred milliseconds
  of core search time" (database of about 20 thousand tracks on a PC, W03 3.2). High, but the test database was small.
- Noise test: 250 samples against 10,000 tracks, "A noise sample was recorded in a noisy pub"; recognition falls to
  50% for 15 s samples at about -9 dB signal-to-noise ratio (noise about 8 times the music's power), and at about -3 dB
  after GSM compression (W03 3.1, Figures 4-5). High; left out because decibels need their own explanation.
- "Transparency": several tracks mixed together can each be identified (W03 abstract and 3.1). High.

## Retellings to avoid

- **"Shazam compares your recording with every song."** No: it looks hashes up in an index; the paper's whole point is
  avoiding that search (W03 2.2).
- **"Shazam recognises the melody / understands music."** No: it matches one specific recording (claim 15). Humming,
  singing and most live playing are a different problem (query by humming), which this method does not solve.
- **"Shazam listens to and stores what you say."** Apple: the app makes a one-way signature and "doesn't record or
  store the audio it detects" (APL-KIT, APL-SUP).
- **"The fingerprint is the waveform / the whole spectrogram."** It is a sparse list of peak pairs.
- **A catalogue size or a daily-use number for today** ("100 million songs", "20 million Shazams a day"): not checked
  here; do not put one on screen without an Apple source and a date.
- **"The 2026 app uses exactly this algorithm."** Unknown; say "the published method".
- **Naming a real duduk recording as "what Shazam finds".** Not checked against Shazam's catalogue; the Short shows
  an unnamed recording.

## Open points

- Which Armenian recording Hayk wants named, if any (then check that Shazam really identifies it, on a phone).
- The exact numbers of the computed demo (stars, matches) are produced by the animator's script, not by this sheet.
