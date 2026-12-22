// ===============================================================
//  MINI JEFES (v0.59): motor genérico de los mini jefes que llegan como
//  evento de la noche, igual que El Tripa Seca (src/tripaseca.js): avisan
//  con un texto grande, aparecen fuera de la pantalla y tienen su barra
//  de vida arriba al centro.
//  Cada mini jefe es una clave de CONFIG.MINIJEFES (el evento: cuándo,
//  en qué mapas, aviso) con el mismo id en CONFIG.ENEMIGOS (la pelea,
//  con MINIJEFE: true). Hoy: careSapo (Feria, src/caresapo.js), jefeBorracho
//  (Terminal, v0.60, src/jefeborracho.js) y gatoCapo (los 3 mapas, v0.61,
//  src/gatocapo.js).
//  El Tripa Seca NO usa este motor (sigue en src/tripaseca.js), pero los
//  dos conviven: nunca llegan dos mini jefes a la vez, ni encima del
//  Jefe, del curao al volante o de la jauría. (v0.61: el Tripa también
//  espera a los del motor, con miniJefeMotorActivo, y la tecla T los trae
//  en fila: colaPruebaMiniJefes.)
//
//  También tiene ayudas que comparten los mini jefes:
//   - ponerCuadroAnim: deja quieto un cuadro de una animación (aviso / golpe).
//   - crearNubeGas + moverNubesGas: nube verde que daña a cada rato.
//   - asustarPerro: el perro no puede morder ni ladrar un momento
//     (GameScene.puedeAtacar; el anillo amarillo lo dibuja dibujarAsustados).
//  Tecla de prueba: T (trae los mini jefes del mapa, con su aviso).
// ===============================================================

const MINIJEFES_Y_AVISO = 250; // Y del texto de aviso (el curao usa 178, el Tripa 214 y la jauría 218)

// Ids de los mini jefes del motor (las claves de CONFIG.MINIJEFES que son un objeto)
function idsMiniJefes() {
  const M = CONFIG.MINIJEFES || {};
  return Object.keys(M).filter((id) => M[id] && typeof M[id] === 'object' && !Array.isArray(M[id]) && CONFIG.ENEMIGOS[id]);
}

// Inicio de la partida (lo llama GameScene.create)
function iniciarMiniJefes(escena) {
  escena.miniJefes = {};
  idsMiniJefes().forEach((id) => {
    const C = CONFIG.MINIJEFES[id];
    escena.miniJefes[id] = {
      llegadas: 0,        // cuántas veces llegó esta noche (sin contar la tecla T)
      avisoHasta: null,   // aviso en pantalla: aparece a este tiempo
      proxima: ((C.DESDE_SEGUNDOS || 0) + Math.random() * (C.VARIACION_SEGUNDOS || 0)) * 1000,
      barra: null,        // la barra y su nombre se crean cuando llega
      textoBarra: null
    };
  });
  escena.nubesGas = [];
  escena.colaPruebaMiniJefes = []; // v0.61: tecla T, mini jefes que esperan su turno (ids; 'tripaseca' = El Tripa Seca)
}

function claveTextoMiniJefe(id) {
  return 'textoMiniJefe_' + id;
}

// Ese mini jefe vivo (o null)
function miniJefeVivo(escena, id) {
  return escena.enemigos.getChildren().find((e) => e.active && e.tipo === id && !e.espantado) || null;
}

// ¿Hay algún mini jefe (del motor o El Tripa Seca) vivo o avisando?
function hayMiniJefe(escena) {
  if (typeof tripaSecaViva === 'function' && tripaSecaViva(escena)) return true;
  if (escena.tripaAvisoHasta !== undefined && escena.tripaAvisoHasta !== null) return true;
  const estados = escena.miniJefes || {};
  return Object.keys(estados).some((id) => estados[id].avisoHasta !== null || !!miniJefeVivo(escena, id));
}

// v0.61: ¿hay algún mini jefe DEL MOTOR vivo (cualquier enemigo con cfg.MINIJEFE) o avisando?
// Lo usa src/tripaseca.js para que El Tripa Seca no llegue encima de ellos.
function miniJefeMotorActivo(escena) {
  const estados = escena.miniJefes || {};
  if (Object.keys(estados).some((id) => estados[id].avisoHasta !== null)) return true;
  return escena.enemigos.getChildren().some((e) => e.active && !e.espantado && e.cfg && e.cfg.MINIJEFE);
}

function miniJefeDelMapa(escena, id) {
  const mapas = CONFIG.MINIJEFES[id].MAPAS;
  const mapasEnemigo = CONFIG.ENEMIGOS[id].MAPAS;
  return (!mapas || mapas.includes(escena.mapaId)) && (!mapasEnemigo || mapasEnemigo.includes(escena.mapaId));
}

// ¿Puede llegar ahora? (no encima de otro evento, del Jefe ni de otro mini jefe)
function miniJefePuedeLlegar(escena) {
  if (escena.amaneciendo || escena.jefeVivo()) return false;
  if (curaoEnCamino(escena) || jauriaEnCamino(escena)) return false;
  return !hayMiniJefe(escena);
}

// Lo llama GameScene.update en cada cuadro
function actualizarMiniJefes(escena, delta) {
  const M = CONFIG.MINIJEFES;
  if (!M || !escena.miniJefes) return;
  const ahora = escena.tiempoSobrevivido;

  idsMiniJefes().forEach((id) => {
    const C = M[id];
    const est = escena.miniJefes[id];
    if (!est) return;

    // Terminó el aviso: aparece
    if (est.avisoHasta !== null && ahora >= est.avisoHasta) {
      est.avisoHasta = null;
      quitarTextoEvento(escena, claveTextoMiniJefe(id));
      if (!escena.amaneciendo && !escena.gameOver) aparecerMiniJefe(escena, id);
    }

    // ¿Le toca llegar?
    if (M.ACTIVO === false || est.avisoHasta !== null || !miniJefeDelMapa(escena, id)) return;
    const veces = C.VECES_POR_NOCHE === undefined ? 1 : C.VECES_POR_NOCHE;
    if (est.llegadas >= veces || ahora < est.proxima) return;
    if (C.HASTA_SEGUNDOS !== undefined && ahora > C.HASTA_SEGUNDOS * 1000) return; // ya no viene esta noche
    if (!miniJefePuedeLlegar(escena)) {
      est.proxima = ahora + (M.REINTENTO_MS || 2500);
      return;
    }
    est.llegadas++;
    avisarMiniJefe(escena, id);
  });

  procesarColaPruebaMiniJefes(escena); // v0.61
  dibujarBarrasMiniJefes(escena);
}

function avisarMiniJefe(escena, id) {
  const C = CONFIG.MINIJEFES[id];
  escena.miniJefes[id].avisoHasta = escena.tiempoSobrevivido + (C.AVISO_MS || 0);
  mostrarTextoEvento(escena, claveTextoMiniJefe(id), C.TEXTO_AVISO || (C.NOMBRE || id) + '...', MINIJEFES_Y_AVISO, C.COLOR || '#ffffff');
}

// Modo de prueba (tecla T): trae, con su aviso, los mini jefes del mapa actual que no estén
// ya vivos ni avisando (no cuentan para la vez de la noche)
// (v0.61: en fila, nunca dos a la vez: llega el primero y los demás esperan a que no quede ninguno)
function pruebaMiniJefes(escena) {
  if (!CONFIG.MINIJEFES || CONFIG.MINIJEFES.ACTIVO === false || !escena.miniJefes || escena.amaneciendo) return;
  idsMiniJefes().forEach((id) => {
    const est = escena.miniJefes[id];
    if (!est || est.avisoHasta !== null || miniJefeVivo(escena, id) || !miniJefeDelMapa(escena, id)) return;
    encolarPruebaMiniJefe(escena, id, true);
  });
  procesarColaPruebaMiniJefes(escena);
}

// v0.61: pone un mini jefe de prueba en la fila. Devuelve true si quedó esperando (hay otro mini jefe
// vivo, avisando o antes en la fila). siempre = true lo pone en la fila aunque no haya nadie.
// id 'tripaseca' es El Tripa Seca (lo llama pruebaTripaSeca, src/tripaseca.js).
function encolarPruebaMiniJefe(escena, id, siempre) {
  if (!escena.colaPruebaMiniJefes) escena.colaPruebaMiniJefes = [];
  const cola = escena.colaPruebaMiniJefes;
  if (cola.includes(id)) return true;
  const ocupado = cola.length > 0 || (id === 'tripaseca' ? miniJefeMotorActivo(escena) : hayMiniJefe(escena));
  if (!siempre && !ocupado) return false;
  cola.push(id);
  return true;
}

// v0.61: si no queda ningún mini jefe vivo ni avisando, avisa el siguiente de la fila
function procesarColaPruebaMiniJefes(escena) {
  const cola = escena.colaPruebaMiniJefes;
  if (!cola || cola.length === 0) return;
  if (escena.amaneciendo || escena.gameOver) { cola.length = 0; return; }
  if (hayMiniJefe(escena)) return;
  const id = cola.shift();
  if (id === 'tripaseca') {
    if (typeof avisarTripaSeca === 'function' && CONFIG.TRIPA_SECA && CONFIG.TRIPA_SECA.ACTIVO !== false) avisarTripaSeca(escena);
  } else if (escena.miniJefes[id]) {
    avisarMiniJefe(escena, id);
  }
}

// Aparece fuera de la pantalla, como un enemigo más (crearEnemigo le pone vida y daño
// con la fase, el mapa, la dificultad y el cooperativo). Igual que aparecerTripaSeca.
function aparecerMiniJefe(escena, id) {
  const cfg = CONFIG.ENEMIGOS[id];
  if (!cfg) return null;
  const pos = escena.posicionFueraDePantalla();
  const en = escena.crearEnemigo(id, pos.x, pos.y, true);
  if (!en) return null;
  en.vidaMax = en.vida;
  en.furia = false;
  en.escalaBase = en.scaleX;
  en.ataqueMiniJefe = null;
  en.danoContacto = undefined;
  en.estado = 'acercarse';
  en.proximoAtaque = escena.tiempoSobrevivido + 1000;
  en.setDepth(6.5);
  if (cfg.MASA) en.body.mass = cfg.MASA;
  escena.cameras.main.shake(250, 0.006);
  return en;
}

// Barras de vida arriba al centro: la misma base que la del Tripa Seca (debajo de la del Jefe
// si está), una más abajo si el Tripa está vivo, y otra por cada mini jefe vivo del motor.
function dibujarBarrasMiniJefes(escena) {
  const estados = escena.miniJefes || {};
  const M = CONFIG.MINIJEFES || {};
  const e = escena.margenHudExtra || 0;
  let y = (escena.jefeVivo() ? 140 : 64) + e;
  const sep = M.BARRA_SEPARACION || 40;
  if (typeof tripaSecaViva === 'function' && tripaSecaViva(escena)) y += sep;
  Object.keys(estados).forEach((id) => {
    const est = estados[id];
    const en = escena.gameOver ? null : miniJefeVivo(escena, id);
    if (!en || !en.vidaMax) {
      if (est.barra) est.barra.clear();
      if (est.textoBarra) est.textoBarra.setVisible(false);
      return;
    }
    const C = M[id] || {};
    if (!est.barra) {
      est.barra = escena.add.graphics().setScrollFactor(0).setDepth(1000);
      est.textoBarra = escena.add.text(escena.scale.width / 2, 0, '', {
        fontFamily: FUENTE, fontSize: '16px', color: C.COLOR || '#ffcc80', fontStyle: 'bold', stroke: '#000000', strokeThickness: 4
      }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(1001);
    }
    est.textoBarra.setPosition(escena.scale.width / 2, y - 22);
    est.barra.clear();
    pintarBarraVida(est.barra, est.textoBarra, en, {
      ancho: 340, alto: 12, x: escena.scale.width / 2, y,
      furiaEn: en.cfg.FURIA_EN || 0.5, texto: (C.NOMBRE || id) + (en.furia ? '  ¡FURIOSO!' : '')
    });
    y += sep;
  });
}

// Cuántas barras de mini jefe hay en pantalla (El Tripa Seca + los del motor vivos; lo usa src/desafios.js)
function cantidadBarrasMiniJefes(escena) {
  let n = typeof tripaSecaViva === 'function' && tripaSecaViva(escena) ? 1 : 0;
  Object.keys(escena.miniJefes || {}).forEach((id) => { if (miniJefeVivo(escena, id)) n++; });
  return n;
}

// Fin de partida: esconde las barras, quita los avisos y borra las nubes
function limpiarMiniJefes(escena) {
  const estados = escena.miniJefes || {};
  Object.keys(estados).forEach((id) => {
    const est = estados[id];
    est.avisoHasta = null;
    quitarTextoEvento(escena, claveTextoMiniJefe(id));
    if (est.barra) est.barra.clear();
    if (est.textoBarra) est.textoBarra.setVisible(false);
  });
  (escena.nubesGas || []).forEach((n) => n.g.destroy());
  escena.nubesGas = [];
  escena.colaPruebaMiniJefes = [];
}

// ---------------- Ayudas compartidas ----------------

// Detiene la animación y deja quieto el cuadro n de 'nuevo_xxx_<nombreAnim>'
// (igual que cuadroAtaqueBorracho en src/borracho.js)
function ponerCuadroAnim(escena, enemigo, nombreAnim, n) {
  const anim = escena.anims.get(enemigo.texture.key + '_' + nombreAnim);
  if (!anim || !anim.frames[n]) return;
  enemigo.anims.stop();
  enemigo.setFrame(anim.frames[n].frame.name);
}

// Nube de gas verde en (x, y): dura cfg.NUBE_MS y cada cfg.NUBE_TICK_MS daña con cfg.NUBE_DANO
// a los perros dentro de cfg.NUBE_RADIO. El golpe se copia (como golpeadorBorracho) para que
// siga pegando aunque el mini jefe ya haya muerto.
function crearNubeGas(escena, x, y, cfg, enemigo) {
  if (!escena.nubesGas) escena.nubesGas = [];
  x = Phaser.Math.Clamp(x, 10, CONFIG.MAPA_ANCHO - 10);
  y = Phaser.Math.Clamp(y, 10, CONFIG.MAPA_ALTO - 10);
  const g = escena.add.graphics().setDepth(4.6);
  escena.nubesGas.push({
    g, x, y, cfg, t: 0, proximoTick: 0,
    golpe: { cfg: enemigo.cfg, tipo: enemigo.tipo, multDano: enemigo.multDano, estado: 'nube', x: enemigo.x, y: enemigo.y }
  });
}

// Una vez por cuadro (GameScene.update): dibuja las nubes y daña a ratos
function moverNubesGas(escena, delta) {
  if (!escena.nubesGas || escena.nubesGas.length === 0) return;
  escena.nubesGas = escena.nubesGas.filter((n) => {
    n.t += delta;
    const c = n.cfg;
    if (n.t >= c.NUBE_MS || escena.gameOver) {
      escena.tweens.add({ targets: n.g, alpha: 0, duration: 250, onComplete: () => n.g.destroy() });
      return false;
    }
    // dibujo: círculo verde translúcido que palpita un poco, con bolitas adentro
    const p = n.t / c.NUBE_MS;
    const r = c.NUBE_RADIO * (0.85 + 0.15 * Math.min(1, n.t / 250));
    const a = 0.32 * (p > 0.8 ? (1 - p) / 0.2 : 1);
    n.g.clear();
    n.g.fillStyle(0x9ccc65, a);
    n.g.fillCircle(n.x, n.y, r);
    n.g.lineStyle(2, 0x7cb342, a + 0.2);
    n.g.strokeCircle(n.x, n.y, r);
    n.g.fillStyle(0xc5e1a5, a + 0.1);
    for (let i = 0; i < 5; i++) {
      const ang = i * 1.3 + n.t / 700;
      n.g.fillCircle(n.x + Math.cos(ang) * r * 0.5, n.y + Math.sin(ang) * r * 0.4, r * 0.22);
    }
    escena.avisos.lineStyle(3, 0xb6f05a, a + 0.35); // v0.76: el borde se ve aunque haya enemigos encima
    escena.avisos.strokeCircle(n.x, n.y, r);
    // daño a ratos
    if (n.t >= n.proximoTick) {
      n.proximoTick = n.t + c.NUBE_TICK_MS;
      if (!escena.amaneciendo) {
        escena.perrosEnJuego().forEach((perro) => {
          if (perro.caido) return;
          if (escena.conPerro(perro, () => escapando(escena))) return; // en el sprint o esquivando no lo alcanza
          const rp = perro.body ? perro.body.halfWidth : 16;
          if (Phaser.Math.Distance.Between(n.x, n.y, perro.x, perro.y) <= c.NUBE_RADIO + rp * 0.5) {
            escena.golpearPerro(perro, n.golpe, c.NUBE_DANO);
          }
        });
      }
    }
    return true;
  });
}

// Deja asustado a ese perro ms milisegundos: no puede morder ni ladrar (sí moverse y hacer sprint).
// Gorro de lana: menos rato (igual que con el agua del limpiavidrios). Devuelve true si lo asustó.
function asustarPerro(escena, perro, ms) {
  return escena.conPerro(perro, () => {
    if (escena.perro.caido || escena.amaneciendo) return false;
    const t = ms * Math.max(0, 1 - bonusColeccion('gorro', 'MENOS_LENTITUD'));
    if (t <= 0) return false;
    escena.perro.asustadoHasta = Math.max(escena.perro.asustadoHasta || 0, escena.tiempoSobrevivido + t);
    escena.textoFlotante('¡Asustado!', '#fff176');
    return true;
  });
}
