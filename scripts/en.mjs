import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs=[]; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.evaluate(() => { localStorage.clear(); localStorage.setItem('granjita.save.v1', JSON.stringify({ lang:'en', unlocked: 9, medals: {1:3,2:2}, up:{}, sound:false, music:false, daily:new Date().toDateString(), bonus:0, stats:{}, ach:{} })); }); await p.reload(); await p.waitForTimeout(500);
await p.screenshot({ path: 'shots/en-title.png' });
await p.evaluate(() => { __app.scr = 'map'; __app.sel = 4; }); await p.waitForTimeout(500); await p.screenshot({ path: 'shots/en-card.png' });
await p.evaluate(() => { __app.sel = 0; __start(7); __app.level.hintT = 0; __app.level.coins = 900; __app.level.panel = { k: 'sell' }; }); await p.waitForTimeout(400); await p.screenshot({ path: 'shots/en-sell.png' });
await b.close(); console.log(errs.join('\n') || 'no errors');
