import { chromium } from 'playwright';
const b = await chromium.launch();
const errs = [];
async function run(name, vp, save) {
  const p = await b.newPage({ viewport: vp }); p.on('pageerror', e => errs.push(name + ': ' + e)); p.on('console', m => m.type() === 'error' && errs.push(name + ': ' + m.text()));
  await p.goto('http://localhost:4173/');
  if (save) { await p.evaluate(s => localStorage.setItem('granjita.save.v1', JSON.stringify(s)), save); await p.reload(); }
  await p.waitForTimeout(500);
  const shot = async n => { await p.waitForTimeout(250); await p.screenshot({ path: `shots/sweep/${name}-${n}.png` }); };
  const ev = f => p.evaluate(f);
  await shot('01-title'); await p.evaluate(() => { __app.scr = 'map'; __app.fade = 0; }); await ev(() => { __app.scr = 'title'; }); await ev(() => { __start(1); }); 
  await ev(() => { const L = __app.level; L.hintT = 12; }); await shot('02-nivel1-hint');
  return p;
}
const fresh = await run('fresh', { width: 1280, height: 720 }, null);
await fresh.evaluate(() => { __app.level = null; __app.scr = 'map'; }); await fresh.waitForTimeout(500); await fresh.screenshot({ path: 'shots/sweep/fresh-03-map.png' });
await fresh.evaluate(() => { __app.sel = 1; }); await fresh.waitForTimeout(300); await fresh.screenshot({ path: 'shots/sweep/fresh-04-card.png' });
await fresh.evaluate(() => { __app.sel = 0; __start(1); const L = __app.level; L.hintT = 0; L.panel = { k: 'sell' }; }); await fresh.waitForTimeout(300); await fresh.screenshot({ path: 'shots/sweep/fresh-05-sell.png' });
await fresh.evaluate(() => { const L = __app.level; L.panel = { k: 'up', t: 'well' }; }); await fresh.waitForTimeout(300); await fresh.screenshot({ path: 'shots/sweep/fresh-06-up.png' });
await fresh.evaluate(() => { const L = __app.level; L.panel = null; L.paused = true; }); await fresh.waitForTimeout(300); await fresh.screenshot({ path: 'shots/sweep/fresh-07-pause.png' });
await fresh.evaluate(() => { const L = __app.level; L.paused = false; L.coins = 9999; L.sold.egg = 99; L.update(0.05); }); await fresh.waitForTimeout(400); await fresh.screenshot({ path: 'shots/sweep/fresh-08-win.png' });
await fresh.evaluate(() => { __start(2); const L = __app.level; L.animals.length = 0; L.coins = 0; L.hintT = 0; for (let i = 0; i < 4; i++) L.update(0.05); }); await fresh.waitForTimeout(400); await fresh.screenshot({ path: 'shots/sweep/fresh-09-lose.png' });
const late = await run('late', { width: 1280, height: 720 }, { unlocked: 20, medals: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, 1 + (i % 3)])), up: { well: 2, truck: 1, bakery: 1 }, sound: true, music: true, daily: new Date().toDateString(), bonus: 0, stats: { caught: 6, bears: 1, honey: 25, crates: 2, upgrades: 4, bestEndless: 2500 }, ach: {} });
await late.evaluate(() => { __app.level = null; __app.scr = 'map'; }); await late.waitForTimeout(400); await late.screenshot({ path: 'shots/sweep/late-03-map.png' });
for (const lv of [8, 11, 15, 20]) { await late.evaluate(lv => { __start(lv); const L = __app.level; L.hintT = 0; L.coins = 2000; for (let i = 0; i < 700; i++) L.update(0.05); L.predT = 0.01; for (let i = 0; i < 90; i++) L.update(0.05); }, lv); await late.waitForTimeout(350); await late.screenshot({ path: `shots/sweep/late-lvl${lv}.png` }); }
await late.evaluate(() => { __app.scr = 'ach'; }); await late.waitForTimeout(400); await late.screenshot({ path: 'shots/sweep/late-ach.png' });
await late.evaluate(() => { __app.scr = 'album'; }); await late.waitForTimeout(400); await late.screenshot({ path: 'shots/sweep/late-album.png' });
await late.evaluate(() => { __app.scr = 'play'; __app.level = null; }); 
await late.evaluate(() => { __start(0 + 12); });
const phone = await b.newPage({ viewport: { width: 852, height: 393 } }); phone.on('pageerror', e => errs.push('phone: ' + e));
await phone.goto('http://localhost:4173/'); await phone.waitForTimeout(500); await phone.screenshot({ path: 'shots/sweep/phone-title.png' });
await phone.evaluate(() => { __start(5); const L = __app.level; L.hintT = 0; for (let i = 0; i < 200; i++) L.update(0.05); }); await phone.waitForTimeout(300); await phone.screenshot({ path: 'shots/sweep/phone-lvl.png' });
const port = await b.newPage({ viewport: { width: 393, height: 852 } }); await port.goto('http://localhost:4173/'); await port.waitForTimeout(500); await port.screenshot({ path: 'shots/sweep/phone-portrait.png' });
const ipad = await b.newPage({ viewport: { width: 1180, height: 820 } }); await ipad.goto('http://localhost:4173/'); await ipad.waitForTimeout(500);
await ipad.evaluate(() => { __start(10); const L = __app.level; L.hintT = 0; L.coins = 2000; for (let i = 0; i < 500; i++) L.update(0.05); }); await ipad.waitForTimeout(300); await ipad.screenshot({ path: 'shots/sweep/ipad-lvl.png' });
await b.close(); console.log(errs.join('\n') || 'no errors');
