import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs=[]; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.evaluate(() => { localStorage.setItem('granjita.save.v1', JSON.stringify({ unlocked: 20, medals: {}, up: {}, sound:false, music:false, daily:new Date().toDateString(), bonus:0, stats:{}, ach:{} })); }); await p.reload(); await p.waitForTimeout(500);
await p.evaluate(() => { __start(7); const L = __app.level; L.hintT=0; L.preds.push({id:999,kind:'fox',x:400,y:420,dir:1,hits:0,stun:0,target:null,t:3,leaving:false,dogT:0}); L.items.push({id:998,kind:'egg',x:700,y:430,age:0,pop:1,fly:0,fx:0,fy:0}); for(let i=0;i<10;i++) L.update(0.1); }); await p.waitForTimeout(200); await p.screenshot({ path: 'shots/fox.png' });
await b.close(); console.log(errs.join('\n')||'no errors');
