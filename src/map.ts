import { C, W, H, TAU, text, rr, mulberry, clamp } from './util';
import { LEVELS, EPISODES } from './data';
import { save } from './save';
import { makeMapGround, drawProp, PropKind, cloud } from './art';
import { wood, medal, icoBtn, button, hits } from './ui';
import { tr } from './i18n';
import { STICKERS, drawSticker, stickerCount } from './stickers';

export const REG = 1025, WORLD = REG * 5, N = LEVELS.length;
export const cam = { x: 0, v: 0, tgt: null as number | null, drag: false, sx: 0, cx: 0, moved: 0, lastX: 0, lastT: 0 };
export const nodePos = (i: number) => { const e = Math.floor(i / 5), k = i % 5; return { x: e * REG + 135 + k * 188, y: 400 + Math.sin(i * 0.75) * 88 + Math.cos(i * 1.7) * 34 }; };
export function centerOn(id: number) { cam.x = clamp(nodePos(Math.min(id, N) - 1).x - W / 2, 0, WORLD - W); cam.v = 0; cam.tgt = null; }
export const clampCam = () => { cam.x = clamp(cam.x, 0, WORLD - W); };

const regions: HTMLCanvasElement[] = []; const grounds: HTMLCanvasElement[] = [];
const S = 1.5;
function road(c: C, ox: number) {
  const pts = [{ x: -80, y: 430 }, ...Array.from({ length: N }, (_, i) => nodePos(i)), { x: WORLD + 80, y: 400 }];
  const path = () => { c.beginPath(); c.moveTo(pts[0].x - ox, pts[0].y);
    for (let i = 0; i < pts.length - 1; i++) { const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      c.bezierCurveTo(p1.x + (p2.x - p0.x) / 6 - ox, p1.y + (p2.y - p0.y) / 6, p2.x - (p3.x - p1.x) / 6 - ox, p2.y - (p3.y - p1.y) / 6, p2.x - ox, p2.y); } };
  c.lineCap = 'round'; c.lineJoin = 'round';
  path(); c.strokeStyle = 'rgba(40,25,10,.28)'; c.lineWidth = 50; c.save(); c.translate(0, 6); c.stroke(); c.restore();
  path(); c.strokeStyle = '#8a6a3a'; c.lineWidth = 46; c.stroke();
  path(); c.strokeStyle = '#d2b47a'; c.lineWidth = 38; c.stroke();
  path(); c.strokeStyle = '#e4cb94'; c.lineWidth = 22; c.stroke();
  path(); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.setLineDash([2, 18]); c.stroke(); c.setLineDash([]);
}
function buildRegion(e: number) {
  const cv = document.createElement('canvas'); cv.width = REG * S; cv.height = H * S; const c = cv.getContext('2d')!; c.scale(S, S);
  const g = grounds[e] || (grounds[e] = makeMapGround(e)); c.drawImage(g, e % 2 ? 510 : 0, 0, REG * 2, H * 2, 0, 0, REG, H);
  if (e < 4) { const n = grounds[e + 1] || (grounds[e + 1] = makeMapGround(e + 1)); for (let i = 0; i < 24; i++) { c.globalAlpha = (i + 1) / 24; c.drawImage(n, (i * 4 + 0) * 2, 0, 8, H * 2, REG - 96 + i * 4, 0, 4.2, H); } c.globalAlpha = 1; }
  c.save(); c.beginPath(); c.rect(0, 0, REG, H); c.clip(); road(c, e * REG); c.restore();
  const r = mulberry(77 + e * 19);
  const back: PropKind[][] = [['windmill', 'house', 'tree', 'haystack'], ['house', 'haystack', 'tree', 'pumpkin'], ['cabin', 'tree', 'snowman', 'tree'], ['lighthouse', 'house', 'tree', 'boat'], ['mesa', 'cactus', 'mesa', 'cabin']];
  const front: PropKind[][] = [['tree', 'haystack', 'tree', 'sign'], ['pumpkin', 'tree', 'haystack', 'tree'], ['snowman', 'tree', 'cabin', 'tree'], ['umbrella', 'tree', 'boat', 'tree'], ['cactus', 'haystack', 'cactus', 'sign']];
  const items: [PropKind, number, number, number][] = [];
  for (let k = 0; k < 6; k++) items.push([back[e][k % 4], 340 + k * 125 + r() * 30, 205 + r() * 30, 0.7 + r() * 0.15]);
  for (let k = 0; k < 8; k++) items.push([front[e][k % 4], 60 + k * 125 + r() * 50, 610 + r() * 70, 0.9 + r() * 0.25]);
  items.sort((a, b) => a[2] - b[2]);
  for (const [k, x, y, s] of items) { const hh = nodePos(0); void hh; drawProp(c, k, x, y, s, e, r); }
  if (e === 0 || e === 3) { c.fillStyle = e === 3 ? '#fff0c0' : '#bba37a'; c.beginPath(); c.ellipse(560, 655, 120, 36, 0, 0, TAU); c.fill(); const wg = c.createLinearGradient(0, 630, 0, 680); wg.addColorStop(0, e === 3 ? '#7fe8e0' : '#5fb6ea'); wg.addColorStop(1, e === 3 ? '#1fa8b8' : '#2f86c6'); c.fillStyle = wg; c.beginPath(); c.ellipse(560, 656, 108, 28, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(540, 652, 34, 7, 0, 0, TAU); c.stroke(); }
  // letrero de episodio colgado entre dos postes
  const sx = 28; c.fillStyle = '#6b4423'; rr(c, sx, 140, 12, 110, 3); c.fill(); rr(c, sx + 250, 140, 12, 110, 3); c.fill();
  wood(c, sx - 4, 146, 270, 70, 18); text(c, `Episodio ${e + 1}`, sx + 131, 172, 16, '#f2d8a0', 'center', null, 700); text(c, EPISODES[e], sx + 131, 201, 26, '#fff6d0', 'center');
  c.strokeStyle = '#4a2c14'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx + 20, 146); c.lineTo(sx + 14, 138); c.moveTo(sx + 240, 146); c.lineTo(sx + 252, 138); c.stroke();
  return cv;
}
function ep(e: number) { return regions[e] || (regions[e] = buildRegion(e)); }

export function drawMap(c: C, t: number, dt: number, act: { back: () => void; ach: () => void; album: () => void; endless: () => void; pick: (id: number) => void; sel: number }) {
  // inercia / destino suave
  if (!cam.drag) { if (cam.tgt !== null) { cam.x += (cam.tgt - cam.x) * Math.min(1, dt * 7); if (Math.abs(cam.tgt - cam.x) < 1) cam.tgt = null; } else { cam.x += cam.v * dt; cam.v *= Math.pow(0.04, dt); if (Math.abs(cam.v) < 5) cam.v = 0; } }
  clampCam(); const cx = cam.x;
  for (let e = 0; e < 5; e++) { const x0 = e * REG - cx; if (x0 > W || x0 + REG < 0) continue; c.drawImage(ep(e), x0, 0, REG, H); }
  // sombras de nubes y nubes
  for (let i = 0; i < 9; i++) { const wx = ((i * 520 + t * 14) % (WORLD + 400)) - 200, sxp = wx - cx * 0.85; if (sxp < -200 || sxp > W + 200) continue; const yy = 180 + (i * 97) % 420;
    c.fillStyle = 'rgba(20,50,20,.10)'; c.beginPath(); c.ellipse(sxp, yy + 80, 110, 26, 0, 0, TAU); c.fill(); if (i % 2 === 0) cloud(c, sxp, 100 + (i * 31) % 40, 0.9 + (i % 3) * 0.2, 0.9); }
  // nodos
  const cur = save.unlocked;
  for (let i = 0; i < N; i++) { const p = nodePos(i), x = p.x - cx, y = p.y; if (x < -80 || x > W + 80) continue; const id = i + 1, locked = id > cur, m = save.medals[id] || 0, isCur = id === cur;
    const pulse = isCur ? 1 + Math.sin(t * 4) * 0.06 : 1; c.save(); c.translate(x, y); c.scale(pulse, pulse);
    if (isCur) { c.fillStyle = 'rgba(255,240,150,.35)'; c.beginPath(); c.arc(0, 0, 54 + Math.sin(t * 4) * 5, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(3, 14, 42, 34, 0, 0, TAU); c.fill();
    const rg = c.createRadialGradient(-10, -14, 3, 0, 0, 42); rg.addColorStop(0, locked ? '#d0d0d0' : '#fff1b8'); rg.addColorStop(0.5, locked ? '#9a9a9a' : '#ffc233'); rg.addColorStop(1, locked ? '#686868' : '#d98a14');
    c.fillStyle = locked ? '#5a4a3a' : '#7a4a1c'; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.fillStyle = rg; c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 30, Math.PI * 1.1, Math.PI * 1.7); c.stroke();
    if (locked) { c.fillStyle = '#3a3a3a'; rr(c, -12, -2, 24, 18, 3); c.fill(); c.strokeStyle = '#3a3a3a'; c.lineWidth = 4.5; c.beginPath(); c.arc(0, -4, 8, Math.PI, 0); c.stroke(); }
    else text(c, String(id), 0, 12, 34, '#fff', 'center', '#8a4a10');
    c.restore();
    if (!locked) { wood(c, x - 50, y + 46, 100, 24, 8); text(c, tr(LEVELS[i].name).length > 15 ? tr(LEVELS[i].name).slice(0, 14) + '…' : LEVELS[i].name, x, y + 63, 12, '#fff6d0', 'center', null, 700); }
    if (m) { for (let k = 0; k < 3; k++) { c.fillStyle = k < m ? '#ffd23f' : 'rgba(0,0,0,.4)'; c.strokeStyle = '#7a4a10'; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rad = q % 2 ? 4 : 9; c.lineTo(x - 20 + k * 20 + Math.cos(a) * rad, y - 52 + Math.sin(a) * rad + (k === 1 ? -4 : 0)); } c.closePath(); c.fill(); c.stroke(); } }
    if (isCur) { const by = -66 - Math.abs(Math.sin(t * 5)) * 12; c.fillStyle = '#ff5a3a'; c.strokeStyle = '#7a1a0a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + by + 24); c.lineTo(x - 15, y + by); c.lineTo(x + 15, y + by); c.closePath(); c.fill(); c.stroke(); }
    if (!locked && !act.sel) hits.push({ x: x - 44, y: y - 44, w: 88, h: 92, fn: () => act.pick(id), up: true }); }
  // viñeta lateral
  for (const [x0, dir] of [[0, 1], [W, -1]] as [number, number][]) { const g = c.createLinearGradient(x0, 0, x0 + dir * 70, 0); g.addColorStop(0, 'rgba(10,30,10,.35)'); g.addColorStop(1, 'rgba(10,30,10,0)'); c.fillStyle = g; c.fillRect(Math.min(x0, x0 + dir * 70), 70, 70, H); }
  // barra superior
  wood(c, -10, -10, W + 20, 84, 0); text(c, 'Mapa de granjas', 640, 52, 38, '#fff6d0', 'center');
  icoBtn(c, 44, 38, 26, act.back, g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, -10); g.lineTo(-6, 0); g.lineTo(6, 10); g.stroke(); });
  icoBtn(c, W - 44, 38, 26, act.ach, g => { g.fillStyle = '#6a3a10'; g.beginPath(); g.moveTo(-9, -10); g.lineTo(9, -10); g.lineTo(6, 2); g.lineTo(0, 6); g.lineTo(-6, 2); g.closePath(); g.fill(); g.fillRect(-2, 6, 4, 6); g.fillRect(-7, 11, 14, 3); });
  icoBtn(c, W - 106, 38, 26, act.album, g => { g.fillStyle = '#6a3a10'; rr(g, -11, -11, 22, 22, 5); g.fill(); g.fillStyle = '#ffd96a'; g.beginPath(); g.arc(0, 0, 6, 0, TAU); g.fill(); });
  let stars = 0; for (const k of Object.keys(save.medals)) stars += save.medals[+k]; wood(c, 96, 16, 150, 44, 12); c.fillStyle = '#ffd23f'; c.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rad = q % 2 ? 6 : 13; c.lineTo(124 + Math.cos(a) * rad, 38 + Math.sin(a) * rad); } c.closePath(); c.fill(); text(c, `${stars}/${N * 3}`, 146, 47, 24, '#fff', 'left');
  wood(c, 262, 16, 130, 44, 12); drawSticker(c, STICKERS[0], 288, 38, 14, 3); text(c, `${stickerCount()}/${STICKERS.length}`, 312, 47, 22, '#fff', 'left');
  // navegación inferior
  const centerEp = Math.min(4, Math.floor((cx + W / 2) / REG));
  wood(c, 190, 642, 900, 68, 16);
  for (let e = 0; e < 5; e++) { const bx = 262 + e * 152, on = e === centerEp; button(c, EPISODES[e], bx, 650, 146, 46, () => { cam.tgt = clamp(e * REG, 0, WORLD - W); cam.v = 0; }, { color: on ? 'gold' : 'wood', size: 14 }); }
  icoBtn(c, 226, 674, 24, () => { cam.tgt = clamp(cx - 640, 0, WORLD - W); }, g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(5, -10); g.lineTo(-6, 0); g.lineTo(5, 10); g.stroke(); });
  icoBtn(c, 1052, 674, 24, () => { cam.tgt = clamp(cx + 640, 0, WORLD - W); }, g => { g.strokeStyle = '#6a3a10'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, -10); g.lineTo(6, 0); g.lineTo(-5, 10); g.stroke(); });
  const unl = save.unlocked >= 6; button(c, unl ? '∞ Infinito' : '∞ Nivel 6', 20, 648, 150, 56, act.endless, { color: unl ? 'gold' : 'wood', size: 18, sub: unl ? `Récord ${save.stats.bestEndless || 0}` : undefined });
  // minimapa
  c.fillStyle = 'rgba(0,0,0,.4)'; rr(c, 400, 84, 480, 14, 7); c.fill(); c.fillStyle = '#ffd23f'; rr(c, 400 + (cx / WORLD) * 480, 84, (W / WORLD) * 480, 14, 7); c.fill();
  for (let i = 0; i < N; i++) { c.fillStyle = i + 1 <= cur ? '#fff' : 'rgba(255,255,255,.3)'; c.beginPath(); c.arc(400 + (nodePos(i).x / WORLD) * 480, 91, 2.4, 0, TAU); c.fill(); }
  void medal;
}
