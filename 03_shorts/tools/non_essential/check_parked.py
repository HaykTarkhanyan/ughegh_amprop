"""Check a parked composition (_parked_compositions/<Comp>.tsx) before its short is voiced, the way the render will:

1. cues: TypeScript's parser finds S.at/S.beat calls (including single quotes and multiline calls). Literal calls
   and finite literal arguments passed through local helpers are checked using timeline.ts itself. Unresolved calls fail, rather than
   silently passing. This checks word existence/uniqueness, NOT whether a cue is the right semantic moment.
2. on-screen Armenian: Armenian string literals, template fragments and JSX text (cue arguments excluded) are
   linted, including single-quoted and multiline text; strings in neither the script's
   screen fields nor the narration are listed as "new on screen" for the owner's approval.
3. types: tsc --noEmit with render's tsconfig, on a temporary copy of render/src (1.4 MB) with the file dropped into
   src/series/ and a stub timeline (planned timings, the shape of a real one); node_modules are resolved from
   render/node_modules through tsconfig paths, so no link is created and nothing under render/ changes.

Usage (from 03_shorts/): python tools/non_essential/check_parked.py <Comp> [<Comp> ...] [--temp-root PATH]
Temporary files stay under --temp-root (otherwise the system temp folder). Logs go to the console and logs/check_parked.log (runlog.setup).
No render is performed. Layout, factual accuracy, dynamic text assembly and cue semantics require human review.
Exits 1 on any problem. Runtime: ~15-25 s per composition (mostly tsc).
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

SHORTS = Path(__file__).resolve().parents[2]
RENDER = SHORTS / "render"
PARKED = SHORTS / "_parked_compositions"
LINT = Path.home() / ".claude" / "skills" / "armenian-style-guide" / "scripts" / "lint_armenian.py"
CHARS_PER_S = 14.5  # ~870 characters a minute, the planning rate of plan_script.py

sys.path.insert(0, str(SHORTS / "tools"))
from runlog import setup  # noqa: E402

# Use the installed TypeScript parser, not regexes over source code (which mistake comments for code and miss
# valid quote styles/JSX). Run the actual timeline loader as well: tsc alone never executes its validation.
PROBE = r'''
const fs = require("fs"), vm = require("vm");
const ts = require(process.argv[2]);
const file = process.argv[3], loader = process.argv[4], data = process.argv[5] ? JSON.parse(fs.readFileSync(process.argv[5], "utf8")) : null;
const src = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const strings = [], cues = [], beatKeys = [], errors = [], calls = [], variables = new Map(), cueHelpers = new Set();
let folder, layout, timelineImport;
const literal = n => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n));
const method = n => ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression)
  && n.expression.expression.getText(src) === "S" ? n.expression.name.text : null;
const line = n => src.getLineAndCharacterOfPosition(n.getStart(src)).line + 1;
function index(n) {
  if (ts.isCallExpression(n)) calls.push(n);
  if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name)) variables.set(n.name.text, n);
  ts.forEachChild(n, index);
}
index(src);
for (const c of calls.filter(n => method(n) === "at")) {
  for (let p = c.parent; p; p = p.parent) {
    if (ts.isArrowFunction(p) && ts.isVariableDeclaration(p.parent)) { cueHelpers.add(p.parent.name.getText(src)); break; }
  }
}
function values(n, seen = new Set()) {
  if (!n) return [undefined];
  if (seen.has(n)) return null;
  seen = new Set(seen).add(n);
  if (literal(n)) return [n.text];
  if (ts.isNumericLiteral(n)) return [Number(n.text)];
  if (ts.isParenthesizedExpression(n)) return values(n.expression, seen);
  if (ts.isPrefixUnaryExpression(n) && n.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(n.operand)) return [-Number(n.operand.text)];
  if (ts.isConditionalExpression(n)) {
    const a = values(n.whenTrue, seen), b = values(n.whenFalse, seen);
    return a && b ? [...new Set([...a, ...b])] : null;
  }
  if (ts.isIdentifier(n)) {
    if (n.text === "undefined") return [undefined];
    // Resolve a helper's parameter from all its call sites, including conditional literal keys.
    for (let p = n.parent; p; p = p.parent) {
      if (!ts.isArrowFunction(p) && !ts.isFunctionDeclaration(p)) continue;
      // Composition group maps: GROUPS.map(({first, last}) => S.beat(first)...).
      const binding = p.parameters.flatMap(x => ts.isObjectBindingPattern(x.name) ? x.name.elements : [])
        .find(x => x.name.getText(src) === n.text);
      if (binding && ts.isCallExpression(p.parent) && ts.isPropertyAccessExpression(p.parent.expression)
        && p.parent.expression.name.text === "map") {
        let array = p.parent.expression.expression;
        if (ts.isIdentifier(array)) array = variables.get(array.text)?.initializer;
        const property = binding.propertyName?.getText(src) ?? n.text;
        if (!array || !ts.isArrayLiteralExpression(array)) return null;
        const all = array.elements.map(x => ts.isObjectLiteralExpression(x)
          ? values(x.properties.find(v => v.name?.getText(src) === property)?.initializer, seen) : null);
        return all.every(Boolean) ? [...new Set(all.flat())] : null;
      }
      const i = p.parameters.findIndex(x => x.name.getText(src) === n.text);
      if (i < 0) continue;
      const name = ts.isVariableDeclaration(p.parent) ? p.parent.name.getText(src) : p.name?.text;
      const sites = calls.filter(c => c.expression.getText(src) === name);
      const all = sites.map(c => values(c.arguments[i], seen));
      return sites.length && all.every(Boolean) ? [...new Set(all.flat())] : null;
    }
    const v = variables.get(n.text);
    if (v?.initializer) return values(v.initializer, seen);
  }
  return null;
}
function visit(n) {
  if (ts.isImportDeclaration(n) && /\/data\/.*\.json$/.test(n.moduleSpecifier.text)) timelineImport = n.moduleSpecifier.text;
  if (ts.isCallExpression(n) && n.expression.getText(src) === "loadTimeline") {
    if (literal(n.arguments[1]) && literal(n.arguments[2])) [folder, layout] = [n.arguments[1].text, n.arguments[2].text];
  }
  const kind = method(n);
  if (kind === "at" || kind === "beat" || kind === "slotEnd") {
    // Keep (beat,prefix,nth) correlated when a helper forwards several parameters.
    let sets = [Array.from(n.arguments)];
    for (let p = n.parent; p; p = p.parent) {
      if (!ts.isArrowFunction(p) || !ts.isVariableDeclaration(p.parent)) continue;
      const names = p.parameters.map(x => x.name.getText(src));
      if (!n.arguments.some(a => ts.isIdentifier(a) && names.includes(a.text))) continue;
      const sites = calls.filter(c => c.expression.getText(src) === p.parent.name.getText(src));
      if (sites.length) sets = sites.map(c => Array.from(n.arguments, a => ts.isIdentifier(a) && names.includes(a.text) ? c.arguments[names.indexOf(a.text)] : a));
      break;
    }
    for (const a of sets) {
      const keys = values(a[0]), prefixes = kind === "at" ? values(a[1]) : [undefined], ns = values(a[2]);
      if (!keys || !prefixes || !ns || keys.some(k => typeof k !== "string") ||
        (kind === "at" && (prefixes.some(p => typeof p !== "string") || ns.some(x => x !== undefined && !Number.isInteger(x))))) {
        errors.push(`line ${line(n)}: dynamic S.${kind} call is unverified`);
      } else if (kind !== "at") for (const key of keys) beatKeys.push({key, line: line(n)});
      else for (const key of keys) for (const prefix of prefixes) for (const nth of ns) cues.push({key, prefix, nth, line: line(n)});
    }
    return; // Cue arguments are not on-screen text.
  }
  if (ts.isCallExpression(n) && cueHelpers.has(n.expression.getText(src))) return;
  if (ts.isTemplateExpression(n)) {
    const s = n.head.text + n.templateSpans.map(x => "${" + x.expression.getText(src) + "}" + x.literal.text).join("");
    if (/[Ա-֏]/.test(s) && !strings.includes(s)) strings.push(s);
    for (const x of n.templateSpans) visit(x.expression);
    return;
  }
  if (literal(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n) || ts.isJsxText(n)) {
    const s = n.text.trim();
    if (/[Ա-֏]/.test(s) && !strings.includes(s)) strings.push(s);
  }
  ts.forEachChild(n, visit);
}
visit(src);
const moduleObject = {exports: {}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync(loader, "utf8"), {
  compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2018}
}).outputText, {exports: moduleObject.exports, module: moduleObject});
if (data) try {
  const S = moduleObject.exports.loadTimeline(data, folder, layout);
  for (const c of cues) {
    try { S.at(c.key, c.prefix, c.nth); }
    catch(e) { errors.push(`line ${c.line}: ${e.message}`); }
  }
  for (const b of beatKeys) {
    try { S.beat(b.key); } catch(e) { errors.push(`line ${b.line}: ${e.message}`); }
  }
} catch(e) { errors.push(e.message); }
process.stdout.write(JSON.stringify({folder, layout, timelineImport, strings, cues, errors}));
'''


def norm(s: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r'[«»"՞՛։,՝.!?()]', "", s)).strip().lower()


def stub_timeline(folder: str, beats: list, layout: str) -> dict:
    """A timeline with the shape of render/src/data/*.json and evenly spread planned word times."""
    out, t = [], 0.0
    for b in beats:
        words = b["text"].split()
        dur = max(1.0, len(b["text"]) / CHARS_PER_S)
        step = dur / len(words)
        ws = [{"w": w, "start": round(t + i * step, 3), "end": round(t + (i + 1) * step, 3)} for i, w in enumerate(words)]
        out.append({"key": b["key"], "text": b["text"], "visual": "", "start": round(t, 3), "end": round(t + dur, 3),
                    "words": ws, "pages": [{"text": b["text"], "start": round(t, 3), "end": round(t + dur, 3), "words": ws, "size": 48}]})
        t += dur + b.get("pause_after", 0)
    w, h = (1080, 1920) if layout == "portrait" else (1920, 1080)
    return {"fps": 30, "width": w, "height": h, "layout": layout, "narrator": "stub", "voice": "stub", "model": "stub",
            "audio": "narration_stub.wav", "beats": out, "duration": round(t, 3), "warnings": {},
            "build": {"id": "stub"}}


def check(comp: str, log, temp_root: Path | None = None) -> int:
    path = PARKED / f"{comp}.tsx"
    bad = 0

    with tempfile.TemporaryDirectory(prefix=f"check_parked_{comp}_probe_", dir=temp_root) as tmp:
        t = Path(tmp)
        (t / "probe.cjs").write_text(PROBE, encoding="utf-8")
        command = ["node", str(t / "probe.cjs"), str(RENDER / "node_modules/typescript"), str(path), str(RENDER / "src/zk/timeline.ts")]
        metadata = subprocess.run(command, capture_output=True, text=True, encoding="utf-8")
        if metadata.returncode:
            log.error(f"   TypeScript parser failed: {metadata.stderr}")
            return 1
        parsed = json.loads(metadata.stdout)
        folder, layout = parsed.get("folder", ""), parsed.get("layout")
        if not re.fullmatch(r"[a-z0-9_]+", folder) or layout not in ("portrait", "landscape"):
            log.error(f"{comp}: no literal loadTimeline(TL, <folder>, <layout>) call")
            return 1
        beats_list = json.loads((SHORTS / folder / "beats.hy.json").read_text(encoding="utf-8"))
        beats = {b["key"]: b["text"] for b in beats_list}
        (t / "timeline.json").write_text(json.dumps(stub_timeline(folder, beats_list, layout), ensure_ascii=False), encoding="utf-8")
        probe = subprocess.run([*command, str(t / "timeline.json")],
                               capture_output=True, text=True, encoding="utf-8")
        if probe.returncode:
            log.error(f"   TypeScript parser/timeline probe failed: {probe.stderr}")
            return 1
        parsed = json.loads(probe.stdout)
    for error in parsed["errors"]:
        log.error(f"   {error}")
    bad += len(parsed["errors"])
    if parsed.get("timelineImport") != f"../data/{folder}.json":
        log.error("   timeline import does not match the episode passed to loadTimeline")
        bad += 1
    log.info(f"   cues: {len(parsed['cues'])} checked with timeline.ts, {bad} problem(s)")

    strings = parsed["strings"]
    screens = {norm(b[k]) for b in beats_list for k in ("screen", "screen_small") if b.get(k)}
    voice = norm(" ".join(beats.values()))
    new = [s for s in strings if not ((n := norm(re.sub(r"\$\{[^}]*\}", "", s))) in screens or (len(n) > 2 and n in voice))]
    with tempfile.TemporaryDirectory(prefix=f"check_parked_{comp}_", dir=temp_root) as tmp:
        txt = Path(tmp) / f"{comp}.txt"
        txt.write_text("\n\n".join(strings) + "\n", encoding="utf-8")
        lint = subprocess.run([sys.executable, str(LINT), "--style", str(txt)], capture_output=True, text=True,
                              encoding="utf-8")
    for ln in (lint.stdout + lint.stderr).strip().splitlines():
        log.info(f"   lint: {ln.split(': ', 1)[-1]}")
    (log.error if lint.returncode else log.info)(f"   lint: {len(strings)} strings, rc {lint.returncode}")
    bad += bool(lint.returncode)
    log.info(f"   new on screen ({len(new)}): " + " | ".join(new))

    with tempfile.TemporaryDirectory(prefix=f"check_parked_{comp}_tsc_", dir=temp_root) as tmp:
        t = Path(tmp)
        shutil.copytree(RENDER / "src", t / "src")
        shutil.copy2(path, t / "src" / "series" / path.name)
        data = t / "src" / "data" / f"{folder}.json"
        data.write_text(json.dumps(stub_timeline(folder, beats_list, layout), ensure_ascii=False), encoding="utf-8")
        nm = (RENDER / "node_modules").as_posix()
        cfg = {"extends": (RENDER / "tsconfig.json").as_posix(),
               "compilerOptions": {"noEmit": True, "baseUrl": ".", "typeRoots": [f"{nm}/@types"],
                                   # @types first: react ships plain JS, its types are @types/react
                                   "paths": {"*": [f"{nm}/@types/*", f"{nm}/*"]}},
               "files": [f"src/series/{path.name}"]}
        (t / "tsconfig.json").write_text(json.dumps(cfg, indent=1), encoding="utf-8")
        tsc = subprocess.run(["node", str(RENDER / "node_modules" / "typescript" / "bin" / "tsc"), "-p",
                              str(t / "tsconfig.json")], capture_output=True, text=True, encoding="utf-8")
    diag = (tsc.stdout + tsc.stderr).strip().splitlines()
    for ln in diag[:15]:
        log.error(f"   tsc: {ln}")
    (log.error if tsc.returncode else log.info)(f"   tsc --noEmit: rc {tsc.returncode}, {len(diag)} diagnostic line(s)")
    bad += bool(tsc.returncode)
    return bad


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("comps", nargs="+")
    ap.add_argument("--temp-root", type=Path)
    args = ap.parse_args()
    comps = args.comps
    if args.temp_root:
        args.temp_root.mkdir(parents=True, exist_ok=True)
    log = setup("check_parked")
    t0, failed = time.time(), 0
    for comp in comps:
        log.info(f"== {comp}")
        failed += bool(check(comp, log, args.temp_root))
    log.info(f"{len(comps)} composition(s), {failed} with problems, {time.time() - t0:.0f} s")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
