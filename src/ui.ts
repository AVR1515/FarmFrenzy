import { C, W, H, TAU, rr, text } from './util';
import { toasts } from './ach';
import { tr } from './i18n';
import type { Prod } from './data';
import { drawProduct } from './art';

export const hits: { x: number; y: number; w: number; h: number; fn: () => void; up?: boolean }[] = [];
export const resetHits = () => { hits.length = 0; };
export function pressAt(x: number, y: number, up = false) { for (let i = hits.length - 1; i >= 0; i--) { const h = hits[i]; if (!!h.up !== up) continue; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(); return true; } } return false; }
export const hot = { x: -1, y: -1, down: false };

export function wood(c: C, x: number, y: number, w: number, h: number, r = 12) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#b7814a'); g.addColorStop(0.5, '#9a6633'); g.addColorStop(1, '#6f4524');
  c.fillStyle = g; rr(c, x, y, w, h, r); c.fill(); c.restore();
  c.save(); rr(c, x, y, w, h, r); c.clip(); c.strokeStyle = 'rgba(60,30,10,.22)'; c.lineWidth = 1.5;
  for (let i = 0; i < h; i += 9) { c.beginPath(); c.moveTo(x, y + i + Math.sin(i) * 2); c.bezierCurveTo(x + w * 0.3, y + i - 3, x + w * 0.7, y + i + 4, x + w, y + i); c.stroke(); } c.restore();
  c.strokeStyle = 'rgba(255,225,170,.5)'; c.lineWidth = 2; rr(c, x + 1.5, y + 1.5, w - 3, h - 3, r); c.stroke();
  c.strokeStyle = '#4a2c14'; c.lineWidth = 2; rr(c, x, y, w, h, r); c.stroke();
  if (w > 200 && h > 70 && r >= 16) for (const [nx, ny] of [[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]]) { const g = c.createRadialGradient(nx - 1.5, ny - 1.5, 0.5, nx, ny, 6); g.addColorStop(0, '#f4f0e0'); g.addColorStop(1, '#7a7468'); c.fillStyle = g; c.beginPath(); c.arc(nx, ny, 5, 0, 6.2832); c.fill(); c.strokeStyle = 'rgba(40,25,10,.6)'; c.lineWidth = 1; c.stroke(); }
}
export function paper(c: C, x: number, y: number, w: number, h: number) {
  c.save(); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24; c.shadowOffsetY = 8; wood(c, x - 10, y - 10, w + 20, h + 20, 20); c.restore();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#fbf0d4'); g.addColorStop(1, '#efdcae'); c.fillStyle = g; rr(c, x, y, w, h, 12); c.fill();
  c.strokeStyle = 'rgba(120,80,30,.35)'; c.lineWidth = 2; rr(c, x + 6, y + 6, w - 12, h - 12, 9); c.stroke();
}
export interface BtnOpt { color?: 'green' | 'gold' | 'red' | 'wood'; disabled?: boolean; size?: number; sub?: string }
export function button(c: C, label: string, x: number, y: number, w: number, h: number, fn: () => void, o: BtnOpt = {}) {
  const pal = { green: ['#8fdc5a', '#4aa334', '#2d6e22'], gold: ['#ffd96a', '#f0a626', '#a8690f'], red: ['#ff8a72', '#d9452e', '#8c2414'], wood: ['#c99a62', '#9a6633', '#5e3a1c'] }[o.color || 'gold'];
  const pressed = hot.down && hot.x >= x && hot.x <= x + w && hot.y >= y && hot.y <= y + h, dy = pressed ? 3 : 0;
  c.save(); if (o.disabled) c.globalAlpha = 0.55;
  c.fillStyle = pal[2]; rr(c, x, y + 5, w, h, h / 3); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); c.fillStyle = g; rr(c, x, y + dy, w, h, h / 3); c.fill();
  c.fillStyle = 'rgba(255,255,255,.28)'; rr(c, x + 5, y + dy + 4, w - 10, h * 0.35, h / 4); c.fill();
  c.strokeStyle = pal[2]; c.lineWidth = 2; rr(c, x, y + dy, w, h, h / 3); c.stroke();
  text(c, label, x + w / 2, y + dy + h / 2 + (o.size || 24) * 0.33 - (o.sub ? 7 : 0), o.size || 24, '#fff', 'center', pal[2]);
  if (o.sub) text(c, o.sub, x + w / 2, y + dy + h - 11, 15, '#fff6d0', 'center', pal[2]);
  c.restore(); if (!o.disabled) hits.push({ x, y, w, h, fn });
}
export function coin(c: C, x: number, y: number, r = 12) {
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.6, '#ffc928'); g.addColorStop(1, '#c98a0a');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#8a5a08'; c.lineWidth = 2; c.stroke();
  c.strokeStyle = 'rgba(138,90,8,.6)'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r * 0.65, 0, TAU); c.stroke();
}
export function medal(c: C, x: number, y: number, m: number, r = 20) {
  const col = [['#aaa', '#777'], ['#e0a070', '#a8683a'], ['#eef0f4', '#a9b0bc'], ['#ffe27a', '#e0a21a']][m];
  c.fillStyle = m ? '#c9402e' : '#888'; c.beginPath(); c.moveTo(x - r * 0.95, y - r * 1.55); c.lineTo(x - r * 0.45, y - r * 1.55); c.lineTo(x + r * 0.2, y - r * 0.3); c.lineTo(x - r * 0.3, y - r * 0.3); c.closePath(); c.fill(); c.fillStyle = m ? '#a8301f' : '#6a6a6a'; c.beginPath(); c.moveTo(x + r * 0.95, y - r * 1.55); c.lineTo(x + r * 0.45, y - r * 1.55); c.lineTo(x - r * 0.2, y - r * 0.3); c.lineTo(x + r * 0.3, y - r * 0.3); c.closePath(); c.fill();
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2; c.stroke();
  if (m) { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.28 : r * 0.62; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath(); c.fill(); }
}
export function icoBtn(c: C, x: number, y: number, r: number, fn: () => void, draw: (c: C) => void) {
  c.save(); c.translate(x, y); const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#ffd96a'); g.addColorStop(1, '#d98f1c'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = '#7a4a10'; c.lineWidth = 3; c.stroke(); draw(c); c.restore(); hits.push({ x: x - r, y: y - r, w: r * 2, h: r * 2, fn });
}
export function chip(c: C, p: Prod, have: number, need: number, x: number, y: number, compact = false) {
  const done = have >= need; c.fillStyle = done ? 'rgba(90,200,90,.45)' : 'rgba(0,0,0,.3)'; rr(c, x, y, compact ? 58 : 92, 44, 12); c.fill();
  if (compact) { drawProduct(c, p, x + 29, y + 14, 0.62); text(c, `${Math.min(have, need)}/${need}`, x + 29, y + 38, 13, done ? '#d8ffd0' : '#fff', 'center', 'rgba(0,0,0,.6)'); return; }
  drawProduct(c, p, x + 22, y + 22, 0.95); text(c, `${Math.min(have, need)}/${need}`, x + 40, y + 29, 19, done ? '#d8ffd0' : '#fff', 'left', 'rgba(0,0,0,.6)');
}
export function drawToasts(c: C, dt: number, y0 = 92) {
  for (let i = toasts.length - 1; i >= 0; i--) { const t = toasts[i]; t.t += dt; if (t.t > 3.2) { toasts.splice(i, 1); continue; } }
  toasts.slice(0, 3).forEach((t, i) => { const a = Math.min(1, t.t * 4, (3.2 - t.t) * 3), y = y0 + i * 44, x = W - 320 + (1 - a) * 40; c.globalAlpha = a; wood(c, x, y, 300, 36, 12); text(c, tr(t.s).length > 27 ? tr(t.s).slice(0, 26) + '…' : t.s, x + 150, y + 25, 17, '#fff6d0', 'center'); c.globalAlpha = 1; });
}
export function dim(c: C, a = 0.55) { c.fillStyle = `rgba(10,25,10,${a})`; c.fillRect(0, 0, W, H); hits.push({ x: 0, y: 0, w: W, h: H, fn: () => {} }); }
