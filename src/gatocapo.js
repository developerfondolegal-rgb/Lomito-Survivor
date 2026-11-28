// ===============================================================
//  GATO CAPO (v0.61): mini jefe de las últimas horas, en los 3 mapas
//  (Plaza, Terminal y Feria). Llega una vez por noche como evento del
//  motor de mini jefes (src/minijefes.js), con aviso y barra de vida,
//  más tarde que El Tripa Seca. Dibujo de 64x64 (src/sprites_gatoCapo.js).
//  Los números están en src/config.js: MINIJEFES.gatoCapo (el evento) y
//  ENEMIGOS.gatoCapo (vida, daño y ataques).
//
//  Cómo pelea (prioridad de arriba a abajo):
//   - Panzazo (cerca-medio, cada cierto tiempo): se detiene, círculo rojo
//     del tamaño de la onda, salta y cae: la onda daña y empuja hacia
//     afuera a los perros dentro. Se esquiva saliendo del círculo o con
//     el sprint. 'ataque_especial2'.
//   - Zarpazo (cerca): arco en la dirección fijada al avisar. 'ataque'.
//   - Llamado (cada cierto tiempo): llama a su pandilla de gatos callejeros
//     alrededor de él (como el silbato de la Perrera), si no hay ya muchos.
//     'ataque_especial'.
//   - Si no, camina hacia el perro.
//   - Furia: bajo la mitad de la vida, más rápido, esperas más cortas,
//     llama más gatos y se ve rojizo.
//  Tecla de prueba: T (llega con su aviso, en fila con los otros mini jefes).
// ===============================================================

const GATO_CAPO_ANIM = { zarpazo: 'ataque', llamado: 'ataque_especial', panzazo: 'ataque_especial2' };
const COLOR_GATO_CAPO_ZARPAZO = 0xffcc80;
const COLOR_GATO_CAPO_PANZAZO = 0xff5252;

// Espera con la furia (más corta)
function esperaGatoCapo(en, ms) {
  return en.furia ? ms * (en.cfg.FURIA_ESPERA_MULT || 1) : ms;
}

// Radio del panzazo, desde su centro
function radioPanzazo(en) {
  return en.radio + en.cfg.PANZAZO_RADIO;
}

// Gatos de la pandilla (o callejeros sueltos) vivos
function gatosVivosGatoCapo(escena, tipo) {
  return escena.enemigos.getChildren().filter((e) => e.active && e.tipo === tipo && !e.espantado).length;
}

// Lo llama GameScene.moverEnemigos. Devuelve true mientras avisa un ataque.
function moverGatoCapo(escena, en, ahora) {
  const cfg = en.cfg;
  en.danoContacto = undefined;
  if (en.proximoLlamado === undefined) {
    en.proximoLlamado = ahora + cfg.LLAMADO_PRIMERO_MS; // el primer llamado no antes de esto desde que llega
    en.proximoPanzazo = ahora + cfg.PANZAZO_CADA_MS * 0.4;
    en.proximoZarpazo = 0;
    if (en.proximoAtaque === undefined) en.proximoAtaque = ahora + 1000;
  }

  // Furia: bajo la mitad de la vida (una sola vez)
  if (!en.furia && en.vidaMax && en.vida <= en.vidaMax * cfg.FURIA_EN) {
    en.furia = true;
    en.velocidad *= cfg.FURIA_VELOCIDAD_MULT || 1;
    en.tinteBase = cfg.FURIA_TINTE;
    en.tinte = null; // para que se pinte de nuevo
    escena.mostrarAviso('¡El Gato capo se enfurece!', '#ff5252');
    escena.cameras.main.shake(250, 0.008);
  }
  const g = escena.avisos;

  if (en.estado === 'avisar') {
    en.body.setVelocity(0, 0);
    const a = en.anguloEmbestida;
    const ataque = en.ataqueMiniJefe;
    const prende = Math.floor(ahora / 100) % 2 === 0;
    if (ataque === 'zarpazo') {
      const largo = en.radio + cfg.ZARPAZO_ALCANCE;
      const medio = Phaser.Math.DegToRad(cfg.ZARPAZO_ANGULO / 2);
      g.fillStyle(COLOR_GATO_CAPO_ZARPAZO, 0.16);
      g.slice(en.x, en.y, largo, a - medio, a + medio, false);
      g.fillPath();
      g.lineStyle(2, COLOR_GATO_CAPO_ZARPAZO, 0.6);
      g.slice(en.x, en.y, largo, a - medio, a + medio, false);
      g.strokePath();
      if (ahora >= en.estadoHasta) {
        escena.golpeArco(en, cfg.ZARPAZO_ALCANCE, cfg.ZARPAZO_ANGULO, cfg.ZARPAZO_DANO, COLOR_GATO_CAPO_ZARPAZO);
        en.proximoZarpazo = ahora + esperaGatoCapo(en, cfg.ZARPAZO_ESPERA_MS);
        terminarAtaqueGatoCapo(en, ahora);
      }
    } else if (ataque === 'panzazo') {
      // círculo rojo del tamaño de la onda: se ve claro hasta dónde llega
      const R = radioPanzazo(en);
      g.fillStyle(COLOR_GATO_CAPO_PANZAZO, prende ? 0.28 : 0.18);
      g.fillCircle(en.x, en.y, R);
      g.lineStyle(prende ? 5 : 4, COLOR_GATO_CAPO_PANZAZO, prende ? 1 : 0.8);
      g.strokeCircle(en.x, en.y, R);
      // salta: se agranda un poco y vuelve justo al caer
      const t = Phaser.Math.Clamp(1 - (en.estadoHasta - ahora) / cfg.PANZAZO_AVISO_MS, 0, 1);
      en.setScale(en.escalaBase * (1 + 0.12 * Math.sin(t * Math.PI)));
      if (ahora >= en.estadoHasta) {
        en.setScale(en.escalaBase);
        panzazoGatoCapo(escena, en);
        en.proximoPanzazo = ahora + esperaGatoCapo(en, cfg.PANZAZO_CADA_MS);
        terminarAtaqueGatoCapo(en, ahora);
      }
    } else if (ataque === 'llamado') {
      if (ahora >= en.estadoHasta) {
        llamarPandillaGatoCapo(escena, en);
        en.proximoLlamado = ahora + esperaGatoCapo(en, cfg.LLAMADO_CADA_MS);
        terminarAtaqueGatoCapo(en, ahora);
      }
    } else {
      en.estado = 'acercarse';
    }
    return true;
  }

  if (en.estado === 'atacar') {
    en.body.setVelocity(0, 0);
    if (ahora >= en.estadoHasta) en.estado = 'acercarse';
    return false;
  }

  // Caminar hacia el perro y elegir el ataque
  en.estado = 'acercarse';
  if (en.escalaBase && en.scaleX !== en.escalaBase) en.setScale(en.escalaBase);
  const perro = perroMasCercano(escena, en.x, en.y);
  if (!perro.caido && !escena.amaneciendo && ahora >= en.proximoAtaque) {
    const d = Phaser.Math.Distance.Between(en.x, en.y, perro.x, perro.y);
    let ataque = null;
    let aviso = 0;
    if (ahora >= en.proximoPanzazo && d <= cfg.PANZAZO_DISTANCIA_MAX) {
      ataque = 'panzazo'; aviso = cfg.PANZAZO_AVISO_MS;
    } else if (d <= cfg.ZARPAZO_DISTANCIA && ahora >= en.proximoZarpazo) {
      ataque = 'zarpazo'; aviso = cfg.ZARPAZO_AVISO_MS;
    } else if (ahora >= en.proximoLlamado && gatosVivosGatoCapo(escena, cfg.LLAMADO_TIPO) < cfg.LLAMADO_MAX_VIVOS) {
      ataque = 'llamado'; aviso = cfg.LLAMADO_AVISO_MS;
    }
    if (ataque) {
      en.ataqueMiniJefe = ataque;
      en.estado = 'avisar';
      en.anguloEmbestida = Phaser.Math.Angle.Between(en.x, en.y, perro.x, perro.y);
      en.estadoHasta = ahora + aviso;
      en.body.setVelocity(0, 0);
      return true;
    }
  }
  escena.moverHaciaPerro(en, en.velocidad, ahora);
  return false;
}

// Después de cualquier ataque: quieto un momento mostrando el golpe, y espera para el siguiente
function terminarAtaqueGatoCapo(en, ahora) {
  en.proximoAtaque = ahora + esperaGatoCapo(en, en.cfg.ESPERA_ENTRE_ATAQUES_MS);
  en.estado = 'atacar';
  en.estadoHasta = ahora + en.cfg.ATAQUE_MS;
}

// Panzazo: onda de choque que daña y empuja hacia afuera a los perros dentro del círculo.
// El sprint lo esquiva (recibirGolpe no hace daño en el sprint). Inamovible no se mueve.
function panzazoGatoCapo(escena, en) {
  const cfg = en.cfg;
  const R = radioPanzazo(en);
  const onda = escena.add.circle(en.x, en.y, R, COLOR_GATO_CAPO_PANZAZO, 0.25)
    .setStrokeStyle(5, 0xffffff, 0.9).setDepth(7).setScale(0.3);
  escena.tweens.add({ targets: onda, scale: 1.05, alpha: 0, duration: 320, onComplete: () => onda.destroy() });
  escena.cameras.main.shake(220, 0.01);
  escena.perrosEnJuego().forEach((perro) => {
    if (perro.caido) return;
    const r = perro.body ? perro.body.halfWidth : 16;
    const dx = perro.x - en.x;
    const dy = perro.y - en.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > R + r * 0.5) return;
    escena.conPerro(perro, () => {
      const antes = escena.vida;
      escena.golpearPerro(perro, en, cfg.PANZAZO_DANO);
      if (escena.gameOver || escena.perro.caido || !(escena.vida < antes)) return; // lo esquivó: no lo empuja
      if (bonusArbol(escena, 'INAMOVIBLE') > 0) return;                         // Inamovible (Pitbull)
      const ang = d > 0 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      const v = cfg.PANZAZO_EMPUJE_VELOCIDAD;
      escena.empujePerro = { x: Math.cos(ang) * v, y: Math.sin(ang) * v, hasta: escena.tiempoSobrevivido + cfg.PANZAZO_EMPUJE_MS };
      escena.textoFlotante('¡Panzazo!', '#ffab91');
    });
  });
}

// Llamado: gatos callejeros alrededor de él (como tocarSilbato de la Perrera).
// No son acompañantes: son gatos callejeros normales. Nunca pasa de LLAMADO_MAX_VIVOS.
function llamarPandillaGatoCapo(escena, en) {
  const cfg = en.cfg;
  const tipo = CONFIG.ENEMIGOS[cfg.LLAMADO_TIPO] ? cfg.LLAMADO_TIPO : 'gatoCallejero';
  const onda = escena.add.circle(en.x, en.y, 20).setStrokeStyle(3, 0xffb74d, 0.9).setDepth(7);
  escena.tweens.add({ targets: onda, scale: cfg.LLAMADO_DISTANCIA / 20, alpha: 0, duration: 500, onComplete: () => onda.destroy() });
  const quiere = en.furia ? cfg.FURIA_LLAMADO_CANTIDAD : cfg.LLAMADO_CANTIDAD;
  const cantidad = Math.max(0, Math.min(quiere, cfg.LLAMADO_MAX_VIVOS - gatosVivosGatoCapo(escena, tipo)));
  for (let i = 0; i < cantidad; i++) {
    const angulo = (i / cantidad) * Math.PI * 2 + Math.random() * 0.5;
    const x = Phaser.Math.Clamp(en.x + Math.cos(angulo) * cfg.LLAMADO_DISTANCIA, 20, CONFIG.MAPA_ANCHO - 20);
    const y = Phaser.Math.Clamp(en.y + Math.sin(angulo) * cfg.LLAMADO_DISTANCIA, 20, CONFIG.MAPA_ALTO - 20);
    const gato = escena.crearEnemigo(tipo, x, y, false);
    if (gato && en.dePrueba) gato.dePrueba = true; // los de la tecla T no dan huesos
  }
  if (cantidad > 0) escena.textoFlotante('¡Miauuu!', '#ffb74d');
}

// Dibujo: cuadro 0 de la animación del ataque al avisar y 1 al ejecutar; si no, lo normal
// (caminar, idle, daño y muerte con animarSpriteNuevo). Devuelve true si ya lo animó.
function animarGatoCapo(escena, en, ahora) {
  if (!en.cfg || en.cfg.COMPORTAMIENTO !== 'gatoCapo' || !en.spriteNuevo) return false;
  if (ahora < en.danoAnimHasta) return false; // el daño se ve igual que siempre
  if (ahora < en.empujadoHasta || ahora < en.aturdidoHasta || ahora < en.huyendoHasta) return false;
  const anim = GATO_CAPO_ANIM[en.ataqueMiniJefe];
  if (!anim) return false;
  if (en.estado === 'avisar') {
    ponerCuadroAnim(escena, en, anim, 0);
    return true;
  }
  if (en.estado === 'atacar') {
    ponerCuadroAnim(escena, en, anim, 1);
    return true;
  }
  return false;
}

// Lo empujó un ladrido, lo aturdieron o huye: corta el ataque y vuelve a su tamaño
function cortarAtaqueGatoCapo(escena, en) {
  if (en.escalaBase && en.scaleX !== en.escalaBase) en.setScale(en.escalaBase);
  en.danoContacto = undefined;
  en.ataqueMiniJefe = null;
}
