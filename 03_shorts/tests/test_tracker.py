"""Offline tests for tools/tracker.py: stages from files, plan validation, save conflicts, typed-in views and the
request guards. No network beyond 127.0.0.1, no accounts. Run from 03_shorts/: python -m pytest -q tests"""
import http.client
import json
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import tracker  # noqa: E402

BEATS = [{"key": "hook", "text": "Ա"}, {"key": "end", "text": "Բ"}]


def put(path: Path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False) if not isinstance(data, str) else data, encoding="utf-8")


class TrackerTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.saved = tracker.SHORTS
        tracker.SHORTS = self.root
        clips = {b["key"]: {"text": b["text"]} for b in BEATS}
        for name in "abcdef":
            put(self.root / name / "beats.hy.json", BEATS)
        put(self.root / "b" / "audio" / "manifest.json", {"beats": clips})
        put(self.root / "c" / "audio" / "manifest.json", {"beats": {**clips, "end": {"text": "old"}}})
        put(self.root / "render" / "out" / "drafts" / "d" / "D_draft.mp4", "x")
        put(self.root / "e" / "publish.json", {"video": "render/out/final/E.mp4"})
        put(self.root / "render" / "out" / "final" / "E.mp4", "x")
        put(self.root / "f" / "published.json", {"youtube": {"url": "https://youtu.be/abc", "id": "abc", "at": "2026-12-05T14:46"},
                                                 "facebook_text_post": {"url": "https://x.org"}})
        self.plan = {"ideas": [{"id": "C3", "title": "Monty Hall", "folder": "monty_hall"}], "videos": {}, "release": ["a", "C3"]}
        put(self.root / "plan_board.json", self.plan)

    def tearDown(self):
        tracker.SHORTS = self.saved
        self.tmp.cleanup()

    def test_stage_from_files(self):
        rows = {e["key"]: e for e in tracker.scan()}
        self.assertEqual({k: e["stage"] for k, e in rows.items()},
                         {"a": "script", "b": "voiced", "c": "voiced", "d": "draft", "e": "final", "f": "live"})
        self.assertFalse(rows["b"]["voice_outdated"])
        self.assertTrue(rows["c"]["voice_outdated"])              # a clip no longer matches the script
        self.assertEqual(rows["d"]["draft"], "render/out/drafts/d/D_draft.mp4")
        self.assertEqual(set(rows["f"]["published"]), {"youtube"})   # the text post is not a platform

    def test_plan_validation(self):
        folders = set("abcdef")
        tracker.validate_plan(self.plan, folders)
        bad = [
            {**self.plan, "extra": 1},
            {**self.plan, "ideas": self.plan["ideas"] * 2},                                   # id twice
            {**self.plan, "ideas": [{"id": "c3", "title": "x"}]},                              # bad id
            {**self.plan, "ideas": [{"id": "N1", "title": " "}], "release": []},              # no title
            {**self.plan, "videos": {"zzz": {}}},                                               # no such folder
            {**self.plan, "videos": {"a": {"priority": 5}}},
            {**self.plan, "videos": {"a": {"target_week": "2026-50"}}},
            {**self.plan, "videos": {"a": {"colour": "red"}}},
            {**self.plan, "release": ["a", "a"]},
            {**self.plan, "release": ["nope"]},
        ]
        for plan in bad:
            with self.assertRaises(tracker.PlanError, msg=json.dumps(plan)[:120]):
                tracker.validate_plan(plan, folders)

    def test_save_refuses_a_stale_base(self):
        base = tracker.file_hash(tracker.plan_path())
        new = {**self.plan, "videos": {"a": {"priority": 1, "target_week": "2026-W50", "next_step": "render"}}}
        tracker.save_plan({"base": base, "plan": new})
        self.assertEqual(json.loads(tracker.plan_path().read_text(encoding="utf-8"))["videos"]["a"]["priority"], 1)
        with self.assertRaises(tracker.Conflict):                 # the old base no longer matches the file
            tracker.save_plan({"base": base, "plan": self.plan})

    def test_typed_in_views(self):
        tracker.add_views({"key": "f", "platform": "youtube", "views": 12})
        self.assertEqual(tracker.state()["views"]["f"]["youtube"]["views"], 12)
        for body in ({"key": "f", "platform": "tiktok", "views": 3},      # not published there
                     {"key": "a", "platform": "youtube", "views": 3},     # not live
                     {"key": "f", "platform": "youtube", "views": -1},
                     {"key": "f", "platform": "youtube", "views": True}):
            with self.assertRaises(tracker.PlanError):
                tracker.add_views(body)

    def test_request_guards(self):
        srv = ThreadingHTTPServer(("127.0.0.1", 0), tracker.Handler)
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        port = srv.server_address[1]
        try:
            def call(method, path, headers, body=None):
                c = http.client.HTTPConnection("127.0.0.1", port, timeout=10)
                c.request(method, path, body=body, headers=headers)
                r = c.getresponse()
                return r.status, json.loads(r.read() or b"{}")
            host = {"Host": f"127.0.0.1:{port}"}
            self.assertEqual(call("GET", "/api/state", host)[0], 200)
            self.assertEqual(call("GET", "/api/state", {"Host": "evil.example"})[0], 403)        # DNS rebinding
            body = json.dumps({"key": "f", "platform": "youtube", "views": 5})
            self.assertEqual(call("POST", "/api/views", {**host, "Content-Type": "application/json"}, body)[0], 403)
            status, out = call("POST", "/api/views", {**host, "X-Tracker": "1", "Content-Type": "application/json"}, body)
            self.assertEqual((status, out["views"]["f"]["youtube"]["views"]), (200, 5))
            status, out = call("POST", "/api/plan", {**host, "X-Tracker": "1"}, json.dumps({"base": "old", "plan": self.plan}))
            self.assertEqual(status, 409)
        finally:
            srv.shutdown()
            srv.server_close()


if __name__ == "__main__":
    unittest.main()
