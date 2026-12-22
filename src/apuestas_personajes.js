// ===============================================================
//  RINCÓN DE APUESTAS: el Guarén y el gato (v0.76)
//  El Guarén lleva la mesa: rata de acequia, visera de crupier, humita (corbatín),
//  chaleco y un diente de oro. Le tiene terror a una sola cosa: el gato.
//  Se dibujan con el pintor de src/apuestas_arte.js, una pose por cuadro.
// ===============================================================

// Poses del Guarén: qué cambia en cada una
//  cab: mueve la cabeza [x, y] · ojos: normal, cerrados, abiertos, feliz, triste, lado
//  boca: nada, risa, sonrisa, o, mala · izq / der: dónde está cada mano · hunde: cuánto se esconde
const APU_POSES_GUAREN = {
  quieto1: {}, quieto2: { cab: [0, 1], respira: 1 }, parpadeo: { ojos: 'cerrados' },
  habla1: { boca: 'risa', izq: 'habla' }, habla2: { cab: [0, 1], boca: 'nada', izq: 'habla' },
  agita1: { izq: 'vaso1', ojos: 'feliz', boca: 'sonrisa' }, agita2: { izq: 'vaso2', ojos: 'feliz', boca: 'sonrisa', cab: [0, 1] },
  lanza: { izq: 'lanza', boca: 'o', cab: [-3, 2] },
  mira1: { ojos: 'abajo', cab: [-3, 2] }, mira2: { ojos: 'abajo', cab: [-4, 3] },
  rie1: { boca: 'risa', ojos: 'feliz', cab: [2, -2], izq: 'guata' }, rie2: { boca: 'risa', ojos: 'feliz', cab: [1, 0], izq: 'guata' },
  pierde1: { ojos: 'triste', boca: 'mala', izq: 'cara', cab: [-1, 4] }, pierde2: { ojos: 'cerrados', boca: 'mala', izq: 'cara', cab: [-1, 5] },
  susto: { ojos: 'abiertos', boca: 'o', izq: 'arriba', der: 'arriba', cab: [3, -4], orejas: -2 },
  escondido1: { ojos: 'abiertos', boca: 'nada', izq: 'nada', der: 'nada', hunde: 34, orejas: 3 },
  escondido2: { ojos: 'lado', boca: 'nada', izq: 'nada', der: 'nada', hunde: 35, orejas: 4, cab: [1, 0] },
  encoge: { ojos: 'cerrados', boca: 'nada', izq: 'encoge', der: 'encoge', cab: [0, 3] }
};
const APU_CUADROS_GUAREN = Object.keys(APU_POSES_GUAREN);

function pintarGuarenApu(pose) {
  const p = { cab: [0, 0], ojos: 'normal', boca: 'nada', izq: 'mesa', der: 'cadera', hunde: 0, orejas: 0, respira: 0, ...pose };
  const H = hojaApu(84, 88, [-0.6, -0.55, 0.58]);
  const C = APU_COLOR;
  const by = p.hunde;                       // el cuerpo baja cuando se esconde
  const hx = 8 + p.cab[0];
  const hy = 6 + p.cab[1] + p.hunde;

  // Cola que sube por atrás
  [[62, 82, 74, 80], [74, 80, 79, 70], [79, 70, 75, 61], [75, 61, 78, 54]].forEach(([a, b, c, d], i) => tuboApu(H, a, b + by, 2.6 - i * 0.45, c, d + by, 2.2 - i * 0.45, C.piel, { mas: -0.15 }));

  // Brazo de atrás (derecho)
  const der = {
    cadera: [[60, 59], [71, 67], [60, 74]], arriba: [[60, 58], [72, 48], [74, 34]], encoge: [[60, 59], [71, 64], [77, 54]]
  }[p.der];
  if (der) {
    tuboApu(H, der[0][0], der[0][1] + by, 6, der[1][0], der[1][1] + by, 4.6, C.camisa, { mas: -0.12 });
    tuboApu(H, der[1][0], der[1][1] + by, 4.6, der[2][0], der[2][1] + by, 3.8, C.camisa, { mas: -0.12 });
    manoGuarenApu(H, der[2][0], der[2][1] + by - (p.der === 'cadera' ? 0 : 3), -0.12, p.der !== 'cadera');
  }

  // Cuerpo: chaleco sobre camisa
  const r = p.respira ? 0.6 : 0;
  elipseApu(H, 48, 70 + by, 19 + r, 21, C.chaleco);
  elipseApu(H, 41, 69 + by, 9 + r, 20, C.camisa, { giro: 4 });
  // solapas del chaleco
  poligonoApu(H, [[33, 51 + by], [38, 56 + by], [35, 88 + by], [29, 82 + by], [29, 60 + by]], C.chaleco, { luz: 0.78 });
  poligonoApu(H, [[50, 50 + by], [47, 57 + by], [49, 88 + by], [56, 88 + by], [60, 60 + by]], C.chaleco, { luz: (x, y) => 0.5 - (x - 48) * 0.02 });
  [62, 70, 78].forEach((y) => { cajaApu(H, 47, y + by, 2, 2, C.oro[2]); puntoApu(H, 47, y + by, C.oro[3]); });
  // Humita
  poligonoApu(H, [[33, 47 + by], [40, 50 + by], [33, 54 + by]], C.oro, { luz: 0.75 });
  poligonoApu(H, [[48, 47 + by], [41, 50 + by], [48, 54 + by]], C.oro, { luz: 0.5 });

  // Oreja de atrás
  const oy = p.orejas;
  elipseApu(H, hx + 24, hy + 13 + oy, 6.5, 8, C.pelo, { mas: -0.08 });
  elipseApu(H, hx + 23.5, hy + 14 + oy, 4, 5.4, C.piel, { borde: null, mas: -0.05 });

  // Cráneo y hocico
  elipseApu(H, hx + 33, hy + 30, 16, 13.5, C.pelo);
  tuboApu(H, hx + 27, hy + 32, 9.5, hx + 9, hy + 37, 4.2, C.pelo, { borde: null });
  // el contorno del hocico, solo por fuera
  contornoTuboApu(H, hx + 27, hy + 32, 9.5, hx + 9, hy + 37, 4.2);
  tuboApu(H, hx + 26, hy + 37.5, 5.2, hx + 11, hy + 39.6, 2.6, C.guata, { borde: null });
  elipseApu(H, hx + 34, hy + 38, 7, 4.4, C.guata, { borde: null, mas: -0.12 });
  // Nariz
  elipseApu(H, hx + 5.5, hy + 35.5, 3.2, 2.7, C.piel, { mas: 0.1 });
  puntoApu(H, hx + 4, hy + 34, 0xfff1e0);

  // Boca
  const T = 0x2b0f1c;
  if (p.boca === 'risa') {
    poligonoApu(H, [[hx + 10, hy + 41], [hx + 30, hy + 41], [hx + 27, hy + 48], [hx + 18, hy + 50], [hx + 12, hy + 46]], [T], { luz: 0 });
    elipseApu(H, hx + 20, hy + 47, 5, 2.2, C.piel, { borde: null });
  } else if (p.boca === 'o') {
    elipseApu(H, hx + 17, hy + 45, 3.6, 4.4, [T], {});
  } else if (p.boca === 'mala') {
    rayaApu(H, hx + 12, hy + 44, hx + 17, hy + 42, T); rayaApu(H, hx + 17, hy + 42, hx + 24, hy + 43, T); rayaApu(H, hx + 24, hy + 43, hx + 28, hy + 46, T);
  } else if (p.boca === 'sonrisa') {
    rayaApu(H, hx + 11, hy + 42, hx + 17, hy + 44, T); rayaApu(H, hx + 17, hy + 44, hx + 27, hy + 43, T); rayaApu(H, hx + 27, hy + 43, hx + 30, hy + 40, T);
  } else rayaApu(H, hx + 12, hy + 42, hx + 26, hy + 42, T);
  // Dientes: uno de oro
  if (p.hunde < 20) {
    cajaApu(H, hx + 10, hy + 41, 6, 6, C.borde);
    cajaApu(H, hx + 11, hy + 41, 2, 4, 0xfff6e0); cajaApu(H, hx + 13, hy + 41, 2, 5, C.oro[2]); puntoApu(H, hx + 13, hy + 41, C.oro[3]);
  }

  // Ojos
  [[hx + 20, hy + 27, 1], [hx + 32, hy + 27, 1]].forEach(([ex, ey], i) => {
    const e = p.ojos;
    if (e === 'cerrados') { rayaApu(H, ex - 3, ey + 1, ex + 3, ey + 1, T); puntoApu(H, ex - 3, ey, T); puntoApu(H, ex + 3, ey, T); return; }
    if (e === 'feliz') { rayaApu(H, ex - 3, ey + 2, ex, ey - 1, T); rayaApu(H, ex, ey - 1, ex + 3, ey + 2, T); rayaApu(H, ex - 3, ey + 3, ex, ey, T); rayaApu(H, ex, ey, ex + 3, ey + 3, T); return; }
    const g = e === 'abiertos' || e === 'lado' ? 5 : 3.8;
    elipseApu(H, ex, ey, g, g + 0.2, [0xffe9b0, 0xfffbe8], { mas: 0.2 });
    const [dx, dy] = e === 'abajo' ? [-1.4, 1.4] : e === 'abiertos' ? [0, 0] : e === 'lado' ? [-2, 0] : e === 'triste' ? [-0.6, 1.2] : [-1.4, 0.4];
    const pp = e === 'abiertos' || e === 'lado' ? 1 : 2;
    cajaApu(H, Math.round(ex + dx - pp / 2), Math.round(ey + dy - pp / 2), pp, pp + 1, 0x1a0a14);
    if (pp > 1) puntoApu(H, ex + dx - 1, ey + dy - 1, 0xffffff);
    if (e === 'triste') rayaApu(H, ex - 4, ey - (i ? 4 : 1), ex + 4, ey - (i ? 1 : 4), C.pelo[1]);
    if (e === 'normal' || e === 'abajo') rayaApu(H, ex - 4, ey - 3, ex + 4, ey - 3, C.pelo[1]); // párpado de cansado
  });

  // Visera verde
  poligonoApu(H, [[hx + 13, hy + 24], [hx + 18, hy + 19], [hx + 45, hy + 17], [hx + 48, hy + 21], [hx + 34, hy + 22]], C.visera, { luz: (x, y) => 0.85 - (x - hx - 13) * 0.016 });
  poligonoApu(H, [[hx + 18, hy + 16], [hx + 46, hy + 13], [hx + 47, hy + 19], [hx + 18, hy + 21]], C.chaleco, { luz: (x, y) => 0.85 - (x - hx - 18) * 0.018 });
  rayaApu(H, hx + 20, hy + 23, hx + 30, hy + 21, C.visera[4]);

  // Oreja de adelante, con su mordisco
  elipseApu(H, hx + 44, hy + 13 + oy, 9.5, 10.5, C.pelo, { mas: 0.04 });
  elipseApu(H, hx + 43, hy + 14 + oy, 6.4, 7.6, C.piel, { borde: null, mas: 0.04 });
  if (p.hunde < 20) { cajaApu(H, hx + 51, hy + 6 + oy, 3, 3, -1); puntoApu(H, hx + 51, hy + 9 + oy, C.borde); puntoApu(H, hx + 50, hy + 8 + oy, C.borde); puntoApu(H, hx + 50, hy + 6 + oy, C.borde); }

  // Bigotes y mondadientes
  const big = 0xd8cbbb;
  rayaApu(H, hx + 12, hy + 36, hx + 1, hy + 30, big); rayaApu(H, hx + 13, hy + 38, hx - 1, hy + 40, big);
  if (p.boca === 'nada' && p.hunde < 20) { rayaApu(H, hx + 22, hy + 43, hx + 13, hy + 49, C.borde); rayaApu(H, hx + 22, hy + 42, hx + 13, hy + 48, 0xecb469); }

  // Brazo de adelante (izquierdo)
  const izq = {
    mesa: [[34, 60], [25, 71], [13, 70]], habla: [[34, 60], [24, 68], [12, 58]], vaso1: [[34, 60], [23, 66], [14, 54]], vaso2: [[34, 60], [23, 64], [14, 48]],
    lanza: [[34, 60], [22, 62], [8, 60]], guata: [[34, 60], [27, 72], [41, 74]], cara: [[34, 62], [24, 66], [24, 50]], arriba: [[34, 58], [22, 48], [18, 32]],
    encoge: [[34, 60], [21, 64], [12, 54]]
  }[p.izq];
  if (izq) {
    tuboApu(H, izq[0][0], izq[0][1] + by, 6, izq[1][0], izq[1][1] + by, 5, C.camisa, {});
    tuboApu(H, izq[1][0], izq[1][1] + by, 5, izq[2][0], izq[2][1] + by, 4.2, C.camisa, {});
    if (p.izq === 'vaso1' || p.izq === 'vaso2' || p.izq === 'lanza') {
      const vaso = pintarVasoApu(p.izq === 'lanza' ? -112 : p.izq === 'vaso1' ? 12 : -10);
      const vx = izq[2][0] - (p.izq === 'lanza' ? 20 : 19);
      const vy = izq[2][1] - (p.izq === 'lanza' ? 17 : 24);
      for (let y = 0; y < 34; y++) for (let x = 0; x < 34; x++) if (vaso.c[y * 34 + x] >= 0) puntoApu(H, x + Math.max(0, vx), y + vy, vaso.c[y * 34 + x]);
    }
    manoGuarenApu(H, izq[2][0] - 2, izq[2][1] + by - (p.izq === 'mesa' ? 0 : 3), 0.08, p.izq === 'arriba' || p.izq === 'habla' || p.izq === 'encoge');
  }
  return H;
}

function manoGuarenApu(H, x, y, mas, abierta) {
  const C = APU_COLOR.piel;
  if (abierta) [[-4, -5], [-1, -7], [3, -5]].forEach(([dx, dy]) => tuboApu(H, x, y, 1.6, x + dx, y + dy, 1.3, C, { mas }));
  elipseApu(H, x, y, 4.6, 3.8, C, { mas });
  if (!abierta) [-2, 0, 2].forEach((d) => puntoApu(H, x + d - 1, y + 2, C[1]));
}
// Solo la línea de afuera de un tubo (para partes que se funden con otra)
function contornoTuboApu(H, x1, y1, r1, x2, y2, r2) {
  const antes = H.c.slice();
  tuboApu(H, x1, y1, r1, x2, y2, r2, [0], {});
  for (let i = 0; i < H.c.length; i++) if (H.c[i] !== APU_COLOR.borde || antes[i] >= 0) H.c[i] = antes[i];
}

// ---------------- El gato ----------------

// Poses: 'cae' (en el aire), 'mira', 'parpadea', 'pata1', 'pata2' (empuja el dado), 'lame1', 'lame2', 'salta'
const APU_CUADROS_GATO = ['cae', 'mira', 'parpadea', 'pata1', 'pata2', 'lame1', 'lame2', 'salta'];

function pintarGatoApu(pose) {
  const H = hojaApu(84, 72, [-0.1, -0.82, 0.56]);
  const C = APU_COLOR;
  const gato = C.gato;
  if (pose === 'cae' || pose === 'salta') {
    // De lado, estirado, con las patas por delante
    const s = pose === 'salta';
    [[14, 34, 5, 24], [5, 24, 9, 13]].forEach(([a, b, c, d]) => tuboApu(H, a, b, 3.4, c, d, 3, gato, {}));
    tuboApu(H, 22, 42, 5, s ? 9 : 12, s ? 54 : 58, 3.4, gato, { mas: -0.1 });
    tuboApu(H, 27, 44, 5.4, s ? 15 : 20, s ? 60 : 63, 3.6, gato, {});
    tuboApu(H, 20, 37, 11, 50, 34, 11.5, gato, {});
    [24, 32, 40].forEach((x) => { tuboApu(H, x, 25, 1.4, x + 2, 33, 1, C.gatoRaya, { borde: null }); });
    tuboApu(H, 24, 45, 4, 48, 43, 5, C.gatoClaro, { borde: null, mas: -0.1 });
    tuboApu(H, 52, 38, 5, s ? 70 : 60, s ? 46 : 60, 3.6, gato, { mas: -0.08 });
    tuboApu(H, 56, 36, 5, s ? 77 : 70, s ? 40 : 58, 3.8, gato, {});
    elipseApu(H, s ? 78 : 71, s ? 41 : 60, 4, 3.2, C.gatoClaro, {});
    cabezaGatoApu(H, 62, 24, s ? 'normal' : 'grito');
    return H;
  }
  // Sentado de frente, dueño de la mesa
  [[60, 62, 72, 58], [72, 58, 76, 46], [76, 46, 70, 38]].forEach(([a, b, c, d]) => tuboApu(H, a, b, 3.6, c, d, 3.2, gato, { mas: -0.06 }));
  tuboApu(H, 72, 57, 3.3, 75, 51, 3.2, C.gatoRaya, { borde: null });
  elipseApu(H, 42, 54, 21, 16, gato, {});
  tuboApu(H, 42, 40, 13, 42, 52, 15, gato, { borde: null });
  [[27, 50], [25, 56], [57, 50], [59, 56]].forEach(([x, y], i) => tuboApu(H, x, y, 1.4, x + (i < 2 ? 6 : -6), y + 1, 1, C.gatoRaya, { borde: null }));
  elipseApu(H, 42, 49, 8.5, 12, C.gatoClaro, { borde: null });
  // patas
  const pata = (x, y) => { tuboApu(H, x < 42 ? 35 : 49, 52, 4.6, x, y, 4, gato, {}); elipseApu(H, x, y + 1, 5, 3.6, C.gatoClaro, {}); puntoApu(H, x - 1, y + 3, C.gatoClaro[1]); puntoApu(H, x + 2, y + 3, C.gatoClaro[1]); };
  elipseApu(H, 26, 65, 7, 4, C.gatoClaro, { mas: -0.1 });
  elipseApu(H, 58, 65, 7, 4, C.gatoClaro, { mas: -0.1 });
  if (pose === 'pata1' || pose === 'pata2') {
    pata(36, 63);
    const largo = pose === 'pata2' ? 71 : 62;
    tuboApu(H, 50, 50, 5, largo, 58, 4, gato, {});
    elipseApu(H, largo + 2, 59, 5, 4, C.gatoClaro, {});
    cabezaGatoApu(H, 42, 25, 'fijo');
  } else if (pose === 'lame1' || pose === 'lame2') {
    pata(48, 63);
    const y = pose === 'lame1' ? 36 : 32;
    cabezaGatoApu(H, 44, 25, 'lame');
    tuboApu(H, 31, 54, 5, 27, 45, 4.4, gato, {});
    tuboApu(H, 27, 45, 4.4, 34, y, 4, gato, {});
    elipseApu(H, 35, y - 1, 4.6, 4.2, C.gatoClaro, {});
    cajaApu(H, 39, y - 1, 3, 2, 0xe8958a);
  } else {
    pata(36, 63);
    pata(48, 63);
    cabezaGatoApu(H, 42, 25, pose === 'parpadea' ? 'cerrado' : 'normal');
  }
  return H;
}

function cabezaGatoApu(H, x, y, cara) {
  const C = APU_COLOR;
  const T = 0x2b0f1c;
  // orejas
  [[-1, 0], [1, 0]].forEach(([s]) => {
    poligonoApu(H, [[x + s * 15, y - 19], [x + s * 4, y - 9], [x + s * 15, y - 2]], C.gato, { luz: 0.72 });
    poligonoApu(H, [[x + s * 13, y - 14], [x + s * 8, y - 9], [x + s * 13, y - 5]], C.piel, { luz: 0.6, borde: null });
  });
  elipseApu(H, x, y, 16.5, 13, C.gato, {});
  // rayas de la frente y cachetes
  [[-4, -11, -3, -6], [0, -12, 0, -6], [4, -11, 3, -6]].forEach(([a, b, c, d]) => tuboApu(H, x + a, y + b, 1.2, x + c, y + d, 0.9, C.gatoRaya, { borde: null }));
  [[-15, 1, -10, 2], [-14, 5, -10, 5], [15, 1, 10, 2], [14, 5, 10, 5]].forEach(([a, b, c, d]) => rayaApu(H, x + a, y + b, x + c, y + d, C.gatoRaya[2]));
  elipseApu(H, x - 3.4, y + 6, 4.8, 4, C.gatoClaro, { borde: null });
  elipseApu(H, x + 3.4, y + 6, 4.8, 4, C.gatoClaro, { borde: null });
  // ojos
  [-7, 7].forEach((d) => {
    if (cara === 'cerrado' || cara === 'lame') { rayaApu(H, x + d - 3, y - 1, x + d, y + 1, T); rayaApu(H, x + d, y + 1, x + d + 3, y - 1, T); return; }
    elipseApu(H, x + d, y - 1, 3.8, cara === 'fijo' ? 3 : 4, [0x9fd43a, 0xd8f55a, 0xf4ffa8], { mas: 0.15 });
    const an = cara === 'grito' ? 1 : 2;
    cajaApu(H, Math.round(x + d - an / 2), y - 4, an, cara === 'fijo' ? 5 : 6, 0x12080f);
    if (cara === 'fijo') rayaApu(H, x + d - 4, y - 4, x + d + 4, y - 4, T); // mirada de "¿y qué?"
  });
  // nariz y boca
  cajaApu(H, x - 1, y + 3, 3, 2, 0xe8757a);
  if (cara === 'grito') { elipseApu(H, x + 0.5, y + 9, 3.6, 3.8, [0x6a1b2e], {}); cajaApu(H, x - 2, y + 7, 1, 2, 0xffffff); cajaApu(H, x + 3, y + 7, 1, 2, 0xffffff); } else {
    puntoApu(H, x, y + 5, T); rayaApu(H, x - 3, y + 7, x, y + 6, T); rayaApu(H, x, y + 6, x + 3, y + 7, T);
  }
  // bigotes
  [[-9, 6, -21, 4], [-9, 8, -20, 10], [9, 6, 21, 4], [9, 8, 20, 10]].forEach(([a, b, c, d]) => rayaApu(H, x + a, y + b, x + c, y + d, 0xfff1d2));
}

// El gato chico que mira desde arriba de la pandereta: silueta con ojos (0) y sin ojos (1)
function pintarGatoLejosApu(ojos) {
  const H = hojaApu(20, 16);
  letrasApu(H, 0, 1, [
    '...K...K............',
    '...KK.KK............',
    '...KKKKK............',
    '...KOKOK............',
    '...KKKKK............',
    '....KKKKKK..........',
    '....KKKKKKK.........',
    '....KKKKKKKK........',
    '....KKKKKKKK........',
    '....KKKKKKKK.K......',
    '....KKKKKKKKKK......',
    '....KK.KKKKKK.......'
  ], { K: 0x0a0818, O: ojos ? 0xd8f55a : 0x0a0818 });
  return H;
}

function crearPersonajesApuestas(escena) {
  if (!escena.textures.exists('apu_guaren')) texturaApu(escena, 'apu_guaren', APU_CUADROS_GUAREN.map((n) => pintarGuarenApu(APU_POSES_GUAREN[n])));
  if (!escena.textures.exists('apu_gato')) texturaApu(escena, 'apu_gato', APU_CUADROS_GATO.map(pintarGatoApu));
  if (!escena.textures.exists('apu_gato_lejos')) texturaApu(escena, 'apu_gato_lejos', [pintarGatoLejosApu(true), pintarGatoLejosApu(false)]);
}
