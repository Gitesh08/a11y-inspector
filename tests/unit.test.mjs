// Fast checks that need no browser.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse, contrast, show, suggest, ciede2000, confusable, toHex, rgbToOklch, oklchToRgb } from '../skills/a11y-inspector/scripts/lib/color.mjs';

const S = new URL('../skills/a11y-inspector/', import.meta.url).pathname, run = (f, ...a) => execFileSync(process.execPath, [`${S}scripts/${f}`, ...a], { encoding: 'utf8' });

test('contrast matches known values and never rounds up', () => {
  assert.equal(show(contrast(parse('#000'), parse('#fff'))), '21.00');
  assert.equal(show(contrast(parse('#777'), parse('#fff'))), '4.47');
  assert.equal(show(contrast(parse('#767676'), parse('#fff'))), '4.54');
  assert.equal(show(4.4999), '4.49');
});
test('colour formats agree with each other', () => {
  for (const s of ['#ff0000', 'rgb(255 0 0)', 'rgb(255, 0, 0)', 'hsl(0 100% 50%)', 'red']) assert.equal(toHex(parse(s)), '#ff0000', s);
  assert.equal(parse('not a colour'), null);
  for (const h of ['#0b5fa5', '#c62828', '#12b886']) assert.equal(toHex(oklchToRgb(rgbToOklch(parse(h)))), h);
});
test('every suggestion really passes', () => {
  for (const fg of ['#999999', '#ffcc00', '#ff6b6b', '#4fc3f7', '#ffffff']) for (const bg of ['#ffffff', '#f5f5f5', '#222222', '#0b5fa5']) for (const need of [3, 4.5, 7]) {
    const s = suggest(parse(fg), parse(bg), need); if (s) assert.ok(contrast(parse(s.hex), parse(bg)) >= need, `${fg} on ${bg} at ${need} gave ${s.hex}`);
  }
});
test('CIEDE2000 matches the published reference pairs (Sharma, Wu and Dalal, 2005)', () => {
  for (const [a, b, e] of [[[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425], [[50, 2.5, 0], [50, 0, -2.5], 4.3065], [[60.2574, -34.0099, 36.2677], [60.4626, -34.1751, 39.4387], 1.2644], [[22.7233, 20.0904, -46.694], [23.0331, 14.973, -42.5619], 2.0373], [[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082]]) assert.ok(Math.abs(ciede2000(a, b) - e) < 0.0001);
});
test('red and green clash, blue and orange do not', () => {
  assert.ok(confusable(['#d32f2f', '#388e3c']).some((c) => c.type === 'deuteranopia'));
  assert.ok(!confusable(['#0b5fa5', '#f39c12']).some((c) => /protanopia|deuteranopia/.test(c.type)));
});
test('WCAG data has every criterion', () => {
  const d = JSON.parse(readFileSync(`${S}data/wcag22.json`, 'utf8')), n = (l) => d.filter((c) => c.level === l).length;
  assert.deepEqual([n('A'), n('AA'), n('AAA')], [31, 24, 31]);
  assert.equal(d.filter((c) => c.since === '2.2').length, 9);
  assert.ok(!d.some((c) => c.id === '4.1.1'));
  assert.ok(d.every((c) => c.plain && c.test && c.who.length && c.slug));
});
test('source scan finds planted problems and leaves correct code alone', () => {
  const r = JSON.parse(run('scan-source.mjs', new URL('fixtures/Sample.jsx', import.meta.url).pathname, '--json')).findings.map((f) => `${f.rule}:${f.line}`).sort();
  assert.deepEqual(r, ['click-on-static:7', 'field-label:13', 'focus-removed:19', 'icon-button-name:9', 'img-alt:5', 'link-without-href:18', 'positive-tabindex:17']);
  assert.equal(JSON.parse(run('scan-source.mjs', new URL('fixtures/clean.html', import.meta.url).pathname, '--json')).findings.filter((f) => f.level === 'error' && f.rule !== 'click-on-static').length, 0);
});
test('compare separates fixed, remaining and new', () => {
  const dir = mkdtempSync(join(tmpdir(), 'a11y-')), node = (t) => ({ page: 'http://127.0.0.1:1/x', target: t, html: '', note: '' });
  const mk = (name, port, list) => { const p = join(dir, name); writeFileSync(p, JSON.stringify({ standard: 'WCAG 2.2 AA', pages: [{ url: `http://127.0.0.1:${port}/x`, ok: true }], findings: list.map(([rule, ...t]) => ({ rule, status: 'fail', view: 'desktop', impact: 'serious', sc: ['1.1.1'], title: rule, nodes: t.map((x) => ({ ...node(x), page: `http://127.0.0.1:${port}/x` })) })) })); return p; };
  const a = mk('a.json', 1111, [['one', 'li:nth-of-type(1) > a', 'li:nth-of-type(2) > a'], ['two', 'b']]), b = mk('b.json', 2222, [['one', 'li:nth-of-type(3) > a'], ['three', 'c']]);
  const r = spawnSync(process.execPath, [`${S}scripts/compare.mjs`, a, b, '--json'], { encoding: 'utf8' }), j = JSON.parse(r.stdout);
  assert.deepEqual([j.fixed.length, j.remaining.length, j.new.length, r.status], [2, 1, 1, 1]);
});
test('guide and data stay in step', () => {
  const before = readFileSync(`${S}references/wcag22.md`, 'utf8'); execFileSync(process.execPath, [new URL('../tools/build-wcag-md.mjs', import.meta.url).pathname]);
  assert.equal(readFileSync(`${S}references/wcag22.md`, 'utf8'), before, 'run: npm run docs');
});
