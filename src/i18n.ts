import { save, persist } from './save';

const EN: Record<string, string> = {
  // menús
  'Jugar': 'Play', 'Logros': 'Achievements', 'Stickers': 'Stickers', 'Idioma': 'Language', 'Cerrar': 'Close', 'Mapa': 'Map', 'Pausa': 'Paused', 'Continuar': 'Resume', 'Reiniciar': 'Restart',
  'Mapa de niveles': 'Level map', 'Mapa de granjas': 'Farm map', 'Reintentar': 'Retry', 'Repetir': 'Replay', 'Siguiente nivel': 'Next level', 'Objetivos': 'Goals', 'Medallas por tiempo': 'Time medals',
  'Exportar partida': 'Export save', 'Importar partida': 'Import save', 'Borrar progreso': 'Erase progress', '¿Seguro? Toca otra vez': 'Sure? Tap again', 'Sonido: Sí': 'Sound: On', 'Sonido: No': 'Sound: Off', 'Música: Sí': 'Music: On', 'Música: No': 'Music: Off',
  'Instalar: iPhone/iPad → Compartir → Añadir a pantalla de inicio · Windows → icono de instalar de Edge/Chrome': 'Install: iPhone/iPad → Share → Add to Home Screen · Windows → Edge/Chrome install icon',
  '∞ Infinito': '∞ Endless', '∞ Nivel 6': '∞ Level 6', 'Nivel fallido': 'Level failed', '¡Nivel completado!': 'Level complete!', 'Bronce': 'Bronze', 'Plata': 'Silver', '¡Oro!': 'Gold!', '¡Nuevo sticker!': 'New sticker!',
  // juego
  'Almacén y camión': 'Warehouse & truck', 'Cargar todo': 'Load all', 'Enviar camión': 'Send truck', 'El camión está en camino...': 'The truck is on its way...', '¡Nivel máximo!': 'Max level!', '¡Depredador!': 'Predator!',
  'Faltan monedas': 'Not enough coins', 'Granja llena': 'Farm is full', '¡Se perdió!': 'Lost one!', 'Pozo lleno': 'Well is full', 'Rellenando...': 'Refilling...', '¡Sin agua! Toca el pozo': 'Out of water! Tap the well',
  '¡Atrapado!': 'Caught!', 'Almacén lleno': 'Warehouse full', 'Cola llena': 'Queue full', '¡Regalo del cielo! Tócalo rápido': 'Gift from the sky! Tap it fast', '¡Lluvia! Agua gratis por un rato': 'Rain! Free water for a while',
  'Te quedaste sin animales.': 'You ran out of animals.', 'Carga': 'Load',
  // nombres
  'Leche de cabra': 'Goat milk', 'Cabra': 'Goat', 'botellas de leche de cabra': 'bottles of goat milk', 'Cosecha': 'Harvest', 'Aguacero': 'Downpour', 'Jaula': 'Cage', 'Guarda todo lo del suelo': 'Stores everything on the ground', 'Agua ilimitada 20 s': 'Unlimited water for 20 s', 'Encierra a los depredadores': 'Cages all predators', '¡Cosecha rápida!': 'Quick harvest!', '¡Aguacero! Agua ilimitada un rato': 'Downpour! Unlimited water for a while', 'No hay depredadores': 'No predators around', 'Nueva: la cabra da leche de cabra, muy cotizada.': 'New: the goat gives prized goat milk.', 'Nuevo: potenciadores a la izquierda (cosecha, aguacero, jaula).': 'New: power-ups on the left (harvest, downpour, cage).', 'Cañón Rojo': 'Red Canyon', 'Oasis': 'Oasis', 'Tormenta de arena': 'Sandstorm', 'Mina dorada': 'Golden mine', 'Caravana': 'Caravan', 'Reina del cañón': 'Canyon queen', 'Nuevo episodio: el desierto. ¡Todo lo aprendido cuenta!': 'New episode: the desert. Everything you learned counts!', 'Huevo': 'Egg', 'Leche': 'Milk', 'Lana': 'Wool', 'Pastel': 'Cake', 'Queso': 'Cheese', 'Tela': 'Cloth', 'Trufa': 'Truffle', 'Miel': 'Honey',
  'Gallina': 'Hen', 'Vaca': 'Cow', 'Oveja': 'Sheep', 'Cerdo': 'Pig', 'Perro': 'Dog', 'Gato': 'Cat', 'Lobo': 'Wolf', 'Zorro': 'Fox', 'Cuidado: el zorro roba productos del suelo. ¡Tócalo antes!': 'Careful: the fox steals products from the ground. Tap it first!', 'Oso': 'Bear',
  'Pozo': 'Well', 'Almacén': 'Warehouse', 'Camión': 'Truck', 'Panadería': 'Bakery', 'Quesería': 'Creamery', 'Telar': 'Loom',
  'huevos': 'eggs', 'botellas de leche': 'bottles of milk', 'ovillos de lana': 'balls of wool', 'pasteles': 'cakes', 'quesos': 'cheeses', 'rollos de tela': 'rolls of cloth', 'trufas': 'truffles', 'frascos de miel': 'jars of honey',
  'Prado Verde': 'Green Meadow', 'Colinas Doradas': 'Golden Hills', 'Valle Nevado': 'Snowy Valley', 'Costa Soleada': 'Sunny Coast',
  // niveles
  'Primeros huevos': 'First eggs', 'Más gallinas': 'More hens', 'La vaca Lola': 'Lola the cow', 'Hora del pastel': 'Cake time', 'Visita nocturna': 'Night visitor', 'Lana dorada': 'Golden wool', 'Quesería ': 'Creamery',
  'El gato listo': 'The clever cat', 'El telar': 'The loom', 'Gran mercado': 'Grand market', 'Llegó el oso': 'The bear arrives', 'Ventisca': 'Blizzard', 'Banquete invernal': 'Winter feast', 'Granja millonaria': 'Millionaire farm',
  'Campeón del valle': 'Valley champion', 'Brisa marina': 'Sea breeze', 'Marea alta': 'High tide', 'Mercado del puerto': 'Harbor market', 'Tormenta tropical': 'Tropical storm', 'Rey de la granja': 'King of the farm', 'Modo infinito': 'Endless mode',
  'Toca el campo para plantar pasto. Toca los huevos para guardarlos y el almacén para vender.': 'Tap the field to plant grass. Tap eggs to store them and the warehouse to sell.',
  'Compra más gallinas arriba. Toca el pozo cuando se quede sin agua.': 'Buy more hens at the top. Tap the well when it runs out of water.',
  'Toca la panadería para llevarle huevos del almacén.': 'Tap the bakery to bring it eggs from the warehouse.',
  'Toca al lobo varias veces para encerrarlo. El perro ayuda.': 'Tap the wolf several times to cage it. The dog helps.',
  'El gato recoge productos del suelo por ti.': 'The cat picks up products from the ground for you.', 'El oso es fuerte: necesita más toques.': 'The bear is strong: it needs more taps.',
  'Nuevo: el cerdo produce trufas. La colmena produce miel sola.': 'New: the pig makes truffles. The beehive makes honey by itself.', 'Nuevo: la colmena produce miel sola. ¡Recógela!': 'New: the beehive makes honey by itself. Collect it!',
  'Nuevo episodio: la costa. ¡Todo lo aprendido cuenta!': 'New episode: the coast. Everything you learned counts!', 'Sobrevive todo lo que puedas y gana la mayor cantidad de monedas.': 'Survive as long as you can and earn as many coins as possible.',
  // tutoriales
  'Ahora pulsa «Enviar camión»': 'Now press “Send truck”', 'Pulsa «Cargar todo» en los huevos': 'Press “Load all” on the eggs', 'Toca el huevo para guardarlo en el almacén': 'Tap the egg to store it in the warehouse',
  'Toca el almacén para vender tus huevos': 'Tap the warehouse to sell your eggs', 'El camión vuelve con tus monedas. ¡Sigue produciendo!': 'The truck returns with your coins. Keep producing!',
  '¡Sin agua! Toca el pozo para rellenarlo': 'Out of water! Tap the well to refill it', 'Toca el campo para plantar pasto': 'Tap the field to plant grass', 'Las gallinas comen el pasto y ponen huevos. ¡Espera!': 'Hens eat the grass and lay eggs. Wait for it!',
  'Toca la panadería: convierte huevos en pasteles que valen más': 'Tap the bakery: it turns eggs into more valuable cakes', 'Junta huevos en el almacén; la panadería los usa': 'Collect eggs in the warehouse; the bakery uses them',
  'Toca el pastel para guardarlo': 'Tap the cake to store it', 'Vende los pasteles: ¡valen más que los huevos!': 'Sell the cakes: they are worth more than eggs!', 'Toca la jaula para cobrar la recompensa': 'Tap the cage to collect the reward',
  'Compra un perro: atrapa depredadores por ti': 'Buy a dog: it catches predators for you',
  // sistema
  'Partida copiada': 'Save copied', 'Partida importada': 'Save imported', 'Texto de partida no válido': 'Invalid save text', 'Progreso borrado': 'Progress erased', 'Completa el nivel 5 para abrirlo': 'Finish level 5 to unlock it',
  '🎁 Bono diario: +100 monedas en tu próximo nivel': '🎁 Daily bonus: +100 coins on your next level', '✨ Nueva versión instalada. Recarga para verla': '✨ New version installed. Reload to see it',
  // logros
  'Primer huevo': 'First egg', 'Recoge tu primer producto.': 'Collect your first product.', 'Granjero': 'Farmer', 'Completa tu primer nivel.': 'Complete your first level.', 'Productor': 'Producer', 'Recoge 200 productos.': 'Collect 200 products.',
  'Cazador': 'Hunter', 'Encierra 5 depredadores.': 'Cage 5 predators.', 'Empresario': 'Tycoon', 'Gana 10.000 monedas vendiendo.': 'Earn 10,000 coins selling.', 'Medalla de oro': 'Gold medal', 'Consigue una medalla de oro.': 'Get a gold medal.',
  'Apicultor': 'Beekeeper', 'Recoge 20 mieles.': 'Collect 20 honeys.', 'Domador': 'Tamer', 'Encierra 3 osos.': 'Cage 3 bears.', 'Constructor': 'Builder', 'Compra 5 mejoras.': 'Buy 5 upgrades.', 'Triple oro': 'Triple gold',
  'Consigue 3 medallas de oro.': 'Get 3 gold medals.', 'Racha ganadora': 'Winning streak', 'Completa 10 niveles.': 'Complete 10 levels.', 'Superviviente': 'Survivor', '3.000 monedas en el Modo infinito.': '3,000 coins in Endless mode.',
  'Leyenda del valle': 'Valley legend', 'Completa los 25 niveles.': 'Complete all 25 levels.',
  // stickers
  'Regalo del cielo': 'Gift from the sky', 'Dulce colmena': 'Sweet beehive', 'Cazador novato': 'Rookie hunter', 'Domador de osos': 'Bear tamer', 'Sin límites': 'No limits',
  'Recoge un regalo que cae del cielo.': 'Collect a gift from the sky.', 'Recoge tu primera miel.': 'Collect your first honey.', 'Encierra un depredador.': 'Cage a predator.', 'Encierra un oso.': 'Cage a bear.', 'Gana 2.000 monedas en el Modo infinito.': 'Earn 2,000 coins in Endless mode.',
};
const P = (s: string) => tr(s);
const RX: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^Nivel (\d+) de (\d+)$/, m => `Level ${m[1]} of ${m[2]}`], [/^Nivel (\d+)$/, m => `Level ${m[1]}`], [/^Episodio (\d+)$/, m => `Episode ${m[1]}`], [/^Tiempo (.+)$/, m => `Time ${m[1]}`],
  [/^Mejorar (.+)$/, m => `Upgrade ${P(m[1])}`], [/^Comprar\s+(\d+)$/, m => `Buy ${m[1]}`], [/^Quitar \((\d+)\)$/, m => `Remove (${m[1]})`],
  [/^Almacén (\d+)\/(\d+)\s+·\s+Camión (\d+)\/(\d+)$/, m => `Warehouse ${m[1]}/${m[2]}  ·  Truck ${m[3]}/${m[4]}`], [/^Ganado: (\d+)$/, m => `Earned: ${m[1]}`], [/^Récord:? (\d+)$/, m => `Best ${m[1]}`],
  [/^Álbum de stickers (.+)$/, m => `Sticker album ${m[1]}`], [/^Logros (\d+\/\d+)$/, m => `Achievements ${m[1]}`], [/^Reunir (\d+) monedas$/, m => `Collect ${m[1]} coins`], [/^Vender (\d+) (.+)$/, m => `Sell ${m[1]} ${P(m[2])}`],
  [/^• (.+)$/, m => '• ' + P(m[1])],
  [/^Sin (.+)$/, m => `No ${P(m[1])}`], [/^¡Precio alto: (.+) x1\.6!$/, m => `Price boost: ${P(m[1])} x1.6`], [/^Tu granja cayó\. Ganaste (\d+) monedas\.$/, m => `Your farm fell. You earned ${m[1]} coins.`],
  [/^Bono diario: \+(\d+) monedas$/, m => `Daily bonus: +${m[1]} coins`], [/^¡Un (lobo|oso|zorro)! Tócalo varias veces para encerrarlo$/, m => `A ${m[1] === 'lobo' ? 'wolf' : m[1] === 'oso' ? 'bear' : 'fox'}! Tap it several times to cage it`], [/^¡Robó un (.+)!$/, m => `It stole a ${P(m[1])}!`],
  [/^(\d+)\. (.+)$/, m => `${m[1]}. ${P(m[2])}`], [/^🏆 (.+)$/, m => `🏆 ${P(m[1])}`], [/^🏷 Sticker: (.+)$/, m => `🏷 Sticker: ${P(m[1])}`],
  [/^Agua: (\d+) · Recarga: (\d+)s$/, m => `Water: ${m[1]} · Refill: ${m[2]}s`], [/^Capacidad: (\d+)$/, m => `Capacity: ${m[1]}`], [/^Carga: (\d+) · Viaje: (\d+)s$/, m => `Load: ${m[1]} · Trip: ${m[2]}s`], [/^Cola: (\d+) · Tiempo: ([\d.]+)s$/, m => `Queue: ${m[1]} · Time: ${m[2]}s`],
  [/^Récord (\d+)$/, m => `Best ${m[1]}`],
];
const cache = new Map<string, string>();
export const lang = () => save.lang || 'es';
export function tr(s: string): string {
  if (lang() !== 'en' || !s) return s;
  const c = cache.get(s); if (c !== undefined) return c;
  let out = EN[s]; if (out === undefined) { out = s; for (const [re, f] of RX) { const m = s.match(re); if (m) { out = f(m); break; } } }
  if (cache.size > 2000) cache.clear(); cache.set(s, out); return out;
}
export function toggleLang() { save.lang = lang() === 'en' ? 'es' : 'en'; cache.clear(); persist(); document.documentElement.lang = save.lang; const r = document.getElementById('rot'); if (r) r.innerHTML = '<b>📱</b>' + (save.lang === 'en' ? 'Rotate your device to landscape to play' : 'Gira tu dispositivo en horizontal para jugar'); }
