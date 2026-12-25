// Real browser tests. Run "npm run setup" once first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../', import.meta.url).pathname, S = `${root}skills/a11y-inspector/`, tmp = mkdtempSync(join(tmpdir(), 'a11y-'));
const audit = (target, name, ...args) => { const out = join(tmp, name), r = spawnSync(process.execPath, [`${S}scripts/audit.mjs`, target, '--out', out, ...args], { encoding: 'utf8' }); assert.ok(r.status < 2, r.stdout + r.stderr); return { out, status: r.status, ...JSON.parse(readFileSync(join(out, 'findings.json'), 'utf8')) }; };
const rules = (r, status) => new Set(r.findings.filter((f) => f.status === status).map((f) => f.rule));
const list = (r) => r.findings.filter((f) => f.status === 'fail').map((f) => `${f.rule} (${f.view}): ${f.nodes.map((n) => `${n.target} ${n.note}`).join(' ; ')}`).join('\n');
let broken;

test('finds every planted failure', () => {
  broken = audit(`${root}tests/fixtures/broken.html`, 'broken', '--fail-on', 'critical');
  assert.equal(broken.status, 1, '--fail-on should set exit code 1');
  const f = rules(broken, 'fail'), want = ['button-name', 'image-alt', 'mouse-only-control', 'keyboard-trap', 'focus-not-visible', 'focus-obscured', 'focus-on-hidden', 'target-size', 'color-contrast', 'link-in-text-block', 'html-has-lang', 'placeholder-as-label', 'placeholder-contrast', 'alt-quality', 'language-mismatch', 'state-contrast', 'reflow', 'meta-viewport', 'heading-order'];
  assert.deepEqual(want.filter((x) => !f.has(x)), []);
  const v = rules(broken, 'review'), look = ['password-help-blocked', 'canvas-no-alternative', 'drag-only', 'field-boundary-contrast', 'autocomplete-missing', 'vague-link-text', 'moving-content', 'text-spacing', 'colour-only-risk', 'reduced-motion', 'tiny-text'];
  assert.deepEqual(look.filter((x) => !v.has(x)), []);
});
test('raises no false failure on a correct page', () => { const r = audit(`${root}tests/fixtures/clean.html`, 'clean'); assert.equal(list(r), ''); assert.ok(r.pages[0].dark, 'dark mode should be detected'); });
test('its own report passes its own audit', () => assert.equal(list(audit(join(broken.out, 'report.html'), 'self')), ''));
test('code samples in the component guide pass', () => {
  const md = readFileSync(`${S}references/components.md`, 'utf8'), parts = md.split(/^## /m).slice(1); let body = '', css = '', js = '';
  for (const p of parts) { const title = p.split('\n')[0]; if (title === 'Skip link') continue; for (const [, lang, code] of p.matchAll(/```(html|js|css)\n([\s\S]*?)```/g)) { if (lang === 'html') body += `<section><h2>${title}</h2>${/^<li/.test(code) ? `<ul>${code}</ul>` : code}</section>\n`; else if (lang === 'css') css += code; else js += `{${code}}\n`; } }
  const page = join(tmp, 'guide.html'); writeFileSync(page, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Component samples</title><style>${css} button,input{min-height:32px} nav a{display:inline-block;padding:.4rem} .scroll{overflow:auto}</style></head><body><main><h1>Component samples</h1>${body}</main><script type="module">${js}</script></body></html>`);
  assert.equal(list(audit(page, 'guide', '--max-tabs', '80')), '');
});
test('a fix shows up as fixed', () => {
  const src = readFileSync(`${root}tests/fixtures/broken.html`, 'utf8').replace('<html>', '<html lang="en">').replace('.nofocus:focus{outline:none}', '').replace('<div class="fake" id="react">Open details</div>', '<button type="button" id="react">Open details</button>');
  const page = join(tmp, 'broken.html'); writeFileSync(page, src); const after = audit(page, 'after');
  const strip = (r, p) => { const c = structuredClone(r); delete c.out; for (const f of c.findings) for (const n of f.nodes) n.page = p; for (const q of c.pages) q.url = p; const file = join(tmp, `${Math.random()}.json`); writeFileSync(file, JSON.stringify(c)); return file; };
  const j = JSON.parse(spawnSync(process.execPath, [`${S}scripts/compare.mjs`, strip(broken, 'p'), strip(after, 'p'), '--json'], { encoding: 'utf8' }).stdout), fixed = new Set(j.fixed.map((x) => x.rule));
  for (const r of ['html-has-lang', 'focus-not-visible', 'mouse-only-control']) assert.ok(fixed.has(r), r);
  assert.deepEqual(j.new.map((x) => `${x.rule} ${x.target}`), []);
});
test('names the text that spills out at phone width', () => {
  const page = join(tmp, 'long.html'); writeFileSync(page, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Long word</title></head><body><main><h1>Files</h1><p id="long">${'averylongname'.repeat(5)}</p></main></body></html>`);
  assert.deepEqual(audit(page, 'long', '--fast').findings.find((f) => f.rule === 'reflow')?.nodes.map((n) => n.target), ['#long']);
});
test('says so when a page cannot be loaded', () => {
  const out = join(tmp, 'missing'), r = spawnSync(process.execPath, [`${S}scripts/audit.mjs`, `${root}tests/fixtures`, '--out', out], { encoding: 'utf8' }); // no index.html there
  assert.equal(r.status, 4); const j = JSON.parse(readFileSync(join(out, 'findings.json'), 'utf8'));
  assert.match(j.pages[0].error, /404/); assert.ok(j.criteria.every((c) => c.result === 'not tested'));
});
