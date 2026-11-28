// ===============================================================
//  LA TERMINAL RENOVADA - FASE 1: TEXTURAS Y SUELO (v0.62)
//  (archivo nuevo, script clásico; solo define funciones)
//
//  Qué trae:
//   - crearTexturasTerminalNueva(escena): crea las texturas de TM_OBJETOS,
//     TM_BUSES, TM_PATRULLA y TM_VIDA_SPRITES (src/terminal_arte.js) con
//     crearTexturaPixel, igual que crearTexturasPlazaNueva (src/plaza_objetos.js).
//     TM_PATRULLA y TM_VIDA_SPRITES todavía no se usan (vienen en v0.63 y v0.67).
//   - tmCrearCompuestos(escena, mapa): arma en una sola imagen los dibujos que
//     se repiten (muros, techos de los negocios con sus fachadas, filas de
//     asientos, góndolas...). Así se ven pixel perfect (escala ESCALA_PIXEL
//     entera) y son pocas imágenes. La llama crearPlaza (src/mapa.js).
//   - pintarSueloTerminalNueva(h, mapa, p): reemplaza a pintarSueloTerminal.
//     Pinta TODO el suelo en el mismo lienzo único de pintarSueloMapa
//     (1800 x 1400 que se agranda x3), casilla por casilla de 16 x 16, con
//     la mugre de borde, los calcos, las sombras y las líneas del carril.
//     Usa getImageData/putImageData una sola vez (como src/plaza_suelo.js).
//
//  No toca la Plaza ni la Feria: solo lo usa la entrada 'terminal' de MAPAS.
// ===============================================================

function crearTexturasTerminalNueva(escena) {
  [typeof TM_OBJETOS !== 'undefined' ? TM_OBJETOS : {},
    typeof TM_BUSES !== 'undefined' ? TM_BUSES : {},
    typeof TM_PATRULLA !== 'undefined' ? TM_PATRULLA : {},
    typeof TM_VIDA_SPRITES !== 'undefined' ? TM_VIDA_SPRITES : {}].forEach((grupo) => {
    Object.keys(grupo).forEach((k) => {
      if (!escena.textures.exists(k)) crearTexturaPixel(escena, k, grupo[k]);
    });
  });
}

// Dibujos armados con varias piezas (mapa.compuestos, los pone generarTerminalNueva).
// Cada pieza: { clave, cuadro, x, y, angulo } en px de dibujo; angulo 0/90/180/270.
// El tamaño de la imagen es el del rectángulo: lo que se sale, se recorta.
function tmCrearCompuestos(escena, mapa) {
  (mapa.compuestos || []).forEach((k) => {
    if (escena.textures.exists(k.clave)) return;
    const t = escena.textures.createCanvas(k.clave, k.w, k.h);
    const ctx = t.getContext();
    ctx.imageSmoothingEnabled = false;
    k.piezas.forEach((p) => {
      if (!escena.textures.exists(p.clave)) return;
      const f = escena.textures.getFrame(p.clave, p.cuadro || 0);
      const img = f.source.image;
      const w = f.cutWidth, h = f.cutHeight;
      const a = ((p.angulo || 0) % 360 + 360) % 360;
      ctx.save();
      // gira alrededor de la esquina de la pieza ya girada (solo pasos de 90: los píxeles calzan)
      if (a === 0) ctx.translate(p.x, p.y);
      else if (a === 90) { ctx.translate(p.x + h, p.y); ctx.rotate(Math.PI / 2); }
      else if (a === 180) { ctx.translate(p.x + w, p.y + h); ctx.rotate(Math.PI); }
      else { ctx.translate(p.x, p.y + w); ctx.rotate(-Math.PI / 2); }
      ctx.drawImage(img, f.cutX, f.cutY, w, h, 0, 0, w, h);
      ctx.restore();
    });
    t.refresh();
  });
}

// Semilla numérica de la Terminal (como pzSemilla de src/plaza_suelo.js)
function tmSemilla() {
  const t = String(CONFIG.MAPA_SEMILLA) + '_terminal';
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return (h >>> 0) % 100000;
}

// Copia un calco ({ colores, cuadros }) en la imagen del suelo, girado 0/90/180/270.
// x, y = centro en px de mundo (como pzEstampar, que no gira)
function tmEstampar(img, W, H, sprite, x, y, cuadro, angulo) {
  const E = ESCALA_PIXEL;
  const filas = sprite.cuadros[cuadro || 0];
  const h = filas.length, w = filas[0].length;
  const a = (((angulo || 0) % 360) + 360) % 360;
  const vertical = a === 90 || a === 270;
  const ow = vertical ? h : w, oh = vertical ? w : h;
  const x0 = Math.round(x / E - ow / 2), y0 = Math.round(y / E - oh / 2);
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const letra = filas[j][i];
      if (letra === '.' || letra === ' ') continue;
      let c = sprite.colores[letra];
      if (c === undefined) c = COLORES_COMUNES[letra];
      if (c === undefined) continue;
      let X, Y;
      if (a === 0) { X = i; Y = j; }
      else if (a === 90) { X = h - 1 - j; Y = i; }
      else if (a === 180) { X = w - 1 - i; Y = h - 1 - j; }
      else { X = j; Y = w - 1 - i; }
      X += x0; Y += y0;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const k = (Y * W + X) * 4;
      img[k] = (c >> 16) & 255; img[k + 1] = (c >> 8) & 255; img[k + 2] = c & 255;
    }
  }
}

// Tipos de suelo (capas, en este orden)
const TM_SUELO = { ASFALTO: 0, DESCARGAS: 1, BASURA: 2, ANDEN: 3, SOMBRA: 4, HALL: 5, COMEDOR: 6, TIENDA: 7, ESCALERAS: 8 };

function pintarSueloTerminalNueva(h, mapa, p) {
  const E = ESCALA_PIXEL;
  const ctx = h.ctx;
  const W = ctx.canvas.width, H = ctx.canvas.height;     // 1800 x 1400 en la Terminal
  const Z = TM_PLANO.ZONAS, T = TM_SUELO;
  const cfg = CONFIG.MAPAS.terminal;
  const sem = tmSemilla();
  const terr = new Uint8Array(W * H).fill(T.HALL);

  // 1) zonas, por capas (cada una tapa a la anterior)
  const rect = (r, tipo) => {
    const x0 = Math.max(0, Math.round(r.x / E)), x1 = Math.min(W, Math.round((r.x + r.w) / E));
    const y0 = Math.max(0, Math.round(r.y / E)), y1 = Math.min(H, Math.round((r.y + r.h) / E));
    for (let Y = y0; Y < y1; Y++) terr.fill(tipo, Y * W + x0, Y * W + x1);
  };
  rect(Z.vehiculos, T.ASFALTO);
  rect(Z.descargas, T.DESCARGAS);
  rect(Z.basuraPiso, T.BASURA);
  rect({ x: 0, y: Z.anden.y, w: CONFIG.MAPA_ANCHO, h: Z.anden.h }, T.ANDEN);   // el andén y la vereda a sus lados
  rect(Z.sombra, T.SOMBRA);
  rect(Z.hall, T.HALL);
  rect(Z.comedorPiso, T.COMEDOR);
  rect(Z.tiendaPiso, T.TIENDA);
  const ep = Z.escalerasPiso, ecx = ep.cx / E, ecy = ep.cy / E, er = ep.r / E;
  for (let Y = Math.max(0, Math.floor(ecy - er)); Y < Math.min(H, ecy); Y++) {
    for (let X = Math.max(0, Math.floor(ecx - er)); X <= Math.min(W - 1, Math.ceil(ecx + er)); X++) {
      if ((X + 0.5 - ecx) ** 2 + (Y + 0.5 - ecy) ** 2 <= er * er) terr[Y * W + X] = T.ESCALERAS;
    }
  }

  // 2) cada casilla de 16 x 16 con su tile (variante elegida con un hash de la posición, como pzHash)
  const tiles = {};
  Object.keys(TM_TILES).forEach((k) => { tiles[k] = pzPrepararTile(TM_TILES[k]); });
  const porTipo = [tiles.asfalto, tiles.descargas, tiles.basura, tiles.anden, tiles.sombra, tiles.hall, tiles.comedor, tiles.tienda, tiles.anden];
  const datos = ctx.createImageData(W, H);
  const img = datos.data;
  const CW = (W >> 4) + 1;
  const variante = new Uint8Array(CW * ((H >> 4) + 1) * 9);
  for (let cy = 0; cy <= H >> 4; cy++) {
    for (let cx = 0; cx < CW; cx++) {
      for (let t = 0; t < 9; t++) {
        const n = porTipo[t].length, q = pzHash(cx, cy, sem + 31 + t);
        // la primera variante es la "limpia": sale la mitad de las veces; las otras se reparten
        variante[(cy * CW + cx) * 9 + t] = q < 0.5 ? 0 : Math.min(n - 1, 1 + Math.floor((q - 0.5) * 2 * (n - 1)));
      }
    }
  }
  for (let Y = 0; Y < H; Y++) {
    for (let X = 0; X < W; X++) {
      const t = terr[Y * W + X];
      const rgb = porTipo[t][variante[((Y >> 4) * CW + (X >> 4)) * 9 + t]];
      const k = ((Y & 15) * 16 + (X & 15)) * 4, o = (Y * W + X) * 4;
      img[o] = rgb[k]; img[o + 1] = rgb[k + 1]; img[o + 2] = rgb[k + 2]; img[o + 3] = 255;
    }
  }
  const punto = (X, Y, c) => {
    if (X < 0 || Y < 0 || X >= W || Y >= H) return;
    const o = (Y * W + X) * 4; img[o] = (c >> 16) & 255; img[o + 1] = (c >> 8) & 255; img[o + 2] = c & 255;
  };
  const oscurecer = (X, Y, f) => {
    if (X < 0 || Y < 0 || X >= W || Y >= H) return;
    const o = (Y * W + X) * 4; img[o] *= f; img[o + 1] *= f; img[o + 2] *= f;
  };
  const hexA = (s) => parseInt(String(s).replace('#', ''), 16);

  // orillas: solera gris donde termina el andén y alrededor del medio círculo de las escaleras
  const solera = hexA(p.solera || '#9a9a9a');
  const yAnden = Math.round(Z.anden.y / E);
  for (let X = 0; X < W; X++) punto(X, yAnden, solera);
  for (let Y = Math.max(1, Math.floor(ecy - er)); Y < Math.min(H, ecy); Y++) {
    for (let X = Math.max(1, Math.floor(ecx - er)); X < Math.min(W - 1, Math.ceil(ecx + er)); X++) {
      const i = Y * W + X;
      if (terr[i] === T.ESCALERAS && (terr[i - 1] !== T.ESCALERAS || terr[i + 1] !== T.ESCALERAS || terr[i - W] !== T.ESCALERAS)) punto(X, Y, solera);
    }
  }
  // franja amarilla de seguridad en el borde del andén (en tramos, como hoy)
  const amarillo = hexA(p.lineaSeguridad || '#e0b000');
  const xa0 = Math.round(Z.anden.x / E) + 1, xa1 = Math.round((Z.anden.x + Z.anden.w) / E) - 1;
  for (let X = xa0; X < xa1; X += 4) { punto(X, yAnden + 2, amarillo); punto(X + 1, yAnden + 2, amarillo); }

  // 3) mugre de borde: a 1-3 px de dibujo de cada muro, negocio y sólido grande, el suelo se
  //    oscurece en escalones (sin degradado suave). Se guarda el más oscuro y se aplica una vez.
  const MB = cfg.MUGRE.BORDE, MP = cfg.MUGRE.BORDE_PROB;   // [pegado, a 2 px, a 3 px]
  const nivel = new Uint8Array(W * H);  // 0 = sin mugre, 1..3 = distancia al sólido
  mapa.solidos.forEach((s) => {
    if (s.forma !== 'rect' || s.sinCampo) return;
    if (s.tipo !== 'muro' && s.tipo !== 'negocio' && s.w * s.h < cfg.MUGRE.SOLIDO_GRANDE) return;
    const x0 = Math.round((s.x - s.w / 2) / E), x1 = Math.round((s.x + s.w / 2) / E) - 1;
    const y0 = Math.round((s.y - s.h / 2) / E), y1 = Math.round((s.y + s.h / 2) / E) - 1;
    for (let Y = y0 - 3; Y <= y1 + 3; Y++) {
      if (Y < 0 || Y >= H) continue;
      for (let X = x0 - 3; X <= x1 + 3; X++) {
        if (X < 0 || X >= W) continue;
        const d = Math.max(x0 - X, X - x1, y0 - Y, Y - y1);    // distancia al rectángulo (en px, 0 = adentro)
        if (d < 1) continue;
        // orilla irregular: el 2.º y el 3.er escalón no siempre están (mugre, no una línea pareja)
        const q = pzHash(X, Y, sem + 41);
        if (q > MP[d - 1]) continue;
        const i = Y * W + X;
        if (!nivel[i] || d < nivel[i]) nivel[i] = d;
      }
    }
  });
  for (let i = 0; i < W * H; i++) {
    if (!nivel[i]) continue;
    const f = MB[nivel[i] - 1], o = i * 4;
    img[o] *= f; img[o + 1] *= f; img[o + 2] *= f;
  }

  // 4) calcos (orín, líquido de basura, aceite, colillas, neumáticos, números, flechas, rejillas)
  if (typeof TM_CALCOS !== 'undefined') {
    (mapa.calcos || []).forEach((c) => { if (TM_CALCOS[c.clave]) tmEstampar(img, W, H, TM_CALCOS[c.clave], c.x, c.y, c.cuadro, c.angulo); });
  }
  // 5) sombras horneadas (las mismas que la plaza: pzSombra)
  (mapa.sombras || []).forEach((s) => pzSombra(img, W, H, s.x, s.y, s));

  // 6) líneas blancas del carril de maniobra y del carril de salida (segmentadas)
  const blanco = hexA(p.lineaEstacionamiento || '#c8c8c8');
  [TM_PLANO.CARRIL_Y, TM_PLANO.SALIDA_Y].forEach((y) => {
    const Y = Math.round(y / E);
    for (let X = 4; X < W - 4; X += 14) {
      for (let d = 0; d < 7; d++) {
        // la pintura está gastada: le faltan píxeles sueltos
        if (pzHash(X + d, Y, sem + 51) < 0.12) { oscurecer(X + d, Y, 0.85); continue; }
        punto(X + d, Y, blanco);
      }
    }
  });
  ctx.putImageData(datos, 0, 0);
}
