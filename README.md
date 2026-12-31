# Agoal

El impostor de fútbol para jugar con amigos desde un enlace. Web estática, sin compilar.

- Nació de El Impostor / Impostor Fútbol de Aword (repo `ward`); las reglas están en `js/games/impostor.js` y `js/games/impostor-futbol.js`.
- Equipos y jugadores: `data/futbol.txt`.
- Al publicar, subir `VERSION` en `js/version.js`.
- Probar en local: `python3 -m http.server` y, para conectar varios navegadores sin internet, `npx --package=peer peerjs --port 9000` con `?peerhost=127.0.0.1:9000`.
