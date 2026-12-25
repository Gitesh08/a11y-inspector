#!/usr/bin/env node
// Compares two audits so a fix can be proven: what is gone, what is left, and what is new.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [a, b, ...rest] = process.argv.slice(2);
if (!a || !b) { console.log('Usage: node compare.mjs <before folder or findings.json> <after folder or findings.json> [--json]\nExit code 1 if the second audit has WCAG failures the first did not.'); process.exit(2); }
const load = (p) => { const f = p.endsWith('.json') ? p : join(p, 'findings.json'); if (!existsSync(f)) { console.error(`Not found: ${f}`); process.exit(2); } return JSON.parse(readFileSync(f, 'utf8')); };
const A = load(a), B = load(b);
// Local audits use a new port each time, and positions shift when elements are added, so neither may affect matching.
const page = (p) => p.replace(/^https?:\/\/(127\.0\.0\.1|localhost):\d+/, '');
const key = (f, n) => [f.rule, f.view, page(n.page), n.target.replace(/:nth-(of-type|child)\(\d+\)/g, '')].join(' | ');
const bag = (r) => { const m = new Map(); for (const f of r.findings) if (f.status === 'fail') for (const n of f.nodes) { const k = key(f, n); (m.get(k) ?? m.set(k, []).get(k)).push({ rule: f.rule, title: f.title, sc: f.sc, impact: f.impact, page: n.page, target: n.target }); } return m; };
const X = bag(A), Y = bag(B), fixed = [], left = [], fresh = [];
for (const [k, l] of X) { const m = Y.get(k)?.length ?? 0; fixed.push(...l.slice(m)); left.push(...l.slice(0, m)); }
for (const [k, l] of Y) fresh.push(...l.slice(X.get(k)?.length ?? 0));
const pagesA = new Set(A.pages.filter((p) => p.ok).map((p) => page(p.url))), gone = [...pagesA].filter((p) => !B.pages.some((q) => q.ok && page(q.url) === p));
if (rest.includes('--json')) console.log(JSON.stringify({ fixed, remaining: left, new: fresh, pagesMissing: gone }, null, 1));
else {
  const show = (t, l) => { console.log(`\n${t}: ${l.length} element${l.length === 1 ? '' : 's'}`); const g = new Map(); for (const x of l) g.set(x.rule, { ...x, n: (g.get(x.rule)?.n ?? 0) + 1 }); for (const x of g.values()) console.log(`  ${String(x.n).padStart(4)}  ${x.sc.length ? `WCAG ${x.sc.join(', ')}` : 'practice'}  ${x.title}`); };
  show('Fixed', fixed); show('Still failing', left); show('New', fresh);
  if (gone.length) console.log(`\nWARNING: not in the second audit, so their problems only look fixed: ${gone.join(', ')}`);
  if (A.standard !== B.standard) console.log(`\nWARNING: different targets (${A.standard} and ${B.standard}), so the numbers are not comparable.`);
}
process.exitCode = fresh.some((x) => x.sc.length) ? 1 : 0;
