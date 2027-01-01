import { W, H, C, TAU, mulberry, rr } from './util';
import type { Prod, FacKind, PredKind } from './data';

const ell = (c: C, x: number, y: number, rx: number, ry: number, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); };
const lg = (c: C, x0: number, y0: number, x1: number, y1: number, s: [number, string][]) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rg = (c: C, x: number, y: number, r0: number, r1: number, s: [number, string][]) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
export const shadow = (c: C, x: number, y: number, rx: number, ry: number, a = 0.28) => { c.fillStyle = `rgba(25,45,15,${a})`; ell(c, x, y, rx, ry); c.fill(); };
export interface AO { dir: number; t: number; walk: boolean; eat: boolean; seed: number }
const base = (c: C, x: number, y: number, dir: number) => { c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = 'round'; c.lineJoin = 'round'; };

// ---------- Animales ----------
export function drawHen(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 2, 25, 7); c.scale(1, 1 + Math.sin(o.t * 2.2 + o.seed) * 0.014);
  const ph = o.t * 12, bob = o.walk ? Math.abs(Math.sin(ph)) * 2.5 : 0, pk = o.eat ? Math.max(0, Math.sin(o.t * 9)) : 0;
  c.strokeStyle = '#d98a2e'; c.lineWidth = 3.4;
  for (const s of [-1, 1]) { const a = o.walk ? Math.sin(ph + (s > 0 ? 0 : Math.PI)) * 7 : 0; c.beginPath(); c.moveTo(s * 5, -13 - bob); c.lineTo(s * 5 + a, 0); c.lineTo(s * 5 + a + 6, 1); c.stroke(); }
  for (let i = 0; i < 3; i++) { c.fillStyle = ['#e3d1aa', '#f4e8cc', '#e3d1aa'][i]; ell(c, -21, -33 - bob + (i - 1) * 6, 11, 5, (i - 1) * 0.55 - 0.5); c.fill(); }
  c.fillStyle = rg(c, -5, -36 - bob, 2, 28, [[0, '#fff'], [0.65, '#f6ecd6'], [1, '#d6c5a0']]); ell(c, 0, -27 - bob, 23, 17, -0.05); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.4; c.beginPath(); c.ellipse(0, -28 - bob, 20, 14, -0.05, Math.PI * 1.15, Math.PI * 1.7); c.stroke();
  c.strokeStyle = 'rgba(170,135,80,.45)'; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-10 + i * 3, -26 - bob, 9 - i, 0.4, 2.2); c.stroke(); }
  c.fillStyle = '#e8d6ad'; ell(c, -4, -26 - bob, 13, 9, -0.35); c.fill();
  c.strokeStyle = 'rgba(150,120,70,.5)'; c.lineWidth = 1.2; ell(c, -4, -26 - bob, 13, 9, -0.35); c.stroke();
  const hx = 17 + pk * 9, hy = -40 - bob + pk * 18;
  c.strokeStyle = '#f6ecd6'; c.lineWidth = 11; c.beginPath(); c.moveTo(11, -33 - bob); c.lineTo(hx - 2, hy + 4); c.stroke();
  c.fillStyle = rg(c, hx - 2, hy - 3, 1, 11, [[0, '#fff'], [1, '#e8dcc0']]); c.beginPath(); c.arc(hx, hy, 9.5, 0, TAU); c.fill();
  c.fillStyle = '#e0382f'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(hx - 3 + i * 4.5, hy - 10 - (i === 1 ? 2 : 0), 3.6, 0, TAU); c.fill(); }
  ell(c, hx + 5, hy + 9, 3, 4.5); c.fill();
  c.fillStyle = '#f0a02a'; c.beginPath(); c.moveTo(hx + 8, hy - 3); c.lineTo(hx + 17, hy + 1); c.lineTo(hx + 8, hy + 4); c.closePath(); c.fill();
  c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(hx + 3.5, hy - 3, 2.3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 4.2, hy - 3.9, 0.8, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,140,120,.45)'; ell(c, hx + 1, hy + 3, 3.2, 2); c.fill();
  c.restore();
}
export function drawCow(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 3, 58, 13); c.scale(1, 1 + Math.sin(o.t * 1.8 + o.seed) * 0.01);
  const ph = o.t * 6, bob = o.walk ? Math.sin(ph * 2) * 1.6 : 0, eat = o.eat ? Math.sin(o.t * 3) * 0.5 + 0.5 : 0;
  const leg = (lx: number, off: number, col: string) => { const a = o.walk ? Math.sin(ph + off) * 9 : 0;
    c.strokeStyle = col; c.lineWidth = 11; c.beginPath(); c.moveTo(lx, -42 - bob); c.lineTo(lx + a, -8); c.stroke();
    c.strokeStyle = '#3a2a22'; c.beginPath(); c.moveTo(lx + a, -8); c.lineTo(lx + a, -1); c.stroke(); };
  leg(-40, Math.PI, '#bdbcb3'); leg(30, 0, '#bdbcb3');
  const sw = Math.sin(o.t * 3) * 8;
  c.strokeStyle = '#d8d6ce'; c.lineWidth = 4; c.beginPath(); c.moveTo(-52, -74 - bob); c.quadraticCurveTo(-66 + sw, -60, -61 + sw, -38); c.stroke();
  c.fillStyle = '#3d2e26'; ell(c, -61 + sw, -33, 5, 8); c.fill();
  const body = () => { c.beginPath(); c.roundRect(-55, -88 - bob, 110, 54, 25); };
  c.fillStyle = lg(c, 0, -88, 0, -34, [[0, '#fff'], [0.6, '#f1f0ea'], [1, '#cfcdc2']]); body(); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; ell(c, -4, -81 - bob, 42, 5); c.fill(); c.fillStyle = 'rgba(90,80,70,.14)'; ell(c, 0, -38 - bob, 46, 6); c.fill();
  c.save(); body(); c.clip(); const r = mulberry(o.seed + 7); c.fillStyle = '#4a392f';
  for (let i = 0; i < 5; i++) { ell(c, -46 + r() * 94, -84 + r() * 42 - bob, 8 + r() * 12, 6 + r() * 9, r() * 3); c.fill(); }
  c.restore();
  c.fillStyle = '#f2b1b1'; ell(c, -12, -35 - bob, 10, 7); c.fill();
  leg(-26, 0, '#e9e8e1'); leg(44, Math.PI, '#e9e8e1');
  const hx = 64 + eat * 12, hy = -72 - bob + eat * 32;
  c.strokeStyle = '#f4f3ee'; c.lineWidth = 28; c.beginPath(); c.moveTo(44, -72 - bob); c.lineTo(hx - 4, hy); c.stroke();
  c.fillStyle = '#3d2e26'; ell(c, hx - 12, hy - 14, 10, 5, -0.5); c.fill();
  c.fillStyle = '#f6efd6'; ell(c, hx - 3, hy - 20, 3, 7, 0.3); c.fill(); ell(c, hx + 8, hy - 19, 3, 7, -0.1); c.fill();
  c.fillStyle = lg(c, hx, hy - 16, hx, hy + 16, [[0, '#fff'], [1, '#e4e2d8']]); ell(c, hx + 3, hy, 20, 17, 0.25); c.fill();
  c.fillStyle = '#4a392f'; ell(c, hx - 5, hy - 6, 8, 7, 0.4); c.fill();
  c.fillStyle = '#f4b6b0'; ell(c, hx + 17, hy + 7, 13, 10, 0.3); c.fill();
  c.fillStyle = '#7a4a48'; c.beginPath(); c.arc(hx + 21, hy + 5, 1.8, 0, TAU); c.arc(hx + 15, hy + 9, 1.8, 0, TAU); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 7, hy - 5, 2.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 7.8, hy - 6, 0.9, 0, TAU); c.fill();
  c.strokeStyle = '#b8342a'; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - 16, hy + 8); c.lineTo(hx - 2, hy + 18); c.stroke(); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(hx - 8, hy + 20, 5.5, 0, TAU); c.fill(); c.strokeStyle = '#a67a10'; c.lineWidth = 1.5; c.stroke();
  c.restore();
}
export function drawSheep(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 3, 40, 10); c.scale(1, 1 + Math.sin(o.t * 2 + o.seed) * 0.012);
  const ph = o.t * 7, bob = o.walk ? Math.abs(Math.sin(ph)) * 1.5 : 0, eat = o.eat ? Math.sin(o.t * 4) * 0.5 + 0.5 : 0;
  c.strokeStyle = '#3a312d'; c.lineWidth = 6;
  for (const [lx, off] of [[-22, Math.PI], [-8, 0], [14, Math.PI], [28, 0]] as [number, number][]) {
    const a = o.walk ? Math.sin(ph + off) * 6 : 0; c.beginPath(); c.moveTo(lx, -24 - bob); c.lineTo(lx + a, 0); c.stroke(); }
  const r = mulberry(11); const blobs: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) { const a = r() * TAU, d = Math.sqrt(r()); blobs.push([Math.cos(a) * d * 30, -42 - bob + Math.sin(a) * d * 20, 11 + r() * 7]); }
  blobs.sort((a, b) => a[1] - b[1]);
  for (const [bx, by, br] of blobs) { c.fillStyle = rg(c, bx - 3, by - 4, 1, br + 2, [[0, '#ffffff'], [0.7, '#f0eee8'], [1, '#cfccc2']]); c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
  const hx = 38 + eat * 8, hy = -46 - bob + eat * 22;
  c.fillStyle = '#3d3431'; ell(c, hx - 8, hy - 2, 5, 9, 0.9); c.fill();
  c.fillStyle = rg(c, hx, hy - 3, 1, 15, [[0, '#5a4c47'], [1, '#2e2624']]); ell(c, hx, hy, 12, 14, -0.2); c.fill();
  c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(hx - 3, hy - 13, 8, 0, TAU); c.arc(hx + 4, hy - 12, 7, 0, TAU); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 4, hy - 3, 2.8, 0, TAU); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(hx + 4.6, hy - 3, 1.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 5, hy - 3.6, 0.6, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-20 + i * 11, -58 - bob + (i % 2) * 5, 3.2, 0, TAU); c.fill(); }
  c.restore();
}

export function drawPig(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 3, 42, 10); c.scale(1, 1 + Math.sin(o.t * 2.4 + o.seed) * 0.014);
  const ph = o.t * 9, bob = o.walk ? Math.abs(Math.sin(ph)) * 1.6 : 0, eat = o.eat ? Math.sin(o.t * 5) * 0.5 + 0.5 : 0;
  c.strokeStyle = '#e48b9a'; c.lineWidth = 9;
  for (const [lx, off] of [[-26, Math.PI], [-12, 0], [14, Math.PI], [28, 0]] as [number, number][]) { const a = o.walk ? Math.sin(ph + off) * 6 : 0; c.beginPath(); c.moveTo(lx, -22 - bob); c.lineTo(lx + a, -4); c.stroke(); c.strokeStyle = '#5a3a3a'; c.beginPath(); c.moveTo(lx + a, -4); c.lineTo(lx + a, 0); c.stroke(); c.strokeStyle = '#e48b9a'; }
  c.strokeStyle = '#f09aa8'; c.lineWidth = 3; c.beginPath(); c.arc(-42, -42 - bob, 6, 0.5, 5); c.stroke();
  c.fillStyle = lg(c, 0, -60, 0, -16, [[0, '#ffd0d6'], [0.6, '#fba9b6'], [1, '#e98799']]); ell(c, 0, -36 - bob, 42, 26); c.fill();
  const hx = 42 + eat * 6, hy = -36 - bob + eat * 14;
  c.fillStyle = '#f08fa0'; c.beginPath(); c.moveTo(hx - 12, hy - 12); c.lineTo(hx - 6, hy - 28); c.lineTo(hx + 4, hy - 14); c.fill();
  c.fillStyle = rg(c, hx - 3, hy - 4, 2, 20, [[0, '#ffd0d6'], [1, '#f08fa0']]); c.beginPath(); c.arc(hx, hy, 19, 0, TAU); c.fill();
  c.fillStyle = '#f7a2b2'; ell(c, hx + 16, hy + 4, 10, 8); c.fill(); c.fillStyle = '#9a4a5a'; c.beginPath(); c.arc(hx + 14, hy + 4, 1.8, 0, TAU); c.arc(hx + 20, hy + 4, 1.8, 0, TAU); c.fill();
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(hx + 6, hy - 6, 2.8, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 6.8, hy - 7, 0.9, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; ell(c, -4, -54 - bob, 26, 5); c.fill();
  c.restore();
}
export function drawGoat(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 3, 36, 9); c.scale(1, 1 + Math.sin(o.t * 2.2 + o.seed) * 0.012);
  const ph = o.t * 8, bob = o.walk ? Math.abs(Math.sin(ph)) * 1.5 : 0, eat = o.eat ? Math.sin(o.t * 5) * 0.5 + 0.5 : 0;
  c.lineWidth = 5;
  for (const [lx, off] of [[-22, Math.PI], [-10, 0], [14, Math.PI], [24, 0]] as [number, number][]) { const a = o.walk ? Math.sin(ph + off) * 6 : 0; c.strokeStyle = '#c9b18a'; c.beginPath(); c.moveTo(lx, -26 - bob); c.lineTo(lx + a, -6); c.stroke(); c.strokeStyle = '#3a2a1f'; c.beginPath(); c.moveTo(lx + a, -7); c.lineTo(lx + a, 0); c.stroke(); }
  c.strokeStyle = '#d8c4a0'; c.lineWidth = 4; c.beginPath(); c.moveTo(-32, -42 - bob); c.quadraticCurveTo(-42, -50 - bob, -38, -58 - bob); c.stroke();
  c.fillStyle = lg(c, 0, -62, 0, -24, [[0, '#fffaf0'], [0.6, '#efe2c8'], [1, '#d4bf98']]); ell(c, -2, -42 - bob, 34, 19); c.fill();
  c.fillStyle = 'rgba(120,80,40,.55)'; ell(c, -12, -44 - bob, 10, 8, 0.3); c.fill(); ell(c, 12, -36 - bob, 8, 6); c.fill();
  const hx = 34 + eat * 6, hy = -58 - bob + eat * 22;
  c.strokeStyle = '#efe2c8'; c.lineWidth = 11; c.beginPath(); c.moveTo(24, -50 - bob); c.lineTo(hx - 2, hy + 2); c.stroke();
  c.strokeStyle = '#7a6a58'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 6, hy - 10); c.quadraticCurveTo(hx - 20, hy - 24, hx - 10, hy - 30); c.stroke(); c.beginPath(); c.moveTo(hx, hy - 10); c.quadraticCurveTo(hx - 10, hy - 26, hx, hy - 32); c.stroke();
  c.fillStyle = rg(c, hx, hy - 2, 1, 15, [[0, '#fffaf0'], [1, '#dcc9a6']]); ell(c, hx + 2, hy, 11, 12, -0.3); c.fill();
  c.fillStyle = '#e9d6b4'; ell(c, hx - 8, hy - 2, 4, 8, 1.1); c.fill();
  c.fillStyle = '#f2b7a8'; ell(c, hx + 11, hy + 5, 6, 5); c.fill(); c.fillStyle = '#efe2c8'; c.beginPath(); c.moveTo(hx + 6, hy + 11); c.lineTo(hx + 10, hy + 22 + eat * 2); c.lineTo(hx + 13, hy + 11); c.fill();
  c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(hx + 5, hy - 3, 2.4, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(hx + 5.6, hy - 3.6, 0.8, 0, TAU); c.fill();
  c.restore();
}
export function drawHive(c: C, x: number, y: number, t: number) {
  c.save(); c.translate(x, y); shadow(c, 6, 66, 40, 10);
  c.fillStyle = '#6b4423'; rr(c, -22, 40, 8, 26, 2); c.fill(); rr(c, 14, 40, 8, 26, 2); c.fill();
  for (let i = 0; i < 3; i++) { const yy = 38 - i * 24; c.fillStyle = lg(c, -34, 0, 34, 0, [[0, '#d99a2a'], [0.5, '#ffd34d'], [1, '#c98a1c']]); rr(c, -34 + i * 2, yy, 68 - i * 4, 22, 6); c.fill(); c.strokeStyle = '#8a5a08'; c.lineWidth = 2; c.stroke(); }
  c.fillStyle = '#3a2a1a'; ell(c, 0, 50, 8, 5); c.fill(); c.fillStyle = '#b8402f'; c.beginPath(); c.moveTo(-40, -12); c.lineTo(0, -34); c.lineTo(40, -12); c.closePath(); c.fill();
  for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, bx = Math.cos(a) * 36, by = 10 + Math.sin(a * 1.3) * 22; c.fillStyle = '#ffd34d'; ell(c, bx, by, 4.5, 3.2); c.fill(); c.fillStyle = '#222'; c.fillRect(bx - 1, by - 3, 2, 6); c.fillStyle = 'rgba(255,255,255,.7)'; ell(c, bx - 1, by - 4, 3, 2); c.fill(); }
  c.restore();
}
export function drawCrate(c: C, x: number, y: number, t: number, age: number) {
  const bob = Math.sin(t * 4) * 4; c.save(); c.translate(x, y + bob); shadow(c, 0, 18 - bob, 22, 6, 0.25);
  c.fillStyle = lg(c, 0, -22, 0, 14, [[0, '#ff9ab0'], [1, '#d9486a']]); rr(c, -20, -14, 40, 30, 5); c.fill(); c.strokeStyle = '#8a2040'; c.lineWidth = 2; c.stroke();
  c.fillStyle = '#ffe27a'; c.fillRect(-4, -14, 8, 30); c.fillRect(-20, -2, 40, 7); c.beginPath(); c.arc(-7, -19, 7, 0, TAU); c.arc(7, -19, 7, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -4, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, 1 - age / 14)); c.stroke(); c.restore();
}

// ---------- Depredadores y mascotas ----------
export function drawPred(c: C, kind: PredKind, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); const fox = kind === 'fox', wolf = kind !== 'bear'; const k = fox ? 0.82 : wolf ? 1 : 1.3;
  c.scale(k, k); shadow(c, 0, 3, 46, 11, 0.32);
  const ph = o.t * (wolf ? 15 : 8), bob = o.walk ? Math.abs(Math.sin(ph)) * 3 : 0;
  const cols = fox ? { d: '#8a3a12', m: '#e2772a', l: '#f8e6c8' } : wolf ? { d: '#4d5258', m: '#7f868d', l: '#b9c0c6' } : { d: '#4a2e1c', m: '#74492b', l: '#a0693f' };
  const leg = (lx: number, off: number, col: string) => { const a = o.walk ? Math.sin(ph + off) * 11 : 0; c.strokeStyle = col; c.lineWidth = wolf ? 8 : 12;
    c.beginPath(); c.moveTo(lx, -26 - bob); c.lineTo(lx + a, 0); c.stroke(); };
  leg(-28, Math.PI, cols.d); leg(24, 0, cols.d);
  c.fillStyle = cols.m; ell(c, -46, -36 - bob, fox ? 22 : wolf ? 17 : 11, fox ? 10 : wolf ? 7 : 10, wolf ? 0.6 + Math.sin(o.t * 6) * 0.15 : 0.2); c.fill();
  c.fillStyle = lg(c, 0, -62, 0, -16, [[0, cols.m], [0.6, cols.m], [1, cols.l]]); ell(c, 0, -38 - bob, 44, wolf ? 21 : 27); c.fill();
  c.fillStyle = cols.d; c.beginPath(); c.moveTo(-34, -48 - bob); c.quadraticCurveTo(0, -66 - bob, 34, -50 - bob); c.quadraticCurveTo(0, -56 - bob, -34, -48 - bob); c.fill();
  leg(-14, 0, cols.m); leg(36, Math.PI, cols.m);
  const hx = 48, hy = -50 - bob;
  c.fillStyle = cols.m; c.beginPath(); c.arc(hx, hy, wolf ? 15 : 19, 0, TAU); c.fill();
  c.fillStyle = cols.d;
  if (wolf) { c.beginPath(); c.moveTo(hx - 9, hy - 8); c.lineTo(hx - 7, hy - 25); c.lineTo(hx + 2, hy - 12); c.fill(); c.beginPath(); c.moveTo(hx + 1, hy - 10); c.lineTo(hx + 7, hy - 25); c.lineTo(hx + 10, hy - 8); c.fill(); }
  else { c.beginPath(); c.arc(hx - 8, hy - 15, 7, 0, TAU); c.arc(hx + 8, hy - 15, 7, 0, TAU); c.fill(); }
  c.fillStyle = cols.l; ell(c, hx + 14, hy + 5, wolf ? 14 : 12, wolf ? 8 : 9); c.fill();
  c.fillStyle = '#141414'; c.beginPath(); c.arc(hx + (wolf ? 26 : 23), hy + 2, 3.4, 0, TAU); c.fill();
  if (fox) { c.fillStyle = '#f8e6c8'; ell(c, -64, -30 - bob, 7, 5, 0.6); c.fill(); }
  if (wolf && !fox) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(hx + 8, hy + 11); c.lineTo(hx + 11, hy + 17); c.lineTo(hx + 14, hy + 11); c.moveTo(hx + 16, hy + 11); c.lineTo(hx + 19, hy + 16); c.lineTo(hx + 22, hy + 10); c.fill(); }
  c.fillStyle = fox ? '#ffd84a' : wolf ? '#ffcf2e' : '#f4efe0'; c.beginPath(); c.arc(hx + 5, hy - 4, 3, 0, TAU); c.fill();
  c.fillStyle = wolf ? '#a31d1d' : '#111'; c.beginPath(); c.arc(hx + 6, hy - 4, 1.4, 0, TAU); c.fill();
  c.restore();
}
export function drawDog(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 2, 26, 7);
  const ph = o.t * 14, bob = o.walk ? Math.abs(Math.sin(ph)) * 2.5 : 0;
  c.strokeStyle = '#a8713d'; c.lineWidth = 5;
  for (const [lx, off] of [[-14, Math.PI], [-6, 0], [12, Math.PI], [20, 0]] as [number, number][]) { const a = o.walk ? Math.sin(ph + off) * 8 : 0; c.beginPath(); c.moveTo(lx, -16 - bob); c.lineTo(lx + a, 0); c.stroke(); }
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 5; c.beginPath(); c.moveTo(-24, -26 - bob); c.quadraticCurveTo(-36, -34 + Math.sin(o.t * 14) * 6, -34, -44 - bob); c.stroke();
  c.fillStyle = lg(c, 0, -38, 0, -14, [[0, '#d99a58'], [1, '#b87a3d']]); ell(c, 0, -23 - bob, 26, 13); c.fill();
  c.fillStyle = '#f4e6cf'; ell(c, 14, -17 - bob, 11, 8); c.fill();
  c.fillStyle = '#c98e4e'; c.beginPath(); c.arc(28, -35 - bob, 11, 0, TAU); c.fill();
  c.fillStyle = '#6b4220'; ell(c, 22, -33 - bob, 5, 9, 0.2); c.fill();
  c.fillStyle = '#f4e6cf'; ell(c, 36, -31 - bob, 8, 6); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(41, -33 - bob, 2.6, 0, TAU); c.arc(30, -38 - bob, 1.8, 0, TAU); c.fill();
  c.restore();
}
export function drawCat(c: C, x: number, y: number, o: AO) {
  base(c, x, y, o.dir); shadow(c, 0, 2, 20, 6);
  const ph = o.t * 16, bob = o.walk ? Math.abs(Math.sin(ph)) * 2 : 0;
  c.strokeStyle = '#d9812f'; c.lineWidth = 4;
  for (const [lx, off] of [[-10, Math.PI], [-3, 0], [9, Math.PI], [15, 0]] as [number, number][]) { const a = o.walk ? Math.sin(ph + off) * 6 : 0; c.beginPath(); c.moveTo(lx, -12 - bob); c.lineTo(lx + a, 0); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.moveTo(-18, -18 - bob); c.quadraticCurveTo(-30, -24, -26 + Math.sin(o.t * 4) * 3, -42); c.stroke();
  c.fillStyle = lg(c, 0, -28, 0, -10, [[0, '#f0a04a'], [1, '#d17a28']]); ell(c, 0, -18 - bob, 20, 10); c.fill();
  c.strokeStyle = '#a85a1a'; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 6, -27 - bob); c.lineTo(i * 6 + 2, -19 - bob); c.stroke(); }
  c.fillStyle = '#eb9a45'; c.beginPath(); c.arc(21, -26 - bob, 9, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(14, -31 - bob); c.lineTo(15, -42 - bob); c.lineTo(21, -33 - bob); c.moveTo(22, -33 - bob); c.lineTo(28, -42 - bob); c.lineTo(28, -30 - bob); c.fill();
  c.fillStyle = '#fbe7c8'; ell(c, 26, -23 - bob, 5, 4); c.fill(); c.fillStyle = '#2b7a3a'; c.beginPath(); c.arc(24, -28 - bob, 1.8, 0, TAU); c.fill();
  c.fillStyle = '#e45'; c.beginPath(); c.arc(29, -24 - bob, 1.5, 0, TAU); c.fill();
  c.restore();
}
export function drawCage(c: C, kind: PredKind, x: number, y: number, t: number) {
  c.save(); c.translate(x, y); const k = kind === 'bear' ? 1.2 : 1;
  drawPred(c, kind, 0, 0, { dir: 1, t, walk: false, eat: false, seed: 0 });
  c.strokeStyle = lg(c, -60, 0, 60, 0, [[0, '#9aa4ad'], [0.5, '#e8eef2'], [1, '#808a93']]) as any; c.lineWidth = 5;
  const w = 64 * k, h = 98 * k;
  for (let i = -w; i <= w; i += w / 4) { c.beginPath(); c.moveTo(i, 4); c.lineTo(i, -h); c.stroke(); }
  c.lineWidth = 8; c.beginPath(); c.moveTo(-w - 4, -h); c.lineTo(w + 4, -h); c.moveTo(-w - 4, 4); c.lineTo(w + 4, 4); c.stroke();
  c.fillStyle = '#f2c230'; rr(c, -9, -h * 0.5, 18, 16, 3); c.fill(); c.restore();
}

// ---------- Productos ----------
export function drawProduct(c: C, k: Prod, x: number, y: number, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
  if (k === 'egg') { c.fillStyle = rg(c, -3, -4, 1, 14, [[0, '#fff'], [1, '#e9d9b8']]); ell(c, 0, 0, 9.5, 12); c.fill(); c.strokeStyle = '#b9a47a'; c.lineWidth = 1.5; c.stroke(); }
  if (k === 'gmilk') { c.fillStyle = lg(c, -9, 0, 9, 0, [[0, '#e6efdc'], [0.5, '#fff'], [1, '#cddcbd']]); rr(c, -9, -8, 18, 20, 4); c.fill(); c.strokeStyle = '#7f9a6a'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#7fae3a'; rr(c, -6, -13, 12, 6, 2); c.fill(); c.fillStyle = '#d9a441'; rr(c, -6, 0, 12, 7, 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-3, 3); c.lineTo(-1, 6); c.lineTo(1, 6); c.lineTo(3, 3); c.fill(); }
  if (k === 'milk') { c.fillStyle = lg(c, -9, 0, 9, 0, [[0, '#dfeaf5'], [0.5, '#fff'], [1, '#c5d6e8']]); rr(c, -9, -8, 18, 20, 4); c.fill(); c.strokeStyle = '#7d96b4'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#e24b4b'; rr(c, -6, -13, 12, 6, 2); c.fill(); c.fillStyle = '#4a8fd6'; rr(c, -6, 0, 12, 7, 2); c.fill(); }
  if (k === 'wool') { for (const [a, b, r] of [[-6, 2, 7], [6, 2, 7], [0, -5, 8], [0, 5, 7]]) { c.fillStyle = rg(c, a - 2, b - 2, 1, r + 2, [[0, '#fff'], [1, '#d9d4e6']]); c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); }
    c.strokeStyle = '#b25dd1'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7, 0.3, 4.2); c.stroke(); }
  if (k === 'cake') { c.fillStyle = '#e8b97a'; rr(c, -12, 0, 24, 11, 3); c.fill(); c.fillStyle = '#fff2f6'; rr(c, -12, -6, 24, 8, 3); c.fill();
    c.fillStyle = '#f58aa5'; c.beginPath(); c.moveTo(-12, -6); c.quadraticCurveTo(0, -18, 12, -6); c.lineTo(12, -3); c.quadraticCurveTo(0, -12, -12, -3); c.fill();
    c.fillStyle = '#d4202c'; c.beginPath(); c.arc(0, -11, 3.5, 0, TAU); c.fill(); }
  if (k === 'cheese') { c.fillStyle = lg(c, -12, -8, 12, 10, [[0, '#ffe27a'], [1, '#e8b53a']]); c.beginPath(); c.moveTo(-13, 8); c.lineTo(-13, -2); c.lineTo(13, -10); c.lineTo(13, 8); c.closePath(); c.fill();
    c.strokeStyle = '#b98a1c'; c.lineWidth = 1.4; c.stroke(); c.fillStyle = '#d9a42a'; c.beginPath(); c.arc(-4, 3, 2.6, 0, TAU); c.arc(5, -2, 2, 0, TAU); c.arc(6, 5, 1.8, 0, TAU); c.fill(); }
  if (k === 'truffle') { c.fillStyle = rg(c, -3, -4, 1, 14, [[0, '#7a5a48'], [1, '#2e1f18']]); c.beginPath(); c.moveTo(-11, 5); c.quadraticCurveTo(-14, -8, -2, -11); c.quadraticCurveTo(12, -12, 12, 2); c.quadraticCurveTo(8, 11, -4, 10); c.closePath(); c.fill(); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-6 + i * 3.5, -3 + (i % 2) * 6, 1.8, 0, TAU); c.stroke(); } }
  if (k === 'honey') { c.fillStyle = lg(c, -10, 0, 10, 0, [[0, '#e8a21a'], [0.5, '#ffd34d'], [1, '#d08a12']]); rr(c, -10, -8, 20, 20, 6); c.fill(); c.strokeStyle = '#8a5a08'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#8a5a2b'; rr(c, -8, -13, 16, 6, 2); c.fill(); c.fillStyle = '#fff6d0'; rr(c, -6, -2, 12, 9, 2); c.fill(); c.fillStyle = '#e8a21a'; c.beginPath(); c.arc(0, 2, 2.8, 0, TAU); c.fill(); }
  if (k === 'cloth') { c.fillStyle = lg(c, -12, 0, 12, 0, [[0, '#2a8f98'], [0.5, '#4fc3c8'], [1, '#237b85']]); rr(c, -12, -8, 24, 18, 4); c.fill();
    c.strokeStyle = '#d8f4f2'; c.lineWidth = 1.5; for (let i = -4; i <= 6; i += 5) { c.beginPath(); c.moveTo(-12, i); c.lineTo(12, i); c.stroke(); }
    c.fillStyle = '#f2c230'; rr(c, -3, -10, 6, 22, 2); c.fill(); }
  c.restore();
}
export function drawTuft(c: C, x: number, y: number, grow: number, t: number) {
  c.save(); c.translate(x, y); c.scale(grow, grow); c.lineCap = 'round';
  const sw = Math.sin(t * 2 + x) * 1.5;
  for (const [dx, h, col] of [[-6, 14, '#2f8a2b'], [0, 18, '#3fa338'], [6, 13, '#2f8a2b'], [-3, 12, '#58b84a'], [3, 15, '#58b84a']] as [number, number, string][]) {
    c.strokeStyle = col; c.lineWidth = 3.2; c.beginPath(); c.moveTo(dx, 2); c.quadraticCurveTo(dx + sw, -h * 0.5, dx + sw * 1.6 + dx * 0.3, -h); c.stroke(); }
  c.restore();
}

// ---------- Edificios ----------
export function drawWell(c: C, x: number, y: number, water: number, cap: number, refilling: boolean, t: number, wiggle: number) {
  c.save(); c.translate(x + Math.sin(wiggle * 40) * wiggle * 5, y); shadow(c, 6, 54, 62, 14);
  c.fillStyle = lg(c, -50, 0, 50, 0, [[0, '#8c8f94'], [0.4, '#c9ccd0'], [1, '#7c7f85']]); rr(c, -50, 6, 100, 50, 14); c.fill();
  c.strokeStyle = 'rgba(60,60,70,.5)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-50 + i * 26, 8 + (i % 2) * 14); c.lineTo(-50 + i * 26, 22 + (i % 2) * 14); c.stroke(); }
  c.fillStyle = '#4aa6e3'; ell(c, 0, 8, 42, 14); c.fill(); c.fillStyle = lg(c, 0, -2, 0, 20, [[0, '#7cc9f4'], [1, '#2a7fc0']]); ell(c, 0, 10, 38, 11); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; ell(c, -8 + Math.sin(t * 2) * 4, 9, 14, 4); c.stroke();
  c.fillStyle = '#7a4a24'; rr(c, -48, -56, 10, 66, 3); c.fill(); rr(c, 38, -56, 10, 66, 3); c.fill();
  c.fillStyle = '#5e3719'; rr(c, -50, -62, 100, 10, 3); c.fill();
  c.fillStyle = '#b8402f'; c.beginPath(); c.moveTo(-62, -58); c.lineTo(0, -92); c.lineTo(62, -58); c.closePath(); c.fill();
  c.fillStyle = '#92301f'; c.beginPath(); c.moveTo(0, -92); c.lineTo(62, -58); c.lineTo(40, -58); c.closePath(); c.fill();
  const by = -40 + (refilling ? Math.sin(t * 6) * 8 : 0); c.strokeStyle = '#d8c79a'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -56); c.lineTo(0, by); c.stroke();
  c.fillStyle = '#8a5a2b'; rr(c, -8, by, 16, 14, 3); c.fill(); c.fillStyle = '#4aa6e3'; rr(c, -6, by + 2, 12, 4, 2); c.fill();
  for (const [fx, fc] of [[-58, '#ff7a9a'], [-50, '#ffe27a'], [56, '#fff'], [64, '#c8a2ff']] as [number, string][]) { c.strokeStyle = '#3a8a2a'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, 58); c.lineTo(fx, 48); c.stroke(); c.fillStyle = fc; c.beginPath(); c.arc(fx, 46, 3.4, 0, TAU); c.fill(); }
  // medidor de agua
  for (let i = 0; i < cap; i++) { const px = -((cap - 1) * 7) / 2 + i * 7; c.fillStyle = i < water ? '#4ec3ff' : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(px, 70, 3, 0, TAU); c.fill(); }
  c.restore();
}
export function drawBarn(c: C, x: number, y: number, fill: number) {
  c.save(); c.translate(x, y); shadow(c, 10, 0, 150, 20);
  c.fillStyle = lg(c, -115, 0, 115, 0, [[0, '#a8352a'], [0.5, '#cf4b3a'], [1, '#9a2d24']]); c.fillRect(-115, -112, 230, 112);
  c.strokeStyle = 'rgba(70,15,10,.35)'; c.lineWidth = 1.5; for (let i = -105; i < 115; i += 14) { c.beginPath(); c.moveTo(i, -112); c.lineTo(i, 0); c.stroke(); }
  c.fillStyle = '#6b2018'; c.beginPath(); c.moveTo(-132, -108); c.lineTo(-100, -158); c.lineTo(0, -184); c.lineTo(100, -158); c.lineTo(132, -108); c.lineTo(112, -106); c.lineTo(0, -150); c.lineTo(-112, -106); c.closePath(); c.fill();
  c.fillStyle = lg(c, 0, -190, 0, -104, [[0, '#5a4a52'], [1, '#3e323a']]); c.beginPath(); c.moveTo(-136, -104); c.lineTo(-102, -160); c.lineTo(0, -188); c.lineTo(102, -160); c.lineTo(136, -104); c.lineTo(0, -140); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-130 + i * 8, -106 - i * 12); c.lineTo(0, -140 - i * 12 + 14); c.lineTo(130 - i * 8, -106 - i * 12); c.stroke(); }
  c.fillStyle = '#f4ecd8'; rr(c, -42, -92, 84, 92, 4); c.fill(); c.strokeStyle = '#8a2a20'; c.lineWidth = 6; c.strokeRect(-42, -92, 84, 92);
  c.beginPath(); c.moveTo(-42, -92); c.lineTo(42, 0); c.moveTo(42, -92); c.lineTo(-42, 0); c.moveTo(0, -92); c.lineTo(0, 0); c.stroke();
  c.fillStyle = '#2c1c18'; rr(c, -78, -86, 26, 26, 3); c.fill(); c.strokeStyle = '#f4ecd8'; c.lineWidth = 3; c.strokeRect(-78, -86, 26, 26);
  c.fillStyle = '#f4ecd8'; ell(c, 0, -170 + 18, 14, 12); c.fill(); c.fillStyle = '#2c1c18'; ell(c, 0, -152, 8, 8); c.fill();
  c.strokeStyle = '#2c2c2c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -186); c.lineTo(0, -214); c.stroke(); c.beginPath(); c.moveTo(-16, -208); c.lineTo(16, -208); c.stroke();
  c.fillStyle = '#2c2c2c'; c.beginPath(); c.moveTo(-18, -208); c.lineTo(-26, -214); c.lineTo(-26, -202); c.closePath(); c.fill(); c.beginPath(); c.moveTo(14, -208); c.lineTo(24, -208); c.lineTo(19, -216); c.closePath(); c.fill();
  c.fillStyle = '#5a3a1c'; rr(c, -90, -86, 11, 26, 2); c.fill(); rr(c, -51, -86, 11, 26, 2); c.fill();
  c.fillStyle = 'rgba(255,220,120,.35)'; c.beginPath(); c.arc(56, -66, 22, 0, TAU); c.fill(); c.fillStyle = '#ffd45a'; rr(c, 51, -74, 10, 14, 3); c.fill(); c.strokeStyle = '#3a2a1a'; c.lineWidth = 2; c.strokeRect(51, -74, 10, 14);
  c.fillStyle = '#e8c35a'; rr(c, -112, -22, 34, 24, 6); c.fill(); c.strokeStyle = '#b08a28'; c.lineWidth = 1.5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-108 + i * 8, -20); c.lineTo(-106 + i * 8, -2); c.stroke(); }
  const n = Math.min(6, Math.round(fill * 6));
  for (let i = 0; i < n; i++) { const cx = 72 + (i % 3) * 22 - 10, cy = -10 - Math.floor(i / 3) * 22; c.fillStyle = '#c9954f'; rr(c, cx - 10, cy - 10, 22, 22, 3); c.fill();
    c.strokeStyle = '#8a5f2a'; c.lineWidth = 2; c.strokeRect(cx - 10, cy - 10, 22, 22); c.beginPath(); c.moveTo(cx - 10, cy); c.lineTo(cx + 12, cy); c.stroke(); }
  c.restore();
}
export function drawTruck(c: C, x: number, y: number, dir: number, t: number, moving: boolean, load: Prod[]) {
  c.save(); c.translate(x, y + (moving ? Math.sin(t * 22) * 1.2 : 0)); c.scale(dir, 1); shadow(c, 0, 4, 78, 12);
  c.fillStyle = lg(c, 0, -76, 0, -18, [[0, '#4b8fd8'], [1, '#2c63a8']]); rr(c, -76, -76, 98, 58, 6); c.fill();
  c.strokeStyle = '#1f4a80'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; rr(c, -72, -72, 90, 8, 4); c.fill(); c.fillStyle = '#f4ecd8'; rr(c, -62, -62, 70, 24, 6); c.fill();
  c.fillStyle = '#c9402e'; c.beginPath(); c.arc(-48, -50, 7, 0, TAU); c.fill(); c.fillStyle = '#2c63a8'; c.font = 'bold 11px sans-serif'; c.textAlign = 'left'; c.fillText('GRANJA', -39, -46);
  load.slice(0, 5).forEach((p, i) => drawProduct(c, p, -60 + i * 16, -84, 0.7));
  c.fillStyle = lg(c, 0, -58, 0, -16, [[0, '#e65a3a'], [1, '#b8381f']]); c.beginPath(); c.moveTo(24, -18); c.lineTo(24, -60); c.lineTo(50, -60); c.lineTo(66, -36); c.lineTo(70, -34); c.lineTo(70, -18); c.closePath(); c.fill();
  c.fillStyle = '#bfe4f5'; c.beginPath(); c.moveTo(32, -54); c.lineTo(48, -54); c.lineTo(60, -37); c.lineTo(32, -37); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(68, -28, 4, 0, TAU); c.fill(); c.fillStyle = '#3a3a3a'; rr(c, -78, -20, 152, 7, 3); c.fill();
  for (const wx of [-48, 42]) { c.save(); c.translate(wx, -10); c.fillStyle = '#222'; c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.rotate(moving ? t * 14 : 0);
    c.fillStyle = '#c8ccd2'; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); c.strokeStyle = '#6a6f78'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(7, 0); c.stroke(); } c.restore(); }
  c.restore();
}
export function drawFactory(c: C, kind: FacKind, x: number, y: number, t: number, busy: boolean, prog: number, queue: number, qmax: number) {
  c.save(); c.translate(x, y); shadow(c, 4, 52, 78, 13);
  const pal = { bakery: ['#c9854a', '#8b3a22', '#f4d19a'], dairy: ['#f2f0ea', '#3a78c2', '#bcd8f2'], loom: ['#a8784a', '#4a8a52', '#e4c88a'] }[kind];
  c.fillStyle = lg(c, -60, 0, 60, 0, [[0, pal[0]], [1, shadeC(pal[0])]]); rr(c, -60, -28, 120, 80, 4); c.fill();
  c.fillStyle = pal[1]; c.beginPath(); c.moveTo(-72, -26); c.lineTo(-48, -66); c.lineTo(48, -66); c.lineTo(72, -26); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(0, -66); c.lineTo(48, -66); c.lineTo(72, -26); c.lineTo(0, -26); c.closePath(); c.fill();
  if (kind === 'bakery') { c.fillStyle = '#7a3a22'; rr(c, 30, -92, 16, 34, 2); c.fill();
    if (busy) for (let i = 0; i < 3; i++) { const p = ((t * 0.5 + i / 3) % 1); c.fillStyle = `rgba(235,235,240,${0.6 * (1 - p)})`; c.beginPath(); c.arc(38 + Math.sin(p * 6) * 6, -96 - p * 40, 6 + p * 10, 0, TAU); c.fill(); } }
  c.fillStyle = pal[2]; rr(c, -44, -12, 30, 28, 3); c.fill(); rr(c, 14, -12, 30, 28, 3); c.fill();
  c.fillStyle = busy ? '#ffd45a' : '#7fb8dc'; rr(c, -41, -9, 24, 22, 2); c.fill(); rr(c, 17, -9, 24, 22, 2); c.fill();
  c.fillStyle = '#5a3a1c'; rr(c, -12, 12, 24, 40, 3); c.fill(); c.fillStyle = '#f4ecd8'; c.beginPath(); c.arc(8, 34, 2.4, 0, TAU); c.fill();
  for (const fx of [-44, 14]) { c.fillStyle = '#6b4423'; rr(c, fx, 14, 30, 7, 2); c.fill(); for (let i = 0; i < 4; i++) { c.fillStyle = ['#ff7a9a', '#ffe27a', '#fff', '#ff9a5a'][i]; c.beginPath(); c.arc(fx + 5 + i * 7, 12, 3, 0, TAU); c.fill(); } }
  c.fillStyle = pal[1]; c.fillRect(-46, -14, 34, 5); c.fillRect(12, -14, 34, 5); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 4; i++) { c.fillRect(-46 + i * 9, -14, 4.5, 5); c.fillRect(12 + i * 9, -14, 4.5, 5); }
  if (busy) { c.fillStyle = 'rgba(255,220,120,.22)'; c.beginPath(); c.arc(0, 4, 46, 0, TAU); c.fill(); }
  c.fillStyle = '#f4ecd8'; rr(c, -22, -60, 44, 20, 5); c.fill(); drawProduct(c, FACTORY_ICON[kind], 0, -50, 0.8);
  // barra de progreso y cola
  if (qmax) { c.fillStyle = 'rgba(0,0,0,.5)'; rr(c, -40, 60, 80, 10, 5); c.fill();
    if (queue > 0) { c.fillStyle = '#ffd23f'; rr(c, -40, 60, Math.max(8, 80 * prog), 10, 5); c.fill(); }
    for (let i = 0; i < qmax; i++) { c.fillStyle = i < queue ? '#ffd23f' : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc(-((qmax - 1) * 7) / 2 + i * 7, 78, 3, 0, TAU); c.fill(); } }
  c.restore();
}
const FACTORY_ICON: Record<FacKind, Prod> = { bakery: 'cake', dairy: 'cheese', loom: 'cloth' };
function shadeC(hex: string) { const n = parseInt(hex.slice(1), 16); const f = (v: number) => Math.max(0, Math.round(v * 0.78)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; }

// ---------- Terreno ----------
const PAL = [
  { a: '#93d664', b: '#6db748', blades: ['#5aa63c', '#a6e775', '#4a9334'], dirt: '#b99b66' },
  { a: '#d6c265', b: '#b09d45', blades: ['#8d7f2f', '#e6d27a', '#b88a35'], dirt: '#a98a5a' },
  { a: '#f1f7fb', b: '#cbdde9', blades: ['#b4cddb', '#ffffff', '#9ebbca'], dirt: '#b9b0a2' },
  { a: '#f6e3a6', b: '#e0c47c', blades: ['#c8a85a', '#fff0bf', '#b8964a'], dirt: '#cfa86c' },
  { a: '#eaa96d', b: '#cd8450', blades: ['#a85a30', '#f2c48e', '#8a4424'], dirt: '#b9804f' },
];
function tree(c: C, x: number, y: number, s: number, theme: number, r: () => number) {
  shadow(c, x + 8 * s, y, 34 * s, 9 * s, 0.25);
  if (theme === 4) { c.lineCap = 'round'; c.lineJoin = 'round'; const g = lg(c, x - 12 * s, 0, x + 12 * s, 0, [[0, '#2f7a3a'], [0.5, '#4fae55'], [1, '#2a6a34']]); c.strokeStyle = '#1f5a2a'; c.lineWidth = 2;
    c.fillStyle = g; rr(c, x - 11 * s, y - 88 * s, 22 * s, 90 * s, 11 * s); c.fill(); c.stroke(); rr(c, x - 36 * s, y - 62 * s, 14 * s, 42 * s, 7 * s); c.fill(); c.stroke(); rr(c, x - 36 * s, y - 36 * s, 30 * s, 14 * s, 7 * s); c.fill(); c.stroke(); rr(c, x + 22 * s, y - 72 * s, 14 * s, 46 * s, 7 * s); c.fill(); c.stroke(); rr(c, x + 6 * s, y - 40 * s, 30 * s, 14 * s, 7 * s); c.fill(); c.stroke();
    c.fillStyle = '#ff8fb3'; c.beginPath(); c.arc(x, y - 90 * s, 5 * s, 0, TAU); c.fill(); return; }
  c.fillStyle = '#6b4423'; rr(c, x - 6 * s, y - 40 * s, 12 * s, 42 * s, 3); c.fill();
  if (theme === 3) { c.strokeStyle = '#8a5a2e'; c.lineWidth = 9 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18 * s, y - 50 * s, x + 6 * s, y - 100 * s); c.stroke();
    for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i * (Math.PI * 0.9 / 6); c.strokeStyle = i % 2 ? '#2f9a4a' : '#3fb85a'; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(x + 6 * s, y - 100 * s); c.quadraticCurveTo(x + 6 * s + Math.cos(a) * 30 * s, y - 100 * s + Math.sin(a) * 40 * s - 10 * s, x + 6 * s + Math.cos(a) * 58 * s, y - 100 * s + Math.sin(a) * 28 * s + 26 * s); c.stroke(); } return; }
  if (theme === 2) { for (let i = 0; i < 4; i++) { const w = (44 - i * 8) * s, yy = y - (36 + i * 22) * s; c.fillStyle = lg(c, x - w, yy, x + w, yy, [[0, '#2d5d46'], [0.5, '#3f8062'], [1, '#26503d']]);
      c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x, yy - 38 * s); c.lineTo(x + w, yy); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(x - w * 0.6, yy - 14 * s); c.lineTo(x, yy - 38 * s); c.lineTo(x + w * 0.6, yy - 14 * s); c.quadraticCurveTo(x, yy - 8 * s, x - w * 0.6, yy - 14 * s); c.fill(); } return; }
  const cols = theme === 1 ? ['#c9561f', '#e8892f', '#a8401a'] : ['#2f8a3a', '#4cae4e', '#256e30'];
  for (let i = 0; i < 7; i++) { const a = r() * TAU, d = r() * 26 * s, cx = x + Math.cos(a) * d, cy = y - 62 * s + Math.sin(a) * d * 0.8;
    c.fillStyle = rg(c, cx - 6, cy - 8, 2, 30 * s, [[0, cols[1]], [0.6, cols[0]], [1, cols[2]]]); c.beginPath(); c.arc(cx, cy, 26 * s, 0, TAU); c.fill(); }
}
export { tree };
export function makeGround(theme: number): HTMLCanvasElement {
  const S = 2, cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d')!; c.scale(S, S);
  const P = PAL[theme], r = mulberry(1000 + theme * 77);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, P.a], [1, P.b]]); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, rad = 50 + r() * 150; const dark = r() < 0.5;
    c.fillStyle = rg(c, x, y, 0, rad, [[0, dark ? 'rgba(20,60,10,.13)' : 'rgba(255,255,220,.14)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < W; i += 90) { c.fillStyle = (i / 90) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.03)'; c.fillRect(i, 0, 90, H); }
  // caminos de tierra
  c.fillStyle = P.dirt; c.globalAlpha = 0.85;
  ell(c, 640, 262, 140, 50); c.fill(); ell(c, 160, 640, 190, 70); c.fill(); ell(c, 1168, 380, 120, 220); c.fill();
  c.beginPath(); c.moveTo(860, 640); c.quadraticCurveTo(1000, 655, 1300, 640); c.lineTo(1300, 710); c.lineTo(860, 710); c.quadraticCurveTo(900, 700, 860, 640); c.fill();
  c.globalAlpha = 1; c.strokeStyle = 'rgba(80,55,25,.18)'; c.lineWidth = 2; for (let i = 0; i < 60; i++) { const x = 880 + r() * 400, y = 650 + r() * 50; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + r() * 10, y + 1); c.stroke(); }
  // briznas
  for (let i = 0; i < 5200; i++) { const x = r() * W, y = 90 + r() * (H - 90); c.strokeStyle = P.blades[Math.floor(r() * 3)]; c.globalAlpha = 0.35 + r() * 0.4; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 4, x + (r() - 0.5) * 6, y - 5 - r() * 4); c.stroke(); }
  c.globalAlpha = 1;
  // estanque
  c.fillStyle = theme === 2 ? '#c8d8e2' : theme === 3 ? '#fff0c0' : theme === 4 ? '#d9a86a' : '#bba37a'; ell(c, 905, 575, 128, 56); c.fill();
  c.fillStyle = lg(c, 0, 530, 0, 620, [[0, theme === 2 ? '#a8d4ea' : theme === 3 || theme === 4 ? '#7fe8e0' : '#5fb6ea'], [1, theme === 2 ? '#7fb4d4' : theme === 3 || theme === 4 ? '#1fa8b8' : '#2f86c6']]); ell(c, 905, 576, 116, 46); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 2; ell(c, 880, 570, 40, 11); c.stroke(); ell(c, 940, 585, 26, 7); c.stroke();
  // flores / hojas / piedras
  for (let i = 0; i < 90; i++) { const x = 40 + r() * (W - 80), y = 120 + r() * 560; if ((x > 1050 && y > 150 && y < 600) || (x < 300 && y > 480)) continue;
    if (theme === 0) { c.fillStyle = ['#fff', '#ffd23f', '#ff8fb3', '#c8a2ff'][i % 4]; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); c.fillStyle = '#f4a31b'; c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill(); }
    else if (theme === 1) { c.fillStyle = ['#d9622a', '#e8a22f', '#b5431c'][i % 3]; ell(c, x, y, 5, 3, r() * 3); c.fill(); }
    else if (theme === 4) { c.fillStyle = ['#a8603a', '#d9986a', '#8a4a2a'][i % 3]; ell(c, x, y, 5, 3.4, r() * 3); c.fill(); }
    else if (theme === 3) { c.fillStyle = i % 2 ? '#fff' : '#ffb8c8'; ell(c, x, y, 5, 3.5, r() * 3); c.fill(); c.strokeStyle = 'rgba(150,100,70,.5)'; c.lineWidth = 1; c.stroke(); }
    else { c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, x, y, 9, 4); c.fill(); } }
  for (let i = 0; i < 12; i++) { const x = 330 + r() * 650, y = 260 + r() * 360; c.fillStyle = '#9a9a98'; ell(c, x, y, 9 + r() * 6, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, x - 2, y - 2, 4, 2); c.fill(); }
  // valla superior y árboles
  c.fillStyle = '#8a5a2e'; for (let x = 10; x < W; x += 56) { rr(c, x, 98, 9, 36, 2); c.fill(); }
  c.fillStyle = '#a8713b'; rr(c, 0, 106, W, 7, 2); c.fill(); rr(c, 0, 122, W, 7, 2); c.fill();
  for (const [x, y, s] of [[40, 200, 1], [30, 330, 1.15], [48, 450, 0.95], [700, 120, 0.8], [880, 118, 0.85], [1000, 120, 0.8], [1250, 640, 1.1], [1230, 700, 0.9], [420, 118, 0.85], [300, 120, 0.8]] as [number, number, number][]) tree(c, x, y, s, theme, r);
  // matas grandes y arbustos
  for (let i = 0; i < 34; i++) { const x = 30 + r() * (W - 60), y = 140 + r() * 540; if ((x > 1040 && y > 150 && y < 610) || (x < 310 && y > 470) || (x > 560 && x < 720 && y < 260)) continue;
    shadow(c, x + 3, y + 3, 16, 5, 0.18); for (let k = -3; k <= 3; k++) { c.strokeStyle = ['#3d8f34', '#56b04a', '#2f7a2c'][(k + 3) % 3]; if (theme) c.strokeStyle = theme === 2 ? ['#9fbccb', '#dbe9f1', '#86a8ba'][(k + 3) % 3] : theme === 4 ? ['#9a6a34', '#c99a5a', '#7a5228'][(k + 3) % 3] : theme === 3 ? ['#6ab04a', '#9bd062', '#4f9a38'][(k + 3) % 3] : ['#a08a34', '#c9b45a', '#8a7228'][(k + 3) % 3]; c.lineWidth = 3.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + k * 3, y); c.quadraticCurveTo(x + k * 5, y - 10, x + k * 7, y - 16 - Math.abs(k) * -2); c.stroke(); } }
  for (const [x, y, s2] of [[330, 660, 1], [690, 690, 0.9], [980, 250, 0.9], [60, 600, 1.1]] as [number, number, number][]) { shadow(c, x + 4, y + 6, 36 * s2, 10 * s2, 0.22);
    for (let k = 0; k < 5; k++) { const bx = x + (k - 2) * 15 * s2, by = y - (k % 2) * 8 * s2; c.fillStyle = rg(c, bx - 5, by - 8, 2, 24 * s2, [[0, theme === 2 ? '#e8f2f6' : theme === 1 ? '#c9a23a' : theme === 4 ? '#d98a5a' : '#5fc050'], [1, theme === 2 ? '#8fb0c0' : theme === 1 ? '#8a6a20' : theme === 4 ? '#9a5a30' : '#2b7a2c']]); c.beginPath(); c.arc(bx, by, 19 * s2, 0, TAU); c.fill(); } }
  // luz solar cálida desde arriba-izquierda
  c.fillStyle = lg(c, 0, 90, W * 0.8, H, [[0, 'rgba(255,240,170,.28)'], [0.5, 'rgba(255,240,170,.04)'], [1, 'rgba(20,50,90,.16)']]); c.fillRect(0, 0, W, H);
  // viñeta
  c.fillStyle = rg(c, W / 2, H / 2, 300, 820, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(10,30,10,.32)']]); c.fillRect(0, 0, W, H);
  return cv;
}

// ---------- Contorno suave + escala (sprites con más presencia) ----------
const BW = 460, BH = 360, K = 1.6, OX = 230, OY = 300;
let B1: HTMLCanvasElement | null = null, B2: HTMLCanvasElement | null = null;
export function outlined(c: C, x: number, y: number, s: number, fn: (g: C) => void) {
  if (!B1) { B1 = document.createElement('canvas'); B2 = document.createElement('canvas'); B1.width = B2!.width = BW; B1.height = B2!.height = BH; }
  const g1 = B1.getContext('2d')!, g2 = B2!.getContext('2d')!;
  g1.setTransform(1, 0, 0, 1, 0, 0); g1.clearRect(0, 0, BW, BH); g1.setTransform(K * s, 0, 0, K * s, OX, OY); fn(g1);
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, BW, BH); g2.globalCompositeOperation = 'source-over';
  const o = 2.6; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o], [-o * .7, -o * .7], [o * .7, -o * .7], [-o * .7, o * .7], [o * .7, o * .7]]) g2.drawImage(B1, dx, dy);
  g2.globalCompositeOperation = 'source-in'; g2.fillStyle = 'rgba(52,30,12,.92)'; g2.fillRect(0, 0, BW, BH);
  g2.globalCompositeOperation = 'source-over'; g2.drawImage(B1, 0, 0);
  // luz de borde superior suave
  c.drawImage(B2!, x - OX / K, y - OY / K, BW / K, BH / K);
}

// ---------- Nubes, props de mapa y terreno de mapa ----------
export function cloud(c: C, x: number, y: number, s: number, a = 0.92) {
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  c.fillStyle = 'rgba(40,70,40,.12)'; ell(c, 6, 30, 58, 8); c.fill();
  c.fillStyle = lg(c, 0, -26, 0, 14, [[0, '#ffffff'], [1, '#dbe8f2']]);
  for (const [bx, by, br] of [[-34, 4, 18], [-12, -8, 24], [14, -4, 22], [36, 6, 17], [0, 8, 20]]) { c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); }
  c.restore();
}
export type PropKind = 'house' | 'windmill' | 'haystack' | 'pumpkin' | 'snowman' | 'cabin' | 'lighthouse' | 'umbrella' | 'boat' | 'sign' | 'tree' | 'mesa' | 'cactus';
export function drawProp(c: C, k: PropKind, x: number, y: number, s: number, theme = 0, r: () => number = Math.random) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (k === 'tree') { c.scale(1 / s, 1 / s); tree(c, 0, 0, s, theme, r); c.restore(); return; }
  if (k === 'cactus') { c.scale(1 / s, 1 / s); tree(c, 0, 0, s * 0.7, 4, r); c.restore(); return; }
  shadow(c, 8, 2, k === 'lighthouse' ? 26 : 52, 9, 0.22);
  if (k === 'mesa') { c.fillStyle = lg(c, 0, -70, 0, 0, [[0, '#e0805a'], [0.5, '#c4623e'], [1, '#8f3f26']]); c.strokeStyle = '#6b2a18'; c.lineWidth = 2; c.beginPath(); c.moveTo(-50, 0); c.lineTo(-42, -52); c.lineTo(-30, -58); c.lineTo(30, -58); c.lineTo(40, -50); c.lineTo(52, 0); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,220,180,.35)'; for (const yy of [-40, -26, -12]) { c.beginPath(); c.moveTo(-46 + (yy + 40) * 0.1, yy); c.lineTo(46 - (yy + 40) * 0.1, yy); c.stroke(); } c.restore(); return; }
  if (k === 'house' || k === 'cabin') { const snow = k === 'cabin';
    c.fillStyle = lg(c, -36, 0, 36, 0, [[0, snow ? '#a8784a' : '#f4e6c8'], [1, snow ? '#7a5030' : '#d9c8a0']]); c.fillRect(-36, -50, 72, 50);
    if (snow) { c.strokeStyle = 'rgba(60,35,15,.4)'; c.lineWidth = 2; for (let i = -44; i < 0; i += 9) { c.beginPath(); c.moveTo(-36, i); c.lineTo(36, i); c.stroke(); } }
    c.fillStyle = snow ? '#6a4020' : '#c9402e'; c.beginPath(); c.moveTo(-46, -48); c.lineTo(0, -92); c.lineTo(46, -48); c.closePath(); c.fill();
    if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-46, -48); c.lineTo(0, -92); c.lineTo(46, -48); c.lineTo(36, -50); c.quadraticCurveTo(0, -78, -36, -50); c.closePath(); c.fill(); }
    c.fillStyle = '#7a4a24'; rr(c, 14, -52, 11, 20, 2); c.fill(); c.fillStyle = '#5a3a1c'; rr(c, -9, -28, 18, 28, 3); c.fill(); c.fillStyle = '#ffd96a'; rr(c, -30, -36, 16, 16, 2); c.fill(); rr(c, 14, -36, 16, 16, 2); c.fill(); }
  if (k === 'windmill') { c.fillStyle = lg(c, -22, 0, 22, 0, [[0, '#f4ecd8'], [1, '#cdbf9c']]); c.beginPath(); c.moveTo(-26, 0); c.lineTo(-14, -80); c.lineTo(14, -80); c.lineTo(26, 0); c.closePath(); c.fill();
    c.fillStyle = '#b8402f'; c.beginPath(); c.moveTo(-20, -78); c.lineTo(0, -102); c.lineTo(20, -78); c.closePath(); c.fill(); c.fillStyle = '#5a3a1c'; rr(c, -7, -22, 14, 22, 3); c.fill();
    c.translate(0, -78); c.rotate(0.4); c.strokeStyle = '#7a5030'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -52); c.stroke(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-7, -50, 14, 34); } }
  if (k === 'haystack') { c.fillStyle = lg(c, 0, -40, 0, 0, [[0, '#f0cf6a'], [1, '#c99a30']]); c.beginPath(); c.moveTo(-32, 0); c.quadraticCurveTo(-34, -44, 0, -50); c.quadraticCurveTo(34, -44, 32, 0); c.closePath(); c.fill(); c.strokeStyle = 'rgba(140,100,20,.5)'; c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 8, -4); c.lineTo(i * 6, -44); c.stroke(); } }
  if (k === 'pumpkin') { for (const [px, ps] of [[-16, 0.8], [8, 1], [26, 0.7]]) { c.fillStyle = lg(c, 0, -22, 0, 0, [[0, '#ffa23a'], [1, '#d9661a']]); ell(c, px, -10 * ps, 16 * ps, 12 * ps); c.fill(); c.strokeStyle = 'rgba(150,60,10,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(px, -22 * ps); c.lineTo(px, 2 * ps); c.stroke(); c.fillStyle = '#3a8a2a'; rr(c, px - 2, -26 * ps, 4, 7, 1); c.fill(); } }
  if (k === 'snowman') { c.fillStyle = lg(c, -20, 0, 20, 0, [[0, '#fff'], [1, '#c8dcea']]); c.beginPath(); c.arc(0, -14, 20, 0, TAU); c.arc(0, -44, 15, 0, TAU); c.arc(0, -66, 11, 0, TAU); c.fill();
    c.fillStyle = '#222'; c.beginPath(); c.arc(-4, -68, 1.6, 0, TAU); c.arc(4, -68, 1.6, 0, TAU); c.arc(0, -46, 1.8, 0, TAU); c.arc(0, -38, 1.8, 0, TAU); c.fill(); c.fillStyle = '#f08a2a'; c.beginPath(); c.moveTo(0, -66); c.lineTo(14, -63); c.lineTo(0, -61); c.fill();
    c.fillStyle = '#c93a3a'; rr(c, -12, -58, 24, 5, 2); c.fill(); c.fillStyle = '#2a2a3a'; rr(c, -9, -84, 18, 14, 2); c.fill(); c.fillRect(-13, -72, 26, 4); }
  if (k === 'lighthouse') { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#d9402e'; c.beginPath(); c.moveTo(-18 + i * 1.5, -i * 24); c.lineTo(18 - i * 1.5, -i * 24); c.lineTo(16 - i * 1.5, -(i + 1) * 24); c.lineTo(-16 + i * 1.5, -(i + 1) * 24); c.closePath(); c.fill(); }
    c.fillStyle = '#ffe27a'; rr(c, -12, -112, 24, 16, 3); c.fill(); c.fillStyle = '#2a2a3a'; c.beginPath(); c.moveTo(-16, -112); c.lineTo(0, -128); c.lineTo(16, -112); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,240,150,.25)'; c.beginPath(); c.moveTo(12, -104); c.lineTo(110, -130); c.lineTo(110, -80); c.closePath(); c.fill(); }
  if (k === 'umbrella') { c.strokeStyle = '#7a5030'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(-4, -64); c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e8483c'; c.beginPath(); c.moveTo(-4, -66); c.arc(-4, -66, 40, Math.PI + i * Math.PI / 6, Math.PI + (i + 1) * Math.PI / 6); c.closePath(); c.fill(); }
    c.fillStyle = '#4ac0d8'; rr(c, 14, -4, 44, 14, 3); c.fill(); }
  if (k === 'boat') { c.fillStyle = lg(c, 0, -20, 0, 0, [[0, '#c9402e'], [1, '#8a2a1e']]); c.beginPath(); c.moveTo(-40, -16); c.lineTo(40, -16); c.lineTo(28, 2); c.lineTo(-28, 2); c.closePath(); c.fill(); c.strokeStyle = '#5a3a1c'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -16); c.lineTo(0, -70); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(3, -68); c.lineTo(36, -22); c.lineTo(3, -22); c.closePath(); c.fill(); }
  if (k === 'sign') { c.fillStyle = '#6b4423'; rr(c, -4, -56, 8, 58, 2); c.fill(); c.fillStyle = '#c99a62'; c.beginPath(); c.moveTo(-34, -52); c.lineTo(22, -52); c.lineTo(36, -42); c.lineTo(22, -32); c.lineTo(-34, -32); c.closePath(); c.fill(); c.strokeStyle = '#5a3a1c'; c.lineWidth = 2; c.stroke(); }
  c.restore();
}
export function makeMapGround(theme: number): HTMLCanvasElement {
  const S = 2, cv = document.createElement('canvas'); cv.width = W * S; cv.height = H * S; const c = cv.getContext('2d')!; c.scale(S, S);
  const P = PAL[theme], r = mulberry(555 + theme * 31);
  c.fillStyle = lg(c, 0, 0, 0, H, [[0, P.a], [1, P.b]]); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, rad = 50 + r() * 160, dark = r() < 0.5;
    c.fillStyle = rg(c, x, y, 0, rad, [[0, dark ? 'rgba(20,60,10,.14)' : 'rgba(255,255,220,.15)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 7000; i++) { const x = r() * W, y = r() * H; c.strokeStyle = P.blades[Math.floor(r() * 3)]; c.globalAlpha = 0.3 + r() * 0.4; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - 4, x + (r() - 0.5) * 6, y - 5 - r() * 4); c.stroke(); }
  c.globalAlpha = 1;
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H;
    if (theme === 0) { c.fillStyle = ['#fff', '#ffd23f', '#ff8fb3', '#c8a2ff'][i % 4]; c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); c.fillStyle = '#f4a31b'; c.beginPath(); c.arc(x, y, 1.2, 0, TAU); c.fill(); }
    else if (theme === 1) { c.fillStyle = ['#d9622a', '#e8a22f', '#b5431c'][i % 3]; ell(c, x, y, 5, 3, r() * 3); c.fill(); }
    else if (theme === 3) { c.fillStyle = i % 2 ? '#fff' : '#ffb8c8'; ell(c, x, y, 5, 3.5, r() * 3); c.fill(); }
    else { c.fillStyle = 'rgba(255,255,255,.9)'; ell(c, x, y, 9, 4); c.fill(); } }
  for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H; c.fillStyle = '#9a9a98'; ell(c, x, y, 8 + r() * 6, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; ell(c, x - 2, y - 2, 3, 2); c.fill(); }
  c.fillStyle = '#8a5a2e'; for (let x = 10; x < W; x += 56) { rr(c, x, 98, 9, 36, 2); c.fill(); } c.fillStyle = '#a8713b'; rr(c, 0, 106, W, 7, 2); c.fill(); rr(c, 0, 122, W, 7, 2); c.fill();
  c.fillStyle = lg(c, 0, 90, W * 0.8, H, [[0, 'rgba(255,240,170,.26)'], [0.5, 'rgba(255,240,170,.03)'], [1, 'rgba(20,50,90,.14)']]); c.fillRect(0, 0, W, H);
  return cv;
}
