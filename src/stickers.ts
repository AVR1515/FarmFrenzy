import { C, TAU, mulberry, rr, text } from './util';
import { LEVELS, Prod } from './data';
import { save } from './save';
import { drawGoat, tree, drawHen, drawCow, drawSheep, drawPig, drawPred, drawDog, drawCat, drawProduct, drawTruck } from './art';
import { coin } from './ui';

export interface Sticker { id: string; name: string; emb: string; level?: number; hint?: string; test?: (s: Record<string, number>) => boolean }
const EMB = ['egg', 'hen', 'cow', 'cake', 'wolf', 'wool', 'cheese', 'cat', 'cloth', 'truck', 'bear', 'snow', 'truffle', 'coin', 'trophy', 'wave', 'barn', 'honey', 'storm', 'crown', 'goat', 'fox', 'gmilk', 'cactus', 'star'];
export const STICKERS: Sticker[] = [
  ...LEVELS.map((l, i) => ({ id: 'S' + l.id, name: l.name, emb: EMB[i], level: l.id })),
  { id: 'crate', name: 'Regalo del cielo', emb: 'crate', hint: 'Recoge un regalo que cae del cielo.', test: s => (s.crates || 0) >= 1 },
  { id: 'hive', name: 'Dulce colmena', emb: 'hive', hint: 'Recoge tu primera miel.', test: s => (s.honey || 0) >= 1 },
  { id: 'cage', name: 'Cazador novato', emb: 'cage', hint: 'Encierra un depredador.', test: s => (s.caught || 0) >= 1 },
  { id: 'bear', name: 'Domador de osos', emb: 'bearcage', hint: 'Encierra un oso.', test: s => (s.bears || 0) >= 1 },
  { id: 'inf', name: 'Sin límites', emb: 'infinity', hint: 'Gana 2.000 monedas en el Modo infinito.', test: s => (s.bestEndless || 0) >= 2000 },
];
export const stickerState = (s: Sticker): number => s.level ? (save.medals[s.level] || 0) : (save.ach['s_' + s.id] ? 4 : 0);
export const stickerCount = () => STICKERS.filter(s => stickerState(s) > 0).length;

const A = { dir: 1, t: 0, walk: false, eat: false, seed: 3 };
function emblem(c: C, e: string, x: number, y: number, r: number) {
  c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
  const spr = (fn: (c: C, x: number, y: number, o: typeof A) => void, k: number, dy = 0.5) => { c.translate(0, r * dy); c.scale(r / k, r / k); fn(c, 0, 0, A); };
  switch (e) {
    case 'egg': case 'milk': case 'wool': case 'cake': case 'cheese': case 'cloth': case 'truffle': case 'honey': drawProduct(c, e as Prod, 0, 0, r / 14); break;
    case 'hen': spr(drawHen, 40); break; case 'cow': spr(drawCow, 78); break; case 'sheep': spr(drawSheep, 54); break; case 'pig': spr(drawPig, 56); break;
    case 'wolf': c.translate(0, r * 0.5); c.scale(r / 70, r / 70); drawPred(c, 'wolf', 0, 0, A); break;
    case 'bear': c.translate(0, r * 0.5); c.scale(r / 86, r / 86); drawPred(c, 'bear', 0, 0, A); break;
    case 'gmilk': drawProduct(c, 'gmilk', 0, 0, r / 14); break; case 'goat': spr(drawGoat, 60); break;
    case 'fox': c.translate(0, r * 0.5); c.scale(r / 76, r / 76); drawPred(c, 'fox', 0, 0, A); break;
    case 'cactus': c.translate(0, r * 0.5); tree(c, 0, 0, r / 70, 4, Math.random); break;
    case 'star': c.fillStyle = '#ffd23f'; c.strokeStyle = '#a8690f'; c.lineWidth = 3; c.beginPath(); for (let q = 0; q < 10; q++) { const a = -Math.PI / 2 + q * Math.PI / 5, rad = q % 2 ? r * 0.28 : r * 0.62; c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } c.closePath(); c.fill(); c.stroke(); break;
    case 'dog': spr(drawDog, 42); break; case 'cat': spr(drawCat, 36); break;
    case 'truck': c.translate(0, r * 0.45); c.scale(r / 100, r / 100); drawTruck(c, 0, 0, 1, 0, false, ['egg', 'milk']); break;
    case 'coin': coin(c, 0, 0, r * 0.55); break;
    case 'trophy': c.fillStyle = '#ffd23f'; c.strokeStyle = '#a8690f'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .4, -r * .5); c.lineTo(r * .4, -r * .5); c.quadraticCurveTo(r * .35, r * .2, 0, r * .25); c.quadraticCurveTo(-r * .35, r * .2, -r * .4, -r * .5); c.fill(); c.stroke(); c.fillRect(-r * .08, r * .25, r * .16, r * .2); rr(c, -r * .3, r * .42, r * .6, r * .12, 3); c.fill(); break;
    case 'crown': c.fillStyle = '#ffd23f'; c.strokeStyle = '#a8690f'; c.lineWidth = 3; c.beginPath(); c.moveTo(-r * .5, r * .3); c.lineTo(-r * .5, -r * .3); c.lineTo(-r * .22, 0); c.lineTo(0, -r * .45); c.lineTo(r * .22, 0); c.lineTo(r * .5, -r * .3); c.lineTo(r * .5, r * .3); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#e8483c'; c.beginPath(); c.arc(0, r * .1, r * .09, 0, TAU); c.fill(); break;
    case 'snow': c.strokeStyle = '#fff'; c.lineWidth = 3.5; for (let i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, -r * .55); c.lineTo(0, r * .55); c.stroke(); c.beginPath(); c.moveTo(-r * .15, -r * .4); c.lineTo(0, -r * .28); c.lineTo(r * .15, -r * .4); c.stroke(); } break;
    case 'wave': c.strokeStyle = '#fff'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * .55, -r * .25 + i * r * .28); c.bezierCurveTo(-r * .3, -r * .45 + i * r * .28, -r * .1, -r * .05 + i * r * .28, r * .1, -r * .25 + i * r * .28); c.bezierCurveTo(r * .3, -r * .45 + i * r * .28, r * .45, -r * .1 + i * r * .28, r * .55, -r * .25 + i * r * .28); c.stroke(); } break;
    case 'storm': c.fillStyle = '#e8eef4'; for (const [bx, by, br] of [[-r * .25, -r * .1, r * .26], [r * .05, -r * .22, r * .3], [r * .3, -r * .05, r * .22]]) { c.beginPath(); c.arc(bx, by, br, 0, TAU); c.fill(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(r * .05, 0); c.lineTo(-r * .15, r * .3); c.lineTo(0, r * .28); c.lineTo(-r * .08, r * .58); c.lineTo(r * .22, r * .18); c.lineTo(r * .06, r * .2); c.closePath(); c.fill(); break;
    case 'barn': c.fillStyle = '#c9402e'; c.fillRect(-r * .45, -r * .15, r * .9, r * .55); c.fillStyle = '#6b2018'; c.beginPath(); c.moveTo(-r * .55, -r * .12); c.lineTo(0, -r * .6); c.lineTo(r * .55, -r * .12); c.closePath(); c.fill(); c.fillStyle = '#f4ecd8'; c.fillRect(-r * .14, r * .05, r * .28, r * .35); break;
    case 'hive': c.fillStyle = '#ffd34d'; c.strokeStyle = '#8a5a08'; c.lineWidth = 2.5; for (let i = 0; i < 3; i++) { rr(c, -r * .42 + i * 2, r * .22 - i * r * .34, r * .84 - i * 4, r * .3, 6); c.fill(); c.stroke(); } break;
    case 'crate': c.fillStyle = '#ff9ab0'; c.strokeStyle = '#8a2040'; c.lineWidth = 3; rr(c, -r * .42, -r * .2, r * .84, r * .62, 6); c.fill(); c.stroke(); c.fillStyle = '#ffe27a'; c.fillRect(-r * .07, -r * .2, r * .14, r * .62); c.fillRect(-r * .42, r * .05, r * .84, r * .12); break;
    case 'cage': case 'bearcage': c.translate(0, r * .5); c.scale(r / 80, r / 80); drawPred(c, e === 'cage' ? 'wolf' : 'bear', 0, 0, A); c.strokeStyle = '#d8e0e6'; c.lineWidth = 5; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 16, 4); c.lineTo(i * 16, -90); c.stroke(); } c.lineWidth = 7; c.beginPath(); c.moveTo(-58, -90); c.lineTo(58, -90); c.stroke(); break;
    case 'infinity': c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * .2, -r * .4, r * .6, -r * .4, r * .6, 0); c.bezierCurveTo(r * .6, r * .4, r * .2, r * .4, 0, 0); c.bezierCurveTo(-r * .2, -r * .4, -r * .6, -r * .4, -r * .6, 0); c.bezierCurveTo(-r * .6, r * .4, -r * .2, r * .4, 0, 0); c.stroke(); break;
  }
  c.restore();
}
const BG = [['#9be06b', '#3f9a3a'], ['#f2d77a', '#c9902a'], ['#cfe8f6', '#6aa8d6'], ['#7fe8e0', '#1fa8b8']];
export function drawSticker(c: C, s: Sticker, x: number, y: number, r: number, forceState?: number) {
  const st = forceState ?? stickerState(s), r0 = mulberry(s.id.length * 97 + (s.level || 3) * 13), rot = (r0() - 0.5) * 0.18, th = s.level ? Math.min(3, Math.floor((s.level - 1) / 5)) : 1;
  c.save(); c.translate(x, y); c.rotate(rot);
  c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 8; c.shadowOffsetY = 4; c.fillStyle = '#fffdf4'; c.beginPath(); c.arc(0, 0, r + 6, 0, TAU); c.fill(); c.shadowColor = 'transparent';
  const g = c.createRadialGradient(-r * .3, -r * .35, 2, 0, 0, r); const bg = st ? BG[th] : ['#8a8a86', '#55554f']; g.addColorStop(0, bg[0]); g.addColorStop(1, bg[1]); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  if (st) { c.save(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.ellipse(-r * .2, -r * .6, r * .9, r * .5, -0.3, 0, TAU); c.fill(); c.restore(); emblem(c, s.emb, 0, -r * .05, r * .85); }
  else { text(c, '?', 0, r * .3, r * 1.0, 'rgba(255,255,255,.35)', 'center', null); }
  const rim = ['#555', '#c98a56', '#cdd5dd', '#ffd23f', '#b78cff'][st]; c.strokeStyle = rim; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
  if (st >= 1 && st <= 3) { for (let i = 0; i < 3; i++) { c.fillStyle = i < st ? '#ffd23f' : 'rgba(0,0,0,.35)'; c.beginPath(); c.arc((i - 1) * r * .3, r * .92, r * .1, 0, TAU); c.fill(); } }
  c.restore();
}
