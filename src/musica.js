// v0.42: música de fondo de los mapas y botón de silencio.
// v0.44: música del menú (inicio, Cómo jugar, selección de raza, mapas, etc.).
//   musicaMenu(escena) la pide; si ya está sonando, sigue sin reiniciarse.
//   Al empezar la partida se apaga con fade y recién después entra la del mapa.
// v0.46: música de La Terminal de buses (musica_terminal).
// v0.76: música de la Feria (herramientas/musica/feria.py), temas también en .mp3 para
//   iPhone y Safari, carga por detrás y la música se apura con los jefes.
//
// - Nadie espera la música: cargarMusica(escena) empieza a bajar la del menú y después,
//   de a una, las de los mapas ya desbloqueados. Si entras a un mapa antes de que
//   llegue su tema, la partida empieza igual y la música entra suave cuando esté lista.
// - Cada equipo baja un solo formato: .ogg, o .mp3 en Safari y iPhone (formatosMusica).
//   Si el elegido no se puede leer, recién ahí prueba el otro.
// - Descomprimido, un tema ocupa hasta 45 MB. Por eso solo se guardan listos el del menú
//   y el del último mapa; de los demás queda el archivo comprimido.
// - GameScene llama a musicaDeMapa(escena, mapaId) al empezar la partida y
//   pararMusica() al perder, ganar o salir (la escena se apaga).
// - La pausa (src/pausa.js) llama a musicaEnPausa(true/false): baja a la mitad.
// - botonMusica(escena, x, y) dibuja el parlante (HUD y menú) y guarda la
//   preferencia en localStorage ('lomito_musica_on').
// - Siempre hay como mucho UNA copia sonando (MUSICA.sonido). Las que se están
//   apagando con fade se cortan de inmediato si empieza otra.
// - Si el archivo no carga (o el navegador no deja sonar), el juego sigue igual, sin música.
// - Abierto con doble clic (file://) el navegador no deja leer el archivo para Web Audio,
//   así que se usa un <audio> normal.

const MUSICA_CFG = {
  VOLUMEN: 0.5,          // volumen normal (si la clave no tiene uno propio en VOLUMENES)
  VOLUMENES: { musica_menu: 0.4, musica_plaza: 0.5, musica_terminal: 0.5, musica_feria: 0.5 },
  FACTOR_PAUSA: 0.5,     // en pausa suena a la mitad
  FADE_MS: 500,          // fade out al parar
  ENTRADA_MS: 900,       // si el tema llega con la partida empezada, entra de a poco
  // Archivo sin extensión (hay .ogg y .mp3) y cuánto dura el bucle, en segundos exactos
  // (los calcula herramientas/musica/empaquetar.py)
  TEMAS: {
    musica_menu: { ARCHIVO: 'assets/audio/menu_tema', DURA: 35.555556 },
    musica_plaza: { ARCHIVO: 'assets/audio/plaza_tema', DURA: 36.363628 },
    musica_terminal: { ARCHIVO: 'assets/audio/terminal_tema', DURA: 32 },   // v0.46
    musica_feria: { ARCHIVO: 'assets/audio/feria_tema', DURA: 119.466667 }  // v0.76
  },
  // El .mp3 trae un silencio de relleno que cada navegador recorta distinto. Por eso lleva
  // pegado 0,4 s del final antes y 0,4 s del principio después: se repite un tramo de DURA
  // segundos que parte aquí adentro, y así no hay hueco (ver empaquetar.py)
  HOLGURA_MP3: 0.2,
  REINTENTOS: 2,         // si se corta internet, vuelve a pedir el archivo
  REINTENTO_MS: 3000,
  // La música crece con el peligro: 0 = normal, 1 = mini jefe, 2 = jefe. RITMO acelera el
  // tema (y lo sube de tono: 1.06 = un semitono), VOLUMEN multiplica
  PELIGRO: [
    { RITMO: 1, VOLUMEN: 1 },
    { RITMO: 1.03, VOLUMEN: 1.08 },
    { RITMO: 1.06, VOLUMEN: 1.16 }
  ],
  CLAVE_GUARDADO: 'lomito_musica_on',
  MENU: 'musica_menu',
  POR_MAPA: { plaza: 'musica_plaza', terminal: 'musica_terminal', feria: 'musica_feria' } // mapa -> clave de la música
};

const MUSICA = {
  game: null,
  sonido: null,        // la copia que está sonando ahora (envoltorio, ver crearSonido)
  apagandose: [],      // copias haciendo fade out
  deseada: null,       // clave que debería sonar en este momento (null = ninguna)
  enPausa: false,
  peligro: 0,          // índice de MUSICA_CFG.PELIGRO
  archivos: {},        // clave -> promesa de { datos, formato }: el archivo comprimido
  listos: {},          // clave -> { buffer, formato }: listo para sonar
  preparando: {},      // clave -> promesa de lo anterior
  fallos: {},          // claves que este equipo no puede leer: no se vuelve a intentar
  turno: 0,            // sube con cada cambio: invalida esperas viejas (fade -> música del mapa)
  activada: leerMusicaActivada()
};

function leerMusicaActivada() {
  try { return localStorage.getItem(MUSICA_CFG.CLAVE_GUARDADO) !== '0'; } catch (e) { return true; }
}

function contextoMusica() {
  return (MUSICA.game && MUSICA.game.sound && MUSICA.game.sound.context) || null;
}

// Doble clic (file://) o un navegador sin Web Audio: se usa un <audio> normal
function musicaConEtiqueta() {
  return window.location.protocol === 'file:' || !contextoMusica();
}

// ---------------- Carga ----------------

// Formatos que sirven en este equipo, el mejor primero. Safari y todos los navegadores de
// iPhone van con .mp3: el .ogg lo leen completo recién desde la versión 18.4, y las
// anteriores (desde la 17.4) dicen que pueden cuando a veces no pueden
function formatosMusica() {
  const apple = /Apple/.test(navigator.vendor || '');
  let puede = () => true;
  try {
    const a = document.createElement('audio');
    puede = (f) => a.canPlayType(f === 'ogg' ? 'audio/ogg; codecs="vorbis"' : 'audio/mpeg') !== '';
  } catch (e) { /* se prueban los dos */ }
  return (apple ? ['mp3', 'ogg'] : ['ogg', 'mp3']).filter(puede);
}

function bajarArchivoMusica(clave, formato, intento) {
  const url = MUSICA_CFG.TEMAS[clave].ARCHIVO + '.' + formato + '?v=' + VERSION_JUEGO;
  return fetch(url, { priority: 'low' }) // primero lo que se ve; la música puede esperar
    .then((r) => { if (!r.ok) throw new Error('música: ' + r.status); return r.arrayBuffer(); })
    .catch((e) => {
      if ((intento || 0) >= MUSICA_CFG.REINTENTOS) throw e;
      return new Promise((seguir) => setTimeout(seguir, MUSICA_CFG.REINTENTO_MS))
        .then(() => bajarArchivoMusica(clave, formato, (intento || 0) + 1));
    });
}

// Baja el archivo una sola vez, aunque se pida de varias partes
function archivoMusica(clave) {
  if (!MUSICA.archivos[clave]) {
    const formato = formatosMusica()[0];
    if (!formato) return Promise.reject(new Error('música: sin formato'));
    MUSICA.archivos[clave] = bajarArchivoMusica(clave, formato).then((datos) => ({ datos, formato }));
    // Sin internet: se olvida, para pedirlo de nuevo la próxima vez
    MUSICA.archivos[clave].catch(() => { delete MUSICA.archivos[clave]; });
  }
  return MUSICA.archivos[clave];
}

function descomprimirMusica(archivo) {
  return new Promise((listo, mal) => {
    // slice: al descomprimir, el navegador se queda con los datos y el original queda vacío.
    // Con funciones y no con la promesa, porque los Safari antiguos no la devuelven
    const p = contextoMusica().decodeAudioData(archivo.datos.slice(0), (buffer) => listo({ buffer, formato: archivo.formato }), mal);
    if (p && p.catch) p.catch(mal);
  });
}

// Promesa de que el tema quedó en MUSICA.listos
function prepararMusica(clave) {
  if (MUSICA.fallos[clave]) return Promise.reject(new Error('música: no se puede leer'));
  if (MUSICA.listos[clave]) return Promise.resolve(MUSICA.listos[clave]);
  if (!MUSICA.preparando[clave]) {
    MUSICA.preparando[clave] = archivoMusica(clave).then((archivo) => descomprimirMusica(archivo).catch(() => {
      // Bajó bien, pero este equipo no lo entiende: el otro formato
      const otro = formatosMusica().find((f) => f !== archivo.formato);
      if (!otro) { MUSICA.fallos[clave] = true; throw new Error('música: no se puede leer'); }
      return bajarArchivoMusica(clave, otro).then((datos) => {
        const segundo = { datos, formato: otro };
        MUSICA.archivos[clave] = Promise.resolve(segundo);
        return descomprimirMusica(segundo).catch((e) => { MUSICA.fallos[clave] = true; throw e; });
      });
    })).then((listo) => { MUSICA.listos[clave] = listo; delete MUSICA.preparando[clave]; return listo; },
      (e) => { delete MUSICA.preparando[clave]; throw e; });
  }
  return MUSICA.preparando[clave];
}

// Baja por detrás, de a uno, los temas de los mapas que ya se pueden jugar
function adelantarMusica() {
  if (musicaConEtiqueta() || !MUSICA.activada) return;
  const red = navigator.connection;
  if (red && red.saveData) return; // pidió ahorrar datos: solo se baja lo que suena
  const falta = Object.keys(MUSICA_CFG.POR_MAPA).find((id) => {
    const clave = MUSICA_CFG.POR_MAPA[id];
    return !MUSICA.archivos[clave] && !MUSICA.fallos[clave] && mapaDesbloqueado(id);
  });
  if (falta) archivoMusica(MUSICA_CFG.POR_MAPA[falta]).then(adelantarMusica, () => { /* se pedirá al jugar */ });
}

// Se llama en el preload de la primera escena. No agrega nada a la carga de la escena:
// la portada no espera
function cargarMusica(escena) {
  MUSICA.game = escena.game;
  if (musicaConEtiqueta() || !MUSICA.activada) return;
  prepararMusica(MUSICA_CFG.MENU).then(adelantarMusica, () => { /* sin música */ });
}

// ---------------- Sonar ----------------

// Crea una copia de la música con la misma forma para Web Audio y para <audio>:
// { clave, play(), setVolumen(v, ms), setRitmo(r), destruir() }
function crearSonido(clave) {
  if (MUSICA.fallos[clave] || !MUSICA.game || !MUSICA_CFG.TEMAS[clave]) return null;
  try {
    return musicaConEtiqueta() ? sonidoConEtiqueta(clave) : sonidoWebAudio(clave);
  } catch (e) {
    return null;
  }
}

// El bucle lo hace el propio navegador (loopStart y loopEnd), muestra por muestra y sin
// depender de los cuadros del juego. Sale por el volumen general de Phaser
function sonidoWebAudio(clave) {
  const listo = MUSICA.listos[clave];
  if (!listo) return null;
  const ctx = contextoMusica();
  const fuente = ctx.createBufferSource();
  const volumen = ctx.createGain();
  fuente.buffer = listo.buffer;
  fuente.loop = true;
  let desde = 0;
  if (listo.formato === 'mp3') {
    desde = MUSICA_CFG.HOLGURA_MP3;
    fuente.loopStart = desde;
    fuente.loopEnd = desde + MUSICA_CFG.TEMAS[clave].DURA;
  }
  volumen.gain.value = 0;
  fuente.connect(volumen);
  volumen.connect(MUSICA.game.sound.destination || ctx.destination);
  // Cambia de a poco (ms) para que no se oiga un "clic"
  const llevar = (param, valor, ms) => {
    param.cancelScheduledValues(ctx.currentTime);
    param.setTargetAtTime(valor, ctx.currentTime, Math.max(5, ms) / 3000);
  };
  let sono = false;
  return {
    clave,
    fuente,
    play: () => { sono = true; fuente.start(0, desde); },
    setVolumen: (v, ms) => llevar(volumen.gain, v, ms || 60),
    setRitmo: (r) => llevar(fuente.playbackRate, r, 900),
    destruir: () => {
      try {
        llevar(volumen.gain, 0, 20);
        fuente.onended = () => volumen.disconnect();
        if (sono) fuente.stop(ctx.currentTime + 0.04);
        else volumen.disconnect();
      } catch (e) { /* ya no existe */ }
    }
  };
}

function sonidoConEtiqueta(clave) {
  const formato = formatosMusica()[0];
  if (!formato) return null;
  const tema = MUSICA_CFG.TEMAS[clave];
  const a = new Audio(tema.ARCHIVO + '.' + formato);
  a.loop = true;
  a.volume = 0;
  a.addEventListener('error', () => { MUSICA.fallos[clave] = true; }, { once: true });
  let vuelta = null;
  if (formato === 'mp3') { // la holgura del mp3 no se debe oír dos veces: se vuelve antes a mano
    const hasta = MUSICA_CFG.HOLGURA_MP3 + tema.DURA;
    a.addEventListener('loadedmetadata', () => { a.currentTime = MUSICA_CFG.HOLGURA_MP3; }, { once: true });
    vuelta = setInterval(() => { if (a.currentTime >= hasta) a.currentTime -= tema.DURA; }, 20);
  }
  return {
    clave,
    play: () => {
      const p = a.play();
      // El navegador no deja sonar hasta el primer toque: se reintenta ahí
      if (p && p.catch) p.catch(() => esperarToque(() => { if (MUSICA.sonido && MUSICA.sonido.audio === a) a.play().catch(() => {}); }));
    },
    setVolumen: (v) => { a.volume = Math.max(0, Math.min(1, v)); },
    setRitmo: (r) => { a.playbackRate = r; },
    destruir: () => { clearInterval(vuelta); a.pause(); a.removeAttribute('src'); a.load(); },
    audio: a
  };
}

// Llama a fn en el primer toque, clic o tecla
function esperarToque(fn) {
  const eventos = ['pointerdown', 'touchend', 'keydown'];
  const una = () => {
    eventos.forEach((ev) => document.removeEventListener(ev, una, true));
    fn();
  };
  eventos.forEach((ev) => document.addEventListener(ev, una, true));
}

function volumenMusica(clave) {
  const c = clave || (MUSICA.sonido && MUSICA.sonido.clave);
  const base = MUSICA_CFG.VOLUMENES[c] !== undefined ? MUSICA_CFG.VOLUMENES[c] : MUSICA_CFG.VOLUMEN;
  const peligro = c === MUSICA_CFG.MENU ? 1 : MUSICA_CFG.PELIGRO[MUSICA.peligro].VOLUMEN;
  return base * peligro * (MUSICA.enPausa ? MUSICA_CFG.FACTOR_PAUSA : 1);
}

// Corta de inmediato todo lo que suene (incluye los fades a medias)
function cortarMusica() {
  MUSICA.apagandose.forEach((f) => { clearInterval(f.timer); f.sonido.destruir(); });
  MUSICA.apagandose = [];
  if (MUSICA.sonido) MUSICA.sonido.destruir();
  MUSICA.sonido = null;
}

// Si el tema ya está listo suena enseguida; si no, cuando llegue (y si todavía corresponde)
function empezarMusica(clave) {
  cortarMusica(); // nunca dos copias a la vez
  if (musicaConEtiqueta() || MUSICA.listos[clave]) { sonarMusica(clave); return; }
  const turno = MUSICA.turno;
  prepararMusica(clave).then(() => {
    if (MUSICA.turno !== turno || MUSICA.deseada !== clave || !MUSICA.activada || MUSICA.sonido) return;
    sonarMusica(clave, MUSICA_CFG.ENTRADA_MS);
  }, () => { /* sin música */ });
}

function sonarMusica(clave, entradaMs) {
  const s = crearSonido(clave);
  if (!s) return;
  MUSICA.sonido = s;
  const arrancar = () => {
    if (MUSICA.sonido !== s) return; // cambió algo mientras esperaba
    try {
      s.play();
      s.setVolumen(volumenMusica(clave), entradaMs);
      if (MUSICA.peligro) s.setRitmo(MUSICA_CFG.PELIGRO[MUSICA.peligro].RITMO);
    } catch (e) { /* sin música */ }
  };
  // Web Audio bloqueado hasta el primer toque: Phaser avisa con 'unlocked'
  const sm = MUSICA.game.sound;
  if (!musicaConEtiqueta() && sm.locked) sm.once('unlocked', arrancar);
  else arrancar();
}

// Fade out corto y después se destruye. No bloquea: puede empezar otra música enseguida
function pararMusica(ms) {
  MUSICA.turno++;
  MUSICA.deseada = null;
  apagarConFade(ms);
  MUSICA.enPausa = false;
  MUSICA.peligro = 0;
}

// Fade out de la copia actual (no toca MUSICA.deseada). Devuelve true si había algo sonando
function apagarConFade(ms) {
  const s = MUSICA.sonido;
  if (!s) return false;
  MUSICA.sonido = null;
  const dura = ms === undefined ? MUSICA_CFG.FADE_MS : ms;
  const inicio = Date.now();
  const desde = volumenMusica(s.clave);
  const fade = { sonido: s, timer: null };
  fade.timer = setInterval(() => {
    const t = Math.min(1, (Date.now() - inicio) / Math.max(1, dura));
    try { s.setVolumen(desde * (1 - t)); } catch (e) { /* nada */ }
    if (t >= 1) {
      clearInterval(fade.timer);
      s.destruir();
      MUSICA.apagandose = MUSICA.apagandose.filter((f) => f !== fade);
    }
  }, 25);
  MUSICA.apagandose.push(fade);
  return true;
}

// Al empezar una partida: suena la música del mapa (o nada si el mapa no tiene).
// Si venía sonando la del menú, primero se apaga con fade y después entra la del mapa
// (nunca dos músicas a la vez).
function musicaDeMapa(escena, mapaId) {
  if (!MUSICA.game) MUSICA.game = escena.game;
  MUSICA.enPausa = false;
  MUSICA.peligro = 0;
  const clave = MUSICA_CFG.POR_MAPA[mapaId] || null;
  MUSICA.deseada = clave;
  // De los otros mapas queda solo el archivo comprimido (son hasta 45 MB menos)
  Object.keys(MUSICA.listos).forEach((c) => { if (c !== clave && c !== MUSICA_CFG.MENU) delete MUSICA.listos[c]; });
  if (clave) vigilarPeligro(escena);
  const turno = ++MUSICA.turno;
  const habiaMenu = !!(MUSICA.sonido && MUSICA.sonido.clave === MUSICA_CFG.MENU);
  if (habiaMenu) apagarConFade();
  else cortarMusica();
  if (!clave || !MUSICA.activada) return;
  if (!habiaMenu) { empezarMusica(clave); return; }
  if (!musicaConEtiqueta()) prepararMusica(clave).catch(() => { /* sin música */ }); // se aprovecha el fade
  setTimeout(() => {
    if (MUSICA.turno !== turno || MUSICA.deseada !== clave || !MUSICA.activada || MUSICA.sonido) return;
    empezarMusica(clave);
  }, MUSICA_CFG.FADE_MS + 30);
}

// v0.44: pantallas del menú. Si la música del menú ya suena (o está esperando el
// primer toque), sigue igual, sin reiniciarse
function musicaMenu(escena) {
  if (!MUSICA.game && escena) MUSICA.game = escena.game;
  const clave = MUSICA_CFG.MENU;
  MUSICA.enPausa = false;
  MUSICA.peligro = 0;
  if (MUSICA.deseada === clave && (MUSICA.sonido || !MUSICA.activada)) return;
  MUSICA.turno++;
  MUSICA.deseada = clave;
  if (MUSICA.activada) empezarMusica(clave);
  else cortarMusica();
}

// Pausa: baja a la mitad; al reanudar vuelve
function musicaEnPausa(pausada) {
  MUSICA.enPausa = !!pausada;
  if (MUSICA.sonido) MUSICA.sonido.setVolumen(volumenMusica(MUSICA.sonido.clave));
}

// v0.76: con un mini jefe o el jefe en la calle, el tema se apura y sube un poco.
// Se mira cada medio segundo; el reloj muere solo con la partida
function vigilarPeligro(escena) {
  escena.time.addEvent({
    delay: 500, loop: true, callback: () => {
      if (escena.gameOver || !escena.enemigos) return;
      const mini = miniJefeMotorActivo(escena) || !!tripaSecaViva(escena);
      cambiarPeligro(escena.jefeVivo() ? 2 : mini ? 1 : 0);
    }
  });
}

function cambiarPeligro(nivel) {
  if (nivel === MUSICA.peligro) return;
  MUSICA.peligro = nivel;
  const s = MUSICA.sonido;
  if (!s) return;
  s.setRitmo(MUSICA_CFG.PELIGRO[nivel].RITMO);
  s.setVolumen(volumenMusica(s.clave), 900);
}

// v0.69: el parlante da la vuelta: música y efectos → solo efectos → silencio.
// Devuelve el texto del estado nuevo.
function cambiarSonido() {
  if (MUSICA.activada && efectosActivados()) { cambiarMusicaActivada(); return 'Solo efectos'; }
  if (efectosActivados()) { activarEfectos(false); return 'Silencio'; }
  activarEfectos(true);
  if (!MUSICA.activada) cambiarMusicaActivada();
  return 'Música y efectos';
}

function cambiarMusicaActivada() {
  MUSICA.activada = !MUSICA.activada;
  try { localStorage.setItem(MUSICA_CFG.CLAVE_GUARDADO, MUSICA.activada ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
  if (!MUSICA.activada) {
    const deseada = MUSICA.deseada;
    const pausa = MUSICA.enPausa;
    const peligro = MUSICA.peligro;
    pararMusica(200);
    MUSICA.deseada = deseada; // sigue en el mapa: si se vuelve a activar, suena
    MUSICA.enPausa = pausa;
    MUSICA.peligro = peligro;
  } else if (MUSICA.deseada) {
    MUSICA.turno++;
    empezarMusica(MUSICA.deseada);
    if (!musicaConEtiqueta()) prepararMusica(MUSICA.deseada).then(adelantarMusica, () => { /* sin música */ });
  }
}

// ---------------- Botón del parlante ----------------
// Cuadrito 8 bits con un parlante (con ondas = suena; con X = silencio).
// (x, y) es el centro. Devuelve los objetos para fijarlos al HUD (setScrollFactor / setDepth).
function botonMusica(escena, x, y, lado) {
  const L = lado || 30;
  const g = escena.add.graphics();
  const pintar = (encima) => {
    g.clear();
    marcoPixel(g, x - L / 2, y - L / 2, L, L, encima ? 0xffffff : 0xffb356, encima ? 0x2a3162 : 0x1b2148);
    const suena = MUSICA.activada || efectosActivados();
    const c = suena ? 0xffe082 : 0x9e9e9e;
    const p = L / 15; // "píxel" del dibujo
    const ox = x - 5 * p;
    const oy = y - 4 * p;
    g.fillStyle(c, 1);
    g.fillRect(ox, oy + 2.5 * p, 2 * p, 3 * p);          // cuerpo
    g.fillRect(ox + 2 * p, oy + 1.5 * p, 1 * p, 5 * p);   // cono
    g.fillRect(ox + 3 * p, oy + 0.5 * p, 1 * p, 7 * p);
    if (suena) { // ondas (una sola = solo efectos)
      g.fillRect(ox + 5.5 * p, oy + 3 * p, 1 * p, 2 * p);
    }
    if (MUSICA.activada) {
      g.fillRect(ox + 7 * p, oy + 1.5 * p, 1 * p, 1.5 * p);
      g.fillRect(ox + 7 * p, oy + 5 * p, 1 * p, 1.5 * p);
      g.fillRect(ox + 8 * p, oy + 3 * p, 1 * p, 2 * p);
    } else if (!suena) { // X roja
      g.fillStyle(0xff5252, 1);
      for (let i = 0; i < 4; i++) {
        g.fillRect(ox + 5.5 * p + i * p, oy + 2 * p + i * p, p, p);
        g.fillRect(ox + 8.5 * p - i * p, oy + 2 * p + i * p, p, p);
      }
    }
  };
  pintar(false);
  // Zona un poco más grande que el dibujo para que sea fácil de tocar con el dedo
  const zona = escena.add.zone(x, y, L + 12, L + 12).setInteractive({ useHandCursor: true });
  zona.on('pointerover', () => pintar(true));
  zona.on('pointerout', () => pintar(false));
  zona.on('pointerdown', (pointer, lx, ly, evento) => {
    if (evento && evento.stopPropagation) evento.stopPropagation(); // no cuenta como toque del juego
    const estado = cambiarSonido();
    pintar(!pointer.wasTouch);
    if (!escena.pausado) { // en pausa los avisos quedarían congelados
      avisoBreve(escena, Phaser.Math.Clamp(x, 100, escena.scale.width - 100), y + (y > escena.scale.height / 2 ? -40 : 40), estado).setScrollFactor(0);
    }
  });
  return [g, zona];
}
