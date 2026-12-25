// Turns results into findings.json (for tools), report.md (for agents and pull requests) and report.html (for people).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const WHO = { blind: 'blind people and screen reader users', 'low-vision': 'people with low vision', cvd: 'people with colour vision deficiency', deaf: 'deaf and hard of hearing people', motor: 'people with motor disabilities, including keyboard users', cognitive: 'people with cognitive or learning disabilities', vestibular: 'people with vestibular disorders', seizure: 'people with photosensitive epilepsy', speech: 'people who use voice control' };
const who = (l) => l.map((w) => WHO[w]).join('; ');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const VISION = { normal: ['Typical colour vision', 'The page as designed.'], protanopia: ['Protanopia', 'No red cones. Reds look dark and merge with greens and browns.'], deuteranopia: ['Deuteranopia', 'No green cones. Reds and greens merge.'], tritanopia: ['Tritanopia', 'No blue cones. Blues merge with greens, and yellows with pinks. Rare.'], achromatopsia: ['No colour vision', 'Only light and dark remain. The quickest test for colour used alone.'], blurredVision: ['Blurred vision', 'Roughly what uncorrected or low vision does to small text.'], reducedContrast: ['Reduced contrast', 'Similar to cataract, glare or a phone in sunlight.'] };
const colourText = (c) => { const bits = []; if (c.changeText) bits.push(`change the text to ${c.changeText.hex} (${c.changeText.ratio}:1)`); if (c.changeBackground) bits.push(`change the background to ${c.changeBackground.hex} (${c.changeBackground.ratio}:1)`); return bits.length ? `Nearest pass: ${bits.join(', or ')}.` : 'Neither colour can reach the target alone, so change both.'; };

export function writeReports(r, out) {
  writeFileSync(join(out, 'findings.json'), JSON.stringify(r, null, 1));
  writeFileSync(join(out, 'report.md'), markdown(r));
  writeFileSync(join(out, 'report.html'), html(r, out));
}
const split = (r) => ({ fails: r.findings.filter((f) => f.status === 'fail' && f.sc.length), practice: r.findings.filter((f) => f.status === 'fail' && !f.sc.length), review: r.findings.filter((f) => f.status === 'review') });
const count = (r, x) => r.criteria.filter((c) => c.result === x).length;
const scText = (f) => (f.sc.length ? `WCAG ${f.sc.join(', ')}` : f.related.length ? `beyond this target: ${f.related.join(', ')}` : 'good practice');

function markdown(r) {
  const { fails, practice, review } = split(r), cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ');
  const block = (f) => `### ${f.id}. ${f.title}\n\n- **Impact:** ${f.impact} · **Maps to:** ${scText(f)} · **Seen in:** ${f.view} · **Elements:** ${f.nodes.length} on ${plural(f.pages.length, 'page')}\n${f.who.length ? `- **Affects:** ${who(f.who)}\n` : ''}${f.fix ? `- **Fix:** ${f.fix}\n` : ''}${f.help ? `- **Rule:** ${f.help}\n` : ''}\n${f.nodes.slice(0, 5).map((n) => `- \`${cell(n.target).replace(/`/g, "'")}\` on ${n.page}\n  - ${cell(n.note)}${n.colour ? ` ${colourText(n.colour)}` : ''}\n  - \`${cell(n.html).replace(/`/g, "'")}\``).join('\n')}${f.nodes.length > 5 ? `\n- and ${f.nodes.length - 5} more in findings.json` : ''}\n`;
  return `# Accessibility audit

${r.standard}, ${r.date.slice(0, 10)}, ${r.engine}

| Result | Count |
| --- | --- |
| Pages audited | ${r.pages.filter((p) => p.ok).length} of ${r.pages.length} |
| WCAG failures (grouped) | ${fails.length} |
| Good-practice failures | ${practice.length} |
| Items to review by hand | ${review.length} |
| Criteria that fail | ${count(r, 'fails')} of ${r.criteria.length} |
| Criteria that need a person | ${count(r, 'needs review') + count(r, 'manual check only')} of ${r.criteria.length} |

Automated checks cannot prove conformance. "No automated failures" is not a pass.
${r.pages.filter((p) => p.error).map((p) => `\n**Not audited:** ${p.url}. ${p.error}`).join('\n')}

## WCAG failures

${fails.map(block).join('\n') || 'None found automatically.\n'}
## Good-practice failures

${practice.map(block).join('\n') || 'None found.\n'}
## Review by hand

${review.map(block).join('\n') || 'None.\n'}
## Every criterion in scope

| Criterion | Level | Result | Findings | Manual check |
| --- | --- | --- | --- | --- |
${r.criteria.map((c) => `| ${c.id} ${c.name} | ${c.level} | ${c.result} | ${c.findings.join(', ')} | ${cell(c.test)} |`).join('\n')}
${r.pages.flatMap((p) => p.notes.map((n) => `\n- Note for ${p.url}: ${n}`)).join('')}
`;
}

function html(r, out) {
  const { fails, practice, review } = split(r), ok = r.pages.filter((p) => p.ok);
  const pic = (f) => (f && existsSync(join(out, f)) ? `data:image/jpeg;base64,${readFileSync(join(out, f)).toString('base64')}` : null);
  const swatch = (c) => `<span aria-hidden="true" class="sw" style="background:${esc(c)}"></span><code>${esc(c)}</code>`;
  const card = (f) => `<article class="card ${f.status} ${f.impact}" id="${f.id}">
<h3><span class="id">${f.id}</span> ${esc(f.title)}</h3>
<p class="meta"><strong class="tag">${f.status === 'fail' ? f.impact : 'review'}</strong> ${f.sc.length ? 'WCAG ' + f.sc.map((id) => `<a href="#c${id.replace(/\./g, '-')}">${id}</a>`).join(', ') : esc(scText(f))} · ${plural(f.nodes.length, 'element')} on ${plural(f.pages.length, 'page')}${f.view === 'desktop' ? '' : ` · ${esc(f.view)}`}</p>
${f.who.length ? `<p><strong>Affects:</strong> ${esc(who(f.who))}.</p>` : ''}
${f.fix ? `<p><strong>Fix:</strong> ${esc(f.fix)}</p>` : ''}
<details><summary>Where it is: ${esc(f.title.toLowerCase())}, ${plural(f.nodes.length, 'element')}</summary><ul class="nodes">${f.nodes.slice(0, 25).map((n) => `<li><p>${esc(n.note)}${n.colour ? ` ${esc(colourText(n.colour))}` : ''}</p>${n.html ? `<pre tabindex="0" role="region" aria-label="Code for ${f.id}"><code>${esc(n.html)}</code></pre>` : ''}<p class="where"><code>${esc(n.target)}</code> on ${esc(n.page)}</p></li>`).join('')}</ul>${f.nodes.length > 25 ? `<p>${f.nodes.length - 25} more in findings.json.</p>` : ''}${f.help ? `<p><a href="${esc(f.help)}">Rule reference for ${f.id}</a></p>` : ''}</details>
</article>`;
  const first = ok[0]?.images_out ?? {};
  const figs = Object.entries(VISION).map(([k, [t, d]]) => { const s = pic(first[k]); return s && `<figure><img src="${s}" alt="First page of the audit, simulated: ${esc(t.toLowerCase())}." width="1280" height="800"><figcaption><strong>${esc(t)}.</strong> ${esc(d)}</figcaption></figure>`; }).filter(Boolean).join('');
  const focus = pic(first['focus-order']), badColours = r.colours.filter((c) => !c.pass), someColours = [...badColours, ...r.colours.filter((c) => c.pass)].slice(0, 30);
  const mark = { fails: '✕', 'needs review': '?', 'no automated failures': '○', 'manual check only': '✎', 'not tested': '–' };
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Accessibility audit: ${esc(r.pages[0]?.url)}</title>
<style>
:root{color-scheme:light dark;--bg:#fbfbf9;--ink:#1b1f23;--soft:#50575e;--line:#7a828a;--hair:#d5d8d6;--panel:#fff;--link:#0b4f8a;--bad:#a3161c;--warn:#7a4a00;--code:#f0f1ee;--mark:#0b4f8a}
@media (prefers-color-scheme:dark){:root{--bg:#14171a;--ink:#eceeef;--soft:#b4bbc1;--line:#8b949c;--hair:#363c42;--panel:#1c2024;--link:#8cc4f5;--bad:#ff9d97;--warn:#f2c078;--code:#262b30;--mark:#8cc4f5}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.6 system-ui,sans-serif}
.wrap{max-width:62rem;margin:auto;padding:0 1.25rem 4rem}a{color:var(--link)}
:focus-visible{outline:3px solid var(--mark);outline-offset:2px}
.skip{position:absolute;left:1rem;top:-6rem;background:var(--panel);padding:.75rem 1rem;z-index:2}.skip:focus{top:1rem}
h1{font-size:clamp(1.75rem,4vw,2.5rem);line-height:1.15;margin:2.5rem 0 .5rem;overflow-wrap:anywhere}h2{font-size:1.5rem;margin:3rem 0 .75rem;line-height:1.25}h3{font-size:1.125rem;margin:0 0 .25rem;line-height:1.4}
p,li{max-width:70ch;overflow-wrap:anywhere}.lede{color:var(--soft)}nav ul{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;list-style:none;padding:0}nav a{display:inline-block;padding:.35rem 0}
dl.sum{display:grid;grid-template-columns:repeat(auto-fit,minmax(9.5rem,1fr));gap:1px;background:var(--hair);border:1px solid var(--hair);margin:1.5rem 0}dl.sum div{background:var(--panel);padding:1rem;display:flex;flex-direction:column-reverse;justify-content:flex-end}dt{color:var(--soft);font-size:.9375rem;line-height:1.35}dd{margin:0;font-size:2rem;font-weight:700;line-height:1.2;font-variant-numeric:tabular-nums}
.card{background:var(--panel);border:1px solid var(--hair);padding:1.25rem;margin:0 0 1rem;scroll-margin-top:1rem}.card p{margin:.4rem 0}.id{color:var(--soft);font-variant-numeric:tabular-nums}.meta{color:var(--soft)}
.tag{color:var(--bad);text-transform:capitalize}.review .tag{color:var(--warn)}
summary{cursor:pointer;padding:.5rem 0;color:var(--link)}.nodes{padding-left:1.2rem}.nodes li{margin-bottom:1rem}
code{font:.875rem/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere}pre{background:var(--code);padding:.75rem;overflow:auto;margin:.4rem 0}pre code{overflow-wrap:normal}.where{color:var(--soft)}
.scroll{overflow-x:auto;border:1px solid var(--hair);background:var(--panel)}table{border-collapse:collapse;width:100%}caption{text-align:left;padding:.75rem;color:var(--soft)}th,td{text-align:left;vertical-align:top;padding:.6rem .75rem;border-top:1px solid var(--hair)}td.n{font-variant-numeric:tabular-nums;white-space:nowrap}
.r-fails{color:var(--bad);font-weight:700}.r-needs{color:var(--warn);font-weight:700}td code{overflow-wrap:normal;white-space:nowrap}.sw{display:inline-block;width:1.25rem;height:1.25rem;border:1px solid var(--line);vertical-align:-.3rem;margin-right:.4rem}
.figs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:1.5rem 1.25rem}figure{margin:0}img{max-width:100%;height:auto;display:block;border:1px solid var(--hair)}figcaption{padding-top:.5rem;color:var(--soft)}
.note{border:1px solid var(--line);padding:1rem 1.25rem;background:var(--panel)}
@media print{.skip,nav{display:none}.card{break-inside:avoid}}
</style></head><body>
<a class="skip" href="#main">Skip to results</a>
<div class="wrap"><header><h1>Accessibility audit</h1>
<p class="lede">${r.pages.length === 1 ? esc(r.pages[0].url) : `${r.pages.length} pages, starting at ${esc(r.pages[0]?.url)}`}. Tested against ${esc(r.standard)} on ${esc(new Date(r.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }))} with ${esc(r.engine)} and ${esc(r.tool)} ${esc(r.version)}.</p>
<nav aria-label="Report sections"><ul><li><a href="#fails">Failures</a></li><li><a href="#review">Review by hand</a></li><li><a href="#criteria">WCAG criteria</a></li><li><a href="#colour">Colour</a></li><li><a href="#focus">Focus order</a></li><li><a href="#pages">Pages</a></li></ul></nav></header>
<main id="main" tabindex="-1">
<dl class="sum"><div><dt>WCAG failures, grouped by cause</dt><dd>${fails.length}</dd></div><div><dt>of ${r.criteria.length} criteria fail</dt><dd>${count(r, 'fails')}</dd></div><div><dt>items to review by hand</dt><dd>${review.length}</dd></div><div><dt>criteria that need a person</dt><dd>${count(r, 'needs review') + count(r, 'manual check only')}</dd></div><div><dt>${ok.length === 1 ? 'page' : 'pages'} audited</dt><dd>${ok.length}</dd></div></dl>
<p class="note"><strong>This is not a conformance certificate.</strong> Software can find failures but cannot prove there are none. A criterion with no automated failures still needs the manual check listed beside it.</p>
<section aria-labelledby="fails"><h2 id="fails">Failures to fix</h2>${fails.map(card).join('') || '<p>No WCAG failures were found automatically. Work through the manual checks next.</p>'}
${practice.length ? `<h2 id="practice">Good practice</h2><p>These do not fail WCAG but still get in people’s way.</p>${practice.map(card).join('')}` : ''}</section>
<section aria-labelledby="review"><h2 id="review">Review by hand</h2><p>The tool found something worth a look but cannot judge it alone.</p>${review.map(card).join('') || '<p>Nothing flagged.</p>'}</section>
<section aria-labelledby="criteria"><h2 id="criteria">Every criterion in scope</h2><div class="scroll" tabindex="0" role="region" aria-label="WCAG criteria table"><table><caption>${esc(r.standard)}: ${r.criteria.length} criteria</caption><thead><tr><th scope="col">Criterion</th><th scope="col">Level</th><th scope="col">Result</th><th scope="col">How to check by hand</th></tr></thead><tbody>${r.criteria.map((c) => `<tr id="c${c.id.replace(/\./g, '-')}"><th scope="row"><a href="https://www.w3.org/WAI/WCAG22/Understanding/${c.slug}.html">${c.id} ${esc(c.name)}</a></th><td>${c.level}</td><td class="r-${c.result.split(' ')[0]}"><span aria-hidden="true">${mark[c.result]} </span>${esc(c.result[0].toUpperCase() + c.result.slice(1))}${c.findings.length ? `<br>${c.findings.map((i) => `<a href="#${i}">${i}</a>`).join(', ')}` : ''}</td><td>${esc(c.test)}</td></tr>`).join('')}</tbody></table></div></section>
<section aria-labelledby="colour"><h2 id="colour">Colour</h2>
${someColours.length ? `<div class="scroll" tabindex="0" role="region" aria-label="Colour pairs table"><table><caption>Text and background pairs in use, lowest contrast first${r.colours.length > 30 ? ` (30 of ${r.colours.length})` : ''}</caption><thead><tr><th scope="col">Text</th><th scope="col">Background</th><th scope="col">Contrast</th><th scope="col">Result</th><th scope="col">Uses</th></tr></thead><tbody>${someColours.map((c) => `<tr><td>${swatch(c.text)}</td><td>${swatch(c.background)}</td><td class="n">${c.ratio.toFixed(2)}:1</td><td>${c.pass ? `Passes ${c.need}:1` : `<span class="r-fails">Fails ${c.need}:1.</span> ${esc(colourText(c.fix))}`}</td><td class="n">${c.uses}</td></tr>`).join('')}</tbody></table></div>` : '<p>No text and background pairs could be measured.</p>'}
${r.clashes.length ? `<h3 style="margin-top:2rem">Colours that look alike to some people</h3><p>Do not rely on colour alone to separate these.</p><ul>${r.clashes.slice(0, 12).map((c) => `<li>${swatch(c.a)} and ${swatch(c.b)} with ${esc(c.type)}</li>`).join('')}</ul>` : ''}
${figs ? `<h3 style="margin-top:2rem">How the first page looks to different people</h3><p>Simulations are estimates. They help you spot problems, and they do not replace testing with people.</p><div class="figs">${figs}</div>` : ''}</section>
<section aria-labelledby="focus"><h2 id="focus">Focus order on the first page</h2>${focus ? `<p>Follow the numbers. They should run in reading order and skip nothing you can click.</p><img src="${focus}" alt="First page with each keyboard stop outlined and numbered. The same list follows as text."><details><summary>Focus order as text, ${plural(ok[0].focusOrder.length, 'stop')}</summary><ol>${ok[0].focusOrder.map((f) => `<li><code>${esc(f.html.slice(0, 160))}</code></li>`).join('')}</ol></details>` : '<p>Nothing on the page took keyboard focus.</p>'}</section>
<section aria-labelledby="pages"><h2 id="pages">Pages</h2><ul>${r.pages.map((p) => `<li>${esc(p.url)}${p.title ? `: ${esc(p.title)}` : ''}${p.error ? ` <strong class="r-fails">Not audited. ${esc(p.error)}</strong>` : ''}${p.notes.length ? `<ul>${p.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}</li>`).join('')}</ul></section>
</main></div></body></html>`;
}
