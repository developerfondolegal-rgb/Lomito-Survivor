// ===============================================================
//  PORTADA "NOCHE MOJADA" (v0.73): lo que se suma a src/portada.js.
//  Los dos perros son los de siempre (src/portada_perros.js, con sus mismos
//  gestos); aquí solo se los ilumina: luz de farol por su lado, borde azul de
//  luna, mechones en el chow chow y pliegues marcados en el shar pei.
//  También: calle mojada con reflejos, letreros de neón, guirnalda de luces,
//  llovizna, vapor al respirar y los halos de los faroles.
//  (Lienzo, colores y capas: src/portada.js. Halo y viñeta: src/luces.js)
// ===============================================================

// Número "al azar" fijo para cada cuadrito (0 a 1)
function portadaRuido(x, y) {
  let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
const PORTADA_TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);

// ---------------- Luz sobre los perros ----------------

// De qué lado le llega el farol a cada uno y dónde tiene la cara
const PORTADA_LUZ = {
  chow: { lado: -1, corte: 132, cara: [122, 100, 27, 30] },
  sharpei: { lado: 1, corte: 120, cara: [195, 88, 30, 32] }
};

// Distancia de cada cuadrito al borde del perro (máximo 24)
function portadaDistancias(g) {
  const W = PORTADA_BW, H = PORTADA_BH;
  const d = new Float32Array(W * H);
  for (let k = 0; k < d.length; k++) d[k] = g[k] < 0 ? 0 : 24;
  for (let y = 1; y < H; y++) {
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x;
      if (d[k]) d[k] = Math.min(d[k], d[k - 1] + 1, d[k - W] + 1, d[k - W - 1] + 1.4, d[k - W + 1] + 1.4);
    }
  }
  for (let y = H - 2; y >= 0; y--) {
    for (let x = W - 2; x > 0; x--) {
      const k = y * W + x;
      if (d[k]) d[k] = Math.min(d[k], d[k + 1] + 1, d[k + W] + 1, d[k + W + 1] + 1.4, d[k + W - 1] + 1.4);
    }
  }
  return d;
}

// Ilumina un cuadro ya animado. br = si la parte de arriba está subida 1 (respiración):
// los mechones suben con ella y no parpadean.
function portadaIluminarPerro(g, quien, br) {
  const W = PORTADA_BW;
  const P = PORTADA_LUZ[quien];
  const chow = quien === 'chow';
  const d = portadaDistancias(g);
  const sale = Int32Array.from(g);
  const [cx, cy, rx, ry] = P.cara;
  for (let y = 4; y < PORTADA_BH - 4; y++) {
    const yp = y + (br && y < P.corte ? 1 : 0); // y del dibujo sin respirar
    for (let x = 4; x < W - 4; x++) {
      const k = y * W + x;
      const c = g[k];
      if (c < 0) continue;
      const r0 = (c >> 16) & 255, g0 = (c >> 8) & 255, b0 = c & 255;
      const lum = 0.3 * r0 + 0.59 * g0 + 0.11 * b0;
      const borde = d[k] < 1.2;
      const enCara = ((x - cx) / rx) ** 2 + ((yp - cy) / ry) ** 2;
      // Ojos, baba y lengua quedan como están
      if (!borde && (lum > 200 || portadaEsBaba(c) || (chow && portadaEsLengua(c) && enCara < 1.4))) continue;
      // Hacia dónde mira la superficie (se saca de la distancia al borde, en un radio ancho)
      const nx = -(d[k + 3] - d[k - 3]) / 6;
      const ny = -(d[k + 3 * W] - d[k - 3 * W]) / 6;
      const curva = Math.max(0, 1 - d[k] / 22);
      const farol = (nx * P.lado * 0.85 - ny * 0.5) * curva;      // 1 = de frente al farol
      const luna = (-ny * 0.85 - nx * P.lado * 0.5) * curva;      // el lado contrario, desde arriba
      const trama = PORTADA_TRAMA[(y & 3) * 4 + (x & 3)];
      let R, G, B;

      if (borde) { // contorno: ámbar del lado del farol, azul arriba, casi negro abajo
        const a = Math.max(0, farol) * 1.25, l = Math.max(0, luna) * 0.95;
        const base = chow ? [16, 17, 30] : [34, 17, 16];
        R = base[0] + 239 * a + 84 * l; G = base[1] + 160 * a + 108 * l; B = base[2] + 62 * a + 205 * l;
      } else if (chow) {
        // Mechones: anillos que salen de la cara (melena) o del lomo, con puntas en zigzag
        const lomo = yp > 122 && x < 100;
        const ox = lomo ? 84 : cx, oy = lomo ? 142 : cy + 2;
        const ang = Math.atan2(yp - oy, x - ox);
        const rad = Math.hypot(x - ox, (yp - oy) * 0.9);
        const anillo = rad / 8 + 0.42 * Math.abs(((ang * 7.5 + Math.floor(rad / 8) * 0.5) % 1 + 1) % 1 - 0.5) * 2;
        const punta = anillo - Math.floor(anillo);
        const pelo = Math.max(0, Math.min(1, (enCara - 0.55) * 2.2)); // en la cara, liso
        const fibra = portadaRuido(Math.round(ang * 26), Math.floor(rad / 5)) - 0.5;
        let v = 0.15 + farol * 0.6 + luna * 0.2 + (lum - 20) / 58;
        v += pelo * ((punta > 0.74 ? 0.17 : punta < 0.16 ? -0.12 : 0) + fibra * 0.09) + trama * 0.06;
        v -= Math.max(0, (yp - 150) / 90);
        v = Math.max(0, Math.min(1.25, Math.round(v * 9) / 9));
        const calor = Math.max(0, Math.min(1, farol * 1.7 + 0.05));
        // de negro azulado a gris humo; del lado del farol, café tibio
        R = 9 + v * (40 + 104 * calor); G = 9 + v * (43 + 50 * calor); B = 17 + v * (70 - 14 * calor);
      } else {
        const oscuro = lum < 60; // nariz, líneas y ojos: casi no cambian
        const pliegue = !oscuro && g[k - W] >= 0 && portadaLum(g[k - W]) < lum - 22 ? 0.13 : 0; // luz bajo cada pliegue
        let v = 0.8 + farol * 0.5 + luna * 0.02 + pliegue + trama * 0.035 + (portadaRuido(x, yp) - 0.5) * 0.045;
        v -= Math.max(0, (yp - 128) / 170) + Math.max(0, -farol) * 0.3;
        v = Math.max(0.42, Math.min(1.3, Math.round(v * 20) / 20));
        if (oscuro) v = 0.9 + farol * 0.2;
        const frio = Math.max(0, 1 - v);
        R = r0 * v * 1.02; G = g0 * v * 0.97; B = b0 * v + frio * 58;
      }
      if (!borde && d[k] < 2.6) { // segunda línea del borde iluminado, más suave
        const a = Math.max(0, farol - 0.25) * 0.75, l = Math.max(0, luna - 0.35) * 0.5;
        R += 200 * a + 40 * l; G += 126 * a + 56 * l; B += 44 * a + 120 * l;
      }
      sale[k] = (Math.min(255, R) << 16) | (Math.min(255, G) << 8) | Math.min(255, B);
    }
  }
  return sale;
}

// ---------------- Barrio y calle mojada (capa fija) ----------------

const PORTADA_LETRAS = { // 3 x 5
  P: ['111', '101', '111', '100', '100'], A: ['111', '101', '111', '101', '101'], N: ['110', '101', '101', '101', '101'],
  B: ['110', '101', '110', '101', '110'], R: ['110', '101', '110', '101', '101'], 2: ['111', '001', '111', '100', '111'],
  4: ['101', '101', '111', '001', '001'], H: ['101', '101', '111', '101', '101']
};
function portadaLetrero(L, texto, x, y, color, vertical) {
  const claro = portadaMix(color, 0xffffff, 0.55);
  const w = vertical ? 7 : texto.length * 4 + 3, h = vertical ? texto.length * 7 + 2 : 9;
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) portadaPon(L, x + i, y + j, i === 0 || j === 0 || i === w - 1 || j === h - 1 ? color : 0x0b0d20);
  }
  for (let n = 0; n < texto.length; n++) {
    PORTADA_LETRAS[texto[n]].forEach((f, j) => {
      for (let i = 0; i < 3; i++) if (f[i] === '1') portadaPon(L, x + 2 + i + (vertical ? 0 : n * 4), y + 2 + j + (vertical ? n * 7 : 0), claro);
    });
  }
}

// Local iluminado con toldo a rayas
function portadaLocal(L, x0, x1, toldo, pan) {
  for (let y = 98; y < PORTADA_SUELO; y++) {
    for (let x = x0; x < x1; x++) {
      const marco = x === x0 || x === x1 - 1 || y > 121;
      let c = marco ? 0x2a1c2c : portadaMix(0xffc877, 0xd9772f, (y - 98) / 28);
      if (!marco && y % 7 === 1) c = 0x7a3f22;                          // repisas
      if (!marco && y % 7 > 3 && (x - x0) % 4 > 1) c = pan[(Math.floor(x / 4) + Math.floor(y / 7)) % pan.length];
      portadaPon(L, x, y, c);
    }
  }
  for (let y = 92; y < 100; y++) {
    for (let x = x0 - 2; x < x1 + 2; x++) {
      const raya = Math.floor((x - x0 + 40) / 4) % 2;
      if (y === 99 && raya) continue;                                    // borde ondulado
      portadaPon(L, x, y, portadaMix(toldo[raya], 0x0b0d20, y > 97 ? 0.35 : 0.05 + (y - 92) * 0.03));
    }
  }
}

// Edificios lejanos entre la niebla (van detrás de los de siempre)
function portadaLejos(L) {
  for (let x = 0; x < PORTADA_BW; x++) {
    const b = Math.floor(x / 11);
    const h = 26 + Math.floor(portadaRuido(b, 3) * 34);
    for (let y = PORTADA_SUELO - h; y < PORTADA_SUELO; y++) {
      const ventana = x % 11 > 1 && x % 3 === 0 && y % 5 === 0 && portadaRuido(x, y) > 0.72;
      portadaPon(L, x, y, ventana ? 0xb0714e : portadaMix(0x251d47, 0x563457, (y - 60) / 66));
    }
  }
}

// Volumen, ladrillos, tanques y antenas de los edificios de siempre
function portadaDetalles(L) {
  PORTADA_EDIFICIOS.forEach(([x0, w, h], n) => {
    const arriba = PORTADA_SUELO - h;
    const luz = x0 < 160 ? w - 3 : 0; // el lado que mira a la calle recibe más luz
    for (let y = arriba; y < PORTADA_SUELO; y++) {
      for (let x = x0; x < x0 + w; x++) {
        const k = portadaIndice(L, x, y);
        if (k < 0) continue;
        if (Math.abs(x - x0 - luz) < 3) portadaMezclar(L, x, y, 0x7a5a8a, 0.22);
        if ((y - arriba) % 4 === 0 && portadaRuido(x >> 1, y) > 0.7) portadaMezclar(L, x, y, 0x5a4a86, 0.35);
        portadaMezclar(L, x, y, 0xb0603f, Math.max(0, (y - 96) / 30) * 0.22); // resplandor de la calle
      }
    }
    for (let x = x0; x < x0 + w; x++) portadaPon(L, x, arriba, 0x5b4f8c);
    if (n % 2) { // antena
      const a = x0 + Math.floor(w * 0.3);
      for (let y = arriba - 9; y < arriba; y++) portadaPon(L, a, y, 0x1a1a38);
      for (let x = a - 2; x < a + 3; x++) portadaPon(L, x, arriba - 7, 0x1a1a38);
    }
  });
  portadaLocal(L, 25, 50, [0xc8433f, 0xf2dcc0], [0xe8a24a, 0xc9702c, 0xf5d08a]);
  portadaLocal(L, 271, 295, [0x2b8f86, 0xf2dcc0], [0x5ad0c0, 0xe85a6a, 0xf5d08a]);
  portadaLetrero(L, 'PAN', 38, 62, 0xff4f7d, true);
  portadaLetrero(L, '24H', 276, 64, 0x35d6e8, true);
}

// Guirnalda de luces de farol a farol (pasa por detrás de los perros)
function portadaGuirnalda(L) {
  for (let x = 24; x < 296; x++) {
    const t = ((x - 24) % 68) / 68;
    const y = Math.round(47 + 9 * 4 * t * (1 - t));
    portadaPon(L, x, y, 0x141430);
    if (x % 9 === 0) {
      const c = [0xffc46e, 0xff7a5a, 0x7fe0d0][(x / 9) % 3 | 0];
      portadaPon(L, x, y + 1, c); portadaPon(L, x, y + 2, portadaMix(c, 0xffffff, 0.5));
      [[-1, 1], [1, 1], [0, 3], [-1, 2], [1, 2]].forEach(([dx, dy]) => portadaMezclar(L, x + dx, y + dy, c, 0.35));
    }
  }
}

// Vereda y calle mojadas: reflejan lo de arriba, más en los charcos
const PORTADA_CHARCOS = [[52, 172, 40, 6], [160, 174, 34, 4.5], [262, 170, 38, 6.5], [150, 150, 20, 3]];
function portadaMojado(L) {
  const S = PORTADA_SUELO;
  const copia = { x0: L.x0, y0: L.y0, w: L.w, h: L.h, d: Uint8ClampedArray.from(L.d) };
  for (let y = S + 1; y < PORTADA_BH; y++) {
    const corre = Math.round(Math.sin(y * 1.9) * 1.4 + (portadaRuido(1, y) - 0.5) * 2);
    for (let x = 0; x < PORTADA_BW; x++) {
      let c = portadaMix(portadaVer(L, x, y), 0x1d1a3a, 0.35);
      let charco = 0;
      PORTADA_CHARCOS.forEach(([cx, cy, rx, ry]) => {
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (portadaRuido(x >> 2, y) - 0.5) * 0.25;
        if (q < 1) charco = Math.max(charco, q > 0.86 ? 0.5 : 1);
      });
      const yy = S - 1 - Math.round((y - S) * 1.75);
      let r = portadaVer(copia, Math.max(0, Math.min(PORTADA_BW - 1, x + corre)), Math.max(0, yy));
      if (r < 0) r = portadaMix(0x2a2152, 0x6a3a58, Math.max(0, yy) / S);
      const junta = y > 145 && (y - 145) % 6 === 0;
      c = portadaMix(c, r, charco ? 0.42 + 0.3 * charco : junta ? 0.1 : 0.27);
      if (charco === 0.5) c = portadaMix(c, 0x8d98d8, 0.25);
      portadaPon(L, x, y, c);
      // Brillo largo de cada farol y de los letreros
      [[19, 0xffb356, 0.62], [300, 0xffb356, 0.62], [41, 0xff4f7d, 0.3], [279, 0x35d6e8, 0.3]].forEach(([fx, col, f]) => {
        const ancho = 3 + (y - S) * 0.14;
        const lejos = Math.abs(x + corre - fx) / ancho;
        if (lejos < 1 && portadaRuido(x >> 2, y) > 0.22) portadaMezclar(L, x, y, col, f * (1 - lejos) * (0.55 + 0.45 * charco));
      });
    }
  }
}

// ---------------- En pantalla: halos, llovizna, vapor ----------------

function portadaAmbiente(escena, aPantalla, E) {
  const w = escena.scale.width;
  const h = escena.scale.height;
  const suma = Phaser.BlendModes.ADD;
  const halo = (x, y, sx, sy, color, alfa) => {
    const p = aPantalla(x, y);
    return escena.add.image(p.x, p.y, texturaHalo(escena)).setScale(sx * E / 3, sy * E / 3).setTint(color).setBlendMode(suma).setAlpha(alfa);
  };
  return {
    // Detrás de los perros
    atras() {
      this.faroles = PORTADA_FAROLES.map(([x], i) => ({
        i, luces: [[halo(x + 1, 40, 4.6, 4.6, 0xff9d45, 0.55), 0.55], [halo(x + 1, 40, 1.5, 1.5, 0xffe0a0, 0.7), 0.7], [halo(x + 1, 140, 5.6, 1.5, 0xff9d45, 0.45), 0.45]]
      }));
      halo(41, 74, 2, 2.6, 0xff4f7d, 0.4);
      halo(279, 76, 2, 2.6, 0x35d6e8, 0.32);
      halo(160, 118, 9, 2.4, 0xd0603f, 0.26);
      this.lluviaAtras = escena.add.graphics();
    },
    // Delante de los perros
    adelante(bocas) {
      this.lluvia = escena.add.graphics();
      this.vapor = bocas.map(([x, y, dir]) => ({ x, y, dir, en: 600 + 1100 * Math.random() }));
      const p = CONFIG.PORTADA.GOTAS;
      this.gotas = [];
      for (let i = 0; i < p; i++) this.gotas.push({ x: Math.random() * (w + 80), y: Math.random() * h, v: 0.55 + Math.random() * 0.4, fin: h * (0.72 + Math.random() * 0.28), atras: i % 2 === 0 });
      this.salpica = [];
    },
    actualizar(tiempo, delta) {
      this.faroles.forEach((f) => {
        const n = 0.93 + 0.07 * Math.sin(tiempo / 170 + f.i * 2) - (Math.sin(tiempo / 990 + f.i * 4) > 0.985 ? 0.3 : 0);
        f.luces.forEach(([o, a]) => o.setAlpha(a * n));
      });
      this.lluvia.clear();
      this.lluviaAtras.clear();
      this.gotas.forEach((g) => {
        g.y += g.v * delta; g.x -= g.v * delta * 0.16;
        if (g.y > g.fin) {
          if (this.salpica.length < 24) this.salpica.push({ x: g.x, y: g.fin, t: 0 });
          g.y = -20 - Math.random() * 60; g.x = Math.random() * (w + 80);
        }
        (g.atras ? this.lluviaAtras : this.lluvia).lineStyle(g.atras ? 2 : 1.5, 0xb8c4ff, g.atras ? 0.3 : 0.24).lineBetween(g.x, g.y, g.x - 3, g.y + 17);
      });
      this.salpica = this.salpica.filter((s) => (s.t += delta) < 260);
      this.salpica.forEach((s) => this.lluviaAtras.lineStyle(1.5, 0xc8d4ff, 0.5 * (1 - s.t / 260)).strokeEllipse(s.x, s.y, 4 + s.t * 0.05, 2 + s.t * 0.018));
      // Vapor al respirar
      this.vapor.forEach((v) => {
        v.en -= delta;
        if (v.en > 0) return;
        v.en = 2300 + Math.random() * 900;
        const o = halo(v.x, v.y, 0.35, 0.3, 0xcfd6ff, 0.3);
        escena.tweens.add({ targets: o, x: o.x + v.dir * 26, y: o.y - 20, scaleX: o.scaleX * 3, scaleY: o.scaleY * 3, alpha: 0, duration: 1500, ease: 'Sine.easeOut', onComplete: () => o.destroy() });
      });
    }
  };
}
