// ===============================================================
//  JEFE BORRACHO (v0.60): mini jefe de la Terminal, la versión grande
//  del Borracho (src/borracho.js). Llega una vez por noche como evento
//  del motor de mini jefes (src/minijefes.js), con aviso y barra de vida.
//  Los números están en src/config.js: MINIJEFES.jefeBorracho (el evento)
//  y ENEMIGOS.jefeBorracho (vida, daño y ataques). Dibujo de 64x64
//  (src/sprites_jefeBorracho.js).
//
//  Cómo pelea (prioridad de arriba a abajo):
//   - Botellazo (cerca, golpeBotellazo): cuadro 0 de 'ataque' al avisar, 1 al pegar.
//   - Eructo (cada cierto tiempo): se detiene y deja una nube verde delante,
//     hacia el perro, que daña a cada rato (crearNubeGas). 'ataque_especial2'.
//   - Botella lanzada (lejos, lanzarBotella): 'ataque_especial'. En furia
//     lanza dos: la segunda un poco después y con más error.
//   - Si no, camina en zigzag como el Borracho (moverZigzag).
//   - Furia: bajo la mitad de la vida, más rápido, esperas más cortas y rojizo.
//  Tecla de prueba: T en la Terminal (llega con su aviso).
// ===============================================================

const JEFE_BORRACHO_ANIM = { botellazo: 'ataque', lanzar: 'ataque_especial', eructo: 'ataque_especial2' };
const COLOR_JEFE_BORRACHO_GOLPE = 0xc5e1a5;
const COLOR_JEFE_BORRACHO_NUBE = 0x9ccc65;

// Espera con la furia (más corta)
function esperaJefeBorracho(en, ms) {
  return en.furia ? ms * (en.cfg.FURIA_ESPERA_MULT || 1) : ms;
}

// Lo llama GameScene.moverEnemigos. Devuelve true mientras avisa un ataque.
function moverJefeBorracho(escena, en, ahora) {
  const cfg = en.cfg;
  en.danoContacto = undefined;
  if (en.proximoLanzar === undefined) {
    en.proximoLanzar = ahora + Phaser.Math.Between(cfg.LANZAR_CADA_MIN_MS, cfg.LANZAR_CADA_MAX_MS) * 0.5;
    en.proximoBotellazo = 0;
    en.proximoEructo = ahora + cfg.ERUCTO_CADA_MS * 0.5;
    if (en.proximoAtaque === undefined) en.proximoAtaque = ahora + 1000;
  }

  // Furia: bajo la mitad de la vida (una sola vez)
  if (!en.furia && en.vidaMax && en.vida <= en.vidaMax * cfg.FURIA_EN) {
    en.furia = true;
    en.velocidad *= cfg.FURIA_VELOCIDAD_MULT || 1; // moverZigzag usa en.velocidad
    en.tinteBase = cfg.FURIA_TINTE;
    en.tinte = null; // para que se pinte de nuevo
    escena.mostrarAviso('¡El Jefe borracho se enfurece!', '#ff5252');
    escena.cameras.main.shake(250, 0.008);
  }
  const g = escena.avisos;

  if (en.estado === 'avisar') {
    en.body.setVelocity(0, 0);
    const a = en.anguloEmbestida;
    const ataque = en.ataqueMiniJefe;
    if (ataque === 'botellazo') {
      // zona del botellazo (tenue), el mismo arco que pinta golpeBotellazo al pegar
      g.fillStyle(COLOR_JEFE_BORRACHO_GOLPE, 0.16);
      g.slice(en.x, en.y, cfg.BOTELLAZO_DISTANCIA, a - 0.8, a + 0.8, false);
      g.fillPath();
      g.lineStyle(2, COLOR_JEFE_BORRACHO_GOLPE, 0.6);
      g.slice(en.x, en.y, cfg.BOTELLAZO_DISTANCIA, a - 0.8, a + 0.8, false);
      g.strokePath();
      if (ahora >= en.estadoHasta) {
        golpeBotellazo(escena, en);
        en.proximoBotellazo = ahora + esperaJefeBorracho(en, cfg.BOTELLAZO_ESPERA_MS);
        terminarAtaqueJefeBorracho(en, ahora);
      }
    } else if (ataque === 'lanzar') {
      // adónde va la botella (círculo tenue)
      g.lineStyle(2, COLOR_JEFE_BORRACHO_GOLPE, 0.5);
      g.strokeCircle(en.objetivoX, en.objetivoY, cfg.BOTELLA_RADIO);
      if (ahora >= en.estadoHasta) {
        lanzarBotella(escena, en);
        if (en.furia) segundaBotellaJefeBorracho(escena, en);
        en.proximoLanzar = ahora + esperaJefeBorracho(en, Phaser.Math.Between(cfg.LANZAR_CADA_MIN_MS, cfg.LANZAR_CADA_MAX_MS));
        terminarAtaqueJefeBorracho(en, ahora);
      }
    } else if (ataque === 'eructo') {
      const nx = en.x + Math.cos(a) * (en.radio + cfg.NUBE_DISTANCIA);
      const ny = en.y + Math.sin(a) * (en.radio + cfg.NUBE_DISTANCIA);
      g.fillStyle(COLOR_JEFE_BORRACHO_NUBE, 0.14);
      g.fillCircle(nx, ny, cfg.NUBE_RADIO);
      g.lineStyle(2, COLOR_JEFE_BORRACHO_NUBE, 0.6);
      g.strokeCircle(nx, ny, cfg.NUBE_RADIO);
      if (ahora >= en.estadoHasta) {
        crearNubeGas(escena, nx, ny, cfg, en);
        escena.textoFlotante('¡BUAAARP!', '#c5e1a5');
        en.proximoEructo = ahora + esperaJefeBorracho(en, cfg.ERUCTO_CADA_MS);
        terminarAtaqueJefeBorracho(en, ahora);
      }
    } else {
      en.estado = 'acercarse';
    }
    return true;
  }

  // Golpe recién dado: quieto un momento
  if (en.estado === 'atacar') {
    en.body.setVelocity(0, 0);
    if (ahora >= en.estadoHasta) en.estado = 'acercarse';
    return false;
  }

  en.estado = 'acercarse';
  const perro = perroMasCercano(escena, en.x, en.y); // coop: el más cercano que no esté caído
  if (!perro.caido && !escena.amaneciendo && ahora >= en.proximoAtaque) {
    const d = Phaser.Math.Distance.Between(en.x, en.y, perro.x, perro.y);
    let ataque = null;
    let aviso = 0;
    if (d < cfg.BOTELLAZO_DISTANCIA && ahora >= en.proximoBotellazo) {
      ataque = 'botellazo'; aviso = cfg.BOTELLAZO_AVISO_MS;
    } else if (ahora >= en.proximoEructo && d <= cfg.ERUCTO_DISTANCIA_MAX) {
      ataque = 'eructo'; aviso = cfg.ERUCTO_AVISO_MS;
    } else if (ahora >= en.proximoLanzar && d >= cfg.LANZAR_DISTANCIA_MIN && d <= cfg.LANZAR_DISTANCIA_MAX) {
      ataque = 'lanzar'; aviso = cfg.LANZAR_AVISO_MS;
    }
    if (ataque) {
      en.ataqueMiniJefe = ataque;
      en.estado = 'avisar';
      en.anguloEmbestida = Phaser.Math.Angle.Between(en.x, en.y, perro.x, perro.y);
      en.objetivoX = perro.x; // la botella va adonde estaba el perro al avisar
      en.objetivoY = perro.y;
      en.estadoHasta = ahora + aviso;
      en.body.setVelocity(0, 0);
      return true;
    }
  }
  escena.moverZigzag(en, ahora);
  return false;
}

// Después de cualquier ataque: quieto un momento mostrando el golpe, y espera para el siguiente
function terminarAtaqueJefeBorracho(en, ahora) {
  en.proximoAtaque = ahora + esperaJefeBorracho(en, en.cfg.ESPERA_ENTRE_ATAQUES_MS);
  en.estado = 'atacar';
  en.estadoHasta = ahora + en.cfg.ATAQUE_MS;
}

// Furia: una segunda botella un poco después, al mismo lugar pero con más error.
// Se lanza con una copia de sus datos para que salga aunque él ya se haya movido o muerto.
function segundaBotellaJefeBorracho(escena, en) {
  const cfg = en.cfg;
  const copia = {
    cfg: Object.assign({}, cfg, { BOTELLA_ERROR: cfg.BOTELLA_ERROR * (cfg.FURIA_SEGUNDA_BOTELLA_ERROR_MULT || 2) }),
    tipo: en.tipo, multDano: en.multDano, x: en.x, y: en.y,
    objetivoX: en.objetivoX, objetivoY: en.objetivoY, anguloEmbestida: en.anguloEmbestida
  };
  escena.time.delayedCall(cfg.FURIA_SEGUNDA_BOTELLA_MS || 300, () => {
    if (escena.gameOver || escena.amaneciendo) return;
    if (en.active) { copia.x = en.x; copia.y = en.y; }
    lanzarBotella(escena, copia);
  });
}

// Dibujo: cuadro 0 de la animación del ataque al avisar y 1 al ejecutar; si no, lo normal
// (caminar, idle, daño y muerte con animarSpriteNuevo). Devuelve true si ya lo animó.
function animarJefeBorracho(escena, en, ahora) {
  if (!en.cfg || en.cfg.COMPORTAMIENTO !== 'jefeBorracho' || !en.spriteNuevo) return false;
  if (ahora < en.danoAnimHasta) return false; // el daño se ve igual que siempre
  if (ahora < en.empujadoHasta || ahora < en.aturdidoHasta || ahora < en.huyendoHasta) return false;
  const anim = JEFE_BORRACHO_ANIM[en.ataqueMiniJefe];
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

// Lo empujó un ladrido, lo aturdieron o huye: corta el ataque (como cortarAtaqueTripaSeca)
function cortarAtaqueJefeBorracho(escena, en) {
  if (en.escalaBase && en.scaleX !== en.escalaBase) en.setScale(en.escalaBase);
  en.danoContacto = undefined;
  en.ataqueMiniJefe = null;
}
