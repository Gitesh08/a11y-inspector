// Finds axe-core, playwright-core and a Chromium browser without touching the audited project.
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

export const CACHE = process.env.A11Y_INSPECTOR_CACHE || join(process.env.XDG_CACHE_HOME || join(homedir(), '.cache'), 'a11y-inspector');
const WANT = { 'axe-core': '^4.10.0', 'playwright-core': '^1.48.0' };

function tryRequire(name) {
  // Own cache first, so results do not change with whatever version a project happens to have.
  for (const from of [join(CACHE, 'x.js'), import.meta.url, join(process.cwd(), 'x.js')]) {
    try { const r = createRequire(from); return { mod: r(name), version: r(`${name}/package.json`).version, path: r.resolve(`${name}/package.json`) }; } catch { /* next place */ }
  }
  return null;
}
export function loadDeps() {
  const out = {}, missing = [];
  for (const name of Object.keys(WANT)) { const d = tryRequire(name); d ? (out[name] = d) : missing.push(name); }
  return { deps: out, missing };
}
export function installDeps() {
  mkdirSync(CACHE, { recursive: true });
  if (!existsSync(join(CACHE, 'package.json'))) writeFileSync(join(CACHE, 'package.json'), JSON.stringify({ private: true, name: 'a11y-inspector-cache' }));
  const win = process.platform === 'win32';
  const run = spawnSync(win ? 'npm.cmd' : 'npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', ...Object.entries(WANT).map(([n, v]) => `${n}@${v}`)], { cwd: CACHE, stdio: 'inherit', shell: win, env: { ...process.env, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1' } });
  return run.status === 0;
}
/** Starts whichever Chromium is available: CHROME_PATH, Playwright's own, then installed Chrome or Edge. */
export async function launch(chromium, extra = {}) {
  const tries = [];
  if (process.env.CHROME_PATH) tries.push({ executablePath: process.env.CHROME_PATH });
  tries.push({}, { channel: 'chrome' }, { channel: 'msedge' }, { channel: 'chromium' });
  let last;
  for (const t of tries) { try { return await chromium.launch({ headless: true, ...t, ...extra }); } catch (e) { last = e; } }
  const err = new Error('No Chromium browser could be started. Run: node setup.mjs'); err.cause = last; throw err;
}
