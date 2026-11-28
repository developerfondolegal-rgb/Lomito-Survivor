// ===============================================================
//  CARE SAPO (v0.59): mini jefe de la Feria. Llega una vez por noche
//  como evento del motor de mini jefes (src/minijefes.js), con aviso
//  ("Se oye un silbato...") y barra de vida.
//  Los números están en src/config.js: MINIJEFES.careSapo (el evento) y
//  ENEMIGOS.careSapo (vida, daño y ataques).
//
//  Cómo pelea (prioridad de arriba a abajo):
//   - Cerca (a menos de CERCA_DISTANCIA de su borde): elige al azar
//     (ponderado) bofetada (rápida y débil), patada (arco angosto y largo,
//     te empuja hacia atrás) o porra (aviso largo, arco ancho, la más fuerte).
//     La dirección se fija al avisar, como el Malandra: moverse la esquiva.
//   - Eructo (cada cierto tiempo, cerca): aviso corto y deja una nube verde
//     delante de él que daña a cada rato (crearNubeGas, src/minijefes.js).
//   - Silbato (cada cierto tiempo, a media distancia): se detiene, onda
//     amarilla de aviso, y los perros dentro del radio quedan asustados:
//     no pueden morder ni ladrar un momento (asustarPerro).
//   - Si no, camina hacia el perro.
//   - Furia: bajo la mitad de la vida, más rápido, esperas más cortas y rojizo.
//  Tecla de prueba: T en la Feria (llega con su aviso).
// ===============================================================

// Golpes cercanos: prefijo en el CONFIG, animación y color del golpe
const CARE_SAPO_GOLPES = {
  bofetada: { clave: 'BOFETADA', anim: 'ataque', color: 0xffe0b2 },
  patada: { clave: 'PATADA', anim: 'ataque_patada', color: 0xffcc80 },
  porra: { clave: 'PORRA', anim: 'ataque_porra', color: 0xff8a80 }
};
const CARE_SAPO_ANIM_ATAQUE = {
  bofetada: 'ataque', patada: 'ataque_patada', porra: 'ataque_porra', silbato: 'ataque_silbato', eructo: 'ataque_eructo'
};
const COLOR_CARE_SAPO_SILBATO = 0xfff176;
const COLOR_CARE_SAPO_ERUCTO = 0x9ccc65;

// Espera con la furia (más corta)
function esperaCareSapo(en, ms) {
  return en.furia ? ms * (en.cfg.FURIA_ESPERA_MULT || 1) : ms;
}

// Elige bofetada, patada o porra al azar según su _PESO
function elegirGolpeCareSapo(cfg) {
  const ids = Object.keys(CARE_SAPO_GOLPES);
  const total = ids.reduce((s, id) => s + (cfg[CARE_SAPO_GOLPES[id].clave + '_PESO'] || 0), 0);
  let r = Math.random() * total;
  for (const id of ids) {
    r -= cfg[CARE_SAPO_GOLPES[id].clave + '_PESO'] || 0;
    if (r < 0) return id;
  }
  return 'bofetada';
}

// Lo llama GameScene.moverEnemigos. Devuelve true mientras avisa un ataque.
function moverCareSapo(escena, en, ahora) {
  const cfg = en.cfg;
  en.danoContacto = undefined;
  if (en.proximoSilbato === undefined) {
    en.proximoSilbato = ahora + cfg.SILBATO_CADA_MS * 0.4;
    en.proximoEructo = ahora + cfg.ERUCTO_CADA_MS * 0.5;
    if (en.proximoAtaque === undefined) en.proximoAtaque = ahora + 1000;
  }

  // Furia: bajo la mitad de la vida (una sola vez)
  if (!en.furia && en.vidaMax && en.vida <= en.vidaMax * cfg.FURIA_EN) {
    en.furia = true;
    en.tinteBase = cfg.FURIA_TINTE;
    en.tinte = null; // para que se pinte de nuevo
    escena.mostrarAviso('¡El Care Sapo se enfurece!', '#ff5252');
    escena.cameras.main.shake(250, 0.008);
  }
  const g = escena.avisos;

  if (en.estado === 'avisar') {
    en.body.setVelocity(0, 0);
    const a = en.anguloEmbestida;
    const ataque = en.ataqueMiniJefe;
    const golpe = CARE_SAPO_GOLPES[ataque];
    if (golpe) {
      // zona del golpe (tenue), como el Malandra pero sin el destello del filo
      const largo = en.radio + cfg[golpe.clave + '_ALCANCE'];
      const medio = Phaser.Math.DegToRad(cfg[golpe.clave + '_ANGULO'] / 2);
      g.fillStyle(golpe.color, 0.16);
      g.slice(en.x, en.y, largo, a - medio, a + medio, false);
      g.fillPath();
      g.lineStyle(2, golpe.color, 0.6);
      g.slice(en.x, en.y, largo, a - medio, a + medio, false);
      g.strokePath();
      if (ahora >= en.estadoHasta) golpearCareSapo(escena, en, ataque);
    } else if (ataque === 'silbato') {
      // onda amarilla que crece hasta el radio del silbato
      const t = Phaser.Math.Clamp(1 - (en.estadoHasta - ahora) / cfg.SILBATO_AVISO_MS, 0, 1);
      g.lineStyle(2, COLOR_CARE_SAPO_SILBATO, 0.25);
      g.strokeCircle(en.x, en.y, cfg.SILBATO_RADIO);
      g.fillStyle(COLOR_CARE_SAPO_SILBATO, 0.08 + 0.08 * t);
      g.fillCircle(en.x, en.y, cfg.SILBATO_RADIO * t);
      g.lineStyle(3, COLOR_CARE_SAPO_SILBATO, 0.8);
      g.strokeCircle(en.x, en.y, Math.max(4, cfg.SILBATO_RADIO * t));
      if (ahora >= en.estadoHasta) {
        tocarSilbatoCareSapo(escena, en);
        en.proximoSilbato = ahora + esperaCareSapo(en, cfg.SILBATO_CADA_MS);
        terminarAtaqueCareSapo(en, ahora);
      }
    } else if (ataque === 'eructo') {
      // dónde va a quedar la nube (círculo tenue)
      const nx = en.x + Math.cos(a) * (en.radio + cfg.NUBE_DISTANCIA);
      const ny = en.y + Math.sin(a) * (en.radio + cfg.NUBE_DISTANCIA);
      g.fillStyle(COLOR_CARE_SAPO_ERUCTO, 0.14);
      g.fillCircle(nx, ny, cfg.NUBE_RADIO);
      g.lineStyle(2, COLOR_CARE_SAPO_ERUCTO, 0.6);
      g.strokeCircle(nx, ny, cfg.NUBE_RADIO);
      if (ahora >= en.estadoHasta) {
        crearNubeGas(escena, nx, ny, cfg, en);
        escena.textoFlotante('¡BUAAARP!', '#c5e1a5');
        en.proximoEructo = ahora + esperaCareSapo(en, cfg.ERUCTO_CADA_MS);
        terminarAtaqueCareSapo(en, ahora);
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

  // Caminar hacia el perro y elegir el ataque según la distancia
  en.estado = 'acercarse';
  const perro = perroMasCercano(escena, en.x, en.y);
  const d = Phaser.Math.Distance.Between(en.x, en.y, perro.x, perro.y);
  if (!perro.caido && !escena.amaneciendo && ahora >= en.proximoAtaque) {
    const r = perro.body ? perro.body.halfWidth : 16;
    let ataque = null;
    if (d <= en.radio + cfg.CERCA_DISTANCIA + r) ataque = elegirGolpeCareSapo(cfg);
    else if (ahora >= en.proximoEructo && d <= cfg.ERUCTO_DISTANCIA_MAX) ataque = 'eructo';
    else if (ahora >= en.proximoSilbato && d >= cfg.SILBATO_DISTANCIA_MIN && d <= cfg.SILBATO_DISTANCIA_MAX) ataque = 'silbato';
    if (ataque) {
      en.ataqueMiniJefe = ataque;
      en.estado = 'avisar';
      en.anguloEmbestida = Phaser.Math.Angle.Between(en.x, en.y, perro.x, perro.y);
      const golpe = CARE_SAPO_GOLPES[ataque];
      en.estadoHasta = ahora + (golpe ? cfg[golpe.clave + '_AVISO_MS'] :
        ataque === 'silbato' ? cfg.SILBATO_AVISO_MS : cfg.ERUCTO_AVISO_MS);
      en.body.setVelocity(0, 0);
      return true;
    }
  }
  escena.moverHaciaPerro(en, en.velocidad * (en.furia ? cfg.FURIA_VELOCIDAD_MULT || 1 : 1), ahora);
  return false;
}

// Después de cualquier ataque: quieto un momento mostrando el golpe, y espera para el siguiente
function terminarAtaqueCareSapo(en, ahora) {
  en.proximoAtaque = ahora + esperaCareSapo(en, en.cfg.ESPERA_ENTRE_ATAQUES_MS);
  en.estado = 'atacar';
  en.estadoHasta = ahora + en.cfg.ATAQUE_MS;
}

// Bofetada, patada o porra: golpe en arco en la dirección fijada al avisar.
// La patada, si sí quitó vida, empuja al perro hacia atrás (como el brazo del Tripa, al revés).
function golpearCareSapo(escena, en, ataque) {
  const cfg = en.cfg;
  const golpe = CARE_SAPO_GOLPES[ataque];
  const k = golpe.clave;
  const perros = escena.perrosEnJuego();
  const antes = perros.map((p) => escena.conPerro(p, () => escena.vida));
  escena.golpeArco(en, cfg[k + '_ALCANCE'], cfg[k + '_ANGULO'], cfg[k + '_DANO'], golpe.color);
  if (ataque === 'patada' && !escena.gameOver) {
    perros.forEach((perro, i) => {
      escena.conPerro(perro, () => {
        if (escena.perro.caido || !(escena.vida < antes[i])) return; // lo esquivó: no lo empuja
        if (bonusArbol(escena, 'INAMOVIBLE') > 0) return;            // Inamovible (Pitbull): no lo mueven
        const dx = perro.x - en.x;
        const dy = perro.y - en.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= 0) return;
        const v = cfg.PATADA_EMPUJE_VELOCIDAD;
        escena.empujePerro = { x: (dx / dist) * v, y: (dy / dist) * v, hasta: escena.tiempoSobrevivido + cfg.PATADA_EMPUJE_MS };
        escena.textoFlotante('¡Patada!', '#ffcc80');
      });
    });
  }
  terminarAtaqueCareSapo(en, escena.tiempoSobrevivido);
}

// Silbato: onda que se abre y asusta a los perros dentro del radio
function tocarSilbatoCareSapo(escena, en) {
  const cfg = en.cfg;
  const onda = escena.add.circle(en.x, en.y, cfg.SILBATO_RADIO, COLOR_CARE_SAPO_SILBATO, 0.18)
    .setStrokeStyle(4, COLOR_CARE_SAPO_SILBATO, 0.9).setDepth(7).setScale(0.6);
  escena.tweens.add({ targets: onda, scale: 1.05, alpha: 0, duration: 350, onComplete: () => onda.destroy() });
  escena.perrosEnJuego().forEach((perro) => {
    if (perro.caido) return;
    const r = perro.body ? perro.body.halfWidth : 16;
    if (Phaser.Math.Distance.Between(en.x, en.y, perro.x, perro.y) <= cfg.SILBATO_RADIO + r) {
      asustarPerro(escena, perro, cfg.SILBATO_ASUSTA_MS);
    }
  });
}

// Dibujo: primer cuadro de la animación del ataque al avisar y el segundo al golpear;
// si no, lo normal (caminar, idle, daño y muerte con animarSpriteNuevo).
// Devuelve true si ya lo animó (moverEnemigos no hace nada más).
function animarCareSapo(escena, en, ahora) {
  if (!en.cfg || en.cfg.COMPORTAMIENTO !== 'careSapo' || !en.spriteNuevo) return false;
  if (ahora < en.danoAnimHasta) return false; // el daño se ve igual que siempre
  if (ahora < en.empujadoHasta || ahora < en.aturdidoHasta || ahora < en.huyendoHasta) return false;
  const anim = CARE_SAPO_ANIM_ATAQUE[en.ataqueMiniJefe];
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
function cortarAtaqueCareSapo(escena, en) {
  if (en.escalaBase && en.scaleX !== en.escalaBase) en.setScale(en.escalaBase);
  en.danoContacto = undefined;
  en.ataqueMiniJefe = null;
}
