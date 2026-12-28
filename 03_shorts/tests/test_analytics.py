"""Offline tests for tools/analytics_report.py: when a post counts as public, and what the page says about it. Run from 03_shorts/:
python -m unittest discover -s tests"""
import json
import sys
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import analytics_report as A  # noqa: E402

NOW = datetime(2026, 12, 14, 12, 0, tzinfo=timezone.utc)


class PublicTime(unittest.TestCase):
    def test_scheduled_post_waits_for_its_release_time(self):
        info = {"at": "2026-12-12T15:37:04+01:00", "publish_at": "2026-12-14T15:00:00Z"}
        self.assertFalse(A.is_public(info, NOW))
        self.assertTrue(A.is_public(info, NOW.replace(hour=15)))
        self.assertEqual(A.posted_time(info), "2026-12-14T15:00:00Z")      # the release, not the upload

    def test_unscheduled_and_private_first_posts(self):
        self.assertTrue(A.is_public({"at": "2026-12-12T15:37:04+01:00", "publish_at": None}, NOW))
        info = {"at": "2026-12-12T14:10+01:00", "publish_at": None, "public_at": "2026-12-12T14:12+01:00 (Studio)"}
        self.assertEqual(A.posted_time(info), "2026-12-12T14:12+01:00")

    def test_every_recorded_time_parses(self):
        for f in ROOT.glob("*/published.json"):
            for platform, info in json.loads(f.read_text(encoding="utf-8")).items():
                if isinstance(info, dict) and A.posted_time(info):
                    with self.subTest(f=f.parent.name, platform=platform):
                        A.parse_time(A.posted_time(info))


def H(*pairs):
    """[(hours after NOW, views), ...] as (time, views)."""
    return [(NOW + timedelta(hours=h), v) for h, v in pairs]


class WhatIsRead(unittest.TestCase):
    def test_meta_is_left_out_unless_asked_for(self):
        self.assertEqual(set(A.skips({}, False)), {"facebook", "instagram"})
        self.assertEqual(A.skips({}, True), {})
        self.assertEqual(set(A.skips({"tiktok": "down"}, False)), {"facebook", "instagram", "tiktok"})

    def test_only_the_newest_tiktoks(self):
        v = {f"s{i}": {"tiktok": {"at": f"2026-12-{10 + i}T12:00:00+04:00"}} for i in range(9)} | {"none": {"youtube": {}}}
        v["s0"]["tiktok"]["public_at"] = "2026-12-30T12:00:00+04:00 (scheduled)"
        self.assertEqual(A.newest_tiktoks(v), {"s0", "s8", "s7", "s6", "s5", "s4"})


class LastKnownCounts(unittest.TestCase):
    def snaps(self, url_then="u"):
        return [{"at": "2026-12-12T10:00:00+00:00", "videos": {"a": {"tiktok": {"url": url_then, "views": 50, "likes": 2}}}},
                {"at": "2026-12-20T10:00:00+00:00", "videos": {"a": {"tiktok": {"url": "u", "unavailable": "check page"},
                                                                    "youtube": {"url": "y", "views": 9}}}}]

    def test_an_unread_post_keeps_its_last_counts_with_their_date(self):
        s = self.snaps()
        e = A.fill_stale(s)["videos"]["a"]
        self.assertEqual((e["tiktok"]["views"], e["tiktok"]["likes"], e["tiktok"]["stale_at"]), (50, 2, s[0]["at"]))
        self.assertNotIn("stale_at", e["youtube"])
        self.assertNotIn("views", s[-1]["videos"]["a"]["tiktok"])  # the snapshot itself is not touched

    def test_counts_of_a_deleted_post_are_not_used(self):
        self.assertNotIn("views", A.fill_stale(self.snaps("another link"))["videos"]["a"]["tiktok"])


class ViewsAtAnAge(unittest.TestCase):
    def test_between_two_close_snapshots(self):
        self.assertEqual(A.views_at(H((20, 100), (28, 200)), NOW, 24, 6), 150)

    def test_one_close_snapshot(self):
        self.assertEqual(A.views_at(H((2, 5), (27, 300), (200, 900)), NOW, 24, 6), 300)

    def test_no_guess_across_a_gap(self):
        self.assertIsNone(A.views_at(H((2, 5), (126, 900)), NOW, 24, 6))


class GrowthStatus(unittest.TestCase):
    def status(self, *pairs, stale=None):
        return A.growth_status(H(*pairs), NOW, stale)["status"]

    def test_words(self):
        self.assertEqual(self.status((5, 100)), "new")
        self.assertEqual(self.status((126, 100)), "first")                 # five days old: not "too new"
        self.assertEqual(self.status((10, 100), (20, 210)), "growing")
        self.assertEqual(self.status((10, 100), (170, 101)), "plateaued")
        self.assertEqual(self.status((1, 28), stale="2026-12-12T10:00:00+00:00"), "stale")

    def test_flat_since_needs_an_earlier_count(self):
        self.assertIsNone(A.growth_status(H((10, 100), (184, 117)), NOW, None)["flat_since"])
        self.assertEqual(A.growth_status(H((10, 100), (50, 117), (184, 117)), NOW, None)["flat_since"], NOW + timedelta(hours=50))


class Slots(unittest.TestCase):
    def test_yerevan_time_within_half_an_hour(self):
        at = lambda h, m=0: datetime(2026, 12, 14, h, m, tzinfo=timezone.utc)  # noqa: E731
        self.assertEqual(A.slot_of(at(15)), "19:00")
        self.assertEqual(A.slot_of(at(9, 20)), "13:00")
        self.assertIsNone(A.slot_of(at(12, 40)))


class TikTokDown(unittest.TestCase):
    def test_a_check_page_is_not_an_exit(self):
        from unittest import mock
        page = mock.Mock(status_code=200, text="<html>verify you are human</html>")
        with mock.patch("requests.get", return_value=page), self.assertRaises(A.SourceDown):
            A.tiktok_stats("https://www.tiktok.com/@x/video/1")


class AnsweredThreads(unittest.TestCase):
    """c(id, minute, ours, reply_to, text): one comment on the same post."""

    @staticmethod
    def c(cid, minute, ours=False, reply_to=None, text="x", video="v", **kw):
        return dict(id=cid, at=f"2026-12-12T10:{minute:02d}:00Z", ours=ours, reply_to=reply_to, text=text, platform="instagram", video=video, **kw)

    def answered(self, *cs):
        return {th["top"]["id"]: th["answered"] for th in A.comment_threads(list(cs))}

    def test_the_last_word_decides(self):
        c = self.c
        self.assertEqual(self.answered(c("a", 1)), {"a": False})
        self.assertEqual(self.answered(c("a", 1), c("b", 2, True, "a")), {"a": True})
        self.assertEqual(self.answered(c("a", 1), c("b", 2, True, "a"), c("d", 3, False, "a")), {"a": False})   # wrote again
        self.assertEqual(self.answered(c("a", 1), c("b", 2, True, "a"), c("d", 3, False, "a", gone_since="x")), {"a": True})

    def test_a_courtesy_after_our_answer_closes_the_thread(self):
        c = self.c
        for text in ("@Ուղեղամպրոպ խնդրեմ😊", "👍👍", "Մերսի շատ ։)"):
            self.assertEqual(self.answered(c("a", 1), c("b", 2, True, "a"), c("d", 3, False, "a", text)), {"a": True}, text)
        self.assertEqual(self.answered(c("a", 1), c("b", 2, True, "a"), c("d", 3, False, "a", "խնդրեմ, իսկ ինչո՞ւ է այդպես")), {"a": False})
        self.assertEqual(self.answered(c("a", 1, text="👍")), {"a": False})   # a first comment is always shown

    def test_an_answer_written_as_its_own_comment(self):
        c = self.c
        self.assertEqual(self.answered(c("a", 1), c("b", 5, True, text="@viewer thanks")), {"a": True, "b": True})
        self.assertEqual(self.answered(c("a", 9), c("b", 5, True, text="@viewer thanks")), {"a": False, "b": True})   # written before it
        self.assertEqual(self.answered(c("a", 1, video="w"), c("b", 5, True, text="@viewer thanks")), {"a": False, "b": True})
        self.assertEqual(self.answered(c("a", 1), c("a2", 2), c("b", 5, True, text="@viewer thanks")), {"a": False, "a2": True, "b": True})


class ClaudesNote(unittest.TestCase):
    def test_newest_note_and_a_warning_when_it_is_old(self):
        import tempfile
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            files = []
            for n, at in (("2026-12-20-0054", "2026-12-19T20:54:00+00:00"), ("2026-12-22-0150", "2026-12-21T21:48:00+00:00")):
                files.append(root / f"{n}.json")
                files[-1].write_text(json.dumps({"at": at}), encoding="utf-8")
            self.assertIsNone(A.note_html(files, root))
            (root / "2026-12-20-0054.md").write_text("Old **news** <b>\n\n- one\n  more\n- two\n", encoding="utf-8")
            old = A.note_html(files, root)
            self.assertIn("Written for the numbers of", old)
            self.assertIn("<p>Old <b>news</b> &lt;b&gt;</p><ul><li>one more</li><li>two</li></ul>", old)
            (root / "2026-12-22-0150.md").write_text("New.", encoding="utf-8")
            self.assertEqual(A.note_html(files, root), "<p>New.</p>")


if __name__ == "__main__":
    unittest.main()
