# Remotion on a Debian VM: Node 26 needs libatomic1, and glyphs outside the bundled font render differently

**Symptom 1.** The first render VM (`zk-render-1204`, c2d-highcpu-16, Debian 12) stopped two seconds after apt with exit
status 127. The job log in the bucket said:

```
node: error while loading shared libraries: libatomic.so.1: cannot open shared object file: No such file or directory
```

**Cause / fix.** The official Node 26.13.0 linux-x64 binary links `libatomic.so.1`, which the debian-12 image lacks.
`apt-get install libatomic1` (now in `03_shorts/render/cloud/gce_render.sh`).

**Symptom 2.** The first full-quality render from the VM drew the orange ≠ in «Ապացուցել ≠ բացահայտել» thin and
slanted, running into «բացահայտել», while the laptop render of the same commit shows a heavy ≠. Everything else
(captions, ↓, digits, the bit rows) matched pixel for pixel by eye.

**Cause.** Noto Sans Armenian, the only font the compositions load, has no ≠ (U+2260), ▶ (U+25B6) or → (U+2192)
(checked with fontTools over every string in `src/zk` and both timelines: 158 distinct characters, those 3 missing).
Chrome takes missing glyphs from system fonts: on Windows a heavy symbol font, on the VM DejaVu / Noto Sans from
`fonts-dejavu-core fonts-noto-core`, which looked wrong at weight 900. ▶ and → happened to look the same.

**Fix.** The ≠ is drawn as an SVG (`NotEqual` in `src/zk/common.tsx`). CryptoPaint, MapProjection and OwnVoice still
type ≠ and need the same change before their finals. Before any VM final, run the glyph check (fontTools cmap
against every string) and compare one VM frame with a laptop frame of each scene that uses a non-Armenian symbol.

**Numbers.** c2d-highcpu-16, concurrency 12, PNG frames, crf 16, slow preset: ZkLong (8,883 frames) 192 s, ZkShort
38 s, setup about 30 s. The laptop with 2 workers ran the long video at 3.7 frames/s (about 40 min).
