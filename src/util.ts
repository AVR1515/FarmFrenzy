export const W = 1280, H = 720;
export type C = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
export function mulberry(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function rr(c: C, x: number, y: number, w: number, h: number, r: number) { c.beginPath(); c.roundRect(x, y, w, h, r); }
import { tr } from './i18n';
export function text(c: C, s: string, x: number, y: number, size: number, fill = '#fff', align: CanvasTextAlign = 'left',
  stroke: string | null = 'rgba(55,30,8,.9)', weight = 800) {
  s = tr(s);
  c.font = `${weight} ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = Math.max(2, size / 5); c.strokeText(s, x, y); }
  c.fillStyle = fill; c.fillText(s, x, y);
}
export const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
