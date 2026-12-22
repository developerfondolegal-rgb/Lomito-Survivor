// ===============================================================
//  LA FERIA LIBRE RENOVADA (v0.76): LOS OBJETOS
//  (script clásico, solo define datos y funciones)
//
//  FE_DIBUJOS[tipo](l, d, escena, clave): pinta en el papel "l" (src/feria_dibujo.js) un
//  objeto del plano: arco, escenario, camiones, rumas, mesas, montones de cachureos,
//  carritos, letrero del pez, postes, cables con ampolletas y cajones.
//  "d" es la entrada de mapa.imagenes que puso src/feria_generar.js (medidas y variante).
//  Los que alumbran crean además su textura <clave>_brillo: lo que queda prendido encima
//  de la oscuridad (feBrillo).
// ===============================================================

const FE_AMP = [0xfffbe8, 0xffe08a, 0xffb040];   // ampolleta: centro, borde, resplandor

// Punto de luz con resplandor en escalones, para las texturas de brillo
function feChispa(l, x, y, r, gama) {
  const g = gama || FE_AMP;
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d <= 1) l.p(x + i, y + j, g[2], d < 0.5 ? 0.34 : d < 0.8 ? 0.16 : 0.07); }
  l.r(x - 1, y - 1, 3, 3, g[1]); l.p(x, y, g[0]); l.p(x, y - 1, g[0]);
}
function feBrillo(escena, clave, w, h, pintar) {
  if (!escena || escena.textures.exists(clave + '_brillo')) return;
  const l = feLienzo(w, h);
  pintar(l);
  l.textura(escena, clave + '_brillo');
}

function feRueda(l, x, y, r) { l.elipse(x, y, r, r, 0x14121a); l.elipse(x, y, r - 1.4, r - 1.4, 0x2a2834); l.elipse(x, y, r - 3.4, r - 3.4, 0x8a8aa4); l.p(x - 1, y - 1, 0xe4e4f0); l.p(x, y, 0x3a3a4a); }

const FE_CAMION_COLOR = [[0x1a4a8a, 0x2c6cc0, 0x5a9ae8], [0x8a1e1e, 0xc83430, 0xf06a54], [0x1e6a4a, 0x2f9a6a, 0x6ad09a], [0x9a6a10, 0xe0a424, 0xffd668]];

const FE_DIBUJOS = {
  // Arco de la entrada: 232 x 86. Los postes quedan al costado de la avenida
  arco: (l, d, escena, clave) => {
    const suelo = d.h, letrero = (c) => {
      const t = 'FERIA LIBRE', k = 3, w = feAnchoTexto(t, k), x = (d.w - w) >> 1, y = d.h - 47;
      return { t, k, w, x, y, c };
    };
    [0, d.w - 16].forEach((x) => {          // torres de fierro
      l.r(x, 24, 16, suelo - 28, 0x241e30);
      for (let y = 24; y < suelo - 6; y += 10) { l.linea(x + 2, y, x + 13, y + 9, FE_METAL[1]); l.linea(x + 13, y, x + 2, y + 9, FE_METAL[1]); l.r(x, y, 16, 1, FE_METAL[1]); }
      [0, 13].forEach((i) => { l.r(x + i, 20, 3, suelo - 26, FE_METAL[2]); l.r(x + i, 20, 1, suelo - 26, FE_METAL[3]); l.r(x + i + 2, 20, 1, suelo - 26, FE_METAL[0]); });
      l.r(x - 1, suelo - 8, 18, 8, 0x6a6470); l.r(x - 1, suelo - 8, 18, 2, 0x9a94a0); l.r(x - 1, suelo - 1, 18, 1, FE_TINTA);
    });
    const y0 = d.h - 56;
    l.r(4, y0, d.w - 8, 34, FE_TINTA); l.r(5, y0 + 1, d.w - 10, 32, 0xf2b63c); l.r(5, y0 + 1, d.w - 10, 1, 0xffe9a0); l.r(5, y0 + 32, d.w - 10, 1, 0xa86a14);
    l.r(9, y0 + 5, d.w - 18, 24, FE_TINTA); l.r(10, y0 + 6, d.w - 20, 22, 0x8a1c20); l.r(10, y0 + 6, d.w - 20, 3, 0x6a1218); l.r(10, y0 + 24, d.w - 20, 4, 0xa82a28);
    // tomate y lechuga a los lados del nombre
    const az = feAzar(5);
    [[24, y0 + 17], [d.w - 25, y0 + 17]].forEach(([x, y]) => { feBola(l, x, y, 8, FE_GAMAS.tomate); l.r(x - 3, y - 9, 7, 2, 0x3e8a38); l.r(x, y - 11, 2, 3, 0x62a83c); l.p(x - 5, y - 8, 0x24602a); l.p(x + 5, y - 8, 0x24602a); l.r(x - 5, y - 5, 2, 3, 0xffd8c0); });
    const q = letrero();
    feTexto(l, q.t, q.x, q.y, 0xfff2cc, q.k, 0x3a0a10);
    // guirnalda de banderines bajo el letrero
    for (let x = 18, k = 0; x < d.w - 22; x += 9, k++) { const c = [0xd84343, 0xffd23a, 0x3a9a6a, 0x3a7ad8, 0xf0ece0][k % 5], y = y0 + 34 + Math.round(Math.sin((x - 18) / (d.w - 40) * Math.PI) * 5); l.r(x, y, 9, 1, 0x2a2430); for (let j = 0; j < 6; j++) l.r(x + 1 + (j >> 1), y + 1 + j, 7 - (j >> 1) * 2, 1, j > 3 ? feTono(c, 0.75) : c); }
    const focos = []; for (let x = 7; x < d.w - 5; x += 9) focos.push([x, y0 + 3], [x, y0 + 31]); [y0 + 12, y0 + 21].forEach((y) => focos.push([7, y], [d.w - 8, y]));
    focos.forEach(([x, y]) => { l.r(x - 1, y - 1, 3, 3, 0xffe08a); l.p(x, y, 0xffffff); });
    feBrillo(escena, clave, d.w, d.h, (b) => { feTexto(b, q.t, q.x, q.y, 0xfff2cc, q.k); focos.forEach(([x, y]) => feChispa(b, x, y, 4)); });
  },

  // Escenario visto de frente: 320 x 134
  escenario: (l, d, escena, clave) => {
    const w = d.w, az = feAzar(9);
    l.r(0, 0, w, 66, 0x1c1230);
    for (let x = 14; x < w - 14; x++) { const q = Math.sin(x * 0.42) + Math.sin(x * 0.17) * 0.6; const c = q > 0.7 ? 0x7a2a6a : q > -0.2 ? 0x561c54 : 0x361038; for (let y = 5; y < 66; y++) l.p(x, y, feTono(c, y < 12 ? 0.7 : y > 56 ? 0.75 : 1)); }
    // fierros del techo y torres
    l.r(0, 0, w, 6, 0x241e30); for (let x = 0; x < w; x += 8) { l.linea(x, 0, x + 7, 5, FE_METAL[2]); l.linea(x + 7, 0, x, 5, FE_METAL[1]); } l.r(0, 0, w, 1, FE_METAL[3]); l.r(0, 5, w, 1, FE_METAL[1]);
    // cartel
    const t = 'GRAN BINGO BAILABLE', k = 2, tw = feAnchoTexto(t, k), tx = (w - tw) >> 1;
    l.r(tx - 9, 11, tw + 18, 20, FE_TINTA); l.r(tx - 8, 12, tw + 16, 18, 0xffd23a); l.r(tx - 6, 14, tw + 12, 14, 0x2a1a6a); feTexto(l, t, tx, 16, 0xfff2cc, k, 0xb02a5a);
    // piso de tablas
    for (let y = 60; y < 110; y++) { const c = [0x7a4c2c, 0x8d5a34, 0x84522f][Math.floor((y - 60) / 6) % 3]; for (let x = 0; x < w; x++) l.p(x, y, feTono(c, y < 66 ? 0.65 : (y - 60) % 6 === 0 ? 0.62 : 1)); }
    for (let k2 = 0; k2 < 46; k2++) l.r(az.entre(0, w), 60 + az.entre(0, 7) * 6 + 1, 1, 5, 0x5e3b20);
    // parlantes
    [4, w - 40].forEach((x) => { l.r(x, 20, 36, 82, FE_TINTA); l.r(x + 1, 21, 34, 80, 0x26222e); l.r(x + 1, 21, 34, 1, 0x4a4658); [[36, 10], [62, 10], [86, 9]].forEach(([y, r]) => { l.elipse(x + 18, y, r, r, 0x100e16); l.elipse(x + 18, y, r - 2, r - 2, 0x3a3648); l.elipse(x + 18, y, r - 5, r - 5, 0x1a1822); l.p(x + 15, y - 3, 0x7a7690); }); l.r(x + 1, 48, 34, 1, 0x14121a); l.r(x + 1, 74, 34, 1, 0x14121a); });
    // batería, micrófono, teclado y tómbola
    const cx = 206; l.elipse(cx, 78, 13, 12, 0x8a1c20); l.elipse(cx, 78, 10, 9.4, 0xf0ece0); feTexto(l, 'LF', cx - 3, 76, 0xb02a28); [[-20, 74, 0xc83430], [19, 74, 0xc83430]].forEach(([a, y, c]) => { l.r(cx + a - 7, y - 4, 14, 9, c); l.r(cx + a - 7, y - 5, 14, 2, 0xf4f0fa); l.r(cx + a - 6, y + 5, 1, 9, FE_METAL[2]); l.r(cx + a + 6, y + 5, 1, 9, FE_METAL[2]); }); [[-25, 62], [25, 62]].forEach(([a, y]) => { l.elipse(cx + a, y, 8, 1.8, 0xffd23a); l.r(cx + a, y + 2, 1, 20, FE_METAL[2]); });
    l.r(156, 60, 2, 36, FE_METAL[2]); l.r(150, 95, 14, 2, FE_METAL[1]); l.linea(157, 60, 151, 56, FE_METAL[2]); l.elipse(150, 55, 2.4, 2.4, 0x3a3a4a); l.p(149, 54, 0xe4e4f0);
    l.r(78, 72, 40, 7, FE_TINTA); l.r(79, 73, 38, 5, 0xf4f4fa); for (let x = 82; x < 116; x += 3) l.r(x, 73, 1, 3, 0x1a1a24); l.linea(84, 79, 108, 98, FE_METAL[1]); l.linea(108, 79, 84, 98, FE_METAL[1]);
    l.elipse(256, 82, 11, 11, 0x8a6a2a); l.elipse(256, 82, 9.6, 9.6, 0x3a3040); for (let k2 = 0; k2 < 18; k2++) { const a = az() * 6.28, r = az() * 7.5; feBola(l, Math.round(256 + Math.cos(a) * r), Math.round(82 + Math.sin(a) * r * 0.9), 1, az.uno([FE_GAMAS.tomate, FE_GAMAS.limon, FE_GAMAS.blanco, FE_GAMAS.pera])); } l.linea(247, 74, 265, 90, 0xd8b050); l.linea(247, 90, 265, 74, 0xd8b050); l.r(246, 94, 3, 8, FE_MADERA[2]); l.r(263, 94, 3, 8, FE_MADERA[2]);
    // borde y frente
    l.r(0, 110, w, 2, 0xd9a463); l.r(0, 112, w, 21, 0x241a34);
    for (let x = 0; x < w; x++) { const q = (x % 16), y = 113 + Math.round(6 - Math.abs(q - 8) * 0.7); for (let j = 113; j < y + 4; j++) l.p(x, j, (x >> 4) % 2 ? 0xc02c4a : 0xf0ece0); }
    feTexto(l, 'JUNTA DE VECINOS', (w - feAnchoTexto('JUNTA DE VECINOS')) >> 1, 125, 0xffd23a);
    l.r(0, 133, w, 1, FE_TINTA); l.r(0, 0, 1, d.h, FE_TINTA); l.r(w - 1, 0, 1, d.h, FE_TINTA);
    const focos = []; for (let x = 8; x < w; x += 14) focos.push([x, 111]);
    const altos = [[60, 7, 0xff5ab0], [110, 7, 0x5ad0ff], [160, 7, 0xffe08a], [210, 7, 0xff5ab0], [260, 7, 0x5ad0ff]];
    altos.forEach(([x, y, c]) => { l.r(x - 4, y - 2, 9, 6, 0x14121a); l.r(x - 3, y + 3, 7, 2, c); });
    focos.forEach(([x, y]) => l.r(x - 1, y - 1, 3, 3, 0xffe08a));
    feBrillo(escena, clave, w, d.h, (b) => {
      altos.forEach(([x, y, c]) => { for (let j = 0; j < 84; j++) { const a = 3 + j * 0.24; for (let i = Math.ceil(-a); i <= a; i++) if ((x + i + j) % 2 === 0) b.p(x + i + Math.round((160 - x) * j / 260), y + 5 + j, c, 0.3 * (1 - j / 90)); } });
      feTexto(b, t, tx, 16, 0xfff2cc, k); altos.forEach(([x, y, c]) => feChispa(b, x, y + 4, 5, [0xffffff, c, c])); focos.forEach(([x, y]) => feChispa(b, x, y, 4));
    });
  },

  // Camión de carga visto de lado: 160 x 98, la cabina a la derecha (o al revés)
  camion: (l, d) => {
    const c = FE_CAMION_COLOR[d.camion.color], az = feAzar(40 + d.camion.color), M = FE_MADERA;
    // carga
    const que = d.camion.carga;
    l.recorte(8, 4, 100, 50);
    if (que === 'cajones') { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) if (j < 2 || i !== 1) feCajon(l, az.uno(['tomate', 'naranja', 'manzana', 'limon', 'lechuga']), 10 + i * 19, 42 - j * 15, 18, 15, az); }
    else if (que === 'papas') { for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - j; i++) { const x = 18 + i * 17 + j * 8, y = 46 - j * 11; l.elipse(x, y, 9, 6.6, 0x7a5a34); l.elipse(x - 1, y - 1, 8, 5.4, 0xb08a54); l.elipse(x - 2, y - 2, 5, 2.6, 0xd0ac74); l.r(x + 5, y - 4, 2, 3, 0xe8d8a8); l.linea(x - 6, y + 2, x + 5, y + 3, 0x8a6a40); } }
    else for (let j = 0; j < 5; j++) for (let i = 0; i < 9 - j; i++) feProducto(l, que === 'zapallos' ? 'zapallo' : 'sandia', 14 + i * 11 + j * 6, 48 - j * 8, az);
    l.todo();
    // barandas y piso
    l.r(4, 48, 108, 32, FE_TINTA);
    for (let j = 0; j < 4; j++) { l.r(5, 49 + j * 7, 106, 6, M[2]); l.r(5, 49 + j * 7, 106, 1, M[4]); l.r(5, 54 + j * 7, 106, 1, M[1]); }
    for (let x = 6; x < 110; x += 20) { l.r(x, 45, 4, 33, c[1]); l.r(x, 45, 1, 33, c[2]); l.r(x + 3, 45, 1, 33, c[0]); }
    l.r(5, 77, 106, 3, c[0]); l.r(5, 80, 118, 5, 0x1e1a26);
    // cabina
    l.r(113, 28, 42, 54, FE_TINTA); l.r(114, 29, 34, 52, c[1]); l.r(148, 46, 7, 35, c[1]); l.r(114, 29, 34, 3, c[2]); l.r(114, 78, 41, 3, c[0]); l.r(114, 29, 2, 50, c[2]);
    for (let y = 28; y < 46; y++) for (let x = 149 - Math.round((46 - y) * 0.15); x < 156; x++) { const k = (y * l.w + x) * 4; l.d[k + 3] = 0; }
    l.r(120, 35, 25, 16, FE_TINTA); l.r(121, 36, 23, 14, 0x2e4c6a); l.r(121, 36, 23, 3, 0x6a94b8); l.linea(126, 49, 134, 37, 0xa8cce4); l.linea(128, 49, 136, 37, 0xa8cce4);
    l.r(119, 54, 1, 24, c[0]); l.r(143, 54, 1, 24, c[0]); l.r(136, 58, 5, 2, 0xe4e4f0); l.r(121, 64, 22, 3, 0xf4f0e4); l.r(148, 54, 7, 1, c[2]);
    l.r(151, 62, 5, 6, 0xfff3b0); l.r(151, 62, 5, 1, 0xffffff); l.r(150, 74, 7, 5, FE_METAL[2]); l.r(150, 74, 7, 1, FE_METAL[3]);
    l.r(4, 72, 3, 4, 0xff4040); l.r(112, 60, 3, 20, 0x2a2834);
    [26, 48, 134].forEach((x) => { l.elipse(x, 85, 11, 10, FE_TINTA); feRueda(l, x, 86, 9); });
    l.contorno();
    if (d.camion.hacia === 'izq') l.espejo();
  },

  ruma: (l, d) => {
    const az = feAzar(70 + d.semilla), w = d.w, h = d.h, M = FE_MADERA;
    if (d.ruma === 'pallet') {
      l.r(1, h - 9, w - 2, 8, M[1]); for (let x = 2; x < w - 4; x += 8) l.r(x, h - 9, 6, 2, M[3]); [2, (w >> 1) - 3, w - 8].forEach((x) => l.r(x, h - 6, 6, 5, M[2])); l.r(1, h - 1, w - 2, 1, FE_TINTA);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) feCajon(l, az() < 0.2 ? null : az.uno(['tomate', 'naranja', 'lechuga', 'choclo', 'pera']), 2 + i * ((w - 4) >> 1), h - 26 - j * 14, (w - 4) >> 1, 16, az);
    } else if (d.ruma === 'sacos') {
      [[0, 0, 3], [1, 6, 2], [2, 12, 1]].forEach(([j, dx, n]) => { for (let i = 0; i < n; i++) { const x = 8 + dx + i * 14, y = h - 8 - j * 10; l.elipse(x, y, 8, 6.4, FE_TINTA); l.elipse(x, y, 7.2, 5.6, 0x9a7a48); l.elipse(x - 1, y - 1, 6, 4.2, 0xc4a068); l.elipse(x - 2, y - 2, 3.4, 1.8, 0xe0c490); l.linea(x - 4, y + 2, x + 4, y + 2, 0xc02c2c); } });
    } else {
      const que = d.ruma === 'zapallos' ? 'zapallo' : 'sandia', n = Math.floor((w - 8) / 11), filas = Math.floor((h - 10) / 8);
      l.r(0, h - 8, w, 8, FE_TINTA); l.r(1, h - 7, w - 2, 5, M[2]); l.r(1, h - 7, w - 2, 1, M[4]);
      for (let j = filas - 1; j >= 0; j--) for (let i = 0; i < n - (j > filas - 3 ? 2 : 0); i++) feProducto(l, que, 8 + i * 11 + (j % 2) * 4 + (j > filas - 3 ? 9 : 0), h - 11 - j * 8, az);
      for (let j = 1; j < filas; j++) for (let i = 0; i < n - (j > filas - 3 ? 2 : 0); i++) if (az() < 0.35) feProducto(l, que, 8 + i * 11 + (j % 2) * 4 + (j > filas - 3 ? 9 : 0), h - 11 - j * 8 + 3, az);
      l.r(0, h - 8, w, 1, FE_TINTA); l.r(1, h - 7, w - 2, 5, M[2]); l.r(1, h - 7, w - 2, 1, M[4]); l.r(0, h - 1, w, 1, FE_TINTA);
      if (que === 'sandia') { l.elipse(14, h - 12, 7, 5, 0x1f5a28); l.elipse(14, h - 13, 6, 4, 0xf0f0d0); l.elipse(14, h - 13, 5.2, 3.4, 0xe03a3a); [[11, -14], [14, -12], [17, -14], [14, -15]].forEach(([x, y]) => l.p(x, h + y, 0x1a1010)); }
      fePizarra(l, que === 'sandia' ? '$1500' : '$2000', w - 28, h - 12, 0xffe04a);
    }
    l.contorno();
  },

  // Mesa de la cocinería con sillas plásticas: 60 x 40
  mesa: (l, d) => {
    const s = d.semilla, sillas = [[0xd03030, 0xf06a54, 0x8a1c20], [0xf0ece0, 0xffffff, 0xa8a4b4], [0x2c6cc0, 0x5a9ae8, 0x1a4a8a]][s];
    const silla = (x, y, atras) => { if (atras) { l.r(x, y, 12, 9, sillas[0]); l.r(x, y, 12, 2, sillas[1]); l.r(x + 3, y + 3, 6, 3, sillas[2]); } else { l.r(x, y, 12, 8, sillas[0]); l.r(x, y, 12, 1, sillas[1]); l.r(x, y + 6, 12, 2, sillas[2]); l.r(x + 1, y + 8, 2, 3, sillas[2]); l.r(x + 9, y + 8, 2, 3, sillas[2]); } };
    silla(12, 1, true); silla(35, 1, true); silla(12, 29, false); silla(35, 29, false);
    const c = [0xd03030, 0x2e8a3c, 0xe0a424][s];
    for (let y = 7; y < 31; y++) for (let x = 5; x < 55; x++) { const q = ((x >> 2) + (y >> 2)) % 2; l.p(x, y, feTono(q ? 0xf4ece0 : c, y > 27 ? 0.7 : y < 8 ? 1.15 : 1)); }
    l.r(5, 27, 50, 1, 0x6a5a5a);
    [[15, 14], [38, 19]].forEach(([x, y], k) => { l.elipse(x, y, 6, 4, 0xb8b8cc); l.elipse(x, y - 0.6, 5.4, 3.4, 0xffffff); if ((k + s) % 2) { l.elipse(x, y - 1, 3.6, 2, 0xd8781e); l.p(x - 1, y - 2, 0x62a83c); l.p(x + 1, y - 1, 0xffd070); } else { l.elipse(x, y - 1, 3, 2, 0xb86a1c); l.p(x - 1, y - 2, 0xffc060); } });
    l.r(27, 10, 4, 9, 0x5a2a10); l.r(27, 10, 1, 9, 0x9a5a30); l.r(28, 7, 2, 3, 0x5a2a10); l.r(27, 13, 4, 3, 0xd84343);   // bebida
    l.r(46, 11, 3, 5, 0xd84343); l.r(46, 10, 3, 1, 0xffffff); l.r(22, 21, 4, 4, 0x4a7a3a); l.r(23, 20, 2, 1, 0xd8508a);
    l.contorno();
  },

  // Montones de la cola de la feria: 48 x 40
  cachureo: (l, d) => {
    const s = d.semilla, M = FE_MADERA, az = feAzar(90 + s), C = FE_CACHUREOS;
    if (s === 0) { // cómoda con tele
      l.r(4, 16, 38, 22, M[1]); l.r(4, 16, 38, 3, M[3]); [[6, 21], [25, 21], [6, 29], [25, 29]].forEach(([x, y]) => { l.r(x, y, 16, 7, M[2]); l.r(x, y, 16, 1, M[3]); l.r(x + 7, y + 3, 2, 1, 0xffd23a); });
      l.r(7, 2, 21, 15, 0x3a2e3a); l.r(9, 4, 13, 10, 0x4a7a88); l.linea(11, 12, 18, 5, 0xb8e0e8); l.r(24, 5, 2, 2, 0xd8d0b8); l.r(24, 9, 2, 2, 0xd8d0b8); l.linea(14, 2, 9, -3, FE_METAL[3]); C[4](l, 31, 6);
    } else if (s === 1) { // sillón viejo
      l.r(3, 9, 42, 24, 0x6a3a5a); l.r(3, 9, 42, 3, 0xa86a94); l.r(6, 13, 36, 10, 0x8a4e78); l.r(2, 17, 8, 18, 0x7a4468); l.r(38, 17, 8, 18, 0x5a2e4c); l.r(2, 17, 8, 2, 0xa86a94); l.r(38, 17, 8, 2, 0x8a4e78); l.r(10, 23, 28, 9, 0x9a5a86); l.r(10, 23, 28, 2, 0xb87aa4); l.r(24, 23, 1, 9, 0x5a2e4c); l.r(28, 15, 6, 4, 0xe0c490); l.r(5, 35, 4, 3, M[1]); l.r(39, 35, 4, 3, M[1]); C[5](l, 13, 13);
    } else if (s === 2) { // cerro de ropa
      for (let k = 0; k < 60; k++) { const t = az(), y = 5 + Math.floor(t * 30), m = 4 + t * 17; const x = Math.round(23 + (az() * 2 - 1) * m), c = az.uno(FE_TELAS); l.r(x - 4, y, 9, 3, c); l.r(x - 4, y, 9, 1, feTono(c, 1.35)); l.r(x - 4, y + 3, 9, 1, feTono(c, 0.5)); }
      fePolera(l, 17, 4, 0xe8b830, az);
    } else if (s === 3) { // refrigerador y cocina
      l.r(4, 0, 18, 38, 0xc8d0dc); l.r(4, 0, 2, 38, 0xf4f8ff); l.r(20, 0, 2, 38, 0x8a92a8); l.r(4, 12, 18, 1, 0x6a7288); l.r(18, 5, 1, 5, 0x55556e); l.r(18, 15, 1, 8, 0x55556e); l.r(8, 26, 5, 7, 0xb07048);
      l.r(24, 14, 20, 24, 0xe0dcd0); l.r(24, 14, 20, 3, 0x3a3a4a); [[28, 13], [38, 13]].forEach(([x, y]) => l.elipse(x, y, 3, 1.4, 0x1a1a24)); l.r(27, 22, 14, 11, 0x2a2834); l.r(28, 23, 5, 3, 0x6a6a88); l.r(26, 18, 2, 2, 0xd84343); l.r(31, 18, 2, 2, 0x55556e); l.r(36, 18, 2, 2, 0x55556e);
    } else if (s === 4) { // bicicleta y cajas
      l.r(2, 20, 20, 18, 0xb08a54); l.r(2, 20, 20, 2, 0xd8b47a); l.r(11, 20, 2, 18, 0x8a6a3a); C[2](l, 5, 11); C[0](l, 25, 26); C[1](l, 33, 18);
      [[15, 26], [35, 26]].forEach(([x, y]) => { for (let a = 0; a < 40; a++) l.p(Math.round(x + Math.cos(a / 6.4) * 8), Math.round(y - 12 + Math.sin(a / 6.4) * 8), 0x14121a); l.p(x, y - 12, 0xe4e4f0); }); l.linea(15, 14, 22, 5, 0xd84343); l.linea(22, 5, 31, 6, 0xd84343); l.linea(31, 6, 35, 14, 0xd84343); l.linea(22, 5, 25, 14, 0xd84343); l.linea(25, 14, 31, 6, 0xd84343); l.linea(15, 14, 25, 14, 0xd84343); l.r(19, 3, 6, 2, 0x2a2430); l.r(29, 3, 6, 1, 0xc8c8dc);
    } else { // mesa con de todo
      l.r(2, 18, 44, 5, M[3]); l.r(2, 18, 44, 1, M[4]); l.r(2, 23, 44, 2, M[1]); l.r(4, 25, 3, 13, M[2]); l.r(41, 25, 3, 13, M[2]); C[1](l, 4, 11); C[4](l, 18, 8); C[3](l, 31, 10); C[2](l, 11, 27); C[5](l, 27, 28);
    }
    l.contorno();
  },

  // Carrito con quitasol: 46 x 54
  carrito: (l, d) => {
    const sopa = d.carrito === 'sopaipillas', a = sopa ? 0xd83434 : 0x2c6cc0, b = sopa ? 0xffd23a : 0xf4f4fa;
    // cuerpo
    l.r(4, 30, 38, 18, sopa ? 0xe0a424 : 0xd8e4f0); l.r(4, 30, 38, 2, 0xffffff); l.r(4, 44, 38, 4, sopa ? 0xa86a14 : 0x8aa0b8); l.r(40, 32, 2, 16, sopa ? 0xa86a14 : 0x8aa0b8);
    const t = sopa ? 'SOPAIPA' : 'MOTE'; feTexto(l, t, 23 - (feAnchoTexto(t) >> 1), 36, sopa ? 0x8a1c20 : 0x1a4a8a);
    if (sopa) { l.r(7, 24, 32, 7, 0x26222c); for (let k = 0; k < 5; k++) { l.elipse(11 + k * 6, 27, 2.6, 2, 0xb86a1c); l.p(10 + k * 6, 26, 0xffc060); } } else [8, 17, 26].forEach((x, k) => { l.r(x, 21, 7, 10, 0xb8d8e8); l.r(x + 1, 24, 5, 6, k === 1 ? 0xe4c88a : 0xd8781e); l.r(x + 1, 22, 1, 7, 0xffffff); l.p(x + 3, 26, 0x8a3a10); });
    [11, 35].forEach((x) => feRueda(l, x, 48, 5));
    l.r(22, 12, 2, 18, FE_METAL[3]); l.r(23, 12, 1, 18, FE_METAL[1]);
    // quitasol a gajos
    for (let y = 0; y < 15; y++) { const m = Math.round(Math.sqrt(1 - ((14 - y) / 15) ** 2) * 21); for (let i = -m; i <= m; i++) { const g = Math.floor((i / (m + 0.01) + 1) * 3.5); l.p(23 + i, 1 + y, feTono(g % 2 ? b : a, i < -m * 0.3 ? 1.12 : i > m * 0.5 ? 0.72 : 0.95)); } }
    for (let i = -20; i <= 20; i++) if ((i + 60) % 6 < 4) l.p(23 + i, 16, feTono(Math.floor((i / 21 + 1) * 3.5) % 2 ? b : a, 0.7));
    l.contorno();
  },

  // Letrero de la pescadería: un pez de neón sobre dos fierros, 96 x 74
  pez: (l, d, escena, clave) => {
    [22, 72].forEach((x) => { l.r(x, 48, 3, 26, FE_METAL[1]); l.r(x, 48, 1, 26, FE_METAL[3]); });
    l.r(2, 4, 92, 48, FE_TINTA); l.r(3, 5, 90, 46, 0x14284a); l.r(3, 5, 90, 2, 0x3a5a8a); l.marco(5, 7, 86, 42, 0x24406a);
    const pez = (q, c, o) => {
      for (let a = 0; a < 90; a++) { const t = a / 90 * 6.283, x = 42 + Math.cos(t) * 25, y = 21 + Math.sin(t) * 10; q.r(Math.round(x), Math.round(y), 2, 2, c); }
      q.linea(67, 20, 80, 11, c); q.linea(67, 22, 80, 31, c); q.linea(80, 11, 75, 21, c); q.linea(80, 31, 75, 21, c); q.linea(68, 20, 81, 11, c); q.linea(68, 22, 81, 31, c);
      q.linea(36, 11, 44, 7, c); q.linea(44, 7, 52, 12, c); q.r(25, 18, 3, 3, o); for (let k = 0; k < 3; k++) for (let j = -4; j <= 4; j++) q.p(38 + k * 8 + Math.round(2 - (j * j) / 8), 21 + j, o);
      feTexto(q, 'PESCADERIA', 48 - feAnchoTexto('PESCADERIA', 2) / 2 | 0, 37, o, 2);
    };
    pez(l, 0x2a9ad8, 0xc85a94);
    feBrillo(escena, clave, d.w, d.h, (b) => {
      const luz = feLienzo(d.w, d.h); pez(luz, 0x7ae8ff, 0xff9ad0);
      for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const k = (y * d.w + x) * 4; if (!luz.d[k + 3]) continue; const c = (luz.d[k] << 16) | (luz.d[k + 1] << 8) | luz.d[k + 2]; [[-1, 0], [1, 0], [0, -1], [0, 1], [-2, 0], [2, 0], [0, 2], [0, -2]].forEach(([a, e]) => { if (!(b.d[((y + e) * d.w + x + a) * 4 + 3] > 200)) b.p(x + a, y + e, c, 0.16); }); }
      pez(b, 0x9af0ff, 0xffb0dc);
    });
  },

  // Poste de luz con dos ampolletas: 16 x 74
  poste: (l, d, escena, clave) => {
    l.r(6, 8, 4, 62, FE_MADERA[1]); l.r(6, 8, 1, 62, FE_MADERA[3]); l.r(7, 8, 1, 62, FE_MADERA[2]); l.r(3, 68, 10, 5, 0x6a6470); l.r(3, 68, 10, 1, 0xa09aa8);
    l.r(1, 10, 14, 2, FE_MADERA[2]); l.r(1, 10, 14, 1, FE_MADERA[4]); l.r(6, 40, 4, 7, 0xf0ece0); l.r(7, 42, 2, 1, 0xd84343); l.r(7, 44, 2, 1, 0x55556e);
    [[3, 14], [12, 14]].forEach(([x, y]) => { l.r(x - 1, y - 2, 3, 1, 0x3a3a4a); l.r(x - 1, y - 1, 3, 4, 0xffe08a); });
    l.contorno();
    feBrillo(escena, clave, 32, 90, (b) => { feChispa(b, 11, 22, 8); feChispa(b, 20, 22, 8); });
  },

  // Cable con ampolletas entre dos puntos
  cable: (l, d, escena, clave) => {
    const x0 = 6, y0 = 4 + (d.dy < 0 ? -d.dy : 0), n = Math.max(2, Math.round(Math.hypot(d.dx, d.dy) * 1.4));
    const punto = (t) => [Math.round(x0 + d.dx * t), Math.round(y0 + d.dy * t + Math.sin(t * Math.PI) * d.comba)];
    for (let k = 0; k <= n; k++) { const [x, y] = punto(k / n); l.p(x, y, 0x14121a); }
    const focos = Math.max(3, Math.round(Math.hypot(d.dx, d.dy) / 17));
    const lista = Array.from({ length: focos }, (q, i) => punto((i + 0.5) / focos));
    lista.forEach(([x, y]) => { l.r(x - 1, y + 1, 3, 1, 0x3a3a4a); l.r(x - 1, y + 2, 3, 3, d.frio ? 0xd8f0ff : 0xffe08a); });
    feBrillo(escena, clave, d.w, d.h, (b) => lista.forEach(([x, y]) => feChispa(b, x, y + 3, 6, d.frio ? [0xffffff, 0xd8f0ff, 0x8accff] : FE_AMP)));
  },

  // Cajones apilados: 22 x 28
  cajones: (l, d) => {
    const az = feAzar(200 + d.semilla), que = { tomates: 'tomate', naranjas: 'naranja', lechugas: 'lechuga', limones: 'limon', manzanas: 'manzana' }[d.fruta];
    const M = FE_MADERA;
    l.r(1, 17, 20, 10, M[1]); [17, 20, 23].forEach((y) => { l.r(1, y, 20, 2, M[3]); l.r(1, y + 2, 20, 1, M[1]); }); l.r(3, 17, 2, 10, M[2]); l.r(17, 17, 2, 10, M[2]); l.r(1, 26, 20, 1, M[0]);
    feCajon(l, que, 1, 2, 20, 16, az);
    if (!que) { l.r(5, 5, 9, 6, 0x3e8a38); l.r(7, 4, 5, 3, 0x62a83c); }
    l.contorno();
  }
};
