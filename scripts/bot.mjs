// Bot de QA: juega los niveles en orden como un jugador "competente pero no perfecto" para validar metas y tiempos.
import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.goto('http://localhost:4173/'); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(400);
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const out = [];
for (let id = 1; id <= 20; id++) {
  if (only && !only.includes(id)) continue;
  const r = await p.evaluate((id) => {
    __start(id); const L = __app.level; L.hintT = 0; const def = L.def;
    const FACT = { bakery: [1168, 235], dairy: [1168, 375], loom: [1168, 515] };
    const COST = { hen: 100, cow: 250, sheep: 400, pig: 600, goat: 500 }, CAP = { hen: 7, cow: 5, sheep: 5, pig: 3, goat: 3 };
    const VAL = { hen: 10 / 13, cow: 30 / 20, sheep: 50 / 24, pig: 90 / 28, goat: 65 / 22 };
    const PRICE = { egg: 10, milk: 30, wool: 50, cake: 35, cheese: 85, cloth: 140, truffle: 90, honey: 45, gmilk: 65 };
    const SIZE = { egg: 1, milk: 2, wool: 3, cake: 2, cheese: 3, cloth: 4, truffle: 3, honey: 2, gmilk: 2 };
    const UPS = [['well', 1], ['truck', 1], ['warehouse', 1], ['well', 2], ['truck', 2], ['warehouse', 2]];
    let bt = 0, lost0 = 0;
    const upl = k => (JSON.parse(localStorage.getItem('granjita.save.v1') || '{}').up || {})[k] || 0;
    const bot = () => {
      for (const it of [...L.items]) if (it.fly === 0 && it.age > 0.4) L.tap(it.x, it.y - 6);
      for (const c of [...L.crates]) L.tap(c.x, c.y - 20);
      for (const c of [...L.cages]) L.tap(c.x, c.y - 40);
      for (const q of [...L.preds]) if (!q.leaving && q.t > 1.5) L.tap(q.x, q.y - 30);
      const need = L.animals.length * 1.3 + 1, free = L.tufts.filter(g => !g.claimed).length;
      if (!L.refilling && L.water < 1) L.tap(640, 175);
      else if (!L.refilling && L.water >= 1 && free < need && L.animals.length) { const a = L.animals[Math.floor(Math.random() * L.animals.length)]; L.tap(a.x + 15, a.y + 12); }
      for (const f of Object.values(L.fac)) if (f) L.tap(FACT[f.kind][0], FACT[f.kind][1] - 20);
      if (L.truck.st === 'idle') {
        const keep = { egg: L.fac.bakery ? 2 : 0, milk: L.fac.dairy ? 2 : 0, wool: L.fac.loom ? 2 : 0 };
        L.stage = {}; let room = L.truckCap;
        for (const k of Object.keys(L.stock)) { const n = Math.min(L.stock[k] - (keep[k] || 0), Math.floor(room / SIZE[k])); if (n > 0) { L.stage[k] = n; room -= n * SIZE[k]; } }
        const su = L.stagedUnits(); if (su >= Math.min(12, L.truckCap * 0.4) || (L.units() >= L.stockCap * 0.7 && su > 0)) L.send();
      }
      // compras de animales
      const counts = { hen: 0, cow: 0, sheep: 0, pig: 0 }; for (const a of L.animals) counts[a.kind]++;
      const cands = def.animals.filter(k => counts[k] < CAP[k] && L.animals.length < 16).sort((a, b) => VAL[b] / COST[b] - VAL[a] / COST[a]);
      const coinGoal = def.goals.coins, late = coinGoal && L.coins > coinGoal * 0.55;
      if (!late) for (const k of cands) { if (L.coins >= COST[k] + 20) { L.buyAnimal(k); break; } }
      for (const pet of def.pets) if (!L.pets.some(x => x.kind === pet) && L.coins >= 260 && (pet === 'cat' || def.preds.length)) L.buyPet(pet);
      for (const [k, lv] of UPS) { if (upl(k) < lv && (k !== 'truck' || L.t > 60) && L.coins > 150 * lv + 260 + (k === 'warehouse' ? 40 : 0)) { L.upgrade(k); break; } }
      for (const f of Object.values(L.fac)) if (f && upl(f.kind) < 1 && L.coins > 520) { L.upgrade(f.kind); break; }
    };
    let guard = 0;
    while (L.state === 'play' && L.t < 1800 && guard++ < 40000) { L.update(0.1); bt += 0.1; if (bt >= 0.5) { bt = 0; bot(); } }
    return { id, state: L.state, t: Math.round(L.t), medal: L.medal, coins: L.coins, animals: L.animals.length, sold: L.sold, goals: def.goals, medals: def.medals };
  }, id);
  out.push(r); console.log(JSON.stringify({ id: r.id, state: r.state, t: r.t, medal: r.medal, coins: r.coins, animals: r.animals, medals: r.medals }));
  if (r.state !== 'win') { await p.evaluate((id) => { const s = JSON.parse(localStorage.getItem('granjita.save.v1')); s.unlocked = Math.max(s.unlocked, id + 1); localStorage.setItem('granjita.save.v1', JSON.stringify(s)); }, id); }
}
import { writeFileSync } from 'node:fs'; if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(out)); await b.close(); console.log(errs.join('\n') || 'no errors');
