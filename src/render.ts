import { C, W, H, TAU, rr, text, fmtTime } from './util';
import { Level, Animal } from './game';
import { PLURAL, PUPS, PU, LEVELS, ANIMALS, FACTORIES, POS, PRODUCTS, UPG, PET_COST, LevelDef, Prod, UpKey, PRED } from './data';
import { outlined, drawGoat, drawPig, drawHive, drawCrate, drawHen, drawCow, drawSheep, drawPred, drawDog, drawCat, drawCage, drawProduct, drawTuft, drawWell, drawBarn, drawTruck, drawFactory, makeGround, shadow } from './art';
import { save, upLevel } from './save';
import { audio } from './audio';
import { STICKERS } from './stickers';
import { drawSticker } from './stickers';
import { wood, paper, button, coin, icoBtn, chip, dim, hits, medal as medalFn } from './ui';

const grounds: HTMLCanvasElement[] = [];
export const ground = (t: number) => grounds[t] || (grounds[t] = makeGround(t));
const ICON: Record<string, Prod> = { hen: 'egg', cow: 'milk', sheep: 'wool', pig: 'truffle', goat: 'gmilk' };

export function renderLevel(c: C, L: Level, t: number, actions: { pause: () => void; next: () => void; retry: () => void; map: () => void }) {
  c.drawImage(ground(L.def.theme), 0, 0, W, H);
  type Drawable = { y: number; fn: () => void };
  const d: Drawable[] = [];
  for (const g of L.tufts) c.save(), drawTuft(c, g.x, g.y, g.grow, t), c.restore();
  d.push({ y: POS.well.y + 60, fn: () => drawWell(c, POS.well.x, POS.well.y, L.water, L.wellCap, L.refilling, t, L.wiggle) });
  if (L.def.hive) d.push({ y: POS.hive.y + 66, fn: () => drawHive(c, POS.hive.x, POS.hive.y, t) });
  for (const cr of L.crates) d.push({ y: cr.y, fn: () => drawCrate(c, cr.x, cr.y, t, cr.age) });
  d.push({ y: POS.warehouse.y, fn: () => drawBarn(c, POS.warehouse.x, POS.warehouse.y, L.units() / L.stockCap) });
  for (const f of Object.values(L.fac)) if (f) { const q = UPG[f.kind].levels[upLevel(f.kind)], T = [9, 7, 5, 3.5][upLevel(f.kind)]; d.push({ y: FACTORIES[f.kind].y + 50, fn: () => drawFactory(c, f.kind, FACTORIES[f.kind].x, FACTORIES[f.kind].y, t, f.queue > 0, f.prog / T, f.queue, q) }); }
  const load: Prod[] = []; for (const k of Object.keys(L.truck.load) as Prod[]) for (let i = 0; i < Math.min(2, L.truck.load[k] || 0); i++) load.push(k);
  d.push({ y: POS.park.y, fn: () => drawTruck(c, L.truck.x, POS.park.y, L.truck.st === 'back' ? -1 : 1, t, L.truck.st !== 'idle', load) });
  for (const a of L.animals) d.push({ y: a.y, fn: () => drawAnimal(c, a) });
  for (const p of L.preds) d.push({ y: p.y, fn: () => { outlined(c, p.x + (p.stun > 0 ? Math.sin(t * 60) * 3 : 0), p.y, 1.1, g => drawPred(g, p.kind, 0, 0, { dir: p.dir, t: p.t, walk: p.stun <= 0, eat: false, seed: 1 }));
    const need = PRED[p.kind].need; for (let i = 0; i < need; i++) { c.fillStyle = i < p.hits ? '#ff5a4a' : 'rgba(0,0,0,.4)'; c.beginPath(); c.arc(p.x - (need - 1) * 6 + i * 12, p.y - 92, 4, 0, TAU); c.fill(); } } });
  for (const g of L.cages) d.push({ y: g.y, fn: () => { drawCage(c, g.kind, g.x, g.y, g.t); const b = Math.sin(g.t * 5) * 4; c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(g.x, g.y - 130 + b); c.lineTo(g.x - 10, g.y - 146 + b); c.lineTo(g.x + 10, g.y - 146 + b); c.fill(); } });
  for (const p of L.pets) d.push({ y: p.y, fn: () => outlined(c, p.x, p.y, 1.25, g => (p.kind === 'dog' ? drawDog : drawCat)(g, 0, 0, { dir: p.dir, t: p.t, walk: Math.hypot(p.tx - p.x, p.ty - p.y) > 8, eat: false, seed: 1 })) });
  d.sort((a, b) => a.y - b.y); for (const o of d) o.fn();
  for (const it of L.items) { const s = it.fly > 0 ? 1 - it.fly * 0.4 : Math.min(1, it.pop * 1.2) * (1 + Math.max(0, 1 - it.pop) * 0.4);
    const blink = it.age > 22 && Math.floor(it.age * 5) % 2; if (blink) continue; const hop = it.fly > 0 ? 0 : Math.abs(Math.sin(it.pop * 3.14)) * -16 * (1 - it.pop);
    shadow(c, it.x, it.y + 12, 12, 4, 0.25); drawProduct(c, it.kind, it.x, it.y + hop, 1.1 * s); }
  for (const p of L.parts) { c.globalAlpha = Math.max(0, 1 - p.life / p.max); c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.fill(); } c.globalAlpha = 1;
  for (const f of L.floats) { c.globalAlpha = Math.max(0, Math.min(1, (1.3 - f.t) * 2)); text(c, f.s, f.x, f.y, 26, f.color, 'center'); } c.globalAlpha = 1;
  if (L.rain > 0) { c.fillStyle = 'rgba(40,70,110,.22)'; c.fillRect(0, 86, W, H); c.strokeStyle = 'rgba(200,225,255,.6)'; c.lineWidth = 1.6; c.beginPath();
    for (let i = 0; i < 90; i++) { const rx = (i * 97 + t * 400) % 1300 - 10, ry = ((i * 53 + t * 900) % 660) + 86; c.moveTo(rx, ry); c.lineTo(rx - 6, ry + 18); } c.stroke(); }
  upgradeBadges(c, L); powerUps(c, L);
  hud(c, L, t, actions);
  if (L.banner.t > 0) { const a = Math.min(1, L.banner.t * 2); c.globalAlpha = a; wood(c, 340, 100, 600, 50, 16); text(c, L.banner.s, W / 2, 134, 24, '#fff6d0', 'center'); c.globalAlpha = 1; }
  if (L.boost) { wood(c, 20, 100, 210, 40, 12); drawProduct(c, L.boost.kind, 44, 120, 0.9); text(c, `x1.6 · ${Math.ceil(L.boost.t)}s`, 66, 128, 20, '#ffe27a', 'left'); }
  if (L.warn > 0 && Math.floor(t * 5) % 2) { c.fillStyle = 'rgba(220,30,20,.18)'; c.fillRect(0, 86, W, H); text(c, '¡Depredador!', W / 2, 140, 40, '#ffdad0', 'center'); }
  const tut = L.tutorial();
  if (!tut && L.hintT > 0 && L.def.hint && L.state === 'play') { const a = Math.min(1, L.hintT); c.globalAlpha = a; wood(c, 250, 640, 780, 58, 16); text(c, L.def.hint, W / 2, 677, 20, '#fff6d0', 'center', null, 700); c.globalAlpha = 1; }
  if (L.panel) panel(c, L);
  if (tut) { wood(c, 250, 628, 780, 62, 16); text(c, tut.msg, W / 2, 668, 24, '#fff6d0', 'center', null, 800);
    if (tut.x >= 0) { const p = 1 + Math.sin(t * 6) * 0.12; c.save(); c.translate(tut.x, tut.y); c.strokeStyle = '#fff3a0'; c.lineWidth = 5; c.shadowColor = '#ffd23f'; c.shadowBlur = 16; c.beginPath(); c.arc(0, 0, 38 * p, 0, TAU); c.stroke(); c.shadowBlur = 0;
      const by = -60 - Math.abs(Math.sin(t * 5)) * 14; c.fillStyle = '#ffe27a'; c.strokeStyle = '#7a4a10'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, by + 26); c.lineTo(-16, by); c.lineTo(-6, by); c.lineTo(-6, by - 20); c.lineTo(6, by - 20); c.lineTo(6, by); c.lineTo(16, by); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
  if (L.state !== 'play') result(c, L, actions);
}
const fk = (n: number) => n >= 10000 ? Math.round(n / 1000) + 'k' : String(n);
function drawAnimal(c: C, a: Animal) {
  const o = { dir: a.dir, t: a.t, walk: a.st === 'walk', eat: a.st === 'eat', seed: a.seed };
  const sc = a.kind === 'hen' ? 1.3 : a.kind === 'cow' ? 1.1 : 1.2;
  outlined(c, a.x, a.y, sc, g => (a.kind === 'hen' ? drawHen : a.kind === 'cow' ? drawCow : a.kind === 'pig' ? drawPig : a.kind === 'goat' ? drawGoat : drawSheep)(g, 0, 0, o));
  const top = (a.kind === 'cow' ? 112 : a.kind === 'sheep' ? 78 : a.kind === 'pig' ? 72 : a.kind === 'goat' ? 82 : 66) * sc;
  if (a.hunger < 0.35) { c.fillStyle = a.hunger <= 0 && Math.floor(a.t * 4) % 2 ? '#ff3a2a' : '#ffb02a'; c.beginPath(); c.arc(a.x, a.y - top, 10, 0, TAU); c.fill(); text(c, '!', a.x, a.y - top + 7, 18, '#fff', 'center', null); }
}
function powerUps(c: C, L: Level) {
  if (!(L.def.id >= 6)) return;
  (Object.keys(PUPS) as PU[]).forEach((k, i) => {
    const d = PUPS[k], x = 40, y = 128 + i * 66, cd = L.pu[k], ok = cd <= 0 && L.coins >= d.cost && !(k === 'cage' && !L.preds.length);
    c.save(); c.globalAlpha = ok ? 1 : 0.7; c.fillStyle = 'rgba(60,30,8,.85)'; c.beginPath(); c.arc(x, y, 27, 0, TAU); c.fill();
    c.fillStyle = ok ? '#ffe9b0' : '#b9a27a'; c.beginPath(); c.arc(x, y, 23, 0, TAU); c.fill(); c.strokeStyle = '#6b431c'; c.lineWidth = 3; c.stroke();
    c.save(); c.translate(x, y - 3); c.lineCap = 'round'; c.lineJoin = 'round';
    if (k === 'harvest') { c.fillStyle = '#c98a3a'; rr(c, -11, -2, 22, 13, 3); c.fill(); c.strokeStyle = '#6b431c'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, -2, 10, Math.PI, 0); c.stroke(); drawProduct(c, 'egg', 0, -6, 0.6); }
    if (k === 'rain') { c.fillStyle = '#8fb8dd'; c.beginPath(); c.arc(-6, -6, 7, 0, TAU); c.arc(4, -8, 9, 0, TAU); c.arc(11, -3, 6, 0, TAU); c.fill(); c.strokeStyle = '#2a7ac8'; c.lineWidth = 2.5; for (const dx of [-7, 0, 7]) { c.beginPath(); c.moveTo(dx, 2); c.lineTo(dx - 2, 9); c.stroke(); } }
    if (k === 'cage') { c.strokeStyle = '#5a4a3a'; c.lineWidth = 2.5; rr(c, -11, -10, 22, 20, 3); c.stroke(); for (const dx of [-5, 0, 5]) { c.beginPath(); c.moveTo(dx, -10); c.lineTo(dx, 10); c.stroke(); } }
    c.restore();
    if (cd > 0) { c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 23, -Math.PI / 2, -Math.PI / 2 + TAU * (cd / d.cd)); c.closePath(); c.fill(); text(c, String(Math.ceil(cd)), x, y + 7, 18, '#fff', 'center', 'rgba(0,0,0,.7)'); }
    c.fillStyle = 'rgba(70,40,10,.9)'; rr(c, x - 22, y + 18, 44, 15, 7); c.fill(); coin(c, x - 13, y + 25.5, 5); text(c, String(d.cost), x - 6, y + 30, 12, '#fff', 'left', null); c.restore();
    hits.push({ x: x - 27, y: y - 27, w: 54, h: 62, fn: () => L.usePU(k) });
  });
}
function upgradeBadges(c: C, L: Level) {
  const badge = (x: number, y: number, k: UpKey) => { const i = L.upInfo(k); if (i.max) return; const ok = L.coins >= i.cost;
    icoBtn(c, x, y, 17, () => { L.panel = { k: 'up', t: k }; audio.play('tap'); }, g => { g.fillStyle = ok ? '#2a7a1a' : '#6a4a20'; g.beginPath(); g.moveTo(0, -9); g.lineTo(9, 1); g.lineTo(3, 1); g.lineTo(3, 9); g.lineTo(-3, 9); g.lineTo(-3, 1); g.lineTo(-9, 1); g.closePath(); g.fill(); }); };
  badge(POS.well.x + 80, POS.well.y - 40, 'well'); badge(40, 470, 'warehouse'); badge(POS.park.x - 90, POS.park.y - 100, 'truck');
  for (const f of Object.values(L.fac)) if (f) badge(FACTORIES[f.kind].x + 78, FACTORIES[f.kind].y - 60, f.kind);
}
function hud(c: C, L: Level, t: number, A: { pause: () => void }) {
  wood(c, -10, -10, W + 20, 96, 0);
  let x = 20; const bw = L.def.animals.length + L.def.pets.length >= 6 ? 62 : 70; const gsum = (L.def.goals.coins !== undefined ? 1 : 0) + Object.keys(L.def.goals.items || {}).length, compact = gsum >= 4;
  const buy = (label: string, cost: number, icon: Prod, fn: () => void, on: boolean, tag?: string) => {
    const can = L.coins >= cost && on; c.save(); if (!can) c.globalAlpha = 0.6;
    const g = c.createLinearGradient(0, 10, 0, 76); g.addColorStop(0, '#ffe9b0'); g.addColorStop(1, '#e8c377'); c.fillStyle = g; rr(c, x, 10, bw, 66, 12); c.fill(); c.strokeStyle = '#6b431c'; c.lineWidth = 3; c.stroke();
    if (tag) drawIconTag(c, tag, x + bw / 2, 40); else drawProduct(c, icon, x + bw / 2, 38, 1.35);
    c.fillStyle = 'rgba(70,40,10,.85)'; rr(c, x + 4, 56, bw - 8, 17, 8); c.fill(); coin(c, x + 12, 64.5, 5.5); text(c, String(cost), x + 19, 69, 13, '#fff', 'left', null); c.restore();
    if (on) hits.push({ x, y: 10, w: bw, h: 66, fn }); x += bw + 8; };
  for (const k of L.def.animals) buy(ANIMALS[k].name, ANIMALS[k].cost, ICON[k], () => L.buyAnimal(k), true);
  for (const p of L.def.pets) buy(p === 'dog' ? 'Perro' : 'Gato', PET_COST[p], 'egg', () => L.buyPet(p), !L.pets.some(q => q.kind === p), p);
  const cx = Math.max(x + 8, compact ? 430 : 430); const cw = compact ? 130 : 150; wood(c, cx, 18, cw, 50, 14); coin(c, cx + 24, 43, 14); text(c, String(L.coins), cx + 46, 52, compact ? 26 : 30, '#ffe27a', 'left');
  let gx = cx + cw + 16; const g = L.def.goals;
  if (L.def.endless) { c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, gx, 21, 190, 44, 12); c.fill(); coin(c, gx + 20, 43, 11); text(c, `Ganado: ${L.earned}`, gx + 38, 50, 18, '#fff', 'left', 'rgba(0,0,0,.6)'); gx += 200; }
  if (g.coins !== undefined) { const cw2 = compact ? 76 : 108; c.fillStyle = L.coins >= g.coins ? 'rgba(90,200,90,.45)' : 'rgba(0,0,0,.3)'; rr(c, gx, 21, cw2, 44, 12); c.fill();
    if (compact) { coin(c, gx + 38, 35, 8); text(c, `${fk(Math.min(L.coins, g.coins))}/${fk(g.coins)}`, gx + 38, 59, 13, '#fff', 'center', 'rgba(0,0,0,.6)'); } else { coin(c, gx + 20, 43, 11); text(c, `${fk(Math.min(L.coins, g.coins))}/${fk(g.coins)}`, gx + 36, 50, 17, '#fff', 'left', 'rgba(0,0,0,.6)'); } gx += cw2 + 6; }
  for (const k of Object.keys(g.items || {}) as Prod[]) { chip(c, k, L.sold[k], g.items![k]!, gx, 21, compact); gx += compact ? 62 : 98; }
  const tx = W - 170; wood(c, tx - 100, 18, 100, 50, 14); text(c, fmtTime(L.t), tx - 50, 52, 26, '#fff', 'center');
  if (!L.def.endless) { const m = L.def.medals; const nm = L.t <= m[0] ? 3 : L.t <= m[1] ? 2 : 1; const need = m[3 - nm]; c.fillStyle = ['#ffe27a', '#e8eef2', '#e0a070'][3 - nm]; text(c, `≤ ${fmtTime(need)}`, tx - 50, 80, 13, c.fillStyle as string, 'center', null); }
  icoBtn(c, W - 152, 43, 22, () => { L.speed = L.speed >= 3 ? 1 : L.speed + 1; audio.play('tap'); }, g2 => { text(g2, `x${L.speed}`, 0, 7, 19, '#5a2f0e', 'center', null); });
  icoBtn(c, W - 96, 43, 26, A.pause, g2 => { g2.fillStyle = '#6a3a10'; rr(g2, -9, -11, 6, 22, 2); g2.fill(); rr(g2, 3, -11, 6, 22, 2); g2.fill(); });
  icoBtn(c, W - 40, 43, 26, () => { audio.toggleSound(); }, g2 => { g2.fillStyle = '#6a3a10'; g2.beginPath(); g2.moveTo(-10, -4); g2.lineTo(-4, -4); g2.lineTo(3, -10); g2.lineTo(3, 10); g2.lineTo(-4, 4); g2.lineTo(-10, 4); g2.closePath(); g2.fill();
    if (save.sound) { g2.strokeStyle = '#6a3a10'; g2.lineWidth = 2.5; g2.beginPath(); g2.arc(4, 0, 6, -1, 1); g2.stroke(); } else { g2.strokeStyle = '#b02a1a'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(-12, -12); g2.lineTo(12, 12); g2.stroke(); } });
}
function drawIconTag(c: C, tag: string, x: number, y: number) {
  c.save(); c.translate(x, y); c.fillStyle = tag === 'dog' ? '#c98e4e' : '#eb9a45'; c.beginPath(); c.arc(0, 2, 15, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-14, -6); c.lineTo(-10, -18); c.lineTo(-3, -10); c.moveTo(14, -6); c.lineTo(10, -18); c.lineTo(3, -10); c.fill();
  if (tag === 'dog') { c.fillStyle = '#6b4220'; c.beginPath(); c.ellipse(-12, -4, 5, 9, 0.2, 0, TAU); c.ellipse(12, -4, 5, 9, -0.2, 0, TAU); c.fill(); }
  c.fillStyle = '#fbe7c8'; c.beginPath(); c.ellipse(0, 9, 8, 6, 0, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(-6, 0, 2, 0, TAU); c.arc(6, 0, 2, 0, TAU); c.arc(0, 7, 2, 0, TAU); c.fill(); c.restore();
}
function panel(c: C, L: Level) {
  dim(c, 0.45); const p = L.panel!;
  if (p.k === 'up') { const i = L.upInfo(p.t), u = UPG[p.t]; paper(c, 390, 190, 500, 330);
    text(c, `Mejorar ${u.name}`, 640, 250, 38, '#7a3f10', 'center', null);
    text(c, `Nivel ${i.l + 1} de ${u.cost.length + 1}`, 640, 285, 20, '#8a5a2a', 'center', null);
    if (i.max) text(c, '¡Nivel máximo!', 640, 360, 30, '#3a7a1a', 'center', null);
    else { text(c, i.now, 640, 335, 22, '#5a3a1a', 'center', null, 700); text(c, '▼', 640, 362, 20, '#8a5a2a', 'center', null); text(c, i.next, 640, 395, 24, '#2a7a1a', 'center', null);
      button(c, `Comprar  ${i.cost}`, 420, 430, 210, 60, () => L.upgrade(p.t), { color: 'green', disabled: L.coins < i.cost, size: 24 }); }
    button(c, 'Cerrar', i.max ? 540 : 660, 430, 200, 60, () => { L.panel = null; }, { color: 'wood' }); return; }
  paper(c, 310, 100, 660, 520); text(c, 'Almacén y camión', 640, 155, 36, '#7a3f10', 'center', null);
  text(c, `Almacén ${L.units()}/${L.stockCap}   ·   Camión ${L.stagedUnits()}/${L.truckCap}`, 640, 188, 20, '#8a5a2a', 'center', null, 700);
  const kinds = (Object.keys(PRODUCTS) as Prod[]); let y = 203, shown = 0;
  const hasP = (k: Prod) => L.stock[k] > 0 || (k === 'honey' && !!L.def.hive) || L.def.animals.some(a => ANIMALS[a].product === k) || Object.values(L.fac).some(f => f && FACTORIES[f.kind].output === k);
  const rows = kinds.filter(hasP).length, P = rows > 6 ? 37 : 50, RH = P - 4, sc = rows > 6 ? 0.85 : 1.1, fs = rows > 6 ? 19 : 22;
  for (const k of kinds) { if (!hasP(k)) continue; shown++;
    c.fillStyle = shown % 2 ? 'rgba(160,110,50,.12)' : 'rgba(160,110,50,.04)'; rr(c, 340, y, 600, RH, 10); c.fill(); drawProduct(c, k, 372, y + RH / 2, sc);
    const ty = y + RH / 2 + 7;
    text(c, PRODUCTS[k].name, 400, ty, fs, '#5a3a1a', 'left', null, 200); text(c, `x${L.stock[k]}`, 620, ty, fs, '#7a3f10', 'left', null); coin(c, 680, y + RH / 2, 10); text(c, `${L.price(k)}${L.boost && L.boost.kind === k ? ' ★' : ''}`, 696, ty - 1, fs - 2, L.boost && L.boost.kind === k ? '#c0390f' : '#8a5a1a', 'left', null);
    const st = L.stage[k] || 0; button(c, st ? `Quitar (${st})` : 'Cargar todo', 770, y + 2, 160, RH - 4, () => L.stageToggle(k), { color: st ? 'red' : 'wood', size: rows > 6 ? 15 : 18, disabled: !st && L.stock[k] === 0 }); y += P; }
  if (L.truck.st !== 'idle') text(c, 'El camión está en camino...', 640, 560, 22, '#7a3f10', 'center', null);
  else button(c, 'Enviar camión', 400, 540, 260, 62, () => L.send(), { color: 'green', disabled: L.stagedUnits() === 0, size: 26 });
  button(c, 'Cerrar', 680, 540, 200, 62, () => { L.panel = null; }, { color: 'wood' });
}
function result(c: C, L: Level, A: { next: () => void; retry: () => void; map: () => void }) {
  dim(c, 0.6); paper(c, 400, 150, 480, 420); const win = L.state === 'win';
  text(c, win ? '¡Nivel completado!' : 'Nivel fallido', 640, 215, 40, win ? '#3a7a1a' : '#a83a1a', 'center', null);
  if (win) { const stk = STICKERS.find(s => s.level === L.def.id); medalFn(c, L.newSticker ? 560 : 640, 320, L.medal, 48);
    if (L.newSticker && stk) { drawSticker(c, stk, 730, 310, 46); text(c, '¡Nuevo sticker!', 730, 388, 18, '#c0390f', 'center', null); } text(c, `Tiempo ${fmtTime(L.t)}`, 640, 428, 26, '#5a3a1a', 'center', null); text(c, ['', 'Bronce', 'Plata', '¡Oro!'][L.medal], 640, 456, 24, '#8a5a1a', 'center', null);
    button(c, 'Siguiente nivel', 430, 470, 230, 60, A.next, { color: 'green', size: 22, disabled: L.def.id >= LEVELS.length || !!L.def.endless }); }
  else { text(c, L.loseReason || '¡Inténtalo otra vez!', 640, 330, 24, '#5a3a1a', 'center', null); button(c, 'Reintentar', 430, 470, 230, 60, A.retry, { color: 'green' }); }
  button(c, win ? 'Repetir' : 'Mapa', 680, 470, 170, win ? 28 : 60, win ? A.retry : A.map, { color: win ? 'gold' : 'wood', size: win ? 16 : 22 }); if (win) button(c, 'Mapa', 680, 510, 170, 28, A.map, { color: 'wood', size: 16 });
}
export function pauseMenu(c: C, L: Level, A: { resume: () => void; retry: () => void; map: () => void }) {
  dim(c, 0.6); paper(c, 440, 130, 400, 400); text(c, 'Pausa', 640, 205, 44, '#7a3f10', 'center', null);
  button(c, 'Continuar', 490, 235, 300, 58, A.resume, { color: 'green' }); button(c, 'Reiniciar', 490, 305, 300, 58, A.retry, { color: 'gold' }); button(c, 'Mapa de niveles', 490, 375, 300, 58, A.map, { color: 'wood', size: 22 });
  button(c, `Sonido: ${save.sound ? 'Sí' : 'No'}`, 490, 445, 145, 50, () => audio.toggleSound(), { color: 'wood', size: 18 }); button(c, `Música: ${save.music ? 'Sí' : 'No'}`, 645, 445, 145, 50, () => audio.toggleMusic(), { color: 'wood', size: 18 });
  void L;
}
export function goalLines(d: LevelDef) { const o: string[] = []; if (d.goals.coins !== undefined) o.push(`Reunir ${d.goals.coins} monedas`); for (const k of Object.keys(d.goals.items || {}) as Prod[]) o.push(`Vender ${d.goals.items![k]} ${PLURAL[k]}`); return o; }
void rr; void H;
