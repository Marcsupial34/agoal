// El juego de Agoal. Si algún día hay otro modo, se añade a GAMES.
import futbol from './impostor-futbol.js';

export const GAME = futbol;
export const GAMES = [GAME];
export const gameById = (id) => GAMES.find((g) => g.id === id);

export function defaultConfig(game) {
  return Object.fromEntries((game.configSchema || []).map((f) => [f.key, f.multi ? [...f.default] : f.default]));
}
