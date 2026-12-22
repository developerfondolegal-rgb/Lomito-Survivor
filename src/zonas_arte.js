// ===============================================================
//  DIBUJO DE LAS ZONAS ESPECIALES (igual en todos los mapas)
//  Cada zona se reconoce por su material y no solo por el color:
//   miedo = niebla con ojos que parpadean · peligro = cinta de advertencia, grietas y vidrios
//   barro = charco con burbujas · segura = cúpula de hexágonos · curación = pasto con flores
//   aguanta (mini desafío) = anillo dorado con 30 marcas que se van llenando
//  Capas de cada una:
//   1. suelo: debajo de los personajes (la noche se abre encima, ver lucesZonas)
//   2. borde: encima de la oscuridad, marca exactamente hasta dónde llega el efecto
//   3. detalles que se mueven (ojos, burbujas, cruces) y el cartel con el ícono, arriba
//  Las reglas están en src/zonas.js y src/desafios.js: aquí solo se dibuja.
// ===============================================================

const ZONAS_ARTE = {
  ESCALA: 2,                 // tamaño del pixel (como el resto de los objetos del mundo)
  AVISO_MS: 900,             // La Plaza: cuánto se ve el anillo antes de que la zona aparezca
  FINAL_MS: 6000,            // cuánto antes de irse el borde empieza a vaciarse como un reloj
  DETALLES: 6,               // ojos, burbujas o cruces por zona
  DETALLES_CELULAR: 3
};

// Colores de cada zona, de oscuro a claro. borde = el anillo
const ZONAS_PALETA = {
  miedo:    { suelo: [0x120a2b, 0x21124a, 0x35206e, 0x503392], borde: 0xa678ff, claro: 0xe4d2ff },
  peligro:  { suelo: [0x1c070d, 0x3b0d16, 0x641722, 0x93272d], borde: 0xff4b45, claro: 0xffc0a0 },
  barro:    { suelo: [0x2a160e, 0x472713, 0x6b3e1c, 0x94602c, 0xc58d4c], borde: 0xe89238, claro: 0xffd79a },
  segura:   { suelo: [0x07203a, 0x0c3b61, 0x15608f, 0x3f9fd0], borde: 0x57cdfb, claro: 0xe2f8ff },
  curacion: { suelo: [0x0b2a1c, 0x13492a, 0x23713a, 0x4aa850], borde: 0x63e572, claro: 0xe2ffd8 },
  aguanta:  { suelo: [0x2a1a0c, 0x4e3212, 0x80571b, 0xb98a2c], borde: 0xffc53d, claro: 0xfff0b0 }
};

// Íconos de 16 x 16 (formato de src/sprites.js). Los usan el cartel de la zona y la pausa ("zona_" + id)
const ZONAS_ICONOS = {
  miedo: { colores: { M: 0xb68cff, m: 0x7d55d0, L: 0xe4d2ff }, cuadros: [[
    '.....KKKKKK.....',
    '...KKLLLMMMKK...',
    '..KLLLMMMMMMMK..',
    '..KLLMMMMMMMMK..',
    '.KLLMMMMMMMMMmK.',
    '.KLMKKMMMMKKMmK.',
    '.KLMKKKMMKKKMmK.',
    '.KLMMKKMMKKMMmK.',
    '.KLMMMMMMMMMMmK.',
    '.KLMMMKKKKMMMmK.',
    '.KLMMKKKKKKMMmK.',
    '.KLMMKKKKKKMMmK.',
    '.KLMMMKKKKMMMmK.',
    '.KLMMMMMMMMMmmK.',
    '.KLMKKLMMKKMmmK.',
    '..KK..KKKK..KK..'
  ]] },
  peligro: { colores: { R: 0xff5b4a, r: 0xb8242c, L: 0xffb09a }, cuadros: [[
    '.......KK.......',
    '......KLRK......',
    '......KLRK......',
    '.....KLRRrK.....',
    '.....KLRRrK.....',
    '....KLRWWRrK....',
    '....KLRWWRrK....',
    '...KLRRWWRRrK...',
    '...KLRRWWRRrK...',
    '..KLRRRWWRRRrK..',
    '..KLRRRRRRRRrK..',
    '.KLRRRRWWRRRRrK.',
    '.KLRRRRWWRRRRrK.',
    'KLRRRRRRRRRRRrrK',
    'KrrrrrrrrrrrrrrK',
    '.KKKKKKKKKKKKKK.'
  ]] },
  barro: { colores: { B: 0xd9883a, b: 0x8a5222, L: 0xffd79a, d: 0x5a3216 }, cuadros: [[
    '......KK........',
    '.....KLBK.......',
    '.....KLBK...K...',
    '....KLBBbK.KBK..',
    '....KLBBbK.KBK..',
    '...KLBBBBbKLBbK.',
    '...KLBBBBbKBBbK.',
    '...KBBBBbbKKbK..',
    '....KBbbbK..K...',
    '.....KKKK.......',
    '..KKKKKKKKKKKK..',
    '.KLLBBBBBBBBbbK.',
    'KLBBddBBBBddBbbK',
    'KBBBBBBddBBBBbbK',
    '.KbbbbbbbbbbbbK.',
    '..KKKKKKKKKKKK..'
  ]] },
  segura: { colores: { G: 0x4fc3f7, g: 0x2479b8, L: 0xc9f1ff }, cuadros: [[
    '.......KK.......',
    '..KKKKKLgKKKKK..',
    '.KLLLLLLGGGGGgK.',
    '.KLGGGGGGGGGGgK.',
    '.KLGGGGWWGGGGgK.',
    '.KLGGGGWWGGGGgK.',
    '.KLGGWWWWWWGGgK.',
    '.KLGGWWWWWWGGgK.',
    '.KLGGGGWWGGGGgK.',
    '.KLGGGGWWGGGGgK.',
    '..KLGGGGGGGGgK..',
    '..KLGGGGGGGGgK..',
    '...KLGGGGGGgK...',
    '....KLGGGGgK....',
    '.....KKGgKK.....',
    '.......KK.......'
  ]] },
  curacion: { colores: { G: 0x5fe36a, g: 0x2b9a48, L: 0xd4ffd0 }, cuadros: [[
    '................',
    '..KKKK....KKKK..',
    '.KLLGGK..KGGGgK.',
    'KLLGGGGKKGGGGGgK',
    'KLGGGGGWWGGGGGgK',
    'KLGGGGGWWGGGGGgK',
    'KLGGGWWWWWWGGGgK',
    'KLGGGWWWWWWGGGgK',
    '.KLGGGGWWGGGGgK.',
    '.KLGGGGWWGGGGgK.',
    '..KLGGGGGGGGgK..',
    '...KLGGGGGGgK...',
    '....KLGGGGgK....',
    '.....KLGGgK.....',
    '......KggK......',
    '.......KK.......'
  ]] },
  aguanta: { colores: { A: 0xffc53d, a: 0xb9721e, L: 0xfff0b0 }, cuadros: [[
    '................',
    '....KK....KK....',
    '...KLAK..KLAK...',
    '...KLAK..KLAK...',
    '.K.KAaK..KAaK.K.',
    'KLK.KK.KK.KK.KLK',
    'KLAK.KKLAKK.KLAK',
    'KAaK.KLAAAK.KAaK',
    '.KK.KLAAAAaK.KK.',
    '...KLAAAAAAaK...',
    '..KLAAAAAAAAaK..',
    '..KLAAAAAAAAaK..',
    '..KAAAKKKKAAaK..',
    '...KaaK..KaaK...',
    '....KK....KK....',
    '................'
  ]] }
};

// Cosas que se mueven dentro de la zona: cuadros de una tira, dibujados con letras
const ZONAS_DETALLES = {
  miedo: { colores: { Y: 0xfff2a8, O: 0xff9d45 }, cuadros: [[
    '.KKK....KKK.', 'KYYYK..KYYYK', 'KYKYYKKYYKYK', 'KYKYYKKYYKYK', '.KOOK..KOOK.', '..KK....KK..'], [
    '............', '.KKK....KKK.', 'KYYYKKKKYYYK', '.KOOK..KOOK.', '..KK....KK..', '............'], [
    '............', '............', '.KKK....KKK.', 'KOOOK..KOOOK', '.KKK....KKK.', '............'] ] },
  barro: { colores: { B: 0x94602c, L: 0xffd79a, d: 0x472713 }, cuadros: [[
    '.........', '.........', '...ddd...', '..dLBBd..', '...ddd...', '.........'], [
    '.........', '...ddd...', '..dLLBd..', '..dLBBd..', '...ddd...', '.........'], [
    '..ddddd..', '.dLLBBBd.', '.dLBBBBd.', '.dBBBBBd.', '..ddddd..', '.........'], [
    '.L.....L.', '....L....', '..B...B..', '.d.BBB.d.', '..ddddd..', '.........'], [
    '.........', '.........', '..BBBBB..', '.B.....B.', '..BBBBB..', '.........'] ] },
  curacion: { colores: { G: 0x8dff8f, L: 0xf0ffe8 }, cuadros: [[
    '..KKK..', '..KLK..', 'KKKLKKK', 'KLLLLGK', 'KKKLKKK', '..KGK..', '..KKK..'] ] },
  segura: { colores: { L: 0xffffff, C: 0x8fe3ff }, cuadros: [[
    '...C...', '...L...', '..CLC..', 'CLLLLLC', '..CLC..', '...L...', '...C...'], [
    '.......', '.......', '...L...', '..LLL..', '...L...', '.......', '.......'] ] },
  peligro: { colores: { L: 0xffffff, R: 0xff8a70 }, cuadros: [[
    '...R...', '...L...', '..RLR..', 'RLLLLLR', '..RLR..', '...L...', '...R...'], [
    '.......', '.......', '...L...', '..LLL..', '...L...', '.......', '.......'] ] }
};

function crearTexturasZonasArte(escena) {
  const crear = (clave, d) => { if (!escena.textures.exists(clave)) crearTexturaPixel(escena, clave, d); };
  Object.keys(ZONAS_ICONOS).forEach((id) => crear('zona_' + id, ZONAS_ICONOS[id]));
  Object.keys(ZONAS_DETALLES).forEach((id) => crear('zona_det_' + id, ZONAS_DETALLES[id]));
}

// ---------------- Pintar pixel por pixel ----------------

const ZA_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const zaTrama = (x, y) => (ZA_BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// Número fijo entre 0 y 1 para cada punto (siempre el mismo dibujo)
function zaAzar(x, y, s) {
  const n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
// Manchas suaves de tamaño "t"
function zaRuido(x, y, t, s) {
  const X = Math.floor(x / t), Y = Math.floor(y / t);
  const u = x / t - X, v = y / t - Y;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const p = (i, j) => zaAzar(X + i, Y + j, s);
  return (p(0, 0) * (1 - a) + p(1, 0) * a) * (1 - b) + (p(0, 1) * (1 - a) + p(1, 1) * a) * b;
}

// Crea la textura llamando a color(dx, dy, d, x, y) -> [0xRRGGBB, alfa] o null
function zaTextura(escena, clave, lado, color) {
  if (escena.textures.exists(clave)) return clave;
  const t = escena.textures.createCanvas(clave, lado, lado);
  const ctx = t.getContext();
  const im = ctx.createImageData(lado, lado);
  const c = lado / 2;
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      const dx = x + 0.5 - c, dy = y + 0.5 - c;
      const p = color(dx, dy, Math.sqrt(dx * dx + dy * dy), x, y);
      if (!p) continue;
      const i = (y * lado + x) * 4;
      im.data[i] = p[0] >> 16; im.data[i + 1] = (p[0] >> 8) & 255; im.data[i + 2] = p[0] & 255; im.data[i + 3] = Math.round(255 * p[1]);
    }
  }
  ctx.putImageData(im, 0, 0);
  t.refresh();
  return clave;
}

// Distancia al borde del hexágono más cercano (0 = justo en la línea)
function zaHexagono(x, y, t) {
  const h = t * 1.7320508;
  const mod = (a, b) => ((a % b) + b) % b;
  const cerca = (ox, oy) => { const u = mod(x - ox, t) - t / 2, v = mod(y - oy, h) - h / 2; return [u, v, u * u + v * v]; };
  const a = cerca(0, 0), b = cerca(t / 2, h / 2);
  const [u, v] = a[2] < b[2] ? a : b;
  return t / 2 - Math.max(Math.abs(u), Math.abs(u) * 0.5 + Math.abs(v) * 0.8660254);
}

// 1. El suelo de cada zona (debajo de los personajes). Deja ver el piso y los objetos del mapa
function texturaSueloZona(escena, tipo, r) {
  const P = ZONAS_PALETA[tipo].suelo;
  const tono = (v, x, y) => { // elige un color de la lista con tramado
    const n = Math.max(0, Math.min(P.length - 1.001, v * (P.length - 1)));
    return P[Math.floor(n) + (n % 1 > zaTrama(x, y) ? 1 : 0)];
  };
  const pintar = {
    miedo: (dx, dy, d, x, y) => {
      const a = Math.atan2(dy, dx) + d * 0.045;                       // la niebla gira hacia el centro
      const v = zaRuido(Math.cos(a) * d + 200, Math.sin(a) * d + 200, 17, 1) * 0.72 + zaRuido(x, y, 6, 2) * 0.28;
      if (d > r - 9 + v * 10) return null;
      return [tono(Math.max(0, v - 0.24) * 1.9, x, y), 0.72 + 0.2 * v];
    },
    peligro: (dx, dy, d, x, y) => {
      if (d > r - 1) return null;
      const v = zaRuido(x, y, 11, 3);
      const ex = dx + r * 0.2, ey = dy - r * 0.12, ed = Math.hypot(ex, ey); // grietas: parten de un golpe
      const rama = (Math.atan2(ey, ex) / (Math.PI * 2) + 1) * 7 + (zaRuido(ed, 5, 9, 5) - 0.5) * 0.9;
      const lejos = Math.abs(rama - Math.round(rama)) * ed * 0.9;
      const largo = r * (0.55 + 0.6 * zaAzar(Math.round(rama) % 7, 1, 8));
      if (ed < largo && lejos < 1.3 * (1 - ed / largo) + 0.35) return [0x12040a, 0.95];
      if (ed < largo && lejos < 2.2 * (1 - ed / largo) + 0.6) return [0xc9402f, 0.65];
      if (Math.abs(ed - r * 0.28 - (zaRuido(rama * 9, 3, 5, 6) - 0.5) * 9) < 0.7 && zaRuido(rama * 5, 1, 4, 7) > 0.4) return [0x12040a, 0.85];
      if (zaAzar(x >> 1, y >> 1, 4) > 0.988) return [zaAzar(x, y, 6) > 0.4 ? 0xbfe6ff : 0xffffff, 0.95]; // vidrios rotos
      return [tono(0.12 + v * 0.45 + 0.45 * Math.pow(d / r, 4), x, y), 0.5 + 0.18 * v];
    },
    barro: (dx, dy, d, x, y) => {
      const orilla = r - 13 + zaRuido(x, y, 15, 7) * 14;              // la orilla es irregular, sin salirse del borde
      if (d > orilla) return zaRuido(x, y, 5, 9) > 0.66 && d < r - 2 ? [P[1], 0.85] : null; // salpicaduras
      if (d > orilla - 1.5) return [dy < 0 ? P[0] : P[4], 1];         // borde hundido: oscuro arriba, luz abajo
      if (d > orilla - 4) return [dy < 0 ? P[1] : P[3], 0.97];
      // charcos lisos dentro del barro, con brillo arriba a la izquierda y sombra abajo
      const h = zaRuido(x, y * 1.5, 19, 10), dif = zaRuido(x + 1.5, y * 1.5 + 2.4, 19, 10) - h;
      if (h > 0.6) return [dif > 0.035 && h < 0.7 ? P[4] : dif < -0.05 && h < 0.66 ? P[0] : zaTrama(x, y) < 0.5 && h > 0.72 ? P[3] : P[2], 0.97];
      return [tono(0.12 + zaRuido(x, y, 7, 11) * 0.42, x, y), 0.95];
    },
    segura: (dx, dy, d, x, y) => {
      if (d > r - 1) return null;
      const b = 1 + d * d / (r * r) * 0.35;                           // las celdas se achican hacia la orilla: parece cúpula
      const h = zaHexagono(dx * b + 500, dy * b + 500, 19);
      const luz = Math.max(0, 1 - Math.hypot(dx + r * 0.35, dy + r * 0.45) / (r * 0.8));
      if (h < 1) return [P[3], 0.35 + 0.45 * Math.pow(d / r, 2) + luz * 0.2];
      return [tono(0.15 + 0.5 * Math.pow(d / r, 3) + luz * 0.6, x, y), 0.42 + 0.2 * Math.pow(d / r, 3)];
    },
    curacion: (dx, dy, d, x, y) => {
      const v = zaRuido(x, y, 12, 12);
      if (d > r - 5 + v * 5) return null;
      const cx = Math.floor(x / 13), cy = Math.floor(y / 13), q = zaAzar(cx, cy, 13); // una flor o una mata por casilla, a veces
      const fx = x - cx * 13 - 4 - Math.floor(zaAzar(cx, cy, 14) * 6), fy = y - cy * 13 - 4 - Math.floor(zaAzar(cx, cy, 15) * 6);
      if (q > 0.62) {
        const m = Math.abs(fx) + Math.abs(fy), petalo = [0xffffff, 0xff9ec4, 0xffd75e][Math.floor(zaAzar(cx, cy, 16) * 3)];
        if (m === 0) return [petalo === 0xffd75e ? 0xe07a2c : 0xffc53d, 1];
        if (m === 1) return [petalo, 1];
        if (Math.abs(fx) === 1 && Math.abs(fy) === 1) return [fy < 0 ? petalo : 0x9fb7a0, 1];
        if (m === 2 || (m === 3 && fy > 0)) return [P[0], 0.85];
      } else if (q > 0.36 && fy <= 0 && ((fx === 0 && fy > -5) || (fx === -2 && fy > -3) || (fx === 2 && fy > -4) || (fx === -3 && fy === -3) || (fx === 3 && fy === -4))) return [P[3], 0.95];
      const hoja = zaAzar(x, y >> 2, 17);
      return [tono(v * 0.7 + (hoja > 0.86 ? 0.3 : 0), x, y), 0.85];
    },
    aguanta: (dx, dy, d, x, y) => {
      if (d > r - 1) return null;
      const rayo = (Math.atan2(dy, dx) / Math.PI * 12 + 24) % 2 < 1;  // rayos que apuntan al centro
      const v = Math.pow(d / r, 2.5);
      if (Math.abs(d - r * 0.62) < 1) return [P[3], 0.5];
      return [tono(0.1 + v * (rayo ? 0.75 : 0.35), x, y), (rayo ? 0.5 : 0.36) + 0.2 * v];
    }
  }[tipo];
  return zaTextura(escena, 'zona_suelo_' + tipo + '_' + r, r * 2 + 4, pintar);
}

// 2. El borde: el radio exacto (línea clara con contorno oscuro) y un resplandor corto hacia adentro
function texturaBordeZona(escena, tipo, r) {
  const P = ZONAS_PALETA[tipo];
  return zaTextura(escena, 'zona_borde_' + tipo + '_' + r, r * 2 + 12, (dx, dy, d, x, y) => {
    const giro = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1;
    if (tipo === 'peligro') {                                         // cinta de advertencia
      if (d > r + 3 || d < r - 5) return d < r - 5 && d > r - 20 && (d - r + 20) / 15 * 0.5 > zaTrama(x, y) ? [P.borde, 0.34] : null;
      if (d > r + 2 || d < r - 4) return [0x16060a, 0.95];
      return [(giro * 40 + d * 0.11) % 1 < 0.5 ? P.borde : 0x2a0a10, 1];
    }
    if (d <= r + 1.5 && d > r + 0.5) return [0x0b0d20, 0.8];
    if (d <= r + 0.5 && d > r - 0.6) return [P.borde, 1];
    if (d <= r - 0.6 && d > r - 1.7) return [(giro * 24) % 1 < 0.22 ? 0xffffff : P.claro, 1];
    if (d <= r - 1.7 && d > r - 2.7) return [P.borde, 0.9];
    if (tipo === 'segura' && Math.abs(d - r + 6) < 0.6) return [P.borde, 0.7]; // doble anillo
    if (tipo === 'miedo' && d > r + 1.5 && d < r + 5.5) return zaRuido(x, y, 4, 21) > 0.62 ? [P.borde, 0.5] : null; // hilos de niebla
    if (d <= r - 2.7 && d > r - 18) return Math.pow((d - r + 18) / 15.3, 1.4) * 0.8 > zaTrama(x, y) ? [P.borde, 0.4] : null;
    return null;
  });
}

// Anillo de aviso: la zona está por aparecer
function texturaAvisoZona(escena, tipo, r) {
  const P = ZONAS_PALETA[tipo];
  return zaTextura(escena, 'zona_aviso_' + tipo + '_' + r, r * 2 + 6, (dx, dy, d) => {
    const g = ((Math.atan2(dy, dx) / (Math.PI * 2) + 1) * 28) % 1;
    if (g > 0.55 || d > r + 1.5 || d < r - 2.5) return null;
    return d > r + 0.5 || d < r - 1.5 || g > 0.5 || g < 0.05 ? [0x0b0d20, 0.8] : [P.claro, 1];
  });
}

// ---------------- Poner, mover y quitar ----------------

// Crea todos los dibujos de una zona. Devuelve el objeto que usan las funciones de abajo
function crearArteZona(escena, tipo, x, y, radio) {
  crearTexturasZonasArte(escena);
  const E = ZONAS_ARTE.ESCALA;
  const r = Math.round(radio / E);
  const suelo = escena.add.image(x, y, texturaSueloZona(escena, tipo, r)).setScale(E).setDepth(1.65);
  const borde = escena.add.image(x, y, texturaBordeZona(escena, tipo, r)).setScale(E).setDepth(801);
  const reloj = escena.add.graphics({ x, y }).setDepth(801.1);
  const icono = escena.add.image(x, y - radio, 'zona_' + tipo, 0).setScale(E).setDepth(802);
  const detalles = [];
  const n = !ZONAS_DETALLES[tipo] ? 0 : modoTactil() ? ZONAS_ARTE.DETALLES_CELULAR : ZONAS_ARTE.DETALLES;
  for (let i = 0; i < n; i++) detalles.push(escena.add.image(x, y, 'zona_det_' + tipo, 0).setScale(E).setDepth(tipo === 'barro' ? 1.68 : 801.2).setVisible(false));
  [suelo, borde].forEach((o) => {
    o.setScale(E * 0.3).setAlpha(0);
    escena.tweens.add({ targets: o, scale: E, alpha: 1, duration: 380, ease: 'Back.easeOut', easeParams: [1.1] });
  });
  icono.setScale(0);
  escena.tweens.add({ targets: icono, scale: E, delay: 240, duration: 260, ease: 'Back.easeOut' });
  return { tipo, x, y, radio, suelo, borde, reloj, icono, detalles, nace: escena.tiempoSobrevivido, marca: -1 };
}

// En cada cuadro. falta = ms que le quedan · dentro = el perro está adentro
function moverArteZona(a, ahora, falta, dentro) {
  const t = ahora - a.nace;
  const E = ZONAS_ARTE.ESCALA;
  a.icono.y = Math.round((a.y - a.radio + Math.sin(ahora / 420) * 3) / E) * E;
  if (t < 420) return;                                                // todavía está creciendo
  const final = falta < ZONAS_ARTE.FINAL_MS;
  const pulso = 0.5 + 0.5 * Math.sin(ahora / (a.tipo === 'peligro' ? 170 : 420));
  // al terminar, el borde se vacía como un reloj y el suelo se borra en el último medio segundo
  a.borde.setAlpha(final ? 0.38 : dentro ? 1 : 0.74 + 0.22 * pulso);
  a.suelo.setAlpha(Math.min(1, falta / 500));
  if (final) marcasArteZona(a, Math.ceil(falta / ZONAS_ARTE.FINAL_MS * 40), 40, ZONAS_PALETA[a.tipo].claro);

  const N = a.detalles.length;
  for (let i = 0; i < N; i++) {
    const o = a.detalles[i];
    const ciclo = a.tipo === 'miedo' ? 3400 : a.tipo === 'curacion' ? 2300 : 1700;
    const c = t / ciclo + i / N;
    const vuelta = Math.floor(c);                                     // en cada vuelta sale en otro lugar
    const f = c - vuelta;
    const ang = zaAzar(i, vuelta, 31) * Math.PI * 2;
    const d = a.radio * (a.tipo === 'miedo' ? 0.6 + 0.24 * zaAzar(i, vuelta, 32) : 0.15 + 0.68 * zaAzar(i, vuelta, 32));
    let y = a.y + Math.sin(ang) * d, cuadro = 0, alfa = 1;
    if (a.tipo === 'miedo') cuadro = f < 0.05 || f > 0.7 ? 2 : f < 0.1 || f > 0.65 || (f > 0.4 && f < 0.44) ? 1 : 0;
    else if (a.tipo === 'barro') cuadro = Math.min(4, Math.floor(f * 7));
    else if (a.tipo === 'curacion') { y -= f * 34; alfa = Math.min(1, (1 - f) * 2.5, f * 8); }
    else cuadro = f < 0.08 || f > 0.2 ? 1 : 0;                        // destellos cortos
    const visible = final && falta < 500 ? false : a.tipo === 'miedo' ? f < 0.75 : a.tipo === 'barro' ? f < 0.72 : a.tipo === 'curacion' || f < 0.28;
    o.setVisible(visible);
    if (visible) o.setPosition(Math.round((a.x + Math.cos(ang) * d) / E) * E, Math.round(y / E) * E).setFrame(cuadro).setAlpha(alfa);
  }
}

// Marcas encendidas alrededor del borde, desde arriba. Solo se redibuja cuando cambia la cuenta
function marcasArteZona(a, prendidas, total, color) {
  if (a.marca === prendidas) return;
  a.marca = prendidas;
  const g = a.reloj;
  const r = a.radio - 1;
  g.clear();
  const paso = Math.PI * 2 / total;
  [[10, 0x0b0d20], [6, color]].forEach(([grueso, c]) => {
    g.lineStyle(grueso, c, 1);
    for (let i = 0; i < prendidas; i++) {
      const b = -Math.PI / 2 + i * paso + (grueso > 6 ? 0.008 : 0.02);
      g.beginPath();
      g.arc(0, 0, r, b, b + paso - (grueso > 6 ? 0.016 : 0.04));
      g.strokePath();
    }
  });
}

function borrarArteZona(escena, a) {
  const todo = [a.suelo, a.borde, a.reloj, a.icono].concat(a.detalles);
  todo.forEach((o) => { escena.tweens.killTweensOf(o); o.destroy(); });
}

// Puntos donde la noche se abre un poco, para que se vea el suelo de cada zona (los suma GameScene.update)
function lucesZonas(escena, luces) {
  (escena.zonas || []).forEach((z) => luces.push(z));
  if (escena.desafio && escena.desafio.zona) luces.push(escena.desafio.zona);
}
