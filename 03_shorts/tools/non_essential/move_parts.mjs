// Moves top-level declarations, with everything they need, from scene files into src/three/parts/<module>.tsx, word for word (DECISIONS #80).
//   node tools/non_essential/move_parts.mjs render <plan.json> [--write]        from 03_shorts/; without --write it only lists what would move
// plan: [{ "module": "air", "from": "HandDryer", "names": ["Air", "Soft"], "rename": { "Car": "Carriage" }, "head": ["first comment line", ...] }, ...]
// It writes whole new module files: for a module that exists already, move the code by hand. Run render/kit_check.py before and after, and tsc.
// A new module needs a line in render/PARTS.md. Under 5 s.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const R = path.resolve(process.argv[2] ?? ""), WRITE = process.argv.includes("--write");
const ts = createRequire(path.join(R, "package.json"))("typescript");
const DIR = path.join(R, "src/three"), PARTS = path.join(DIR, "parts");
const PLAN = JSON.parse(fs.readFileSync(process.argv[3], "utf8"));
const files = new Map();
const read = (f) => files.get(f) ?? fs.readFileSync(path.join(DIR, f + ".tsx"), "utf8");
const parse = (f) => {
  const src = read(f), sf = ts.createSourceFile(f + ".tsx", src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const imports = [], stmts = [];
  for (const s of sf.statements) {
    if (ts.isImportDeclaration(s)) {
      const c = s.importClause, names = [];
      if (c?.name) names.push({ local: c.name.text, kind: "default" });
      if (c?.namedBindings && ts.isNamespaceImport(c.namedBindings)) names.push({ local: c.namedBindings.name.text, kind: "ns" });
      if (c?.namedBindings && ts.isNamedImports(c.namedBindings)) for (const e of c.namedBindings.elements) names.push({ local: e.name.text, kind: "named", text: e.getText(), type: c.isTypeOnly || e.isTypeOnly });
      imports.push({ from: s.moduleSpecifier.text, typeOnly: !!c?.isTypeOnly, names, node: s });
      continue;
    }
    const names = ts.isVariableStatement(s) ? s.declarationList.declarations.flatMap((d) => ts.isIdentifier(d.name) ? [d.name.text] : d.name.elements.map((e) => e.name.text)) : s.name ? [s.name.text] : [];
    const refs = new Set();
    const walk = (n) => {
      if (ts.isIdentifier(n)) {
        const p = n.parent;
        const skip = (ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || ts.isJsxAttribute(p) || (ts.isPropertySignature(p) && p.name === n) || (ts.isBindingElement(p) && p.propertyName === n) || (ts.isQualifiedName(p) && p.right === n);
        if (!skip) refs.add(n.text);
      }
      ts.forEachChild(n, walk);
    };
    walk(s);
    stmts.push({ node: s, names, refs, full: s.getFullText(), lead: s.getStart() - s.getFullStart(), exported: !!s.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) });
  }
  return { src, sf, imports, stmts };
};
const rename = (f, map) => { // every identifier of that name in the file, not property names
  const src = read(f), sf = ts.createSourceFile(f + ".tsx", src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), hits = [];
  const walk = (n) => {
    if (ts.isIdentifier(n) && map[n.text]) {
      const p = n.parent;
      if ((ts.isPropertyAssignment(p) && p.name === n) || ts.isShorthandPropertyAssignment(p) || (ts.isPropertyAccessExpression(p) && p.name === n) || ts.isJsxAttribute(p)) { if (ts.isShorthandPropertyAssignment(p)) throw new Error(`${f}: shorthand ${n.text}`); }
      else hits.push([n.getStart(), n.getEnd(), map[n.text]]);
    }
    ts.forEachChild(n, walk);
  };
  walk(sf);
  let out = src; for (const [a, b, t] of hits.sort((x, y) => y[0] - x[0])) out = out.slice(0, a) + t + out.slice(b);
  files.set(f, out); console.log(`${f}: renamed ${Object.entries(map).map(([a, b]) => a + " to " + b).join(", ")} (${hits.length} places)`);
};
const modules = new Map();
for (const step of PLAN) {
  if (step.rename) rename(step.from, step.rename);
  const { sf, src, imports, stmts } = parse(step.from);
  const by = new Map(); stmts.forEach((s) => s.names.forEach((n) => by.set(n, s)));
  const take = new Set(), todo = [...step.names];
  for (const n of step.names) if (!by.has(n)) throw new Error(`${step.from}: no top-level ${n}`);
  while (todo.length) { const s = by.get(todo.pop()); if (!s || take.has(s)) continue; take.add(s); for (const r of s.refs) if (by.has(r)) todo.push(r); }
  const moved = stmts.filter((s) => take.has(s)), rest = stmts.filter((s) => !take.has(s));
  const lines = moved.reduce((a, s) => a + s.full.split("\n").length - 1, 0);
  console.log(`${step.module} <- ${step.from}: ${moved.length} declarations, ${lines} lines: ${moved.flatMap((s) => s.names).join(" ")}`);
  const used = (ss) => { const u = new Set(); ss.forEach((s) => s.refs.forEach((r) => u.add(r))); return u; };
  const uM = used(moved), uR = used(rest);
  const imp = (u, fix) => imports.map((i) => {
    const ns = i.names.filter((n) => u.has(n.local) || (n.local === "React"));
    if (!i.names.length) return i.node.getText();
    if (!ns.length) return null;
    const d = ns.find((n) => n.kind === "default"), star = ns.find((n) => n.kind === "ns"), named = ns.filter((n) => n.kind === "named");
    const parts = [d?.local, star && `* as ${star.local}`, named.length && `{ ${named.map((n) => n.text).join(", ")} }`].filter(Boolean).join(", ");
    return `import ${i.typeOnly ? "type " : ""}${parts} from "${fix(i.from)}";`;
  }).filter(Boolean);
  const fix = (p) => p.startsWith("./parts/") ? "./" + p.slice(8) : p.startsWith("./") ? "../" + p.slice(2) : p.startsWith("../") ? "../" + p : p;
  const body = moved.map((s) => s.exported ? s.full : s.full.slice(0, s.lead) + "export " + s.full.slice(s.lead)).join("");
  const M = modules.get(step.module) ?? { head: step.head, imports: [], body: "", names: new Set() };
  for (const n of moved.flatMap((s) => s.names)) { if (M.names.has(n)) throw new Error(`${step.module}: ${n} twice`); M.names.add(n); }
  M.imports.push(...imp(uM, fix)); M.body += (M.body ? "\n" : "") + (step.title ? `\n// ---------------------------------------------------------------- ${step.title}` : "") + body; modules.set(step.module, M);
  const back = moved.flatMap((s) => s.names.map((n) => ({ n, type: ts.isTypeAliasDeclaration(s.node) || ts.isInterfaceDeclaration(s.node) }))).filter(({ n }) => uR.has(n));
  const v = back.filter((b) => !b.type).map((b) => b.n), ty = back.filter((b) => b.type).map((b) => b.n);
  const add = [v.length && `import { ${v.join(", ")} } from "./parts/${step.module}";`, ty.length && `import type { ${ty.join(", ")} } from "./parts/${step.module}";`].filter(Boolean);
  const headEnd = imports[0].node.getStart();
  const head = src.slice(0, headEnd);
  files.set(step.from, head + [...imp(uR, (p) => p), ...add].join("\n") + "\n" + rest.map((s) => s.full).join("") + "\n");
}
const mergeImports = (list) => {
  const m = new Map(), out = [];
  for (const l of list) { const k = l.match(/^import (type )?\{ (.*) \} from "(.*)";$/); if (!k) { if (!out.includes(l)) out.push(l); continue; } const key = (k[1] ?? "") + k[3]; if (!m.has(key)) { m.set(key, { t: k[1] ?? "", from: k[3], n: new Set() }); out.push(key); } k[2].split(", ").forEach((n) => m.get(key).n.add(n)); }
  return out.map((o) => m.has(o) ? `import ${m.get(o).t}{ ${[...m.get(o).n].join(", ")} } from "${m.get(o).from}";` : o);
};
if (WRITE) {
  fs.mkdirSync(PARTS, { recursive: true });
  for (const name of modules.keys()) if (fs.existsSync(path.join(PARTS, name + ".tsx"))) throw new Error(`parts/${name}.tsx exists: nothing written`);
  for (const [name, M] of modules) fs.writeFileSync(path.join(PARTS, name + ".tsx"), `${M.head.map((h) => "// " + h).join("\n")}\n${mergeImports(M.imports).join("\n")}\n${M.body.replace(/\n+$/, "")}\n`);
  for (const [f, s] of files) fs.writeFileSync(path.join(DIR, f + ".tsx"), s.replace(/\n+$/, "\n"));
  console.log("written");
}
