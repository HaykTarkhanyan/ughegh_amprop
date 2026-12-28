# Scheduling Instagram posts and the ban risk (2026-12-29)

Aik asked (2026-12-29) which tools can publish on Instagram at a set time with no effect on us, bans included. This note
changes no decision: DECISIONS #40, #70, #85 and #86 stand. "What to change here" is for Aik to pick from.

Method: Meta's developer pages and policies, the tools' own help pages, read on 2026-12-29 without logging in.
instagram.com was not opened, no tool was tried, no account was connected.

Marks: **[official]** Meta's own page was read. **[vendor]** a page of a company that sells the tool. **[blog]** third
party. **[ours]** seen in our own work, from this repo.

## Contents

- [Short answer](#short-answer)
- [What to change here](#what-to-change-here)
- [The options by risk](#the-options-by-risk)
- [What Meta's rules say](#what-metas-rules-say)
- [Limits that decide the choice](#limits-that-decide-the-choice)
- [Does scheduling cost reach?](#does-scheduling-cost-reach)
- [Not checked](#not-checked)

## Short answer

1. **Nobody can promise zero ban risk.** No tool does, and no page of Meta does.
2. **The lowest risk is Meta's own scheduling:** the Instagram app, or Business Suite used by hand in Aik's own browser.
   No other company gets access, and Meta made it for this.
3. **If an outside tool is wanted, Metricool fits best.** It works through Meta's official API and takes our own
   cover, which Buffer does not. Its free plan has 20 posts a month.
4. **Never:** anything that asks for the Instagram password or drives a browser (Playwright, bots). This confirms #86.
5. **The tool is not the main risk.** An earlier account of ours was disabled, and Meta's rules cover the same owner's
   other accounts. No way of scheduling changes that.

## What to change here

| # | Change | Why |
|---|---|---|
| 1 | Keep posting Instagram by hand for now, and look now and then whether the app or instagram.com offers scheduling | our log of 2026-12-28: neither offers it yet on the account |
| 2 | When a desktop way is wanted, schedule one Short by hand in Business Suite and check the cover and the length there | it took our long Shorts in December and has a cover field |
| 3 | If that does not work out, choose about Metricool: it means changing the November decision against outside schedulers (they get access to every account) | only Aik can make that trade |
| 4 | Take Instagram out of the default platforms of `publish.py` (now `youtube,facebook,instagram`) | #86 says no automation there. A Short with a cover is already refused and a real post needs `--yes`, but the default still invites a mistake |
| 5 | Correct the note in #70: Instagram's API takes Reels up to 15 minutes; the 90 s limit is the Facebook Page Reels endpoint | the two limits got mixed |

## The options by risk

The order is a judgment from the rules and pages below. No source publishes ban rates.

| Order | Option | Ban risk | For us |
|---|---|---|---|
| 1 | By hand, or the Instagram app's own scheduling | lowest | Free. Scheduling is not offered on our account yet [ours], and it needs the phone, which Aik does not want |
| 2 | Meta Business Suite, by hand on the PC | low | Free. Instagram and Facebook together, own cover [ours]. It needs the Instagram account joined to a Facebook Page |
| 3 | Metricool | low to medium | Official API. Own cover, AI label, Reels up to 15 minutes; also Facebook, TikTok and YouTube. Free for 20 posts a month, then from $20 a month paid yearly |
| 4 | Buffer | low to medium | Official API, but **no own cover**, so it breaks our cover rule. Free for 3 channels |
| 5 | SocialBee, Hootsuite | low to medium | The same kind of access for more money: about $29 and $249 a month. Covers not checked |
| 6 | Our own script or Postiz on the official API | medium | Allowed by Meta, but we would run the app and its access, and mistakes are ours. Against #86 |
| 7 | Browser bots, password tools, "phone farms" | high | Against the terms. No |

For options 3 to 5 the remaining risk is a connection from a new company to a young account. Metricool's own help says
restrictions can follow when the account is new and activity starts right after connecting, that the connection "did not
necessarily cause it", and suggests a few weeks of posting by hand in Meta's apps
([help page](https://help.metricool.com/meta-business-account-restricted-possible-causes-and-next-steps-4hsnq)) [vendor].
That page is about Meta business accounts in general.

## What Meta's rules say

- **Automation:** "You can't attempt to create accounts or access or collect information in unauthorized ways. This
  includes creating accounts or accessing or collecting information in an automated way without our express permission."
  (Instagram's terms, [copy filed with New York's Attorney General](https://ag.ny.gov/sites/default/files/social-media-policy-report/2025-q3-meta-platforms-inc-policy.pdf))
  [official text]. The official API is that permission. A script in a browser is not.
- **Earlier disabled accounts:** the terms say "We must not have previously disabled your account for violation of law or
  any of our policies." The [account integrity policy](https://transparency.meta.com/policies/community-standards/account-integrity)
  says Meta "may restrict or disable" accounts "owned by the same person or entity as an account that has been disabled"
  [official]. It says "may", so this is not automatic. The proper way to settle it is Meta's own review or appeal of the
  first decision.
- **Why the first account was disabled is not proven.** It happened after an automated visit, see
  `_learnings/2026-12-24-1740_instagram_disabled_after_automated_visit.md`.
- **AI label:** Meta asks for a label on realistic-sounding synthetic voice, see `publishing_research_2026-11-26.md`.
  Whatever tool is used must be able to set it, or it is set by hand.

## Limits that decide the choice

| | Reel length | Own cover | How it schedules |
|---|---|---|---|
| Instagram's API [official] | 3 s to 15 min, 300 MB | yes, `cover_url` | It has no time setting. The tool keeps the video and posts it at the set time; 100 posts in 24 hours |
| Facebook Page Reels API [official] | 3 to 90 s | not looked at | Yes, `scheduled_publish_time` |
| Business Suite by hand | Our Shorts of 67 to 179 s went through in December [ours]. Blogs say 90 s | yes, seen in the composer; not yet proven on the Instagram grid [ours] | Yes, Instagram and Facebook |
| Metricool [vendor] | 3 s to 15 min, 500 MB | yes | Yes |
| Buffer [vendor] | 3 s to 15 min, 300 MB | "isn't supported at this time" | Yes |
| Instagram app [blog] | not looked at | yes, in the app | Yes. 25 posts a day; 30 or 75 days ahead, sources disagree |

Sources: [Instagram publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing/),
[Instagram media fields](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media/),
[Page video reels](https://developers.facebook.com/docs/graph-api/reference/page/video_reels),
[Reels publishing guide](https://developers.facebook.com/docs/video-api/guides/reels-publishing/),
[Metricool on Instagram](https://help.metricool.com/schedule-and-post-on-instagram-6b6q5),
[Metricool prices](https://metricool.com/en/pricing/),
[Buffer on Instagram](https://support.buffer.com/articles/scheduling-instagram-posts-reels-stories-and-notifications-3XA98S9Q5p.md),
[Buffer prices](https://buffer.com/faq/plans-pricing/),
[app scheduling, missing option](https://postwharf.com/blog/instagram-schedule-option-not-showing).

At 4 Shorts a week we need 17 or 18 posts a month. Metricool's 20 free posts are enough only if one Short sent to several
networks counts once. Its price page does not say.

## Does scheduling cost reach?

Probably not in a way we would notice.

- Metricool writes that Instagram's head Adam Mosseri said scheduling "does not affect your reach, positively or
  negatively" ([page](https://metricool.com/does-scheduling-social-media-posts-affect-reach/)) [vendor, second hand].
- Hootsuite's test: 8.19% engagement for scheduled posts, 6.44% for posts by hand, only 5 posts each
  ([page](https://blog.hootsuite.com/experiment-third-party-scheduling-instagram/)) [vendor]. Too small to mean anything.
- Zernio found about 9% fewer views through the API ([page](https://zernio.com/blog/do-scheduled-posts-get-less-reach))
  [vendor]. Not an experiment: the accounts may simply differ.

## Not checked

- Whether Metricool, Buffer or the others take payment from Armenia.
- How Metricool counts one Short sent to four networks, and what it does with Facebook videos over 90 s.
- Why scheduling is not offered on our account and when it will be. No source gives a waiting time.
- Instagram's own help pages, because instagram.com was left alone.
- Meta's Platform Terms for running our own app (option 6).
