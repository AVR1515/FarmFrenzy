import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs=[]; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.evaluate(() => { localStorage.setItem('granjita.save.v1', JSON.stringify({ unlocked: 25, medals: {1:3,2:3,3:2}, up: {}, sound:false, music:false, daily:new Date().toDateString(), bonus:0, stats:{}, ach:{} })); }); await p.reload(); await p.waitForTimeout(500);
await p.evaluate(() => { __app.scr='map'; __app.level=null; }); await p.waitForTimeout(300);
await p.evaluate(() => { window.__cam ? 0 : 0; }); 
await p.keyboard.press('End'); await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/ep5-map.png' });
await p.evaluate(() => { __start(22); const L=__app.level; L.hintT=0; L.coins=2000; for(let i=0;i<300;i++) L.update(0.1); }); await p.waitForTimeout(300); await p.screenshot({ path: 'shots/ep5-lvl.png' });
await p.evaluate(() => { __app.scr='album'; __app.level=null; }); await p.waitForTimeout(1500); await p.screenshot({ path: 'shots/ep5-album.png' });
await b.close(); console.log(errs.join('\n')||'no errors');
