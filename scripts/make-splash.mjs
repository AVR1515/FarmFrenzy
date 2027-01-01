import { chromium } from 'playwright'; import { mkdirSync, readFileSync } from 'node:fs';
const sizes = [[1290,2796,3],[1179,2556,3],[1170,2532,3],[1284,2778,3],[1125,2436,3],[828,1792,2],[1640,2360,2],[1668,2388,2],[2048,2732,2],[1620,2160,2],[1488,2266,2]];
const icon = 'data:image/png;base64,' + readFileSync('public/icons/icon-512.png').toString('base64');
mkdirSync('public/splash', { recursive: true });
const b = await chromium.launch(); const links = [];
for (const [w, h, f] of sizes) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:radial-gradient(circle at 50% 40%,#7fc96a,#2f6b2b);display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif"><img src="${icon}" style="width:${Math.min(w,h)*0.3}px;border-radius:22%"><div style="color:#fff3c4;font-weight:900;font-size:${Math.min(w,h)*0.07}px;margin-top:${h*0.02}px;text-shadow:0 4px 0 #6b3d14">Granjita Express</div></body>`);
  await p.screenshot({ path: `public/splash/s-${w}x${h}.jpg`, type: 'jpeg', quality: 60 }); await p.close();
  links.push(`<link rel="apple-touch-startup-image" href="splash/s-${w}x${h}.jpg" media="(device-width: ${w/f}px) and (device-height: ${h/f}px) and (-webkit-device-pixel-ratio: ${f}) and (orientation: portrait)">`);
  links.push(`<link rel="apple-touch-startup-image" href="splash/s-${h}x${w}.jpg" media="(device-width: ${w/f}px) and (device-height: ${h/f}px) and (-webkit-device-pixel-ratio: ${f}) and (orientation: landscape)">`);
  const q = await b.newPage({ viewport: { width: h, height: w } });
  await q.setContent(`<body style="margin:0;background:radial-gradient(circle at 50% 40%,#7fc96a,#2f6b2b);display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif"><img src="${icon}" style="width:${Math.min(w,h)*0.3}px;border-radius:22%"><div style="color:#fff3c4;font-weight:900;font-size:${Math.min(w,h)*0.07}px;margin-top:${w*0.02}px;text-shadow:0 4px 0 #6b3d14">Granjita Express</div></body>`);
  await q.screenshot({ path: `public/splash/s-${h}x${w}.jpg`, type: 'jpeg', quality: 60 }); await q.close();
}
await b.close(); console.log(links.join('\n'));
