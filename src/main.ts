import { W, H, C, TAU, text, rr, clamp } from './util';
import { LEVELS, ACHS, makeEndless } from './data';
import { Level } from './game';
import { save, persist, resetSave } from './save';
import { audio } from './audio';
import { checkAch, toast } from './ach';
import { renderLevel, pauseMenu, goalLines, ground } from './render';
import { resetHits, pressAt, hot, button, wood, paper, medal, icoBtn, dim, drawToasts, hits } from './ui';
import { drawHen, drawCow, drawSheep, drawProduct, drawBarn, drawWell, drawPig, cloud } from './art';
import { cam, drawMap, centerOn, clampCam, WORLD } from './map';
import { STICKERS, drawSticker, stickerCount } from './stickers';
import { toggleLang, lang, tr } from './i18n';

const canvas = document.getElementById('game') as HTMLCanvasElement; const ctx = canvas.getContext('2d')!;
function resize() { const dpr = Math.min(window.devicePixelRatio || 1, 3); canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr); }
addEventListener('resize', resize); resize();
const view = () => { const s = Math.min(canvas.width / W, canvas.height / H); return { s, ox: (canvas.width - W * s) / 2, oy: (canvas.height - H * s) / 2 }; };

type Scr = 'title' | 'map' | 'play' | 'ach' | 'album';
const app = { scr: 'title' as Scr, level: null as Level | null, sel: 0, fade: 0, t: 0, confirmReset: false, back: 'title' as Scr };
(window as any).__app = app; (window as any).__start = (id: number) => start(id);
function go(s: Scr) { app.scr = s; app.sel = 0; app.fade = 1; if (s === 'map') centerOn(save.unlocked); }
function startEndless() { app.level = new Level(makeEndless()); audio.setTheme(app.level.def.theme); app.sel = 0; go('play'); }
function restart(L: Level) { if (L.def.endless) startEndless(); else start(L.def.id); }
function start(id: number) { app.level = new Level(LEVELS[id - 1]); audio.setTheme(LEVELS[id - 1].theme); app.sel = 0; go('play'); }

// ---- Entrada ----
function logical(ev: { clientX: number; clientY: number }) { const v = view(); return { x: (ev.clientX * (canvas.width / innerWidth) - v.ox) / v.s, y: (ev.clientY * (canvas.height / innerHeight) - v.oy) / v.s }; }
canvas.addEventListener('pointerdown', ev => {
  ev.preventDefault(); audio.unlock(); canvas.setPointerCapture?.(ev.pointerId); const p = logical(ev); hot.x = p.x; hot.y = p.y; hot.down = true;
  if (pressAt(p.x, p.y)) return;
  if (app.scr === 'map' && !app.sel) { cam.drag = true; cam.sx = p.x; cam.cx = cam.x; cam.moved = 0; cam.v = 0; cam.tgt = null; cam.lastX = p.x; cam.lastT = performance.now(); return; }
  if (app.scr === 'play' && app.level && !app.level.paused && !app.level.panel) app.level.tap(p.x, p.y);
});
canvas.addEventListener('pointermove', ev => {
  const p = logical(ev); hot.x = p.x; hot.y = p.y; if (!cam.drag) return;
  cam.moved = Math.max(cam.moved, Math.abs(p.x - cam.sx)); cam.x = cam.cx - (p.x - cam.sx); clampCam();
  const now = performance.now(), dtm = Math.max(1, now - cam.lastT); cam.v = cam.v * 0.5 + (-(p.x - cam.lastX) / dtm * 1000) * 0.5; cam.lastX = p.x; cam.lastT = now;
});
const release = (ev: PointerEvent) => { hot.down = false; if (cam.drag) { cam.drag = false; if (cam.moved < 10) { cam.v = 0; const p = logical(ev); pressAt(p.x, p.y, true); } else if (performance.now() - cam.lastT > 90) cam.v = 0; } };
addEventListener('pointerup', release); addEventListener('pointercancel', release);
canvas.addEventListener('wheel', ev => { if (app.scr === 'map' && !app.sel) { ev.preventDefault(); cam.x += (Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.deltaY) * 1.2; cam.tgt = null; clampCam(); } }, { passive: false });
addEventListener('keydown', e => {
  if (app.scr === 'map' && !app.sel) { if (e.key === 'ArrowRight') cam.tgt = clamp(cam.x + 500, 0, WORLD - W); if (e.key === 'ArrowLeft') cam.tgt = clamp(cam.x - 500, 0, WORLD - W); }
  if (app.scr !== 'play' || !app.level) return;
  if (e.key === ' ' || e.key === 'Escape' || e.key === 'p') { e.preventDefault(); if (app.level.panel) app.level.panel = null; else if (app.level.state === 'play') app.level.paused = !app.level.paused; }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && app.level && app.level.state === 'play') app.level.paused = true; });

// ---- Pantallas ----
function sunRays(c: C, x: number, y: number, t: number) {
  c.save(); c.translate(x, y); c.rotate(t * 0.05); for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.fillStyle = i % 2 ? 'rgba(255,240,170,.16)' : 'rgba(255,240,170,.05)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-60, -900); c.lineTo(60, -900); c.closePath(); c.fill(); } c.restore();
}
function titleScreen(c: C, t: number) {
  c.drawImage(ground(0), 0, 0, W, H); sunRays(c, 640, 120, t);
  for (let i = 0; i < 5; i++) cloud(c, ((i * 330 + t * 16) % 1700) - 200, 90 + (i * 53) % 120, 1 + (i % 3) * 0.25, 0.9);
  drawWell(c, 1030, 520, 5, 5, false, t, 0); drawBarn(c, 200, 600, 0.5);
  const A = (dir: number, ph: number) => ({ dir, t: t + ph, walk: true, eat: false, seed: 5 });
  drawHen(c, (t * 40) % 1500 - 100, 610, A(1, 0)); drawHen(c, 1300 - ((t * 35) % 1500), 670, A(-1, 2)); drawCow(c, 420 + Math.sin(t * 0.3) * 120, 500, A(1, 1)); drawSheep(c, 820 + Math.cos(t * 0.3) * 80, 450, A(-1, 3)); drawPig(c, 640 + Math.sin(t * 0.4) * 160, 600, A(1, 4));
  c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, 0, W, H);
  const bob = Math.sin(t * 2) * 4; wood(c, 290, 56 + bob, 700, 210, 28);
  c.fillStyle = '#c9402e'; c.beginPath(); c.moveTo(250, 200 + bob); c.lineTo(330, 188 + bob); c.lineTo(330, 238 + bob); c.lineTo(250, 250 + bob); c.lineTo(274, 225 + bob); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1030, 200 + bob); c.lineTo(950, 188 + bob); c.lineTo(950, 238 + bob); c.lineTo(1030, 250 + bob); c.lineTo(1006, 225 + bob); c.closePath(); c.fill();
  text(c, 'GRANJITA', 640, 168 + bob, 94, '#ffe27a', 'center', '#5a2f0e'); wood(c, 420, 186 + bob, 440, 56, 14); text(c, 'EXPRESS', 640, 230 + bob, 48, '#fff6d0', 'center', '#5a2f0e');
  drawProduct(c, 'egg', 350, 130 + bob, 2.2); drawProduct(c, 'milk', 930, 130 + bob, 2.2);
  button(c, 'Jugar', 500, 320, 280, 88, () => go('map'), { color: 'green', size: 44 });
  button(c, 'Logros', 300, 430, 160, 54, () => { app.back = 'title'; go('ach'); }, { color: 'wood', size: 20 });
  button(c, 'Stickers', 470, 430, 160, 54, () => { app.back = 'title'; go('album'); }, { color: 'wood', size: 20, sub: `${stickerCount()}/${STICKERS.length}` });
  button(c, save.sound ? 'Sonido: Sí' : 'Sonido: No', 640, 430, 160, 54, () => audio.toggleSound(), { color: 'wood', size: 18 });
  button(c, lang() === 'en' ? 'Language: EN' : 'Idioma: ES', 810, 430, 170, 54, () => toggleLang(), { color: 'wood', size: 18 });
  const standalone = (navigator as any).standalone || matchMedia('(display-mode: standalone)').matches;
  if (!standalone) text(c, 'Instalar: iPhone/iPad → Compartir → Añadir a pantalla de inicio · Windows → icono de instalar de Edge/Chrome', 640, 692, 17, '#fff', 'center', 'rgba(0,0,0,.7)', 700);
}
function mapScreen(c: C, t: number, dt: number) {
  drawMap(c, t, dt, { back: () => go('title'), ach: () => { app.back = 'map'; go('ach'); }, album: () => { app.back = 'map'; go('album'); },
    endless: () => { if (save.unlocked >= 6) startEndless(); else toast('Completa el nivel 5 para abrirlo'); }, pick: id => { app.sel = id; audio.play('tap'); }, sel: app.sel });
  if (app.sel) levelCard(c);
}
function levelCard(c: C) {
  const d = LEVELS[app.sel - 1]; dim(c, 0.5); paper(c, 380, 100, 520, 500);
  const stk = STICKERS.find(s => s.level === d.id)!; drawSticker(c, stk, 800, 190, 46);
  text(c, `Nivel ${d.id}`, 590, 165, 46, '#7a3f10', 'center', null); text(c, d.name, 590, 200, 26, '#8a5a2a', 'center', null, 700);
  text(c, 'Objetivos', 640, 262, 22, '#5a3a1a', 'center', null); goalLines(d).forEach((s, i) => text(c, '• ' + s, 640, 296 + i * 30, 24, '#3a2a10', 'center', null, 700));
  const y = 296 + goalLines(d).length * 30 + 14; text(c, 'Medallas por tiempo', 640, y, 20, '#5a3a1a', 'center', null);
  [3, 2, 1].forEach((m, i) => { medal(c, 500 + i * 140, y + 55, m, 16); text(c, `${Math.floor(d.medals[i] / 60)}:${String(d.medals[i] % 60).padStart(2, '0')}`, 500 + i * 140, y + 92, 20, '#5a3a1a', 'center', null); });
  if (save.bonus) text(c, `Bono diario: +${save.bonus} monedas`, 640, y + 125, 20, '#2a7a1a', 'center', null);
  button(c, 'Jugar', 410, 510, 220, 60, () => start(app.sel), { color: 'green', size: 28 }); button(c, 'Cerrar', 650, 510, 220, 60, () => { app.sel = 0; }, { color: 'wood' });
}
function backBtn(c: C) { icoBtn(c, 44, 38, 26, () => go(app.back), g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -10); g.lineTo(-6, 0); g.lineTo(6, 10); g.stroke(); }); }
function achScreen(c: C) {
  c.drawImage(ground(0), 0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(0, 0, W, H);
  wood(c, -10, -10, W + 20, 84, 0); text(c, `Logros ${ACHS.filter(a => save.ach[a.id]).length}/${ACHS.length}`, 640, 52, 38, '#fff6d0', 'center'); backBtn(c);
  ACHS.forEach((a, i) => { const x = 40 + (i % 3) * 410, y = 96 + Math.floor(i / 3) * 100, ok = save.ach[a.id]; wood(c, x, y, 390, 88, 16);
    c.fillStyle = ok ? '#ffe27a' : '#8a7a62'; c.beginPath(); c.arc(x + 46, y + 44, 28, 0, TAU); c.fill(); c.strokeStyle = '#5a3a10'; c.lineWidth = 4; c.stroke(); text(c, ok ? '★' : '?', x + 46, y + 56, 32, '#fff', 'center', '#7a4a10');
    text(c, a.name, x + 88, y + 38, 24, ok ? '#fff6d0' : '#d8c8a8', 'left'); text(c, a.desc, x + 88, y + 66, 16, '#f0e0c0', 'left', null, 600); });
  button(c, 'Exportar partida', 40, 628, 230, 54, () => { const s = JSON.stringify(save); if (navigator.clipboard) navigator.clipboard.writeText(s).then(() => toast('Partida copiada'), () => { prompt('Copia tu partida:', s); }); else prompt('Copia tu partida:', s); }, { color: 'wood', size: 17 });
  button(c, 'Importar partida', 290, 628, 230, 54, () => { const s = prompt('Pega aquí tu partida exportada:'); if (!s) return; try { const o = JSON.parse(s); if (typeof o.unlocked !== 'number') throw 0; Object.assign(save, o); persist(); toast('Partida importada'); } catch { toast('Texto de partida no válido'); } }, { color: 'wood', size: 17 });
  button(c, app.confirmReset ? '¿Seguro? Toca otra vez' : 'Borrar progreso', 950, 628, 290, 54, () => { if (app.confirmReset) { resetSave(); app.confirmReset = false; toast('Progreso borrado'); } else app.confirmReset = true; }, { color: 'red', size: 18 });
}
function albumScreen(c: C, t: number) {
  c.fillStyle = '#5a3a1c'; c.fillRect(0, 0, W, H); for (let i = 0; i < H; i += 12) { c.fillStyle = i % 24 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.03)'; c.fillRect(0, i, W, 6); }
  wood(c, -10, -10, W + 20, 84, 0); text(c, `Álbum de stickers ${stickerCount()}/${STICKERS.length}`, 640, 52, 36, '#fff6d0', 'center'); backBtn(c);
  paper(c, 50, 96, 1180, 586);
  STICKERS.forEach((s, i) => { const col = i % 7, row = Math.floor(i / 7), cx = 150 + col * 163, cy = 175 + row * 142; const st = s; void st;
    drawSticker(c, s, cx, cy, 44); text(c, s.level ? `${s.level}. ${s.name}` : s.name, cx, cy + 66, 14, '#5a3a1a', 'center', null, 700);
    const sc = s.level ? (save.medals[s.level] || 0) : (save.ach['s_' + s.id] ? 1 : 0); if (!sc && !s.level && s.hint) text(c, tr(s.hint).length > 24 ? tr(s.hint).slice(0, 23) + '…' : s.hint, cx, cy + 82, 11, '#8a6a3a', 'center', null, 600); });
  void t;
}
function playScreen(c: C, t: number) {
  const L = app.level; if (!L) { go('map'); return; }
  renderLevel(c, L, t, { pause: () => { L.paused = true; }, next: () => start(Math.min(LEVELS.length, L.def.id + 1)), retry: () => restart(L), map: () => go('map') });
  if (L.paused && L.state === 'play') pauseMenu(c, L, { resume: () => { L.paused = false; }, retry: () => restart(L), map: () => go('map') });
}
function dailyBonus() { const today = new Date().toDateString(); if (save.daily !== today) { save.daily = today; save.bonus = Math.min(300, save.bonus + 100); persist(); toast('🎁 Bono diario: +100 monedas en tu próximo nivel'); } }
dailyBonus(); checkAch(); document.documentElement.lang = lang(); if (lang() === 'en') { const r = document.getElementById('rot'); if (r) r.innerHTML = '<b>📱</b>Rotate your device to landscape to play'; }

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; app.t += dt; app.fade = Math.max(0, app.fade - dt * 3);
  const v = view(); const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#1f3a1d'; c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(v.s, 0, 0, v.s, v.ox, v.oy); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); resetHits();
  if (innerHeight > innerWidth && innerWidth < 900 && app.level && app.level.state === 'play') app.level.paused = true;
  if (app.level && app.scr === 'play') { const n = app.level.speed; for (let i = 0; i < n; i++) app.level.update(dt); }
  if (app.scr === 'title') titleScreen(c, app.t); else if (app.scr === 'map') mapScreen(c, app.t, dt); else if (app.scr === 'ach') achScreen(c); else if (app.scr === 'album') albumScreen(c, app.t); else playScreen(c, app.t);
  drawToasts(c, dt, app.scr === 'title' ? 300 : 92); if (app.fade > 0) { c.fillStyle = `rgba(0,0,0,${app.fade * 0.6})`; c.fillRect(0, 0, W, H); }
  c.restore(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
void [rr, hits];
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('✨ Nueva versión instalada. Recarga para verla'); });
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
