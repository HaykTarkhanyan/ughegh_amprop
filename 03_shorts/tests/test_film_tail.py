"""The film's length after the last word (tools/film_tail.py) must be what the render code says: on 1 January 2027 the cloud script still
added the old card and asked for frames that did not exist. Run from 03_shorts/: python -m unittest discover -s tests"""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import film_tail  # noqa: E402


class FilmTailTest(unittest.TestCase):
    def test_real_films(self):
        self.assertAlmostEqual(film_tail.tail("hangover"), 4.4)       # out with the old card
        self.assertAlmostEqual(film_tail.tail("batman_metro"), 1.95)  # card: "over"
        self.assertAlmostEqual(film_tail.tail("in_rainbows"), 3.45)   # the same with hold: 1.5, the list of songs
        self.assertAlmostEqual(film_tail.tail("decoy_popcorn"), 4.4)  # a Manim film has no StudioDef

    def test_moved_timing_is_an_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            (Path(tmp) / "series").mkdir()
            (Path(tmp) / "three").mkdir()
            (Path(tmp) / "series/kit.tsx").write_text("export const SOMETHING = 1;", encoding="utf-8")
            with mock.patch.object(film_tail, "SRC", Path(tmp)), self.assertRaises(RuntimeError):
                film_tail.tail("any")


if __name__ == "__main__":
    unittest.main()
