import { W, H, C, TAU, text, rr, rand } from './util';
import { LEVELS, EPISODES, ACHS, PRODUCTS, ANIMALS, makeEndless } from './data';
import { Level } from './game';
import { save, persist, resetSave } from './save';
import { audio } from './audio';
import { checkAch, toast } from './ach';
import { renderLevel, pauseMenu, goalLines, ground } from './render';
import { resetHits, pressAt, hot, button, wood, paper, medal, coin, icoBtn, dim, drawToasts } from './ui';
import { drawHen, drawCow, drawSheep, drawProduct, drawBarn, drawWell } from './art';

const canvas = document.getElementById('game') as HTMLCanvasElement; const ctx = canvas.getContext('2d')!;
function resize() { const dpr = Math.min(window.devicePixelRatio || 1, 3); canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr); }
addEventListener('resize', resize); resize();
const view = () => { const s = Math.min(canvas.width / W, canvas.height / H); return { s, ox: (canvas.width - W * s) / 2, oy: (canvas.height - H * s) / 2 }; };

type Scr = 'title' | 'map' | 'play' | 'ach';
const app = { scr: 'title' as Scr, level: null as Level | null, sel: 0, fade: 0, t: 0, confirmReset: false };
(window as any).__app = app;
(window as any).__start = (id: number) => start(id);
function go(s: Scr) { app.scr = s; app.sel = 0; app.fade = 1; }
function startEndless() { app.level = new Level(makeEndless()); audio.setTheme(app.level.def.theme); app.sel = 0; go('play'); }
function restart(L: Level) { if (L.def.endless) startEndless(); else start(L.def.id); }
function start(id: number) { app.level = new Level(LEVELS[id - 1]); audio.setTheme(LEVELS[id - 1].theme); app.sel = 0; go('play'); }

// ---- Entrada ----
let lastX = 0, lastY = 0;
function logical(ev: PointerEvent) { const v = view(); return { x: (ev.clientX * (canvas.width / innerWidth) - v.ox) / v.s, y: (ev.clientY * (canvas.height / innerHeight) - v.oy) / v.s }; }
canvas.addEventListener('pointerdown', ev => {
  ev.preventDefault(); audio.unlock(); const p = logical(ev); hot.x = p.x; hot.y = p.y; hot.down = true; lastX = p.x; lastY = p.y;
  if (pressAt(p.x, p.y)) return;
  if (app.scr === 'play' && app.level && !app.level.paused && !app.level.panel) app.level.tap(p.x, p.y);
});
const up = () => { hot.down = false; }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
addEventListener('keydown', e => { if (app.scr !== 'play' || !app.level) return;
  if (e.key === ' ' || e.key === 'Escape' || e.key === 'p') { e.preventDefault(); if (app.level.panel) app.level.panel = null; else if (app.level.state === 'play') app.level.paused = !app.level.paused; } });
document.addEventListener('visibilitychange', () => { if (document.hidden && app.level && app.level.state === 'play') app.level.paused = true; });

// ---- Pantallas ----
function titleScreen(c: C, t: number) {
  c.drawImage(ground(0), 0, 0, W, H);
  drawWell(c, 1010, 520, 5, 5, false, t, 0); drawBarn(c, 220, 590, 0.5);
  const A = (dir: number, ph: number) => ({ dir, t: t + ph, walk: true, eat: false, seed: 5 });
  const hx = (t * 40) % 1500 - 100; drawHen(c, hx, 600, A(1, 0)); drawHen(c, 1300 - ((t * 35) % 1500), 660, A(-1, 2)); drawCow(c, 400 + Math.sin(t * 0.3) * 120, 470, A(1, 1)); drawSheep(c, 800 + Math.cos(t * 0.3) * 80, 420, A(-1, 3));
  c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, 0, W, H);
  const bob = Math.sin(t * 2) * 4; wood(c, 300, 70 + bob, 680, 190, 26);
  text(c, 'GRANJITA', 640, 175 + bob, 92, '#ffe27a', 'center', '#5a2f0e'); text(c, 'EXPRESS', 640, 240 + bob, 58, '#fff6d0', 'center', '#5a2f0e');
  drawProduct(c, 'egg', 350, 140 + bob, 2); drawProduct(c, 'milk', 930, 140 + bob, 2);
  button(c, 'Jugar', 510, 330, 260, 84, () => go('map'), { color: 'green', size: 42 });
  button(c, 'Logros', 510, 440, 125, 52, () => go('ach'), { color: 'wood', size: 20 });
  button(c, save.sound ? 'Sonido: Sí' : 'Sonido: No', 645, 440, 125, 52, () => audio.toggleSound(), { color: 'wood', size: 17 });
  const standalone = (navigator as any).standalone || matchMedia('(display-mode: standalone)').matches;
  if (!standalone) text(c, 'Para instalar: en iPhone/iPad usa Compartir → Añadir a pantalla de inicio · en Windows usa el icono de instalar de Edge/Chrome', 640, 690, 17, '#fff', 'center', 'rgba(0,0,0,.7)', 700);
}
const N = LEVELS.length;
const NODE = (i: number) => ({ x: 70 + i * (1140 / (N - 1)), y: 420 + (i % 2 ? -1 : 1) * 105 + Math.sin(i * 0.8) * 30 });
function mapScreen(c: C, t: number) {
  for (let e = 0; e < 4; e++) { c.save(); c.beginPath(); c.rect(e * W / 4, 0, W / 4 + 1, H); c.clip(); c.drawImage(ground(e), 0, 0, W, H); c.restore(); }
  c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#c9a66b'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < N; i++) { const n = NODE(i); if (!i) c.moveTo(n.x, n.y); else c.lineTo(n.x, n.y); } c.stroke();
  c.strokeStyle = '#e8d3a0'; c.lineWidth = 5; c.setLineDash([2, 14]); c.stroke(); c.setLineDash([]);
  for (let e = 0; e < 4; e++) { wood(c, e * W / 4 + 30, 100, 260, 46, 14); text(c, EPISODES[e], e * W / 4 + 160, 133, 24, '#fff6d0', 'center'); }
  wood(c, -10, -10, W + 20, 80, 0); text(c, 'Mapa de niveles', 640, 50, 36, '#fff6d0', 'center');
  icoBtn(c, 44, 36, 26, () => go('title'), g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -10); g.lineTo(-6, 0); g.lineTo(6, 10); g.stroke(); });
  icoBtn(c, W - 44, 36, 26, () => go('ach'), g => { g.fillStyle = '#6a3a10'; g.beginPath(); g.moveTo(-9, -10); g.lineTo(9, -10); g.lineTo(6, 2); g.lineTo(0, 6); g.lineTo(-6, 2); g.closePath(); g.fill(); g.fillRect(-2, 6, 4, 6); g.fillRect(-7, 11, 14, 3); });
  for (let i = 0; i < N; i++) { const n = NODE(i), id = i + 1, locked = id > save.unlocked, m = save.medals[id] || 0, cur = id === save.unlocked;
    const pulse = cur ? 1 + Math.sin(t * 4) * 0.06 : 1; c.save(); c.translate(n.x, n.y); c.scale(pulse, pulse); shadowEll(c);
    const g = c.createRadialGradient(-8, -10, 2, 0, 0, 36); g.addColorStop(0, locked ? '#b8b8b8' : '#ffe9a0'); g.addColorStop(1, locked ? '#7a7a7a' : '#e69a1e'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
    c.strokeStyle = '#6b431c'; c.lineWidth = 5; c.stroke();
    if (locked) { c.fillStyle = '#444'; rr(c, -11, -3, 22, 16, 3); c.fill(); c.strokeStyle = '#444'; c.lineWidth = 4; c.beginPath(); c.arc(0, -4, 7, Math.PI, 0); c.stroke(); }
    else text(c, String(id), 0, 11, 32, '#fff', 'center', '#7a4a10');
    c.restore(); if (m) medal(c, n.x, n.y + 56, m, 12);
    if (!locked) { c.save(); hotspot(n.x - 36, n.y - 36, 72, 72, () => { app.sel = id; audio.play('tap'); }); c.restore(); } }
  const unl = save.unlocked >= 6; button(c, unl ? '∞ Modo infinito' : '∞ Se abre en el nivel 6', 20, 640, 260, 56, () => { if (unl) startEndless(); else toast('Completa el nivel 5 para abrirlo'); }, { color: unl ? 'gold' : 'wood', size: 20, sub: unl ? `Récord: ${save.stats.bestEndless || 0}` : undefined });
  if (app.sel) levelCard(c);
}
function shadowEll(c: C) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(3, 8, 36, 34, 0, 0, TAU); c.fill(); }
import { hits } from './ui';
function hotspot(x: number, y: number, w: number, h: number, fn: () => void) { hits.push({ x, y, w, h, fn }); }
function levelCard(c: C) {
  const d = LEVELS[app.sel - 1]; dim(c, 0.5); paper(c, 390, 120, 500, 470);
  text(c, `Nivel ${d.id}`, 640, 180, 44, '#7a3f10', 'center', null); text(c, d.name, 640, 215, 26, '#8a5a2a', 'center', null, 700);
  text(c, 'Objetivos', 640, 262, 22, '#5a3a1a', 'center', null); goalLines(d).forEach((s, i) => text(c, '• ' + s, 640, 296 + i * 30, 24, '#3a2a10', 'center', null, 700));
  const y = 296 + goalLines(d).length * 30 + 12; text(c, 'Medallas por tiempo', 640, y, 20, '#5a3a1a', 'center', null);
  [3, 2, 1].forEach((m, i) => { medal(c, 500 + i * 140, y + 55, m, 16); text(c, `${Math.floor(d.medals[i] / 60)}:${String(d.medals[i] % 60).padStart(2, '0')}`, 500 + i * 140, y + 92, 20, '#5a3a1a', 'center', null); });
  if (save.bonus) text(c, `Bono diario: +${save.bonus} monedas`, 640, y + 125, 20, '#2a7a1a', 'center', null);
  button(c, 'Jugar', 420, 500, 220, 60, () => start(app.sel), { color: 'green', size: 28 }); button(c, 'Cerrar', 650, 500, 220, 60, () => { app.sel = 0; }, { color: 'wood' });
}
function achScreen(c: C) {
  c.drawImage(ground(0), 0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, W, H);
  wood(c, -10, -10, W + 20, 80, 0); text(c, 'Logros', 640, 50, 36, '#fff6d0', 'center');
  icoBtn(c, 44, 36, 26, () => go(save.unlocked > 1 || save.stats.collected ? 'map' : 'title'), g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -10); g.lineTo(-6, 0); g.lineTo(6, 10); g.stroke(); });
  ACHS.forEach((a, i) => { const x = 140 + (i % 2) * 520, y = 110 + Math.floor(i / 2) * 120, ok = save.ach[a.id]; wood(c, x, y, 480, 96, 16);
    c.fillStyle = ok ? '#ffe27a' : '#8a7a62'; c.beginPath(); c.arc(x + 48, y + 48, 30, 0, TAU); c.fill(); c.strokeStyle = '#5a3a10'; c.lineWidth = 4; c.stroke(); text(c, ok ? '★' : '?', x + 48, y + 60, 34, '#fff', 'center', '#7a4a10');
    text(c, a.name, x + 96, y + 42, 26, ok ? '#fff6d0' : '#d8c8a8', 'left'); text(c, a.desc, x + 96, y + 72, 18, '#f0e0c0', 'left', null, 600); });
  button(c, 'Exportar partida', 140, 620, 240, 56, () => { const s = JSON.stringify(save); navigator.clipboard?.writeText(s).then(() => toast('Partida copiada al portapapeles'), () => { prompt('Copia tu partida:', s); }); if (!navigator.clipboard) prompt('Copia tu partida:', s); }, { color: 'wood', size: 18 });
  button(c, 'Importar partida', 900, 620, 240, 56, () => { const s = prompt('Pega aquí tu partida exportada:'); if (!s) return; try { const o = JSON.parse(s); if (typeof o.unlocked !== 'number') throw 0; Object.assign(save, o); persist(); toast('Partida importada'); } catch { toast('Texto de partida no válido'); } }, { color: 'wood', size: 18 });
  button(c, app.confirmReset ? '¿Seguro? Toca otra vez' : 'Borrar progreso', 490, 620, 300, 56, () => { if (app.confirmReset) { resetSave(); app.confirmReset = false; toast('Progreso borrado'); } else app.confirmReset = true; }, { color: 'red', size: 20 });
}
function playScreen(c: C, t: number) {
  const L = app.level!;
  renderLevel(c, L, t, { pause: () => { L.paused = true; }, next: () => start(Math.min(N, L.def.id + 1)), retry: () => restart(L), map: () => go('map') });
  if (L.paused && L.state === 'play') pauseMenu(c, L, { resume: () => { L.paused = false; }, retry: () => restart(L), map: () => go('map') });
}
function dailyBonus() { const today = new Date().toDateString(); if (save.daily !== today) { save.daily = today; save.bonus = Math.min(300, save.bonus + 100); persist(); toast('🎁 Bono diario: +100 monedas en tu próximo nivel'); } }
dailyBonus(); checkAch();

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; app.t += dt; app.fade = Math.max(0, app.fade - dt * 3);
  const v = view(); const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1f3a1d'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(v.s, 0, 0, v.s, v.ox, v.oy); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); resetHits();
  if (app.level && app.scr === 'play') { const n = app.level.speed; for (let i = 0; i < n; i++) app.level.update(dt); }
  if (app.scr === 'title') titleScreen(c, app.t); else if (app.scr === 'map') mapScreen(c, app.t); else if (app.scr === 'ach') achScreen(c); else playScreen(c, app.t);
  drawToasts(c, dt); if (app.fade > 0) { c.fillStyle = `rgba(0,0,0,${app.fade * 0.6})`; c.fillRect(0, 0, W, H); }
  c.restore(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void [PRODUCTS, ANIMALS, rand, coin, lastX, lastY];
if ('serviceWorker' in navigator && location.protocol !== 'file:') addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
