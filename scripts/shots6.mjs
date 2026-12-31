import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:4173/'); await p.waitForTimeout(500);
await p.evaluate(() => { const s = { unlocked: 9, medals: { 1: 3, 2: 3, 3: 2, 4: 1, 5: 3, 6: 2, 7: 3, 8: 1 }, up: {}, sound: true, music: true, daily: new Date().toDateString(), bonus: 0, stats: { crates: 1, honey: 3 }, ach: { s_crate: true } }; localStorage.setItem('granjita.save.v1', JSON.stringify(s)); });
await p.reload(); await p.waitForTimeout(500);
const shot = async n => { await p.waitForTimeout(350); await p.screenshot({ path: `shots/${n}.png` }); };
await shot('21-titulo');
await p.mouse.click(640, 360); await p.waitForTimeout(500); await shot('22-mapa-nuevo');
// arrastrar el mapa a la izquierda
await p.mouse.move(900, 330); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(900 - i * 55, 330); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(900); await shot('23-mapa-arrastrado');
console.log('cam', await p.evaluate(() => 'ok'));
// tocar un nivel
await p.evaluate(() => { __app.sel = 9; }); await shot('24-tarjeta-nivel');
await p.evaluate(() => { __app.sel = 0; __app.back = 'map'; __app.scr = 'album'; }); await shot('25-album');
await p.evaluate(() => { __app.scr = 'ach'; }); await shot('26-logros');
await p.evaluate(() => { __start(4); const L = __app.level; L.stock.egg = 6; L.hintT = 0; }); await shot('27-tutorial-fabrica');
await p.evaluate(() => { __start(5); const L = __app.level; L.predT = 0.01; L.coins = 400; }); await p.waitForTimeout(100);
await p.evaluate(() => { const L = __app.level; for (let i = 0; i < 160; i++) L.update(0.05); }); await shot('28-tutorial-lobo');
await b.close(); console.log(errs.join('\n') || 'no errors');
