// ===============================================================
//  RINCÓN DE APUESTAS: el lugar (v0.76)
//  Todo se dibuja con código al abrir el rincón por primera vez:
//   - un pintor chico: formas con volumen (elipse, tubo, polígono), de 4 a 7 tonos
//     por color, trama de puntos entre tonos y contorno oscuro.
//   - el callejón de noche: pandereta de ladrillos, cortina metálica, piso mojado.
//   - la mesa y su paño, que cambia según el juego (pintado como mesa de feria).
//  1 píxel de dibujo = 3 de pantalla (la pantalla completa son 320 x 180).
//  Los personajes están en src/apuestas_personajes.js; los dados, en
//  src/apuestas_dados.js; el juego, en src/scenes/ApuestasScene.js.
// ===============================================================

const APU_ESCALA = 3;
const APU_W = 320;
const APU_H = 180;

// De oscuro (sombra fría) a claro (luz de la ampolleta)
const APU_COLOR = {
  borde: 0x120c1a,
  ladrillo: [0x0d0b1c, 0x171128, 0x271730, 0x432233, 0x6b3233, 0x97503a, 0xc47d4c],
  piso: [0x0a0b1c, 0x10122a, 0x191b38, 0x272645, 0x3f344e, 0x6d5250, 0xa27a55],
  madera: [0x1a0f12, 0x321b1a, 0x532e20, 0x7a4728, 0xa56836, 0xcf934c, 0xf0c67c],
  pano: [0x061a1c, 0x0a2c28, 0x0f4232, 0x175a3f, 0x24744b, 0x3d9159, 0x6fb56e],
  metal: [0x0c0e22, 0x151833, 0x222748, 0x363e66, 0x56608a, 0x8790ae, 0xc9c6c4],
  pelo: [0x1c1422, 0x33263a, 0x4f3d4b, 0x725a56, 0x9a7d66, 0xc7a883, 0xecd3a8],
  guata: [0x4a3947, 0x7b655f, 0xaf9581, 0xdcc6a4, 0xfbeccb],
  piel: [0x4c1c30, 0x84364a, 0xbe6166, 0xe8958a, 0xffc9b0],
  camisa: [0x3b3a5c, 0x6b6a8c, 0xa7a3b4, 0xddd2c8, 0xfff6e0],
  chaleco: [0x220b1c, 0x401226, 0x6a1b2e, 0x9b2d38, 0xcb5545],
  visera: [0x08332a, 0x0f5a45, 0x1c8f63, 0x4fcf86, 0xb8ffc6],
  oro: [0x6b3a12, 0xb5701e, 0xffb356, 0xffe79a],
  gato: [0x35131a, 0x702a1a, 0xac4c1c, 0xe07a27, 0xffa744, 0xffd384],
  gatoRaya: [0x240c14, 0x471715, 0x742a16, 0xa3481c, 0xc76726],
  gatoClaro: [0x6a4648, 0xad8573, 0xe6c49c, 0xfff1d2],
  cuero: [0x210e10, 0x451d17, 0x70341d, 0x9a5328, 0xc67f3e, 0xecb469],
  carton: [0x3f2a22, 0x6d4a30, 0x9c7044, 0xc4975c, 0xe3bf85, 0xf6dfb0],
  hueso: [0x6e6259, 0xa89a86, 0xd8d0c0, 0xefeae0, 0xfffdf8]
};

// Trama de 4 x 4 para pasar de un tono al otro sin que se note el corte
const APU_TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

// ---------------- El pintor ----------------

// Hoja en blanco. luz = de dónde viene la luz (x, y, hacia quien mira)
function hojaApu(w, h, luz) {
  const l = luz || [-0.55, -0.62, 0.56];
  const n = Math.hypot(l[0], l[1], l[2]);
  return { w, h, c: new Int32Array(w * h).fill(-1), luz: l.map((v) => v / n) };
}
function puntoApu(H, x, y, color) {
  x = Math.round(x);
  y = Math.round(y);
  if (x >= 0 && y >= 0 && x < H.w && y < H.h) H.c[y * H.w + x] = color;
}
function cajaApu(H, x, y, w, h, color) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) puntoApu(H, x + i, y + j, color);
}
function rayaApu(H, x1, y1, x2, y2, color) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  for (let i = 0; i <= n; i++) puntoApu(H, x1 + ((x2 - x1) * i) / n, y1 + ((y2 - y1) * i) / n, color);
}
// Tono de una lista de colores: v va de 0 (sombra) a 1 (luz)
function tonoApu(lista, v, x, y, trama) {
  const k = v * lista.length - 0.5 + APU_TRAMA[(y & 3) * 4 + (x & 3)] * (trama === undefined ? 0.5 : trama);
  return lista[Math.max(0, Math.min(lista.length - 1, Math.round(k)))];
}
// Pinta una forma. luzEn(x, y) da la luz de 0 a 1, o -1 si ese punto queda afuera
function formaApu(H, x0, y0, x1, y1, luzEn, lista, op) {
  op = op || {};
  const borde = op.borde === undefined ? APU_COLOR.borde : op.borde;
  x0 = Math.floor(x0) - 1; y0 = Math.floor(y0) - 1; x1 = Math.ceil(x1) + 1; y1 = Math.ceil(y1) + 1;
  const w = x1 - x0 + 1;
  const v = new Float32Array(w * (y1 - y0 + 1));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) v[(y - y0) * w + x - x0] = luzEn(x, y);
  const adentro = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 && v[(y - y0) * w + x - x0] >= 0;
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const l = v[(y - y0) * w + x - x0];
      if (l >= 0) puntoApu(H, x, y, tonoApu(lista, Math.min(1, l + (op.mas || 0)), x, y, op.trama));
      else if (borde !== null && (adentro(x - 1, y) || adentro(x + 1, y) || adentro(x, y - 1) || adentro(x, y + 1))) puntoApu(H, x, y, borde);
    }
  }
}
const luzDeNormalApu = (H, nx, ny) => {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return Math.max(0, Math.min(1, 0.36 + 0.66 * (nx * H.luz[0] + ny * H.luz[1] + nz * H.luz[2])));
};
function elipseApu(H, cx, cy, rx, ry, lista, op) {
  const a = ((op && op.giro) || 0) * Math.PI / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const r = Math.max(rx, ry);
  formaApu(H, cx - r, cy - r, cx + r, cy + r, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const u = (dx * c + dy * s) / rx;
    const v = (-dx * s + dy * c) / ry;
    if (u * u + v * v > 1) return -1;
    return luzDeNormalApu(H, u * c - v * s, u * s + v * c);
  }, lista, op);
}
// Tubo entre dos puntos, con su grosor en cada punta (brazos, hocico, cola, patas)
function tuboApu(H, x1, y1, r1, x2, y2, r2, lista, op) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const l2 = dx * dx + dy * dy || 1;
  const r = Math.max(r1, r2);
  formaApu(H, Math.min(x1, x2) - r, Math.min(y1, y2) - r, Math.max(x1, x2) + r, Math.max(y1, y2) + r, (x, y) => {
    const t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / l2));
    const rr = r1 + (r2 - r1) * t;
    const nx = (x - x1 - dx * t) / rr;
    const ny = (y - y1 - dy * t) / rr;
    return nx * nx + ny * ny > 1 ? -1 : luzDeNormalApu(H, nx, ny);
  }, lista, op);
}
// Polígono. op.luz = número fijo o función (x, y)
function poligonoApu(H, pts, lista, op) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const luz = op && op.luz !== undefined ? op.luz : 0.6;
  formaApu(H, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
    let d = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i];
      const [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    if (!d) return -1;
    return typeof luz === 'function' ? Math.max(0, Math.min(1, luz(x, y))) : luz;
  }, lista, op);
}
// Dibujo escrito con letras (formato de src/sprites.js) sobre la hoja
function letrasApu(H, x, y, filas, colores) {
  filas.forEach((f, j) => {
    for (let i = 0; i < f.length; i++) if (colores[f[i]] !== undefined) puntoApu(H, x + i, y + j, colores[f[i]]);
  });
}
// Pasa las hojas a una textura, un cuadro al lado del otro
function texturaApu(escena, clave, hojas) {
  if (escena.textures.exists(clave)) return clave;
  const { w, h } = hojas[0];
  const t = escena.textures.createCanvas(clave, w * hojas.length, h);
  const ctx = t.getContext();
  hojas.forEach((H, n) => {
    ctx.putImageData(imagenApu(ctx, H), n * w, 0);
    t.add(n, 0, n * w, 0, w, h);
  });
  t.refresh();
  return clave;
}
function imagenApu(ctx, H) {
  const im = ctx.createImageData(H.w, H.h);
  for (let i = 0; i < H.c.length; i++) {
    const c = H.c[i];
    if (c < 0) continue;
    im.data[i * 4] = c >> 16; im.data[i * 4 + 1] = (c >> 8) & 255; im.data[i * 4 + 2] = c & 255; im.data[i * 4 + 3] = 255;
  }
  return im;
}

// ---------------- El callejón ----------------

// La mesa (en píxeles de dibujo): borde de atrás, borde de adelante y sus medios anchos
const APU_MESA = { x: 160, y0: 93, y1: 144, a0: 90, a1: 106 };
// Medio ancho del paño a la altura y
function anchoPanoApu(y) {
  const M = APU_MESA;
  return M.a0 + (M.a1 - M.a0) * ((y - M.y0) / (M.y1 - M.y0));
}

// Cuánto ilumina la ampolleta un punto de la pared o el piso (0 a 1)
function luzAmpolletaApu(x, y) {
  const d = Math.hypot((x - 160) / 1.35, (y - 66) / 1.0);
  return Math.max(0, 1 - d / 112);
}

function pintarCallejonApu(H) {
  const C = APU_COLOR;
  const azar = azarV2(1810);
  const ruido = portadaRuido;
  const PARED = 22;  // dónde empieza la pandereta
  const SUELO = 104; // dónde empieza el piso

  // Cielo y ciudad
  for (let y = 0; y < PARED; y++) {
    for (let x = 0; x < APU_W; x++) puntoApu(H, x, y, tonoApu([0x090a1d, 0x0e1029, 0x171538, 0x271d49, 0x3b2752], 0.1 + (y / PARED) * 0.75, x, y, 1));
  }
  let bx = -4;
  while (bx < APU_W) {
    const ancho = 14 + Math.floor(azar() * 20);
    const alto = 6 + Math.floor(azar() * 13);
    for (let y = PARED - alto; y < PARED; y++) for (let x = bx; x < bx + ancho; x++) puntoApu(H, x, y, x === bx ? 0x171738 : 0x0c0d24);
    for (let y = PARED - alto + 2; y < PARED - 1; y += 3) {
      for (let x = bx + 2; x < bx + ancho - 2; x += 3) if (azar() < 0.3) { puntoApu(H, x, y, azar() < 0.75 ? 0xd98f45 : 0x6d7fc0); puntoApu(H, x, y + 1, 0x7a4a34); }
    }
    bx += ancho + Math.floor(azar() * 3);
  }

  // Pandereta de ladrillos
  for (let y = PARED; y < SUELO; y++) {
    const fila = Math.floor((y - PARED) / 5);
    const yl = (y - PARED) % 5;
    for (let x = 0; x < APU_W; x++) {
      const xx = x + (fila % 2) * 6;
      const xl = xx % 12;
      const lad = Math.floor(xx / 12);
      const var1 = ruido(lad * 7 + 3, fila * 13 + 1);
      let v = 0.13 + luzAmpolletaApu(x, y) * 0.72 + (var1 - 0.5) * 0.16;
      v += Math.max(0, 1 - Math.hypot(x - 24, (y - 44)) / 46) * 0.06;
      if (yl === 4 || xl === 11) v -= 0.15;       // mezcla entre ladrillos
      else if (yl === 0) v += 0.07;               // canto de arriba, con luz
      if (ruido(x, y * 3) > 0.94) v -= 0.09;      // picados
      if (y > SUELO - 9) v -= 0.012 * (y - SUELO + 9); // humedad abajo
      puntoApu(H, x, y, tonoApu(C.ladrillo, v, x, y, 0.6));
    }
  }
  // Estuco viejo que quedó pegado, con el letrero de almacén de toda la vida
  poligonoApu(H, [[92, 60], [101, 57], [150, 58], [214, 57], [226, 61], [229, 74], [221, 83], [196, 82], [184, 84], [120, 82], [98, 84], [90, 75]],
    [0x2a2038, 0x493349, 0x77544f, 0xa57d5f, 0xcfa878], { borde: 0x231427, luz: (x, y) => 0.12 + luzAmpolletaApu(x, y) * 0.62 + (ruido(x >> 1, y >> 1) - 0.5) * 0.1 });
  // Canto de la pandereta con vidrios quebrados
  for (let x = 0; x < APU_W; x++) {
    const l = 0.32 + luzAmpolletaApu(x, 24) * 0.7;
    puntoApu(H, x, PARED - 1, tonoApu(C.ladrillo, l + 0.12, x, 1));
    puntoApu(H, x, PARED, tonoApu(C.ladrillo, l, x, 2));
    puntoApu(H, x, PARED + 1, C.borde);
  }
  for (let x = 5; x < APU_W; x += 9 + Math.floor(azar() * 15)) {
    if (x > 226 && x < 246) continue; // aquí se sienta el gato
    const a = 3 + Math.floor(azar() * 3);
    const c = [0x3f7f78, 0x4f6fa8, 0x7a5a34][Math.floor(azar() * 3)];
    for (let j = 0; j < a; j++) { puntoApu(H, x, PARED - 2 - j, j === a - 1 ? 0xbfe6e0 : c); if (j < a - 1) puntoApu(H, x + 1, PARED - 2 - j, c); if (j < a - 3) puntoApu(H, x + 2, PARED - 2 - j, c); }
  }

  // Cortina metálica cerrada, a la derecha
  for (let y = 40; y < SUELO; y++) {
    for (let x = 251; x < 320; x++) {
      const m = (y - 40) % 5;
      let v = 0.18 + luzAmpolletaApu(x, y) * 0.55 + [0.12, 0.07, 0, -0.06, -0.14][m];
      if (x < 254) v = 0.12;
      puntoApu(H, x, y, tonoApu(C.metal, v, x, y, 0.5));
    }
  }
  cajaApu(H, 250, 34, 70, 6, C.borde);
  for (let x = 251; x < 320; x++) for (let y = 35; y < 39; y++) puntoApu(H, x, y, tonoApu(C.metal, 0.5 - (y - 35) * 0.09 + luzAmpolletaApu(x, y) * 0.3, x, y));
  // Rayado: una huella de perro con spray
  const spray = (x, y) => { if (ruido(x * 3, y * 5) > 0.12) puntoApu(H, x, y, 0x2f8f9e); };
  [[286, 66, 5, 4], [277, 59, 2, 3], [283, 56, 2, 3], [290, 56, 2, 3], [296, 60, 2, 3]].forEach(([cx, cy, rx, ry]) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1.05) spray(cx + x, cy + y);
  });
  [[283, 70, 6], [289, 70, 9], [294, 63, 5]].forEach(([x, y, n]) => { for (let j = 0; j < n; j++) spray(x, y + j); });

  // Bajada de agua entre la pared y la cortina
  for (let y = PARED + 2; y < SUELO + 2; y++) [0.2, 0.62, 0.5, 0.3, 0.1].forEach((v, i) => puntoApu(H, 244 + i, y, tonoApu(C.metal, v * (0.55 + luzAmpolletaApu(244, y) * 0.8), i, y, 0)));
  [40, 72].forEach((y) => cajaApu(H, 243, y, 7, 2, C.borde));

  // Aviso pegado a la izquierda: SE BUSCA (el gato, por supuesto)
  const px = 48;
  const py = 34;
  poligonoApu(H, [[px, py], [px + 18, py - 1], [px + 19, py + 25], [px + 1, py + 26]], C.carton, { luz: (x, y) => 0.36 + luzAmpolletaApu(x, y) * 0.75 - (y - py) * 0.004 });
  letrasApu(H, px + 3, py + 9, ['K.......K', 'KK.....KK', 'KKKKKKKKK', 'KKOKKKOKK', 'KKKKKKKKK', '.KKKNKKK.', '..KKKKK..'], { K: 0x38202a, O: 0xffd384, N: 0xc4975c });
  [18, 20, 22].forEach((y, i) => rayaApu(H, px + 3, py + y, px + (i === 2 ? 11 : 15), py + y, 0x6d4a30));
  cajaApu(H, px + 9, py - 1, 2, 2, 0xcb5545);

  // Piso mojado: pastelones, brillos y reflejos
  for (let y = SUELO; y < APU_H; y++) {
    const p = (y - SUELO) / (APU_H - SUELO);
    const largo = 26 + p * 34;
    const fila = Math.floor(Math.pow(p, 0.7) * 6);
    for (let x = 0; x < APU_W; x++) {
      const xp = (x - 160) / (1 + p * 0.9) + 400 + fila * 13;
      let v = 0.14 + luzAmpolletaApu(x, y - 14) * 0.5;
      v += (ruido(x >> 1, y) - 0.5) * 0.07;
      if (Math.floor(xp / largo * 1.6) !== Math.floor((xp + 1) / largo * 1.6) || Math.floor(Math.pow((y + 1 - SUELO) / (APU_H - SUELO), 0.7) * 6) !== fila) v -= 0.12;
      puntoApu(H, x, y, tonoApu(C.piso, v, x, y, 0.7));
    }
  }
  // Charcos con el reflejo del neón (izquierda) y de la ampolleta (derecha)
  [[34, 160, 40, 9, 0], [286, 164, 36, 8, 1], [150, 172, 60, 6, 1]].forEach(([cx, cy, rx, ry, cual]) => {
    for (let y = -ry; y <= ry; y++) {
      for (let x = -rx; x <= rx; x++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2 + (ruido((cx + x) >> 2, cy + y) - 0.5) * 0.22;
        if (d > 1) continue;
        const onda = ruido((cx + x) >> 3, (cy + y) * 5);
        let c = tonoApu([0x0b0e24, 0x131a3a, 0x1f2a55], 0.2 + onda * 0.5, x, y, 1);
        if (d > 0.86) c = 0x36426f;
        else if (onda > 0.62 && Math.abs(x) < rx * 0.45) c = cual ? 0x8c5a35 : 0x7a2f63;
        else if (onda > 0.5 && Math.abs(x) < rx * 0.6) c = cual ? 0x4d3540 : 0x42244f;
        puntoApu(H, cx + x, cy + y, c);
      }
    }
  });
  // Junta oscura entre la pared y el piso
  for (let x = 0; x < APU_W; x++) { puntoApu(H, x, SUELO - 1, C.borde); puntoApu(H, x, SUELO, tonoApu(C.piso, 0.05, x, 0)); }
}

// Cajón de tomates (sirve de tarima para el perro). x, y = esquina de arriba
function pintarCajonApu(H, x, y, w, h, luz) {
  const C = APU_COLOR;
  poligonoApu(H, [[x + 4, y], [x + w - 4, y], [x + w, y + 7], [x, y + 7]], C.madera, { luz: (px, py) => luz + 0.12 + ((px - x) / w) * 0.2 - (Math.floor((px - x) / 9) % 2) * 0.06 });
  for (let t = 0; t < 3; t++) {
    const ty = y + 8 + t * Math.floor((h - 8) / 3);
    const th = Math.floor((h - 8) / 3) - 2;
    poligonoApu(H, [[x, ty], [x + w, ty], [x + w, ty + th], [x, ty + th]], C.madera,
      { luz: (px, py) => luz - 0.05 - t * 0.09 + ((px - x) / w) * 0.24 + (portadaRuido(px >> 2, py) - 0.5) * 0.12 + (py < ty + 1 ? 0.1 : 0) });
  }
  [x + 2, x + w - 6].forEach((cx) => {
    poligonoApu(H, [[cx, y + 7], [cx + 4, y + 7], [cx + 4, y + h], [cx, y + h]], C.madera, { luz: luz + 0.06 });
    [y + 10, y + 10 + Math.floor((h - 8) / 3)].forEach((cy) => puntoApu(H, cx + 2, cy, 0xc9c6c4));
  });
}

// La mesa: un tablón viejo sobre cajones, con el paño clavado encima
function pintarMesaApu(H) {
  const C = APU_COLOR;
  const M = APU_MESA;
  const luzEn = (x, y) => Math.max(0, 1 - Math.hypot((x - M.x) / 1.75, (y - 112) / 0.72) / 88);
  // Sombra en el piso
  for (let y = 150; y < 176; y++) for (let x = 40; x < 280; x++) if (((x - 160) / 122) ** 2 + ((y - 156) / 17) ** 2 < 1 && (x + y) % 2 === 0) puntoApu(H, x, y, 0x07081a);
  // Cajones de abajo
  pintarCajonApu(H, 70, 146, 56, 30, 0.16);
  pintarCajonApu(H, 194, 146, 56, 30, 0.16);
  cajaApu(H, 128, 150, 64, 22, 0x090818);
  // Tablón
  const b = 5;
  poligonoApu(H, [[M.x - M.a0 - b, M.y0 - 4], [M.x + M.a0 + b, M.y0 - 4], [M.x + M.a1 + b, M.y1 + 3], [M.x - M.a1 - b, M.y1 + 3]], C.madera,
    { luz: (x, y) => 0.3 + luzEn(x, y) * 0.6 + (portadaRuido(x >> 3, y) - 0.5) * 0.14 });
  // Canto de adelante
  poligonoApu(H, [[M.x - M.a1 - b, M.y1 + 3], [M.x + M.a1 + b, M.y1 + 3], [M.x + M.a1 + b, M.y1 + 9], [M.x - M.a1 - b, M.y1 + 9]], C.madera,
    { luz: (x, y) => 0.3 + luzEn(x, 128) * 0.35 - (y - M.y1 - 3) * 0.045 + (portadaRuido(x >> 3, y) - 0.5) * 0.16 });
  for (let x = M.x - 106; x <= M.x + 106; x += 53) { puntoApu(H, x, M.y1 + 6, 0xc9c6c4); puntoApu(H, x + 1, M.y1 + 6, C.borde); }
  // Paño
  poligonoApu(H, [[M.x - M.a0, M.y0], [M.x + M.a0, M.y0], [M.x + M.a1, M.y1], [M.x - M.a1, M.y1]], C.pano, {
    borde: 0x06141a, trama: 0.9,
    luz: (x, y) => {
      const u = Math.abs(x - M.x) / anchoPanoApu(y);
      let v = 0.18 + luzEn(x, y) * 0.62 + (portadaRuido(x, y) - 0.5) * 0.1;
      if (u > 0.985 || y < M.y0 + 1.5 || y > M.y1 - 1.5) v -= 0.16;
      return v;
    }
  });
  // Tachuelas y un parche cosido
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    puntoApu(H, M.x - M.a0 - 2 + t * (M.a0 * 2 + 4), M.y0 - 2, i % 2 ? 0xffd384 : 0xb5701e);
  }
  for (let y = M.y0 + 6; y < M.y1; y += 8) { [-1, 1].forEach((s) => puntoApu(H, M.x + s * (anchoPanoApu(y) + 2), y, 0xd9973f)); }
}

// ---------------- Lo que se pinta en el paño según el juego ----------------

const APU_FILA = { y0: 123, y1: 141 }; // la fila de casillas donde se elige

// Cara de dado chica (12 x 12), para el paño y los carteles. n = 0: en blanco
const APU_PINTAS = { 1: [[0, 0]], 2: [[1, -1], [-1, 1]], 3: [[1, -1], [0, 0], [-1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
function caraChicaApu(H, x, y, n, fondo, tinta, borde) {
  cajaApu(H, x + 1, y, 10, 12, borde);
  cajaApu(H, x, y + 1, 12, 10, borde);
  cajaApu(H, x + 1, y + 1, 10, 10, fondo);
  if (n) APU_PINTAS[n].forEach(([a, b]) => cajaApu(H, x + 5 + a * 3, y + 5 + b * 3, 2, 2, tinta));
}

// Casillas de cada juego: de -1 a 1 a lo ancho del paño
function casillasApu(juego) {
  if (juego === 'exacto') return [1, 2, 3, 4, 5, 6].map((n, i) => ({ valor: n, u0: -0.96 + i * 0.32, u1: -0.96 + (i + 1) * 0.32 }));
  if (juego === 'bajoalto') return [{ valor: false, u0: -0.96, u1: 0 }, { valor: true, u0: 0, u1: 0.96 }];
  return [{ valor: 'tu', u0: -0.96, u1: -0.3 }, { valor: 'casa', u0: 0.3, u1: 0.96 }];
}
// Centro de una casilla, en píxeles de pantalla
function centroCasillaApu(c) {
  const y = (APU_FILA.y0 + APU_FILA.y1) / 2;
  return { x: (APU_MESA.x + ((c.u0 + c.u1) / 2) * anchoPanoApu(y)) * APU_ESCALA, y: y * APU_ESCALA, ancho: (c.u1 - c.u0) * anchoPanoApu(y) * APU_ESCALA, alto: (APU_FILA.y1 - APU_FILA.y0) * APU_ESCALA };
}

// Vuelve a pintar las casillas. estado: { juego, eleccion, salio, gano, encima }
function pintarPanoApu(escena, estado) {
  const clave = 'apu_pano';
  const alto = APU_FILA.y1 - APU_FILA.y0 + 6;
  const t = escena.textures.exists(clave) ? escena.textures.get(clave) : escena.textures.createCanvas(clave, APU_W, alto);
  const H = hojaApu(APU_W, alto);
  const y0 = APU_FILA.y0;
  const tiza = 0x9fc79a;
  casillasApu(estado.juego).forEach((c) => {
    const elegida = c.valor === estado.eleccion;
    const salio = c.valor === estado.salio;
    const color = salio ? (estado.gano ? 0x8dffb0 : 0xff9a8a) : elegida ? 0xffb356 : estado.encima === c.valor ? 0xe6f2c8 : tiza;
    const x = (u, y) => APU_MESA.x + u * anchoPanoApu(y);
    for (let y = APU_FILA.y0; y <= APU_FILA.y1; y++) {
      const a = Math.round(x(c.u0, y)) + 1;
      const b = Math.round(x(c.u1, y)) - 1;
      const orilla = y === APU_FILA.y0 || y === APU_FILA.y1;
      for (let i = a; i <= b; i++) {
        if (orilla || i === a || i === b) puntoApu(H, i, y - y0 + 3, color);
        else if ((elegida || salio) && (y === APU_FILA.y0 + 1 || y === APU_FILA.y1 - 1 || i === a + 1 || i === b - 1)) puntoApu(H, i, y - y0 + 3, color);
        else if (elegida || salio) puntoApu(H, i, y - y0 + 3, salio ? (estado.gano ? 0x1f7a4a : 0x5a2a30) : (i + y) % 2 ? 0x6b5a26 : 0x57532a);
      }
    }
    const m = centroCasillaApu(c);
    const cx = Math.round(m.x / APU_ESCALA);
    const cy = Math.round(m.y / APU_ESCALA) - y0 + 3;
    const cara = (px, n, viva) => caraChicaApu(H, px, cy - 6, n, viva ? 0xfff1d2 : 0xc9d2b4, viva ? 0x2a1208 : 0x143a30, viva ? 0x3f2a22 : 0x0f3a2e);
    if (estado.juego === 'exacto') cara(cx - 6, c.valor, elegida || salio);
    else if (estado.juego === 'bajoalto') (c.valor ? [4, 5, 6] : [1, 2, 3]).forEach((n, i) => cara(cx + (c.valor ? -40 : 0) + i * 14, n, elegida || salio));
  });
  const ctx = t.getContext();
  ctx.clearRect(0, 0, APU_W, alto);
  ctx.putImageData(imagenApu(ctx, H), 0, 0);
  t.refresh();
  return clave;
}

// ---------------- Cosas sueltas ----------------

// Carteles de los tres juegos: cartón colgado con dos perros de ropa
const APU_CARTEL = { w: 58, h: 38 };
function pintarCartelApu(cual) {
  const H = hojaApu(APU_CARTEL.w, APU_CARTEL.h);
  const C = APU_COLOR;
  const w = APU_CARTEL.w;
  poligonoApu(H, [[1, 5], [w - 2, 4], [w - 1, 36], [2, 37]], C.carton, { luz: (x, y) => 0.92 - y * 0.007 + (portadaRuido(x >> 2, y + cual * 40) - 0.5) * 0.13 - (y % 5 === 0 ? 0.05 : 0) });
  [[9], [w - 12]].forEach(([x]) => { // perros de ropa
    cajaApu(H, x - 1, 0, 5, 10, C.borde);
    cajaApu(H, x, 0, 1, 9, 0xecb469); cajaApu(H, x + 1, 0, 1, 9, 0x70341d); cajaApu(H, x + 2, 0, 1, 9, 0xc67f3e);
    cajaApu(H, x, 5, 3, 1, 0x8790ae);
  });
  const T = 0x2a1208;
  const rojo = 0xb02a2a;
  const y = 10;
  if (cual === 0) {          // el dado que salga = el que elegiste (con un círculo)
    caraChicaApu(H, 9, y, 0, 0xfff6e0, T, T);
    letrasApu(H, 13, y + 2, ['.KK.', 'K..K', '...K', '..K.', '..K.', '....', '..K.'], { K: rojo });
    cajaApu(H, 25, y + 3, 6, 2, T); cajaApu(H, 25, y + 7, 6, 2, T);
    caraChicaApu(H, 38, y, 5, 0xfff6e0, T, T);
    for (let a = 0; a < 80; a++) puntoApu(H, 43.5 + Math.cos(a / 12.7) * 10, y + 5.5 + Math.sin(a / 12.7) * 8.2, rojo);
  } else if (cual === 1) {   // tus dos dados > los dos del Guarén
    caraChicaApu(H, 2, y, 6, 0xfff6e0, T, T); caraChicaApu(H, 13, y, 4, 0xfff6e0, T, T);
    letrasApu(H, 26, y + 2, ['KK...', '.KKK.', '...KK', '...KK', '.KKK.', 'KK...'], { K: T });
    caraChicaApu(H, 32, y, 3, 0xd14d45, 0xfff1d2, T); caraChicaApu(H, 43, y, 2, 0xd14d45, 0xfff1d2, T);
  } else {                   // bajo (flecha abajo) o alto (flecha arriba)
    letrasApu(H, 5, y + 2, ['..KKK..', '..KKK..', '..KKK..', 'KKKKKKK', '.KKKKK.', '..KKK..', '...K...'], { K: 0x2c5a8c });
    caraChicaApu(H, 14, y, 2, 0xfff6e0, T, T);
    rayaApu(H, 28, y - 1, 28, y + 12, 0x9c7044);
    caraChicaApu(H, 31, y, 5, 0xfff6e0, T, T);
    letrasApu(H, 45, y + 2, ['...K...', '..KKK..', '.KKKKK.', 'KKKKKKK', '..KKK..', '..KKK..', '..KKK..'], { K: rojo });
  }
  return H;
}

// Vaso de cuero (el "cacho"). giro en grados: 0 = boca arriba, 120 = volcado hacia la derecha
function pintarVasoApu(giro) {
  const H = hojaApu(34, 34);
  const C = APU_COLOR.cuero;
  const a = giro * Math.PI / 180;
  const p = (x, y) => [17 + x * Math.cos(a) - y * Math.sin(a), 17 + x * Math.sin(a) + y * Math.cos(a)];
  const luz = (x, y) => {
    const dx = x - 17;
    const dy = y - 17;
    const u = (dx * Math.cos(a) + dy * Math.sin(a)) / 9;
    const v = -dx * Math.sin(a) + dy * Math.cos(a);
    return 0.42 - u * 0.38 + (Math.abs(v - 6) < 0.8 || Math.abs(v + 5) < 0.8 ? -0.2 : 0);
  };
  poligonoApu(H, [p(-9, -10), p(9, -10), p(7, 10), p(-7, 10)], C, { luz: (x, y) => luz(x, y) + 0.12 });
  const c0 = p(0, 10);
  elipseApu(H, c0[0], c0[1], 7, 2.4, C, { giro, borde: null, mas: -0.2 });
  const c1 = p(0, -10);
  if (giro < 75) {
    elipseApu(H, c1[0], c1[1], 9.4, 3.6, C, { giro, mas: 0.2 });
    elipseApu(H, c1[0], c1[1], 7.2, 2.3, [0x14080c, 0x210e10], { giro, borde: null });
  } else elipseApu(H, c1[0], c1[1], 9.4, 3, C, { giro, mas: 0.1 });
  return H;
}

// Saco de huesitos del Guarén: la banca
function pintarSacoApu() {
  const H = hojaApu(52, 44);
  const C = [0x2c1f25, 0x4b362f, 0x74563d, 0x9f7c50, 0xc9a56c, 0xeccf96];
  poligonoApu(H, [[6, 17], [14, 11], [38, 11], [46, 17], [50, 34], [46, 43], [6, 43], [2, 34]], C, {
    luz: (x, y) => 0.62 - (x - 12) * 0.012 - (y - 14) * 0.008 + ((x + y * 2) % 4 === 0 ? 0.08 : 0) + Math.sin(x * 0.7) * 0.05
  });
  elipseApu(H, 26, 14, 14, 5, C, { mas: 0.16 });
  elipseApu(H, 26, 13, 11, 3.4, [0x1c1422, 0x2c1f25], { borde: null });
  // huella pintada en el saco
  elipseApu(H, 24, 33, 5, 4, [0x5a2a1c], { borde: null });
  [[17, 27], [22, 24], [27, 24], [32, 28]].forEach(([x, y]) => elipseApu(H, x, y, 1.7, 2.2, [0x5a2a1c], { borde: null }));
  // huesos que se asoman
  const hueso = (x, y, x2, y2) => {
    tuboApu(H, x, y, 1.7, x2, y2, 1.7, APU_COLOR.hueso);
    [[x, y], [x2, y2]].forEach(([a, b]) => { elipseApu(H, a - 1, b - 1.2, 2, 1.8, APU_COLOR.hueso, { borde: null, mas: 0.1 }); elipseApu(H, a + 1.4, b + 1, 1.8, 1.8, APU_COLOR.hueso, { borde: null }); });
  };
  hueso(17, 11, 24, 5);
  hueso(33, 11, 37, 4);
  hueso(23, 12, 32, 9);
  return H;
}

// Huesito de apuesta: más grande y claro que el de la calle, en 4 posiciones
function pintarHuesoApu(giro) {
  const H = hojaApu(17, 15, [-0.3, -0.8, 0.5]);
  const C = APU_COLOR.hueso;
  const a = [0.22, -0.3, -0.85, 0.75][giro];
  const dx = Math.cos(a) * 4.6;
  const dy = Math.sin(a) * 4.6;
  const puntas = [[-1], [1]].map(([s]) => [[8 + dx * s - dy * 0.42, 7 + dy * s + dx * 0.42], [8 + dx * s + dy * 0.42, 7 + dy * s - dx * 0.42]]).reduce((x, y) => x.concat(y), []);
  puntas.forEach(([x, y]) => elipseApu(H, x, y, 2.3, 2.3, C, { mas: 0.18 }));
  tuboApu(H, 8 - dx, 7 - dy, 1.8, 8 + dx, 7 + dy, 1.8, C, { mas: 0.16 });
  puntas.forEach(([x, y]) => elipseApu(H, x, y, 1.9, 1.9, C, { mas: 0.22, borde: null }));
  return H;
}

// Ampolleta con su soquete
function pintarAmpolletaApu() {
  const H = hojaApu(14, 20);
  cajaApu(H, 4, 0, 6, 6, APU_COLOR.borde);
  cajaApu(H, 5, 0, 4, 5, 0x222748); cajaApu(H, 5, 0, 1, 5, 0x56608a);
  elipseApu(H, 6.5, 11.5, 5.4, 6.4, [0xffc25a, 0xffd97a, 0xfff0b0, 0xfffbe0], { borde: 0x9a5328, mas: 0.25 });
  [[4, 10], [5, 9], [6, 11], [7, 9], [8, 11], [9, 10]].forEach(([x, y]) => puntoApu(H, x, y, 0xffffff));
  return H;
}

// Letrero de neón: un dado y una flecha que apunta a la mesa
function pintarNeonApu(parte) {
  const H = hojaApu(40, 34);
  if (parte === 0) {
    const c = 0xff6fc0;
    for (let i = 3; i < 21; i++) { [[i, 2], [i, 20], [2, i], [20, i]].forEach(([x, y]) => puntoApu(H, x, y, (x + y) % 9 === 0 ? 0xffd6f0 : c)); }
    [[7, 7], [15, 7], [11, 11], [7, 15], [15, 15]].forEach(([x, y]) => { cajaApu(H, x - 1, y - 1, 3, 3, c); puntoApu(H, x, y, 0xffe6f6); });
  } else {
    const c = 0x5ad8ff;
    rayaApu(H, 25, 4, 32, 4, c); rayaApu(H, 33, 5, 33, 24, c); rayaApu(H, 25, 8, 28, 8, c); rayaApu(H, 29, 9, 29, 24, c);
    rayaApu(H, 25, 24, 29, 24, c); rayaApu(H, 33, 24, 37, 24, c); rayaApu(H, 25, 25, 31, 31, c); rayaApu(H, 37, 25, 31, 31, c);
    [[33, 9], [33, 16], [29, 13], [29, 20], [31, 31]].forEach(([x, y]) => puntoApu(H, x, y, 0xe0f8ff));
  }
  return H;
}

// Cono de luz: escalones suaves, se pone encima sumando luz
function texturaConoApu(escena) {
  const clave = 'apu_cono';
  if (escena.textures.exists(clave)) return clave;
  const W = 230;
  const A = 92;
  const t = escena.textures.createCanvas(clave, W, A);
  const ctx = t.getContext();
  for (let y = 0; y < A; y++) {
    const m = 5 + (y / A) * 104;
    for (let x = 0; x < W; x++) {
      const d = Math.abs(x + 0.5 - W / 2) / m;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - y / A * 0.72);
      const paso = Math.max(0, Math.floor(v * 6 + APU_TRAMA[(y & 3) * 4 + (x & 3)] * 0.9)) / 6;
      if (paso <= 0) continue;
      ctx.fillStyle = 'rgba(255,255,255,' + (paso * 0.5).toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
  return clave;
}

// Crea todo lo fijo (solo la primera vez; después ya está en la memoria)
function crearTexturasApuestas(escena) {
  if (!escena.textures.exists('apu_fondo')) {
    const H = hojaApu(APU_W, APU_H);
    pintarCallejonApu(H);
    pintarCajonApu(H, 10, 132, 46, 34, 0.3);
    pintarMesaApu(H);
    texturaApu(escena, 'apu_fondo', [H]);
  }
  if (!escena.textures.exists('apu_carteles')) texturaApu(escena, 'apu_carteles', [0, 1, 2].map(pintarCartelApu));
  if (!escena.textures.exists('apu_vaso')) texturaApu(escena, 'apu_vaso', [-14, 0, 14, 50, 100, 125].map(pintarVasoApu));
  if (!escena.textures.exists('apu_saco')) texturaApu(escena, 'apu_saco', [pintarSacoApu()]);
  if (!escena.textures.exists('apu_hueso')) texturaApu(escena, 'apu_hueso', [0, 1, 2, 3].map(pintarHuesoApu));
  if (!escena.textures.exists('apu_ampolleta')) texturaApu(escena, 'apu_ampolleta', [pintarAmpolletaApu()]);
  if (!escena.textures.exists('apu_neon')) texturaApu(escena, 'apu_neon', [0, 1].map(pintarNeonApu));
  texturaConoApu(escena);
}
