"""Offline tests for the Manim helpers that run without manim: the background presets (manim/backgrounds.py), the
Remotion registration (manim/register.py) and the scene scaffold (manim/new_scene.py). No rendering, no network.
Run from 03_shorts/: python -m unittest discover -s tests (about 2 s for this file)."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

import numpy as np

MANIM = Path(__file__).resolve().parents[1] / "manim"
sys.path.insert(0, str(MANIM))
import backgrounds  # noqa: E402

PALETTE = {"INK", "DIM", "FAINT", "PANEL", "TEAL", "PINK", "MINT", "YELLOW", "HEAD", "SKIN"}


class BackgroundsTest(unittest.TestCase):
    W, H = 216, 384  # a fifth of 1080 x 1920: every preset in well under a second

    def test_every_preset_renders_rgba(self):
        for name in backgrounds.PRESETS:
            arr = backgrounds.render(name, self.W, self.H)
            self.assertEqual(arr.shape, (self.H, self.W, 4), name)
            self.assertEqual(arr.dtype, np.uint8, name)
            self.assertTrue((arr[..., 3] == 255).all(), name)

    def test_deterministic(self):
        a = backgrounds.render("wash", self.W, self.H)
        b = backgrounds.render("wash", self.W, self.H)
        self.assertTrue((a == b).all())

    def test_flat_is_the_plain_cream(self):
        arr = backgrounds.render("flat", self.W, self.H)
        self.assertTrue((arr[..., :3] == np.array([0xFF, 0xF7, 0xEE])).all())

    def test_texture_keeps_the_base_colour_on_average(self):
        # BG-filled masks in old scenes must stay close to invisible on a texture-only preset
        for name in ("paper", "kraft", "cool", "mint"):
            p = backgrounds.preset(name)
            arr = backgrounds.render(name, self.W, self.H).astype(float)
            base = np.array([int(p.base[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)
            if p.fibres:
                continue  # fibres darken and lighten a little on purpose; checked by eye
            self.assertLess(np.abs(arr[..., :3].mean(axis=(0, 1)) - base).max(), 1.5, name)

    def test_palette_changes_name_paper_colours(self):
        for name, p in backgrounds.PRESETS.items():
            self.assertLessEqual(set(p.palette), PALETTE, name)

    def test_unknown_preset_raises(self):
        with self.assertRaises(ValueError):
            backgrounds.preset("no_such_paper")

    def test_dark_presets_bring_their_own_ink_and_look(self):
        # a dark board must make the ink light and ask Remotion for a caption look that is not the paper one
        for name, p in backgrounds.PRESETS.items():
            base = np.array([int(p.base[i:i + 2], 16) for i in (1, 3, 5)])
            if base.mean() < 128:
                self.assertIn("INK", p.palette, name)
                self.assertNotEqual(p.look, "paper", name)


ROOT_TSX = """import { MANIM_FPS, MANIM_SHORTS, ManimShort } from "./series/ManimShort";
export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Simpson" component={ManimShort} durationInFrames={MANIM_SHORTS.simpson.frames} fps={MANIM_FPS} width={1080} height={1920} defaultProps={{ short: "simpson" as const }} />
  </>
);
"""
MS_TSX = """import SIMPSON from "../data/simpson.json";
import MANIM_SFX from "../data/manim_sfx.json";
export const MANIM_SHORTS = {
  simpson: make(SIMPSON, "simpson"),
};
"""


class RegisterTest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.src = Path(self.tmp.name)
        (self.src / "series").mkdir()
        (self.src / "data").mkdir()
        (self.src / "Root.tsx").write_bytes(ROOT_TSX.replace("\n", "\r\n").encode())
        (self.src / "series" / "ManimShort.tsx").write_bytes(MS_TSX.encode())
        (self.src / "data" / "new_one.json").write_text("{}", encoding="utf-8")

    def tearDown(self):
        self.tmp.cleanup()

    def run_register(self, *args):
        return subprocess.run([sys.executable, str(MANIM / "register.py"), *args, "--src", str(self.src)],
                              capture_output=True, text=True, encoding="utf-8")

    def test_adds_three_lines_once_and_keeps_line_ends(self):
        r = self.run_register("new_one")
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        root = (self.src / "Root.tsx").read_bytes()
        ms = (self.src / "series" / "ManimShort.tsx").read_bytes()
        self.assertIn(b'<Composition id="NewOne" component={ManimShort}', root)
        self.assertIn(b'import NEW_ONE from "../data/new_one.json";', ms)
        self.assertIn(b'  new_one: make(NEW_ONE, "new_one"),', ms)
        self.assertNotIn(b"\r\r\n", root)
        self.assertEqual(root.count(b"\n"), root.count(b"\r\n"))  # CRLF file stays CRLF
        self.assertNotIn(b"\r\n", ms)  # LF file stays LF
        self.assertEqual(self.run_register("new_one").returncode, 0)
        self.assertEqual((self.src / "Root.tsx").read_bytes(), root)  # second run: nothing changes
        self.assertEqual((self.src / "series" / "ManimShort.tsx").read_bytes(), ms)

    def test_needs_the_timeline_json(self):
        r = self.run_register("missing_one")
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("sync_short.py", r.stdout + r.stderr)


class NewSceneTest(unittest.TestCase):
    def test_scaffold_compiles_with_one_method_per_beat(self):
        import new_scene
        with tempfile.TemporaryDirectory() as tmp:
            shorts = Path(tmp)
            (shorts / "demo" / "build").mkdir(parents=True)
            beats = [{"key": "hook", "text": "Առաջին նախադասություն։", "screen": "վերնագիր",
                      "visual": "A title — then an arrow → right."},
                     {"key": "takeaway", "text": "Վերջին միտքը։", "screen_small": "Smith, 2020", "visual": "End."}]
            (shorts / "demo" / "beats.hy.json").write_text(json.dumps(beats, ensure_ascii=False), encoding="utf-8")
            tl = {"beats": [{"key": b["key"], "words": [{"w": w, "start": 0, "end": 1} for w in b["text"].split()]}
                            for b in beats]}
            (shorts / "demo" / "build" / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False),
                                                                     encoding="utf-8")
            out = shorts / "demo_scene.py"
            saved_shorts, saved_argv = new_scene.SHORTS, sys.argv
            try:
                new_scene.SHORTS = shorts
                sys.argv = ["new_scene.py", "demo", "--out", str(out), "--bg", "dots"]
                new_scene.main()
            finally:
                new_scene.SHORTS, sys.argv = saved_shorts, saved_argv
            src = out.read_text(encoding="utf-8")
            compile(src, str(out), "exec")
            self.assertIn("class Demo(KitScene):", src)
            self.assertIn('BEATS = ["hook", "takeaway"]', src)
            self.assertIn("    def hook(self):", src)
            self.assertIn("    def takeaway(self):", src)
            self.assertIn('os.environ.setdefault("SHORTS_BG", "dots")', src)
            self.assertIn('SRC_TAKEAWAY = "Smith, 2020"', src)
            # the font has no arrow, so the storyboard() call gets "->" (the docstring keeps the original note)
            self.assertIn('self.storyboard(k, W_HOOK, "A title — then an arrow -> right.")', src)

    def test_new_scenes_are_all_manim(self):
        self.assertIn("    ALL_MANIM = True", (MANIM / "new_scene.py").read_text(encoding="utf-8"))


def overlay_constants() -> dict:
    """The module-level constants of manim/overlay.py, read without importing it (it needs manim)."""
    import ast
    tree = ast.parse((MANIM / "overlay.py").read_text(encoding="utf-8"))
    out = {}
    for node in tree.body:
        if isinstance(node, ast.Assign):
            try:
                value = ast.literal_eval(node.value)
            except ValueError:
                continue
            for target in node.targets:
                if isinstance(target, ast.Name):
                    out[target.id] = value
                elif isinstance(target, ast.Tuple):
                    for name, v in zip(target.elts, value):
                        out[name.id] = v
    return out


class OverlayPortTest(unittest.TestCase):
    """overlay.py copies numbers from the Remotion parts it replaces in all-Manim Shorts (DECISIONS #64): a change on
    one side must reach the other."""

    SRC = MANIM.parent / "render" / "src" / "series"

    @classmethod
    def setUpClass(cls):
        cls.O = overlay_constants()
        cls.ts = {n: (cls.SRC / n).read_text(encoding="utf-8") for n in ("sfx.tsx", "looks.ts", "kit.tsx", "captions.tsx")}

    def test_sound_levels_match_sfx_tsx(self):
        import re
        block = re.search(r"const GAIN[^=]*=\s*\{(.*?)\};", self.ts["sfx.tsx"], re.S).group(1)
        gain = {k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", block)}
        self.assertEqual(gain, self.O["SFX_GAIN"])
        dur = re.search(r"const DUR[^=]*=\s*\{(.*?)\};", self.ts["sfx.tsx"], re.S).group(1)
        self.assertEqual({k: float(v) for k, v in re.findall(r"(\w+):\s*([\d.]+)", dur)}, self.O["SFX_DUR"])
        self.assertIn(f"(DUR[c.name] ?? {self.O['SFX_CAP_S']})", self.ts["sfx.tsx"])

    def test_looks_match_looks_ts(self):
        import re
        for name, look in self.O["LOOKS"].items():
            block = re.search(rf"\n  {name}: \{{(.*?)\n  \}},", self.ts["looks.ts"], re.S).group(1)
            for key in ("ink", "dim", "faint", "panel", "hot", "bone", "headLine"):
                self.assertIn(f'{key}: "{look[key]}"', block, f"{name}.{key}")
            self.assertIn(f"lineW: {look['lineW']},", block, name)
            if look["sticker"]:
                self.assertIn(f'sticker: "{look["sticker"]}"', block, name)
            else:
                self.assertNotIn("sticker:", block, name)
            cap = re.search(r"cap: \{(.*?)\}", block).group(1)
            self.assertIn(f'style: "{look["cap"]["style"]}"', cap, name)
            self.assertIn(f'ink: "{look["cap"]["ink"]}"', cap, name)
            self.assertIn(f'hi: "{look["cap"]["hi"]}"', cap, name)
            if look["cap"]["shadow"]:
                dy, blur, alpha = look["cap"]["shadow"]
                self.assertIn(f'shadow: "0 {dy}px {blur}px rgba(0,0,0,{alpha})"', cap, name)
            else:
                self.assertIn('shadow: "none"', cap, name)

    def test_captions_match_captions_tsx(self):
        src = self.ts["captions.tsx"].split("export const CaptionsV2")[1]
        O = self.O
        for snippet in (f"top = {O['CAP_TOP']}", f"left: {O['CAP_LEFT']}, width: {O['CAP_W']}",
                        f'margin: "0 {O["CAP_MARGIN"]}px"', f"fontWeight: {O['CAP_WEIGHT']}",
                        f"lineHeight: {O['CAP_LINE']}", f"p.end + {O['CAP_HOLD']}", 'style === "marker"',
                        'left: -10, top: "50%", height: "42%", width: `calc((100% + 20px) * ${kIn})`, borderRadius: 10',
                        'rotate(-1.5deg)', "[page.start - 0.05, page.start + 0.07]", "(1 - appear) * 16",
                        "(t - w.start + 0.02) / 0.1", "end - 0.3"):
            self.assertIn(snippet, src)

    def test_end_card_matches_kit_tsx(self):
        import re
        src, O = self.ts["kit.tsx"], self.O
        self.assertIn(f"export const END_CARD_S = {O['END_CARD_S']};", src)
        self.assertIn(f"export const LIKE_AT = {{ x: {O['LIKE_AT'][0]}, y: {O['LIKE_AT'][1]} }};", src)
        self.assertIn(f"const from = lastEnd + {O['END_CARD_AFTER']};", src)
        cues = [(float(t), n) for t, n in re.findall(r'\{ t: from \+ ([\d.]+), name: "(\w+)" \}', src)]
        self.assertEqual(cues, [tuple(c) for c in O["END_CARD_CUES"]])
        self.assertIn(f"left: {O['PILL_AT'][0]}, top: {O['PILL_AT'][1]}", src)
        self.assertIn(f'padding: "{O["PILL_PAD"][0]}px {O["PILL_PAD"][1]}px", borderRadius: {O["PILL_RADIUS"]}', src)
        self.assertIn(f"fontSize: {O['PILL_SIZE']}, fontWeight: {O['PILL_WEIGHT']}", src)
        self.assertIn(f'"✓ {O["PILL_DONE"]}" : "{O["PILL_TEXT"]}"', src)
        self.assertIn(f"width: {O['MASCOT_W']}", src)
        a, b = O["HEART"]
        xy = lambda pts: " ".join(f"{x} {y}" for x, y in pts)  # noqa: E731
        self.assertIn(f'const HEART = "M {xy(a[:1])} C {xy(a[1:])} C {xy(b[1:])} Z";', src)


if __name__ == "__main__":
    unittest.main()
