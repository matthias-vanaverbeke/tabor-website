// Retakes the chooser screenshots in public/media/ontwerpen/: the first screen of each design's home page,
// on a 1440×900 desktop and a 390×844 phone.
// Usage: npm run build && npx astro preview --port 4398, then in a second terminal: npm run shots (or name designs: npm run shots -- gazet)
// Needs Google Chrome (set CHROME to its path when it is not in the default macOS place).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const out = join(root, 'public/media/ontwerpen');
const base = process.env.BASE ?? 'http://127.0.0.1:4398/tabor-website';
const chromePath = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const slugs = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(join(root, 'src/designs'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const profile = mkdtempSync(join(tmpdir(), 'tabor-shots-'));
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 40 && !target; i++) {
  await sleep(250);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {}
}
if (!target) throw new Error('Chrome did not start');
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); } };
const send = (method, params = {}) => new Promise((r) => { pending.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });

const sizes = [
  { suffix: '', width: 1440, height: 900, mobile: false },
  { suffix: '-phone', width: 390, height: 844, mobile: true },
];
for (const size of sizes) {
  await send('Emulation.setDeviceMetricsOverride', { width: size.width, height: size.height, deviceScaleFactor: 1, mobile: size.mobile });
  for (const slug of slugs) {
    await send('Page.navigate', { url: `${base}/${slug}/` });
    await sleep(2500);
    await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
    const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
    const file = join(out, `${slug}${size.suffix}.jpg`);
    writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log('wrote', file);
  }
}
ws.close();
chrome.kill();
await sleep(1000);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
