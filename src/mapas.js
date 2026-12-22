// ===============================================================
//  MAPAS: la lista de mapas que se pueden elegir antes de jugar.
//
//  Cada mapa tiene:
//   id:          nombre interno sin espacios ni tildes (no lo cambies:
//                los ultra raros y el último mapa elegido lo usan)
//   nombre:      el que se ve en la pantalla de mapas
//   descripcion: una frase corta para la carta del mapa
//   lugar:       cómo se nombra el mapa dentro de una frase ("Un perro enorme
//                llegó a la plaza", "...a la terminal", "...a la feria")
//   paleta:      colores del suelo y de los obstáculos (formato 0xRRGGBB
//                o '#rrggbb' para las líneas pintadas en el suelo)
//   obstaculos:  tipos de obstáculos que tiene (se muestran en la carta)
//   ultraRaros:  ids de los ultra raros que SOLO caen en este mapa
//                (sus textos y dibujos están en src/coleccionables.js)
//   dificultad:  multiplicadores de VIDA, DANO y CANTIDAD de enemigos y de
//                EVENTOS (curao y jauría). Los números están en src/config.js,
//                MAPAS.<id>.DIFICULTAD (plaza 1, terminal 1.35, feria 1.7)
//   El desbloqueo (qué hay que hacer para poder elegirlo) también está en
//   src/config.js: MAPAS.<id>.DESBLOQUEO. Se guarda en el navegador.
//
//  El tamaño y las cantidades (cuántos buses, puestos, faroles...) y la
//  probabilidad de los ultra raros de cada mapa están en src/config.js,
//  sección MAPAS. El motor común (suelo, choques, luz) está en src/mapa.js.
//
//  Para agregar un mapa nuevo:
//   1. Copia un bloque de MAPAS (aquí abajo) con un id nuevo.
//   2. En src/config.js, dentro de MAPAS, copia un bloque con ese id.
//   3. Escribe su función "generar" (dónde va cada cosa) y "pintarSuelo".
//   4. En src/coleccionables.js agrega sus ultra raros.
// ===============================================================

const MAPAS = [
  {
    id: 'plaza',
    nombre: 'La plaza',
    lugar: 'la plaza',
    descripcion: 'Pasto, pileta y autos estacionados. El barrio de siempre, ahora el doble de grande.',
    obstaculos: ['árboles', 'bancas', 'basureros', 'autos', 'pileta'],
    ultraRaros: ['chalequito', 'sweater', 'peluche', 'mantita', 'capa', 'antifaz',
      'antipulgas', 'lentes', 'zapatilla', 'panuelo', 'cascabel', 'gorro'],
    dificultad: CONFIG.MAPAS.plaza.DIFICULTAD,
    paleta: {
      fondo: 0x2f5a2a,          // color de la miniatura en la pantalla de mapas
      baldosa: [0x6b6864, 0x5f5c58, 0x5f5c58], junta: 0x4a4744,
      pasto: [0x2f5a2a, 0x3d7234, 0x23461f],
      tierra: [0x6b4f35, 0x8a6a4a, 0x5a4129],
      asfalto: [0x2c2c30, 0x37373b, 0x222225],
      solera: '#9a9a9a', bordePasto: '#1a3517', lineaCalle: '#8a7a2a',
      arbol: [0x2e6b30, 0x0f2a14, 0x4a8f3c, 0x1f4d22, 0x24572a], // normal, borde, luz, sombra, detalle
      autos: [                  // [carrocería, techo]
        [0xb3261e, 0x7a1813],   // rojo
        [0x1f4e9c, 0x153566],   // azul
        [0xd8d8d8, 0xa8a8a8],   // blanco
        [0xe0b000, 0x9c7a00]    // amarillo
      ]
    },
    crearTexturas: (escena, p) => {
      crearTexturasPlaza(escena, p);                                                    // las de siempre (la fase 1 las usa de respaldo)
      if (typeof crearTexturasPlazaNueva === 'function') crearTexturasPlazaNueva(escena); // FASE 2 (src/plaza_objetos.js)
    },
    generar: () => generarPlazaNueva(),                            // Plaza renovada FASE 1 (src/plaza_generar.js)
    pintarSuelo: (h, mapa, p) => pintarSueloPlazaNueva(h, mapa, p) // Plaza renovada FASE 1 (src/plaza_suelo.js)
  },

  {
    id: 'terminal',
    nombre: 'Terminal de buses',
    lugar: 'la terminal',
    descripcion: 'Buses que no frenan, andenes con olor a orín y gente apurada por todos lados.',
    obstaculos: ['buses', 'andenes', 'negocios', 'basura'],
    ultraRaros: ['boleto', 'jockey'],
    dificultad: CONFIG.MAPAS.terminal.DIFICULTAD,
    paleta: {
      fondo: 0x2c2c30,
      vereda: [0x6b6864, 0x5f5c58, 0x5f5c58], junta: 0x4a4744,
      asfalto: [0x2a2a2e, 0x34343a, 0x202024],
      anden: [0x9a968e, 0x8a867e, 0xa8a49c],     // ANTIGUO: se borra en la limpieza final. Cemento claro de los andenes
      lineaSeguridad: '#e0b000',                  // franja amarilla del borde del andén
      lineaEstacionamiento: '#c8c8c8',            // líneas blancas de cada estacionamiento (v0.62: y del carril)
      solera: '#9a9a9a',
      // v0.62: colores del suelo en la miniatura de la pantalla de mapas (mapa.zonasMini)
      mini: {
        asfalto: 0x2c2c30, descargas: 0x4a463e, basuraPiso: 0x3e4a36, anden: 0x8f8a80, sombra: 0x5e5a54,
        hall: 0x9c8c6e, comedor: 0x7a5a40, tienda: 0xb8b4a8, escaleras: 0x8f8a80
      },
      // ANTIGUO: se borra en la limpieza final (paleta.buses y paleta.anden: solo los usaba el dibujo viejo)
      buses: [                  // [carrocería, techo]
        [0xe8e8e8, 0xbdbdbd],   // blanco
        [0x2e7d32, 0x1b5e20],   // verde
        [0xef6c00, 0xbf5600],   // naranjo
        [0x1f4e9c, 0x153566],   // azul
        [0xb3261e, 0x7a1813]    // rojo
      ]
    },
    crearTexturas: (escena) => crearTexturasTerminalNueva(escena),      // v0.62: Terminal renovada (src/terminal_suelo.js)
    generar: () => generarTerminalNueva(),                               // v0.62: plano nuevo (src/terminal_generar.js)
    pintarSuelo: (h, mapa, p) => pintarSueloTerminalNueva(h, mapa, p),   // v0.62 (src/terminal_suelo.js)

    // TODO (misiones): eventos de misión de la terminal, por ejemplo ESCOLTAR a
    // los guardias de un andén a otro. Todavía NO están hechos. La idea:
    //  - Cada evento sería { id, nombre, desde (ms), cada (ms), iniciar(escena), actualizar(escena, delta) }.
    //  - GameScene llamaría actualizarEventosMapa(escena, delta) (src/mapas.js, abajo),
    //    que hoy no hace nada.
    //  - Sus números irían en src/config.js, dentro de MAPAS.terminal (por ejemplo MISION_ESCOLTA).
    eventos: []
  },

  {
    id: 'feria',
    nombre: 'Feria libre',
    lugar: 'la feria',
    descripcion: 'Calles de puestos, pescadería, cocinería y la cola de los cachureos. Huele a cilantro y a pelea.',
    obstaculos: ['puestos', 'camiones', 'mesas', 'cajones'],
    ultraRaros: ['yapa', 'carro'],
    dificultad: CONFIG.MAPAS.feria.DIFICULTAD,
    paleta: {
      fondo: 0x3a3a40,
      // colores del suelo en la miniatura de la pantalla de mapas (mapa.zonasMini)
      mini: { vereda: 0x6b6864, pescaderia: 0x9ab8c8, carga: 0x4a463e, cancha: 0x2f6a5a, cocineria: 0x7a5a40, cola: 0x6a5a44 }
    },
    crearTexturas: () => {},                                     // v0.76: sus dibujos los pide el plano (mapa.crearImagenes, src/feria_puestos.js)
    generar: () => generarFeriaNueva(),                          // v0.76 (src/feria_generar.js)
    pintarSuelo: (h, mapa, p) => pintarSueloFeriaNueva(h, mapa, p) // v0.76 (src/feria_suelo.js)
  }
];

// Choques de los obstáculos nuevos (en píxeles de pantalla)
const CHOQUE_BUS = { ANCHO: 46, ALTO: 122 };     // bus parado (trompa hacia abajo)

// ===============================================================
//  De aquí para abajo está el código. No hace falta tocarlo para
//  cambiar nombres, colores o números.
// ===============================================================

// El mapa con ese id (o el inicial si no existe)
function buscarMapa(id) {
  return MAPAS.find((m) => m.id === id && CONFIG.MAPAS[m.id]) ||
    MAPAS.find((m) => m.id === CONFIG.MAPAS.INICIAL) || MAPAS[0];
}

// Solo los mapas que tienen textos (aquí) y números (config.js)
function listaMapas() {
  return MAPAS.filter((m) => CONFIG.MAPAS[m.id]);
}

// Pone el tamaño del mapa en CONFIG.MAPA_ANCHO y CONFIG.MAPA_ALTO
// (todo el resto del juego usa esos dos números)
function aplicarTamanoMapa(id) {
  const cfg = CONFIG.MAPAS[buscarMapa(id).id];
  CONFIG.MAPA_ANCHO = cfg.ANCHO;
  CONFIG.MAPA_ALTO = cfg.ALTO;
}

// Último mapa elegido (se guarda en el navegador; si no se puede, o si está
// bloqueado, se usa el inicial)
function mapaGuardado() {
  try {
    const id = window.localStorage.getItem(CONFIG.MAPAS.GUARDADO);
    if (id && CONFIG.MAPAS[id] && mapaDesbloqueado(id)) return id;
  } catch (e) { /* sin guardado: no pasa nada */ }
  return buscarMapa(CONFIG.MAPAS.INICIAL).id;
}
function guardarMapaElegido(id) {
  try { window.localStorage.setItem(CONFIG.MAPAS.GUARDADO, id); } catch (e) { /* no pasa nada */ }
}

// ---------------- Dificultad (v0.19) ----------------

// v0.76: el primer minuto pega menos (CONFIG.DIFICULTAD.COMIENZO). Multiplica el daño que recibe el perro
function alivioComienzo(escena) {
  const C = CONFIG.DIFICULTAD.COMIENZO;
  if (!C || !C.MAPAS.includes(escena.mapaId)) return 1;
  const parte = Phaser.Math.Clamp((escena.tiempoSobrevivido - C.HASTA_MS) / Math.max(1, C.FIN_MS - C.HASTA_MS), 0, 1);
  return C.DANO + (1 - C.DANO) * parte;
}

// Multiplicador global (CONFIG.DIFICULTAD.MULTIPLICADOR_GLOBAL)
function multiplicadorGlobal() {
  const g = CONFIG.DIFICULTAD && CONFIG.DIFICULTAD.MULTIPLICADOR_GLOBAL;
  return typeof g === 'number' && g > 0 ? g : 1;
}

// Multiplicadores del mapa (sin el global). Si falta alguno, vale 1
function dificultadMapa(id) {
  const d = buscarMapa(id).dificultad || {};
  const num = (x) => (typeof x === 'number' && x > 0 ? x : 1);
  return { VIDA: num(d.VIDA), DANO: num(d.DANO), CANTIDAD: num(d.CANTIDAD), EVENTOS: num(d.EVENTOS) };
}

// Multiplicador final de la partida: mapa × global. clave: 'VIDA', 'DANO', 'CANTIDAD' o 'EVENTOS'
function factorDificultad(mapaId, clave) {
  return dificultadMapa(mapaId)[clave] * multiplicadorGlobal();
}

// ---------------- Desbloqueo de mapas (v0.19) ----------------
// Se guarda en el navegador (CONFIG.MAPAS.GUARDADO_DESBLOQUEO) como
// { noches: { plaza: 2, terminal: 0 }, todos: false }
//  noches: noches sobrevividas en cada mapa (sin teclas de prueba)
//  todos:  true si se usó la tecla de prueba U en la pantalla de mapas

function datosDesbloqueo() {
  try {
    const d = JSON.parse(window.localStorage.getItem(CONFIG.MAPAS.GUARDADO_DESBLOQUEO) || '{}') || {};
    return { noches: d.noches && typeof d.noches === 'object' ? d.noches : {}, todos: !!d.todos || VISTA_PREVIA };
  } catch (e) {
    return { noches: {}, todos: VISTA_PREVIA };
  }
}

function guardarDesbloqueo(datos) {
  try { window.localStorage.setItem(CONFIG.MAPAS.GUARDADO_DESBLOQUEO, JSON.stringify(datos)); } catch (e) { /* no pasa nada */ }
}

// ¿Se desbloqueó jugando (sin la tecla U)?
function desbloqueadoJugando(id, datos) {
  const req = (CONFIG.MAPAS[id] || {}).DESBLOQUEO;
  if (!req || !req.MAPA) return true;
  const d = datos || datosDesbloqueo();
  return (Number(d.noches[req.MAPA]) || 0) >= (req.NOCHES || 1);
}

function mapaDesbloqueado(id) {
  const d = datosDesbloqueo();
  return d.todos || desbloqueadoJugando(id, d);
}

// true si el mapa solo está abierto gracias a la tecla de prueba U
// (esas partidas no van al ranking)
function mapaAbiertoConPrueba(id) {
  const d = datosDesbloqueo();
  return d.todos && !desbloqueadoJugando(id, d);
}

// Qué hay que hacer para desbloquearlo, por ejemplo "Sobrevive 1 noche en la plaza"
function textoDesbloqueo(id) {
  const req = (CONFIG.MAPAS[id] || {}).DESBLOQUEO;
  if (!req || !req.MAPA) return '';
  const n = req.NOCHES || 1;
  const hechas = Math.min(n, Number(datosDesbloqueo().noches[req.MAPA]) || 0);
  return 'Sobrevive ' + n + (n === 1 ? ' noche' : ' noches') + ' en ' + buscarMapa(req.MAPA).lugar +
    (n > 1 ? ' (' + hechas + ' / ' + n + ')' : '');
}

// Al ganar una partida (sin teclas de prueba): suma la noche y devuelve
// los mapas que se acaban de desbloquear
function registrarNocheSobrevivida(id) {
  const antes = listaMapas().filter((m) => !desbloqueadoJugando(m.id)).map((m) => m.id);
  const d = datosDesbloqueo();
  d.noches[id] = (Number(d.noches[id]) || 0) + 1;
  guardarDesbloqueo(d);
  return antes.filter((m) => desbloqueadoJugando(m, d));
}

// Tecla de prueba U (pantalla de mapas): abre todos los mapas
function desbloquearTodosPrueba() {
  const d = datosDesbloqueo();
  d.todos = true;
  guardarDesbloqueo(d);
}

// Multiplicador de probabilidad de ultra raros del mapa (config.js)
function multiplicadorUltraMapa(id) {
  const cfg = CONFIG.MAPAS[id];
  return cfg && typeof cfg.ULTRA_MULTIPLICADOR === 'number' ? cfg.ULTRA_MULTIPLICADOR : 1;
}

// TODO (misiones): aquí se actualizarán los eventos de misión del mapa
// (ver "eventos" de la Terminal de buses). Por ahora no hace nada.
function actualizarEventosMapa(escena, delta) {
  // const def = buscarMapa(escena.mapaId);
  // def.eventos.forEach((ev) => ev.actualizar(escena, delta));
}

// Colores de cada tipo de obstáculo en la miniatura de la pantalla de mapas
const COLORES_MINIATURA = {
  arbol: 0x1f4d22, banca: 0x8d5a34, basurero: 0x2e7d32, auto: 0xb3261e, pileta: 0x5f95d6,
  bus: 0xe8e8e8, puesto: 0xc8543a, cajones: 0xff9800,
  // v0.76: Feria renovada
  casas: 0x55506a, escenario: 0xb04a8a, arco: 0xffd54f, ruma: 0x7cb342, cachureo: 0x8a6ab0, carrito: 0xffb04a, poste: 0x9e9e9e,
  // v0.62: Terminal renovada
  garita: 0x3c5a8a, muro: 0x5a5650, contenedor: 0x2e7d32, gas: 0xd8d8d0, caja: 0xa8743a, bodega: 0x6e7276,
  camion: 0xd6d0c0, pallet: 0x96603a, divisor: 0xe0b000, pilar: 0x6a6470, boleteria: 0x4a7ab0,
  negocio: 0x6e4426, cajero: 0x2e8ab0, asientos: 0x4a5a6a, gondola: 0xc0782c, meson: 0x8a6a4a,
  mesa: 0xa87a4a, escalera: 0x3a3a40, baranda: 0x9ab8c8
};

// Dibuja una miniatura del mapa (vista desde arriba) en el rectángulo x, y, w, h.
// Genera el mapa igual que en la partida, así la miniatura muestra los lugares reales.
function dibujarMiniaturaMapa(g, id, x, y, w, h) {
  const def = buscarMapa(id);
  aplicarTamanoMapa(def.id);
  const mapa = def.generar();
  const p = def.paleta;
  const ex = w / CONFIG.MAPA_ANCHO;
  const ey = h / CONFIG.MAPA_ALTO;
  const rect = (r, color) => g.fillStyle(color, 1).fillRect(x + r.x * ex, y + r.y * ey, Math.max(1, r.w * ex), Math.max(1, r.h * ey));

  g.fillStyle(p.fondo, 1).fillRect(x, y, w, h);
  // v0.62: mapas con zonas de suelo (Terminal renovada): se pintan antes que los sólidos
  (mapa.zonasMini || []).forEach((z) => rect(z, (p.mini && p.mini[z.tipo]) || COLORES_MINIATURA[z.tipo] || p.fondo));
  if (def.id === 'plaza') {
    rect({ x: 0, y: 0, w: CONFIG.MAPA_ANCHO, h: CONFIG.MAPA_ALTO }, p.asfalto[0]);
    const c = CONFIG.CALLE_ANCHO;
    rect({ x: c, y: c, w: CONFIG.MAPA_ANCHO - c * 2, h: CONFIG.MAPA_ALTO - c * 2 }, p.baldosa[0]);
  }
  (mapa.pastos || []).forEach((r) => rect(r, p.pasto[0]));
  (mapa.senderos || []).forEach((r) => rect(r, p.tierra[0]));
  (mapa.andenes || []).forEach((r) => rect(r, p.anden[0]));
  mapa.solidos.forEach((s) => {
    const color = COLORES_MINIATURA[s.tipo] || 0x9e9e9e;
    if (s.forma === 'circulo') g.fillStyle(color, 1).fillCircle(x + s.x * ex, y + s.y * ey, Math.max(1.2, s.r * ex));
    else rect({ x: s.x - s.w / 2, y: s.y - s.h / 2, w: s.w, h: s.h }, color);
  });
  mapa.faroles.forEach((f) => g.fillStyle(0xffd54f, 0.8).fillRect(x + f.x * ex - 1, y + f.y * ey - 1, 2, 2));
  g.lineStyle(2, 0x000000, 1).strokeRect(x, y, w, h);
}

// ---------------- Terminal de buses ----------------

// ANTIGUO: se borra en la limpieza final (v0.62: los buses nuevos son TM_BUSES de src/terminal_arte.js)
// Bus visto desde arriba, 16 x 42 píxeles (la trompa mira hacia ARRIBA).
// C = carrocería, c = techo, V = vidrios, L = focos, R = luces traseras, a = escotilla del techo
function dibujoBus() {
  const filas = [
    '..KKKKKKKKKKKK..',
    '.KCCCCCCCCCCCCK.',
    'KCLCCCCCCCCCCLCK',
    'KVVVVVVVVVVVVVVK',
    'KVVVVVVVVVVVVVVK',
    'KCCCCCCCCCCCCCCK'
  ];
  for (let i = 0; i < 32; i++) {
    if (i === 8 || i === 22) filas.push('KVcccKKKKKKcccVK');
    else if (i === 9 || i === 23) filas.push('KVcccKaaaaKcccVK');
    else if (i === 10 || i === 24) filas.push('KVcccKKKKKKcccVK');
    else if (i % 5 === 4) filas.push('KCccccccccccccCK'); // pilares entre ventanas
    else filas.push('KVccccccccccccVK');
  }
  filas.push('KCCCCCCCCCCCCCCK', 'KRCCCCCCCCCCCCRK', '.KCCCCCCCCCCCCK.', '..KKKKKKKKKKKK..');
  return filas;
}

// ANTIGUO: se borra en la limpieza final (v0.62: crearTexturasTerminalNueva, src/terminal_suelo.js)
function crearTexturasTerminal(escena, p) {
  tileRuido(escena, 'tile_terminal_vereda', p.vereda, 0.12, 0, p.junta);
  tileRuido(escena, 'tile_terminal_asfalto', p.asfalto, 0.1, 0.1);
  tileRuido(escena, 'tile_terminal_anden', p.anden, 0.1, 0.06);
  const bus = dibujoBus();
  p.buses.forEach((c, i) => {
    if (escena.textures.exists('bus_' + i)) return;
    crearTexturaPixel(escena, 'bus_' + i, {
      colores: { C: c[0], c: c[1], V: 0x37557a, L: 0xfff3b0, R: 0xff4040, a: 0x9e9e9e },
      cuadros: [bus]
    });
  });
}

// ANTIGUO: se borra en la limpieza final (v0.62: los andenes están en TM_PLANO, src/terminal_generar.js)
// Centro (en Y) de cada andén
function andenesTerminal(cfg) {
  const lista = [];
  for (let i = 0; i < cfg.ANDENES; i++) {
    lista.push(cfg.ALTO / 2 + (i - (cfg.ANDENES - 1) / 2) * cfg.ANDEN_SEPARACION);
  }
  return lista;
}

// ANTIGUO: se borra en la limpieza final (v0.62: generarTerminalNueva, src/terminal_generar.js)
function generarTerminal() {
  const cfg = CONFIG.MAPAS.terminal;
  const rnd = new Phaser.Math.RandomDataGenerator([String(CONFIG.MAPA_SEMILLA) + '_terminal']);
  const A = cfg.ANCHO;
  const H = cfg.ALTO;
  const mapa = mapaVacio(A / 2, H / 2, { x: A / 2, y: H / 2 });
  const x0 = cfg.ANDEN_MARGEN;
  const x1 = A - cfg.ANDEN_MARGEN;
  const ys = andenesTerminal(cfg);
  const lejosDelInicio = (x, y, d) => Phaser.Math.Distance.Between(x, y, mapa.inicio.x, mapa.inicio.y) > d;

  // El perro parte en la calle entre los dos andenes del medio
  const medio = Math.floor(ys.length / 2);
  if (ys.length >= 2) mapa.inicio.y = (ys[medio - 1] + ys[medio]) / 2 - 40;

  // Andenes (suelo) y estacionamientos de buses (al norte de cada andén)
  mapa.andenes = ys.map((y) => ({ x: x0, y: y - cfg.ANDEN_ALTO / 2, w: x1 - x0, h: cfg.ANDEN_ALTO }));
  mapa.estacionamientos = [];
  ys.forEach((y) => {
    const yBus = y - cfg.ANDEN_ALTO / 2 - CHOQUE_BUS.ALTO / 2 - 8;
    for (let x = x0 + cfg.BUS_SEPARACION / 2; x < x1 - cfg.BUS_SEPARACION / 2; x += cfg.BUS_SEPARACION) {
      mapa.estacionamientos.push({ x, y: yBus });
    }
  });

  // Faroles sobre los andenes
  const lugaresFaroles = [];
  ys.forEach((y) => {
    for (let x = x0 + cfg.FAROL_CADA / 2; x < x1; x += cfg.FAROL_CADA) lugaresFaroles.push({ x, y });
  });
  ponerFaroles(mapa, rnd.shuffle(lugaresFaroles), cfg.FAROLES);

  // Buses estacionados: la trompa hacia el andén (por eso van girados 180°)
  let buses = 0;
  rnd.shuffle(mapa.estacionamientos.slice()).forEach((e) => {
    if (buses >= cfg.BUSES) return;
    if (!lejosDelInicio(e.x, e.y, 160)) return;
    if (!puntoLibre(mapa.solidos, e.x, e.y, CHOQUE_BUS.ANCHO / 2 + 10)) return;
    mapa.solidos.push({ forma: 'rect', x: e.x, y: e.y, w: CHOQUE_BUS.ANCHO, h: CHOQUE_BUS.ALTO, tipo: 'bus' });
    mapa.adornos.push({ clave: 'bus_' + rnd.between(0, buscarMapa('terminal').paleta.buses.length - 1),
      x: e.x, y: e.y, angulo: 180, profundidad: 2 });
    buses++;
  });

  // Bancas sobre los andenes (mirando a lo largo del andén)
  const bancas = [];
  for (let intento = 0; intento < cfg.BANCAS * 40 && bancas.length < cfg.BANCAS; intento++) {
    const y = rnd.pick(ys) + rnd.pick([-1, 1]) * 22;
    const x = rnd.between(x0 + 60, x1 - 60);
    const banca = ponerBanca(mapa, x, y, true, 60);
    if (banca) bancas.push(banca);
  }
  ponerBasureros(mapa, bancas, cfg.BASUREROS, rnd);
  return mapa;
}

// ANTIGUO: se borra en la limpieza final (v0.62: pintarSueloTerminalNueva, src/terminal_suelo.js)
function pintarSueloTerminal(h, mapa, p) {
  const cfg = CONFIG.MAPAS.terminal;
  const A = cfg.ANCHO;
  const H = cfg.ALTO;
  const v = cfg.VEREDA;
  const E = ESCALA_PIXEL;
  const ctx = h.ctx;

  h.rect({ x: 0, y: 0, w: A, h: H }, h.patron('tile_terminal_vereda'));
  h.rect({ x: v, y: v, w: A - v * 2, h: H - v * 2 }, h.patron('tile_terminal_asfalto'));
  h.borde({ x: v, y: v, w: A - v * 2, h: H - v * 2 }, p.solera);

  // Líneas blancas de cada estacionamiento (a los lados de cada bus)
  ctx.fillStyle = p.lineaEstacionamiento;
  mapa.estacionamientos.forEach((e) => {
    const izq = Math.round((e.x - cfg.BUS_SEPARACION / 2) / E);
    const arriba = Math.round((e.y - CHOQUE_BUS.ALTO / 2 - 6) / E);
    const largo = Math.round((CHOQUE_BUS.ALTO + 14) / E);
    ctx.fillRect(izq, arriba, 1, largo);
  });

  // Andenes con franja amarilla de seguridad en los dos bordes largos
  mapa.andenes.forEach((r) => {
    h.rect(r, h.patron('tile_terminal_anden'));
    h.borde(r, p.solera);
    ctx.fillStyle = p.lineaSeguridad;
    const x = Math.round(r.x / E) + 1;
    const w = Math.round(r.w / E) - 2;
    for (let i = 0; i < w; i += 4) {
      ctx.fillRect(x + i, Math.round(r.y / E) + 2, 2, 1);
      ctx.fillRect(x + i, Math.round((r.y + r.h) / E) - 3, 2, 1);
    }
  });
}
