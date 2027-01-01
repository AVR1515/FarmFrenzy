import { save, persist } from './save';
let ac: AudioContext | null = null; let master: GainNode; let musicTimer: number | null = null;
function tone(f1: number, f2: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, delay = 0) {
  if (!ac || !save.sound) return; const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur: number, vol = 0.1, freq = 1000, delay = 0) {
  if (!ac || !save.sound) return; const t = ac.currentTime + delay;
  const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
const SFX: Record<string, () => void> = {
  tap: () => tone(520, 320, 0.05, 'square', 0.05),
  plant: () => { tone(300, 560, 0.14, 'sine', 0.16); noise(0.1, 0.05, 2500); },
  collect: () => tone(660, 1000, 0.1, 'triangle', 0.2),
  coin: () => { tone(988, 1319, 0.09, 'square', 0.07); tone(1319, 1760, 0.14, 'square', 0.07, 0.08); },
  buy: () => { tone(400, 800, 0.1, 'triangle', 0.18); tone(800, 1200, 0.12, 'triangle', 0.15, 0.09); },
  error: () => tone(220, 140, 0.2, 'sawtooth', 0.1),
  water: () => noise(0.5, 0.1, 700),
  truck: () => { tone(200, 170, 0.35, 'sawtooth', 0.08); tone(330, 330, 0.25, 'square', 0.06, 0.05); },
  howl: () => { tone(380, 720, 0.55, 'sine', 0.18); tone(720, 420, 0.5, 'sine', 0.14, 0.5); },
  hit: () => { tone(160, 80, 0.12, 'square', 0.15); noise(0.08, 0.08, 600); },
  cage: () => { tone(180, 90, 0.25, 'square', 0.15); noise(0.2, 0.1, 1500); },
  die: () => tone(300, 70, 0.5, 'sawtooth', 0.1),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.2, i * 0.14)),
  lose: () => [440, 370, 311, 247].forEach((f, i) => tone(f, f * 0.98, 0.35, 'triangle', 0.18, i * 0.18)),
  pop: () => tone(800, 1300, 0.06, 'sine', 0.1),
  cluck: () => { tone(900, 700, 0.06, 'square', 0.04); tone(1000, 760, 0.06, 'square', 0.04, 0.09); tone(850, 640, 0.08, 'square', 0.04, 0.18); },
  hen: () => SFX.cluck(), cow: () => { tone(150, 110, 0.6, 'sawtooth', 0.07); tone(160, 100, 0.5, 'triangle', 0.06, 0.05); },
  sheep: () => { tone(420, 380, 0.5, 'sawtooth', 0.05); tone(440, 360, 0.45, 'square', 0.025, 0.02); },
  goat: () => { tone(420, 300, 0.22, 'sawtooth', 0.06); tone(400, 330, 0.18, 'sawtooth', 0.05, 0.22); },
  pig: () => { tone(260, 180, 0.12, 'sawtooth', 0.07); tone(240, 160, 0.14, 'sawtooth', 0.06, 0.14); },
  buzz: () => { tone(220, 230, 0.4, 'sawtooth', 0.025); noise(0.35, 0.02, 3000); },
  ach: () => { tone(784, 784, 0.12, 'triangle', 0.2); tone(1175, 1175, 0.3, 'triangle', 0.2, 0.12); },
};
const CHORDS_MAJ = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]];
const CHORDS_MIN = [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -2, 2]];
const ROOTS = [261.6, 293.7, 246.9, 329.6, 277.2]; let theme = 0, step = 0;
const MEL = [0, 2, 4, 2, 5, 4, 2, 0];
function note(f: number, dur: number, vol: number, type: OscillatorType = 'triangle') {
  if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function startMusic() {
  if (musicTimer || !ac) return;
  musicTimer = window.setInterval(() => {
    if (!save.music || !ac || document.hidden) return;
    const ch = (theme === 2 ? CHORDS_MIN : CHORDS_MAJ)[Math.floor(step / 8) % 4], k = step % 8, root = ROOTS[theme] || 261.6, hz = (n: number) => root * Math.pow(2, n / 12);
    if (k === 0 || k === 4) note(hz(ch[0] - 12), 0.7, 0.07, 'sine');
    note(hz(ch[[0, 1, 2, 1, 2, 1, 0, 1][k]]), 0.35, 0.03);
    if (k % 2 === 0 && (Math.floor(step / 8) % 2 === 1)) note(hz(12 + ch[MEL[k] % 3] + (MEL[k] > 2 ? 12 : 0)), 0.4, 0.025, 'square');
    step++;
  }, theme === 2 ? 360 : 300);
}
export const audio = {
  unlock() {
    if (!ac) { const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.6; master.connect(ac.destination); startMusic(); }
    if (ac.state === 'suspended') ac.resume();
  },
  play(n: string) { try { SFX[n]?.(); } catch { /* ignore */ } },
  toggleSound() { save.sound = !save.sound; persist(); },
  setTheme(t: number) { theme = t; if (musicTimer) { clearInterval(musicTimer); musicTimer = null; startMusic(); } },
  toggleMusic() { save.music = !save.music; persist(); },
};
