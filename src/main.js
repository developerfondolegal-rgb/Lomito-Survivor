// Configuración principal del juego.

// v0.28.1: con ?galeria=1 en la dirección se abre solo la galería de prueba de los
// sprites nuevos (src/scenes/GaleriaScene.js). Sin eso, el juego arranca como siempre.
const MODO_GALERIA = /[?&]galeria=1(&|$)/.test(window.location.search);

// v0.51: ítems nuevos. Pisa los dibujos antiguos con los de src/items_nuevos.js.
// Va aquí porque las texturas se crean recién al arrancar cada escena (crearTexturasComunes,
// SPRITES, SPRITES_OBJETOS), o sea después de este bloque: siempre gana el dibujo nuevo.
// El auto del evento ('auto_curao') se cambia directo en src/ataques.js.
Object.assign(SPRITES_PLAZA, { sopaipilla: ITEMS_NUEVOS.sopaipilla, pan: ITEMS_NUEVOS.pan });  // src/mapa.js
SPRITES.hueso = ITEMS_NUEVOS.hueso;                                                            // src/sprites.js
SPRITES.paloma = ITEMS_NUEVOS.paloma;                                                          // src/sprites.js
['collar', 'pelota', 'caracu', 'placa', 'frazada', 'huella', 'chispa'].forEach((k) => {        // src/objetos.js
  SPRITES_OBJETOS[k] = ITEMS_NUEVOS[k];
});

// v0.55: coleccionables ultra raros nuevos. Pisa los dibujos antiguos de src/coleccionables.js.
// Las texturas 'col_<id>' se crean recién en la primera escena que llama a crearTexturasColeccionables
// (MapaScene, AlbumScene, ApuestasScene, GameScene), o sea DESPUÉS de este bloque: siempre gana el dibujo nuevo.
Object.assign(SPRITES_COLECCIONABLES, COLECCIONABLES_NUEVOS);   // src/coleccionables.js

const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 960,
  height: 540,
  backgroundColor: '#0b0d20', // casi negro (v0.73; antes gris)
  pixelArt: true, // sin suavizado: los píxeles se ven nítidos (estilo 8 bits)
  physics: {
    default: 'arcade',
    arcade: { debug: false }
  },
  // El juego mide siempre 960 x 540 y se agranda o achica para caber en
  // cualquier pantalla sin deformarse (quedan franjas negras si sobra espacio)
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  // Varios dedos a la vez (moverse con el joystick y apretar Sprint)
  input: {
    activePointers: 3
  },
  disableContextMenu: true,
  scene: MODO_GALERIA
    ? [GaleriaScene] // galería de prueba (no es una partida)
    : [BienvenidaScene, MenuScene, PerroScene, MapaScene, GameScene, AlbumScene, ApuestasScene, ArbolScene, RankingScene, ComoJugarScene, DiarioScene, LogrosScene, RefugioScene] // la primera de la lista es la que se muestra al abrir
};

// v0.73: espera las letras (assets/fuentes) para que ningún texto salga con otra; máximo 2,5 s
let game;
esperarFuentes(() => { game = new Phaser.Game(config); }, 2500);
