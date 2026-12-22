// Consejos de la primera partida: enseñan jugando, uno a la vez y con pocas palabras.
//  - Cada consejo aparece cuando toca (por ejemplo, comer recién cuando falta vida y hay comida cerca)
//    y se va al cumplirse. No pausan la partida. Con la tecla N (o la X en celular) se omiten todos.
//  - Lo importante se señala en el mismo juego: teclas junto al perro, un marco sobre el hueso o la
//    comida, flechas para salir de la franja del auto.
//  - No salen a quien ya jugó: basta la marca de siempre (TUTORIAL_CLAVE) o tener progreso guardado.
//  - Los que no alcanzaron a salir (por ejemplo, el del auto) quedan para la partida siguiente.
//  - Para verlos de nuevo: Cómo jugar > Controles > "Practicar", o abrir index.html?tutorial=1
//    (?tutorial=0 los apaga; ninguno de los dos cambia lo guardado).
// Los números están en src/config.js, sección TUTORIAL.
//
//  Para agregar un consejo: copia un bloque de CONSEJOS con un id nuevo.
//   cuando(g, T): ¿aparece ahora?          hecho(g, T): ¿ya se cumplió?
//   texto(g): [título, línea de abajo]     dibujo(g, caja): lo que va a la izquierda; devuelve su animación
//   guia(g, T, t): lo que se dibuja sobre el juego (T.mundo) o la pantalla (T.pantalla)
//   avance(g, T): de 0 a 1, llena la barrita del cuadro (opcional)

const TUTORIAL_CLAVE = 'lomitoSurvivor_tutorial'; // '1' = ya sabe jugar: no salen consejos
const CONSEJOS_CLAVE = 'lomitoSurvivor_consejos'; // { hechos: ['mover'], partidas: 1, pedido: false }

// ---------------- ¿A quién le salen? ----------------

function tutorialVisto() {
  try { return localStorage.getItem(TUTORIAL_CLAVE) === '1'; } catch (err) { return true; } // sin almacenamiento: no molestar
}
function marcarTutorialVisto() {
  try { localStorage.setItem(TUTORIAL_CLAVE, '1'); } catch (err) { /* sin almacenamiento */ }
}

function leerConsejos() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(CONSEJOS_CLAVE)); } catch (err) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  return { hechos: Array.isArray(d.hechos) ? d.hechos : [], partidas: Number(d.partidas) || 0, pedido: !!d.pedido };
}
function guardarConsejos(d) {
  try { localStorage.setItem(CONSEJOS_CLAVE, JSON.stringify(d)); } catch (err) { /* sin almacenamiento */ }
}

// El botón "Practicar" de Cómo jugar: salen todos en la próxima partida, también a quien ya jugó
function pedirConsejos() {
  try { localStorage.removeItem(TUTORIAL_CLAVE); } catch (err) { return false; }
  guardarConsejos({ hechos: [], partidas: 0, pedido: true });
  return !tutorialVisto();
}

// ¿Tiene algo guardado de antes? (recolectarProgreso: src/nube.js)
function hayProgresoGuardado() {
  const p = recolectarProgreso();
  return p.huesitos > 0 || p.logros.cuentas.enemigos > 0 || !!p.diario.ultimo ||
    Object.keys(p.copias).length > 0 || Object.keys(p.mejores).length > 0 || sobrevivioUnaNoche();
}
function sobrevivioUnaNoche() {
  const noches = datosDesbloqueo().noches;
  return Object.keys(noches).some((id) => Number(noches[id]) > 0);
}

// Los consejos que le faltan a este jugador (vacío = ninguno)
function consejosPendientes() {
  const pedido = /[?&]tutorial=([01])/.exec(window.location.search);
  if (pedido) return pedido[1] === '1' ? CONSEJOS.slice() : [];
  if (!CONFIG.TUTORIAL.ACTIVO || tutorialVisto()) return [];
  const d = leerConsejos();
  // Ya había jugado antes de que existieran, o trajo su progreso con la cuenta de Google
  const veterano = !d.pedido && (sobrevivioUnaNoche() || (d.partidas === 0 && hayProgresoGuardado()));
  if (veterano || d.partidas >= CONFIG.TUTORIAL.PARTIDAS_MAX) {
    marcarTutorialVisto();
    return [];
  }
  return CONSEJOS.filter((c) => !d.hechos.includes(c.id));
}

// ---------------- Los consejos, en orden de importancia ----------------

const enTactil = (a, b) => (modoTactil() ? a : b);

const CONSEJOS = [
  {
    // El curao o la jauría: interrumpe a cualquier otro
    id: 'peligro', urgente: true,
    texto: (g) => [curaoEnCamino(g) ? '¡Sal de la franja roja!' : '¡Sal del carril!', 'Corre hacia las flechas verdes'],
    cuando: (g) => curaoEnCamino(g) || jauriaEnCamino(g),
    alEmpezar: (g, T) => {
      T.vidaAntes = g.vida;
      // Solo esta vez, el aviso dura un poco más: hay que leer y además correr
      g.curaos.concat(g.jaurias).forEach((ev) => { if (ev.estado === 'aviso') ev.hasta += CONFIG.TUTORIAL.AVISO_EXTRA_MS; });
    },
    hecho: (g) => !curaoEnCamino(g) && !jauriaEnCamino(g),
    // Si lo atropellaron igual, vuelve a salir con el próximo
    repetir: (g, T) => g.vida < T.vidaAntes - 10,
    dibujo: dibujoPeligro,
    guia: guiaSalida
  },
  {
    id: 'mover',
    texto: (g) => (g.coop ? ['Muévanse', 'P1 con WASD. P2 con flechas o control']
      : ['Muévete', enTactil('Arrastra el dedo sobre el círculo', 'Con WASD o con las flechas')]),
    cuando: () => true,
    avance: (g, T) => T.andado / CONFIG.TUTORIAL.MOVER_PX,
    hecho: (g, T) => T.andado >= CONFIG.TUTORIAL.MOVER_PX,
    dibujo: dibujoPerro,
    guia: guiaMover
  },
  {
    id: 'cartas', enCartas: true,
    texto: (g) => (g.coop ? ['Elige una carta', 'Un nivel elige P1 y el siguiente P2'] : ['Elige una carta', enTactil('Tócala: mejora a tu perro', 'Con un clic o con 1, 2 y 3')]),
    cuando: () => true,
    hecho: (g) => !g.eligiendo || g.animandoEleccionV2,
    dibujo: dibujoCartas
  },
  {
    id: 'comer',
    texto: () => ['Come para curarte', 'Pasa por encima de la comida'],
    cuando: (g) => g.vida < g.vidaMax * CONFIG.TUTORIAL.VIDA_COMER && !!masCercano(g, g.comidas, 650),
    alEmpezar: (g, T) => { T.vidaAntes = g.vida; },
    // Se cuenta como comida la que desaparece junto al perro
    hecho: (g, T) => !!T.meta && !T.meta.active && Phaser.Math.Distance.Between(g.perro.x, g.perro.y, T.meta.x, T.meta.y) < 90,
    dibujo: (g, caja) => dibujoCosa(g, caja, 'sopaipilla'),
    guia: (g, T, t) => { T.meta = T.meta && (T.meta.active || g.vida > T.vidaAntes) ? T.meta : masCercano(g, g.comidas, 900); guiaHacia(g, T, t, T.meta, 0x8dffb0); }
  },
  {
    id: 'morder',
    texto: (g) => ['Tu perro muerde solo', g.coop ? 'Acérquense a los enemigos' : 'Acércate a los enemigos'],
    cuando: (g) => !!masCercano(g, g.enemigos, CONFIG.TUTORIAL.ENEMIGO_PX),
    hecho: (g) => g.derrotados > 0,
    dibujo: dibujoMandibula,
    guia: (g, T, t) => { circuloMordida(g, T); marcarCosa(T.mundo, masCercano(g, g.enemigos, 420), 30, t, 0xff7d8c); }
  },
  {
    id: 'huesos',
    texto: () => ['Junta los huesos', 'Llenan la barra celeste y subes de nivel'],
    cuando: (g) => !!masCercano(g, g.huesos, 420),
    avance: (g, T) => T.huesos / CONFIG.TUTORIAL.HUESOS,
    hecho: (g, T) => T.huesos >= CONFIG.TUTORIAL.HUESOS || g.nivel > 1,
    dibujo: (g, caja) => dibujoCosa(g, caja, 'hueso'),
    guia: (g, T, t) => {
      guiaHacia(g, T, t, masCercano(g, g.huesos, 900), NOCHE_UI.ambar);
      marcoPantalla(T.pantalla, 2, 0, g.scale.width - 4, 13, t, NOCHE_UI.xp);
    }
  },
  {
    id: 'esquivar',
    texto: (g) => [g.poder === 'sprint' ? 'Esquiva con tu Sprint' : 'Esquiva', 'Por un instante no te pegan'],
    cuando: (g) => g.tiempoSobrevivido > CONFIG.TUTORIAL.ESQUIVE_DESDE_MS && !g.estaAtrapado() &&
      (g.poder === 'sprint' ? g.poderListo() : tieneEsquive(g) && g.esquiveCarga >= CONFIG.ESQUIVE.ESPERA_MS) &&
      !!masCercano(g, g.enemigos, CONFIG.TUTORIAL.ESQUIVE_PX),
    hecho: (g, T) => [g, g.jugador2].some((j) => j && (j.sprintHasta > T.desde || j.esquiveHasta > T.desde)),
    dibujo: (g, caja) => dibujoBoton(g, caja, g.poder === 'sprint' ? ['Espacio'] : teclasEsquive(g), 'ESQ'),
    guia: (g, T, t) => senalarBoton(g, T, t, 'esquive')
  },
  {
    // Solo el Chow chow tiene un segundo botón
    id: 'poder',
    texto: () => ['Ruge', 'Los enemigos cercanos huyen'],
    cuando: (g) => g.poder === 'melena' && g.poderListo() && !!masCercano(g, g.enemigos, CONFIG.RAZAS.chowchow.RUGIDO_RADIO),
    hecho: (g) => g.poderCarga < g.poderEsperaTotal,
    dibujo: (g, caja) => dibujoBoton(g, caja, ['Espacio'], 'RUGIR'),
    guia: (g, T, t) => senalarBoton(g, T, t, 'sprint')
  },
  {
    id: 'meta',
    texto: () => ['Aguanta hasta las ' + horaDeLaNoche(duracionNocheMs()), 'Y derrota a ' + NOMBRE_JEFE],
    cuando: (g) => g.tiempoSobrevivido > CONFIG.TUTORIAL.META_DESDE_MS,
    hecho: (g, T) => T.ms >= CONFIG.TUTORIAL.META_MS,
    dibujo: dibujoJefe,
    guia: (g, T, t) => marcoPantalla(T.pantalla, g.scale.width - g.margenHud - 176, 16 + g.margenHudExtra, 186, 64, t, NOCHE_UI.ambar)
  }
];

// ---------------- En la partida (GameScene) ----------------

// Al final de GameScene.create
function iniciarTutorial(g) {
  g.tutorial = null;
  const pendientes = consejosPendientes().filter((c) => c.id !== 'poder' || g.poder === 'melena');
  if (!pendientes.length) return;
  const d = leerConsejos();
  d.partidas++;
  guardarConsejos(d);
  g.tutorial = {
    pendientes,
    actual: null, panel: null,
    ms: 0,                                  // cuánto lleva el consejo actual
    espera: CONFIG.TUTORIAL.PRIMERO_MS,     // cuánto falta para poder mostrar otro
    veces: {}, vuelve: {},                  // cuántas veces salió cada uno y desde cuándo puede volver
    desde: 0, andado: 0, huesos: 0, xpAntes: g.xp, t: 0,
    lugares: [],
    mundo: g.add.graphics().setDepth(806),                       // sobre la oscuridad
    pantalla: g.add.graphics().setScrollFactor(0).setDepth(1450) // sobre el marcador
  };
  g.input.keyboard.on('keydown-N', () => omitirConsejos(g));
  g.events.once('shutdown', () => { g.tutorial = null; });
}

// Al inicio de GameScene.update (también corre mientras se eligen cartas)
function actualizarTutorial(g, delta) {
  const T = g.tutorial;
  if (!T) return;
  if (g.gameOver) { terminarTutorial(g); return; }
  T.mundo.clear();
  T.pantalla.clear();
  const seVe = !g.pausado && (!T.actual || !!T.actual.enCartas === !!g.eligiendo || !!T.saliendo);
  if (T.panel) T.panel.raiz.setVisible(seVe);
  T.teclas && T.teclas.forEach((k) => k.cont.setVisible(seVe));
  if (g.pausado) return;
  const ms = Math.min(delta, 120);
  T.t += ms;
  medirAvance(g, T);
  if (T.saliendo) return;

  const C = CONFIG.TUTORIAL;
  const c = T.actual;
  if (!c) {
    T.espera -= ms;
    const urgente = T.pendientes.find((x) => x.urgente && puedeSalir(g, T, x));
    const otro = urgente || ((T.espera <= 0 || g.eligiendo) && T.pendientes.find((x) => !x.urgente && puedeSalir(g, T, x)));
    if (otro) mostrarConsejo(g, T, otro);
    return;
  }
  if (!c.urgente) { // un peligro no espera su turno
    const urgente = T.pendientes.find((x) => x.urgente && puedeSalir(g, T, x));
    if (urgente) { quitarConsejo(g, T, false, true); mostrarConsejo(g, T, urgente); return; }
    // Se abrieron las cartas y su consejo está pendiente: el actual le deja el lugar y vuelve después
    if (g.eligiendo && !c.enCartas && T.pendientes.some((x) => x.enCartas)) { quitarConsejo(g, T, false, true); return; }
  }
  if (!seVe) return; // las cartas lo taparon: sigue después
  T.ms += ms;
  if (c.guia) c.guia(g, T, T.t);
  if (T.panel.animar) T.panel.animar(T.t);
  if (c.avance) T.panel.avance(c.avance(g, T));
  // Se queda un momento aunque se cumpla al tiro, para alcanzar a leerlo
  if (c.hecho(g, T)) {
    if (T.ms >= C.MINIMO_MS || c.enCartas || c.urgente) quitarConsejo(g, T, !(c.repetir && c.repetir(g, T)));
  } else if (T.ms > C.MAXIMO_MS && !c.enCartas && !c.urgente) quitarConsejo(g, T, T.veces[c.id] >= C.REPETIR_MAX);
}

function puedeSalir(g, T, c) {
  if (!!c.enCartas !== !!g.eligiendo) return false;
  if (g.amaneciendo || g.perro.caido || T.t < (T.vuelve[c.id] || 0)) return false;
  return c.cuando(g, T);
}

// Cuánto han caminado los perros y cuántos huesos se juntaron
function medirAvance(g, T) {
  const perros = g.coop ? g.perrosCoop : [g.perro];
  perros.forEach((p, i) => {
    const antes = T.lugares[i];
    if (antes && !g.eligiendo) T.andado += Math.min(12, Math.hypot(p.x - antes.x, p.y - antes.y)) / perros.length;
    T.lugares[i] = { x: p.x, y: p.y };
  });
  if (g.xp !== T.xpAntes) { T.huesos++; T.xpAntes = g.xp; }
}

// ¿Hay un consejo sobre el inventario? Los avisos cortos le dejan el lugar (acomodarTostadas, src/avisos_noche.js)
function hayConsejo(g) {
  const T = g.tutorial;
  return !!(T && T.panel && T.actual && !T.actual.enCartas);
}

function mostrarConsejo(g, T, c) {
  T.actual = c;
  T.ms = 0;
  T.meta = null;
  T.desde = g.tiempoSobrevivido;
  T.veces[c.id] = (T.veces[c.id] || 0) + 1;
  if (c.alEmpezar) c.alEmpezar(g, T);
  T.panel = panelConsejo(g, c);
  acomodarTostadas(g);
  sonidoCartaV2(g, 'hover');
}

// aprendido: no vuelve a salir. alTiro: sin despedida (lo reemplaza un peligro)
function quitarConsejo(g, T, aprendido, alTiro) {
  const c = T.actual;
  const panel = T.panel;
  if (aprendido) {
    T.pendientes = T.pendientes.filter((x) => x !== c);
    const d = leerConsejos();
    if (!d.hechos.includes(c.id)) d.hechos.push(c.id);
    guardarConsejos(d);
    if (!T.pendientes.length || T.pendientes.every((x) => x.id === 'poder')) marcarTutorialVisto();
  } else {
    T.vuelve[c.id] = T.t + (alTiro ? 0 : CONFIG.TUTORIAL.REPETIR_MS);
    if (alTiro) T.veces[c.id]--; // interrumpido: no cuenta como una de sus veces
  }
  quitarTeclas(T);
  const cerrar = () => {
    T.actual = T.panel = null;
    T.saliendo = false;
    T.espera = CONFIG.TUTORIAL.ENTRE_MS;
    panel.destruir();
    acomodarTostadas(g);
    if (!T.pendientes.length) terminarTutorial(g);
  };
  if (alTiro) { cerrar(); return; }
  T.saliendo = true;
  if (aprendido && c.id !== 'meta') { panel.cumplido(); sonido(g, 'hueso'); }
  g.tweens.add({ targets: panel.raiz, y: '+=26', alpha: 0, delay: aprendido ? 420 : 0, duration: 200, ease: 'Quad.easeIn', onComplete: cerrar });
}

function omitirConsejos(g) {
  if (!g.tutorial || g.pausado) return;
  marcarTutorialVisto();
  terminarTutorial(g);
  avisoBreve(g, g.scale.width / 2, g.scale.height - 100 - g.margenHudExtra, 'Consejos apagados. Todo está en Cómo jugar').setScrollFactor(0);
}

function terminarTutorial(g) {
  const T = g.tutorial;
  if (!T) return;
  g.tutorial = null;
  quitarTeclas(T);
  if (T.panel) { g.tweens.killTweensOf(T.panel.raiz); T.panel.destruir(); }
  T.mundo.destroy();
  T.pantalla.destroy();
  if (!g.gameOver) acomodarTostadas(g);
}

function quitarTeclas(T) {
  (T.teclas || []).forEach((k) => k.cont.destroy());
  T.teclas = null;
}

// ---------------- El cuadro del consejo ----------------

// Abajo al centro, encima de las casillas del inventario. En las cartas, sobre la franja "Tu equipo",
// que la primera vez está vacía.
function panelConsejo(g, c) {
  const alto = 62;
  const caja = 62; // espacio del dibujo
  const [titulo, linea] = c.texto(g);
  const raiz = g.add.container(g.scale.width / 2 + (c.enCartas ? CONFIG.TUTORIAL.CARTAS_CORRER : 0), 0).setScrollFactor(0).setDepth(c.enCartas ? 3500 : c.urgente ? 1560 : 1450); // el urgente, sobre la flecha del borde (1550)
  const fondo = g.add.graphics();
  const barra = g.add.graphics();
  const cajaDibujo = g.add.container(0, 0);
  const t1 = g.add.text(0, -15, titulo, { fontFamily: FUENTE, fontSize: '21px', color: NOCHE_UI.titulo }).setOrigin(0, 0.5);
  const t2 = g.add.text(0, 10, linea, { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.texto }).setOrigin(0, 0.5);
  raiz.add([fondo, cajaDibujo, t1, t2, barra]);
  const dibujo = c.dibujo(g, cajaDibujo) || {};
  const anchoDibujo = Math.max(caja, dibujo.ancho || 0);

  // Omitir: tecla N en PC, una X que se toca en celular
  let omitir = 0;
  let zona = null;
  const lado = enTactil(Math.max(44, pxReales(g, 34)), 0);
  if (modoTactil()) omitir = lado + 6;
  else {
    const tecla = teclaNoche(g, 0, -9, 'N', 20);
    const que = g.add.text(0, 13, 'Omitir', { fontFamily: FUENTE, fontSize: '13px', color: NOCHE_UI.suave }).setOrigin(0.5);
    omitir = que.width + 26;
    raiz.add([tecla.cont, que]);
    dibujo.omitir = [tecla.cont, que];
  }

  // En las cartas, tan ancho que tape entera la frase de "Tu equipo"
  const ancho = Math.max(c.enCartas ? CONFIG.TUTORIAL.CARTAS_ANCHO : 0, anchoDibujo + 14 + Math.max(t1.width, t2.width) + 18 + omitir);
  if (c.urgente) raiz.setX(ladoLibre(g, ancho));
  const x0 = -ancho / 2;
  const xOmitir = x0 + ancho - omitir;
  cajaDibujo.setX(x0 + anchoDibujo / 2);
  t1.setX(x0 + anchoDibujo + 14);
  t2.setX(x0 + anchoDibujo + 14);
  const pintar = (borde) => {
    fondo.clear();
    fondo.fillStyle(NOCHE_UI.tinta, 0.9).fillRect(x0 - 3, -alto / 2 - 3, ancho + 6, alto + 6);
    fondo.fillStyle(borde, 1).fillRect(x0, -alto / 2, ancho, alto);
    fondo.fillStyle(0x10142e, 1).fillRect(x0 + 2, -alto / 2 + 2, ancho - 4, alto - 4);
    fondo.fillStyle(0x1f2650, 1).fillRect(x0 + 2, -alto / 2 + 2, anchoDibujo, alto - 4);
    if (omitir) fondo.fillStyle(0x36407a, 1).fillRect(xOmitir, -alto / 2 + 10, 1, alto - 20);
  };
  pintar(c.urgente ? NOCHE_UI.rojo : NOCHE_UI.ambar);
  if (dibujo.omitir) dibujo.omitir.forEach((o) => o.setX(xOmitir + omitir / 2));
  if (modoTactil()) {
    const x = xOmitir + omitir / 2;
    const equis = g.add.graphics();
    equis.lineStyle(4, 0xa9b2dc, 1).lineBetween(x - 7, -7, x + 7, 7).lineBetween(x + 7, -7, x - 7, 7);
    raiz.add(equis);
  }

  const y = c.enCartas ? g.scale.height - CONFIG.TUTORIAL.CARTAS_ABAJO : g.scale.height - 10 - g.margenHudExtra - 44 - 14 - alto / 2;
  if (modoTactil()) {
    zona = g.add.zone(raiz.x + xOmitir + omitir / 2, y, omitir, alto).setScrollFactor(0).setDepth(raiz.depth + 1).setInteractive();
    zona.on('pointerdown', () => omitirConsejos(g));
  }
  raiz.setY(y + 26).setAlpha(0);
  g.tweens.add({ targets: raiz, y, alpha: 1, duration: 220, ease: 'Back.easeOut' });

  return {
    raiz,
    animar: dibujo.animar,
    avance(p) {
      barra.clear();
      barra.fillStyle(0x36407a, 1).fillRect(x0 + 2, alto / 2 - 6, ancho - 4, 4);
      barra.fillStyle(NOCHE_UI.verde, 1).fillRect(x0 + 2, alto / 2 - 6, Math.round((ancho - 4) * Phaser.Math.Clamp(p, 0, 1)), 4);
    },
    cumplido() {
      pintar(NOCHE_UI.verde);
      barra.clear();
      cajaDibujo.setVisible(false);
      const cx = x0 + anchoDibujo / 2;
      barra.lineStyle(9, NOCHE_UI.tinta, 1).beginPath().moveTo(cx - 15, 0).lineTo(cx - 4, 11).lineTo(cx + 16, -12).strokePath();
      barra.lineStyle(5, 0x8dffb0, 1).beginPath().moveTo(cx - 15, 0).lineTo(cx - 4, 11).lineTo(cx + 16, -12).strokePath();
    },
    destruir() { raiz.destroy(); if (zona) zona.destroy(); }
  };
}

// Centro del cuadro para no tapar la flecha roja que dice por dónde entra el peligro (flechaEvento, src/ataques.js)
function ladoLibre(g, ancho) {
  const W = g.scale.width;
  const aire = 60; // la mitad de la flecha y un poco más
  const flechas = g.curaos.concat(g.jaurias).map((ev) => pantallaDesdeMundo(g, ev.inicio.x, ev.inicio.y))
    .filter((s) => s.y > g.scale.height - 200).map((s) => s.x);
  const libre = (x) => flechas.every((fx) => Math.abs(fx - x) > ancho / 2 + aire);
  const borde = ancho / 2 + 16 + g.margenHudExtra;
  const f = flechas.length ? flechas[0] : W / 2;
  const lados = [W / 2, f - ancho / 2 - aire - 1, f + ancho / 2 + aire + 1].filter((x) => x >= borde && x <= W - borde);
  return lados.find(libre) || W / 2;
}

// ---------------- Dibujos que también usa Cómo jugar ----------------

// Una tecla con volumen. simbolo: 'W', 'Espacio' o una flecha ('izq', 'der', 'arriba', 'abajo').
// Devuelve { cont, ancho, apretar(si) }
function teclaNoche(escena, x, y, simbolo, alto) {
  const h = alto || 26;
  const cont = escena.add.container(x, y);
  const g = escena.add.graphics();
  const giro = { arriba: 0, der: 1, abajo: 2, izq: 3 }[simbolo];
  const letra = giro !== undefined ? escena.add.graphics()
    : escena.add.text(0, 0, simbolo, { fontFamily: FUENTE_TITULO, fontSize: (h < 34 ? 16 : 24) + 'px', color: '#1b1430' }).setOrigin(0.5); // Silkscreen se ve nítida de 8 en 8
  if (giro !== undefined) {
    const u = Math.max(1, Math.round(h / 13)); // flecha de cuadritos, como el resto del juego
    letra.fillStyle(0x1b1430, 1);
    [[0, -3, 1], [-1, -2, 3], [-2, -1, 5], [-3, 0, 7], [-1, 1, 3], [-1, 2, 3], [-1, 3, 3]].forEach(([fx, fy, n]) => letra.fillRect((fx - 0.5) * u, (fy - 0.5) * u, n * u, u));
    letra.setRotation(giro * Math.PI / 2);
  }
  const ancho = giro !== undefined ? h : Math.max(h, letra.width + Math.round(h * 0.6));
  cont.add([g, letra]);
  let estado = null;
  const apretar = (si) => {
    if (estado === !!si) return;
    estado = !!si;
    const baja = si ? 3 : 0;
    g.clear();
    g.fillStyle(NOCHE_UI.tinta, 1).fillRect(-ancho / 2 - 2, -h / 2 - 2 + baja, ancho + 4, h + 7 - baja);
    g.fillStyle(si ? NOCHE_UI.ambarOscuro : 0x8d7f9e, 1).fillRect(-ancho / 2, -h / 2 + baja, ancho, h + 3 - baja);
    g.fillStyle(si ? NOCHE_UI.ambar : 0xf6ead2, 1).fillRect(-ancho / 2, -h / 2 + baja, ancho, h);
    letra.setY(baja - (giro === undefined ? 1 : 0));
  };
  apretar(false);
  return { cont, ancho, apretar };
}

// W A S D o las flechas, en su lugar del teclado. Devuelve { cont, apretar({arriba, izq, abajo, der}) }
function crucetaTeclas(escena, x, y, flechas, lado) {
  const p = lado + 5;
  const cont = escena.add.container(x, y);
  const teclas = {};
  [['arriba', 'W', 0, -p / 2], ['izq', 'A', -p, p / 2], ['abajo', 'S', 0, p / 2], ['der', 'D', p, p / 2]].forEach(([dir, letra, dx, dy]) => {
    teclas[dir] = teclaNoche(escena, dx, dy, flechas ? dir : letra, lado);
    cont.add(teclas[dir].cont);
  });
  return { cont, apretar(cuales) { Object.keys(teclas).forEach((d) => teclas[d].apretar(!!cuales[d])); } };
}

// Dedo que señala (para celular). La punta queda en (0, 0)
const DIBUJO_DEDO = [
  '...##.......', '..#WW#......', '..#WW#......', '..#WW###....', '..#WW#WW##..', '.##WWWWWWW#.',
  '#W#WWWWWWWW#', '#WWWWWWWWWW#', '.#WWWWWWWWW#', '..#WWWWWWW#.', '..#sWWWWWs#.', '...#######..'
];
function dedoNoche(escena, x, y, escala) {
  if (!escena.textures.exists('dedo_noche')) {
    crearTexturaPixel(escena, 'dedo_noche', { colores: { '#': 0x1b1430, W: 0xf6ead2, s: 0xc9b98f }, cuadros: [DIBUJO_DEDO] });
  }
  return escena.add.image(x, y, 'dedo_noche', 0).setOrigin(0.33, 0.05).setScale(escala || 3);
}

// Marco de esquinas que late alrededor de algo del juego
function marcarCosa(g, cosa, radio, t, color) {
  if (!cosa) return;
  const r = radio + Math.sin(t / 130) * 3;
  const L = Math.max(6, r * 0.45);
  const trazo = (grosor, c) => {
    g.fillStyle(c, 1);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {
      const x = cosa.x + sx * r;
      const y = cosa.y + sy * r;
      g.fillRect(sx < 0 ? x - grosor / 2 : x - L + grosor / 2, y - grosor / 2, L, grosor);
      g.fillRect(x - grosor / 2, sy < 0 ? y - grosor / 2 : y - L + grosor / 2, grosor, L);
    });
  };
  trazo(7, NOCHE_UI.tinta);
  trazo(3, color);
}

// Punta de flecha gruesa en (x, y) hacia el ángulo a
function puntaFlecha(g, x, y, a, tam, color, alfa) {
  const p = (d, giro) => ({ x: x + Math.cos(a + giro) * d, y: y + Math.sin(a + giro) * d });
  const forma = (k) => [p(tam * k, 0), p(tam * k, 2.35), p(tam * 0.25 * (2 - k), Math.PI), p(tam * k, -2.35)];
  g.fillStyle(NOCHE_UI.tinta, alfa).fillPoints(forma(1.4), true);
  g.fillStyle(color, alfa).fillPoints(forma(1), true);
}

// ---------------- Dibujos del cuadro ----------------

function dibujoPerro(g, caja) {
  const p = dibujarPerro(g, 0, 0, g.razaId);
  p.setScale(56 / p.height).play(p.texture.key + '_correr');
  caja.add(p);
}

function dibujoCosa(g, caja, clave) {
  const o = g.add.image(0, 0, clave, 0);
  o.setScale(clave === 'hueso' ? 4 : Math.max(1, Math.round(44 / Math.max(o.width, o.height))));
  caja.add(o);
  return { animar: (t) => o.setY(Math.round(Math.sin(t / 180) * 3)) };
}

function dibujoMandibula(g, caja) {
  const clave = texturaMandibula(g, 'normal', { '#': '#2a0f1c', e: '#b3324f', E: '#ff7d8c', d: '#fff8e6', s: '#e3c9a4' });
  const arriba = g.add.image(0, 0, clave).setOrigin(0.5, 1).setScale(1.5);
  const abajo = g.add.image(0, 0, clave).setOrigin(0.5, 0).setScale(1.5).setFlipY(true);
  caja.add([arriba, abajo]);
  return { animar: (t) => {
    const k = (t % 900) / 900;
    const abierta = k < 0.55 ? 12 : k < 0.68 ? 12 * (1 - (k - 0.55) / 0.13) : k < 0.85 ? 0 : 12 * (k - 0.85) / 0.15;
    arriba.setY(10 - abierta);
    abajo.setY(-10 + abierta);
  } };
}

function dibujoCartas(g, caja) {
  const c = g.add.graphics();
  caja.add(c);
  return { animar: (t) => {
    const cual = Math.floor(t / 420) % 3;
    c.clear();
    [CARTAS_V2_TIPOS.ataque.c, CARTAS_V2_TIPOS.mejora.c, CARTAS_V2_TIPOS.fusion.c].forEach((color, i) => {
      const x = -26 + i * 18;
      const y = i === cual ? -18 : -13;
      c.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y - 2, 20, 32);
      c.fillStyle(colorV2(color), 1).fillRect(x, y, 16, 28);
      c.fillStyle(0x141935, 1).fillRect(x + 2, y + 2, 12, i === cual ? 14 : 24);
    });
  } };
}

function dibujoPeligro(g, caja) {
  const c = g.add.graphics();
  const t1 = g.add.text(1, 4, '!', { fontFamily: FUENTE_TITULO, fontSize: '26px', color: '#2a1208' }).setOrigin(0.5);
  c.fillStyle(NOCHE_UI.tinta, 1).fillTriangle(0, -29, -30, 25, 30, 25);
  c.fillStyle(0xffd25e, 1).fillTriangle(0, -21, -23, 21, 23, 21);
  caja.add([c, t1]);
  return { animar: (t) => caja.setScale(1 + Math.max(0, Math.sin(t / 90)) * 0.1) };
}

function dibujoJefe(g, caja) {
  const s = g.add.sprite(0, 0, SPRITE_JEFE, 0);
  s.setScale(58 / s.height);
  if (g.anims.exists(SPRITE_JEFE + '_idle')) s.play(SPRITE_JEFE + '_idle');
  caja.add(s);
}

// La tecla (o el botón redondo del celular) que se aprieta sola
function dibujoBoton(g, caja, nombres, corto) {
  if (modoTactil() && !g.coop) {
    const c = g.add.graphics();
    const t1 = g.add.text(0, 0, corto, { fontFamily: FUENTE, fontSize: '13px', color: '#ffffff' }).setOrigin(0.5);
    if (t1.width > 42) t1.setScale(42 / t1.width);
    caja.add([c, t1]);
    return { animar: (t) => {
      const abajo = t % 900 > 600;
      c.clear();
      c.fillStyle(abajo ? 0x4f8fb0 : NOCHE_UI.tinta, 1).fillCircle(0, 0, abajo ? 23 : 25);
      c.lineStyle(3, 0x8fe3ff, 1).strokeCircle(0, 0, abajo ? 23 : 25);
    } };
  }
  const teclas = nombres.map((n) => teclaNoche(g, 0, 0, n, nombres.length > 1 ? 19 : 24));
  teclas.forEach((k, i) => { k.cont.setY(nombres.length > 1 ? -14 + i * 27 : -1); caja.add(k.cont); });
  return { ancho: Math.max(...teclas.map((k) => k.ancho)) + 22, animar: (t) => teclas.forEach((k, i) => k.apretar((t + i * 450) % 900 > 600)) };
}

function teclasEsquive(g) {
  if (!g.coop) return [teclaEsquive(g, 1)];
  return ['P1 ' + teclaEsquive(g, 1), 'P2 ' + teclaEsquive(g.jugador2, 2)];
}

// ---------------- Señales sobre el juego ----------------

// Lo más cercano al perro dentro de un grupo, hasta esa distancia (o null)
function masCercano(g, grupo, max) {
  let mejor = null;
  let dMin = max;
  grupo.getChildren().forEach((o) => {
    if (!o.active || o.espantado) return;
    const d = Phaser.Math.Distance.Between(g.perro.x, g.perro.y, o.x, o.y);
    if (d < dMin) { dMin = d; mejor = o; }
  });
  return mejor;
}

// Marco sobre la cosa y, si está lejos, una flecha al lado del perro
function guiaHacia(g, T, t, cosa, color) {
  if (!cosa || !cosa.active) return;
  marcarCosa(T.mundo, cosa, 20, t, color);
  const p = g.perro;
  if (Phaser.Math.Distance.Between(p.x, p.y, cosa.x, cosa.y) < 130) return;
  const a = Phaser.Math.Angle.Between(p.x, p.y, cosa.x, cosa.y);
  const d = 66 + Math.sin(t / 130) * 5;
  puntaFlecha(T.mundo, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, a, 13, color, 1);
}

// Hasta dónde llega la mordida
function circuloMordida(g, T) {
  const r = g.alcanceMordida();
  T.mundo.lineStyle(2, 0xffe3a0, 0.55);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + T.t / 2600;
    T.mundo.beginPath().arc(g.perro.x, g.perro.y, r, a, a + 0.15).strokePath();
  }
}

// Marco que late alrededor de una parte del marcador
function marcoPantalla(g, x, y, ancho, alto, t, color) {
  const a = 0.7 + 0.3 * Math.sin(t / 160);
  g.lineStyle(4, color, a).strokeRect(x, y, ancho, alto);
}

// Teclas bajo cada perro (se hunden al usarlas) o el dedo sobre el joystick
function guiaMover(g, T, t) {
  if (modoTactil() && !g.coop) {
    if (g.joy && g.joy.activo) { quitarTeclas(T); return; }
    const r = pxReales(g, CONFIG.MOVIL.JOYSTICK_RADIO_REAL); // mismo lugar que la pista de src/tactil.js
    const borde = Math.max(r * 1.6, margenHUD() + r + 8);
    const y = g.scale.height - borde;
    const a = t / 520;
    const k = Math.min(1, (t % 3260) / 700) * r * 0.62; // sale del centro y da una vuelta
    const x1 = borde + Math.cos(a) * k;
    const y1 = y + Math.sin(a) * k;
    T.pantalla.fillStyle(0x000000, 0.3).fillCircle(borde, y, r);
    T.pantalla.lineStyle(3, NOCHE_UI.ambar, 0.9).strokeCircle(borde, y, r);
    T.pantalla.fillStyle(0xffffff, 0.75).fillCircle(x1, y1, r * 0.4);
    if (!T.teclas) T.teclas = [{ cont: dedoNoche(g, 0, 0, 4).setScrollFactor(0).setDepth(1460) }];
    T.teclas[0].cont.setPosition(x1, y1);
    return;
  }
  const w = g.wasd;
  const c = g.cursors;
  const deW = { arriba: w.W.isDown, izq: w.A.isDown, abajo: w.S.isDown, der: w.D.isDown };
  const deF = { arriba: c.up.isDown, izq: c.left.isDown, abajo: c.down.isDown, der: c.right.isDown };
  if (!T.teclas) {
    T.teclas = (g.coop ? [false, true] : [false]).map((flechas) => {
      const k = crucetaTeclas(g, 0, 0, flechas, g.coop ? 22 : 26);
      k.cont.setDepth(807).setAlpha(0);
      g.tweens.add({ targets: k.cont, alpha: 0.95, duration: 250 });
      return k;
    });
  }
  // Cuál tecla se ofrece: van pasando mientras nadie se mueve
  const quieto = !Object.values(deW).concat(Object.values(deF)).some((x) => x);
  const muestra = ['der', 'abajo', 'izq', 'arriba'][Math.floor(t / 420) % 4];
  T.teclas.forEach((k, i) => {
    const p = g.coop ? g.perrosCoop[i] : g.perro;
    k.cont.setPosition(p.x + (g.coop ? (i ? 28 : -28) : 0), p.y + 70);
    if (quieto) k.apretar({ [muestra]: true });
    else if (g.coop) k.apretar(i ? deF : deW);
    else k.apretar({ arriba: deW.arriba || deF.arriba, izq: deW.izq || deF.izq, abajo: deW.abajo || deF.abajo, der: deW.der || deF.der });
  });
}

// En celular, un aro que late sobre el botón que hay que tocar
function senalarBoton(g, T, t, cual) {
  const b = g.tactil && (g.tactil[cual] || g.tactil.sprint);
  if (!b) return;
  const r = b.r + 6 + Math.abs(Math.sin(t / 200)) * 9;
  T.pantalla.lineStyle(7, NOCHE_UI.tinta, 0.8).strokeCircle(b.x, b.y, r);
  T.pantalla.lineStyle(4, NOCHE_UI.ambar, 1).strokeCircle(b.x, b.y, r);
}

// Flechas verdes hacia el lado más corto para salir de la franja (el auto) o del carril (la jauría)
function guiaSalida(g, T, t) {
  const eventos = g.curaos.concat(g.jaurias);
  (g.coop ? g.perrosCoop : [g.perro]).forEach((p) => {
    let x = 0;
    let y = 0;
    eventos.forEach((ev) => {
      const mitad = g.curaos.includes(ev) ? AUTO_CURAO_ANCHO / 2 + (ev.zigzag ? CONFIG.CURAO.ZIGZAG_AMPLITUD : 0) : CONFIG.JAURIA.ANCHO_CARRIL / 2;
      const lado = (p.x - ev.inicio.x) * ev.perp.x + (p.y - ev.inicio.y) * ev.perp.y;
      if (Math.abs(lado) > mitad + g.base.RADIO + 14) return; // de este ya se libró
      const s = lado < 0 ? -1 : 1;
      x += ev.perp.x * s;
      y += ev.perp.y * s;
    });
    if (Math.hypot(x, y) < 0.2) return;
    const a = Math.atan2(y, x);
    for (let i = 0; i < 3; i++) {
      const d = 48 + i * 24;
      const alfa = 0.55 + 0.45 * Math.max(0, Math.sin(t / 110 - i * 0.9));
      puntaFlecha(T.mundo, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, a, 15, NOCHE_UI.verde, alfa);
    }
  });
}
