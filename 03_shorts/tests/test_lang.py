"""The language of a film (DECISIONS #100): which script a folder has, English numbers and caption pages, the starter of an English version, its check, and the lock of the channels."""
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

SHORTS = Path(__file__).resolve().parents[1]
sys.path[:0] = [str(SHORTS / "tools"), str(SHORTS / "render" / "cloud")]
import build_timeline as bt  # noqa: E402
import lang  # noqa: E402
import nbox  # noqa: E402
import new_english  # noqa: E402
import publish  # noqa: E402
from validate_episode import check_script  # noqa: E402

SCENE = '''import RAW from "../data/demo.json";
// «սա մեկնաբանություն է», not a text of the picture
const T = (S) => ({ a: S.at("hook", "Բարև"), b: S.at("hook", "էլի", 1) });
const A = <><Tag x={1}>{n} փորձ</Tag><Tag bg="#FFF">դեռ հեղուկ</Tag><Tag>{t > 2 ? "առաջ" : `մոտ ${k} մետր`}</Tag></>;
export const DEMO: StudioDef = { id: "Demo3D", short: "demo" };
'''


class Folder(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.addCleanup(self.tmp.cleanup)
        self.addCleanup(bt.use_language, "hy")

    def film(self, name, code, text="x"):
        d = self.root / name
        d.mkdir(exist_ok=True)
        (d / f"beats.{code}.json").write_text(json.dumps([{"key": "hook", "text": text}], ensure_ascii=False), encoding="utf-8")
        return d

    def test_the_script_names_the_language(self):
        hy, en = self.film("a", "hy"), self.film("b", "en")
        self.assertEqual((lang.lang_of(hy), lang.lang_of(en)), ("hy", "en"))
        self.assertEqual(lang.beats_path(en).name, "beats.en.json")
        self.assertEqual([p.name for p in lang.folders(root=self.root)], ["a", "b"])
        self.assertEqual([p.name for p in lang.folders("en", self.root)], ["b"])

    def test_two_scripts_or_none_stop(self):
        d = self.film("a", "hy")
        self.film("a", "en")
        with self.assertRaises(SystemExit):
            lang.lang_of(d)
        (self.root / "webinar").mkdir()
        with self.assertRaises(SystemExit):
            lang.lang_of(self.root / "webinar")
        self.assertEqual(lang.channel_of(self.root / "webinar"), "hy")

    def test_armenian_letters_in_an_english_script(self):
        self.assertEqual(check_script(self.film("a", "en", "It is cold."))[1], [])
        self.assertTrue(check_script(self.film("b", "en", "It is ցուրտ."))[1])

    def test_english_numbers(self):
        said = lang.LANGUAGES["en"].spoken
        self.assertEqual(said("In 1742, 58° and 40%"), "In seventeen forty-two, fifty-eight degrees and forty percent")
        self.assertEqual(said("1,000,000 on the 5th, the 1980s, 3.5"), "one million on the fifth, the nineteen eighties, three point five")

    def test_english_pages(self):
        bt.use_profile("portrait_v2")
        bt.use_language("en")
        pages, _ = bt.pages(bt.word_times("It freezes solid. And the heat comes from the salt, all of it.", 0, 6))
        text = [p["text"] for p in pages]
        self.assertEqual(text[0], "It freezes solid.")
        self.assertFalse([t for t in text if t.split()[-1] in ("the", "from", "of", "and")], text)

    def test_what_a_scene_needs_in_english(self):
        self.assertEqual(new_english.cue_words(SCENE), ["hook|Բարև", "hook|էլի|1"])
        self.assertEqual(sorted(new_english.texts(SCENE)), sorted(["# փորձ", "դեռ հեղուկ", "առաջ", "մոտ # մետր"]))

    def test_the_entry_of_an_english_version(self):
        text = nbox.one_entry("hand_warmer_en")
        self.assertIn("studioComposition(inEnglish(HAND_WARMER, RAW, PICTURE))", text)
        self.assertIn('from "./data/hand_warmer_en.picture.json"', text)
        self.assertNotIn("inEnglish", nbox.one_entry("hand_warmer"))

    def test_a_film_goes_to_its_own_channel_only(self):
        class YT:  # a login that belongs to the channel UC1
            def channels(self): return self
            def list(self, **_): return self
            def execute(self): return {"items": [{"id": "UC1", "snippet": {"title": "One"}}]}
        f = self.root / "channels.json"
        f.write_text(json.dumps({"hy": {"name": "One", "youtube": "UC1"}, "en": {"name": "Two", "youtube": "UC2"}}), encoding="utf-8")
        with mock.patch.object(publish, "CHANNELS", f):
            self.assertEqual(publish.right_channel(YT(), "hy"), "One")
            with self.assertRaises(SystemExit):
                publish.right_channel(YT(), "en")
            f.write_text(json.dumps({"hy": {"name": "One", "youtube": "UC1"}, "en": {"name": None, "youtube": None}}), encoding="utf-8")
            with self.assertRaises(SystemExit):
                publish.right_channel(YT(), "en")
        self.assertNotEqual(publish.yt_token("hy"), publish.yt_token("en"))

    def test_the_fixed_lines_of_a_description(self):
        m = {"short": "none", "caption": "C", "hashtags": [], "notes": ["n"], "links": [["A", "https://a"]], "lang": "en"}
        text = publish.text_for(m, "youtube")
        self.assertIn("Sources and more:\nA: https://a", text)
        self.assertIsNone(lang.ARMENIAN.search(text))


if __name__ == "__main__":
    unittest.main()
