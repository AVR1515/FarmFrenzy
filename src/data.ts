export type Prod = 'egg' | 'milk' | 'wool' | 'cake' | 'cheese' | 'cloth' | 'truffle' | 'honey';
export type AnimalKind = 'hen' | 'cow' | 'sheep' | 'pig';
export type FacKind = 'bakery' | 'dairy' | 'loom';
export type PredKind = 'wolf' | 'bear';
export type UpKey = 'well' | 'warehouse' | 'truck' | FacKind;

export const PRODUCTS: Record<Prod, { name: string; price: number; size: number }> = {
  egg: { name: 'Huevo', price: 10, size: 1 }, milk: { name: 'Leche', price: 30, size: 2 },
  wool: { name: 'Lana', price: 50, size: 3 }, cake: { name: 'Pastel', price: 35, size: 2 },
  cheese: { name: 'Queso', price: 85, size: 3 }, cloth: { name: 'Tela', price: 140, size: 4 },
  truffle: { name: 'Trufa', price: 90, size: 3 }, honey: { name: 'Miel', price: 45, size: 2 },
};
export const ANIMALS: Record<AnimalKind, { name: string; cost: number; product: Prod; interval: number; hungerT: number; gain: number; dieT: number; speed: number }> = {
  hen: { name: 'Gallina', cost: 100, product: 'egg', interval: 13, hungerT: 26, gain: 0.5, dieT: 16, speed: 52 },
  cow: { name: 'Vaca', cost: 250, product: 'milk', interval: 20, hungerT: 38, gain: 0.45, dieT: 18, speed: 36 },
  sheep: { name: 'Oveja', cost: 400, product: 'wool', interval: 24, hungerT: 34, gain: 0.42, dieT: 18, speed: 40 },
  pig: { name: 'Cerdo', cost: 600, product: 'truffle', interval: 28, hungerT: 36, gain: 0.4, dieT: 18, speed: 38 },
};
export const FACTORIES: Record<FacKind, { name: string; input: Prod; output: Prod; x: number; y: number }> = {
  bakery: { name: 'Panadería', input: 'egg', output: 'cake', x: 1168, y: 235 },
  dairy: { name: 'Quesería', input: 'milk', output: 'cheese', x: 1168, y: 375 },
  loom: { name: 'Telar', input: 'wool', output: 'cloth', x: 1168, y: 515 },
};
export const POS = { well: { x: 640, y: 175 }, warehouse: { x: 150, y: 640 }, park: { x: 1085, y: 655 }, hive: { x: 930, y: 150 } };
export const PRED = { wolf: { name: 'Lobo', speed: 100, need: 3, reward: 60 }, bear: { name: 'Oso', speed: 72, need: 6, reward: 140 } };
export const PET_COST = { dog: 150, cat: 150 };

export const UPG: Record<UpKey, { name: string; levels: number[]; cost: number[]; label: (l: number) => string }> = {
  well: { name: 'Pozo', levels: [5, 8, 11, 15], cost: [150, 300, 500], label: l => `Agua: ${[5, 8, 11, 15][l]} · Recarga: ${[14, 11, 8, 6][l]}s` },
  warehouse: { name: 'Almacén', levels: [40, 70, 100, 150], cost: [200, 400, 700], label: l => `Capacidad: ${[40, 70, 100, 150][l]}` },
  truck: { name: 'Camión', levels: [30, 50, 80, 120], cost: [150, 300, 600], label: l => `Carga: ${[30, 50, 80, 120][l]} · Viaje: ${[24, 19, 15, 11][l]}s` },
  bakery: { name: 'Panadería', levels: [2, 3, 4, 6], cost: [200, 400, 700], label: l => `Cola: ${[2, 3, 4, 6][l]} · Tiempo: ${[9, 7, 5, 3.5][l]}s` },
  dairy: { name: 'Quesería', levels: [2, 3, 4, 6], cost: [200, 400, 700], label: l => `Cola: ${[2, 3, 4, 6][l]} · Tiempo: ${[9, 7, 5, 3.5][l]}s` },
  loom: { name: 'Telar', levels: [2, 3, 4, 6], cost: [200, 400, 700], label: l => `Cola: ${[2, 3, 4, 6][l]} · Tiempo: ${[9, 7, 5, 3.5][l]}s` },
};
export const WELL_REFILL = [14, 11, 8, 6], TRUCK_TIME = [24, 19, 15, 11], FAC_TIME = [9, 7, 5, 3.5];

export interface LevelDef {
  id: number; episode: number; name: string; theme: number; startCoins: number;
  start: Partial<Record<AnimalKind, number>>; animals: AnimalKind[]; factories: FacKind[];
  preds: PredKind[]; predStart: number; predEvery: number; pets: ('dog' | 'cat')[];
  goals: { coins?: number; items?: Partial<Record<Prod, number>> }; medals: [number, number, number]; hint?: string; hive?: boolean; endless?: boolean;
}
const L = (id: number, name: string, theme: number, startCoins: number, start: LevelDef['start'], animals: AnimalKind[],
  factories: FacKind[], preds: PredKind[], pets: ('dog' | 'cat')[], goals: LevelDef['goals'], medals: [number, number, number], hint?: string): LevelDef =>
  ({ id, episode: theme, name, theme, startCoins, start, animals, factories, preds, predStart: 50, predEvery: 55, pets, goals, medals, hint });
export const EPISODES = ['Prado Verde', 'Colinas Doradas', 'Valle Nevado', 'Costa Soleada'];
export const LEVELS: LevelDef[] = [
  L(1, 'Primeros huevos', 0, 100, { hen: 2 }, ['hen'], [], [], [], { items: { egg: 20 } }, [110, 170, 240], 'Toca el campo para plantar pasto. Toca los huevos para guardarlos y el almacén para vender.'),
  L(2, 'Más gallinas', 0, 150, { hen: 2 }, ['hen'], [], [], [], { coins: 500 }, [130, 190, 270], 'Compra más gallinas arriba. Toca el pozo cuando se quede sin agua.'),
  L(3, 'La vaca Lola', 0, 200, { hen: 2 }, ['hen', 'cow'], [], [], [], { items: { egg: 20, milk: 10 } }, [170, 230, 320]),
  L(4, 'Hora del pastel', 0, 250, { hen: 3 }, ['hen', 'cow'], ['bakery'], [], [], { items: { cake: 10, milk: 8 } }, [180, 250, 340], 'Toca la panadería para llevarle huevos del almacén.'),
  L(5, 'Visita nocturna', 0, 300, { hen: 3, cow: 1 }, ['hen', 'cow'], ['bakery'], ['wolf'], ['dog'], { coins: 1300 }, [210, 290, 400], 'Toca al lobo varias veces para encerrarlo. El perro ayuda.'),
  L(6, 'Lana dorada', 1, 300, { hen: 3, cow: 1 }, ['hen', 'cow', 'sheep'], [], [], [], { items: { wool: 10, milk: 10 } }, [200, 280, 380]),
  L(7, 'Quesería', 1, 300, { hen: 2, cow: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy'], [], [], { items: { cheese: 8, cake: 8 } }, [230, 310, 420]),
  L(8, 'El gato listo', 1, 350, { hen: 3, cow: 2 }, ['hen', 'cow', 'sheep'], ['dairy'], ['wolf'], ['dog', 'cat'], { coins: 2600 }, [260, 350, 470], 'El gato recoge productos del suelo por ti.'),
  L(9, 'El telar', 1, 400, { hen: 3, cow: 2, sheep: 1 }, ['hen', 'cow', 'sheep'], ['loom'], ['wolf'], ['dog'], { items: { cloth: 8, egg: 20 } }, [270, 360, 480]),
  L(10, 'Gran mercado', 1, 450, { hen: 3, cow: 2, sheep: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf'], ['dog', 'cat'], { items: { cake: 12, cheese: 10, cloth: 8 } }, [320, 420, 560]),
  L(11, 'Llegó el oso', 2, 500, { hen: 3, cow: 2, sheep: 1 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['bear'], ['dog'], { coins: 4200 }, [340, 450, 600], 'El oso es fuerte: necesita más toques.'),
  L(12, 'Ventisca', 2, 500, { hen: 4, cow: 2, sheep: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { items: { cheese: 15, cloth: 12 } }, [380, 500, 650]),
  L(13, 'Banquete invernal', 2, 600, { hen: 4, cow: 3, sheep: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { items: { cake: 20, cheese: 15, cloth: 10 } }, [420, 540, 700]),
  L(14, 'Granja millonaria', 2, 600, { hen: 4, cow: 3, sheep: 3 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { coins: 7000 }, [450, 580, 750]),
  L(15, 'Campeón del valle', 2, 700, { hen: 5, cow: 3, sheep: 3 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { coins: 8000, items: { cake: 20, cheese: 20, cloth: 15 } }, [520, 660, 850]),
  L(16, 'Brisa marina', 3, 700, { hen: 4, cow: 3, sheep: 3, pig: 1 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { items: { cake: 20, cheese: 15, cloth: 12, truffle: 6 } }, [500, 650, 820], 'Nuevo episodio: la costa. ¡Todo lo aprendido cuenta!'),
  L(17, 'Marea alta', 3, 700, { hen: 4, cow: 3, sheep: 3, pig: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { coins: 9500 }, [520, 680, 880]),
  L(18, 'Mercado del puerto', 3, 800, { hen: 5, cow: 3, sheep: 3, pig: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { items: { cheese: 25, cloth: 20, honey: 15 } }, [560, 720, 920]),
  L(19, 'Tormenta tropical', 3, 800, { hen: 5, cow: 4, sheep: 3, pig: 2 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { coins: 12000, items: { truffle: 10 } }, [600, 780, 980]),
  L(20, 'Rey de la granja', 3, 900, { hen: 5, cow: 4, sheep: 4, pig: 3 }, ['hen', 'cow', 'sheep'], ['bakery', 'dairy', 'loom'], ['wolf', 'bear'], ['dog', 'cat'], { coins: 14000, items: { cake: 30, cheese: 25, cloth: 20, truffle: 10, honey: 15 } }, [700, 900, 1150]),
];

LEVELS.forEach(l => { if (l.id >= 7) l.hive = true; if (l.id >= 12) { l.animals = [...l.animals, 'pig']; l.start = { ...l.start, pig: 1 }; } });
LEVELS[8].goals.items!.honey = 6; LEVELS[12].goals.items!.truffle = 6; LEVELS[14].goals.items!.honey = 10;
LEVELS[4].predStart = 22; LEVELS[11].hint = 'Nuevo: el cerdo produce trufas. La colmena produce miel sola.'; LEVELS[6].hint = 'Nuevo: la colmena produce miel sola. ¡Recógela!';
export const makeEndless = (): LevelDef => ({ id: 99, episode: 0, name: 'Modo infinito', theme: Math.floor(Math.random() * 3), startCoins: 600, start: { hen: 3, cow: 1 },
  animals: ['hen', 'cow', 'sheep', 'pig'], factories: ['bakery', 'dairy', 'loom'], preds: ['wolf', 'bear'], predStart: 40, predEvery: 50, pets: ['dog', 'cat'],
  goals: {}, medals: [1e9, 1e9, 1e9], hive: true, endless: true, hint: 'Sobrevive todo lo que puedas y gana la mayor cantidad de monedas.' });

export interface Ach { id: string; name: string; desc: string; test: (s: Record<string, number>, medalsGold: number, won: number) => boolean }
export const ACHS: Ach[] = [
  { id: 'a1', name: 'Primer huevo', desc: 'Recoge tu primer producto.', test: s => (s.collected || 0) >= 1 },
  { id: 'a2', name: 'Granjero', desc: 'Completa tu primer nivel.', test: (_s, _g, w) => w >= 1 },
  { id: 'a3', name: 'Productor', desc: 'Recoge 200 productos.', test: s => (s.collected || 0) >= 200 },
  { id: 'a4', name: 'Cazador', desc: 'Encierra 5 depredadores.', test: s => (s.caught || 0) >= 5 },
  { id: 'a5', name: 'Empresario', desc: 'Gana 10.000 monedas vendiendo.', test: s => (s.earned || 0) >= 10000 },
  { id: 'a6', name: 'Medalla de oro', desc: 'Consigue una medalla de oro.', test: (_s, g) => g >= 1 },
  { id: 'a8', name: 'Apicultor', desc: 'Recoge 20 mieles.', test: s => (s.honey || 0) >= 20 },
  { id: 'a9', name: 'Domador', desc: 'Encierra 3 osos.', test: s => (s.bears || 0) >= 3 },
  { id: 'a10', name: 'Constructor', desc: 'Compra 5 mejoras.', test: s => (s.upgrades || 0) >= 5 },
  { id: 'a11', name: 'Triple oro', desc: 'Consigue 3 medallas de oro.', test: (_s, g) => g >= 3 },
  { id: 'a12', name: 'Racha ganadora', desc: 'Completa 10 niveles.', test: (_s, _g, w) => w >= 10 },
  { id: 'a13', name: 'Superviviente', desc: '3.000 monedas en el Modo infinito.', test: s => (s.bestEndless || 0) >= 3000 },
  { id: 'a7', name: 'Leyenda del valle', desc: 'Completa los 20 niveles.', test: (_s, _g, w) => w >= LEVELS.length },
];
