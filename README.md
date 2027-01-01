# Agoal

El impostor de fútbol para jugar con amigos desde un enlace. Web estática, sin compilar.

- Nació de El Impostor / Impostor Fútbol de Aword (repo `ward`); las reglas están en `js/games/impostor.js` y `js/games/impostor-futbol.js`.
- Equipos y jugadores: `data/futbol.txt`, una línea por nombre: `Nombre = otras formas | es, en | retirado | #id`. Ligas: `es`, `en`, `it`, `de`, `fr`, `otras`. Un jugador lleva todas por las que ha pasado; `retirado` lo mete en Leyendas; `#id` es su número en la lista original (con huecos, no renumerar).
- Si al filtrar por liga quedan menos de 15 nombres de un nivel, se completa con el nivel más cercano y la sala lo avisa.
- Solo nombres en texto: nada de fotos de jugadores, escudos ni logos de ligas.
- Al publicar, subir `VERSION` en `js/version.js`.
- Probar en local: `python3 -m http.server` y, para conectar varios navegadores sin internet, `npx --package=peer peerjs --port 9000` con `?peerhost=127.0.0.1:9000`.
