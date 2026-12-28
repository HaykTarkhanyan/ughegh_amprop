# TikTok's public pages hide our videos from a visitor without a login in Armenia

**Symptom** 28 December 2026, 11:55, from Yerevan: `analytics_report.py collect` got no numbers for the first TikTok it asked for and stopped ("deleted, private, or the JSON layout changed"). The video was online: 14K views in TikTok Studio nine hours earlier.

**Cause** The page answers HTTP 200, 445,000 characters, but its `webapp.video-detail` holds only `{"statusCode": 10231, "statusMsg": "cross_border_violation"}`. Developers who met the same code read it as a restriction by country; TikTok documents it nowhere. Whether it hangs on the country of the visitor, of the account (made in Munich) or on both is not known.

**Consequences**
- It is not a check page and not a deleted video. Asking again from the same place does not help.
- The numbers come from TikTok Studio's posts list, read by Aik, or seen there while scheduling, and are noted with their time.
- Not checked: whether viewers in Armenia without a login see the videos. A look at Analytics > Viewers > Locations would tell where the views come from.
