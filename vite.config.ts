import { defineConfig } from 'vite';
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Inyecta en sw.js la lista de archivos construidos para que el juego funcione offline desde la primera visita.
function precache() {
  return {
    name: 'granjita-precache',
    closeBundle() {
      const dist = 'dist', files: string[] = [];
      const walk = (d: string) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (f !== 'sw.js' && !p.includes('splash') && !f.endsWith('.map')) files.push('./' + p.slice(dist.length + 1).split('\\').join('/')); } };
      walk(dist);
      const sw = join(dist, 'sw.js'); writeFileSync(sw, readFileSync(sw, 'utf8').replace('/*PRECACHE*/[]', JSON.stringify(files)));
    },
  };
}
export default defineConfig({ base: './', plugins: [precache()] });
