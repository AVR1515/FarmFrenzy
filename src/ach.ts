import { ACHS } from './data';
import { STICKERS } from './stickers';
import { save, persist } from './save';
import { audio } from './audio';
export const toasts: { s: string; t: number }[] = [];
export function toast(s: string) { toasts.push({ s, t: 0 }); }
export function checkAch() {
  const gold = Object.values(save.medals).filter(m => m === 3).length, won = Object.keys(save.medals).length;
  for (const a of ACHS) if (!save.ach[a.id] && a.test(save.stats, gold, won)) { save.ach[a.id] = true; toast(`🏆 ${a.name}`); audio.play('ach'); }
  for (const s of STICKERS) if (s.test && !save.ach['s_' + s.id] && s.test(save.stats)) { save.ach['s_' + s.id] = true; toast(`🏷 Sticker: ${s.name}`); audio.play('ach'); }
  persist();
}
