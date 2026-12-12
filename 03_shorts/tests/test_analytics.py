"""Offline tests for tools/analytics_report.py: when a post counts as public. Run from 03_shorts/:
python -m unittest discover -s tests"""
import json
import sys
import unittest
from datetime import datetime, timezone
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


if __name__ == "__main__":
    unittest.main()
