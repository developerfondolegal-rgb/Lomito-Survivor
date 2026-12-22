// ===============================================================
//  LA FERIA LIBRE RENOVADA (v0.76): HERRAMIENTAS DE DIBUJO
//  (script clásico, solo define datos y funciones; no toca la escena)
//
//  feLienzo(w, h): un papel de w x h píxeles donde se pinta punto por punto y que al
//  final se convierte en textura. Lo usan los puestos (src/feria_puestos.js), los objetos
//  (src/feria_objetos.js) y el suelo (src/feria_suelo.js).
//  Colores: 0xRRGGBB. Las gamas van de oscuro a claro: [sombra, base, luz, brillo].
//  La luz viene de arriba a la izquierda, como en el resto del juego.
// ===============================================================

const FE_TINTA = 0x17131f;   // contorno
const FE_MADERA = [0x3a2418, 0x5e3b20, 0x8d5a34, 0xb57c46, 0xd9a463];
const FE_METAL = [0x2e2e40, 0x55556e, 0x8a8aa4, 0xc8c8dc];

// Azar que siempre sale igual con la misma semilla
function feAzar(semilla) {
  let s = (Math.imul(semilla | 0, 1597334677) ^ 0x2f6e2b1) >>> 0;
  const f = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return ((s >>> 8) & 0xffffff) / 0x1000000; };
  f(); f();
  f.entre = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.uno = (lista) => lista[Math.floor(f() * lista.length)];
  return f;
}
// Número fijo a partir de un texto (para semillas)
function feNumero(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
  return (h >>> 0) % 1000003;
}
function feMezclar(a, b, t) {
  const c = (d) => Math.round(((a >> d) & 255) + (((b >> d) & 255) - ((a >> d) & 255)) * t);
  return (c(16) << 16) | (c(8) << 8) | c(0);
}
// Color por un factor: < 1 oscurece hacia el azul de la noche, > 1 aclara hacia la luz cálida
function feTono(c, f) { return f <= 1 ? feMezclar(0x120f24, c, f) : feMezclar(c, 0xffe9b0, f - 1); }

// datos (opcional): pinta sobre un ImageData que ya existe (el suelo)
function feLienzo(w, h, datos) {
  const d = datos || new Uint8ClampedArray(w * h * 4);
  const l = { w, h, d, x0: 0, y0: 0, x1: w, y1: h };
  l.recorte = (x, y, a, b) => { l.x0 = Math.max(0, x); l.y0 = Math.max(0, y); l.x1 = Math.min(w, x + a); l.y1 = Math.min(h, y + b); };
  l.todo = () => l.recorte(0, 0, w, h);
  l.p = (x, y, c, a) => {              // a = 0..1 (sin a = opaco)
    if (x < l.x0 || y < l.y0 || x >= l.x1 || y >= l.y1) return;
    const k = (y * w + x) * 4;
    if (a === undefined || a >= 1) { d[k] = c >> 16; d[k + 1] = (c >> 8) & 255; d[k + 2] = c & 255; d[k + 3] = 255; return; }
    if (d[k + 3] === 0) { d[k] = c >> 16; d[k + 1] = (c >> 8) & 255; d[k + 2] = c & 255; d[k + 3] = a * 255; return; }
    d[k] += ((c >> 16) - d[k]) * a; d[k + 1] += (((c >> 8) & 255) - d[k + 1]) * a; d[k + 2] += ((c & 255) - d[k + 2]) * a;
    d[k + 3] = Math.max(d[k + 3], a * 255);
  };
  l.r = (x, y, a, b, c, t) => { for (let j = y; j < y + b; j++) for (let i = x; i < x + a; i++) l.p(i, j, c, t); };
  l.marco = (x, y, a, b, c) => { l.r(x, y, a, 1, c); l.r(x, y + b - 1, a, 1, c); l.r(x, y, 1, b, c); l.r(x + a - 1, y, 1, b, c); };
  l.osc = (x, y, a, b, f) => {         // oscurece (o aclara) lo que ya está pintado
    for (let j = Math.max(l.y0, y); j < Math.min(l.y1, y + b); j++) {
      for (let i = Math.max(l.x0, x); i < Math.min(l.x1, x + a); i++) { const k = (j * w + i) * 4; d[k] *= f; d[k + 1] *= f; d[k + 2] *= Math.min(1.2, f + (1 - f) * 0.25); }
    }
  };
  l.linea = (ax, ay, bx, by, c, a) => {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) || 1;
    for (let i = 0; i <= n; i++) l.p(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), c, a);
  };
  l.elipse = (cx, cy, rx, ry, c, a) => {
    for (let j = Math.floor(cy - ry); j <= Math.ceil(cy + ry); j++) {
      for (let i = Math.floor(cx - rx); i <= Math.ceil(cx + rx); i++) if (((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2 <= 1) l.p(i, j, c, a);
    }
  };
  // Contorno oscuro alrededor de todo lo pintado (deja 1 px libre en los bordes del papel)
  l.contorno = (c) => {
    const lleno = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
    const lista = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!lleno(x, y) && (lleno(x - 1, y) || lleno(x + 1, y) || lleno(x, y - 1) || lleno(x, y + 1))) lista.push([x, y]);
    lista.forEach(([x, y]) => l.p(x, y, c === undefined ? FE_TINTA : c));
  };
  l.espejo = () => {                   // da vuelta el dibujo (izquierda por derecha)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w >> 1; x++) {
        const a = (y * w + x) * 4, b = (y * w + w - 1 - x) * 4;
        for (let k = 0; k < 4; k++) { const t = d[a + k]; d[a + k] = d[b + k]; d[b + k] = t; }
      }
    }
  };
  l.textura = (escena, clave) => {
    const t = escena.textures.createCanvas(clave, w, h);
    t.getContext().putImageData(new ImageData(d, w, h), 0, 0);
    t.refresh();
    return t;
  };
  return l;
}

// ---------------- Letras de los letreros (3 x 5) ----------------
const FE_LETRAS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', L: '100100100100111', M: '1000111011101011000110001',
  N: '10011101101110011001', Ñ: '01101001110110111001', O: '010101101101010', P: '110101110100100', Q: '010101101110011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', X: '101101010101101', Y: '101101010010010',
  Z: '111001010100111', K: '101101110101101', 0: '111101101101111', 1: '010110010010111', 2: '110001010100111', 3: '110001010001110', 4: '101101111001001',
  5: '111100110001110', 6: '011100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001110', $: '011110010011110',
  '!': '010010010000010', '¡': '010000010010010', '.': '000000000000010', '/': '001001010100100', '-': '000000111000000'
};
const feAnchoLetra = (c) => (FE_LETRAS[c] ? FE_LETRAS[c].length / 5 : c === ' ' ? 2 : 3);   // la M y la N son más anchas
function feAnchoTexto(t, k) { let w = -1; for (const c of t) w += feAnchoLetra(c) + 1; return w * (k || 1); }
// k = tamaño (1 = 3 x 5). sombra = color del borde de abajo a la derecha
function feTexto(l, t, x, y, c, k, sombra) {
  const e = k || 1;
  const pasada = (dx, color) => {
    let x0 = x + dx;
    for (const letra of t) {
      const g = FE_LETRAS[letra], a = feAnchoLetra(letra);
      if (g) for (let j = 0; j < g.length; j++) if (g[j] === '1') l.r(x0 + (j % a) * e, y + dx + Math.floor(j / a) * e, e, e, color);
      x0 += (a + 1) * e;
    }
  };
  if (sombra !== undefined) pasada(1, sombra);
  pasada(0, c);
}

// ---------------- Lo que se vende ----------------
const FE_GAMAS = {
  tomate: [0x7a1612, 0xc22f22, 0xe8543a, 0xffc0a0], naranja: [0x9a4a08, 0xe07a14, 0xffa436, 0xffe6a8], limon: [0x8a7410, 0xd8bc20, 0xf6e24c, 0xfffbd0],
  manzana: [0x6a1020, 0xb01c30, 0xdc3e48, 0xffb0b0], pera: [0x4a6a18, 0x7ea82c, 0xaed04a, 0xe8f6a8], papa: [0x5a3a20, 0x8a6238, 0xb48a54, 0xd8b880],
  cebolla: [0x7a4a18, 0xc08a3a, 0xe2b664, 0xfff0c8], morada: [0x4a1238, 0x7e2a5c, 0xa84a7e, 0xe8a8d0], palta: [0x14281a, 0x26442a, 0x3a6236, 0x8cb070],
  durazno: [0xa04a2a, 0xe08048, 0xffb070, 0xffe0b8], uva: [0x2a1048, 0x4e2478, 0x7a48a8, 0xc8a8ea], betarraga: [0x3c0c2c, 0x6e1a4a, 0x962e66, 0xd880a8],
  lechuga: [0x1e4a1c, 0x3a7a2a, 0x62a83c, 0xb4e070], cilantro: [0x143a1a, 0x24602a, 0x3e8a38, 0x7cc05a], zapallo: [0x7a4410, 0xc8741c, 0xf0a03a, 0xffdc90],
  sandia: [0x103418, 0x1f5a28, 0x3e8a3a, 0xa8dc78], zanahoria: [0x9a3e08, 0xe0681a, 0xff9040, 0xffcc98], platano: [0x8a6a10, 0xe0b41c, 0xffe04a, 0xfff8b0],
  aji: [0x6a0e12, 0xc01c1c, 0xf04434, 0xffa088], choclo: [0x9a7a10, 0xe6be30, 0xffe66a, 0xfffbd0], frutilla: [0x7a0e20, 0xd02038, 0xf44e58, 0xffc0b0],
  coliflor: [0x8a8a70, 0xd0ceb0, 0xf0eed8, 0xffffff], huevo: [0x9a6a48, 0xd8a880, 0xf0cca8, 0xfff0dc], blanco: [0x8c94a8, 0xd0d6e4, 0xf0f4fa, 0xffffff]
};

function feBola(l, cx, cy, r, g) {
  const R = r + 0.35;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y > R * R) continue;
      const t = (x * 0.7 + y) / (r || 1);
      l.p(cx + x, cy + y, t < -0.5 ? g[2] : t < 0.45 ? g[1] : g[0]);
    }
  }
  const b = Math.max(1, Math.round(r * 0.45));
  l.p(cx - b, cy - b, g[3]);
  if (r > 3) l.p(cx - b + 1, cy - b, g[3]);
}

// Un producto en (x, y). Tamaño aproximado: FE_PASO
const FE_PASO = {   // [ancho, alto] que ocupa cada uno al acomodarlos
  tomate: [5, 4], naranja: [5, 4], limon: [4, 3], manzana: [5, 4], pera: [5, 4], papa: [5, 4], cebolla: [5, 4], morada: [5, 4], palta: [4, 4], durazno: [5, 4],
  betarraga: [5, 5], frutilla: [3, 3], lechuga: [9, 6], coliflor: [9, 7], cilantro: [6, 7], zapallo: [12, 9], sandia: [12, 9], zanahoria: [4, 9],
  platano: [9, 6], aji: [4, 4], choclo: [4, 8], uva: [8, 7]
};
function feProducto(l, que, x, y, az) {
  const g = FE_GAMAS[que];
  if (que === 'limon' || que === 'palta' || que === 'frutilla') { feBola(l, x, y, que === 'frutilla' ? 1 : 2, g); return; }
  if (que === 'papa') { l.elipse(x, y, 2.6, 2, g[1]); l.p(x - 1, y - 1, g[2]); l.p(x, y - 1, g[3]); l.p(x + 1, y + 1, g[0]); l.p(x + 2, y, g[0]); return; }
  if (que === 'lechuga' || que === 'coliflor') {
    const h = FE_GAMAS.lechuga;
    for (let k = 0; k < 11; k++) { const a = k * 0.57 + 0.3; l.p(Math.round(x + Math.cos(a) * 5), Math.round(y + Math.sin(a) * 4), h[k % 2 ? 1 : 2]); }
    l.elipse(x, y, 4.4, 3.6, h[1]);
    l.elipse(x, y, 3, 2.4, que === 'lechuga' ? h[2] : g[1]);
    if (que === 'lechuga') { l.p(x - 2, y - 2, h[3]); l.p(x + 1, y - 2, h[3]); l.p(x - 1, y, h[3]); l.p(x + 2, y + 1, h[1]); l.p(x, y + 2, h[0]); l.p(x + 3, y + 3, h[0]); l.p(x - 4, y + 2, h[0]); }
    else { l.p(x - 1, y - 1, g[3]); l.p(x + 1, y - 1, g[2]); l.p(x, y + 1, g[2]); l.p(x + 2, y + 1, g[0]); l.p(x - 2, y + 1, g[0]); }
    return;
  }
  if (que === 'cilantro') {
    for (let k = 0; k < 14; k++) l.p(x + az.entre(-3, 3), y + az.entre(-4, 0), g[az.entre(1, 3)]);
    l.r(x - 1, y + 1, 3, 3, FE_GAMAS.pera[1]); l.r(x - 1, y + 1, 3, 1, 0xd84343); l.p(x + 1, y + 3, g[0]);
    return;
  }
  if (que === 'zapallo' || que === 'sandia') {
    l.elipse(x, y, 6, 4.8, g[0]); l.elipse(x - 0.5, y - 0.6, 5.2, 4, g[1]); l.elipse(x - 1, y - 1.4, 3.6, 2.4, g[2]);
    for (let k = -4; k <= 4; k += 3) for (let j = -4; j <= 4; j++) if ((k * k) / 34 + (j * j) / 20 < 1) l.p(x + k + (Math.abs(j) > 2 ? -Math.sign(k) : 0), y + j, que === 'sandia' ? g[0] : g[0], que === 'sandia' ? 1 : 0.6);
    l.p(x - 3, y - 3, g[3]); l.p(x - 2, y - 3, g[3]); l.p(x, y - 4, que === 'zapallo' ? 0x4a5a20 : g[2]);
    return;
  }
  if (que === 'zanahoria') {
    l.r(x - 1, y - 4, 3, 2, FE_GAMAS.cilantro[2]); l.p(x, y - 5, FE_GAMAS.cilantro[3]);
    l.r(x - 1, y - 2, 3, 3, g[1]); l.r(x - 1, y - 2, 1, 4, g[2]); l.r(x, y + 1, 1, 3, g[1]); l.p(x + 1, y + 1, g[0]); l.p(x, y + 4, g[0]);
    return;
  }
  if (que === 'choclo') {
    l.r(x - 1, y - 3, 3, 6, g[1]); l.p(x - 1, y - 2, g[3]); l.p(x, y - 1, g[2]); l.p(x - 1, y, g[2]); l.p(x + 1, y - 2, g[0]); l.p(x + 1, y, g[0]);
    l.r(x - 1, y + 1, 3, 3, FE_GAMAS.lechuga[2]); l.p(x + 1, y + 2, FE_GAMAS.lechuga[0]); l.p(x + 1, y, FE_GAMAS.lechuga[1]);
    return;
  }
  if (que === 'platano') {
    for (let k = 0; k < 3; k++) { l.r(x - 3 + k, y - 2 + k * 2, 6, 1, g[2]); l.r(x - 3 + k, y - 1 + k * 2, 6, 1, g[1]); l.p(x + 3 + k, y - 3 + k * 2, g[1]); l.p(x - 4 + k, y - 1 + k * 2, g[0]); }
    l.p(x + 4, y - 3, 0x4a3a10); l.p(x + 4, y - 2, 0x4a3a10);
    return;
  }
  if (que === 'uva') {
    [[-2, -2], [0, -2], [2, -2], [-1, 0], [1, 0], [0, 2]].forEach(([a, b]) => { l.r(x + a, y + b, 2, 2, g[1]); l.p(x + a, y + b, g[3]); l.p(x + a + 1, y + b + 1, g[0]); });
    l.p(x, y - 3, 0x5a7a2a);
    return;
  }
  if (que === 'aji') { l.r(x - 1, y - 1, 3, 1, g[2]); l.r(x, y, 2, 1, g[1]); l.p(x + 2, y + 1, g[0]); l.p(x - 1, y - 2, 0x3e8a38); return; }
  feBola(l, x, y, 2, g);
  if (que === 'betarraga') { l.p(x, y - 3, 0x62a83c); l.p(x + 1, y - 3, 0x3a7a2a); }
  if (que === 'tomate' || que === 'manzana') l.p(x, y - 2, 0x2e6a2a);
}

// Llena un rectángulo con un producto, en corridas cruzadas (los de adelante tapan a los de atrás)
function feLlenar(l, que, x, y, w, h, az) {
  const guarda = [l.x0, l.y0, l.x1, l.y1];
  l.recorte(Math.max(x, l.x0), Math.max(y, l.y0), Math.min(x + w, l.x1) - Math.max(x, l.x0), Math.min(y + h, l.y1) - Math.max(y, l.y0));
  const g = FE_GAMAS[que] || FE_GAMAS.tomate;
  l.r(x, y, w, h, feTono(g[0], 0.55));
  const [pw, ph] = FE_PASO[que] || [5, 4];
  let fila = 0;
  for (let j = y + Math.floor(ph / 2); j < y + h + ph / 2; j += ph, fila++) {
    for (let i = x + (fila % 2 ? Math.floor(pw / 2) : 0) + 1; i < x + w + pw / 2; i += pw) feProducto(l, que, i + az.entre(0, 1), j, az);
  }
  [l.x0, l.y0, l.x1, l.y1] = guarda;
}

// Cajón de tablas lleno
function feCajon(l, que, x, y, w, h, az) {
  const M = FE_MADERA;
  l.r(x, y, w, h, M[0]);
  if (que) feLlenar(l, que, x + 2, y + 1, w - 4, h - 3, az); else l.r(x + 2, y + 1, w - 4, h - 3, 0x24160f);
  l.r(x, y, 2, h - 1, M[3]); l.r(x + 1, y, 1, h - 1, M[2]);
  l.r(x + w - 2, y, 2, h - 1, M[2]); l.r(x + w - 1, y, 1, h - 1, M[1]);
  l.r(x, y + h - 3, w, 2, M[3]); l.r(x, y + h - 2, w, 1, M[2]); l.r(x, y + h - 1, w, 1, M[0]);
}

// Pizarra de precios
function fePizarra(l, texto, x, y, color) {
  const w = feAnchoTexto(texto) + 4;
  l.r(x, y, w, 9, FE_MADERA[1]); l.r(x, y, w, 1, FE_MADERA[4]); l.r(x + 1, y + 1, w - 2, 7, 0x1c2a28);
  feTexto(l, texto, x + 2, y + 2, color || 0xf4f0e0);
  l.p(x + (w >> 1), y + 9, FE_MADERA[2]); l.p(x + (w >> 1), y + 10, FE_MADERA[1]);
  return w;
}
