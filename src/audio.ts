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
  ach: () => { tone(784, 784, 0.12, 'triangle', 0.2); tone(1175, 1175, 0.3, 'triangle', 0.2, 0.12); },
};
const NOTES = [0, 2, 4, 7, 9, 12, 9, 7, 4, 2, 4, 7, 4, 2, 0, -3];
function startMusic() {
  if (musicTimer || !ac) return; let i = 0;
  musicTimer = window.setInterval(() => {
    if (!save.music || !ac || document.hidden) return;
    const f = 261.6 * Math.pow(2, NOTES[i % NOTES.length] / 12); i++;
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.03); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5);
  }, 420);
}
export const audio = {
  unlock() {
    if (!ac) { const AC = window.AudioContext || (window as any).webkitAudioContext; if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.6; master.connect(ac.destination); startMusic(); }
    if (ac.state === 'suspended') ac.resume();
  },
  play(n: string) { try { SFX[n]?.(); } catch { /* ignore */ } },
  toggleSound() { save.sound = !save.sound; persist(); },
  toggleMusic() { save.music = !save.music; persist(); },
};
