// v0.72: la mordida básica, la marca del juego.
//  1. El perro se lanza hacia el enemigo y vuelve (solo el dibujo: el choque no se mueve)
//  2. Una mandíbula grande de luz aparece alrededor del enemigo y se cierra de golpe
//  3. Un arco de luz ilumina el piso; en los críticos es dorada, más grande y dice "¡ÑAM!"
// Los números están en src/config.js, sección MORDIDA_VISUAL. El daño y el alcance no cambian.
// Las mandíbulas salen de una lista fija: no se crean objetos en medio de la pelea.

// Media mandíbula (la de arriba; la de abajo es la misma dada vuelta). # borde · e encía · E encía clara · d diente · s sombra
const DIBUJO_MANDIBULA = [
  '.....####eeeeeeeeeeee####.....',
  '...##eeeeEEEEEEEEEEEEeeee##...',
  '.##eeEEEEeeeeeeeeeeeeEEEEee##.',
  '#eeEEeeeeeeeeeeeeeeeeeeeeEEee#',
  '#EEeeeeeddddsedsddddseeeeeeEE#',
  '#eeeeeeeds#ds#dsds#dseeeeeeee#',
  '#edddds#ds#ds#d#ds#ds#ddddsee#',
  '#eddds#.#d##d#d#d#.#d##dddsee#',
  '.#ddds#..#.#d###d#..#.#ddds##.',
  '..#dds#.....#...#.....#dds#...',
  '..#dds#...............#dds#...',
  '...#ds#...............#ds#....',
  '...#ds#...............#ds#....',
  '....#d#...............#d#.....',
  '....#d#...............#d#.....',
  '.....#.................#......'
];

function texturaMandibula(escena, nombre, colores) {
  const clave = 'mandibula_' + nombre;
  if (escena.textures.exists(clave)) return clave;
  const w = DIBUJO_MANDIBULA[0].length;
  const t = escena.textures.createCanvas(clave, w, DIBUJO_MANDIBULA.length);
  const ctx = t.getContext();
  DIBUJO_MANDIBULA.forEach((fila, y) => {
    for (let x = 0; x < w; x++) {
      if (!colores[fila[x]]) continue;
      ctx.fillStyle = colores[fila[x]];
      ctx.fillRect(x, y, 1, 1);
    }
  });
  t.refresh();
  return clave;
}

// Arco de luz en forma de luna, en escalones
function texturaArcoMordida(escena) {
  const clave = 'arco_mordida';
  if (escena.textures.exists(clave)) return clave;
  const L = 48;
  const t = escena.textures.createCanvas(clave, L, L);
  const ctx = t.getContext();
  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      const a = Math.hypot(x - 20, y - 24);
      const b = Math.hypot(x - 11, y - 24);
      if (a > 22 || b < 23) continue;
      const g = (b - 23) / 8; // grosor: más fuerte en el borde de afuera
      ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, 0.35 + Math.floor(g * 4) / 4).toFixed(2) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
  return clave;
}

function iniciarMordida(escena) {
  const C = CONFIG.MORDIDA_VISUAL;
  escena.mordidas = null;
  if (!C.ACTIVO) return;
  const normal = texturaMandibula(escena, 'normal', { '#': '#2a0f1c', e: '#b3324f', E: '#ff7d8c', d: '#fff8e6', s: '#e3c9a4' });
  const fuerte = texturaMandibula(escena, 'fuerte', { '#': '#3a1206', e: '#e0781c', E: '#ffd25e', d: '#ffffff', s: '#ffe3a0' });
  const arco = texturaArcoMordida(escena);
  const lista = [];
  for (let i = 0; i < (modoTactil() ? C.MAXIMO_MOVIL : C.MAXIMO); i++) {
    const luz = escena.add.image(0, 0, arco).setBlendMode(Phaser.BlendModes.ADD);
    const arriba = escena.add.image(0, 0, normal).setOrigin(0.5, 1);
    const abajo = escena.add.image(0, 0, normal).setOrigin(0.5, 0).setFlipY(true);
    // encima de la oscuridad (800): la mordida siempre se ve, también de noche
    lista.push({ cont: escena.add.container(0, 0, [luz, arriba, abajo]).setDepth(804).setVisible(false), luz, arriba, abajo, ms: 0 });
  }
  const letrero = escena.add.text(0, 0, '¡ÑAM!', {
    fontFamily: fuenteV2('titulo'), fontSize: '18px', color: '#ffe14d', stroke: '#3a1206', strokeThickness: 6
  }).setOrigin(0.5).setDepth(806).setVisible(false);
  escena.mordidas = { lista, turno: 0, normal, fuerte, letrero, letreroMs: 0 };

  // El dibujo del perro se corre después de la física y vuelve a su lugar antes del cuadro siguiente
  const correr = () => escena.perrosEnJuego().forEach((p) => {
    const e = p.embiste;
    if (!e || e.ms <= 0) return;
    const t = 1 - e.ms / C.EMBISTE_MS;
    const k = t < 0.35 ? t / 0.35 : 1 - (t - 0.35) / 0.65;
    e.dx = e.x * k;
    e.dy = e.y * k;
    p.x += e.dx;
    p.y += e.dy;
    e.puesto = true;
  });
  const volver = () => escena.perrosEnJuego().forEach((p) => {
    const e = p.embiste;
    if (!e || !e.puesto) return;
    p.x -= e.dx;
    p.y -= e.dy;
    e.puesto = false;
  });
  escena.events.on('postupdate', correr);
  escena.events.on('preupdate', volver);
  escena.events.once('shutdown', () => {
    escena.events.off('postupdate', correr);
    escena.events.off('preupdate', volver);
    escena.mordidas = null;
  });
}

// La llama GameScene.mostrarMordida. Devuelve false si no hay efecto nuevo (se usan los dientes de antes)
function mandibulaEn(escena, enemigo, fuerte) {
  const M = escena.mordidas;
  if (!M) return false;
  const C = CONFIG.MORDIDA_VISUAL;
  const p = escena.perro;
  const a = Phaser.Math.Angle.Between(p.x, p.y, enemigo.x, enemigo.y);
  if (!p.embiste || p.embiste.ms <= 0) {
    p.embiste = { x: Math.cos(a) * C.EMBISTE_PX, y: Math.sin(a) * C.EMBISTE_PX, dx: 0, dy: 0, ms: C.EMBISTE_MS, puesto: false };
  }
  const m = M.lista[M.turno];
  M.turno = (M.turno + 1) % M.lista.length;
  m.ms = C.DURA_MS;
  m.fuerte = fuerte;
  // tamaño según el enemigo, con tope para que un jefe no llene la pantalla
  m.escala = Phaser.Math.Clamp((enemigo.radio || 16) / 16, 0.95, 1.7) * (fuerte ? C.ESCALA_FUERTE : C.ESCALA);
  const izquierda = Math.cos(a) < 0;
  m.cont.setPosition(enemigo.x, enemigo.y).setRotation(Phaser.Math.Clamp(Phaser.Math.Angle.Wrap(izquierda ? a + Math.PI : a), -0.45, 0.45)).setVisible(true).setAlpha(1);
  m.arriba.setTexture(fuerte ? M.fuerte : M.normal);
  m.abajo.setTexture(fuerte ? M.fuerte : M.normal);
  m.luz.setFlipX(izquierda).setTint(fuerte ? 0xffd25e : 0xff9a3c);
  m.lado = izquierda ? -1 : 1;
  if (fuerte) {
    M.letreroMs = C.LETRERO_MS;
    M.letrero.setPosition(enemigo.x, enemigo.y - 46).setVisible(true).setAlpha(1);
  }
  if (typeof destelloDeLuz === 'function') destelloDeLuz(escena, enemigo.x, enemigo.y, fuerte ? 1.4 : 0.9, fuerte ? 0xffd25e : 0xff8a3c);
  return true;
}

function actualizarMordida(escena, delta) {
  const M = escena.mordidas;
  if (!M) return;
  const C = CONFIG.MORDIDA_VISUAL;
  escena.perrosEnJuego().forEach((p) => { if (p.embiste && p.embiste.ms > 0) p.embiste.ms -= delta; });
  M.lista.forEach((m) => {
    if (m.ms <= 0) return;
    m.ms -= delta;
    if (m.ms <= 0) { m.cont.setVisible(false); return; }
    const t = 1 - m.ms / C.DURA_MS;
    // 0 a 0.4: abierta y se cierra de golpe · hasta 0.65: apretada y vibra · después: se desvanece
    const cierra = Math.min(1, t / 0.4);
    const abierta = (1 - cierra * cierra * cierra) * 15 * m.escala;
    const tiembla = t > 0.4 && t < 0.65 ? (Math.floor(m.ms / 20) % 2 ? 1.5 : -1.5) : 0;
    const e = m.escala * (t > 0.4 && t < 0.52 ? 1.14 : 1);
    m.arriba.setScale(e).setPosition(tiembla, 8 * m.escala - abierta).setRotation(-0.22 * (1 - cierra) * m.lado);
    m.abajo.setScale(e).setPosition(tiembla, -8 * m.escala + abierta).setRotation(0.22 * (1 - cierra) * m.lado);
    m.luz.setScale(m.escala * (1.1 + t * 0.7)).setPosition(m.lado * (6 + t * 16), 0).setAlpha(Math.max(0, 1 - t * 1.25));
    m.cont.setAlpha(t < 0.65 ? 1 : 1 - (t - 0.65) / 0.35);
  });
  if (M.letreroMs > 0) {
    M.letreroMs -= delta;
    const t = 1 - M.letreroMs / C.LETRERO_MS;
    M.letrero.y -= delta * 0.03;
    M.letrero.setScale(t < 0.2 ? 0.6 + t * 3 : 1.2 - Math.min(0.2, t - 0.2)).setAlpha(Math.min(1, (1 - t) * 3)).setAngle(-8);
    if (M.letreroMs <= 0) M.letrero.setVisible(false);
  }
}

function limpiarMordida(escena) {
  const M = escena.mordidas;
  if (!M) return;
  M.lista.forEach((m) => { m.ms = 0; m.cont.setVisible(false); });
  M.letreroMs = 0;
  M.letrero.setVisible(false);
  escena.perrosEnJuego().forEach((p) => { if (p.embiste) p.embiste.ms = 0; });
}
