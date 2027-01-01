import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs=[]; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.evaluate(() => { localStorage.setItem('granjita.save.v1', JSON.stringify({ unlocked: 20, medals: {}, up: {}, sound:false, music:false, daily:new Date().toDateString(), bonus:0, stats:{}, ach:{} })); }); await p.reload(); await p.waitForTimeout(500);
await p.evaluate(() => { __start(19); const L = __app.level; L.hintT=0; L.coins=3000; for (let i=0;i<4;i++) L.buyAnimal('goat'); for (let i=0;i<300;i++) L.update(0.1); L.predT=0.01; for (let i=0;i<60;i++) L.update(0.1); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/new-lvl19.png' });
await p.evaluate(() => { const L=__app.level; L.usePU('cage'); L.usePU('harvest'); L.usePU('rain'); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/new-pu.png' });
await p.evaluate(() => { const L=__app.level; L.stock.gmilk=3; L.panel={k:'sell'}; }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/new-sell.png' });
await b.close(); console.log(errs.join('\n')||'no errors');
