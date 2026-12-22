// v0.76: la multitud. Que 150 enemigos se vean como 150 enemigos y no como una mancha.
//  - Cada uno guarda su espacio: los que se enciman se separan de a poco, y el que tiene a otro
//    adelante no lo empuja, se frena o lo rodea. Por eso el montón no se aplasta contra el perro.
//  - Nadie se para encima del perro: se quedan a su alrededor, tocándolo (el daño al tocar es igual).
//  - El que está atacando no se mueve de su lugar: el aviso siempre dice la verdad.
// Reemplaza al choque enemigo contra enemigo de Phaser, que costaba un tercio del cuadro.
// Usa una cuadrícula: cada enemigo solo se compara con los de su casilla y las de al lado.
// Solo cambia la velocidad (nunca la posición), así los obstáculos los siguen frenando.
// Los números están en src/config.js, sección MULTITUD.

const PESO_MULTITUD = [1, 0, 0.12, 0, 0]; // cuánto se deja correr cada clase (claseEnMultitud)
const acotar = (v, tope) => (v > tope ? tope : v < -tope ? -tope : v);
const MULTITUD_CASILLA = 100; // tiene que ser mayor que la distancia entre el enemigo más grande y uno normal

function iniciarMultitud(escena) {
  escena.turnosAtaque = null;
  const n = 512;
  const cols = Math.ceil(CONFIG.MAPA_ANCHO / MULTITUD_CASILLA);
  const filas = Math.ceil(CONFIG.MAPA_ALTO / MULTITUD_CASILLA);
  // Listas fijas: no se crea nada mientras se juega
  const lista = () => new Float32Array(n);
  escena.multitud = {
    n, cols, filas, cabeza: new Int16Array(cols * filas), sig: new Int16Array(n), casilla: new Int32Array(n), clase: new Uint8Array(n), suelto: lista(), vecinos: new Uint8Array(n),
    pasosAntes: 1, rigidez: 0,
    x: lista(), y: lista(), r: lista(), vx: lista(), vy: lista(), rx: lista(), ry: lista(), sx: lista(), sy: lista()
  };
}

// 0 = se mueve y se deja mover · 1 = no se mueve de su camino, los demás le hacen lugar
// 2 = atacando en su lugar: solo se corre un poco si está encima de otro
// 3 = va por el aire (empujado, saltando): pasa entre los demás sin mover a nadie
// 4 = embistiendo: se abre paso, pero el montón lo va frenando (no llega entero al otro lado)
function claseEnMultitud(escena, e, ahora) {
  if (e.esJefe || e.cfg.MINIJEFE || e.tipo === 'tripaseca') return 1;
  if (ahora < e.empujadoHasta || e.retroceso) return 3;
  if (ahora < e.aturdidoHasta) return 1;
  const s = e.estado;
  if (s === 'embestir') return 4;
  if (s === 'saltar') return 3;
  return s === 'avisar' || s === 'atacar' || s === 'silbar' ? 2 : 0;
}

// ---------------- Turnos para atacar ----------------
// Con el campo lleno llegaban a avisar más de 20 a la vez: el suelo quedaba tapado de franjas y no había
// hacia dónde esquivar. Aquí hacen fila: nadie pierde su ataque, solo sale un poco después.

// Una vez por cuadro, antes de mover a los enemigos: cuenta los que están avisando y reparte los turnos
// que quedan entre los que pidieron en el cuadro anterior, del que más lleva esperando al que menos
function repartirTurnos(escena) {
  const tope = CONFIG.MULTITUD.AVISOS_JUNTOS;
  const t = escena.turnosAtaque || (escena.turnosAtaque = { libres: [0, 0], fila: [] });
  t.libres[0] = t.libres[1] = tope;
  if (!(tope > 0)) { t.fila.length = 0; return; }
  const enemigos = escena.enemigos.getChildren();
  for (let i = 0; i < enemigos.length; i++) {
    const e = enemigos[i];
    e.turnoListo = false; // solo vale para el cuadro siguiente al que pidió
    if (!e.conTurno) continue;
    if (e.estado === 'avisar') t.libres[e.turnoPerro]--;
    else e.conTurno = false; // ya atacó, o lo empujaron o aturdieron
  }
  t.fila.sort((a, b) => a.turnoDesde - b.turnoDesde);
  for (let i = 0; i < t.fila.length; i++) {
    const e = t.fila[i];
    e.turnoListo = e.active && t.libres[e.turnoPerro] > 0;
    if (e.turnoListo) t.libres[e.turnoPerro]--;
  }
  t.fila.length = 0;
}

// La llama cada enemigo común cuando ya puede atacar. true = que empiece a avisar;
// false = todavía no: sigue persiguiendo y vuelve a preguntar en el cuadro siguiente
function pedirTurno(escena, enemigo, perro) {
  if (!(CONFIG.MULTITUD.AVISOS_JUNTOS > 0)) return true;
  const t = escena.turnosAtaque;
  const ahora = escena.tiempoSobrevivido;
  const cual = escena.jugador2 && perro === escena.perrosCoop[1] ? 1 : 0; // cooperativo: cada perro tiene su cuenta
  const listo = enemigo.turnoListo && enemigo.turnoPerro === cual;
  enemigo.turnoListo = false;
  enemigo.turnoPerro = cual;
  if (listo || t.libres[cual] > 0) {
    if (!listo) t.libres[cual]--;
    enemigo.conTurno = true;
    enemigo.turnoDesde = 0;
    return true;
  }
  if (!enemigo.turnoDesde) enemigo.turnoDesde = ahora;
  t.fila.push(enemigo);
  return false;
}

// Una vez por cuadro, cuando todos los enemigos ya eligieron su velocidad (GameScene.update)
function separarEnemigos(escena, delta) {
  const C = CONFIG.MULTITUD;
  const m = escena.multitud;
  if (!m || !C.ACTIVO || !(delta > 0)) return;
  const enemigos = escena.enemigos.getChildren();
  const n = Math.min(enemigos.length, m.n);
  const ahora = escena.tiempoSobrevivido;
  const { cols, filas, cabeza, sig, casilla, clase, vecinos, x, y, r, vx, vy, rx, ry, sx, sy } = m;
  // La física va a 60 pasos por segundo: según la pantalla, en un cuadro puede haber 0, 1 o 2.
  // Lo que se movieron desde el cuadro pasado lo hicieron en los pasos de ese cuadro.
  const mundo = escena.physics.world;
  const porSegundo = m.pasosAntes > 0 ? mundo.fps / m.pasosAntes : 0;
  m.pasosAntes = mundo.stepsLastFrame;
  m.rigidez = C.RIGIDEZ * Math.min(1, 17.5 / delta); // en un equipo lento cada cuadro dura más: con toda la fuerza rebotaban

  cabeza.fill(-1);
  for (let i = 0; i < n; i++) {
    const e = enemigos[i];
    const v = e.body.velocity;
    x[i] = e.x; y[i] = e.y; r[i] = e.radio;
    vx[i] = v.x; vy[i] = v.y;
    sx[i] = 0; sy[i] = 0; vecinos[i] = 0;
    clase[i] = claseEnMultitud(escena, e, ahora);
    m.suelto[i] = e.apretado ? Math.max(0, 1 - e.apretado / C.RODEAR_VECINOS) : 1; // apretado en el montón, espera quieto en vez de buscar lado
    // Velocidad que de verdad llevó en el último cuadro (quieto si algo lo frenó)
    if (e.multitudX === undefined) { e.multitudX = e.x; e.multitudY = e.y; e.empujeX = 0; e.empujeY = 0; e.apretado = 0; e.avanceX = v.x; e.avanceY = v.y; e.rapidez = e.velocidad; }
    if (porSegundo > 0) { // sin pasos no se movió nadie: vale la velocidad anterior
      e.avanceX = acotar((e.x - e.multitudX) * porSegundo, 700);
      e.avanceY = acotar((e.y - e.multitudY) * porSegundo, 700);
    }
    rx[i] = e.avanceX;
    ry[i] = e.avanceY;
    e.multitudX = e.x; e.multitudY = e.y;
    const c = Phaser.Math.Clamp(Math.floor(e.x / MULTITUD_CASILLA), 0, cols - 1);
    const f = Phaser.Math.Clamp(Math.floor(e.y / MULTITUD_CASILLA), 0, filas - 1);
    casilla[i] = f * cols + c;
    sig[i] = cabeza[casilla[i]];
    cabeza[casilla[i]] = i;
  }

  // Cada par se revisa una sola vez: los de la misma casilla y los de 4 de las 8 vecinas
  for (let i = 0; i < n; i++) {
    const k = casilla[i];
    const c = k % cols;
    for (let j = sig[i]; j >= 0; j = sig[j]) parDeMultitud(m, C, i, j);
    if (c + 1 < cols) for (let j = cabeza[k + 1]; j >= 0; j = sig[j]) parDeMultitud(m, C, i, j);
    const abajo = k + cols;
    if (abajo >= cabeza.length) continue;
    if (c > 0) for (let j = cabeza[abajo - 1]; j >= 0; j = sig[j]) parDeMultitud(m, C, i, j);
    for (let j = cabeza[abajo]; j >= 0; j = sig[j]) parDeMultitud(m, C, i, j);
    if (c + 1 < cols) for (let j = cabeza[abajo + 1]; j >= 0; j = sig[j]) parDeMultitud(m, C, i, j);
  }

  const perros = escena.perrosEnJuego();
  const suave = 1 - Math.pow(1 - C.SUAVIDAD, delta / 16.667);
  for (let i = 0; i < n; i++) {
    const e = enemigos[i];
    e.apretado += (vecinos[i] - e.apretado) * suave * 0.35;
    e.rapidez += (Math.hypot(rx[i], ry[i]) - e.rapidez) * suave * 0.5;
    if (clase[i] === 1 || clase[i] === 3) { e.empujeX = 0; e.empujeY = 0; continue; }
    if (clase[i] === 4) { e.empujeX = 0; e.empujeY = 0; e.body.setVelocity(vx[i], vy[i]); continue; }
    if (clase[i] === 0 && e.estado !== 'morder') espacioDelPerro(m, C, i, perros);
    // Promedio y no suma: con seis vecinos encima, la suma se pasaba de largo y rebotaban
    const reparto = 1 / (1 + C.REPARTIR * Math.max(0, vecinos[i] - 1));
    let px = sx[i] * reparto;
    let py = sy[i] * reparto;
    const largo = Math.hypot(px, py);
    if (largo > C.EMPUJE_MAX) { px *= C.EMPUJE_MAX / largo; py *= C.EMPUJE_MAX / largo; }
    // El empuje cambia de a poco: sin esto tiemblan
    e.empujeX += (px - e.empujeX) * suave;
    e.empujeY += (py - e.empujeY) * suave;
    e.body.setVelocity(vx[i] + e.empujeX, vy[i] + e.empujeY);
  }
}

function parDeMultitud(m, C, i, j) {
  const { x, y, r, clase, vecinos, sx, sy } = m;
  const espacio = (r[i] + r[j]) * C.ESPACIO;
  let dx = x[j] - x[i];
  let dy = y[j] - y[i];
  // Los dibujos son más anchos que altos: a los lados necesitan más lugar que hacia arriba
  const ex = dx / C.ANCHO;
  const d2 = ex * ex + dy * dy;
  if (d2 >= espacio * espacio) return;
  vecinos[i]++;
  vecinos[j]++;
  if (clase[i] === 3 || clase[j] === 3) return;
  const wi = PESO_MULTITUD[clase[i]] * r[j] * r[j]; // el grande casi no se corre por el chico
  const wj = PESO_MULTITUD[clase[j]] * r[i] * r[i];
  let largo = Math.hypot(dx, dy);
  if (largo < 0.5) { dx = Math.cos(i * 2.4); dy = Math.sin(i * 2.4); largo = 1; } // justo encima: cualquiera
  const nx = dx / largo;
  const ny = dy / largo;
  const falta = espacio - Math.sqrt(d2);
  const fuerza = wi + wj > 0 ? falta * m.rigidez / (wi + wj) : 0;
  sx[i] -= nx * fuerza * wi; sy[i] -= ny * fuerza * wi;
  sx[j] += nx * fuerza * wj; sy[j] += ny * fuerza * wj;
  const freno = Math.min(1, falta / (espacio * C.FRENO_EN));
  if (!clase[i]) frenarDetras(m, C, i, j, nx, ny, freno, C.RODEAR * m.suelto[i]);
  else if (clase[i] === 4) frenarDetras(m, C, i, j, nx, ny, freno * C.EMBESTIDA_FRENO, 0);
  if (!clase[j]) frenarDetras(m, C, j, i, -nx, -ny, freno, C.RODEAR * m.suelto[j]);
  else if (clase[j] === 4) frenarDetras(m, C, j, i, -nx, -ny, freno * C.EMBESTIDA_FRENO, 0);
}

// i tiene a j adelante (n apunta hacia j) y va más rápido que él: pierde la velocidad con que
// se le viene encima, y una parte la usa para pasar por el lado
function frenarDetras(m, C, i, j, nx, ny, freno, rodear) {
  const { vx, vy, rx, ry } = m;
  const choca = (vx[i] - rx[j]) * nx + (vy[i] - ry[j]) * ny;
  const hacia = vx[i] * nx + vy[i] * ny;
  if (choca <= 0 || hacia <= 0) return;
  const quita = Math.min(choca, hacia) * freno;
  let lado = vx[i] * -ny + vy[i] * nx;
  lado = Math.abs(lado) < 4 ? (i % 2 ? 1 : -1) : Math.sign(lado); // de frente: la mitad por cada lado
  lado *= quita * rodear;
  vx[i] += -nx * quita - ny * lado;
  vy[i] += -ny * quita + nx * lado;
}

// Alrededor del perro: se quedan tocándolo, no encima
function espacioDelPerro(m, C, i, perros) {
  const { x, y, r, vx, vy, sx, sy } = m;
  for (let k = 0; k < perros.length; k++) {
    const p = perros[k];
    if (p.caido || !p.body) continue;
    const espacio = (p.body.halfWidth + r[i]) * C.CONTACTO_PERRO; // menos de 1: sigue el contacto
    const dx = x[i] - p.x;
    const dy = y[i] - p.y;
    const d = Math.hypot(dx, dy);
    if (d >= espacio || d < 0.5) continue;
    const nx = dx / d;
    const ny = dy / d;
    const hacia = -(vx[i] * nx + vy[i] * ny);
    if (hacia > 0) { vx[i] += nx * hacia; vy[i] += ny * hacia; }
    const f = (espacio - d) * m.rigidez;
    sx[i] += nx * f;
    sy[i] += ny * f;
  }
}

// true si está detenido en el montón (camina en el lugar): se dibuja quieto
function detenidoEnMultitud(e) {
  if (e.apretado === undefined || e.apretado < 1 || e.estado !== 'acercarse') { e.detenido = false; return false; }
  e.detenido = e.rapidez < (e.detenido ? 34 : 18); // dos límites, para que no parpadee entre quieto y caminando
  return e.detenido;
}

// Uno que rodea a otros o a un puesto cambia de lado a cada rato: no se da vuelta más de una vez
// cada GIRO_MS. El que ataca mira siempre hacia donde ataca.
function mirarSinDudar(e, mirabaIzquierda, ahora) {
  if (e.flipX === mirabaIzquierda) return;
  if (e.estado === 'acercarse' && ahora < (e.giroHasta || 0)) e.setFlipX(mirabaIzquierda);
  else e.giroHasta = ahora + CONFIG.MULTITUD.GIRO_MS;
}
