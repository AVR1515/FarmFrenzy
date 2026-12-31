// Granjita Express — Fase 1: motor base + primer bucle jugable (vertical slice)
const W = 1280, H = 720; // lienzo lógico 16:9
const canvas = document.getElementById('game') as HTMLCanvasElement;
const ctx = canvas.getContext('2d')!;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize); resize();

// Letterbox: transforma pantalla -> coordenadas lógicas
function view() {
  const s = Math.min(canvas.width / W, canvas.height / H);
  return { s, ox: (canvas.width - W * s) / 2, oy: (canvas.height - H * s) / 2 };
}

type Egg = { x: number; y: number; age: number };
type Hen = { x: number; y: number; tx: number; ty: number; hunger: number; timer: number; dir: number };
type Float = { x: number; y: number; t: number; text: string };

const state = {
  coins: 50, goal: 300, time: 0, grass: [] as { x: number; y: number }[],
  eggs: [] as Egg[], hens: [] as Hen[], floats: [] as Float[], stored: 0, won: false,
};
const POND = { x: 1060, y: 190, rx: 110, ry: 70 };
const HEN_COST = 40;

function addHen() {
  state.hens.push({ x: 300 + Math.random() * 400, y: 300 + Math.random() * 200, tx: 400, ty: 400, hunger: 1, timer: 0, dir: 1 });
}
addHen(); addHen();

function floatText(x: number, y: number, text: string) { state.floats.push({ x, y, t: 0, text }); }

// --- Entrada ---
const buttons = [
  { id: 'hen', x: 20, y: 640, w: 170, h: 64, label: `Gallina  ${HEN_COST}$` },
  { id: 'truck', x: 200, y: 640, w: 170, h: 64, label: 'Vender huevos' },
];
canvas.addEventListener('pointerdown', ev => {
  const v = view();
  const x = (ev.clientX * (canvas.width / window.innerWidth) - v.ox) / v.s;
  const y = (ev.clientY * (canvas.height / window.innerHeight) - v.oy) / v.s;
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { press(b.id); return; }
  }
  // recoger huevo
  for (let i = state.eggs.length - 1; i >= 0; i--) {
    const e = state.eggs[i];
    if (Math.hypot(e.x - x, e.y - y) < 36) { state.eggs.splice(i, 1); state.stored++; floatText(e.x, e.y, '+huevo'); return; }
  }
  // plantar pasto (cuesta agua; aquí es gratis en esta fase)
  if (y > 110 && y < 620 && state.grass.length < 40) state.grass.push({ x, y });
});
function press(id: string) {
  if (id === 'hen' && state.coins >= HEN_COST) { state.coins -= HEN_COST; addHen(); }
  if (id === 'truck' && state.stored > 0) {
    const gain = state.stored * 12; state.coins += gain; floatText(240, 620, `+${gain}$`); state.stored = 0;
  }
}

// --- Lógica ---
function update(dt: number) {
  state.time += dt;
  for (const h of state.hens) {
    h.hunger -= dt * 0.05;
    h.timer -= dt;
    if (h.timer <= 0) {
      h.timer = 1.5 + Math.random() * 2;
      const g = state.grass[0];
      if (h.hunger < 0.7 && g) { h.tx = g.x; h.ty = g.y; }
      else { h.tx = 120 + Math.random() * 800; h.ty = 160 + Math.random() * 420; }
    }
    const dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy);
    if (d > 4) { h.x += (dx / d) * 60 * dt; h.y += (dy / d) * 60 * dt; h.dir = dx >= 0 ? 1 : -1; }
    const gi = state.grass.findIndex(g => Math.hypot(g.x - h.x, g.y - h.y) < 22);
    if (gi >= 0 && h.hunger < 0.85) { state.grass.splice(gi, 1); h.hunger = 1; if (Math.random() < 0.9) state.eggs.push({ x: h.x, y: h.y + 14, age: 0 }); }
  }
  for (let i = state.eggs.length - 1; i >= 0; i--) { state.eggs[i].age += dt; if (state.eggs[i].age > 25) state.eggs.splice(i, 1); }
  for (let i = state.floats.length - 1; i >= 0; i--) { const f = state.floats[i]; f.t += dt; f.y -= 30 * dt; if (f.t > 1.2) state.floats.splice(i, 1); }
  if (state.coins >= state.goal) state.won = true;
}

// --- Dibujo (arte original, formas simples) ---
function rr(x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function drawHen(h: Hen) {
  ctx.save(); ctx.translate(h.x, h.y); ctx.scale(h.dir, 1);
  const bob = Math.sin(state.time * 8 + h.x) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(0, 22, 24, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.ellipse(0, bob, 24, 20, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#e9d3a6'; ctx.beginPath(); ctx.ellipse(-6, bob + 4, 13, 9, -.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff4dc'; ctx.beginPath(); ctx.arc(18, bob - 14, 11, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8483c'; ctx.beginPath(); ctx.arc(16, bob - 26, 5, 0, 7); ctx.arc(21, bob - 25, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#f3a31b'; ctx.beginPath(); ctx.moveTo(27, bob - 15); ctx.lineTo(36, bob - 12); ctx.lineTo(27, bob - 9); ctx.fill();
  ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(21, bob - 16, 2, 0, 7); ctx.fill();
  ctx.restore();
}
function drawScene() {
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fd16a'); g.addColorStop(1, '#6bb04a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) { // moteado de césped determinista
    const x = (i * 197) % W, y = 110 + ((i * 331) % 520);
    ctx.fillStyle = 'rgba(40,120,40,.12)'; ctx.fillRect(x, y, 14, 3);
  }
  // estanque
  ctx.fillStyle = '#c9b27a'; ctx.beginPath(); ctx.ellipse(POND.x, POND.y, POND.rx + 10, POND.ry + 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#4aa8e0'; ctx.beginPath(); ctx.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(POND.x - 20, POND.y - 10, 40 + Math.sin(state.time * 2) * 3, 16, 0, 0, 6); ctx.stroke();
  // granero
  ctx.fillStyle = '#b8392f'; ctx.fillRect(60, 150, 150, 110);
  ctx.fillStyle = '#8e2a22'; ctx.beginPath(); ctx.moveTo(50, 150); ctx.lineTo(135, 100); ctx.lineTo(220, 150); ctx.fill();
  ctx.fillStyle = '#f5e6c8'; ctx.fillRect(105, 190, 60, 70);
  // pasto plantado
  for (const p of state.grass) {
    ctx.strokeStyle = '#2f8f2f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(p.x + k * 6, p.y + 8); ctx.lineTo(p.x + k * 9, p.y - 10 + Math.abs(k) * 4); ctx.stroke(); }
  }
  // huevos
  for (const e of state.eggs) {
    ctx.fillStyle = e.age > 18 && Math.floor(e.age * 4) % 2 ? '#e8b8a0' : '#fffaf0';
    ctx.beginPath(); ctx.ellipse(e.x, e.y, 11, 14, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d6c7a8'; ctx.lineWidth = 2; ctx.stroke();
  }
  [...state.hens].sort((a, b) => a.y - b.y).forEach(drawHen);
  for (const f of state.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.2); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1c4a1c'; ctx.lineWidth = 4;
    ctx.font = 'bold 26px system-ui'; ctx.textAlign = 'center'; ctx.strokeText(f.text, f.x, f.y); ctx.fillText(f.text, f.x, f.y); ctx.globalAlpha = 1;
  }
}
function drawHUD() {
  ctx.fillStyle = 'rgba(30,60,30,.85)'; ctx.fillRect(0, 0, W, 90);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 34px system-ui';
  ctx.fillText(`💰 ${state.coins}`, 24, 58);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 26px system-ui';
  ctx.fillText(`🥚 almacén: ${state.stored}`, 260, 56);
  ctx.fillText(`Meta: ${state.goal}$`, 560, 56);
  const m = Math.floor(state.time / 60), s = Math.floor(state.time % 60);
  ctx.textAlign = 'right'; ctx.fillText(`⏱ ${m}:${String(s).padStart(2, '0')}`, W - 24, 56);
  // barra de progreso
  ctx.fillStyle = 'rgba(255,255,255,.25)'; rr(760, 36, 300, 22, 11); ctx.fill();
  ctx.fillStyle = '#ffd23f'; rr(760, 36, Math.max(22, 300 * Math.min(1, state.coins / state.goal)), 22, 11); ctx.fill();
  for (const b of buttons) {
    const ok = b.id === 'hen' ? state.coins >= HEN_COST : state.stored > 0;
    ctx.fillStyle = ok ? '#f2a516' : '#8a8a7a'; rr(b.x, b.y, b.w, b.h, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.fillText(b.label, b.x + b.w / 2, b.y + 40);
  }
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.font = '20px system-ui'; ctx.textAlign = 'right';
  ctx.fillText('Toca el campo para plantar pasto · toca los huevos para recogerlos', W - 20, 690);
  if (state.won) {
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe27a'; ctx.font = 'bold 72px system-ui'; ctx.textAlign = 'center'; ctx.fillText('¡Nivel completado!', W / 2, H / 2);
  }
}
function draw() {
  const v = view();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2d5a2b'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(v.s, 0, 0, v.s, v.ox, v.oy); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
  drawScene(); drawHUD(); ctx.restore();
}
let last = performance.now();
function loop(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!state.won) update(dt);
  draw(); requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
(window as any).__game = state; // útil para pruebas

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
