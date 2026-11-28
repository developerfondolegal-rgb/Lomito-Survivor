// ===============================================================
//  LA TERMINAL RENOVADA - FASE 1: DÓNDE VA CADA COSA (v0.62)
//  (archivo nuevo, script clásico)
//
//  generarTerminalNueva() reemplaza a generarTerminal() (src/mapas.js) SOLO en
//  la entrada 'terminal' de MAPAS. Devuelve el mismo tipo de mapa que hoy
//  (mapaVacio de src/mapa.js: centro, inicio, solidos, faroles, basureros,
//  adornos) y además:
//    zonas, entradas, corredores, garitas, escaleras: el plano (los usan v0.63-v0.68)
//    andenesBus: [{ n: 1..16, x, y, ocupado, bus }] (bus = { clave, solido, adorno } o null)
//    calcos:     dibujos que se pintan EN el suelo ({ clave, x, y, angulo?, cuadro? })
//    sombras:    sombras que se hornean en el suelo (igual que la plaza)
//    compuestos: dibujos armados con varias piezas (muros, techos de negocios,
//                filas de asientos...). Los crea tmCrearCompuestos (src/terminal_suelo.js)
//    zonasMini:  rectángulos de suelo para la miniatura de la pantalla de mapas
//    usarCampo:  true = los enemigos usan el "mapa de caminos" (src/mapa.js)
//
//  El plano (TM_PLANO) viene del croquis de Master y ya está revisado: todo el
//  suelo libre queda conectado con el INICIO. Está en px de MUNDO (mapa de
//  5400 x 4200) y sus rectángulos usan la esquina de arriba a la izquierda;
//  los sólidos del juego usan el centro.
//
//  No usa la escena: se puede llamar desde la miniatura (dibujarMiniaturaMapa).
//  Siempre sale igual con la misma CONFIG.MAPA_SEMILLA.
//  Las cantidades (buses, basureros, mugre...) están en src/config.js, MAPAS.terminal.
//  Los dibujos están en src/terminal_arte.js (TM_OBJETOS, TM_CALCOS, TM_BUSES).
// ===============================================================

const TM_PLANO = {  // px de MUNDO, mapa 5400 x 4200. Rectángulos { x, y, w, h } con x, y = esquina de arriba a la izquierda
  ZONAS: {
    vehiculos: { x: 0, y: 0, w: 5400, h: 1560 },
    basuraPiso: { x: 260, y: 60, w: 760, h: 480 },
    descargas: { x: 3650, y: 60, w: 1300, h: 520 },
    anden: { x: 300, y: 1560, w: 4700, h: 300 },
    sombra: { x: 5000, y: 1540, w: 380, h: 340 },
    hall: { x: 0, y: 1860, w: 5400, h: 2340 },
    comedorPiso: { x: 80, y: 3050, w: 1200, h: 1070 },
    tiendaPiso: { x: 4700, y: 1980, w: 640, h: 1000 },
    escalerasPiso: { cx: 2800, cy: 4200, r: 560 },  // medio círculo (la mitad de arriba)
  },
  SOLIDOS: {  // tipo: [[x, y, w, h], ...]
    garita: [[60, 60, 150, 130], [5230, 880, 150, 130]],
    muro: [[260, 60, 760, 30], [260, 60, 30, 480], [990, 60, 30, 480], [260, 510, 500, 30], [900, 510, 120, 30], [4700, 1980, 640, 30], [4700, 2950, 640, 30], [5340, 1980, 30, 1000], [4700, 1980, 30, 400], [4700, 2540, 30, 440]],
    contenedor: [[320, 130, 100, 64], [470, 130, 100, 64], [620, 130, 100, 64], [320, 330, 100, 64]],
    gas: [[1090, 90, 80, 300], [1200, 90, 80, 300]],
    caja: [[3150, 230, 64, 64], [3240, 260, 64, 64]],
    bodega: [[4980, 40, 380, 560]],
    camion: [[4150, 180, 110, 260]],
    pallet: [[3800, 140, 80, 60], [3800, 330, 80, 60], [3950, 420, 80, 60]],
    divisor: [[582, 1300, 36, 260], [852, 1300, 36, 260], [1122, 1300, 36, 260], [1392, 1300, 36, 260], [1662, 1300, 36, 260], [1932, 1300, 36, 260], [2202, 1300, 36, 260], [2472, 1300, 36, 260], [2742, 1300, 36, 260], [3012, 1300, 36, 260], [3282, 1300, 36, 260], [3552, 1300, 36, 260], [3822, 1300, 36, 260], [4092, 1300, 36, 260], [4362, 1300, 36, 260], [4632, 1300, 36, 260], [4902, 1300, 36, 260]],
    pilar: [[552, 1800, 36, 36], [1092, 1800, 36, 36], [1632, 1800, 36, 36], [2172, 1800, 36, 36], [2712, 1800, 36, 36], [3252, 1800, 36, 36], [3792, 1800, 36, 36], [4332, 1800, 36, 36], [4872, 1800, 36, 36]],
    boleteria: [[1880, 1880, 140, 90]],  // la caja bajo los andenes 5-6: ES la boletería (Master lo confirmó)
    banca: [[5040, 1700, 300, 30], [5040, 1790, 300, 30], [861, 1640, 180, 30], [1671, 1640, 180, 30], [2481, 1640, 180, 30], [3291, 1640, 180, 30], [4101, 1640, 180, 30]],
    negocio: [[80, 1980, 820, 520], [3680, 1980, 880, 640], [3400, 3250, 950, 820]],
    cajero: [[910, 2180, 50, 70], [3560, 2050, 50, 70]],
    asientos: [[1450, 2120, 800, 50], [1450, 2350, 800, 50], [1450, 2580, 800, 50], [2550, 2120, 800, 50], [2550, 2350, 800, 50], [2550, 2580, 800, 50], [1450, 3250, 800, 50], [1450, 3480, 800, 50]],
    gondola: [[4860, 2120, 380, 40], [4860, 2320, 380, 40], [4860, 2520, 380, 40], [4860, 2720, 380, 40]],
    meson: [[80, 3050, 40, 1070]],
    mesa: [[300, 3200, 96, 64], [300, 3480, 96, 64], [300, 3760, 96, 64], [540, 3200, 96, 64], [540, 3480, 96, 64], [540, 3760, 96, 64], [780, 3200, 96, 64], [780, 3480, 96, 64], [780, 3760, 96, 64], [1020, 3200, 96, 64], [1020, 3480, 96, 64], [1020, 3760, 96, 64]],
    escalera: [[2600, 3760, 110, 440], [2890, 3760, 110, 440]],
    baranda: [[2480, 3740, 40, 460], [3080, 3740, 40, 460]],
  },
  ANDENES_X: [735, 1005, 1275, 1545, 1815, 2085, 2355, 2625, 2895, 3165, 3435, 3705, 3975, 4245, 4515, 4785],  // centro X de los andenes 1..16 (divisores en x = 600 + i*270)
  BUS_Y: 1420,          // centro Y de un bus estacionado (bus de 90 x 240, trompa hacia el andén)
  CARRIL_Y: 1150, SALIDA_Y: 720, VIA_SALIDA_X: 2350,  // carril de maniobra, carril de salida (al este) y vía que los une
  ENTRADA_BUS_NORTE: [[1650, -260], [1650, 600], [1700, 900], [1800, 1150]],  // entra por arriba y baja al carril
  ENTRADA_BUS_PONIENTE: [[-260, 1150]],  // entra por la izquierda directo al carril
  INICIO: { x: 2400, y: 2900 },
  ENTRADAS: { escaleras: { x: 2800, y: 3720 }, poniente: { x: 40, y: 2850 }, oriente: { x: 5360, y: 3120 } },  // por aquí entran los fumones
  CORREDORES: { v1: 1290, v2: 2400, v3: 3470, h2: 2830, h3: 3640, inicioY: 1760, orienteX: 4600 },  // pasillos del hall revisados con ANCHO 170: v = centro X (vertical, desde inicioY hasta h2), h = centro Y; al acceso oriente se llega por x = orienteX
  PUERTAS: { basura: { x: 760, y: 510, w: 140, h: 30 }, tienda: { x: 4700, y: 2380, w: 30, h: 160 } },
  GARITAS: { noroeste: { x: 135, y: 125, puerta: { x: 135, y: 215 } }, este: { x: 5305, y: 945, puerta: { x: 5200, y: 1040 } } }
};

// Ancho de los pasillos del hall (el plano se revisó con este ancho: CORREDORES)
const TM_CORREDOR_ANCHO = 170;

// Dibujo de cada tipo de sólido del plano (TM_OBJETOS de src/terminal_arte.js)
//  repetir: 'recortar' = el dibujo empalma solo y se repite hasta llenar el rectángulo (muro, techo, asientos...)
//           'copias'   = el dibujo no empalma: se ponen copias enteras repartidas a lo largo (bancas)
const TM_DIBUJO_SOLIDO = {
  garita: { clave: 'tm_garita' },
  muro: { clave: 'tm_muro', repetir: 'recortar' },
  contenedor: { clave: 'tm_contenedor' },
  gas: { clave: 'tm_gas' },
  caja: { clave: 'tm_caja' },
  pallet: { clave: 'tm_pallet' },
  bodega: { clave: 'tm_bodega' },
  camion: { clave: 'tm_camion' },
  divisor: { clave: 'tm_divisor' },
  pilar: { clave: 'tm_pilar' },
  boleteria: { clave: 'tm_boleteria' },  // la caja bajo los andenes 5-6 ES la boletería (Master lo confirmó)
  banca: { clave: 'tm_banca_espera', repetir: 'copias' },
  cajero: { clave: 'tm_cajero' },
  asientos: { clave: 'tm_asientos', repetir: 'recortar' },
  gondola: { clave: 'tm_gondola', repetir: 'recortar' },
  meson: { clave: 'tm_meson', repetir: 'recortar' },
  mesa: { clave: 'tm_mesa' },
  escalera: { clave: 'tm_escalera' },
  baranda: { clave: 'tm_baranda', repetir: 'recortar' }
  // negocio: techo (tm_techo) + fachadas (tm_fachada_*), ver tmPonerNegocio
};
const TM_FACHADAS = ['tm_fachada_kiosko', 'tm_fachada_farmacia', 'tm_fachada_encomiendas', 'tm_fachada_comida', 'tm_fachada_boletos'];

// Tamaño (px de dibujo) del primer cuadro de un dibujo de TM_OBJETOS / TM_BUSES
function tmTamanoDibujo(clave) {
  const d = tmDefinicion(clave);
  if (!d) return null;
  return { w: d.cuadros[0][0].length, h: d.cuadros[0].length };
}
function tmDefinicion(clave) {
  if (typeof TM_OBJETOS !== 'undefined' && TM_OBJETOS[clave]) return TM_OBJETOS[clave];
  if (typeof TM_BUSES !== 'undefined' && TM_BUSES[clave]) return TM_BUSES[clave];
  if (typeof TM_PATRULLA !== 'undefined' && TM_PATRULLA[clave]) return TM_PATRULLA[clave];
  return null;
}

// Centro de una imagen de "dw x dh" px de dibujo puesta sobre (cx, cy) de mundo, corrido para que
// sus píxeles calcen con los del suelo (múltiplos de ESCALA_PIXEL): así todo se ve pixel perfect.
function tmCentroAjustado(cx, cy, dw, dh) {
  const E = ESCALA_PIXEL;
  return { x: Math.round((cx - dw * E / 2) / E) * E + dw * E / 2, y: Math.round((cy - dh * E / 2) / E) * E + dh * E / 2 };
}

// Sombra horneada de un dibujo (si tiene), en el formato de la plaza
function tmSombra(mapa, clave, x, y) {
  const d = tmDefinicion(clave);
  if (d && d.sombra) mapa.sombras.push({ x, y, dx: d.sombra.dx, dy: d.sombra.dy, rx: d.sombra.rx, ry: d.sombra.ry, fuerza: d.sombra.fuerza });
}

// Pone el dibujo de un sólido del plano. r = { x, y, w, h } (esquina), en px de mundo.
function tmDibujarSolido(mapa, tipo, r, cuadro) {
  const E = ESCALA_PIXEL;
  const dib = TM_DIBUJO_SOLIDO[tipo];
  const tam = dib && tmTamanoDibujo(dib.clave);
  if (!tam) return;
  const def = tmDefinicion(dib.clave);
  const prof = def.profundidad === undefined ? 2 : def.profundidad;
  const tw = Math.round(r.w / E), th = Math.round(r.h / E);   // tamaño del rectángulo en px de dibujo
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  if (!dib.repetir || (Math.abs(tw - tam.w) <= 1 && Math.abs(th - tam.h) <= 1)) {
    const c = tmCentroAjustado(cx, cy, tam.w, tam.h);
    mapa.adornos.push({ tipo, clave: dib.clave, cuadro: cuadro || 0, x: c.x, y: c.y, profundidad: prof });
    tmSombra(mapa, dib.clave, c.x, c.y);
    return;
  }
  // Varias piezas en una sola imagen (tmCrearCompuestos): nunca con escala no entera
  const piezas = [];
  if (dib.repetir === 'recortar') {
    for (let y = 0; y < th; y += tam.h) for (let x = 0; x < tw; x += tam.w) piezas.push({ clave: dib.clave, cuadro: 0, x, y });
  } else {                                  // copias enteras repartidas (se montan un poco si no caben justas)
    const nx = Math.max(1, Math.ceil(tw / tam.w)), ny = Math.max(1, Math.ceil(th / tam.h));
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const x = nx > 1 ? Math.round(i * (tw - tam.w) / (nx - 1)) : Math.round((tw - tam.w) / 2);
        const y = ny > 1 ? Math.round(j * (th - tam.h) / (ny - 1)) : Math.round((th - tam.h) / 2);
        piezas.push({ clave: dib.clave, cuadro: 0, x, y });
      }
    }
  }
  const clave = 'tm_comp_' + dib.clave + '_' + dib.repetir + '_' + tw + 'x' + th;
  if (!mapa.compuestos.some((k) => k.clave === clave)) mapa.compuestos.push({ clave, w: tw, h: th, piezas });
  const c = tmCentroAjustado(cx, cy, tw, th);
  mapa.adornos.push({ tipo, clave, x: c.x, y: c.y, profundidad: prof });
  if (dib.repetir === 'copias') {
    piezas.forEach((p) => tmSombra(mapa, dib.clave, c.x - tw * E / 2 + (p.x + tam.w / 2) * E, c.y - th * E / 2 + (p.y + tam.h / 2) * E));
  }
}

// Negocio: techo de zinc (tm_techo repetido) y fachadas en los lados que miran al hall.
// Las fachadas están dibujadas mirando al sur; en los otros lados van giradas.
function tmPonerNegocio(mapa, r, indice, rnd) {
  const E = ESCALA_PIXEL;
  const techo = tmTamanoDibujo('tm_techo');
  const fach = tmTamanoDibujo(TM_FACHADAS[0]);
  if (!techo || !fach) return;
  const tw = Math.round(r.w / E), th = Math.round(r.h / E);
  const piezas = [];
  for (let y = 0; y < th; y += techo.h) for (let x = 0; x < tw; x += techo.w) piezas.push({ clave: 'tm_techo', cuadro: 0, x, y });
  const hall = TM_PLANO.ZONAS.hall;
  const minimo = CONFIG.MAPAS.terminal.FACHADA_HUECO_MIN;
  const otros = mapa.solidos.filter((s) => s.tipo !== 'negocio');
  // ¿El lado mira al hall? Hay espacio entre el lado y el borde del mapa (o el andén),
  // y justo afuera no hay otro sólido.
  const fuera = 40;
  const mira = (hueco, x, y) => hueco >= minimo && puntoLibre(otros, x, y, 4, true);
  const lados = [   // angulo: cuánto se gira la fachada (dibujada mirando al sur)
    { angulo: 0, largo: tw, mira: mira(CONFIG.MAPA_ALTO - (r.y + r.h), r.x + r.w / 2, r.y + r.h + fuera) },  // sur
    { angulo: 180, largo: tw, mira: mira(r.y - hall.y, r.x + r.w / 2, r.y - fuera) },                       // norte
    { angulo: 270, largo: th, mira: mira(CONFIG.MAPA_ANCHO - (r.x + r.w), r.x + r.w + fuera, r.y + r.h / 2) }, // este
    { angulo: 90, largo: th, mira: mira(r.x, r.x - fuera, r.y + r.h / 2) }                                  // oeste
  ];
  let anterior = null;
  lados.forEach((l) => {
    if (!l.mira) return;
    const libre = l.largo - fach.h * 2;          // deja las esquinas libres (ahí llega la fachada del otro lado)
    const n = Math.floor(libre / fach.w);
    if (n < 1) return;
    const hueco = (libre - n * fach.w) / (n + 1);
    for (let i = 0; i < n; i++) {
      let clave;
      do { clave = rnd.pick(TM_FACHADAS); } while (clave === anterior);   // sin dos iguales seguidas
      anterior = clave;
      const a = Math.round(fach.h + hueco + i * (fach.w + hueco));        // a lo largo del lado
      // esquina de arriba a la izquierda de la pieza ya girada (en px de dibujo del negocio)
      let x, y;
      if (l.angulo === 0) { x = a; y = th - fach.h; }
      else if (l.angulo === 180) { x = tw - a - fach.w; y = 0; }
      else if (l.angulo === 270) { x = tw - fach.h; y = th - a - fach.w; }
      else { x = 0; y = a; }
      piezas.push({ clave, cuadro: 0, x, y, angulo: l.angulo });
    }
  });
  const clave = 'tm_negocio_' + indice;
  mapa.compuestos.push({ clave, w: tw, h: th, piezas });
  const c = tmCentroAjustado(r.x + r.w / 2, r.y + r.h / 2, tw, th);
  const def = tmDefinicion('tm_techo');
  mapa.adornos.push({ tipo: 'negocio', clave, x: c.x, y: c.y, profundidad: def.profundidad === undefined ? 2 : def.profundidad });
}

// ¿El rectángulo de un calco (centro x, y; dibujo w x h) queda libre de todo sólido?
function tmCalcoLibre(mapa, w, h, x, y, angulo, holgura) {
  const E = ESCALA_PIXEL, g = holgura || 0;
  const vertical = Math.round((angulo || 0) / 90) % 2 !== 0;
  const hw = (vertical ? h : w) * E / 2 + g, hh = (vertical ? w : h) * E / 2 + g;
  for (const s of mapa.solidos) {
    const sw = s.forma === 'circulo' ? s.r : s.w / 2, sh = s.forma === 'circulo' ? s.r : s.h / 2;
    if (Math.abs(x - s.x) < hw + sw && Math.abs(y - s.y) < hh + sh) return false;
  }
  return x - hw >= 0 && y - hh >= 0 && x + hw <= CONFIG.MAPA_ANCHO && y + hh <= CONFIG.MAPA_ALTO;
}

// ¿(x, y) está dentro del rectángulo r (con margen m hacia adentro)?
function tmDentro(r, x, y, m) {
  const k = m || 0;
  return x >= r.x + k && x <= r.x + r.w - k && y >= r.y + k && y <= r.y + r.h - k;
}

// ¿(x, y) cae en un pasillo revisado del hall (ancho TM_CORREDOR_ANCHO + m)?
function tmEnCorredor(x, y, m) {
  const C = TM_PLANO.CORREDORES, a = TM_CORREDOR_ANCHO / 2 + (m || 0);
  if ([C.v1, C.v2, C.v3].some((v) => Math.abs(x - v) < a && y > C.inicioY - a && y < C.h2 + a)) return true;
  if ([C.h2, C.h3].some((h) => Math.abs(y - h) < a)) return true;
  if (Math.abs(x - C.orienteX) < a && y > C.h2 - a) return true;
  return false;
}

function generarTerminalNueva() {
  const cfg = CONFIG.MAPAS.terminal;
  const P = TM_PLANO, Z = P.ZONAS, M = cfg.MUGRE;
  const E = ESCALA_PIXEL;
  const rnd = new Phaser.Math.RandomDataGenerator([String(CONFIG.MAPA_SEMILLA) + '_terminal']);
  const A = cfg.ANCHO, H = cfg.ALTO;
  const mapa = mapaVacio(A / 2, H / 2, { x: P.INICIO.x, y: P.INICIO.y });
  mapa.sombras = []; mapa.calcos = []; mapa.compuestos = [];
  mapa.zonas = Z;
  mapa.entradas = P.ENTRADAS;
  mapa.corredores = P.CORREDORES;
  mapa.garitas = P.GARITAS;
  mapa.escaleras = { piso: Z.escalerasPiso, tramos: P.SOLIDOS.escalera.map((r) => ({ x: r[0], y: r[1], w: r[2], h: r[3] })), entrada: P.ENTRADAS.escaleras };
  mapa.usarCampo = true;

  // Suelo para la miniatura (mismo orden de capas que el suelo de verdad)
  const zr = (tipo, r) => ({ tipo, x: r.x, y: r.y, w: r.w, h: r.h });
  mapa.zonasMini = [
    zr('asfalto', Z.vehiculos), zr('descargas', Z.descargas), zr('basuraPiso', Z.basuraPiso),
    zr('anden', { x: 0, y: Z.anden.y, w: A, h: Z.anden.h }), zr('sombra', Z.sombra), zr('hall', Z.hall),
    zr('comedor', Z.comedorPiso), zr('tienda', Z.tiendaPiso)
  ];
  const ep = Z.escalerasPiso;
  for (let k = 0; k < 8; k++) {           // el medio círculo de las escaleras, en franjas
    const y0 = ep.cy - ep.r + k * ep.r / 8, yc = y0 + ep.r / 16;
    const media = Math.sqrt(Math.max(0, ep.r * ep.r - (ep.cy - yc) * (ep.cy - yc)));
    mapa.zonasMini.push({ tipo: 'escaleras', x: ep.cx - media, y: y0, w: media * 2, h: ep.r / 8 });
  }

  // 1) Sólidos del plano, cada uno con su dibujo
  Object.keys(P.SOLIDOS).forEach((tipo) => {
    P.SOLIDOS[tipo].forEach((q, i) => {
      const r = { x: q[0], y: q[1], w: q[2], h: q[3] };
      mapa.solidos.push({ forma: 'rect', x: r.x + r.w / 2, y: r.y + r.h / 2, w: r.w, h: r.h, tipo });
      if (tipo === 'negocio') tmPonerNegocio(mapa, r, i, rnd);
      else tmDibujarSolido(mapa, tipo, r, tipo === 'contenedor' ? i % 2 : 0);   // contenedor: 0 verde / 1 azul, alternando
    });
  });

  // 2) Buses estacionados: BUSES_ESTACIONADOS de los 16 andenes (la trompa mirando al andén)
  const buses = typeof TM_BUSES !== 'undefined' ? Object.keys(TM_BUSES).length : 4;
  const ocupados = rnd.shuffle(P.ANDENES_X.map((x, i) => i)).slice(0, cfg.BUSES_ESTACIONADOS);
  const tamBus = tmTamanoDibujo('tm_bus_0') || { w: 30, h: 80 };
  mapa.andenesBus = P.ANDENES_X.map((x, i) => {
    const anden = { n: i + 1, x, y: P.BUS_Y, ocupado: false, bus: null };
    if (ocupados.indexOf(i) < 0) return anden;
    const solido = { forma: 'rect', x, y: P.BUS_Y, w: tamBus.w * E, h: tamBus.h * E, tipo: 'bus', sinCampo: true };
    const clave = 'tm_bus_' + rnd.between(0, buses - 1);
    const c = tmCentroAjustado(x, P.BUS_Y, tamBus.w, tamBus.h);
    const adorno = { tipo: 'bus', clave, cuadro: 0, x: c.x, y: c.y, angulo: 180, profundidad: 2 };
    mapa.solidos.push(solido);
    mapa.adornos.push(adorno);
    tmSombra(mapa, clave, c.x, c.y);
    anden.ocupado = true;
    anden.bus = { clave, solido, adorno };
    return anden;
  });

  const lejosDe = (lista, x, y, d) => lista.every((q) => Math.hypot(x - q.x, y - q.y) > d);
  const puntosClave = [P.INICIO, P.ENTRADAS.escaleras, P.ENTRADAS.poniente, P.ENTRADAS.oriente,
    { x: P.PUERTAS.basura.x + P.PUERTAS.basura.w / 2, y: P.PUERTAS.basura.y + P.PUERTAS.basura.h / 2 },
    { x: P.PUERTAS.tienda.x + P.PUERTAS.tienda.w / 2, y: P.PUERTAS.tienda.y + P.PUERTAS.tienda.h / 2 },
    P.GARITAS.noroeste.puerta, P.GARITAS.este.puerta];

  // 3) Basureros: al lado de las bancas del andén, de las filas de asientos y de los negocios.
  //    Van pegados a su mueble (no dejan rendijas) y lejos de todo lo demás (no cierran pasillos).
  const R = CHOQUE_BASURERO;
  const candidatos = [];
  const sol = (tipo) => mapa.solidos.filter((s) => s.tipo === tipo);
  sol('banca').forEach((b) => [-1, 1].forEach((l) => candidatos.push({ x: b.x + l * (b.w / 2 + cfg.BASURERO_PEGADO), y: b.y, junto: b })));
  sol('asientos').forEach((b) => [-1, 1].forEach((l) => candidatos.push({ x: b.x + l * (b.w / 2 + cfg.BASURERO_PEGADO), y: b.y, junto: b })));
  sol('negocio').forEach((b) => {
    for (let t = 0.2; t < 0.9; t += 0.3) {
      candidatos.push({ x: b.x - b.w / 2 + b.w * t, y: b.y + b.h / 2 + cfg.BASURERO_PEGADO, junto: b });
      candidatos.push({ x: b.x - b.w / 2 + b.w * t, y: b.y - b.h / 2 - cfg.BASURERO_PEGADO, junto: b });
      candidatos.push({ x: b.x - b.w / 2 - cfg.BASURERO_PEGADO, y: b.y - b.h / 2 + b.h * t, junto: b });
      candidatos.push({ x: b.x + b.w / 2 + cfg.BASURERO_PEGADO, y: b.y - b.h / 2 + b.h * t, junto: b });
    }
  });
  rnd.shuffle(candidatos).forEach((c) => {
    if (mapa.basureros.length >= cfg.BASUREROS) return;
    if (!tmDentro(Z.hall, c.x, c.y, 30) && !tmDentro(Z.anden, c.x, c.y, 30) && !tmDentro(Z.sombra, c.x, c.y, 20)) return;
    if (tmEnCorredor(c.x, c.y, R + 10)) return;
    if (!lejosDe(puntosClave, c.x, c.y, cfg.BASURERO_LEJOS) || !lejosDe(mapa.basureros, c.x, c.y, cfg.BASURERO_LEJOS)) return;
    if (!puntoLibre(mapa.solidos.filter((s) => s !== c.junto), c.x, c.y, R + cfg.BASURERO_HOLGURA)) return;
    if (!puntoLibre([c.junto], c.x, c.y, R + 4)) return;
    const p = tmCentroAjustado(c.x, c.y, 9, 10);
    mapa.solidos.push({ forma: 'circulo', x: c.x, y: c.y, r: R, tipo: 'basurero' });
    mapa.basureros.push({ x: c.x, y: c.y });
    mapa.adornos.push({ tipo: 'basurero', clave: 'tm_basurero', x: p.x, y: p.y, profundidad: 2 });
    tmSombra(mapa, 'tm_basurero', p.x, p.y);
  });
  // Los 4 contenedores de la sala de basura también sueltan comida, y más seguido (hay comida, pero en la basura)
  sol('contenedor').forEach((s) => mapa.basureros.push({ x: s.x, y: s.y + s.h / 2 + cfg.BASURERO_PEGADO, rapido: true }));
  mapa.basureroRapidoMs = cfg.BASURA_COMIDA_CADA_MS;

  // 4) Luces (plaza.faroles: la luz que abre la oscuridad), cada una con su dibujo
  const luz = (x, y, clave, cuadro) => {
    const t = tmTamanoDibujo(clave);
    const p = t ? tmCentroAjustado(x, y, t.w, t.h) : { x, y };
    const def = tmDefinicion(clave);
    mapa.faroles.push({ x, y });
    if (t) mapa.adornos.push({ tipo: 'luz', clave, cuadro: cuadro || 0, x: p.x, y: p.y, profundidad: def.profundidad === undefined ? 12 : def.profundidad });
  };
  const ponerLuz = (x, y, clave) => {     // corre la luz un poco si cae dentro de un sólido
    for (const d of [0, 40, -40, 80, -80, 140, -140, 200, -200]) {
      if (x + d < 20 || x + d > A - 20) continue;
      if (puntoLibre(mapa.solidos, x + d, y, 8, true)) { luz(x + d, y, clave); return; }
    }
  };
  const F = cfg.FLUORESCENTE_CADA;
  for (let x = Z.anden.x + F / 2; x < Z.anden.x + Z.anden.w; x += F) ponerLuz(x, cfg.LUZ_ANDEN_Y, 'tm_fluorescente');
  [cfg.LUZ_HALL_Y, P.CORREDORES.h2, P.CORREDORES.h3].forEach((y) => {
    for (let x = F / 2; x < A; x += F) ponerLuz(x, y, 'tm_fluorescente');
  });
  cfg.FOCO_FILAS_Y.forEach((y) => {
    for (let x = cfg.FOCO_CADA / 2; x < A; x += cfg.FOCO_CADA) ponerLuz(x, y, 'tm_foco');
  });
  Object.keys(P.GARITAS).forEach((k) => luz(P.GARITAS[k].puerta.x, P.GARITAS[k].puerta.y, 'tm_foco'));
  P.ANDENES_X.forEach((x, i) => { if (i % cfg.PANTALLA_CADA === 1) ponerLuz(x, cfg.PANTALLA_Y, 'tm_pantalla'); });

  // 5) Mugre del suelo (calcos), siempre fuera de los sólidos
  const tamCalco = (clave) => {
    const d = typeof TM_CALCOS !== 'undefined' && TM_CALCOS[clave];
    return d ? { w: d.cuadros[0][0].length, h: d.cuadros[0].length, n: d.cuadros.length } : null;
  };
  const calco = (clave, x, y, angulo, holgura) => {
    const t = tamCalco(clave);
    if (!t || !tmCalcoLibre(mapa, t.w, t.h, x, y, angulo, holgura)) return false;
    const c = { clave, x: Math.round(x), y: Math.round(y) };
    if (angulo) c.angulo = angulo;
    if (t.n > 1) c.cuadro = rnd.between(0, t.n - 1);
    mapa.calcos.push(c);
    return true;
  };
  const enRect = (r, m) => ({ x: rnd.between(r.x + m, r.x + r.w - m), y: rnd.between(r.y + m, r.y + r.h - m) });
  const repetir = (n, intentar) => { for (let k = 0, puestos = 0; k < n * 40 && puestos < n; k++) if (intentar()) puestos++; };
  const orines = ['orin_0', 'orin_1', 'orin_2', 'orin_3'];
  // Al pie de un sólido: justo al lado de uno de sus bordes
  const alPie = (s, m) => {
    const lado = rnd.between(0, 3);
    const hw = s.w / 2 + m, hh = s.h / 2 + m;
    if (lado === 0) return { x: s.x + rnd.between(-s.w / 2, s.w / 2), y: s.y + hh };
    if (lado === 1) return { x: s.x + rnd.between(-s.w / 2, s.w / 2), y: s.y - hh };
    if (lado === 2) return { x: s.x + hw, y: s.y + rnd.between(-s.h / 2, s.h / 2) };
    return { x: s.x - hw, y: s.y + rnd.between(-s.h / 2, s.h / 2) };
  };
  const esquina = (s, m) => ({ x: s.x + rnd.pick([-1, 1]) * (s.w / 2 + m), y: s.y + rnd.pick([-1, 1]) * (s.h / 2 + m) });
  const veredaAnden = { x: 0, y: Z.anden.y, w: A, h: Z.anden.h };
  const anclasAnden = sol('pilar').concat(sol('divisor'), sol('banca'), sol('boleteria'));
  const anclasHall = sol('negocio').concat(sol('muro').filter((s) => s.y > Z.hall.y), sol('cajero'), sol('baranda'), sol('meson'));

  // orín seco: andén y vereda (al pie de pilares, divisores, esquinas de muros y negocios, borde del hall)
  repetir(M.ORIN_ANDEN, () => {
    const clave = rnd.pick(orines), t = tamCalco(clave);
    const m = Math.max(t.w, t.h) * E / 2 + rnd.between(2, 10);
    const tirada = rnd.frac();
    let p;
    if (tirada < 0.55) p = alPie(rnd.pick(anclasAnden), m);
    else if (tirada < 0.75) p = esquina(rnd.pick(anclasHall), m);
    else if (tirada < 0.85) p = { x: rnd.between(Z.hall.x + 20, Z.hall.x + Z.hall.w - 20), y: Z.hall.y + m };  // borde del hall
    else p = enRect(veredaAnden, 30);
    if (!tmDentro(veredaAnden, p.x, p.y) && !tmDentro(Z.hall, p.x, p.y) && !tmDentro(Z.sombra, p.x, p.y)) return false;
    return calco(clave, p.x, p.y, 0, 2);
  });
  // orín seco en los rincones del hall (esquinas de negocios y de las paredes del mapa)
  const rinconesHall = [{ x: 30, y: Z.hall.y + 30 }, { x: A - 30, y: Z.hall.y + 30 }, { x: 30, y: H - 30 }, { x: A - 30, y: H - 30 }];
  repetir(M.ORIN_HALL, () => {
    const clave = rnd.pick(orines), t = tamCalco(clave);
    const m = Math.max(t.w, t.h) * E / 2 + rnd.between(2, 8);
    let p = rnd.frac() < 0.7 ? esquina(rnd.pick(sol('negocio').concat(sol('baranda'), sol('meson'))), m) : rnd.pick(rinconesHall);
    p = { x: p.x + rnd.between(-20, 20), y: p.y + rnd.between(-20, 20) };
    if (!tmDentro(Z.hall, p.x, p.y)) return false;
    return calco(clave, p.x, p.y, 0, 2);
  });

  // líquido de basura: dentro de la sala, y un chorreo que sale por la puerta hacia el carril
  const sala = { x: Z.basuraPiso.x + 30, y: Z.basuraPiso.y + 30, w: Z.basuraPiso.w - 60, h: Z.basuraPiso.h - 60 };
  const liquidos = ['basura_0', 'basura_1', 'basura_2'];
  repetir(M.BASURA_LIQUIDO, () => { const p = enRect(sala, 20); return calco(rnd.pick(liquidos), p.x, p.y, 0, 1); });
  const pb = P.PUERTAS.basura;
  for (let k = 0, x = pb.x + pb.w / 2; k < M.BASURA_CHORREO; k++) {
    const y = pb.y + pb.h + 30 + k * (P.CARRIL_Y - 80 - pb.y - pb.h) / Math.max(1, M.BASURA_CHORREO - 1);
    x += rnd.between(-18, 18);
    calco(liquidos[Math.max(0, 2 - Math.floor(k * 3 / M.BASURA_CHORREO))], x, y, 0, 1);   // se angosta al alejarse
  }
  // bolsas de basura (sin choque): dentro de la sala y afuera, junto a la puerta
  const bolsa = (x, y) => {
    const t = tmTamanoDibujo('tm_bolsa_0');
    if (!t || !tmCalcoLibre(mapa, t.w, t.h, x, y, 0, 2)) return false;
    const clave = 'tm_bolsa_' + rnd.between(0, 2);
    const p = tmCentroAjustado(x, y, t.w, t.h);
    mapa.adornos.push({ tipo: 'bolsa', clave, x: p.x, y: p.y, angulo: rnd.pick([0, 0, 180]), profundidad: 3 });
    tmSombra(mapa, clave, p.x, p.y);
    return true;
  };
  repetir(M.BOLSAS_DENTRO, () => { const p = enRect(sala, 10); return bolsa(p.x, p.y); });
  repetir(M.BOLSAS_FUERA, () => bolsa(pb.x + rnd.between(-60, pb.w + 60), pb.y + pb.h + rnd.between(20, 90)));

  // aceite: descargas, carril de maniobra y frente a cada andén
  const aceites = ['aceite_0', 'aceite_1', 'aceite_2'];
  repetir(M.ACEITE_DESCARGAS, () => { const p = enRect(Z.descargas, 20); return calco(rnd.pick(aceites), p.x, p.y, 0, 2); });
  const enAndenes = P.ANDENES_X.length;
  repetir(Math.max(0, M.ACEITE_CARRIL - enAndenes), () => calco(rnd.pick(aceites), rnd.between(60, A - 60), P.CARRIL_Y + rnd.between(-60, 60), 0, 2));
  P.ANDENES_X.forEach((x) => {
    for (let k = 0; k < 20; k++) if (calco(rnd.pick(aceites), x + rnd.between(-30, 30), rnd.between(P.CARRIL_Y + 70, P.BUS_Y + 100), 0, 2)) break;
  });

  // colillas y chicles: andén y hall
  repetir(M.COLILLAS, () => {
    const p = rnd.frac() < 0.35 ? enRect(veredaAnden, 10) : enRect(Z.hall, 10);
    return calco(rnd.frac() < 0.6 ? 'colillas' : 'chicles', p.x, p.y, 0, 1);
  });

  // marcas de neumático: en las curvas de la entrada norte y frente a cada andén (los buses entran en reversa)
  const en = P.ENTRADA_BUS_NORTE;
  for (let i = 1; i < en.length; i++) {
    const vertical = Math.abs(en[i][1] - en[i - 1][1]) > Math.abs(en[i][0] - en[i - 1][0]);
    calco(i % 2 ? 'neumatico_0' : 'neumatico_1', en[i][0], Math.max(40, en[i][1]), vertical ? 90 : 0, 1);
  }
  P.ANDENES_X.forEach((x, i) => {
    for (let k = 0; k < 10; k++) if (calco(i % 2 ? 'neumatico_0' : 'neumatico_1', x + rnd.between(-20, 20), P.CARRIL_Y + rnd.between(30, 110), 90, 1)) break;
  });

  // números de cada andén (pintados en el andén, frente al bus) y flechas del carril (al este)
  P.ANDENES_X.forEach((x, i) => calco('numero_' + (i + 1), x, cfg.NUMERO_Y, 0, 0));
  for (let x = cfg.FLECHA_CADA / 2; x < A; x += cfg.FLECHA_CADA) calco('flecha', x, P.CARRIL_Y + cfg.FLECHA_DY, 0, 0);
  // rejillas de desagüe en el andén
  repetir(M.REJILLAS, () => calco('rejilla', rnd.between(Z.anden.x + 60, Z.anden.x + Z.anden.w - 60), rnd.between(Z.anden.y + 20, Z.anden.y + Z.anden.h - 20), 0, 4));

  return mapa;
}
