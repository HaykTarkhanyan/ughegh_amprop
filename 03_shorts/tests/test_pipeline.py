"""Offline tests of the one-command pipeline: tools/make_short.py, tools/shorts.py, manim/house_check.py, the shared
layout, and the repairs of 2026-12-22 (DECISIONS #73, #74). No network, no paid calls, no renders.

Run (from 03_shorts/):  python -m unittest discover -s tests -v
"""
import json
import os
import re
import subprocess
import sys
import tempfile
import unittest
import wave
from datetime import datetime, timedelta, timezone
from pathlib import Path
from unittest import mock

SHORTS = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(SHORTS / "tools"), str(SHORTS / "manim")]
import episodes  # noqa: E402
import house_check  # noqa: E402
import layout  # noqa: E402
import make_short  # noqa: E402
import plan_timeline  # noqa: E402
import publish  # noqa: E402
import shorts  # noqa: E402

NOW = datetime(2026, 12, 22, 12, 0, tzinfo=timezone.utc)


def manim_publish():
    """manim/publish.py under its own name (tools/publish.py is imported as publish)."""
    import importlib.util
    spec = importlib.util.spec_from_file_location("manim_publish_mod", SHORTS / "manim" / "publish.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class Tree(unittest.TestCase):
    """A throwaway 03_shorts folder."""

    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)

    def put(self, rel: str, content="x") -> Path:
        p = self.root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(content if isinstance(content, str) else json.dumps(content, ensure_ascii=False), encoding="utf-8")
        return p


class DraftNames(unittest.TestCase):
    def test_a_suffix_does_not_restart_the_count(self):
        m = manim_publish()
        self.assertEqual(m.next_version("MamaWords", ["MamaWords_v2_voiced_draft.mp4"]), 3)
        self.assertEqual(m.next_version("MamaWords", ["TwoCubes_v7_draft.mp4", "MamaWords_v1_try.mp4"]), 1)

    def test_id_follows_the_existing_drafts(self):
        m = manim_publish()
        self.assertEqual(m.draft_id("decoy_popcorn", ["Decoy_v7_draft.mp4", "contact.mp4"]), "Decoy")
        self.assertEqual(m.draft_id("mama_words", []), "MamaWords")
        with self.assertRaises(SystemExit):
            m.draft_id("x", ["A_v1_draft.mp4", "B_v1_draft.mp4"])


class RecordMerges(Tree):
    def test_same_post_keeps_its_fields_and_another_post_starts_fresh(self):
        self.put("s/publish.json", "{}")
        self.put("s/published.json", {"notes": ["n"], "tiktok": {"public_at": "2026-12-14T19:00:00+04:00", "ai_label": False}})
        with mock.patch.object(publish, "SHORTS", self.root):
            publish.record_hand_upload("s", "tiktok", "https://t/1")
            got = json.loads((self.root / "s/published.json").read_text(encoding="utf-8"))
            self.assertEqual((got["tiktok"]["url"], got["tiktok"]["ai_label"], got["notes"]), ("https://t/1", False, ["n"]))
            publish.record_hand_upload("s", "tiktok", "https://t/2")
            got = json.loads((self.root / "s/published.json").read_text(encoding="utf-8"))
            self.assertEqual(got["tiktok"]["url"], "https://t/2")
            self.assertNotIn("public_at", got["tiktok"])


class EpisodeQueue(unittest.TestCase):
    def test_every_unpublished_script_is_in_the_queue_once(self):
        names = ["zero_knowledge", "zero_knowledge_short", "a", "b", "c", "d"]
        groups = episodes.queue_groups(names, ["c", "N2", "a", "d"], live={"d", "zero_knowledge"})
        self.assertEqual(groups, [("In release order", ["c", "a"]), ("Not in the release plan yet", ["b"])])


class PlannedForManim(Tree):
    def test_writes_the_build_folder_and_never_over_a_voiced_one(self):
        self.put("demo/beats.hy.json", [{"key": "hook", "text": "Ինչո՞ւ ենք մենք հորանջում։"}])
        self.put("demo/episode.json", '{"layout": "portrait_v2"}')
        run = lambda: plan_timeline.main()  # noqa: E731
        with mock.patch.object(plan_timeline, "SHORTS", self.root), mock.patch.object(sys, "argv", ["x", "demo", "--manim"]):
            run()
            tl = json.loads((self.root / "demo/build/timeline.json").read_text(encoding="utf-8"))
            with wave.open(str(self.root / "demo/build/narration.wav")) as w:
                self.assertAlmostEqual(w.getnframes() / w.getframerate(), tl["duration"], places=2)
            self.assertFalse((self.root / "render").exists())
            self.put("demo/build/timeline.json", {**tl, "narrator": "gemini-tts"})
            with self.assertRaises(SystemExit):
                run()


class HouseCheck(unittest.TestCase):
    SCENE = "class A(KitScene):\n    ALL_MANIM = True\n    HOUSE_LAYOUT = True\n"

    def test_pauses(self):
        beats = [{"key": "a", "pause_after": 1.5}, {"key": "b", "pause_after": 2.5}, {"key": "c"}]
        self.assertEqual([x.split(":")[0] for x in house_check.check_script(beats)], ["b"])

    def test_scene(self):
        ok = {"cues": [{}] * 12, "late": [["x", 0.1]]}
        self.assertEqual(house_check.check_scene(self.SCENE, ok), [])
        self.assertEqual(house_check.check_scene(self.SCENE + "    # src_line( is the old one\n", ok), [])
        bad = house_check.check_scene("class A(KitScene):\n    x = src_line('a')\n", {"cues": [{}] * 40, "late": [["w", 0.3]]})
        self.assertEqual(len(bad), 5)

    def test_picture(self):
        """A box under the buttons, one in the gap above the captions, and a clean beat; found in the right beats."""
        from PIL import Image, ImageDraw
        with tempfile.TemporaryDirectory() as d:
            for i in range(12):  # 2 frames a second, beats of 2 s
                im = Image.new("RGB", (270, 480), tuple(int(house_check.backgrounds.preset("flat").base[k:k + 2], 16) for k in (1, 3, 5)))
                dr = ImageDraw.Draw(im)
                dr.rectangle([100, 100, 170, 200], fill="black")
                if i < 4:
                    dr.rectangle([245, 250, 262, 280], fill="black")
                if 4 <= i < 8:
                    dr.rectangle([60, 296, 90, 330], fill="black")
                im.save(f"{d}/f{i:02d}.png")
            video = Path(d) / "v.mp4"
            subprocess.run(["ffmpeg", "-v", "error", "-framerate", "2", "-i", f"{d}/f%02d.png", "-pix_fmt", "yuv420p", str(video)], check=True)
            tl = {"beats": [{"key": k, "start": s, "words": [{"end": s + 1.4}]} for k, s in (("one", 0), ("two", 2), ("three", 4))]}
            found = house_check.check_video(video, tl, {"background": "flat", "cap_top": layout.CAP_TOP}, False)
        self.assertEqual([(x.split(":")[0], "buttons" in x) for x in found], [("one", True), ("two", False)])


class SharedLayout(unittest.TestCase):
    def test_margins_are_equal_and_clear_the_buttons(self):
        self.assertEqual(layout.CX - layout.PIC_X0, layout.PIC_X1 - layout.CX)
        self.assertLessEqual(layout.PIC_X1, layout.BUTTONS_X0)

    def test_old_scenes_keep_the_old_caption_height(self):
        overlay = (SHORTS / "manim" / "overlay.py").read_text(encoding="utf-8")
        self.assertIn(f"CAP_LEFT, CAP_W, CAP_TOP = 160, 760, {layout.OLD_CAP_TOP}", overlay)
        paper = (SHORTS / "manim" / "paper.py").read_text(encoding="utf-8")
        self.assertRegex(paper, r"HOUSE_LAYOUT: bool = False")

    def test_scaffold_takes_it(self):
        src = (SHORTS / "manim" / "new_scene.py").read_text(encoding="utf-8")
        self.assertIn("    HOUSE_LAYOUT = True", src)
        self.assertNotIn("src_line(", src)


class Turns(Tree):
    def setUp(self):
        super().setUp()
        for a, v in (("SHORTS", self.root), ("OUT", self.root / "render" / "out")):
            p = mock.patch.object(shorts, a, v)
            p.start()
            self.addCleanup(p.stop)
        self.put("s/beats.hy.json", "[]")
        self.sha = make_short.sha256(self.root / "s/beats.hy.json")[:12]

    def turn(self, approved=None):
        r = shorts.state("s", approved, "", NOW)
        return r["turn"], r["todo"]

    def test_from_script_to_live(self):
        self.assertEqual(self.turn(), ("later", "no draft yet"))
        self.put("render/out/drafts/s/S_v1_draft.mp4")
        self.assertEqual(self.turn()[0], "later")  # a Remotion draft: no Manim scene
        self.put("manim/scenes/s.py")
        self.assertEqual(self.turn(), ("aik", "watch S_v1_draft.mp4"))
        page = self.put("render/out/drafts/s/r.comments.json", {"comments": [{"createdAt": "2026-12-11T10:00:00Z", "doneAt": ""}]})
        self.assertEqual(self.turn(self.sha), ("claude", "work in 1 comment(s)"))
        page.write_text(json.dumps({"comments": [{"createdAt": "2026-12-11T10:00:00Z", "doneAt": "2026-12-12"}]}), encoding="utf-8")
        self.assertEqual(self.turn(self.sha), ("claude", "render the final"))
        self.assertEqual(self.turn("older"), ("aik", "watch S_v1_draft.mp4"))
        self.put("render/out/final/S_final.mp4")
        self.assertEqual(self.turn(), ("aik", "approve the final"))
        self.assertEqual(self.turn(self.sha), ("claude", "make its cover (tools/make_covers.py), then schedule"))  # DECISIONS #85
        self.put("covers/s.jpg")
        self.assertEqual(self.turn(self.sha), ("claude", "schedule the final"))
        self.put("s/episode.json", {"dropped": "2026-12-22"})
        self.assertEqual(self.turn(self.sha)[0], "dropped")
        self.put("s/episode.json", {})
        post = {p: {"url": "u", "public_at": "2026-12-14T19:00:00+04:00 (public page createTime)"} for p in shorts.PLATFORMS}
        self.put("s/published.json", post)
        self.assertEqual(self.turn()[0], "live")
        self.put("s/published.json", {**post, "youtube": {"publish_at": (NOW + timedelta(days=2)).isoformat()}})
        self.assertEqual(self.turn()[0], "scheduled")
        del post["tiktok"]
        self.put("s/published.json", post)
        self.assertEqual(self.turn(), ("claude", "post on tiktok too"))
        del post["facebook"]  # Claude never posts on Meta's pages (DECISIONS #86)
        self.put("s/published.json", post)
        self.assertEqual(self.turn(), ("claude", "post on tiktok too"))
        post["tiktok"] = post["youtube"]
        self.put("s/published.json", post)
        self.assertEqual(self.turn(), ("aik", "by hand: facebook (or give the link)"))


class NoRenders(Tree):
    def test_a_clone_without_the_drafts_says_so(self):
        out = self.root / "render" / "out"
        with mock.patch.object(shorts, "SHORTS", self.root), mock.patch.object(shorts, "OUT", out):
            self.assertIn("render/out is not on this machine", shorts.show([], False))
            out.mkdir(parents=True)
            self.assertNotIn("WARNING", shorts.show([], False))


class LineEnds(Tree):
    """Git checks the scripts out with CRLF on the laptop and with LF on Linux: an approval holds on both."""

    def test_an_approval_survives_the_other_line_ends(self):
        text = '[\n {"key": "hook", "text": "Բարև։"}\n]\n'
        for here, there in (("\n", "\r\n"), ("\r\n", "\n")):
            f = self.root / "s" / "beats.hy.json"
            f.parent.mkdir(exist_ok=True)
            f.write_bytes(text.replace("\n", there).encode())
            old = {"script_sha": episodes.sha(f)[:12], "approved_sha": episodes.sha(f)[:12]}
            f.write_bytes(text.replace("\n", here).encode())
            e = episodes.episode(f.parent, old)
            self.assertEqual((e["status"], e["script_sha"]), ("approved", old["script_sha"]))
            with mock.patch.object(shorts, "SHORTS", self.root), mock.patch.object(shorts, "OUT", self.root / "render/out"):
                self.put("render/out/final/S_final.mp4")
                self.assertEqual(shorts.state("s", old["approved_sha"], "", NOW)["turn"], "claude")
            f.write_bytes(text.replace("Բարև", "Ողջույն").encode())
            self.assertEqual(episodes.episode(f.parent, old)["status"], "changed since approval")


class MakeShort(Tree):
    def test_a_failing_step_stops_the_run_with_its_output(self):
        with mock.patch.object(make_short, "REPO", self.root):
            r = make_short.Runner("s", mock.Mock(), dry=False)
        with self.assertRaises(make_short.Stop) as e:
            r.run("bad", [sys.executable, "-c", "print('why it broke'); raise SystemExit(3)"])
        self.assertIn("exit code 3", str(e.exception))
        self.assertIn("why it broke", str(e.exception))

    def test_no_paid_call_without_voice(self):
        self.put("s/beats.hy.json", [{"key": "hook", "text": "Բարև։"}])
        r = mock.Mock(dry=False)
        a = mock.Mock(short="s", silent=False, voice=False, quick=False)
        with mock.patch.object(make_short, "SHORTS", self.root), self.assertRaises(make_short.Stop) as e:
            make_short.make(a, r)
        self.assertIn("--voice", str(e.exception))
        self.assertEqual([c.args[0] for c in r.run.call_args_list], ["1 script"])

    def test_a_render_older_than_its_scene_is_not_current(self):
        video, scene = self.put("v.mp4"), self.put("scene.py")
        self.put("s/build/timeline.json")
        with mock.patch.object(make_short, "MANIM", self.root):
            os.utime(scene, (1, 1))
            os.utime(self.root / "s/build/timeline.json", (1, 1))
            self.assertTrue(make_short.render_current(video, self.root / "s", scene))
            os.utime(video, (0, 0))
            self.assertFalse(make_short.render_current(video, self.root / "s", scene))

    def test_scene_must_be_all_manim(self):
        ok = self.put("a.py", "class A(KitScene):\n    ALL_MANIM = True  # x\n")
        self.assertEqual(make_short.scene_class(ok), "A")
        with self.assertRaises(make_short.Stop):
            make_short.scene_class(self.put("b.py", "class B(KitScene):\n    pass\n"))

    def test_the_shared_modules_exist(self):
        for m in make_short.SHARED:
            self.assertTrue((SHORTS / "manim" / f"{m}.py").exists(), m)
        self.assertTrue(re.search(r"--silent", make_short.__doc__))


if __name__ == "__main__":
    unittest.main()
