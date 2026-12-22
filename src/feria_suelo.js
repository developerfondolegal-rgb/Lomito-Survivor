// ===============================================================
//  LA FERIA LIBRE RENOVADA (v0.76): EL SUELO
//  (script clásico, solo define datos y funciones)
//
//  pintarSueloFeriaNueva(h, mapa): pinta todo el suelo en el lienzo único de
//  pintarSueloMapa (2400 x 2100, que se agranda x2):
//    1) cada zona con su piso: asfalto mojado, veredas, baldosa de la pescadería,
//       multicancha, pastelones de la cocinería, tierra de la cola y patio de carga
//    2) pintura del suelo: paso de cebra, líneas de la cancha y de la carga
//    3) lo tirado (mapa.calcos), las sombras y el reflejo de cada toldo en lo mojado
//    4) las casas del barrio arriba y los techos abajo
//  Usa putImageData una sola vez.
// ===============================================================

const FE_PISO = { ASFALTO: 0, VEREDA: 1, PESCADERIA: 2, CANCHA: 3, COCINERIA: 4, COLA: 5, CARGA: 6 };

// Manchas suaves de tamaño "celda": devuelve una función (x, y) -> 0..1, rápida para recorrer por filas
function feManchas(celda, semilla) {
  const N = 64, az = feAzar(semilla), red = new Float32Array(N * N);
  for (let i = 0; i < red.length; i++) red[i] = az();
  const curva = new Float32Array(celda);
  for (let i = 0; i < celda; i++) { const t = i / celda; curva[i] = t * t * (3 - 2 * t); }
  return (x, y) => {
    const ix = Math.floor(x / celda), iy = Math.floor(y / celda), u = curva[x - ix * celda], v = curva[y - iy * celda];
    const a = (iy & 63) * N, b = ((iy + 1) & 63) * N, c = ix & 63, d = (ix + 1) & 63;
    return (red[a + c] * (1 - u) + red[a + d] * u) * (1 - v) + (red[b + c] * (1 - u) + red[b + d] * u) * v;
  };
}

function pintarSueloFeriaNueva(h, mapa) {
  const E = FE_ESCALA, ctx = h.ctx, W = ctx.canvas.width, H = ctx.canvas.height;
  const P = FE_PLANO, Z = FE_PISO;
  const datos = ctx.createImageData(W, H);
  const l = feLienzo(W, H, datos.data);
  const img = datos.data;
  const e = (r) => ({ x: Math.round(r.x / E), y: Math.round(r.y / E), w: Math.round(r.w / E), h: Math.round(r.h / E) });

  // Zonas. La cola y la carga tienen la orilla irregular (tierra que se mete en el asfalto)
  const zona = new Uint8Array(W * H);
  const orilla = feManchas(24, 301), grano = feManchas(3, 302), grande = feManchas(90, 303), media = feManchas(22, 304);
  const llenar = (r0, tipo, suelta) => {
    const r = e(r0);
    for (let y = Math.max(0, r.y); y < Math.min(H, r.y + r.h); y++) {
      for (let x = Math.max(0, r.x); x < Math.min(W, r.x + r.w); x++) {
        if (suelta) {
          const d = Math.min(x - r.x + (r.x === 0 ? 99 : 0), r.x + r.w - 1 - x + (r.x + r.w >= W ? 99 : 0), y - r.y, r.y + r.h - 1 - y);
          if (d < orilla(x, y) * suelta) continue;
        }
        zona[y * W + x] = tipo;
      }
    }
  };
  llenar(P.CARGA, Z.CARGA, 20);
  llenar(P.COLA, Z.COLA, 34);
  llenar(P.PESCADERIA, Z.PESCADERIA);
  llenar(P.CANCHA, Z.CANCHA);
  llenar(P.COCINERIA, Z.COCINERIA);
  llenar(P.VEREDA_NORTE, Z.VEREDA);
  llenar(P.VEREDA_SUR, Z.VEREDA);

  // 1) Pisos
  const az = feAzar(77);
  const ruido = new Float32Array(65536); for (let i = 0; i < ruido.length; i++) ruido[i] = az();
  const azarEn = (x, y) => ruido[(x * 73 + y * 1259 + ((x * y) >> 3)) & 65535];
  const baldosa = (cx, cy, s) => ruido[(cx * 131 + cy * 977 + s * 57) & 65535];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const z = zona[y * W + x], q = azarEn(x, y), g = grande(x, y), m = media(x, y);
      let c, f = 1;
      if (z === Z.ASFALTO || z === Z.CARGA) {
        c = z === Z.CARGA ? 0x514b4a : 0x484a58;
        if (q < 0.1) f = 1.1; else if (q > 0.9) f = 0.84;
        if (g > 0.56 + (q - 0.5) * 0.06) f *= 0.86;
        if (m > 0.85) { c = z === Z.CARGA ? 0x40403f : 0x343a55; if (q > 0.993) { c = 0x8c9cc4; f = 1; } }           // mojado, con brillitos
        else if (m > 0.825 && (x + y) % 2) c = 0x343a55;
      } else if (z === Z.VEREDA) {
        const cx = Math.floor(x / 16), cy = Math.floor(y / 16), b = baldosa(cx, cy, 1);
        c = 0x7c7a80; f = 0.92 + b * 0.16;
        if (x % 16 === 0 || y % 16 === 0) f *= 0.68; else if (x % 16 === 1 || y % 16 === 1) f *= 1.12;
        if (q < 0.06) f *= 0.86; if (b > 0.95 && Math.abs((x % 16) - (y % 16) + Math.round(m * 6) - 3) < 1) f *= 0.6;
        if (g > 0.6) f *= 0.84;
      } else if (z === Z.PESCADERIA) {
        const cx = Math.floor(x / 10), cy = Math.floor(y / 10), b = baldosa(cx, cy, 2), i = x % 10, j = y % 10;
        c = (cx + cy) % 2 ? 0x7090a6 : 0x86a4b4; f = 0.9 + b * 0.12;
        if (i === 0 || j === 0) f = 0.62; else if (i === 1 && j < 5) f *= 1.14;
        if (b > 0.93) f *= 0.8;
        if (m > 0.62) { f *= 0.78; if (q > 0.985) { c = 0xe8f8ff; f = 1; } }
      } else if (z === Z.CANCHA) {
        c = 0x2e7a62; f = q < 0.12 ? 1.08 : q > 0.9 ? 0.9 : 1;
        if (g > 0.5) f *= 0.92; if (m > 0.8 || (m > 0.74 && (x + y) % 2)) f *= 0.86;
        if (m < 0.22 && q > 0.5) c = 0x4a786a;                                                                         // pintura gastada
      } else if (z === Z.COCINERIA) {
        const cy = Math.floor(y / 10), x2 = x + (cy % 2) * 9, cx = Math.floor(x2 / 18), b = baldosa(cx, cy, 3);
        c = b < 0.33 ? 0x7c4a3c : b < 0.7 ? 0x734338 : 0x855244; f = 0.95 + b * 0.08;
        if (x2 % 18 === 0 || y % 10 === 0) { c = 0x4e302c; f = 1; } else if (y % 10 === 1) f *= 1.12;
        if (q > 0.94) f *= 0.85; if (m > 0.74 || (m > 0.68 && (x + y) % 2)) f *= 0.82; if (g > 0.6) f *= 0.9;
      } else {                                                                                                         // cola: tierra y piedritas
        c = q < 0.07 ? 0xa08a68 : q > 0.93 ? 0x54432f : 0x7a664a; f = 0.92 + grano(x, y) * 0.16;
        if (g > 0.58) f *= 0.85; if (m > 0.78 || (m > 0.7 && (x + y) % 2)) f *= 0.82;
        if (m < 0.12 + q * 0.1) c = q < 0.3 ? 0x42602f : q < 0.8 ? 0x55703a : 0x7a8f4a;                                                              // pasto que se cuela
      }
      const k = (y * W + x) * 4;
      let r = ((c >> 16) & 255) * f, v = ((c >> 8) & 255) * f, a = (c & 255) * f;
      img[k] = r; img[k + 1] = v; img[k + 2] = a; img[k + 3] = 255;
    }
  }

  // Parches y grietas del asfalto
  for (let k = 0; k < 70; k++) {
    const x = az.entre(10, W - 60), y = az.entre(170, H - 120), w = az.entre(18, 54), a = az.entre(12, 34);
    if (zona[y * W + x] !== Z.ASFALTO || zona[(y + a) * W + x + w] !== Z.ASFALTO) continue;
    l.osc(x, y, w, a, k % 3 ? 0.86 : 1.1); l.marco(x, y, w, a, 0x2c2c38);
  }
  for (let k = 0; k < 120; k++) {
    let x = az.entre(10, W - 10), y = az.entre(170, H - 90);
    if (zona[y * W + x] !== Z.ASFALTO && zona[y * W + x] !== Z.CARGA) continue;
    for (let i = 0; i < az.entre(10, 40); i++) { l.p(x, y, 0x24242e); x += az.entre(0, 1); y += az.entre(-1, 1); }
  }

  // 2) Pintura del suelo (gastada: le faltan puntos)
  const pinta = (x, y, w, a, c, gasto) => { for (let j = y; j < y + a; j++) for (let i = x; i < x + w; i++) if (azarEn(i, j) > gasto && media(i, j) > 0.2) l.p(i, j, c, 0.8); };
  const soleras = [P.VEREDA_NORTE.y + P.VEREDA_NORTE.h, P.VEREDA_SUR.y];
  soleras.forEach((y0, k) => { const y = Math.round(y0 / E) - (k ? 3 : 0); l.r(0, y, W, 3, 0xa8a4ac); l.r(0, y, W, 1, 0xc8c4cc); l.r(0, y + 3, W, 1, 0x24242e); for (let x = 0; x < W; x += 32) l.r(x, y, 1, 3, 0x6a6670); });
  for (let k = 0; k < 7; k++) pinta(1106 + k * 28, 988, 15, 22, 0xd8d4dc, 0.1);                                    // paso de cebra, al salir del arco
  for (let x = 20; x < W; x += 34) if (x < 1090 || x > 1310) pinta(x, 911, 17, 2, 0xc8c4cc, 0.14);                  // línea de la calle principal
  // cancha: bordes, línea del medio, círculo y áreas
  const c = e(P.CANCHA), bl = 0xe8e4d0;
  l.marco(c.x, c.y, c.w, c.h, 0x9a96a0); l.marco(c.x + 1, c.y + 1, c.w - 2, c.h - 2, 0x24242e);
  const cx = c.x + (c.w >> 1), cy = c.y + (c.h >> 1), m = 26;
  [[c.x + m, c.y + m + 10, c.w - m * 2, 2], [c.x + m, c.y + c.h - m, c.w - m * 2, 2], [c.x + m, c.y + m + 10, 2, c.h - m * 2 - 10], [c.x + c.w - m, c.y + m + 10, 2, c.h - m * 2 - 8], [cx - 1, c.y + m + 10, 2, c.h - m * 2 - 10]].forEach((r) => pinta(r[0], r[1], r[2], r[3], bl, 0.14));
  const aro = (x0, y0, r, color, desde, hasta) => { for (let a = desde || 0; a < (hasta || 6.284); a += 0.5 / r) { const x = Math.round(x0 + Math.cos(a) * r), y = Math.round(y0 + Math.sin(a) * r); if (azarEn(x, y) > 0.12) l.r(x, y, 2, 2, color, 0.8); } };
  for (let y = -46; y <= 46; y++) for (let x = -46; x <= 46; x++) if (x * x + y * y < 46 * 46 && azarEn(cx + x, cy + y) > 0.2) l.p(cx + x, cy + y, 0xa8443a, 0.72);
  aro(cx, cy, 47, bl);
  [[c.x + m, 1], [c.x + c.w - m, -1]].forEach(([x, s]) => { const y = cy; for (let j = -60; j < 60; j++) for (let i = 0; i < 66; i++) if (azarEn(x + s * i, y + j) > 0.2) l.p(x + s * i, y + j, 0xa8443a, 0.6); pinta(s > 0 ? x : x - 66, y - 60, 66, 2, bl, 0.14); pinta(s > 0 ? x : x - 66, y + 60, 68, 2, bl, 0.14); pinta(x + s * 66, y - 60, 2, 122, bl, 0.14); aro(x + s * 66, y, 26, bl, s > 0 ? -1.57 : 1.57, s > 0 ? 1.57 : 4.71); });
  // carga: franjas amarillas de "no estacionar"
  P.CAMIONES.forEach((q) => { const r = e({ x: q.x - 26, y: q.y - 26, w: 352, h: 176 }); [[r.x, r.y, r.w, 2], [r.x, r.y + r.h, r.w, 2], [r.x, r.y, 2, r.h], [r.x + r.w, r.y, 2, r.h + 2]].forEach((s) => pinta(s[0], s[1], s[2], s[3], 0xe8b830, 0.3)); });
  // orillas de la pescadería y la cocinería, y canaleta de desagüe
  [[P.PESCADERIA, 0xd8e8f0], [P.COCINERIA, 0x4a2a24]].forEach(([r0, color]) => { const r = e(r0); l.marco(r.x, r.y, r.w, r.h, color); l.marco(r.x - 1, r.y - 1, r.w + 2, r.h + 2, 0x24242e); });
  const pe = e(P.PESCADERIA), yc = Math.round(822 / E);
  l.r(pe.x + 1, yc, pe.w - 2, 6, 0x5a7284); for (let x = pe.x + 3; x < pe.x + pe.w - 4; x += 4) l.r(x, yc + 1, 2, 4, 0x1c2a3a);

  // 3) Lo tirado en el suelo
  mapa.calcos.forEach((q) => { const f = FE_CALCOS[q.clave]; if (f) f(l, Math.round(q.x / E), Math.round(q.y / E), q, feAzar(Math.round(q.x * 7 + q.y))); });

  // Reflejo: el suelo mojado repite los colores del toldo y la ampolleta, en rayas verticales cortadas
  const reflejo = (x, y, w, largo, color, luz) => {
    for (let i = 0; i < w; i++) {
      const c1 = color(i), tope = largo * (0.55 + ruido[(x + i) & 65535] * 0.45);
      const cl = Math.abs(i - w / 2) < 7 ? 0.3 : 0;
      for (let j = 0; j < tope; j++) {
        if (ruido[((x + i) >> 2) * 7 + (y + j) * 311 & 65535] < 0.2 + j / largo * 0.45) continue;
        l.p(x + i, y + j, cl && luz ? 0xffd890 : c1, (cl && luz ? cl : 0.24) * (1 - j / largo));
      }
    }
  };
  // Sombras: apenas corridas hacia abajo y a la derecha, con la orilla tramada
  mapa.sombrasRect.forEach((s) => {
    const r = e(s), n = 6;
    for (let y = r.y + 2; y < r.y + r.h + n; y++) for (let x = r.x - 2; x < r.x + r.w + n; x++) {
      const d = Math.max(r.x - x, x - (r.x + r.w), y - (r.y + r.h));
      if (d < 0 && y < r.y + r.h - 8 && x > r.x + 8 && x < r.x + r.w - 8) continue;        // tapado por el dibujo
      if (d > 2 && (x + y) % 2) continue;
      if (x >= 0 && y >= 0 && x < W && y < H) { const k = (y * W + x) * 4; img[k] *= 0.5; img[k + 1] *= 0.5; img[k + 2] *= 0.58; }
    }
  });
  const color = (t) => (i) => t[t.length > 1 ? (i >> 3) % 2 : 0];
  FE_ISLAS.concat([{ id: 'escenario', x: P.ESCENARIO.x, y: P.ESCENARIO.y, norte: P.ESCENARIO.puestos }]).forEach((isla) => {
    const mi = feMedidasIsla(isla), x = Math.round(isla.x / E), y = Math.round(isla.y / E);
    (isla.sur || []).forEach((rubro, i) => reflejo(x + i * 80, y + mi.h / E + 1, 80, 34, color(feEstilo(isla.id, 'sur', i, rubro).toldo), true));
    (isla.norte || []).forEach((rubro, i) => reflejo(x + i * 80 + 30, y - 26, 20, 22, () => 0xffd890, false));
    ['izq', 'der'].forEach((k) => (isla[k] || []).forEach((rubro, i) => reflejo(k === 'izq' ? x - 24 : x + mi.w / E + 2, y + i * 65 + 22, 22, 40, color(feEstilo(isla.id, k, i, rubro).toldo), false)));
  });
  reflejo(Math.round(P.ESCENARIO.x / E), Math.round((P.ESCENARIO.y + P.ESCENARIO.h) / E) + 1, 320, 46, (i) => [0xff5ab0, 0xc02c4a, 0x5ad0ff, 0xffe08a][(i >> 4) % 4], false);

  // 4) Casas y techos
  feCasas(l, W, Math.round(P.CASAS_ALTO / E));
  feTechos(l, W, Math.round(P.TECHOS_Y / E), H);
  ctx.putImageData(datos, 0, 0);
}

// ---------------- Lo que se pinta en el suelo ----------------

const FE_CALCOS = {
  carton: (l, x, y, q, az) => {
    const w = az.entre(18, 30), h = az.entre(12, 20), c = [0xa8804e, 0x96703f, 0xb48c58, 0x8a6a42][q.variante];
    l.osc(x + 1, y + 2, w + 2, h + 1, 0.7);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!((i < 3 && j < 3 && i + j < 3) || (i > w - 5 && j > h - 4 && az() < 0.5))) l.p(x + i, y + j, feTono(c, (i + j * 3) % 11 === 0 ? 0.88 : j === 0 ? 1.15 : 1));
    l.r(x + (w >> 1), y, 1, h, feTono(c, 0.7)); l.r(x + 3, y + (h >> 1), w - 6, 2, 0xd8c8a0, 0.6);
    if (q.variante === 1) feTexto(l, 'FRAGIL', x + 2, y + 2, feTono(c, 0.55)); else if (q.variante === 2) { l.r(x + 4, y + 3, 5, 5, 0xc83430); l.r(x + 5, y + 4, 3, 3, 0xf0ece0); }
  },
  hojas: (l, x, y, q, az) => {
    const g = q.variante < 4 ? [0x2e6a2a, 0x5a9a3a, 0x9ad05a] : [0x6a5a1c, 0xa88a2c, 0xd8c050];
    for (let k = 0; k < az.entre(2, 5); k++) { const a = x + az.entre(-9, 9), b = y + az.entre(-6, 6), v = az() < 0.5; l.r(a, b, v ? 4 : 2, v ? 2 : 4, g[1]); l.p(a, b, g[2]); l.p(a + (v ? 3 : 1), b + (v ? 1 : 3), g[0]); l.p(a + (v ? 4 : 0), b + (v ? 1 : 4), g[0]); }
  },
  fruta: (l, x, y, q, az) => {
    const g = [FE_GAMAS.tomate, FE_GAMAS.naranja, FE_GAMAS.limon, FE_GAMAS.betarraga][q.variante];
    for (let k = 0; k < 9; k++) l.p(x + az.entre(-5, 5), y + az.entre(-3, 3), g[1], 0.8);
    l.elipse(x, y, 3.4, 2, g[0], 0.9); l.elipse(x, y, 2, 1.3, g[1]); l.p(x - 1, y - 1, g[3]);
    if (az() < 0.4) feBola(l, x + az.entre(6, 9), y + az.entre(-3, 3), 2, g);
  },
  bolsa: (l, x, y, q) => { const c = [0xe4e8f0, 0x9ac4e8, 0x3a3a46][q.variante]; l.osc(x - 3, y + 2, 9, 3, 0.7); l.elipse(x, y, 4, 3, feTono(c, 0.8)); l.elipse(x - 1, y - 1, 3, 1.8, c); l.p(x + 3, y - 3, c); l.p(x + 4, y - 4, c); l.p(x + 1, y + 1, feTono(c, 0.6)); l.p(x - 2, y + 1, feTono(c, 0.6)); },
  papel: (l, x, y, q) => { const v = q.giro % 2; l.r(x, y, v ? 5 : 4, v ? 3 : 5, [0xe4e0d0, 0xf0e8b0, 0xd8e0ec, 0xe8c0c0][q.variante]); l.r(x + 1, y + 1, 2, 1, 0x7a7a8a); l.p(x + (v ? 5 : 4), y + (v ? 3 : 5), 0x2a2a34); },
  aceite: (l, x, y, q, az) => { const r = 8 + q.variante * 4; l.elipse(x, y, r, r * 0.5, 0x1c1c28, 0.6); l.elipse(x + 2, y, r * 0.6, r * 0.3, 0x14141e, 0.8); for (let k = 0; k < 5; k++) l.p(x + az.entre(-r + 3, r - 3), y + az.entre(-2, 2), [0x6a4a8a, 0x3a6a8a, 0x8a7a3a][k % 3]); },
  rejilla: (l, x, y) => { l.r(x - 9, y - 5, 18, 10, 0x14141c); l.marco(x - 9, y - 5, 18, 10, 0x6a6a7c); for (let i = -7; i < 8; i += 3) l.r(x + i, y - 4, 1, 8, 0x55556a); },
  tapa: (l, x, y) => { l.elipse(x, y, 10, 8, 0x1c1c26); l.elipse(x, y, 9, 7, 0x5a5a6c); l.elipse(x, y, 7, 5, 0x44444f); for (let i = -4; i <= 4; i += 4) for (let j = -2; j <= 2; j += 2) l.r(x + i - 1, y + j, 2, 1, 0x7a7a8e); },
  // Paño de la cola, con cachureos chicos encima (el montón grande va aparte y choca)
  pano: (l, x, y, q, az) => {
    const w = q.w / 2, h = q.h / 2, x0 = x - (w >> 1), y0 = y - (h >> 1), v = q.variante;
    const c = [0x8a2f3a, 0x2f4f7a, 0x3a6a4a, 0x7a5a2c, 0x5a3a6a, 0x8a8478][v % 6], b = [0xe0b060, 0xd8d8e4, 0xe8d8a0, 0xc84a3a, 0xe8a8c8, 0x4a6a8a][v % 6];
    l.osc(x0 + 2, y0 + 3, w + 1, h, 0.62);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const o = Math.round(Math.sin(i * 0.2 + v) * 0.8);
      if (j < 1 + o || j > h - 2 + o) continue;
      const orla = i === 3 || i === w - 4 || j === 4 || j === h - 5, cuadro = v % 3 === 0 && ((i >> 3) + (j >> 3)) % 2, raya = v % 3 === 1 && (i >> 2) % 5 === 0, pliegue = (i + j * 2 + v * 9) % 37 < 2;
      l.p(x0 + i, y0 + j, feTono(orla || raya ? b : c, (cuadro ? 0.86 : 1) * (pliegue ? 1.16 : 1)));
    }
    // cositas en orden, dejando libre el medio
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) {
      const a = x0 + 7 + i * 14, t = y0 + 7 + j * 13;
      if (Math.abs(a + 5 - x) < 26 && Math.abs(t + 4 - (y - 3)) < 21) continue;
      if (az() < 0.24) continue;
      l.osc(a + 1, t + 6, 10, 3, 0.7);
      const tipo = az.entre(0, 8);
      if (tipo < 6) FE_CACHUREOS[tipo](l, a, t); else if (tipo === 6) { l.elipse(a + 4, t + 4, 4, 4, 0x1a1a22); l.elipse(a + 4, t + 4, 1.4, 1.4, 0xd84343); } else if (tipo === 7) { l.r(a, t + 2, 9, 6, 0xc8c8dc); l.r(a + 2, t, 5, 3, 0x8a8aa4); l.r(a + 1, t + 3, 2, 2, 0xffffff); } else { l.r(a + 2, t, 4, 9, 0x3a9a6a); l.r(a + 3, t - 2, 2, 3, 0x2a6a4a); l.r(a + 2, t + 3, 4, 3, 0xf0ece0); }
    }
  }
};

// ---------------- Los bordes del barrio ----------------

// Casas y negocios cerrados vistos de frente, con ventanas prendidas
function feCasas(l, W, alto) {
  const az = feAzar(512);
  const muros = [[0x8a5a4a, 0xa87058], [0x5a6a7a, 0x74869a], [0x9a8a5a, 0xb8a874], [0x6a7a5a, 0x869a72], [0x8a6a7a, 0xa88698], [0x7a7468, 0x969082]];
  const techos = [[0x5a2c28, 0x7a3c34, 0x3c1c1c], [0x3a4456, 0x4e5c74, 0x262e3c], [0x4a4038, 0x64584c, 0x302a26]];
  const locales = ['ALMACEN', 'BOTILLERIA', 'PELUQUERIA', 'PANADERIA', 'BAZAR', 'SE ARRIENDA', 'FERRETERIA', 'VIDEOJUEGOS'];
  let nLocal = 0, x = 0, previo = -1;
  while (x < W) {
    const w = Math.min(W - x, az.entre(74, 122));
    let k = az.entre(0, muros.length - 1); if (k === previo) k = (k + 1) % muros.length; previo = k;
    const [m, claro] = muros[k], t = techos[az.entre(0, 2)], yt = az.entre(16, 26);
    // techo de zinc y cielo de noche atrás
    l.r(x, 0, w, yt, 0x12122a);
    for (let y = Math.max(0, yt - 15); y < yt; y++) for (let i = 0; i < w; i++) l.p(x + i, y, i % 5 === 0 ? t[2] : i % 5 === 1 ? t[1] : t[0]);
    l.r(x, yt - 1, w, 2, t[2]); l.r(x, yt + 1, w, 2, 0x1c1826);
    // muro
    for (let y = yt + 3; y < alto; y++) for (let i = 0; i < w; i++) l.p(x + i, y, feTono(m, (y > alto - 12 ? 0.72 : 1) * ((i * 7 + y * 13) % 29 === 0 ? 0.88 : 1)));
    l.r(x, yt + 3, 1, alto - yt - 3, claro); l.r(x + w - 1, yt + 3, 1, alto - yt - 3, feTono(m, 0.5));
    const ventana = (a, b, luz) => {
      l.r(a - 1, b - 1, 20, 21, 0x2a2430); l.r(a, b, 18, 19, luz ? 0xffc860 : 0x24304a); if (luz) { l.r(a, b, 18, 6, 0xffe6a0); l.r(a + 1, b + 1, 5, 17, 0xe09040); l.r(a + 12, b + 1, 5, 17, 0xe09040); } else l.linea(a + 3, b + 14, a + 12, b + 3, 0x4a5c80);
      for (let i = 2; i < 18; i += 4) l.r(a + i, b, 1, 19, 0x1a1622); l.r(a, b + 9, 18, 1, 0x1a1622); l.r(a - 2, b + 19, 22, 2, claro);
    };
    const puerta = (a) => { const c = az.uno([0x5a3020, 0x2c4a3a, 0x3a3a5a]); l.r(a - 1, alto - 38, 18, 38, 0x2a2430); l.r(a, alto - 37, 16, 37, c); l.r(a + 2, alto - 34, 12, 13, feTono(c, 1.2)); l.r(a + 2, alto - 18, 12, 13, feTono(c, 1.2)); l.p(a + 13, alto - 18, 0xffd23a); l.r(a - 2, alto - 2, 20, 2, 0x8a8690); };
    if (w > 90 && az() < 0.62) {                            // negocio con cortina
      const cw = w - 40, cx = x + 8, cy = yt + 18;
      l.r(cx - 1, cy - 1, cw + 2, alto - cy + 1, 0x1a1622);
      for (let y = cy; y < alto; y++) l.r(cx, y, cw, 1, [0x6a7286, 0x8a92a8, 0x5a6074, 0x4a4e60][(y - cy) % 4]);
      const g = az.uno([0xd8508a, 0x3a9ad8, 0x9ad04a, 0xf0a03a]); let gx = cx + 6, gy = cy + 16;          // rayado
      for (let i = 0; i < 90 && gx < cx + cw - 8; i++) { l.r(gx, gy, 2, 2, g); gx += az.entre(0, 1); gy += az.entre(-2, 2); gy = Math.max(cy + 6, Math.min(alto - 8, gy)); }
      const s = locales[nLocal++ % locales.length], tw = feAnchoTexto(s);
      l.r(cx, yt + 5, cw, 11, 0x1c1a2c); l.r(cx + 1, yt + 6, cw - 2, 9, az.uno([0x8a1c20, 0x1a4a8a, 0x1e6a4a, 0xb8801c])); feTexto(l, s, cx + ((cw - tw) >> 1), yt + 8, 0xfff2cc);
      puerta(x + w - 24);
    } else {
      puerta(x + (w >> 1) - 8);
      ventana(x + 9, yt + 12, az() < 0.6); if (w > 84) ventana(x + w - 28, yt + 12, az() < 0.5);
      if (az() < 0.5) { const a = x + 8; l.r(a, alto - 9, 20, 9, 0x7a4a30); for (let i = 0; i < 26; i++) l.p(a + az.entre(-1, 20), alto - 9 - az.entre(0, 6), az.uno([0x3a7a2a, 0x62a83c, 0xd8508a, 0x24602a])); }  // macetero
    }
    x += w;
  }
  // focos de la vereda (los mismos lugares que las luces de fePonerLuces)
  for (let k = 220; k < CONFIG.MAPA_ANCHO; k += CONFIG.MAPAS.feria.LUZ_VEREDA_CADA) {
    const a = Math.round(k / FE_ESCALA), b = alto - 48;
    for (let y = b; y < alto; y++) { const m = (y - b) * 0.5 + 4; for (let i = Math.ceil(-m); i <= m; i++) if ((a + i + y) % 2) l.p(a + i, y, 0xffd890, 0.22); }
    l.r(a - 1, b - 8, 2, 5, 0x55556e); l.r(a - 4, b - 4, 8, 3, 0x2a2a3a); l.r(a - 3, b - 1, 6, 3, 0xfff2c0);
  }
  l.osc(0, alto - 2, W, 2, 0.6);
}

// Techos de abajo vistos desde arriba: zinc, tejas, estanques y antenas
function feTechos(l, W, y0, H) {
  const az = feAzar(733);
  let x = 0;
  while (x < W) {
    const w = Math.min(W - x, az.entre(80, 150)), c = az.uno([0x6a3430, 0x44526a, 0x5a5048, 0x3e5a52, 0x6a5a3a]);
    const teja = az() < 0.35;
    for (let y = y0; y < H; y++) for (let i = 0; i < w; i++) {
      const v = y - y0;
      let f = v < 3 ? 1.2 : 1 - v / 240;
      if (teja) f *= (v % 6 === 5 ? 0.62 : (i + (Math.floor(v / 6) % 2) * 4) % 8 === 0 ? 0.76 : 1); else f *= i % 6 === 0 ? 0.68 : i % 6 === 1 ? 1.16 : 1;
      if (!teja && v % 34 === 33) f *= 0.72;
      l.p(x + i, y, feTono(c, f));
    }
    l.r(x, y0, w, 1, FE_TINTA); l.r(x, y0 + 1, w, 2, feTono(c, 1.4)); l.r(x, y0, 1, H - y0, FE_TINTA);
    if (!teja) for (let k = 0; k < 4; k++) { const a = x + az.entre(4, w - 24), b = y0 + az.entre(6, 50); l.r(a, b, az.entre(6, 18), az.entre(4, 10), 0x8a4a2a, 0.4); }   // óxido
    const q = az(), a = x + az.entre(14, w - 40);
    if (q < 0.3) { l.osc(a + 3, y0 + 14, 26, 24, 0.6); l.elipse(a + 13, y0 + 22, 13, 11, FE_TINTA); l.elipse(a + 13, y0 + 21, 12, 10, 0x2a5a8a); l.elipse(a + 12, y0 + 19, 9, 6.4, 0x4a86bc); l.elipse(a + 13, y0 + 20, 3, 2.4, 0x1a3a5a); }
    else if (q < 0.6) { l.r(a, y0 + 12, 10, 14, FE_TINTA); l.r(a + 1, y0 + 13, 8, 12, 0x8a8aa4); l.r(a + 1, y0 + 13, 2, 12, 0xc8c8dc); l.r(a - 1, y0 + 9, 12, 4, 0x55556e); }
    else if (q < 0.8) { l.r(a, y0 + 8, 1, 26, FE_METAL[3]); [10, 15, 20].forEach((b, i) => l.r(a - 7 + i, y0 + b, 15 - i * 2, 1, FE_METAL[2])); }
    x += w;
  }
  l.osc(0, y0 - 4, W, 4, 0.55);
}
