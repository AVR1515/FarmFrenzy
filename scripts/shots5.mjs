import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.waitForTimeout(600);
await p.evaluate(() => { __start(20); const L = __app.level; L.hintT = 0; L.coins = 2500; }); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/20-hud-nivel20.png' });
await b.close(); console.log(errs.join('\n') || 'no errors');
