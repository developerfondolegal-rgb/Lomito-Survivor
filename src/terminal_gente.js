// ===============================================================
//  LA TERMINAL: MULTITUDES (v0.65)
//  (archivo nuevo, script clásico; el modelo es la jauría de src/ataques.js)
//
//  En el hall y el andén el peligro son los grupos grandes de gente apurada:
//   - BAJAR: cuando toca (frecuenciaEvento / programarEvento, como la jauría) y un
//     bus se estaciona (src/terminal_buses.js llama a avisarBusEstacionadoGente),
//     se baja una avalancha desde ese andén y corre por el pasillo vertical más
//     cercano (CORREDORES v1, v2 o v3) hasta h2 y de ahí a una salida al azar
//     (escaleras, acceso poniente o acceso oriente).
//   - SUBIR: si en ESPERA_BUS_MS no se estaciona ningún bus, sube gente desde las
//     escaleras hacia el andén (el mismo camino al revés).
//  Nunca hay más de MAX_A_LA_VEZ multitudes. No empieza si un curao o una jauría
//  vienen en camino (reintenta en REINTENTO_MS).
//
//  Aviso (AVISO_MS antes): la franja del camino en el suelo (ámbar, solo la parte
//  en pantalla), el texto "¡Se bajó un bus lleno!" / "¡Viene gente apurada!" y la
//  flecha del borde si empieza fuera de pantalla.
//
//  La multitud es un óvalo de ANCHO x LARGO_GRUPO que avanza por el camino a
//  VELOCIDAD. Si toca a un perro (cada perro una vez por multitud, claveGolpeCoop)
//  le hace DANO y lo empuja. A los enemigos NO les pasa nada: no hay choque con ellos.
//  Nunca anda por la zona de vehículos (todos los caminos quedan en y >= 1560).
//
//  Rendimiento: pool fijo de MAX_SPRITES personas (sprites de src/sprites_pasajeros.js)
//  creado al empezar; nada nuevo por cuadro. Solo se anima lo que está en pantalla
//  + MARGEN_ANIMAR. En celular (efectosLimitados) sale menos gente y sin vaivén.
//  Las funciones tmGente* de caminos no usan la escena (las prueba Node).
//  Los números están en src/config.js, TERMINAL_GENTE. Solo hace algo en la Terminal.
// ===============================================================

const TM_GENTE_DESTINOS = ['escaleras', 'poniente', 'oriente'];
const TM_GENTE_PASILLOS = ['v1', 'v2', 'v3'];

// ---------------- Caminos (sin escena) ----------------

// Puntos del tramo que va de h2 a cada salida (px de mundo; revisados con ANCHO 170)
function tmGenteSalida(destino) {
  const C = TM_PLANO.CORREDORES;
  const E = TM_PLANO.ENTRADAS;
  if (destino === 'escaleras') return [[E.escaleras.x, C.h2], [E.escaleras.x, E.escaleras.y]];
  if (destino === 'poniente') return [[E.poniente.x, C.h2]];
  return [[C.orienteX, C.h2], [C.orienteX, E.oriente.y], [E.oriente.x, E.oriente.y]];
}

// Pasillo vertical más cercano a una X (el del andén donde se estacionó el bus)
function tmGentePasilloCercano(x) {
  const C = TM_PLANO.CORREDORES;
  let mejor = TM_GENTE_PASILLOS[0];
  for (const p of TM_GENTE_PASILLOS) if (Math.abs(C[p] - x) < Math.abs(C[mejor] - x)) mejor = p;
  return mejor;
}

// Camino completo: lista de tramos { x0, y0, x1, y1, len, ux, uy, s0 } y su largo total
function tmGenteCamino(pasillo, destino, subir) {
  const C = TM_PLANO.CORREDORES;
  const vx = C[pasillo];
  const pts = [[vx, C.inicioY], [vx, C.h2]].concat(tmGenteSalida(destino));
  if (subir) pts.reverse();
  const tramos = [];
  let s = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 0.5) continue;
    tramos.push({ x0, y0, x1, y1, len, ux: (x1 - x0) / len, uy: (y1 - y0) / len, s0: s });
    s += len;
  }
  return { tramos, largo: s, pasillo, destino, subir: !!subir };
}

// Punto a distancia s del inicio del camino (antes del inicio / pasado el final sigue derecho).
// Escribe en "out" (x, y, ux, uy) para no crear objetos por cuadro.
function tmGentePunto(camino, s, out) {
  const tr = camino.tramos;
  let k = 0;
  while (k < tr.length - 1 && s > tr[k].s0 + tr[k].len) k++;
  const t = tr[k];
  const d = s - t.s0;
  out.x = t.x0 + t.ux * d;
  out.y = t.y0 + t.uy * d;
  out.ux = t.ux;
  out.uy = t.uy;
  return out;
}

// ¿La franja de un tramo (ANCHO / 2 hacia cada lado, con medio ancho de punta) toca un rectángulo
// { x, y, w, h } (esquina de arriba a la izquierda)? Los tramos son horizontales o verticales.
function tmGenteTramoToca(t, r, ancho) {
  const a = ancho / 2;
  const minX = Math.min(t.x0, t.x1) - a, maxX = Math.max(t.x0, t.x1) + a;
  const minY = Math.min(t.y0, t.y1) - a, maxY = Math.max(t.y0, t.y1) + a;
  return minX < r.x + r.w && maxX > r.x && minY < r.y + r.h && maxY > r.y;
}

// ---------------- En la partida ----------------

// Se llama una vez en create, después de iniciarBusesTerminal
function iniciarGenteTerminal(escena) {
  escena.genteTerminal = null;
  const G = CONFIG.TERMINAL_GENTE;
  if (!G || G.ACTIVO === false || typeof TM_PLANO === 'undefined') return;
  if (G.MAPAS && !G.MAPAS.includes(escena.mapaId)) return;
  if (!escena.plaza || !escena.plaza.andenesBus) return; // el mapa generado trae los datos de la Terminal
  const tipos = (typeof TM_VIDA_GENTE !== 'undefined' ? TM_VIDA_GENTE : []).filter((k) => escena.textures.exists(k));
  if (!tipos.length) return;

  const g = {
    pool: [], libres: [], multitudes: [], numero: 0,
    proxima: null, esperando: false, esperaHasta: 0, anden: null, reintentoHasta: 0,
    mundo: escena.add.graphics().setDepth(801),                         // franja del aviso (como capaJauriaMundo)
    pantalla: escena.add.graphics().setScrollFactor(0).setDepth(1549),  // flecha del borde (como capaJauriaPantalla)
    punto: { x: 0, y: 0, ux: 0, uy: 1 }
  };
  for (let i = 0; i < G.MAX_SPRITES; i++) {
    const clave = tipos[i % tipos.length];
    const s = escena.add.sprite(0, 0, clave, 0).setScale(escalaSpriteNuevo(escena, clave)).setDepth(G.PROFUNDIDAD).setVisible(false);
    s.clave = clave;
    s.fuera = true;
    const corre = clave !== 'nuevo_abuelo' && escena.anims.exists(clave + '_correr');
    s.animGente = clave + (corre ? '_correr' : '_caminar');
    s.rapidez = corre ? 1 : G.ANIM_RAPIDO;
    g.pool.push(s);
  }
  g.libres = Phaser.Utils.Array.Shuffle(g.pool.slice());
  escena.genteTerminal = g;
}

// ¿Hay alguna multitud avisando o corriendo?
function genteEnCamino(escena) {
  const g = escena.genteTerminal;
  return !!(g && g.multitudes.length > 0);
}

// src/terminal_buses.js: un bus terminó de estacionarse en el andén "anden" ({ n, x, y })
function avisarBusEstacionadoGente(escena, anden) {
  const g = escena.genteTerminal;
  if (g && g.esperando && !g.anden) g.anden = anden;
}

// Lo llama GameScene.update en cada cuadro (después de actualizarBusesTerminal)
function actualizarGenteTerminal(escena, delta) {
  const g = escena.genteTerminal;
  if (!g) return;
  const G = CONFIG.TERMINAL_GENTE;
  tmGenteAvanzar(escena, g, Math.min(delta, 100));
  if (escena.gameOver) return;
  if (escena.amaneciendo) { g.esperando = false; g.anden = null; return; }

  const ahora = escena.tiempoSobrevivido;
  if (frecuenciaEvento(escena, G, faseDeLaNoche(ahora)) <= 0) {
    g.proxima = null;
    g.esperando = false;
    return;
  }
  if (g.proxima === null) g.proxima = programarEvento(escena, G);
  if (g.proxima === null || ahora < g.proxima) return;

  if (!g.esperando) { // toca: espera que se estacione un bus
    g.esperando = true;
    g.esperaHasta = ahora + G.ESPERA_BUS_MS;
    g.anden = null;
    g.reintentoHasta = 0;
    return;
  }
  if (!g.anden && ahora < g.esperaHasta) return;
  if (ahora < g.reintentoHasta) return;
  // no viene encima de un curao o una jauría, ni más de MAX_A_LA_VEZ
  if (curaoEnCamino(escena) || jauriaEnCamino(escena) || g.multitudes.length >= G.MAX_A_LA_VEZ) {
    g.reintentoHasta = ahora + G.REINTENTO_MS;
    return;
  }
  let camino;
  if (g.anden) camino = tmGenteCamino(tmGentePasilloCercano(g.anden.x), Phaser.Utils.Array.GetRandom(TM_GENTE_DESTINOS), false);
  else camino = tmGenteCamino(Phaser.Utils.Array.GetRandom(TM_GENTE_PASILLOS), 'escaleras', true);
  tmGenteLanzar(escena, g, camino);
  g.esperando = false;
  g.anden = null;
  g.proxima = programarEvento(escena, G);
}

// Tecla H: una multitud al tiro por el pasillo más cercano al perro, con su aviso
function pruebaGenteTerminal(escena) {
  const g = escena.genteTerminal;
  if (!g) return false;
  const p = escena.perro;
  const pasillo = tmGentePasilloCercano(p.x);
  // de los caminos de ese pasillo (3 bajando y 1 subiendo), el que pasa más cerca del perro
  const opciones = TM_GENTE_DESTINOS.map((d) => tmGenteCamino(pasillo, d, false));
  opciones.push(tmGenteCamino(pasillo, 'escaleras', true));
  let mejor = null, dMejor = Infinity;
  for (const c of Phaser.Utils.Array.Shuffle(opciones)) {
    for (const t of c.tramos) {
      const d = Phaser.Math.Clamp((p.x - t.x0) * t.ux + (p.y - t.y0) * t.uy, 0, t.len);
      const dist = Math.hypot(p.x - (t.x0 + t.ux * d), p.y - (t.y0 + t.uy * d));
      if (dist < dMejor) { dMejor = dist; mejor = c; }
    }
  }
  if (!tmGenteLanzar(escena, g, mejor)) escena.textoFlotante('Ya hay mucha gente corriendo', '#b3e5fc');
  return true;
}

// Arma una multitud (aviso primero). Devuelve false si no quedan personas libres.
function tmGenteLanzar(escena, g, camino) {
  const G = CONFIG.TERMINAL_GENTE;
  const ahora = escena.tiempoSobrevivido;
  let n = Math.max(1, Math.round(valorPorFase(G.PERSONAS_POR_FASE, faseDeLaNoche(ahora), 8)));
  if (efectosLimitados(escena)) n = Math.max(1, Math.round(n * G.PERSONAS_LIMITADO));
  n = Math.min(n, g.libres.length);
  if (n <= 0) return false;
  g.numero++;
  const personas = [];
  const a = G.LARGO_GRUPO / 2;
  const l = Math.max(0, G.ANCHO / 2 - 16);
  for (let i = 0; i < n; i++) {
    // repartidas dentro del óvalo (raíz: parejas, no amontonadas al centro)
    const r = Math.sqrt(Math.random());
    const ang = Math.random() * Math.PI * 2;
    personas.push({
      s: g.libres.pop(),
      atras: r * Math.cos(ang) * a,
      lateral: r * Math.sin(ang) * l,
      fase: Math.random() * Math.PI * 2
    });
  }
  g.multitudes.push({
    id: g.numero, camino, personas,
    estado: 'aviso', hasta: ahora + G.AVISO_MS,
    recorrido: -a,                  // el centro parte medio óvalo antes del inicio: la punta sale del bus
    golpeo: false, golpeo2: false,  // cooperativo: una vez a cada perro (claveGolpeCoop)
    t: 0
  });
  mostrarTextoEvento(escena, 'textoGente', camino.subir ? '¡Viene gente apurada!' : '¡Se bajó un bus lleno!', G.TEXTO_Y, '#ffca28');
  return true;
}

// Mueve y dibuja todas las multitudes
function tmGenteAvanzar(escena, g, ms) {
  const G = CONFIG.TERMINAL_GENTE;
  g.mundo.clear();
  g.pantalla.clear();
  if (!g.multitudes.length) return;
  const ahora = escena.tiempoSobrevivido;
  const prende = Math.floor(ahora / 170) % 2 === 0; // como el aviso de la jauría
  const vista = escena.cameras.main.worldView;
  const M = G.MARGEN_ANIMAR;
  const limitado = efectosLimitados(escena);
  const q = g.punto;

  for (let i = g.multitudes.length - 1; i >= 0; i--) {
    const m = g.multitudes[i];
    const c = m.camino;
    if (m.estado === 'aviso') {
      tmGenteFranja(g.mundo, c, vista, G.ANCHO, G.COLOR_AVISO, prende ? 0.28 : 0.14);
      const t0 = c.tramos[0];
      if (!(t0.x0 > vista.x && t0.x0 < vista.right && t0.y0 > vista.y && t0.y0 < vista.bottom)) {
        flechaEvento(g.pantalla, escena, { x: t0.x0, y: t0.y0 }, { x: t0.ux, y: t0.uy }, prende ? 0xffe082 : G.COLOR_AVISO);
      }
      if (ahora < m.hasta) continue;
      m.estado = 'correr';
    }
    tmGenteFranja(g.mundo, c, vista, G.ANCHO, G.COLOR_AVISO, 0.08); // mientras corren, el camino sigue marcado (suave)

    m.t += ms;
    m.recorrido += G.VELOCIDAD * ms / 1000;

    // Personas (solo se animan las que están en pantalla + margen)
    for (const p of m.personas) {
      const sp = p.s;
      const s = m.recorrido + p.atras;
      const alfa = Math.min(1, s / G.DESVANECER_PX, (c.largo - s) / G.DESVANECER_PX);
      tmGentePunto(c, s, q);
      const vaiven = limitado ? 0 : Math.sin(m.t / G.VAIVEN_MS * Math.PI * 2 + p.fase) * G.VAIVEN_PX;
      const lat = p.lateral + vaiven;
      const x = q.x - q.uy * lat;
      const y = q.y + q.ux * lat;
      const ver = alfa > 0 && x > vista.x - M && x < vista.right + M && y > vista.y - M && y < vista.bottom + M;
      if (!ver) {
        if (!sp.fuera) { sp.fuera = true; sp.setVisible(false); sp.anims.pause(); }
        continue;
      }
      if (sp.fuera) {
        sp.fuera = false;
        sp.setVisible(true);
        if (!sp.anims.isPlaying || !sp.anims.currentAnim || sp.anims.currentAnim.key !== sp.animGente) {
          sp.anims.play({ key: sp.animGente, startFrame: Math.floor(Math.random() * 2) }, true);
          sp.anims.timeScale = sp.rapidez;
        } else {
          sp.anims.resume();
        }
      }
      sp.setPosition(x, y).setAlpha(alfa);
      if (q.ux < -0.1) sp.setFlipX(true); else if (q.ux > 0.1) sp.setFlipX(false);
    }

    // Golpe: el óvalo, una vez por multitud a cada perro. Los enemigos no (no hay choque con ellos).
    const revisarPerro = () => tmGenteGolpe(escena, m);
    revisarPerro();
    if (escena.gameOver) return;
    if (escena.coop) {
      conJugador2(escena, revisarPerro);
      if (escena.gameOver) return;
    }

    // Llegó al destino: la última persona ya se desvaneció
    if (m.recorrido - G.LARGO_GRUPO / 2 >= c.largo) tmGenteQuitar(g, i);
  }
  if (!g.multitudes.some((m) => m.estado === 'aviso')) quitarTextoEvento(escena, 'textoGente');
}

// ¿El perro actual (escena.perro; en cooperativo conJugador2 cambia a J2) está dentro del óvalo?
function tmGenteGolpe(escena, m) {
  const G = CONFIG.TERMINAL_GENTE;
  const clave = claveGolpeCoop(escena, 'golpeo');
  const p = escena.perro;
  if (m[clave] || p.caido) return;
  const c = m.camino;
  const q = escena.genteTerminal.punto;
  tmGentePunto(c, m.recorrido, q);
  const dx = p.x - q.x, dy = p.y - q.y;
  const da = dx * q.ux + dy * q.uy;    // a lo largo
  const dl = -dx * q.uy + dy * q.ux;   // hacia el lado
  const r = Math.max(4, escena.base.RADIO);
  const sDog = m.recorrido + da;
  if (sDog < 0 || sDog > c.largo) return; // la parte del óvalo que todavía no sale (o ya llegó) no pega
  const ea = da / (G.LARGO_GRUPO / 2 + r), el = dl / (G.ANCHO / 2 + r);
  if (ea * ea + el * el > 1) return;
  if (!escena.enSprint() && escena.tiempoSobrevivido < escena.invulnerableHasta) return; // sigue pudiendo pegarle después
  m[clave] = true;
  // como golpearPerroJauria: lo arrastran hacia adelante y lo tiran hacia el lado donde estaba
  const lado = dl >= 0 ? 1 : -1;
  const ex = q.ux * 0.5 - q.uy * lado;
  const ey = q.uy * 0.5 + q.ux * lado;
  const largo = Math.hypot(ex, ey) || 1;
  golpearPerroEvento(escena, {
    dano: G.DANO * multiplicadorGlobal(),
    invulnerableMs: G.INVULNERABLE_MS,
    empuje: { x: (ex / largo) * G.EMPUJE, y: (ey / largo) * G.EMPUJE, ms: G.EMPUJE_MS },
    texto: '¡Te pasó por encima la gente!'
  });
}

// Franja del camino en el suelo: un rectángulo por tramo, recortado a la pantalla (+ medio ancho).
// Las esquinas son del tramo anterior (no se pintan dos veces).
function tmGenteFranja(gr, camino, vista, ancho, color, alfa) {
  const a = ancho / 2;
  const tr = camino.tramos;
  gr.fillStyle(color, alfa);
  for (let i = 0; i < tr.length; i++) {
    const t = tr[i];
    const ini = i > 0 ? a : 0;                 // empieza después de la esquina
    const fin = i < tr.length - 1 ? a : 0;     // y se come la esquina siguiente
    if (t.len + fin - ini <= 0) continue;
    const x0 = t.x0 + t.ux * ini, y0 = t.y0 + t.uy * ini;
    const x1 = t.x1 + t.ux * fin, y1 = t.y1 + t.uy * fin;
    // tramos horizontales o verticales: el ancho va hacia el lado
    const ox = Math.abs(t.uy) * a, oy = Math.abs(t.ux) * a;
    const rx0 = Math.max(Math.min(x0, x1) - ox, vista.x - a), rx1 = Math.min(Math.max(x0, x1) + ox, vista.right + a);
    const ry0 = Math.max(Math.min(y0, y1) - oy, vista.y - a), ry1 = Math.min(Math.max(y0, y1) + oy, vista.bottom + a);
    if (rx1 <= rx0 || ry1 <= ry0) continue;     // este tramo no está en pantalla
    gr.fillRect(rx0, ry0, rx1 - rx0, ry1 - ry0);
  }
}

// La multitud terminó: sus personas vuelven al pool
function tmGenteQuitar(g, i) {
  const m = g.multitudes[i];
  for (const p of m.personas) {
    p.s.setVisible(false).setAlpha(1);
    p.s.anims.pause();
    p.s.fuera = true;
    g.libres.push(p.s);
  }
  g.multitudes.splice(i, 1);
}

// Fin de la partida: esconde todo (si la escena se reinicia, Phaser destruye las imágenes solo)
function limpiarGenteTerminal(escena) {
  const g = escena.genteTerminal;
  if (!g) return;
  for (let i = g.multitudes.length - 1; i >= 0; i--) tmGenteQuitar(g, i);
  g.esperando = false;
  g.anden = null;
  g.mundo.clear();
  g.pantalla.clear();
  quitarTextoEvento(escena, 'textoGente');
}
