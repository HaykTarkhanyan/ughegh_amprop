"""TikTok and Instagram through Buffer (DECISIONS #111, #113), and Meta's own API for Instagram, kept in reserve. No network, no keys."""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
sys.path.insert(1, str(Path(__file__).resolve().parents[1] / "tools" / "non_essential"))
import buffer_api  # noqa: E402
import instagram_api  # noqa: E402


def answer(status, body=None, headers=None):
    return mock.Mock(status_code=status, text=str(body), headers=headers or {}, json=lambda: body)


class Buffer(unittest.TestCase):
    def test_nothing_goes_out_at_once(self):
        k = dict(service="tiktok", channel_id="c", text="t", asset="a", cover_ms=98880, ai=False)
        with self.assertRaises(SystemExit):
            buffer_api.post_input(**k, due=None, draft=False)
        d = buffer_api.post_input(**k, due=1799161200, draft=False)
        self.assertEqual((d["mode"], d["dueAt"], d["saveToDraft"]), ("customScheduled", "2027-01-05T15:00:00.000Z", False))   # 19:00 in Yerevan
        self.assertEqual(d["assets"][0]["video"], {"id": "a", "metadata": {"thumbnailOffset": 98880}})
        self.assertNotIn("metadata", d)
        self.assertTrue(buffer_api.post_input(**k, due=None, draft=True)["saveToDraft"])

    def test_instagram_is_a_reel_in_the_feed(self):
        k = dict(service="instagram", channel_id="c", text="t", asset="a", cover_ms=1, due=1799161200, draft=False)
        self.assertEqual(buffer_api.post_input(**k, ai=False)["metadata"], {"instagram": {"type": "reel", "shouldShareToFeed": True}})
        self.assertTrue(buffer_api.post_input(**k, ai=True)["metadata"]["instagram"]["isAiGenerated"])

    def test_instagram_links_stay_out_of_the_public_numbers(self):
        node = lambda s: {"node": {"status": "sent", "sentAt": "2027-01-01T10:00:00Z", "channelService": s, "externalLink": f"https://{s}.example/SECRET?x=1", "metricsUpdatedAt": None, "metrics": [{"type": "views", "value": 5}], "text": "t"}}
        with tempfile.TemporaryDirectory() as t, mock.patch.object(buffer_api, "channels", return_value=[{"organization": "o"}]), mock.patch.object(buffer_api, "__file__", str(Path(t) / "tools" / "buffer_api.py")), \
             mock.patch.object(buffer_api, "ask", return_value={"posts": {"edges": [node("instagram"), node("tiktok")]}}):
            text = buffer_api.stats().read_text(encoding="utf-8")
        self.assertNotIn("instagram.example", text)
        self.assertIn("https://tiktok.example/SECRET", text)

    def test_only_a_draft_is_released_and_it_gets_an_hour(self):
        with mock.patch.object(buffer_api, "ask", side_effect=[{"post": {"status": "draft"}}, {"editPost": {"post": {"id": "d"}}}]) as q:
            self.assertEqual(buffer_api.release("d", 1799161200), {"id": "d"})
        self.assertEqual(q.call_args.kwargs["i"], {"id": "d", "mode": "customScheduled", "schedulingType": "automatic", "dueAt": "2027-01-05T15:00:00.000Z", "saveToDraft": False})
        with mock.patch.object(buffer_api, "ask", return_value={"post": {"status": "sent"}}) as q, self.assertRaises(SystemExit):
            buffer_api.release("d", 1799161200)
        self.assertEqual(q.call_count, 1)

    def test_upload_in_parts(self):
        with tempfile.TemporaryDirectory() as t:
            f = Path(t) / "f.mp4"
            f.write_bytes(b"0123456789")
            sent = []
            with mock.patch.object(buffer_api, "PART", 4), mock.patch.object(buffer_api, "key", return_value="k"), \
                 mock.patch.object(buffer_api.requests, "post", return_value=answer(201, {}, {"Location": "/uploads/7"})), \
                 mock.patch.object(buffer_api.requests, "patch", side_effect=lambda url, data, headers, timeout: sent.append((url, headers["Upload-Offset"], data)) or (answer(200, {"id": "A", "status": "ready"}) if data == b"89" else answer(204))):
                self.assertEqual(buffer_api.upload(f, "o"), "A")
        self.assertEqual(sent, [("https://uploads.buffer.com/uploads/7", "0", b"0123"), ("https://uploads.buffer.com/uploads/7", "4", b"4567"), ("https://uploads.buffer.com/uploads/7", "8", b"89")])

    def test_exactly_one_account(self):
        with mock.patch.object(buffer_api, "channels", return_value=[{"service": "tiktok"}, {"service": "tiktok"}]), self.assertRaises(SystemExit):
            buffer_api.channel("tiktok")


class Instagram(unittest.TestCase):
    def test_prepare_does_not_publish(self):
        seen = []
        with mock.patch.object(instagram_api, "call", side_effect=lambda m, url, **f: seen.append((m, url, f)) or {"user_id": "9", "id": "C"}):
            self.assertEqual(instagram_api.prepare("https://x/f.mp4", "https://x/c.jpg", "text #a"), "C")
        self.assertEqual([(m, u.rsplit("/", 1)[-1]) for m, u, _ in seen], [("GET", "me"), ("POST", "media")])
        self.assertEqual((seen[1][2]["cover_url"], seen[1][2]["media_type"]), ("https://x/c.jpg", "REELS"))

    def test_too_many_hashtags(self):
        with self.assertRaises(SystemExit):
            instagram_api.prepare("u", "c", "#a #b #c #d #e #f")

    def test_a_broken_film_is_not_published(self):
        with mock.patch.object(instagram_api, "call", return_value={"status_code": "ERROR", "status": "x"}) as c, self.assertRaises(SystemExit):
            instagram_api.publish("C")
        self.assertEqual(c.call_count, 1)

    def test_the_key_is_never_in_an_address(self):
        with mock.patch.object(instagram_api, "token", return_value="SECRET"), mock.patch.object(instagram_api.requests, "request", return_value=answer(400, "no")) as r:
            with self.assertRaises(SystemExit) as e:
                instagram_api.who()
        self.assertNotIn("SECRET", str(e.exception) + r.call_args.args[1] + str(r.call_args.kwargs["params"]))


if __name__ == "__main__":
    unittest.main()
