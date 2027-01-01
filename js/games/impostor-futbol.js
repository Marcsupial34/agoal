// Agoal: las reglas de El Impostor con equipos y jugadores de fútbol.
import impostor, { ImpostorGame } from './impostor.js';
import { normalize } from '../lexicon.js';

const LEVELS = { 1: 'fácil', 2: 'medio', 3: 'experto' };
// Si un nivel se queda corto al filtrar por liga, se completa con el más parecido
const NEXT = { 1: [1, 2, 3], 2: [2, 1, 3], 3: [3, 2, 1] };
const ENOUGH = 15;
const LEAGUES = { 1: 'es', 2: 'en', 3: 'it', 4: 'de', 5: 'fr', 6: 'otras' };
const LEGENDS = 4;
const KINDS = {
  Equipos: { v: 1, cat: 'Equipo de fútbol', icon: 'club' },
  Jugadores: { v: 2, cat: 'Futbolista', icon: 'camiseta' },
};
const shared = (key) => impostor.configSchema.find((f) => f.key === key);

export default {
  id: 'impostor-futbol',
  name: 'Agoal',
  icon: 'mask',
  color: '#a5640a',
  tagline: 'Un equipo o un jugador que todos conocen… menos uno. Píllalo.',
  howTo: [
    'Todos reciben el mismo equipo o jugador… menos el impostor.',
    '¿Un nombre que no conoces? Al ver tu carta puedes saltarlo: se reparte otro y nadie sabe quién lo pidió.',
    'Por turnos, cada uno da una pista de una palabra. El impostor disimula.',
    'Después votáis a quién creéis que es el impostor.',
    'Si lo pilláis, aún puede ganar si adivina el equipo o el jugador. Con el apellido vale.',
    'Podéis empezar sin tocar nada. En «Ajustes» se eligen el nivel, las ligas, solo leyendas, el tiempo y más.',
    'Si estáis juntos, elegid «En persona»: las pistas se dicen en voz alta y el móvil solo enseña tu carta y recoge los votos.',
    'En modo Camaleón el impostor recibe otro equipo u otro jugador… y ni siquiera sabe que es el impostor.',
  ],
  players: impostor.players,
  duration: impostor.duration,
  available: true,
  minPlayers: impostor.minPlayers,
  configSchema: [
    { key: 'kind', label: 'Salen', options: [{ v: 3, label: 'Todo' }, { v: 1, label: 'Equipos' }, { v: 2, label: 'Jugadores' }, { v: LEGENDS, label: 'Leyendas', hint: 'Solo jugadores ya retirados.' }], default: 3 },
    { key: 'leagues', label: 'Ligas', multi: true, all: 'Todas', options: [{ v: 1, label: 'LaLiga' }, { v: 2, label: 'Premier' }, { v: 3, label: 'Serie A' }, { v: 4, label: 'Bundesliga' }, { v: 5, label: 'Ligue 1' }, { v: 6, label: 'Otras' }], hint: 'Marca las que quieras. Salen los equipos de ese país y los jugadores que han pasado por su liga.', default: [] },
    { key: 'level', label: 'Nivel', options: [
      { v: 1, label: 'Fácil', hint: 'Los que conoce todo el mundo.' },
      { v: 2, label: 'Medio', hint: 'Para quien ve fútbol a menudo.' },
      { v: 3, label: 'Experto', hint: 'Los menos conocidos de los conocidos. Solo para muy futboleros.' },
    ], default: 1 },
    ...['place', 'clock', 'mode', 'rounds', 'impostors'].map(shared),
  ],
  mixes: (res, config) => pickPool(parseFootball(res.futbol), config).mixed,
  create(ctx) {
    const all = parseFootball(ctx.futbol);
    const { words } = pickPool(all, ctx.config);
    return new ImpostorGame(ctx, words, { recent: 'impostor-futbol', skip: true, matches: (guess, secret) => matchesFootball(guess, secret, all) });
  },
};

/** Nombres que pueden salir con estos ajustes; mixed = hubo que tirar de otro nivel */
export function pickPool(all, { kind, level, leagues = [] }) {
  const ids = leagues.map((v) => LEAGUES[v]);
  const fits = all.filter((w) => (kind === 3 || (kind === LEGENDS ? w.retired : w.kind === kind)) && (!ids.length || w.leagues.some((l) => ids.includes(l))));
  const words = [];
  let mixed = false;
  for (const lv of NEXT[level]) {
    if (words.length >= ENOUGH) break;
    mixed = lv !== level;
    words.push(...fits.filter((w) => w.level === LEVELS[lv]));
  }
  return { words, mixed };
}

/** Lee data/futbol.txt -> [{ kind, level, cat, icon, word, aliases, leagues, retired, id, decoy }] */
export function parseFootball(text) {
  const out = [];
  let kind = null, level = '';
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('# ')) continue;
    if (line.startsWith('## ')) {
      const [name, lv = ''] = line.slice(3).split('|').map((s) => s.trim());
      kind = KINDS[name]; level = lv.toLowerCase();
      continue;
    }
    if (!kind) continue;
    const [names, leagues = '', ...marks] = line.split('|').map((s) => s.trim());
    const [word, rest = ''] = names.split('=').map((s) => s.trim());
    if (word) out.push({ kind: kind.v, level, cat: kind.cat, icon: kind.icon, word, aliases: rest.split(',').map((s) => s.trim()).filter(Boolean), leagues: leagues.split(',').map((s) => s.trim()).filter(Boolean), retired: marks.includes('retirado'), id: Number(marks.find((m) => m[0] === '#')?.slice(1)) || null, decoy: null });
  }
  return out;
}

/** Vale el nombre, sus otras formas o, en jugadores, el apellido; se perdona alguna
 *  letra mal, salvo que lo escrito sea otro de la lista (Pedro no es Pedri) */
export function matchesFootball(guess, secret, all = []) {
  const g = normalize(guess);
  if (!g) return false;
  const names = namesOf(secret);
  if (names.includes(g)) return true;
  if (all.some((w) => w.kind === secret.kind && namesOf(w).includes(g))) return false;
  return names.some((n) => distance(g, n) <= (n.length >= 9 ? 2 : n.length >= 5 ? 1 : 0));
}

function namesOf({ kind, word, aliases }) {
  const names = [word, ...aliases];
  if (kind === KINDS.Jugadores.v) {
    const plain = word.replace(/\s*\(.*\)/, ''); // «Éderson (Atalanta)» se acierta con «Éderson»
    names.push(plain);
    const parts = plain.split(/\s+/);
    for (let i = 1; i < parts.length; i++) names.push(parts.slice(i).join(' '));
  }
  return names.map(normalize);
}

/** Letras que hay que cambiar, poner o quitar para pasar de a a b */
function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
