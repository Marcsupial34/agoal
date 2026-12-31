// Ilustraciones 3D de las cartas (img/temas/<icono>.webp): camiseta para jugadores, escudo para equipos.
export const TOPIC_ICONS = ['camiseta', 'club', 'misterio'];

export function topicIcon(name) {
  const id = TOPIC_ICONS.includes(name) ? name : 'misterio';
  return `<img class="tic" src="img/temas/${id}.webp" width="320" height="320" alt="" decoding="sync" draggable="false">`;
}
