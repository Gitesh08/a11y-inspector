// Rebuilds references/wcag22.md from data/wcag22.json so the guide and the report never disagree.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../skills/a11y-inspector/', import.meta.url);
const sc = JSON.parse(readFileSync(new URL('data/wcag22.json', root), 'utf8'));
const names = { 1: 'Perceivable', 2: 'Operable', 3: 'Understandable', 4: 'Robust' };
const row = (c) => `### ${c.id} ${c.name} (${c.level}${c.since === '2.2' ? ', new in 2.2' : ''})\n\n${c.plain}\n\n- **Check by hand:** ${c.test}\n- **Matters most for:** ${c.who.join(', ')}\n- [W3C explanation](https://www.w3.org/WAI/WCAG22/Understanding/${c.slug}.html)\n`;
const core = sc.filter((c) => c.level !== 'AAA');
const aaa = sc.filter((c) => c.level === 'AAA');
let md = `# WCAG 2.2 in plain words

All ${sc.length} success criteria: ${core.length} at A and AA (the usual target) and ${aaa.length} at AAA (use where they help; W3C does not recommend AAA as a policy for whole sites). This is a plain-language aid, not the standard. When a decision is close, follow the W3C link.

4.1.1 Parsing was removed in WCAG 2.2, so do not report it against 2.2.

Generated from \`data/wcag22.json\` by \`tools/build-wcag-md.mjs\`. To jump to one criterion, search for its number.

`;
for (const p of [1, 2, 3, 4]) md += `## ${p}. ${names[p]}: levels A and AA\n\n` + core.filter((c) => c.id[0] == p).map(row).join('\n') + '\n';
md += '## Level AAA in brief\n\n| Criterion | What it asks | Check |\n| --- | --- | --- |\n' + aaa.map((c) => `| ${c.id} ${c.name} | ${c.plain} | ${c.test} |`).join('\n') + '\n';
writeFileSync(new URL('references/wcag22.md', root), md);
console.log(`wrote references/wcag22.md (${sc.length} criteria)`);
