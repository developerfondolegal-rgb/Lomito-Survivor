// ===============================================================
//  LA FERIA LIBRE RENOVADA (v0.76): LOS PUESTOS
//  (script clásico, solo define datos y funciones)
//
//  Cada isla del plano (FE_ISLAS, src/feria_generar.js) se dibuja completa en una sola
//  imagen: así cada puesto es distinto y el mapa tiene pocas imágenes.
//  Cuatro vistas del mismo puesto: mirando abajo (la más completa: toldo, mesón y
//  frente), arriba, y a los lados. El toldo está al medio de la isla y la mercadería
//  siempre queda hacia la calle.
//  Para cambiar colores o carteles: FE_TOLDOS y FE_CARTELES.
// ===============================================================

// Toldos por rubro: [color 1, color 2] = a rayas; [color] = lona lisa
const FE_TOLDOS = {
  verduras: [[0x2e8a3c, 0xf0ece0], [0x2e7d32, 0xf2d64b], [0x2c62b8], [0xd63c3c, 0xf0ece0], [0xe07a20]],
  frutas: [[0xe0641c, 0xf6e6c0], [0xd63c3c, 0xf0ece0], [0xc02c3c], [0x8a3a90, 0xf0c04a], [0x2f9a8a, 0xf0ece0]],
  pescado: [[0x2a6ac0, 0xeef4fa], [0x2458a0], [0x2a9ab0, 0xeef4fa]],
  huevos: [[0xd8a040, 0xf6ecd0], [0xb07030]],
  flores: [[0xd8508a, 0xfbeaf0], [0x8a4ab0, 0xf4e6fa], [0xc83c78]],
  ropa: [[0x3a3a6a], [0x6a2a5a], [0x2c5a6a], [0x3a6a8a, 0xe6e2d6], [0x7a3a34]],
  cachureos: [[0x4a5a7a], [0x6a5a3a], [0x3a6a50]],
  comida: [[0xd02c2c, 0xf6f0e4], [0xe0a020, 0xc8321e], [0xc83a28]],
  quesos: [[0xe8b830, 0xfaf4e0], [0xd89a28]],
  abarrotes: [[0x8a4a28, 0xf0e2c0], [0x4a6a3a, 0xf0e2c0], [0x7a4a2a]]
};
const FE_CARTELES = {
  verduras: ['VERDURAS', 'LO DEL DÍA', 'PAPAS', 'CASERA', 'TODO FRESCO'], frutas: ['FRUTAS', 'DULCES', 'A LUCA', 'FRUTA', 'LLEVE LLEVE'],
  pescado: ['PESCADO', 'MARISCOS', 'MERLUZA', 'REINETA', 'JAIBAS'], huevos: ['HUEVOS', 'DE CAMPO'], flores: ['FLORES', 'RAMOS', 'CLAVELES'],
  ropa: ['ROPA', 'TODO A LUCA', 'JEANS', 'POLERAS'], cachureos: ['CACHUREOS', 'USADO', 'ANTIGUO'],
  comida: ['SOPAIPILLAS', 'COMPLETOS', 'EMPANADAS', 'CAZUELA', 'ANTICUCHOS', 'JUGOS'], quesos: ['QUESOS', 'CECINAS', 'DEL SUR'],
  abarrotes: ['LEGUMBRES', 'ACEITUNAS', 'ESPECIAS', 'MERQUEN']
};
const FE_PRECIOS = ['$500', '$990', '$1000', '2X$1000', '$800', '3X$2000', '$1500', '$600'];
const FE_SURTIDO = {
  verduras: ['tomate', 'lechuga', 'zanahoria', 'papa', 'cebolla', 'zapallo', 'choclo', 'cilantro', 'betarraga', 'coliflor', 'aji', 'morada', 'limon', 'palta'],
  frutas: ['naranja', 'manzana', 'platano', 'uva', 'sandia', 'pera', 'durazno', 'frutilla', 'limon', 'palta']
};
const FE_TELAS = [0xd84343, 0x3a6ab8, 0xf0ece0, 0xe8b830, 0x3a9a6a, 0xd8508a, 0x7a4ab0, 0x2e3a5a, 0xe07a20, 0x5ab0c8];

// Cómo es cada puesto: siempre igual para la misma isla y lugar (lo usa también el suelo, para el reflejo)
function feEstilo(islaId, lado, i, rubro) {
  const s = feNumero(islaId + lado + i);
  const az = feAzar(s);
  const lista = FE_TOLDOS[rubro];
  return { s, toldo: lista[(s + i) % lista.length], cartel: az.uno(FE_CARTELES[rubro]).replace('Í', 'I'), conCartel: az() < 0.62, frente: az.entre(0, 3) };
}

// Cuánto ocupa en el mapa el cartel de un puesto (0 = no tiene): el feriante se corre para no taparlo (src/feria_vida.js)
function feAnchoCartel(islaId, lado, i, rubro) {
  const e = feEstilo(islaId, lado, i, rubro);
  return e.conCartel ? (feAnchoTexto(e.cartel) + 8) * 2 : 0;
}

// ---------------- Mercadería ----------------

// Hielo picado
function feHielo(l, x, y, w, h, az) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const q = az(); l.p(i, j, q < 0.18 ? 0xffffff : q < 0.72 ? 0xc6e0f0 : q < 0.93 ? 0x9cc4de : 0x6e9cc0); }
}
function fePez(l, x, y, tipo) {     // 15 x 6, la cabeza a la izquierda
  const g = tipo === 1 ? [0x8a3a28, 0xe0785a, 0xf8a888] : tipo === 2 ? [0x3a3a5a, 0x7a6a9a, 0xb0a4c8] : [0x2e4860, 0x7a98b0, 0xe4f0f6];
  l.elipse(x + 6, y + 2.5, 5.6, 2.4, g[1]); l.r(x + 2, y + 1, 8, 1, g[0]); l.r(x + 3, y + 3, 7, 1, g[2]);
  l.r(x + 12, y + 1, 1, 4, g[1]); l.p(x + 13, y, g[0]); l.p(x + 13, y + 1, g[1]); l.p(x + 13, y + 4, g[1]); l.p(x + 13, y + 5, g[0]);
  l.p(x + 2, y + 2, 0xffffff); l.p(x + 3, y + 2, 0x111111); l.p(x + 4, y + 3, g[0]);
}
function feJaiba(l, x, y) {
  l.elipse(x, y, 3.4, 2.4, 0xc83a20); l.r(x - 1, y - 2, 3, 1, 0xf07848);
  [[-5, -2], [-4, -1], [5, -2], [4, -1], [-5, 2], [5, 2], [-4, 3], [4, 3]].forEach(([a, b]) => l.p(x + a, y + b, 0xe05a34));
}
function feRamo(l, x, y, az) {      // ramo de flores de unos 11 x 12, envuelto en papel
  const c = az.uno([[0xa01838, 0xe83a5c, 0xffa8bc], [0xc88a10, 0xffd83a, 0xfff8c0], [0xa8a8c8, 0xf4f0fa, 0xffffff], [0x5a2a90, 0xa868e0, 0xe4c8ff], [0xc04a18, 0xff9434, 0xffe0a0], [0xb83078, 0xff7ab8, 0xffdcee]]);
  const papel = az.uno([0xe8dcc0, 0xd8e4f0, 0xc8a878]);
  for (let j = 0; j < 5; j++) l.r(x - 3 + (j >> 1), y + 2 + j, 7 - (j >> 1) * 2, 1, j % 2 ? feTono(papel, 0.8) : papel);
  l.elipse(x, y - 1, 5.6, 4.2, 0x1e4a22);
  for (let k = 0; k < 7; k++) l.p(x + az.entre(-5, 5), y + az.entre(-5, 3), 0x4a9a3e);
  [[-4, -1], [-2, -4], [1, -4], [3, -2], [-2, -1], [1, -1], [-1, 1], [3, 1]].forEach(([a, b]) => {
    const i = x + a + az.entre(0, 1) - 1, j = y + b;
    l.r(i, j, 3, 3, c[1]); l.p(i, j, c[2]); l.p(i + 1, j, c[2]); l.p(i + 2, j + 2, c[0]); l.p(i + 2, j + 1, c[0]); l.p(i + 1, j + 1, c[0]);
  });
}
function fePolera(l, x, y, c, az) { // 11 x 12, colgada
  const o = feTono(c, 0.6), b = feTono(c, 1.35), t = az.entre(0, 3);
  l.p(x + 5, y - 1, 0xc8c8dc);
  if (t === 3) { l.r(x + 2, y, 7, 12, c); l.r(x + 2, y, 1, 12, b); l.r(x + 5, y + 3, 1, 9, o); l.r(x + 8, y, 1, 12, o); l.r(x + 2, y, 7, 1, o); return; } // jeans
  l.r(x + 1, y, 9, 3, c); l.r(x, y + 1, 2, 4, c); l.r(x + 9, y + 1, 2, 4, o); l.r(x + 2, y + 3, 7, 8, c);
  l.r(x + 2, y + 2, 1, 9, b); l.r(x + 8, y + 3, 1, 8, o); l.r(x + 2, y + 10, 7, 1, o); l.r(x + 4, y, 3, 1, o);
  if (t === 0) l.r(x + 3, y + 5, 5, 2, 0xf4f0e4); else if (t === 1) { l.r(x + 4, y + 4, 3, 3, feTono(c, 1.6)); l.p(x + 5, y + 5, o); } else l.r(x + 2, y + 6, 7, 1, b);
}
function feDoblada(l, x, y, w, c) { // ropa doblada, 4 de alto
  l.r(x, y, w, 3, c); l.r(x, y, w, 1, feTono(c, 1.4)); l.r(x, y + 3, w, 1, feTono(c, 0.45)); l.p(x + w - 1, y + 1, feTono(c, 0.6));
}
function feHuevos(l, x, y, w, h, az) {
  l.r(x, y, w, h, 0x6a6470);
  for (let j = y + 1; j + 2 < y + h; j += 4) for (let i = x + 1; i + 2 < x + w; i += 4) {
    const c = az() < 0.7 ? [0xf0cca8, 0xfff0dc, 0xb88660] : [0xf4f0e8, 0xffffff, 0xb8b0b0];
    l.r(i, j, 3, 3, c[0]); l.p(i, j, c[1]); l.p(i + 1, j, c[1]); l.p(i + 2, j + 2, c[2]);
  }
}
function feSaco(l, x, y, r, c, az) { // saco abierto visto un poco de arriba
  l.elipse(x, y + 2, r + 1, r, 0x8a7450); l.elipse(x, y, r + 1, r - 1, 0xc8b080); l.elipse(x - 0.5, y - 0.6, r + 0.4, r - 1.8, 0xe4d2a4);
  l.elipse(x, y, r - 1, r - 2.4, c);
  for (let k = 0; k < r * 3; k++) l.p(x + az.entre(-r + 2, r - 2), y + az.entre(-r + 3, r - 4), az() < 0.5 ? feTono(c, 0.7) : feTono(c, 1.35));
}
function feQueso(l, x, y, tipo) {
  if (tipo === 0) { l.elipse(x, y + 2, 6, 3.4, 0xb07a18); l.elipse(x, y, 6, 3.4, 0xf2c84a); l.elipse(x - 1, y - 0.6, 4, 2, 0xffe48a); return; }
  if (tipo === 1) { l.r(x - 5, y - 1, 10, 5, 0xe8b830); l.r(x - 5, y - 2, 10, 2, 0xfff0a8); l.p(x - 2, y + 1, 0xb07a18); l.p(x + 2, y + 2, 0xb07a18); l.r(x - 5, y + 4, 10, 1, 0x9a6a14); return; }
  l.elipse(x, y + 1, 4, 3, 0xd8d0b8); l.elipse(x, y, 4, 2.6, 0xfaf6e8);
}
const FE_CACHUREOS = [
  (l, x, y) => { l.r(x, y, 12, 9, 0x4a3a2c); l.r(x + 1, y + 1, 7, 6, 0x5a7a80); l.p(x + 2, y + 2, 0xb8e0e0); l.r(x + 9, y + 2, 2, 1, 0xd8d0b8); l.r(x + 9, y + 4, 2, 1, 0xd8d0b8); }, // tele
  (l, x, y) => { l.r(x, y + 1, 11, 6, 0x8a2a2a); l.elipse(x + 3, y + 4, 2, 2, 0x2a2a30); l.elipse(x + 8, y + 4, 2, 2, 0x2a2a30); l.r(x + 1, y, 9, 1, 0xc8c8dc); }, // radio
  (l, x, y) => { [0x3a6ab8, 0xd84343, 0x3a9a6a].forEach((c, i) => { l.r(x + i, y + i * 3, 10, 3, c); l.r(x + i, y + 2 + i * 3, 10, 1, 0xf0ece0); }); }, // libros
  (l, x, y) => { l.r(x + 1, y + 4, 8, 3, 0x6a4a2a); l.r(x + 1, y + 1, 4, 4, 0x8a6238); l.r(x + 2, y + 7, 8, 1, 0x1a1a20); }, // bototo
  (l, x, y) => { l.elipse(x + 5, y + 3, 5, 3, 0xe8b830); l.r(x + 4, y + 6, 2, 3, 0x6a5a3a); l.r(x + 2, y + 9, 6, 1, 0x4a3a2a); }, // lámpara
  (l, x, y) => { l.elipse(x + 4, y + 4, 4, 4, 0xf0c8a0); l.r(x + 1, y, 7, 3, 0x8a5a2a); l.p(x + 3, y + 4, 0x111111); l.p(x + 6, y + 4, 0x111111); l.r(x + 2, y + 7, 5, 2, 0xd8508a); } // muñeca
];

// Pone la mercadería en un rectángulo. "largo" = el lado que corre junto a la calle va en x (true) o en y
function feExhibir(l, rubro, x, y, w, h, largo, s) {
  const az = feAzar(s + 11);
  const guarda = [l.x0, l.y0, l.x1, l.y1];
  l.recorte(Math.max(x, l.x0), Math.max(y, l.y0), Math.min(x + w, l.x1) - Math.max(x, l.x0), Math.min(y + h, l.y1) - Math.max(y, l.y0));
  if (rubro === 'verduras' || rubro === 'frutas') {
    const lista = FE_SURTIDO[rubro].slice(), n = 3 + (s % 2);
    const medida = largo ? w : h;
    for (let k = 0, p = 0; k < n; k++) {
      const que = lista.splice(az.entre(0, lista.length - 1), 1)[0];
      const t = k === n - 1 ? medida - p : Math.round(medida / n) + az.entre(-3, 3);
      if (largo) feCajon(l, que, x + p, y, t, h, az); else feCajon(l, que, x, y + p, w, t, az);
      p += t;
    }
  } else if (rubro === 'pescado') {
    l.r(x, y, w, h, 0x8a94a8); feHielo(l, x + 1, y + 1, w - 2, h - 2, az);
    if (largo) for (let i = x + 2, k = 0; i < x + w - 10; k++) { if (az() < 0.24) { feJaiba(l, i + 5, y + 5); feJaiba(l, i + 7, y + 11); i += 14; } else { const t = az.entre(0, 5) > 3 ? az.entre(1, 2) : 0; fePez(l, i, y + 2, t); fePez(l, i + 2, y + 8, t); i += 17; } }
    else for (let j = y + 2, k = 0; j < y + h - 5; j += 7, k++) { if (k % 5 === 4) feJaiba(l, x + (w >> 1), j + 3); else fePez(l, x + 1 + (k % 2) * 2, j, k % 4 === 2 ? 1 : 0); }
    l.p(x + 4, y + h - 3, 0xf6e24c); l.p(x + 5, y + h - 3, 0xd8bc20);
  } else if (rubro === 'huevos') {
    l.r(x, y, w, h, FE_MADERA[1]);
    if (largo) for (let i = x + 1; i < x + w - 8; i += 20) feHuevos(l, i, y + 1 + az.entre(0, 1), 18, h - 3, az);
    else for (let j = y + 1; j < y + h - 8; j += 16) feHuevos(l, x + 1, j, w - 2, 14, az);
  } else if (rubro === 'flores') {
    l.r(x, y, w, h, 0x1c2a22);
    const nx = largo ? Math.floor(w / 12) : 1, ny = largo ? Math.max(1, Math.round(h / 12)) : Math.floor(h / 12);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) feRamo(l, Math.round(x + (i + 0.5) * w / nx) + az.entre(-1, 1), Math.round(y + (j + 0.6) * h / ny), az);
  } else if (rubro === 'ropa') {
    l.r(x, y, w, h, 0x4a3a52); l.r(x, y, w, 1, 0x6a5672);
    if (largo) for (let i = x + 1; i < x + w - 8; i += 11) for (let j = y + h - 5; j >= y + 1; j -= 4) feDoblada(l, i, j, 10, az.uno(FE_TELAS));
    else for (let j = y + 2; j < y + h - 8; j += 14) { if (az() < 0.6) fePolera(l, x + Math.max(1, (w - 11) >> 1), j, az.uno(FE_TELAS), az); else { feDoblada(l, x + 2, j + 7, w - 4, az.uno(FE_TELAS)); feDoblada(l, x + 2, j + 3, w - 4, az.uno(FE_TELAS)); feDoblada(l, x + 2, j - 1, w - 4, az.uno(FE_TELAS)); } }
  } else if (rubro === 'quesos') {
    l.r(x, y, w, h, 0xe8e4d8); l.r(x, y + h - 1, w, 1, 0x9a968c);
    if (largo) for (let i = x + 8; i < x + w - 4; i += 13) { feQueso(l, i, y + 4, az.entre(0, 2)); feQueso(l, i + 3, y + 10, az.entre(0, 2)); }
    else for (let j = y + 5; j < y + h - 3; j += 9) feQueso(l, x + (w >> 1), j, az.entre(0, 2));
    for (let k = 0; k < 3; k++) l.linea(x + 6 + k * (w >> 2), y + h - 2, x + 10 + k * (w >> 2), y, 0xffffff, 0.3);      // vidrio
  } else if (rubro === 'abarrotes') {
    l.r(x, y, w, h, FE_MADERA[1]);
    const granos = [0x6a3a20, 0xf0e2c0, 0xa02a28, 0xe0a83a, 0x2a1a20, 0x7a8a3a, 0xc8501e];
    if (largo) for (let i = x + 8; i < x + w - 3; i += 15) for (let j = y + 6; j < y + h - 1; j += 11) feSaco(l, i, j, 7, az.uno(granos), az);
    else for (let j = y + 8; j < y + h - 4; j += 14) feSaco(l, x + (w >> 1), j, 6, az.uno(granos), az);
  } else if (rubro === 'comida') {
    l.r(x, y, w, h, 0x8a8a9a); l.r(x, y, w, 1, 0xd8d8e4); l.r(x, y + h - 1, w, 1, 0x4a4a5a);
    const cocina = (cx, cy, t) => {
      if (t === 0) { l.r(cx, cy, 18, 11, 0x26222c); for (let k = 0; k < 6; k++) { const a = cx + 3 + (k % 3) * 6, b = cy + 3 + (k > 2 ? 5 : 0); l.elipse(a, b, 2.4, 1.9, 0xb86a1c); l.p(a - 1, b - 1, 0xffc060); l.p(a, b - 1, 0xf09a34); } }         // sopaipillas
      else if (t === 1) { l.elipse(cx + 8, cy + 6, 7, 5, 0x5a5a6e); l.elipse(cx + 8, cy + 5, 7, 4.2, 0xb8b8cc); l.elipse(cx + 8, cy + 5, 5.4, 3, 0xd8781e); l.p(cx + 6, cy + 4, 0xffd070); l.p(cx + 9, cy + 5, 0x62a83c); l.p(cx + 10, cy + 4, 0xf6e24c); } // olla
      else if (t === 2) { l.r(cx, cy + 1, 18, 10, 0x3a1410); for (let k = 0; k < 14; k++) l.p(cx + az.entre(1, 16), cy + az.entre(2, 9), az() < 0.5 ? 0xff7a20 : 0xffc84a); for (let k = 0; k < 3; k++) { l.r(cx + 1, cy + 2 + k * 3, 16, 1, 0xb8a080); [3, 7, 11].forEach((q) => l.r(cx + q, cy + 1 + k * 3, 3, 2, q === 7 ? 0xd84343 : 0x7a3a20)); } } // anticuchos
      else { l.r(cx + 1, cy + 3, 15, 6, 0xf0ece0); for (let k = 0; k < 2; k++) { l.r(cx + 2, cy + 3 + k * 3, 13, 2, 0xe8b060); l.r(cx + 3, cy + 3 + k * 3, 11, 1, k ? 0x9ad04a : 0xd84343); } }                                               // completos
    };
    if (largo) for (let i = x + 1, k = s; i < x + w - 12; i += 20, k++) cocina(i, y + 2, k % 4);
    else for (let j = y + 2, k = s; j < y + h - 9; j += 14, k++) cocina(x, j, k % 4);
  } else {
    l.r(x, y, w, h, 0x5a4a6a);
    if (largo) for (let j = y + 1; j < y + h - 6; j += 11) for (let i = x + 2; i < x + w - 10; i += 14) az.uno(FE_CACHUREOS)(l, i, j + az.entre(0, 1));
    else for (let j = y + 2; j < y + h - 9; j += 13) az.uno(FE_CACHUREOS)(l, x + 2, j);
  }
  [l.x0, l.y0, l.x1, l.y1] = guarda;
}

// ---------------- Toldos ----------------

// Color de la lona en un punto. u = a lo largo de la calle, v = 0 en la cumbrera y 1 en el borde
function feLona(toldo, u, v, s) {
  const c = toldo.length > 1 ? toldo[Math.floor((u + (s % 8)) / 8) % 2] : toldo[0];
  let f = v < 0.08 ? 1.18 : v < 0.45 ? 1 : v < 0.75 ? 0.9 : 0.8;
  const pliegue = (u + (s % 13)) % 13;                  // pliegues de la lona
  if (toldo.length === 1) { if (pliegue === 0) f *= 0.8; else if (pliegue === 1) f += 0.12; } else if ((u + (s % 8)) % 8 === 0) f *= 0.86;
  return feTono(c, f);
}
// La ampolleta de abajo se trasluce en la lona: mancha tibia que se apaga con puntitos
function feTrasluz(l, cx, cy, r, x, y, w, h) {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      const d = Math.hypot(i - cx, (j - cy) * 1.7) / r;
      if (d < 0.5) l.p(i, j, 0xffd890, 0.22); else if (d < 0.75 && (i + j) % 2) l.p(i, j, 0xffd890, 0.2); else if (d < 1 && (i & 1) && (j & 1)) l.p(i, j, 0xffd890, 0.18);
    }
  }
}
function feAmpolleta(l, x, y) { l.r(x - 1, y - 3, 3, 1, 0x3a3a4a); l.r(x - 1, y - 2, 3, 3, 0xfff6d0); l.p(x - 2, y - 1, 0xffd070); l.p(x + 2, y - 1, 0xffd070); l.p(x, y + 1, 0xffd070); }

// Puesto que mira hacia abajo: 80 x 62
function fePuestoSur(l, x, y, rubro, e) {
  const w = 80, az = feAzar(e.s), T = e.toldo;
  // toldo con caída hacia la calle
  for (let v = 0; v < 22; v++) for (let u = 0; u < w; u++) l.p(x + u, y + v, feLona(T, u, v / 22, e.s));
  feTrasluz(l, x + 40, y + 24, 30, x, y, w, 22);
  if (T.length === 1 && az() < 0.7) { const a = x + az.entre(6, 56), b = y + az.entre(4, 11), c = feTono(T[0], 0.7); l.r(a, b, 13, 9, feTono(T[0], 1.14)); l.marco(a, b, 13, 9, c); } // parche
  // mesón
  l.r(x, y + 26, w, 26, 0x201824);
  feExhibir(l, rubro, x + 2, y + 29, w - 4, 23, true, e.s);
  // faldón del toldo, con ondas, y su sombra sobre la mercadería
  l.osc(x, y + 29, w, 2, 0.5); l.osc(x, y + 31, w, 2, 0.75);
  for (let u = 0; u < w; u++) {
    const raya = T.length > 1 ? (u + (e.s % 8)) % 8 : (u + 2) % 10;
    const punta = T.length > 1 ? (raya === 0 || raya === 7 ? 5 : 7) : (raya < 1 ? 5 : 6);
    const c = T.length > 1 ? T[Math.floor((u + (e.s % 8)) / 8) % 2] : T[0];
    l.p(x + u, y + 22, feTono(c, 0.55));
    for (let v = 1; v < punta; v++) l.p(x + u, y + 22 + v, feTono(c, v < 3 ? 1.12 : 0.95));
    l.p(x + u, y + 22 + punta, FE_TINTA);
  }
  // cartel sobre el toldo
  if (e.conCartel) {
    const cw = feAnchoTexto(e.cartel) + 8, cx = x + ((w - cw) >> 1), cy = y + 7;
    const claro = T.length > 1 || rubro === 'ropa';
    l.r(cx, cy, cw, 12, FE_TINTA); l.r(cx + 1, cy + 1, cw - 2, 10, claro ? 0xfff2cc : 0xf6e24c); l.r(cx + 1, cy + 9, cw - 2, 2, claro ? 0xe0c890 : 0xd8b020);
    feTexto(l, e.cartel, cx + 4, cy + 3, claro ? 0xa81e1e : 0x1c2a6a);
    l.p(cx + 3, cy - 1, 0xc8c8dc); l.p(cx + cw - 4, cy - 1, 0xc8c8dc);
  }
  // lo que cuelga del toldo
  if (rubro === 'ropa') for (let i = 0; i < 6; i++) fePolera(l, x + 5 + i * 12, y + 29, az.uno(FE_TELAS), az);
  if (rubro === 'quesos') for (let i = 0; i < 7; i++) { const a = x + 8 + i * 10; l.r(a, y + 28, 3, 6 + (i % 2) * 2, 0x8a2a20); l.r(a, y + 28, 1, 6, 0xc85a40); l.p(a + 1, y + 27, 0xf0e2c0); }
  if (rubro === 'verduras' || rubro === 'frutas' || rubro === 'pescado') { // la pesa
    const a = x + 66; l.r(a + 3, y + 27, 1, 3, 0xc8c8dc); l.elipse(a + 3, y + 33, 3.4, 3.4, 0x33334a); l.elipse(a + 3, y + 33, 2.4, 2.4, 0xffffff); l.linea(a + 3, y + 33, a + 4, y + 31, 0xd84343); l.r(a - 1, y + 39, 9, 1, 0xf4f4fc); l.r(a, y + 40, 7, 1, 0x8a8aa4); l.linea(a - 1, y + 39, a + 1, y + 36, 0x55556e); l.linea(a + 7, y + 39, a + 5, y + 36, 0x55556e);
  }
  // borde del mesón y frente
  l.r(x, y + 52, w, 1, FE_MADERA[4]); l.r(x, y + 53, w, 1, FE_MADERA[1]);
  const fr = y + 54, fh = 7;
  if (rubro === 'pescado') { l.r(x, fr, w, fh, 0xdce8f0); for (let u = 0; u < w; u += 8) l.r(x + u, fr, 1, fh, 0x9ab4c8); for (let u = 0; u < w; u++) l.p(x + u, fr + 3 + ((u >> 2) % 2), 0x2a6ac0); }
  else if (rubro === 'flores') { l.r(x, fr, w, fh, 0x1c2a22); for (let u = 3; u < w - 8; u += 12) { l.r(x + u, fr - 1, 9, fh, 0x2e3a5a); l.r(x + u, fr - 1, 9, 1, 0x6a7ab0); l.r(x + u, fr, 1, fh - 1, 0x4a5a8a); } }
  else if (rubro === 'comida' || e.frente === 0) { const c = rubro === 'comida' ? 0xd03030 : az.uno([0x2a6ac0, 0x2e8a3c, 0xd03030]); for (let v = 0; v < fh; v++) for (let u = 0; u < w; u++) { const q = ((u >> 2) + (v >> 2)) % 2; l.p(x + u, fr + v, feTono(q ? 0xf4ece0 : c, v > 4 ? 0.75 : 1)); } }
  else if (e.frente === 1) { const c = az.uno([0x3a6ab8, 0x3a8a5a, 0x8a3a5a, 0xc87a2a]); for (let u = 0; u < w; u++) { const q = (u + e.s) % 9; for (let v = 0; v < fh; v++) l.p(x + u, fr + v, feTono(c, (q < 2 ? 1.15 : q < 6 ? 0.95 : 0.7) * (v > 4 ? 0.85 : 1))); } }
  else { l.r(x, fr, w, fh, FE_MADERA[1]); for (let u = 0; u < w; u += 20) { l.r(x + u + 1, fr, 18, 2, FE_MADERA[3]); l.r(x + u + 1, fr + 3, 18, 2, FE_MADERA[2]); l.r(x + u + 1, fr + 6, 18, 1, FE_MADERA[1]); l.r(x + u + 3, fr, 2, fh, FE_MADERA[2]); l.r(x + u + 15, fr, 2, fh, FE_MADERA[2]); } }
  l.r(x, y + 61, w, 1, FE_TINTA);
  // pizarras de precios
  const n = rubro === 'ropa' || e.s % 3 === 1 ? 1 : 2;
  for (let k = 0; k < n; k++) fePizarra(l, az.uno(FE_PRECIOS), x + 5 + k * 40 + az.entre(0, 8), y + 48, k ? 0xffe04a : 0xf4f0e0);
  // fierros de los lados y ampolleta
  [0, w - 2].forEach((u) => { l.r(x + u, y + 24, 2, 37, FE_METAL[1]); l.r(x + u, y + 24, 1, 37, FE_METAL[3]); });
  feAmpolleta(l, x + 40, y + 32);
}

// Puesto que mira hacia arriba: 80 x 42 (se ve la mercadería desde atrás y el toldo cae hacia el otro lado)
function fePuestoNorte(l, x, y, rubro, e) {
  const w = 80, az = feAzar(e.s), T = e.toldo;
  l.r(x, y, w, 22, FE_MADERA[0]);
  feExhibir(l, rubro, x + 2, y + 1, w - 4, 20, true, e.s);
  l.r(x, y, w, 1, FE_MADERA[4]);
  l.osc(x, y + 18, w, 3, 0.6);
  for (let v = 0; v < 21; v++) for (let u = 0; u < w; u++) l.p(x + u, y + 21 + v, feTono(feLona(T, u, 1 - v / 21, e.s), 0.84));
  feTrasluz(l, x + 40, y + 20, 24, x, y + 21, w, 21);
  for (let u = 0; u < w; u++) { l.p(x + u, y + 20, FE_TINTA); l.p(x + u, y + 21, feTono(T[T.length > 1 ? Math.floor((u + (e.s % 8)) / 8) % 2 : 0], 1.2)); }
  l.r(x, y + 41, w, 1, FE_METAL[2]);
  [0, w - 2].forEach((u) => { l.r(x + u, y, 2, 21, FE_METAL[1]); l.r(x + u, y, 1, 21, FE_METAL[2]); });
  if (e.conCartel && az() < 0.6) { const a = x + az.entre(10, 50); l.r(a, y + 12, 12, 7, FE_MADERA[2]); l.r(a, y + 12, 12, 1, FE_MADERA[4]); l.r(a, y + 18, 12, 1, FE_MADERA[0]); } // pizarra por atrás
  feAmpolleta(l, x + 40, y + 17);
}

// Puesto que mira a un lado: 50 x 65. der = true mira a la derecha
function fePuestoLado(l, x, y, rubro, e, der) {
  const w = 50, h = 65, T = e.toldo, az = feAzar(e.s);
  const mx = der ? x + 32 : x, tx = der ? x : x + 16;           // dónde parten el mesón y el toldo
  l.r(mx, y, 18, h, FE_MADERA[0]);
  feExhibir(l, rubro, mx + (der ? 0 : 1), y + 2, 17, h - 4, false, e.s);
  l.osc(der ? mx : mx + 14, y, 4, h, 0.62);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < 34; i++) l.p(tx + i, y + j, feTono(feLona(T, j, der ? i / 34 : 1 - i / 34, e.s), der ? 0.86 : 1.04));
    const borde = der ? tx + 34 : tx - 1, onda = (j + (e.s % 8)) % 8 < 1 ? 0 : 1;
    l.p(borde - (der ? 1 - onda : -(1 - onda)), y + j, FE_TINTA);
  }
  feTrasluz(l, der ? tx + 32 : tx + 2, y + 32, 28, tx, y, 34, h);
  l.r(der ? mx + 17 : mx, y, 1, h, der ? FE_MADERA[1] : FE_MADERA[4]);
  l.r(x, y + h - 1, w, 1, feTono(T[0], 0.35));
  [0, h - 3].forEach((v) => { l.r(der ? x + 47 : x, y + v, 3, 3, FE_METAL[2]); l.p(der ? x + 47 : x, y + v, FE_METAL[3]); });
  if (rubro !== 'ropa') fePizarra(l, az.uno(['$500', '$990', '$800', '$600']), der ? mx - 2 : mx + 1, y + az.entre(24, 40));
  feAmpolleta(l, der ? mx + 3 : mx + 14, y + 33);
}

// Una isla completa, en px de dibujo
function feDibujarIsla(l, isla) {
  const id = isla.id;
  if (isla.izq || isla.der) {
    (isla.izq || []).forEach((r, i) => fePuestoLado(l, 0, i * 65, r, feEstilo(id, 'izq', i, r), false));
    (isla.der || []).forEach((r, i) => fePuestoLado(l, 50, i * 65, r, feEstilo(id, 'der', i, r), true));
    l.r(49, 0, 1, l.h, FE_METAL[3]); l.r(50, 0, 1, l.h, FE_METAL[1]);      // cumbrera
    // punta de abajo: se ve el costado del último puesto
    const y = l.h - 11, a = feEstilo(id, 'izq', (isla.izq || [0]).length - 1, isla.izq[isla.izq.length - 1]);
    l.r(0, y, l.w, 11, 0x1e1826);
    for (let i = 16; i < 84; i++) { const alto = 4 + Math.round((34 - Math.abs(i - 50)) / 7); for (let j = 0; j < 9; j++) l.p(i, y + j, feTono(a.toldo[a.toldo.length > 1 ? (i >> 3) % 2 : 0], j < alto ? 0.72 : 0.5)); }
    [[0, 16], [84, 16]].forEach(([i, n]) => { l.r(i, y, n, 1, FE_MADERA[4]); l.r(i, y + 1, n, 4, FE_MADERA[2]); l.r(i, y + 5, n, 1, FE_MADERA[0]); l.r(i, y + 6, n, 4, FE_MADERA[1]); });
    l.r(0, 0, l.w, 1, FE_TINTA); l.r(0, l.h - 1, l.w, 1, FE_TINTA); l.r(0, 0, 1, l.h, FE_TINTA); l.r(l.w - 1, 0, 1, l.h, FE_TINTA);
    return;
  }
  const norte = isla.norte ? 42 : 0;
  (isla.norte || []).forEach((r, i) => fePuestoNorte(l, i * 80, 0, r, feEstilo(id, 'norte', i, r)));
  (isla.sur || []).forEach((r, i) => fePuestoSur(l, i * 80, norte, r, feEstilo(id, 'sur', i, r)));
  if (isla.sur) { l.r(0, norte, l.w, 1, FE_METAL[3]); l.r(0, norte + 1, l.w, 1, FE_METAL[1]); }
  l.r(0, 0, l.w, 1, isla.norte ? FE_MADERA[3] : FE_TINTA); l.r(0, 0, 1, l.h, FE_TINTA); l.r(l.w - 1, 0, 1, l.h, FE_TINTA);
}

// Dónde está la ampolleta de cada puesto (px de dibujo)
function feFocosIsla(isla) {
  const norte = isla.norte ? 42 : 0;
  return [].concat((isla.norte || []).map((r, i) => [i * 80 + 40, 16]), (isla.sur || []).map((r, i) => [i * 80 + 40, norte + 31]),
    (isla.izq || []).map((r, i) => [14, i * 65 + 32]), (isla.der || []).map((r, i) => [85, i * 65 + 32]));
}

function feFranjasBrillo(d) {
  const focos = feFocosIsla(d.isla), acostada = feEsHorizontal(d.isla), eje = acostada ? 1 : 0;
  return [...new Set(focos.map((f) => f[eje]))].map((v) => {
    const a = Math.max(0, v - 9), lado = Math.min(19, (acostada ? d.h : d.w) - a);
    return acostada ? { x: 0, y: a, w: d.w, h: lado } : { x: a, y: 0, w: lado, h: d.h };
  });
}

// ---------------- Crear las texturas ----------------

// Lo llama crearPlaza (src/mapa.js). Los dibujos quedan guardados: la segunda partida no los repite.
function feCrearImagenes(escena, mapa) {
  Object.keys(mapa.imagenes).forEach((clave) => {
    if (escena.textures.exists(clave)) return;
    const d = mapa.imagenes[clave];
    const l = feLienzo(d.w, d.h);
    if (d.tipo === 'isla') { feDibujarIsla(l, d.isla); feBrillo(escena, clave, d.w, d.h, (b) => feFocosIsla(d.isla).forEach(([x, y]) => feChispa(b, x, y, 9))); }
    else if (FE_DIBUJOS[d.tipo]) FE_DIBUJOS[d.tipo](l, d, escena, clave);
    const t = l.textura(escena, clave);
    if (d.alto) { t.add('alto', 0, 0, 0, d.w, d.alto); t.add('bajo', 0, 0, d.alto, d.w, d.h - d.alto); }
  });
  // Ampolletas prendidas: encima de la oscuridad (800), se apagan de día (src/luces.js)
  mapa.brillos = [];
  mapa.adornos.forEach((a) => {
    const clave = a.clave + '_brillo';
    if (a.cuadro === 'alto' || !escena.textures.exists(clave)) return;
    const x = a.xc || a.x, y = a.yc || a.y, t = escena.textures.get(clave), d = mapa.imagenes[a.clave];
    // De una isla solo se dibujan las franjas con ampolletas: el resto de la imagen está vacío
    const franjas = d.tipo === 'isla' ? feFranjasBrillo(d) : [null];
    franjas.forEach((f, i) => {
      if (f && !t.has('f' + i)) t.add('f' + i, 0, f.x, f.y, f.w, f.h);
      const img = escena.add.image(x + (f ? f.x + f.w / 2 - d.w / 2 : 0) * FE_ESCALA, y + (f ? f.y + f.h / 2 - d.h / 2 : 0) * FE_ESCALA, clave, f ? 'f' + i : undefined);
      mapa.brillos.push(img.setScale(FE_ESCALA).setDepth(800.5));
    });
  });
}
