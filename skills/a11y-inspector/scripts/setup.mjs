#!/usr/bin/env node
// One-time setup. Installs the two libraries the audit needs into a cache folder, never into your project.
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { loadDeps, installDeps, launch, CACHE } from './lib/deps.mjs';

let { deps, missing } = loadDeps();
if (missing.length) {
  console.log(`Installing ${missing.join(' and ')} into ${CACHE}`);
  if (!installDeps()) { console.error('npm install failed. Check the network, then run this again.'); process.exit(1); }
  ({ deps, missing } = loadDeps());
  if (missing.length) { console.error(`Still missing: ${missing.join(', ')}`); process.exit(1); }
}
console.log(`axe-core ${deps['axe-core'].version}, playwright-core ${deps['playwright-core'].version}`);
const { chromium } = deps['playwright-core'].mod;
let browser = await launch(chromium).catch(() => null);
if (!browser) {
  console.log('No browser found. Downloading Chromium (about 150 MB).');
  spawnSync(process.execPath, [join(dirname(deps['playwright-core'].path), 'cli.js'), 'install', 'chromium'], { stdio: 'inherit' });
  browser = await launch(chromium).catch((e) => { console.error(`${e.message}\n${e.cause?.message?.split('\n')[0] ?? ''}\nInstall Chrome or set CHROME_PATH to a Chromium browser. On Linux, missing system libraries can also cause this.`); process.exit(1); });
}
console.log(`Browser ready: Chromium ${browser.version()}`);
await browser.close();
