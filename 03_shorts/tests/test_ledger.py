"""The ledgers: which film a clip belongs to, which take it is and why (tools/ledger.py)."""
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import ledger  # noqa: E402


class Ledger(unittest.TestCase):
    def setUp(self):
        t = tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.f = Path(t.name) / "l.csv"

    def test_film_of(self):
        self.assertEqual(ledger.film_of(ledger.SHORTS / "hangover" / "audio" / "hook.wav"), "hangover")
        self.assertEqual(ledger.film_of(self.f), "(test)")

    def test_take_and_why(self):
        rows = []
        for text, want in (("one", (1, "first")), ("one", (2, "same text again")), ("two", (3, "new text"))):
            self.assertEqual(ledger.take(rows, "x", "hook", text), want)
            rows.append({"film": "x", "beat": "hook", "text_id": ledger.text_id(text), "chars": "3"})
        self.assertEqual(ledger.take(rows, "x", "closing", "one"), (1, "first"))
        self.assertEqual(ledger.take([{"film": "x", "beat": "hook", "text_id": "", "chars": "3"}], "x", "hook", "three"), (2, "new text"))  # an old row: only the length

    def test_add_refuses_an_unknown_column(self):
        ledger.add(self.f, ["a", "b"], {"a": 1})
        self.assertEqual(ledger.read(self.f), [{"a": "1", "b": ""}])
        with self.assertRaises(ValueError):
            ledger.add(self.f, ["a", "b"], {"c": 1})

    def test_a_machine_from_start_to_end(self):
        with mock.patch.object(ledger, "RENDER", self.f):
            ledger.render_start("nbox-1", "c2d-highcpu-16")
            for film in ("x", "y", "x"):
                ledger.render_film("nbox-1", film)
            ledger.render_end("nbox-1", 30)
            r = ledger.read(self.f)[0]
        self.assertEqual((r["films"], r["minutes"], r["usd_est"]), ("x y", "30.0", "0.330"))

    def test_the_real_ledgers_have_the_columns(self):
        for path, fields in ((ledger.TTS, ledger.TTS_FIELDS), (ledger.GEMINI, ledger.GEMINI_FIELDS), (ledger.RENDER, ledger.RENDER_FIELDS)):
            self.assertEqual(list(ledger.read(path)[0]), fields, path.name)


if __name__ == "__main__":
    unittest.main()
