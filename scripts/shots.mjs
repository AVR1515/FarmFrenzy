import { chromium } from 'playwright';
const b = await chromium.launch(); 
const sizes = { ipad: [1180, 820], iphone: [852, 393], desktop: [1366, 768] };
for (const [n, [w, h]] of Object.entries(sizes)) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
  await p.goto('http://localhost:4173/');
  await p.waitForTimeout(500);
  // plantar pasto y esperar producción
  for (const [x, y] of [[400,300],[520,420],[640,350],[300,480]]) { await p.mouse.click(x * w / 1280, y * h / 720 * (n==='desktop'?1:1)); }
  await p.waitForTimeout(9000);
  await p.screenshot({ path: `shots/${n}.png` });
  if (n === 'ipad') { console.log(JSON.stringify(await p.evaluate(() => ({eggs: __game.eggs.length, coins: __game.coins})))); 
    console.log('sw', await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)); }
}
await b.close();
