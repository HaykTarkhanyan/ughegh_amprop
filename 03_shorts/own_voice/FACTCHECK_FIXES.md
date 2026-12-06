# Own voice: fact-check fixes to choose

**Decision (6 Dec, DECISIONS #43): V1 and V2 applied, V1 with «ձայնագրություններ»** (Hayk); V3-V6 stay.

Status: approved (v6 is the sound-style candidate). The findings come from Codex's fact-check of 6 Dec
(`CODEX_FACTCHECK.md` next to this file). I checked each one against the script and the animation, and checked the
two studies in OpenAlex.

How to answer: comment on a finding (select its heading, press C) with **fix**, **keep**, or your own wording. The
IDs (V1-V6) don't repeat across the four pages.

What a fix costs: re-voicing a line is under 1 cent of Gemini TTS. The real costs are elsewhere:
- a re-voiced line can sound a little different in tone from the lines around it;
- the captions re-align automatically;
- one review render (about 3 minutes);
- your second look at the video.

Redrawing an animation is extra work on my side, but costs you nothing.

## Summary

| ID | Line (time) | Problem | If left as is | My pick |
|---|---|---|---|---|
| V1 | `practice` (1:29) | "Listening often makes the strangeness fade", plus the falling gauge: one survey that only found a correlation | Medium | Fix: voice + redraw + source on screen |
| V2 | `try` (0:36) | The covered-ears demo's explanation skips the occlusion effect | Very low | Keep |
| V3 | `study` (1:03) | The result is a group average, but one person's card wins | Low to medium | Fix: one word + averages on screen |
| V4 | `used_to` (0:51), `takeaway` (1:37) | "For others it IS your voice": too absolute | Low | Fix `used_to` only |
| V5 | `bone_bass` (0:19) | The chart looks like a measured bass-only boost | Low | Fix: «սխեմա» tag on the chart |
| V6 | `why_cringe` (1:18) | "It feels like hearing a stranger" said of everyone | Very low | Keep |

My pick re-voices 3 lines (`practice`, `study`, `used_to`), redraws the practice scene and the study result, and tags
the chart.

## V1: "listening often makes the strangeness fade"

**Now (1:29):** «Դրա համար էլ հաղորդավարներն ու երգիչները հաճախ են լսում իրենց ձայնագրությունները, և շատերի համար ժամանակի հետ տարօրինակությունը թուլանում է։»
On screen: headphones, replay after replay, the strangeness gauge drops each time.

**The problem:** two claims with nothing behind them:
- a motive ("that's why hosts and singers listen");
- an outcome ("for many it fades over time").

The closest study is Thomas et al. 2024 (Computers in Human Behavior Reports). I checked it in OpenAlex: 128 regular
voice-note users. Those who replayed their voice notes more often also liked their own voice more. It's a
correlation: it can't say that replaying causes the liking. The gauge falling with each replay shows exactly the cause
the study can't show.

**Proposed:**
- Voice: «Մի հետազոտությունում նրանք, ովքեր հաճախ են լսում իրենց ձայնագրությունները, ավելի շատ էին հավանում իրենց ձայնը։ Բայց դա դեռ չի նշանակում, որ լսելն է օգնում։»
  ("In one study, people who often replay their voice messages liked their own voice more. But that doesn't yet mean
  the listening is what helps.")
- Screen: the falling gauge becomes two groups side by side, "often replay" and "rarely replay", each with a liking
  bar. Source line «Thomas et al., 2024», as the conventions require for a study.

**If left as is:** medium. It's the advice the video ends on, and it rests on a link nobody has shown. Probably
nobody complains, but it's the one spot where the video teaches a cause it doesn't have.

## V2: why covered ears make your voice boomier

**Now (0:36):** «Փորձիր հիմա՝ մատներով փակիր ականջներդ և խոսիր։ Ձայնդ կհնչի ավելի ուժեղ ու թավ, որովհետև հիմա այն լսում ես հիմնականում ոսկորներով։»

**The problem:** the full explanation is the occlusion effect. Closing the ear canal traps the sound that travels
through your head inside the canal, which boosts the low tones. "You now hear it mainly through the bones" is the
simplified version of the same thing.

**Proposed (if you want it):** «Ձայնդ կհնչի ավելի թավ, որովհետև օդի ճանապարհը փակ է, իսկ ոսկորներով եկող ցածր ձայները փակ ականջում ուժեղանում են։»
("Your voice will sound deeper, because the air path is blocked and the low sounds coming through the bones get
stronger in the closed ear.")

**If left as is:** very low. The current line is the standard simplification and isn't wrong in substance. I'd keep
it: the countdown chip is timed to this line.

## V3: the study result is an average

**Now (1:03):** «Մարդիկ իրենց ձայնն ավելի գրավիչ գնահատեցին, քան այն գնահատում էին ուրիշները։»
On screen: the participant's own card flips and gets the most stars in the row.

**The problem:** Hughes & Harrison 2013 (Perception) found this as a group average: people rated their own voice
higher than others rated it. I checked the paper in OpenAlex: 80 people, not told their own voice was in the set.
The animation suggests it happened to every person, and that each one's voice beat all the others.

According to Codex, the paired averages were 4.6 against 3.7 out of 7. The paper is paywalled and the abstract
doesn't give them, so I haven't checked those two numbers. I'll check them through LMU's library proxy before they go
on screen.

**Proposed:**
- Voice: «Մարդիկ միջինում իրենց ձայնն ավելի գրավիչ գնահատեցին, քան այն գնահատում էին ուրիշները։»
  ("On average, people rated their own voice as more attractive than others rated it.")
- Screen: two average bars, «իրենք» and «ուրիշները» (4,6 and 3,7 out of 7 once checked), instead of one card winning
  the row.

**If left as is:** low to medium. The spoken line is nearly right; the picture overstates it. It's the video's "good
news" moment, so it's worth being exact there.

## V4: "for others it is exactly your voice"

**Now:**
- `used_to` (0:51): «Ձայնագրությունը քեզ համար անծանոթ է, իսկ մյուսների համար դա հենց քո ձայնն է։»
- `takeaway` (1:37): «Այո, այդպես ես խոսում։ Պարզապես քեզ լսում ես նաև ներսից։»

**The problem:**
- A recording depends on the microphone, the room and the speaker it's played on.
- In Kimura & Yotsumoto 2018, only 2 of 10 people picked the unmodified recording as closest to the voice they hear
  themselves.
- The hook already says «մոտավորապես» (approximately); these two lines drop it.

**Proposed:**
- `used_to`: «Ձայնագրությունը քեզ համար անծանոթ է, իսկ մյուսները մոտավորապես այդպես են քեզ լսում։»
  ("The recording is unfamiliar to you, but that's roughly how others hear you.")
- `takeaway`: keep. It's the callback to the hook (your answer to Q5), and the hook's «մոտավորապես» covers it.

**If left as is:** low. The `used_to` fix is a few words.

## V5: the bass chart

**Now (0:19):** «Ոսկորները լավ են հաղորդում ցածր հաճախությունները՝ բասը։ Դրա համար ներսից լսած ձայնդ ավելի խոր ու թավ է թվում։»
On screen: a frequency chart where the bone path adds tall bars only at the low end.

**The problem:** the "deeper from inside" description is fine as a simplification. But the chart looks like a
measurement. In one 2010 measurement (Reinfeldt et al.), the bone path was strongest at 1-2 kHz for most sounds, so
it isn't only bass.

**Proposed:** keep the voice; add a small «սխեմա» (schematic) tag on the chart. No re-voicing.

**If left as is:** low. Only an acoustics person would notice, but the tag is free.

## V6: "it feels like hearing a stranger"

**Now (1:18):** «... և երբ այն ուրիշ է հնչում, թվում է, թե օտարին ենք լսում։»

**The problem:** said of everyone. The reasons for disliking your recorded voice vary.

**Proposed (if you want it):** «... և երբ այն ուրիշ է հնչում, կարող է թվալ, թե օտարին ենք լսում։» ("it can feel like")

**If left as is:** very low: the sentence before it already says «հավանաբար». I'd keep it.

## Wording I'm unsure of

The lint passes; these are new phrases with no decided wording behind them, so your ear decides:

- «Բայց դա դեռ չի նշանակում, որ լսելն է օգնում» (V1).
- «ձայնային հաղորդագրություններ» for voice notes (V1), or simply «ձայնագրություններ».
