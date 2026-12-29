# The channel's Instagram was permanently disabled two hours after an automated visit

**Symptom** 24 December 2026, Yerevan time: 16:03 mail "Confirm you're human to use your profile" (reason given: "Community Standards on account integrity"); 17:08 mail "We reviewed your account and found that
it still doesn't follow our Community Standards. As a result, your account has been permanently disabled." No post or video is named.

**What happened before it, in order**
- 5-6 December: account made, two posts made with the automated browser (corrected 29 December: not through the API, whose three uploads on 6 December came after the lock and all failed), one automated read of the Reels grid, then the first "Confirm you're human" (restored after a face photo).
- 24 December, 15:07-15:10: several automated page loads in Meta Business Suite.
- 15:28-15:30: Playwright opened one reel on instagram.com, its menu and its Edit window, and cancelled (a test Claude recommended, calling the risk "small but not zero").
- 15:53: first login from a phone.
- 15:54-15:57: a test upload in Business Suite's reel composer, discarded.
- 16:03: locked.

**Cause** Not proven; Meta names only the category. The order speaks for our automated visits, on an account that was 19 days old and already marked once; the new phone login half an hour later may have added
to it. A second possible reason: the account shares its email with a Facebook profile Meta disabled for good in September (DECISIONS #34).

**Consequences**
- No automated browser on instagram.com again, not for one page, not for a test, on this or any later account. The rule of 6 December ("never with Playwright") was right; it was loosened on 8 December and again today.
- "Small risk" was the wrong word for something that cannot be undone: the gain was 11 cover pictures, the stake the whole account. With such a stake: recommend against it.
- Automation in Meta's other pages (Business Suite, the Page) pauses until Aik decides, since the Page hangs on the same portfolio.
