# Servidor de salas de Tintazo

Junta a dos personas (o cuatro, en el 2 contra 2) en una partida y pasa a cada una lo que cambia en las demás. No calcula la partida (eso lo hace el móvil del anfitrión), no guarda nada y al apagarse no queda nada.

## Probarlo en casa con dos móviles

1. Instala Node 20 o más nuevo desde nodejs.org.
2. Abre una terminal en la carpeta `servidor` del juego.
3. Escribe `npm ci` y espera a que acabe (solo la primera vez).
4. Escribe `npm run casa`. Si el ordenador pregunta por el cortafuegos, permite la red privada.
5. En los dos móviles, con la misma wifi, abre la dirección que sale en la terminal (`http://192.168...:8787`).
6. En los dos, entra a jugar en línea. Se emparejan solos. En un móvil que no haya abierto nunca el juego, antes hay que pasar la primera partida.
7. Para apagarlo, Ctrl + C.

`npm run prueba` pasa todas las comprobaciones sin móviles.

## Subirlo a internet

1. Elige dónde. Vale cualquier sitio que tenga un proceso encendido todo el rato y acepte WebSocket: una plataforma de contenedores (Render, Fly.io, Railway y otras) o un servidor alquilado pequeño con un proxy que ponga el certificado (Caddy, nginx). No valen las "funciones" que se apagan tras cada petición. Compara precios y límites de tráfico en sus páginas antes de decidir: cambian a menudo.
2. Sube solo esta carpeta. Con contenedor ya está el `Dockerfile`; sin él, `npm ci --omit=dev` y `npm start`.
3. Pon las variables de abajo. `ORIGENES` es la importante.
4. Deja **una sola copia** en marcha. Las salas están en memoria: con dos copias, la gente de una no ve a la de la otra.
5. Pon la vigilancia de la plataforma en `/salud`.
6. Abre `https://tu-direccion/salud`. Tiene que salir `"ok":true`.
7. En la app, añade en `index.html`, justo antes de `conexion.js`: `<script>window.TINTAZO_SERVIDOR='wss://tu-direccion'</script>`. En la versión de Claude no la pongas: allí están cortadas las conexiones de fuera.

## Variables

| Nombre | Si no la pones | Para qué |
|---|---|---|
| `PUERTO` | `PORT`, o 8787 | Puerto |
| `HOST` | 0.0.0.0 | Dónde escucha |
| `ORIGENES` | la app y tu ordenador | Páginas que pueden conectar, separadas por comas. App: `https://localhost,capacitor://localhost`. Web: su dirección, sin barra al final |
| `MAX_PERSONAS` | 500 | Conexiones a la vez |
| `MAX_SALAS` | 250 | Partidas a la vez |
| `MAX_POR_SALA` | 4 | Personas por partida |
| `MAX_MENSAJE` | 8192 | Bytes por mensaje |
| `MENSAJES_POR_SEGUNDO` | 40 | Por conexión. Si se pasa un poco, va más lento; si insiste, fuera |
| `RESERVA_MS` | 12000 | Tiempo que se guarda el sitio a quien se le corta |
| `COMPRIMIR` | 1 | 0 gasta menos procesador y memoria, y más tráfico |

## Qué gasta

- Tráfico: medido en duelos de 90 s, unos 0,4 MB de entrada y otros 0,4 MB de salida por partida, sin contar cabeceras de red. Mil partidas son unos 0,4 GB de salida.
- Con 100 partidas a la vez en el equipo de pruebas: 19 % de un núcleo y 122 MB de memoria. En tu alojamiento será distinto: mira `/salud` (personas, partidas y KB).

## Lo que no hace

- No evita trampas: el anfitrión calcula la partida, y quien cambie su juego puede mentir. Para una liga con premios haría falta calcularla aquí.
- `ORIGENES` frena a otras páginas web, no a un programa hecho a propósito. No hay límite por dirección IP: si hace falta, se pone en el proxy o en el alojamiento.
- No apunta quién entra ni qué manda. El nombre que escribe cada jugador sí pasa por aquí hacia su rival, y el alojamiento puede guardar direcciones IP: hay que decirlo en la política de privacidad.

## Si tocas el código

`cambios.js` es copia de un trozo de `../conexion.js`. Cambia los dos a la vez; la prueba avisa si no son iguales. `casa.js` es solo para casa.
