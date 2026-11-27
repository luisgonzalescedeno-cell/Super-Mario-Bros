# Super Mario Bros con Phaser 3 — Guía del curso (hasta el minuto ~26:40)

## 1. Qué se construye
Un clon de Super Mario Bros en 2D con HTML + JavaScript y Phaser 3 como única dependencia:
sprites, animaciones, colisiones, gravedad, música y muerte del personaje.
Los recursos (carpeta `assets`) se toman de un proyecto open source de Phaser.

## 2. Por qué Phaser
- Framework open source para juegos 2D en el navegador (Canvas y WebGL).
- Incluye físicas, sprites, animaciones, partículas, cámara que sigue al jugador, input, sonido, escalado y plugins.
- Caso de éxito: *Vampire Survivors* (primera versión gratuita en itch.io).
- Conceptos universales que sirven en Unity, Godot, etc.: físicas, gestión de recursos, animaciones, lógica de juego.
- Herramienta de pago opcional (Phaser Editor): no es necesaria.

## 3. Requisitos
- Visual Studio Code, un navegador y Node.js + npm.
- Opcional: extensión **Live Preview** de Microsoft.

## 4. Estructura del proyecto
```
super-mario-phaser/
├── index.html
├── css/style.css
├── lib/phaser.min.js   (Phaser 3.80.1)
└── js/
    ├── storage.js      (récord en localStorage)
    ├── audio.js        (efectos y música por código)
    ├── sprites.js      (pixel art generado por código)
    ├── menu.js         (pantalla de título)
    ├── enemies.js      (enemigos: sprites, hitboxes e IA)
    └── game.js         (nivel, física y lógica)
```

## 5. HTML y estilos mínimos
- `body` con `display: grid` y `place-items: center`, fondo oscuro.
- El juego con borde de 1px blanco.
- Orden de scripts: primero `phaser.min.js`, luego `game.js`.
- Un `<div id="game">` donde se renderiza el juego.

## 6. Configuración del juego (`game.js`)
| Opción | Valor | Para qué sirve |
|---|---|---|
| `type` | `Phaser.AUTO` | WebGL primero, luego Canvas (también existe `HEADLESS`) |
| `width` / `height` | 256 × 224 | Resolución original del NES |
| `backgroundColor` | color | Fondo del lienzo |
| `parent` | `'game'` | id del contenedor |
| `scene` | `{preload, create, update}` | Ciclo de vida de la escena |

- `preload`: carga imágenes, sprites y audio.
- `create`: se ejecuta al empezar; dibuja usando lo cargado.
- `update`: se ejecuta en cada frame.

## 7. Recursos recomendados
- Tutorial oficial en español: "Cómo crear tu primer juego" en phaser.io.
- Ejemplos oficiales de Phaser (requiere registro gratuito).

## 8. Cómo ejecutarlo
Abre la carpeta en VS Code y usa Live Preview (clic derecho en `index.html` → Show Preview),
o sirve la carpeta con cualquier servidor local.

## 9. Clase 2 (incluida en game.js)
- Goomba con animación de caminar; al aplastarlo se congela y desaparece a los 500 ms.
- Monedas sueltas en un grupo estático con animación y `overlap` (no `collider`).
- Puntos flotantes con `tweens` (suben y se desvanecen).
- Hongo que sale de algunos bloques `?`; al tomarlo el juego se pausa, Mario parpadea y crece (cuerpo 14×32).
- Siendo grande, un golpe de enemigo lo encoge en vez de matarlo.
- Pantalla: `#game` ocupa 100% de la ventana y Phaser usa `Scale.FIT` para ajustarlo.

## 10. Mejoras añadidas
- Pantalla de título con récord guardado; al terminar o perder todas las vidas se vuelve al menú.
- Música de fondo (melodía original) y efectos; `M` activa/desactiva el sonido.
- Pausa con `P` o `ESC` (congela física, animaciones y música).
- Salto más fino: coyote time y buffer de salto.
- Mario grande rompe los ladrillos desde abajo (+50 puntos).
- Código separado en carpetas `js/`, `css/` y `lib/`.
- Enemigos nuevos con sprites como la referencia: Goomba, Koopa (caparazón que se patea y revive), Planta Piraña (sale de los tubos), Buzzy Beetle y Spiny.
- IA: el Goomba y el Spiny persiguen a Mario si está cerca; Koopa y Spiny no se caen por precipicios; la piraña no sale si Mario está sobre el tubo; el caparazón en movimiento elimina a otros enemigos.
- Hitboxes ajustadas: Mario 10x14 (grande 10x30) y cada enemigo con su propia caja; el pisotón se detecta por la posición real de los pies.
