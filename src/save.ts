export interface Save {
  unlocked: number; medals: Record<number, number>; up: Record<string, number>;
  lang?: string; sound: boolean; music: boolean; daily: string; bonus: number; stats: Record<string, number>; ach: Record<string, boolean>;
}
const KEY = 'granjita.save.v1';
const fresh = (): Save => ({ lang: (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en', unlocked: 1, medals: {}, up: {}, sound: true, music: true, daily: '', bonus: 0, stats: {}, ach: {} });
function load(): Save { try { const s = localStorage.getItem(KEY); if (s) return { ...fresh(), ...JSON.parse(s) }; } catch { /* ignore */ } return fresh(); }
export const save: Save = load();
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* ignore */ } }
export const upLevel = (k: string) => save.up[k] || 0;
export function resetSave() { Object.assign(save, fresh()); persist(); }
