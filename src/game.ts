import { rand, clamp } from './util';
import { PLURAL, PUPS, PU, LEVELS, ANIMALS, FACTORIES, PRODUCTS, POS, PRED, PET_COST, UPG, WELL_REFILL, TRUCK_TIME, FAC_TIME, LevelDef, Prod, AnimalKind, FacKind, PredKind, UpKey } from './data';
import { save, persist, upLevel } from './save';
import { audio } from './audio';
import { checkAch } from './ach';

export interface Tuft { id: number; x: number; y: number; grow: number; claimed: boolean }
export interface Animal { id: number; kind: AnimalKind; x: number; y: number; dir: number; hunger: number; prodT: number; st: 'idle' | 'walk' | 'eat'; tx: number; ty: number; toGrass: Tuft | null; wait: number; eatT: number; dying: number; t: number; seed: number }
export interface Item { id: number; kind: Prod; x: number; y: number; age: number; pop: number; fly: number; fx: number; fy: number }
export interface Pred { id: number; kind: PredKind; x: number; y: number; dir: number; hits: number; stun: number; target: Animal | null; t: number; leaving: boolean; dogT: number }
export interface Cage { id: number; kind: PredKind; x: number; y: number; t: number }
export interface Pet { kind: 'dog' | 'cat'; x: number; y: number; dir: number; t: number; tx: number; ty: number; wait: number }
export interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; g: number }
export interface Floater { x: number; y: number; t: number; s: string; color: string }
export type Panel = null | { k: 'sell' } | { k: 'up'; t: UpKey };
export interface Factory { kind: FacKind; queue: number; prog: number }
export interface Truck { st: 'idle' | 'out' | 'back'; t: number; x: number; load: Partial<Record<Prod, number>>; pay: number }

export const ROAM = { x0: 80, x1: 1030, y0: 205, y1: 650 };
export function walkable(x: number, y: number) {
  if (x < ROAM.x0 || x > ROAM.x1 || y < ROAM.y0 || y > ROAM.y1) return false;
  if (x < 310 && y > 480) return false;
  if (Math.hypot((x - 905) / 150, (y - 575) / 70) < 1) return false;
  if (Math.abs(x - POS.well.x) < 70 && y < 250) return false;
  return true;
}
const randPoint = () => { for (let i = 0; i < 30; i++) { const x = rand(ROAM.x0, ROAM.x1), y = rand(ROAM.y0, ROAM.y1); if (walkable(x, y)) return { x, y }; } return { x: 600, y: 400 }; };
let uid = 1;

export class Level {
  def: LevelDef; t = 0; coins: number; state: 'play' | 'win' | 'lose' = 'play'; paused = false; medal = 0; loseReason = '';
  animals: Animal[] = []; tufts: Tuft[] = []; items: Item[] = []; preds: Pred[] = []; cages: Cage[] = []; pets: Pet[] = [];
  parts: Particle[] = []; floats: Floater[] = [];
  stock: Record<Prod, number> = { egg: 0, milk: 0, wool: 0, cake: 0, cheese: 0, cloth: 0, truffle: 0, honey: 0, gmilk: 0 };
  sold: Record<Prod, number> = { egg: 0, milk: 0, wool: 0, cake: 0, cheese: 0, cloth: 0, truffle: 0, honey: 0, gmilk: 0 };
  pu: Record<PU, number> = { harvest: 0, rain: 0, cage: 0 };
  usePU(k: PU) {
    const d = PUPS[k]; if (this.pu[k] > 0 || this.state !== 'play') return;
    if (this.coins < d.cost) { audio.play('error'); this.float(120, 130, 'Faltan monedas', '#ffb0a0'); return; }
    if (k === 'cage' && !this.preds.length) { audio.play('error'); this.float(120, 130, 'No hay depredadores', '#ffd9a0'); return; }
    this.coins -= d.cost; this.pu[k] = d.cd; audio.play('pop');
    if (k === 'harvest') { for (const it of [...this.items]) if (it.fly === 0) this.collect(it); this.say('¡Cosecha rápida!'); }
    if (k === 'rain') { this.rain = 20; this.say('¡Aguacero! Agua ilimitada un rato'); audio.play('water'); }
    if (k === 'cage') { for (const p of [...this.preds]) { p.hits = 99; this.hitPred(p); } }
  }
  speed = 1; hiveT = 10; evT = 45; crates: { id: number; x: number; y: number; age: number }[] = []; rain = 0; boost: { kind: Prod; t: number } | null = null; banner = { s: '', t: 0 };
  water: number; wellCap: number; refilling = false; refillT = 0; wiggle = 0;
  stockCap: number; truckCap: number; truckTime: number;
  truck: Truck = { st: 'idle', t: 0, x: POS.park.x, load: {}, pay: 0 };
  stage: Partial<Record<Prod, number>> = {};
  fac: Partial<Record<FacKind, Factory>> = {};
  panel: Panel = null; predT: number; warn = 0; bonusUsed = 0; earned = 0; hintT = 12; ambT = 0;

  constructor(def: LevelDef) {
    this.def = def; this.bonusUsed = save.bonus; this.coins = def.startCoins + save.bonus; save.bonus = 0; persist();
    this.wellCap = UPG.well.levels[upLevel('well')]; this.water = this.wellCap;
    this.stockCap = UPG.warehouse.levels[upLevel('warehouse')]; this.truckCap = UPG.truck.levels[upLevel('truck')]; this.truckTime = TRUCK_TIME[upLevel('truck')];
    for (const f of def.factories) this.fac[f] = { kind: f, queue: 0, prog: 0 };
    for (const k of ['hen', 'cow', 'sheep', 'pig', 'goat'] as AnimalKind[]) for (let i = 0; i < (def.start[k] || 0); i++) this.addAnimal(k, true);
    this.predT = def.predStart;
  }
  lastVoice = -9; newSticker = false; tutFed = false;
  voice(k: string) { if (this.t - this.lastVoice > 0.8) { this.lastVoice = this.t; audio.play(k); } }
  tutorial(): { msg: string; x: number; y: number } | null {
    if (this.state !== 'play') return null;
    if (this.def.id === 4) {
      if (this.panel) return null;
      const b = FACTORIES.bakery, cake = this.items.find(i => i.kind === 'cake' && i.fly === 0);
      if (!this.tutFed) return this.stock.egg > 0 ? { msg: 'Toca la panadería: convierte huevos en pasteles que valen más', x: b.x, y: b.y - 20 } : { msg: 'Junta huevos en el almacén; la panadería los usa', x: -1, y: 0 };
      if (cake) return { msg: 'Toca el pastel para guardarlo', x: cake.x, y: cake.y - 6 };
      if (this.stock.cake > 0 && this.sold.cake === 0) return { msg: 'Vende los pasteles: ¡valen más que los huevos!', x: 150, y: 560 };
      return null;
    }
    if (this.def.id === 5) {
      const p = this.preds.find(q => !q.leaving), cg = this.cages[0];
      if (p) return { msg: `¡Un ${PRED[p.kind].name.toLowerCase()}! Tócalo varias veces para encerrarlo`, x: p.x, y: p.y - 34 };
      if (cg) return { msg: 'Toca la jaula para cobrar la recompensa', x: cg.x, y: cg.y - 50 };
      if (!this.pets.length && this.coins >= PET_COST.dog) return { msg: 'Compra un perro: atrapa depredadores por ti', x: 20 + this.def.animals.length * 78 + 35, y: 43 };
      return null;
    }
    if (this.def.id !== 1) return null;
    if (this.panel && this.panel.k === 'sell') { if ((this.stage.egg || 0) > 0) return { msg: 'Ahora pulsa «Enviar camión»', x: 530, y: 571 }; if (this.stock.egg > 0) return { msg: 'Pulsa «Cargar todo» en los huevos', x: 845, y: 228 }; return null; }
    const it = this.items.find(i => i.fly === 0); if (it) return { msg: 'Toca el huevo para guardarlo en el almacén', x: it.x, y: it.y - 6 };
    if (this.stock.egg > 0 && this.truck.st === 'idle') return { msg: 'Toca el almacén para vender tus huevos', x: 150, y: 560 };
    if (this.truck.st !== 'idle') return { msg: 'El camión vuelve con tus monedas. ¡Sigue produciendo!', x: -1, y: 0 };
    if (this.tufts.length === 0) { if (this.water < 1) return { msg: '¡Sin agua! Toca el pozo para rellenarlo', x: POS.well.x, y: POS.well.y + 20 }; return { msg: 'Toca el campo para plantar pasto', x: 520, y: 430 }; }
    return { msg: 'Las gallinas comen el pasto y ponen huevos. ¡Espera!', x: -1, y: 0 };
  }
  price(k: Prod) { return Math.round(PRODUCTS[k].price * (this.boost && this.boost.kind === k ? 1.6 : 1)); }
  say(s: string) { this.banner = { s, t: 3.5 }; }
  units() { let u = 0; for (const k of Object.keys(this.stock) as Prod[]) u += this.stock[k] * PRODUCTS[k].size; return u; }
  stagedUnits() { let u = 0; for (const k of Object.keys(this.stage) as Prod[]) u += (this.stage[k] || 0) * PRODUCTS[k].size; return u; }
  float(x: number, y: number, s: string, color = '#fff') { this.floats.push({ x, y, t: 0, s, color }); }
  burst(x: number, y: number, color: string, n = 10, spd = 80, g = 120, size = 3) {
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rand(spd * 0.3, spd); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.4, life: 0, max: rand(0.4, 0.9), color, size: rand(size * 0.6, size * 1.4), g }); } }

  addAnimal(kind: AnimalKind, free = false) {
    const p = randPoint(); const a: Animal = { id: uid++, kind, x: p.x, y: p.y, dir: Math.random() < 0.5 ? 1 : -1, hunger: free ? rand(0.6, 0.9) : 1, prodT: rand(0, 5), st: 'idle', tx: p.x, ty: p.y, toGrass: null, wait: rand(0.2, 2), eatT: 0, dying: 0, t: rand(0, 10), seed: Math.floor(rand(1, 9999)) };
    this.animals.push(a); return a;
  }
  buyAnimal(kind: AnimalKind) {
    const cost = ANIMALS[kind].cost;
    if (this.coins < cost) { audio.play('error'); this.float(300, 100, 'Faltan monedas', '#ffb0a0'); return; }
    if (this.animals.length >= 24) { audio.play('error'); this.float(300, 100, 'Granja llena', '#ffb0a0'); return; }
    this.coins -= cost; const a = this.addAnimal(kind); audio.play('buy'); this.burst(a.x, a.y - 20, '#fff6a0', 12, 90, 40);
  }
  buyPet(kind: 'dog' | 'cat') {
    if (this.pets.some(p => p.kind === kind)) return;
    if (this.coins < PET_COST[kind]) { audio.play('error'); return; }
    this.coins -= PET_COST[kind]; audio.play('buy'); const p = randPoint(); this.pets.push({ kind, x: p.x, y: p.y, dir: 1, t: 0, tx: p.x, ty: p.y, wait: 1 });
  }
  kill(a: Animal) {
    this.animals = this.animals.filter(x => x !== a); if (a.toGrass) a.toGrass.claimed = false;
    this.burst(a.x, a.y - 20, '#ffffff', 14, 100, 60, 4); this.float(a.x, a.y - 50, '¡Se perdió!', '#ff8a7a'); audio.play('die'); save.stats.lost = (save.stats.lost || 0) + 1;
  }
  spawnItem(kind: Prod, x: number, y: number) { this.items.push({ id: uid++, kind, x, y, age: 0, pop: 0, fly: 0, fx: 0, fy: 0 }); }
  nearestTuft(a: Animal) { let best: Tuft | null = null, bd = 1e9; for (const g of this.tufts) { if (g.claimed || g.grow < 0.6) continue; const d = Math.hypot(g.x - a.x, g.y - a.y); if (d < bd) { bd = d; best = g; } } return best; }

  // ---------- Entrada ----------
  tap(x: number, y: number) {
    if (this.state !== 'play') return;
    for (const cr of this.crates) if (Math.hypot(cr.x - x, cr.y - 20 - y) < 46) { const v = [60, 100, 150, 200][Math.floor(Math.random() * 4)]; this.coins += v; this.earned += v; this.float(cr.x, cr.y - 50, `+${v}$`, '#ffe27a'); this.burst(cr.x, cr.y - 20, '#ffd23f', 18, 130, 100, 3.5); audio.play('coin'); this.crates = this.crates.filter(q => q !== cr); save.stats.crates = (save.stats.crates || 0) + 1; checkAch(); return; }
    for (const g of this.cages) if (Math.hypot(g.x - x, g.y - 40 - y) < 55) { this.coins += PRED[g.kind].reward; this.earned += PRED[g.kind].reward; this.float(g.x, g.y - 90, `+${PRED[g.kind].reward}$`, '#ffe27a'); audio.play('coin'); this.burst(g.x, g.y - 40, '#ffd23f', 14, 120, 100); this.cages = this.cages.filter(k => k !== g); return; }
    for (const p of this.preds) if (!p.leaving && Math.hypot(p.x - x, p.y - 30 - y) < 55) { this.hitPred(p); return; }
    for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; if (it.fly === 0 && Math.hypot(it.x - x, it.y - 6 - y) < 34) { if (this.collect(it)) audio.play('collect'); return; } }
    const w = POS.well; if (Math.abs(x - w.x) < 66 && y > w.y - 90 && y < w.y + 80) { this.tapWell(); return; }
    if (x < 290 && y > 470) { this.panel = { k: 'sell' }; audio.play('tap'); return; }
    if (Math.abs(x - this.truck.x) < 85 && Math.abs(y - POS.park.y + 35) < 50 && this.truck.st === 'idle') { this.panel = { k: 'sell' }; audio.play('tap'); return; }
    for (const f of Object.values(this.fac)) { const d = FACTORIES[f!.kind]; if (Math.abs(x - d.x) < 75 && y > d.y - 100 && y < d.y + 70) { this.tapFactory(f!); return; } }
    if (y > 130 && y < 700) this.plant(x, y);
  }
  tapWell() {
    if (this.refilling) return; if (this.water >= this.wellCap) { this.float(POS.well.x, POS.well.y - 100, 'Pozo lleno', '#bfe9ff'); return; }
    this.refilling = true; this.refillT = 0; audio.play('water'); this.burst(POS.well.x, POS.well.y + 10, '#8fd4ff', 12, 70, 150);
  }
  plant(x: number, y: number) {
    if (this.refilling) { this.float(x, y - 20, 'Rellenando...', '#bfe9ff'); audio.play('error'); return; }
    if (this.water < 1) { this.wiggle = 1; this.float(POS.well.x, POS.well.y - 100, '¡Sin agua! Toca el pozo', '#ffd9a0'); audio.play('error'); return; }
    if (!walkable(clamp(x, ROAM.x0, ROAM.x1), clamp(y, ROAM.y0, ROAM.y1)) && !(x > 60 && x < 1060 && y > 160 && y < 680)) return;
    this.water--; audio.play('plant');
    for (let i = 0; i < 3; i++) { const gx = clamp(x + rand(-34, 34), 70, 1040), gy = clamp(y + rand(-26, 26), 150, 690); if (this.tufts.length < 60) this.tufts.push({ id: uid++, x: gx, y: gy, grow: 0, claimed: false }); }
    this.burst(x, y, '#6fd05a', 6, 50, 80, 2.5);
  }
  hitPred(p: Pred) {
    p.hits++; p.stun = 0.4; audio.play('hit'); this.burst(p.x, p.y - 40, '#fff', 6, 90, 60, 3);
    if (p.hits >= PRED[p.kind].need) { this.preds = this.preds.filter(q => q !== p); this.cages.push({ id: uid++, kind: p.kind, x: p.x, y: p.y, t: 0 }); audio.play('cage'); save.stats.caught = (save.stats.caught || 0) + 1; if (p.kind === 'bear') save.stats.bears = (save.stats.bears || 0) + 1; checkAch(); this.float(p.x, p.y - 100, '¡Atrapado!', '#fff'); }
  }
  collect(it: Item) {
    const sz = PRODUCTS[it.kind].size;
    if (this.units() + sz > this.stockCap) { this.float(it.x, it.y - 30, 'Almacén lleno', '#ffb0a0'); audio.play('error'); return false; }
    this.stock[it.kind]++; if (it.kind === 'honey') { save.stats.honey = (save.stats.honey || 0) + 1; if (save.stats.honey === 1 || save.stats.honey % 10 === 0) checkAch(); } it.fly = 0.001; it.fx = POS.warehouse.x; it.fy = POS.warehouse.y - 40; save.stats.collected = (save.stats.collected || 0) + 1; return true;
  }
  tapFactory(f: Factory) {
    const d = FACTORIES[f.kind], cap = UPG[f.kind].levels[upLevel(f.kind)], room = cap - f.queue, n = Math.min(this.stock[d.input], room);
    if (room <= 0) { this.float(d.x, d.y - 100, 'Cola llena', '#ffd9a0'); audio.play('error'); return; }
    if (n <= 0) { this.float(d.x, d.y - 100, `Sin ${PLURAL[d.input]}`, '#ffb0a0'); audio.play('error'); return; }
    this.stock[d.input] -= n; f.queue += n; this.tutFed = true; audio.play('pop'); this.burst(d.x, d.y - 20, '#fff2b0', 8, 70, 80);
  }
  stageToggle(k: Prod) {
    if ((this.stage[k] || 0) > 0) { delete this.stage[k]; return; }
    const room = this.truckCap - this.stagedUnits(), n = Math.min(this.stock[k], Math.floor(room / PRODUCTS[k].size));
    if (n > 0) this.stage[k] = n; else audio.play('error');
  }
  send() {
    if (this.truck.st !== 'idle') return; let pay = 0, any = false;
    for (const k of Object.keys(this.stage) as Prod[]) { const n = this.stage[k] || 0; if (n > 0) { any = true; pay += n * this.price(k); this.stock[k] -= n; } }
    if (!any) { audio.play('error'); return; }
    this.truck = { st: 'out', t: 0, x: POS.park.x, load: { ...this.stage }, pay }; this.stage = {}; this.panel = null; audio.play('truck');
  }
  upInfo(t: UpKey) { const l = upLevel(t), u = UPG[t]; return { l, max: l >= u.cost.length, cost: u.cost[l], now: u.label(l), next: l < u.cost.length ? u.label(l + 1) : '' }; }
  upgrade(t: UpKey) {
    const i = this.upInfo(t); if (i.max) return; if (this.coins < i.cost) { audio.play('error'); this.float(640, 360, 'Faltan monedas', '#ffb0a0'); return; }
    this.coins -= i.cost; save.up[t] = i.l + 1; save.stats.upgrades = (save.stats.upgrades || 0) + 1; persist(); checkAch(); audio.play('buy'); this.panel = null;
    this.wellCap = UPG.well.levels[upLevel('well')]; this.stockCap = UPG.warehouse.levels[upLevel('warehouse')]; this.truckCap = UPG.truck.levels[upLevel('truck')]; this.truckTime = TRUCK_TIME[upLevel('truck')];
    if (t === 'well') this.water = this.wellCap;
    this.burst(640, 360, '#ffe27a', 24, 160, 120, 4);
  }

  // ---------- Simulación ----------
  update(dt: number) {
    for (const p of this.parts) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; } this.parts = this.parts.filter(p => p.life < p.max);
    for (const f of this.floats) { f.t += dt; f.y -= 34 * dt; } this.floats = this.floats.filter(f => f.t < 1.3);
    if (this.wiggle > 0) this.wiggle = Math.max(0, this.wiggle - dt * 2);
    if (this.state !== 'play' || this.paused) return;
    this.t += dt; this.hintT -= dt;
    for (const g of this.tufts) g.grow = Math.min(1, g.grow + dt * 2.5);
    if (this.refilling) { this.refillT += dt; const T = WELL_REFILL[upLevel('well')]; this.water = Math.min(this.wellCap, this.water + 0 + (this.wellCap - this.water) * 0); if (this.refillT >= T) { this.water = this.wellCap; this.refilling = false; audio.play('pop'); } else this.water = Math.floor(this.wellCap * (this.refillT / T)) ; }
    for (const a of [...this.animals]) this.updAnimal(a, dt);
    for (const it of this.items) { it.pop = Math.min(1, it.pop + dt * 4);
      if (it.fly > 0) { it.fly += dt * 3; it.x += (it.fx - it.x) * Math.min(1, dt * 9); it.y += (it.fy - it.y) * Math.min(1, dt * 9); } else it.age += dt; }
    this.items = this.items.filter(it => it.fly < 1 && it.age < 30);
    for (const f of Object.values(this.fac)) { if (!f) continue; if (f.queue > 0) { f.prog += dt; const T = FAC_TIME[upLevel(f.kind)]; if (f.prog >= T) { f.prog = 0; f.queue--; const d = FACTORIES[f.kind]; this.spawnItem(d.output, d.x - 80 + rand(-10, 10), d.y + 48 + rand(-6, 6)); audio.play('pop'); } } else f.prog = 0; }
    if (this.def.hive) { this.hiveT -= dt; if (this.hiveT <= 0) { this.hiveT = 22; this.voice('buzz'); this.spawnItem('honey', POS.hive.x - 14 + rand(-6, 6), POS.hive.y + 62); this.burst(POS.hive.x, POS.hive.y + 20, '#ffd23f', 6, 40, 30, 2); } }
    this.evT -= dt; if (this.evT <= 0) { this.evT = rand(40, 70); this.event(); }
    if (this.rain > 0) { this.rain -= dt; this.water = this.wellCap; this.refilling = false; }
    if (this.boost) { this.boost.t -= dt; if (this.boost.t <= 0) { this.boost = null; } }
    for (const cr of this.crates) cr.age += dt; this.crates = this.crates.filter(q => q.age < 14);
    this.banner.t = Math.max(0, this.banner.t - dt); for (const k of Object.keys(this.pu) as PU[]) this.pu[k] = Math.max(0, this.pu[k] - dt);
    this.updTruck(dt); this.updPreds(dt); this.updPets(dt);
    if (this.def.theme > 0 && this.def.theme < 3 && Math.random() < dt * 14) this.parts.push({ x: rand(0, 1280), y: 90, vx: rand(-20, 20), vy: rand(30, 60), life: 0, max: 7, color: this.def.theme === 2 ? '#ffffff' : ['#d9622a', '#e8a22f'][Math.floor(Math.random() * 2)], size: this.def.theme === 2 ? 2.6 : 3.4, g: 0 });
    this.checkEnd();
  }
  updAnimal(a: Animal, dt: number) {
    const cfg = ANIMALS[a.kind]; a.t += dt; a.hunger -= dt / cfg.hungerT;
    if (a.hunger <= 0) { a.hunger = 0; a.dying += dt; if (a.dying > cfg.dieT) { this.kill(a); return; } } else a.dying = 0;
    if (a.hunger > 0.3) { a.prodT += dt; if (a.prodT >= cfg.interval) { a.prodT = 0; this.spawnItem(cfg.product, a.x + a.dir * 16, a.y + 8); this.voice(a.kind); } }
    if (a.st !== 'eat') for (const o of this.animals) { if (o === a) continue; const ddx = a.x - o.x, ddy = (a.y - o.y) * 1.7, dd = Math.hypot(ddx, ddy); if (dd < 50 && dd > 0.1) { a.x = clamp(a.x + ddx / dd * 24 * dt, ROAM.x0, ROAM.x1); a.y = clamp(a.y + ddy / dd * 12 * dt, ROAM.y0, ROAM.y1); } }
    if (a.st === 'eat') { a.eatT -= dt; if (a.eatT <= 0) { if (a.toGrass) { this.tufts = this.tufts.filter(g => g !== a.toGrass); a.hunger = Math.min(1, a.hunger + cfg.gain); this.burst(a.x + a.dir * 20, a.y - 6, '#7ad45a', 5, 40, 60, 2); } a.toGrass = null; a.st = 'idle'; a.wait = rand(0.3, 1.2); } return; }
    if (a.st === 'idle') { a.wait -= dt; if (a.wait <= 0) { if (a.hunger < 0.7) { const g = this.nearestTuft(a); if (g) { g.claimed = true; a.toGrass = g; a.tx = g.x; a.ty = g.y; a.st = 'walk'; return; } }
      const p = randPoint(); a.tx = p.x; a.ty = p.y; a.st = 'walk'; } return; }
    const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy), sp = cfg.speed * (a.hunger <= 0 ? 0.45 : 1);
    if (d <= Math.max(3, sp * dt)) { a.x = a.tx; a.y = a.ty; if (a.toGrass && this.tufts.includes(a.toGrass)) { a.st = 'eat'; a.eatT = 1.5; } else { a.toGrass = null; a.st = 'idle'; a.wait = rand(0.8, 3); } return; }
    a.x += dx / d * sp * dt; a.y += dy / d * sp * dt; a.dir = dx >= 0 ? 1 : -1;
    if (a.toGrass && !this.tufts.includes(a.toGrass)) { a.toGrass = null; a.st = 'idle'; a.wait = 0.2; }
  }
  updTruck(dt: number) {
    const T = this.truck; if (T.st === 'idle') return; T.t += dt; const half = this.truckTime / 2, far = 1500;
    if (T.st === 'out') { T.x = POS.park.x + (far - POS.park.x) * Math.min(1, T.t / half); if (T.t >= half) { T.st = 'back'; T.t = 0; } }
    else { T.x = far - (far - POS.park.x) * Math.min(1, T.t / half);
      if (T.t >= half) { this.coins += T.pay; this.earned += T.pay; save.stats.earned = (save.stats.earned || 0) + T.pay;
        for (const k of Object.keys(T.load) as Prod[]) this.sold[k] += T.load[k] || 0;
        this.float(POS.park.x, POS.park.y - 110, `+${T.pay}$`, '#ffe27a'); this.burst(POS.park.x, POS.park.y - 60, '#ffd23f', 18, 140, 140, 4); audio.play('coin');
        this.truck = { st: 'idle', t: 0, x: POS.park.x, load: {}, pay: 0 }; } }
  }
  updPreds(dt: number) {
    if (this.def.preds.length && this.animals.length) { this.predT -= dt; if (this.predT <= 0 && this.preds.length < 2) { this.predT = (this.def.endless ? Math.max(16, this.def.predEvery - this.t / 15) : this.def.predEvery) * rand(0.8, 1.2);
      const kind = this.def.preds[Math.floor(Math.random() * this.def.preds.length)], left = Math.random() < 0.5;
      this.preds.push({ id: uid++, kind, x: left ? -50 : 1330, y: rand(260, 600), dir: left ? 1 : -1, hits: 0, stun: 0, target: null, t: 0, leaving: false, dogT: 0 }); this.warn = 3; audio.play('howl'); } }
    this.warn = Math.max(0, this.warn - dt);
    for (const p of [...this.preds]) { p.t += dt; if (p.stun > 0) { p.stun -= dt; continue; }
      if (!this.animals.length) p.leaving = true;
      if (p.leaving) { const tx = p.x < 640 ? -120 : 1400; p.x += Math.sign(tx - p.x) * PRED[p.kind].speed * 1.4 * dt; p.dir = Math.sign(tx - p.x) || 1; if (p.x < -100 || p.x > 1380) this.preds = this.preds.filter(q => q !== p); continue; }
      if (p.kind === 'fox') {
        const its = this.items.filter(i => i.fly === 0); let b: Item | null = null, bd = 1e9; for (const i of its) { const d = Math.hypot(i.x - p.x, i.y - p.y); if (d < bd) { bd = d; b = i; } }
        if (!b) { if (p.t > 25) p.leaving = true; p.x += p.dir * 30 * dt; if (p.x < 60 || p.x > 1220) p.dir *= -1; continue; }
        if (bd < 30) { this.items = this.items.filter(i => i !== b); this.float(p.x, p.y - 90, '¡Robó un ' + PRODUCTS[b.kind].name.toLowerCase() + '!', '#ffb0a0'); audio.play('error'); p.leaving = true; }
        else { p.x += (b.x - p.x) / bd * PRED.fox.speed * dt; p.y += (b.y - p.y) / bd * PRED.fox.speed * dt; p.dir = b.x >= p.x ? 1 : -1; } continue; }
      if (!p.target || !this.animals.includes(p.target)) { let b: Animal | null = null, bd = 1e9; for (const a of this.animals) { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; b = a; } } p.target = b; }
      const a = p.target; if (!a) continue; const dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
      if (d < 34) { this.kill(a); p.target = null; } else { p.x += dx / d * PRED[p.kind].speed * dt; p.y += dy / d * PRED[p.kind].speed * dt; p.dir = dx >= 0 ? 1 : -1; } }
  }
  updPets(dt: number) {
    for (const pet of this.pets) { pet.t += dt; let tx = pet.tx, ty = pet.ty, sp = pet.kind === 'dog' ? 130 : 110, chasing = false;
      if (pet.kind === 'dog') { let b: Pred | null = null, bd = 1e9; for (const p of this.preds) { if (p.leaving) continue; const d = Math.hypot(p.x - pet.x, p.y - pet.y); if (d < bd) { bd = d; b = p; } }
        if (b) { chasing = true; tx = b.x; ty = b.y; sp = 170; if (bd < 48) { b.dogT += dt; b.stun = Math.max(b.stun, 0.1); if (b.dogT > 1.4) { this.preds = this.preds.filter(q => q !== b); this.cages.push({ id: uid++, kind: b.kind, x: b.x, y: b.y, t: 0 }); audio.play('cage'); save.stats.caught = (save.stats.caught || 0) + 1; if (b.kind === 'bear') save.stats.bears = (save.stats.bears || 0) + 1; checkAch(); } } } }
      else { let b: Item | null = null, bd = 1e9; for (const it of this.items) { if (it.fly > 0) continue; const d = Math.hypot(it.x - pet.x, it.y - pet.y); if (d < bd) { bd = d; b = it; } }
        if (b) { chasing = true; tx = b.x; ty = b.y; if (bd < 22) { if (this.collect(b)) audio.play('collect'); else b.age += 5; } } }
      if (!chasing) { pet.wait -= dt; if (pet.wait <= 0) { const p = randPoint(); pet.tx = p.x; pet.ty = p.y; pet.wait = rand(2, 5); } tx = pet.tx; ty = pet.ty; sp *= 0.4; }
      const dx = tx - pet.x, dy = ty - pet.y, d = Math.hypot(dx, dy); if (d > 6) { pet.x += dx / d * sp * dt; pet.y += dy / d * sp * dt; pet.dir = dx >= 0 ? 1 : -1; } }
    for (const g of this.cages) g.t += dt; this.cages = this.cages.filter(g => g.t < 25);
  }
  event() {
    const r = Math.random();
    if (r < 0.4) { const p = randPoint(); this.crates.push({ id: uid++, x: p.x, y: p.y, age: 0 }); this.say('¡Regalo del cielo! Tócalo rápido'); audio.play('pop'); }
    else if (r < 0.7) { this.rain = 14; this.say('¡Lluvia! Agua gratis por un rato'); audio.play('water'); }
    else { const ks = new Set<Prod>(); for (const a of this.def.animals) ks.add(ANIMALS[a].product); for (const f of this.def.factories) ks.add(FACTORIES[f].output); if (this.def.hive) ks.add('honey'); const arr = [...ks]; const k = arr[Math.floor(Math.random() * arr.length)]; this.boost = { kind: k, t: 30 }; this.say(`¡Precio alto: ${PRODUCTS[k].name} x1.6!`); audio.play('coin'); }
  }
  goalsMet() {
    if (this.def.endless) return false;
    const g = this.def.goals; if (g.coins !== undefined && this.coins < g.coins) return false;
    for (const k of Object.keys(g.items || {}) as Prod[]) if (this.sold[k] < (g.items![k] || 0)) return false; return true;
  }
  checkEnd() {
    if (this.goalsMet()) { this.state = 'win'; const m = this.def.medals; this.medal = this.t <= m[0] ? 3 : this.t <= m[1] ? 2 : 1;
      const id = this.def.id; this.newSticker = !save.medals[id]; if ((save.medals[id] || 0) < this.medal) save.medals[id] = this.medal; if (save.unlocked < id + 1 && id < LEVELS.length) save.unlocked = id + 1;
      persist(); audio.play('win'); checkAch(); return; }
    const cheapest = Math.min(...this.def.animals.map(k => ANIMALS[k].cost));
    if (!this.animals.length && this.coins < cheapest && this.items.length === 0 && this.truck.st === 'idle' && this.units() === 0) { this.state = 'lose'; this.loseReason = this.def.endless ? `Tu granja cayó. Ganaste ${this.earned} monedas.` : 'Te quedaste sin animales.'; if (this.def.endless) { save.stats.bestEndless = Math.max(save.stats.bestEndless || 0, this.earned); } audio.play('lose'); persist(); }
  }
}
