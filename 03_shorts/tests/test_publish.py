"""Offline tests for tools/publish.py: no network, no accounts (the API calls themselves are untested until the
accounts and tokens exist, Q14). Run from 03_shorts/: python -m pytest -q tests"""
import json
import sys
import tempfile
import time
import unittest
from unittest import mock
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import publish  # noqa: E402


class PublishTextTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.saved = publish.SHORTS
        publish.SHORTS = self.root
        (self.root / "short" / "assets").mkdir(parents=True)
        (self.root / "long").mkdir()
        self.m = {"short": "short", "caption": "Ապացուցելն ու բացահայտելը նույն բանը չեն։",
                  "hashtags": [f"#t{i}" for i in range(7)], "long_video": "long"}

    def tearDown(self):
        publish.SHORTS = self.saved
        self.tmp.cleanup()

    def test_long_link_credits_and_hashtags(self):
        (self.root / "long" / "published.json").write_text(
            json.dumps({"youtube": {"url": "https://www.youtube.com/watch?v=abc"}}), encoding="utf-8")
        (self.root / "short" / "assets" / "credits.txt").write_text("Photo X: Author, CC BY 4.0", encoding="utf-8")
        yt = publish.text_for(self.m, "youtube")
        self.assertIn(f"{publish.LONG_LINK} https://www.youtube.com/watch?v=abc", yt)
        self.assertIn(publish.CREDITS_HEAD + "\nPhoto X: Author, CC BY 4.0", yt)
        self.assertTrue(yt.endswith("#t5 #t6"))                     # YouTube keeps every hashtag
        ig = publish.text_for(self.m, "instagram")
        self.assertTrue(ig.endswith("#t0 #t1 #t2 #t3 #t4"))         # Instagram: at most 5

    def test_shorts_tag_only_on_youtube(self):
        self.m["hashtags"] = ["#Shorts", "#ա"]
        self.assertTrue(publish.text_for(self.m, "youtube").endswith("#Shorts #ա"))
        for platform in ("facebook", "instagram", "tiktok"):
            self.assertTrue(publish.text_for(self.m, platform).endswith("\n#ա"))

    def test_missing_long_url_leaves_link_out(self):
        self.assertNotIn(publish.LONG_LINK, publish.text_for(self.m, "facebook"))

    def test_chapters_from_timeline(self):
        d = self.root / "render" / "src" / "data"
        d.mkdir(parents=True)
        (d / "short.json").write_text(json.dumps({"duration": 70.0, "beats": [
            {"key": "a", "start": 0.0}, {"key": "b", "start": 12.3}, {"key": "c", "start": 40.0}]}), encoding="utf-8")
        self.m["chapters"] = [["a", "Ա"], ["b", "Բ"], ["c", "Գ"]]
        self.assertEqual(publish.chapters(self.m), "0:00 Ա\n0:12 Բ\n0:40 Գ")
        self.assertIn("0:12 Բ", publish.text_for(self.m, "youtube"))
        self.assertNotIn("0:12 Բ", publish.text_for(self.m, "facebook"))     # chapters are a YouTube feature
        self.m["chapters"] = [["a", "Ա"], ["b", "Բ"]]                         # fewer than 3
        with self.assertRaises(SystemExit):
            publish.chapters(self.m)
        (d / "short.json").write_text(json.dumps({"duration": 45.0, "beats": [
            {"key": "a", "start": 0.0}, {"key": "b", "start": 12.3}, {"key": "c", "start": 40.0}]}), encoding="utf-8")
        self.m["chapters"] = [["a", "Ա"], ["b", "Բ"], ["c", "Գ"]]           # the last one only 5 s long
        with self.assertRaises(SystemExit):
            publish.chapters(self.m)

    def test_links_only_where_clickable(self):
        self.m["links"] = [["Ա", "https://example.org/a"]]
        for platform in ("youtube", "facebook"):
            self.assertIn("Ա՝ https://example.org/a", publish.text_for(self.m, platform))
        self.assertNotIn("example.org", publish.text_for(self.m, "instagram"))

    def test_long_pointer_per_platform(self):
        (self.root / "long" / "published.json").write_text(json.dumps({
            "youtube": {"url": "https://youtu.be/YT"}, "facebook": {"url": "https://www.facebook.com/reel/FB/"},
            "instagram": {"url": "https://www.instagram.com/x/reel/IG/"}}), encoding="utf-8")
        self.assertIn(f"{publish.LONG_LINK} https://youtu.be/YT", publish.text_for(self.m, "youtube"))
        self.assertIn(f"{publish.LONG_LINK} https://www.facebook.com/reel/FB/", publish.text_for(self.m, "facebook"))
        ig = publish.text_for(self.m, "instagram")
        self.assertIn(publish.LONG_ON_PAGE, ig)          # links are not clickable there (Q47)
        self.assertNotIn("http", ig)
        tt = publish.text_for(self.m, "tiktok")          # the long video is not on TikTok: say nothing
        self.assertNotIn(publish.LONG_ON_PAGE, tt)
        self.assertNotIn(publish.LONG_LINK, tt)

    def test_facebook_falls_back_to_youtube_link(self):
        (self.root / "long" / "published.json").write_text(
            json.dumps({"youtube": {"url": "https://youtu.be/YT"}}), encoding="utf-8")
        self.assertIn(f"{publish.LONG_LINK} https://youtu.be/YT", publish.text_for(self.m, "facebook"))
        self.assertNotIn(publish.LONG_ON_PAGE, publish.text_for(self.m, "instagram"))

    def test_record_hand_upload(self):
        (self.root / "short" / "publish.json").write_text("{}", encoding="utf-8")
        e = publish.record_hand_upload("short", "youtube", "https://youtube.com/shorts/AbC-12_x?feature=share",
                                       "unlisted")
        self.assertEqual((e["id"], e["privacy"], e["via"]), ("AbC-12_x", "unlisted", "hand upload"))
        publish.record_hand_upload("short", "instagram", "https://www.instagram.com/x/reel/IG/")
        data = json.loads((self.root / "short" / "published.json").read_text(encoding="utf-8"))
        self.assertEqual(set(data), {"youtube"})  # the Instagram link goes into a file that git ignores
        links = json.loads((self.root / "analytics" / "instagram_links.json").read_text(encoding="utf-8"))
        self.assertEqual(links["short"]["url"], "https://www.instagram.com/x/reel/IG/")
        self.assertNotIn("privacy", links["short"])
        for bad in (("myspace", "https://x.org"), ("facebook", "http://x.org")):
            with self.assertRaises(SystemExit):
                publish.record_hand_upload("short", *bad)
        with self.assertRaises(SystemExit):
            publish.record_hand_upload("no_such_episode", "youtube", "https://youtu.be/YT")

    def test_a_short_needs_its_cover(self):
        def jpg(name, size):
            f = self.root / name
            publish.Image.new("RGB", size, "white").save(f)
            return f
        with self.assertRaisesRegex(SystemExit, "no cover"):
            publish.need_cover(self.m, 1080, 1920)
        with self.assertRaisesRegex(SystemExit, "1280x720"):
            publish.need_cover(self.m | {"thumbnail_path": jpg("wide.jpg", (1280, 720))}, 1080, 1920)
        publish.need_cover(self.m | {"thumbnail_path": jpg("tall.jpg", (1080, 1920))}, 1080, 1920)
        publish.need_cover(self.m, 1920, 1080)  # a long landscape video may go without

    def test_youtube_cover_waits_and_is_checked(self):
        """The cover goes up only after the processing, and a missing upright version is an error (amberd_road, 27 December 2026)."""
        from unittest import mock

        class Yt:
            def __init__(self, states, upright): self.states, self.upright, self.sets = list(states), upright, []
            def videos(self): return self
            def thumbnails(self): return self
            def list(self, **k):
                s = self.states.pop(0) if len(self.states) > 1 else self.states[0]
                t = {"maxres": {}, **({"shortsAspectRatio": {}} if self.sets and self.upright else {})}
                return mock.Mock(execute=lambda: {"items": [{"processingDetails": {"processingStatus": s}, "snippet": {"thumbnails": t}}]})
            def set(self, **k):
                self.sets.append(self.states[0])
                return mock.Mock(execute=lambda: {})
        cover = self.root / "cover.jpg"
        publish.Image.new("RGB", (108, 192)).save(cover)
        m = {"short": "short", "thumbnail_path": cover}
        with mock.patch.object(publish.time, "sleep"):
            yt = Yt(["processing", "processing", "succeeded"], True)
            publish.yt_cover(yt, "x", m)
            self.assertEqual(yt.sets, ["succeeded"])
            with self.assertRaises(SystemExit):
                publish.yt_cover(Yt(["succeeded"], False), "x", m)
            failed = Yt(["failed"], True)
            with self.assertRaises(SystemExit):
                publish.yt_cover(failed, "x", m)
            self.assertEqual(failed.sets, [])

    def test_instagram_caption_limit(self):
        self.m["caption"] = "ա" * (publish.IG_CAPTION_MAX + 1)
        with self.assertRaises(SystemExit):
            publish.text_for(self.m, "instagram")


class PublishRulesTest(unittest.TestCase):
    def test_youtube_id(self):
        for url in ("https://youtu.be/rNuMDW--NIo", "https://youtube.com/shorts/GjzwYAUwfsg?feature=share",
                    "https://www.youtube.com/watch?v=rNuMDW--NIo&t=4"):
            self.assertIn(publish.youtube_id(url), ("rNuMDW--NIo", "GjzwYAUwfsg"))
        with self.assertRaises(SystemExit):
            publish.youtube_id("https://www.facebook.com/reel/1/")

    def test_a_facebook_draft_is_never_public(self):
        self.assertEqual(publish.fb_state(None, True), {"published": "false", "unpublished_content_type": "DRAFT"})
        self.assertEqual(publish.fb_state(123, False), {"published": "false", "scheduled_publish_time": "123"})
        self.assertEqual(publish.fb_state(None, False), {"published": "true"})
        with self.assertRaises(SystemExit):
            publish.fb_state(123, True)

    def test_a_long_draft_goes_up_with_its_cover_and_is_not_recorded(self):
        with tempfile.TemporaryDirectory() as d:
            film, cover, sent = Path(d) / "f.mp4", Path(d) / "c.jpg", []
            film.write_bytes(b"film"); cover.write_bytes(b"cover")
            m = {"title": "t", "video_path": film, "thumbnail_path": cover, "ai_label": False}
            with mock.patch.object(publish, "probe", return_value=(99.0, 1080, 1920)), mock.patch.object(publish, "secret", side_effect=lambda n: n), \
                 mock.patch.object(publish, "text_for", return_value="x"), mock.patch.object(publish, "record") as rec, \
                 mock.patch.object(publish, "graph", side_effect=lambda *a, **k: sent.append((a, k)) or {"id": "7"}):
                self.assertEqual(publish.fb_post("x", m, None, draft=True), "7")
        (method, url), k = sent[0]
        self.assertEqual((len(sent), method, url.rsplit("/", 1)[1]), (1, "POST", "videos"))
        self.assertEqual((k["data"]["published"], k["data"]["unpublished_content_type"], k["files"]["thumb"][1]), ("false", "DRAFT", b"cover"))
        rec.assert_not_called()

    def test_facebook_route(self):
        self.assertEqual(publish.fb_route(64.9, 1080, 1920), "reels")
        self.assertEqual(publish.fb_route(91.0, 1080, 1920), "videos")    # Reels API: 3-90 s
        self.assertEqual(publish.fb_route(60.0, 1920, 1080), "videos")    # landscape is not a Reel

    def test_schedule_needs_zone_and_lead_time(self):
        with self.assertRaises(SystemExit):
            publish.schedule_ts("2030-01-01T19:00")                      # no zone
        with self.assertRaises(SystemExit):
            publish.schedule_ts(time.strftime("%Y-%m-%dT%H:%M:%S+00:00", time.gmtime(time.time() + 60)))
        self.assertIsNone(publish.schedule_ts(None))
        self.assertGreater(publish.schedule_ts("2030-01-01T19:00+04:00"), time.time())

    def test_youtube_body_always_sends_privacy_and_placement(self):
        m = {"title": "t", "caption": "c", "hashtags": ["#a"], "made_for_kids": False, "ai_voice": True,
             "ai_label": False, "youtube_category": 27, "short": "x"}
        saved = publish.SHORTS
        with tempfile.TemporaryDirectory() as d:
            publish.SHORTS = Path(d)
            try:
                b = publish.yt_body(m, "unlisted", None)
                self.assertEqual(b["status"]["privacyStatus"], "unlisted")
                self.assertFalse(b["status"]["containsSyntheticMedia"])     # no AI label by default (DECISIONS #68)
                self.assertEqual(publish.ai_flag(m), {})
                labelled = dict(m, ai_label=True)
                self.assertTrue(publish.yt_body(labelled, "unlisted", None)["status"]["containsSyntheticMedia"])
                self.assertEqual(publish.ai_flag(labelled), {"is_ai_generated": "true"})
                self.assertFalse(b["paidProductPlacementDetails"]["hasPaidProductPlacement"])
                s = publish.yt_body(m, "public", 1893456000)
                self.assertEqual(s["status"]["privacyStatus"], "private")   # scheduled uploads stay private until publishAt
                self.assertIn("publishAt", s["status"])
            finally:
                publish.SHORTS = saved


if __name__ == "__main__":
    unittest.main()
