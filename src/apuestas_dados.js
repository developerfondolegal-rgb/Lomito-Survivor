// ===============================================================
//  RINCÓN DE APUESTAS: dados que ruedan de verdad (v0.76)
//  Cada dado es un cubo que se calcula en 3D y se pinta en una textura chica,
//  píxel por píxel, en cada cuadro. Primero se decide el número (en la escena);
//  aquí solo se calcula el camino para que caiga justo en ese número.
// ===============================================================

const APU_DADO = { LADO: 19, TAM: 38, MIRADA: 57 }; // lado del cubo y textura, en píxeles de dibujo; grados desde donde se mira
const APU_COLOR_DADO = {
  tuyo: { cara: [0x6d5a6c, 0xa3917f, 0xd9c6a2, 0xf5e6c4, 0xfffaea], pinta: 0x2a1208, uno: 0xc22f34 },
  casa: { cara: [0x3c0f1f, 0x6e1b29, 0xa62f35, 0xd14d45, 0xf27c62], pinta: 0xfff1d2, uno: 0xffe79a }
};

// Giros: matrices de 3 x 3 en una lista de 9
const giroApu = (x, y, z, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
};
const porApu = (a, b) => {
  const r = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]);
  return r;
};
const APU_CUARTO = Math.PI / 2;
// Cómo girar el dado para que cada número quede arriba (caras opuestas suman 7)
const APU_ARRIBA = { 1: giroApu(1, 0, 0, 0), 6: giroApu(1, 0, 0, Math.PI), 2: giroApu(0, 0, 1, APU_CUARTO), 5: giroApu(0, 0, 1, -APU_CUARTO), 3: giroApu(1, 0, 0, -APU_CUARTO), 4: giroApu(1, 0, 0, APU_CUARTO) };
// Número de cada cara: eje (0 x, 1 y, 2 z) y lado
const numeroCaraApu = (eje, positivo) => (eje === 1 ? (positivo ? 1 : 6) : eje === 0 ? (positivo ? 2 : 5) : (positivo ? 3 : 4));

// Pinta el cubo con el giro M en la hoja
function pintarDadoApu(H, M, color) {
  const a = APU_DADO.LADO / 2;
  const p = APU_DADO.MIRADA * Math.PI / 180;
  const cp = Math.cos(p);
  const sp = Math.sin(p);
  // rayo (hacia abajo y hacia el fondo) en los ejes del dado
  const dir = [-sp * M[3] - cp * M[6], -sp * M[4] - cp * M[7], -sp * M[5] - cp * M[8]];
  const n = H.w;
  H.c.fill(-1);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const u = i + 0.5 - n / 2;
      const v = n / 2 - j - 0.5;
      const o = [0, 1, 2].map((k) => u * M[k] + v * cp * M[3 + k] - v * sp * M[6 + k] - 60 * dir[k]);
      let t0 = -1e9;
      let t1 = 1e9;
      let eje = 0;
      for (let k = 0; k < 3; k++) {
        if (Math.abs(dir[k]) < 1e-6) { if (Math.abs(o[k]) > a) t1 = -1e9; continue; }
        let x = (-a - o[k]) / dir[k];
        let y = (a - o[k]) / dir[k];
        if (x > y) { const z = x; x = y; y = z; }
        if (x > t0) { t0 = x; eje = k; }
        if (y < t1) t1 = y;
      }
      if (t0 > t1) continue;
      const s = dir[eje] < 0 ? 1 : -1;
      const e1 = (eje + 1) % 3;
      const e2 = (eje + 2) % 3;
      const f = (o[e1] + dir[e1] * t0) / a;
      const g = (o[e2] + dir[e2] * t0) / a;
      // luz: la cara de arriba brilla, las otras quedan en sombra
      const luz = 0.24 + 0.7 * Math.max(0, s * M[3 + eje]) + 0.16 * s * M[6 + eje] - 0.12 * s * M[eje];
      const num = numeroCaraApu(eje, s > 0);
      let c = null;
      const r = num === 1 ? 0.34 : 0.215;
      for (const [q, w] of APU_PINTAS[num]) if ((f - q * 0.5) ** 2 + (g - w * 0.5) ** 2 < r * r) c = num === 1 ? color.uno : color.pinta;
      if (c === null) c = tonoApu(color.cara, luz + (Math.max(Math.abs(f), Math.abs(g)) > 0.9 ? (luz > 0.6 ? 0.2 : 0.12) : 0), i, j, 0.35);
      H.c[j * n + i] = c;
    }
  }
  // Contorno
  const antes = H.c.slice();
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      if (antes[j * n + i] >= 0) continue;
      if ((i > 0 && antes[j * n + i - 1] >= 0) || (i < n - 1 && antes[j * n + i + 1] >= 0) || (j > 0 && antes[(j - 1) * n + i] >= 0) || (j < n - 1 && antes[(j + 1) * n + i] >= 0)) H.c[j * n + i] = APU_COLOR.borde;
    }
  }
}

// Un dado sobre la mesa. Devuelve { imagen, sombra, tirar(...), ponerEn(...), destruir() }
function crearDadoApu(escena, indice, bando) {
  const clave = 'apu_dado_' + indice;
  const n = APU_DADO.TAM;
  const t = escena.textures.exists(clave) ? escena.textures.get(clave) : escena.textures.createCanvas(clave, n, n);
  const ctx = t.getContext();
  const H = hojaApu(n, n);
  const color = APU_COLOR_DADO[bando];
  const sombra = escena.add.image(0, 0, texturaSombraApu(escena)).setScale(APU_ESCALA).setAlpha(0.5);
  const imagen = escena.add.image(0, 0, clave).setScale(APU_ESCALA);
  const A = APU_DADO.LADO * APU_ESCALA;
  const d = { imagen, sombra, bando, x: 0, y: 0, z: 0, valor: 0, tiro: null };
  let giroPintado = '';
  const pintar = (M) => {
    const firma = M.map((v) => v.toFixed(2)).join();
    if (firma === giroPintado) return;
    giroPintado = firma;
    pintarDadoApu(H, M, color);
    ctx.clearRect(0, 0, n, n);
    ctx.putImageData(imagenApu(ctx, H), 0, 0);
    t.refresh();
  };
  const poner = (x, y, z, prof) => {
    d.x = x; d.y = y; d.z = z;
    imagen.setPosition(Math.round(x / 3) * 3, Math.round((y - z) / 3) * 3).setDepth(prof === undefined ? 20 + y / 1000 : prof);
    const lejos = Math.min(1, z / 150);
    sombra.setPosition(x + 6 + z * 0.12, y + 15).setDepth(19).setAlpha(0.5 * (1 - lejos * 0.7)).setScale(APU_ESCALA * (1 - lejos * 0.35));
  };
  d.poner = poner;
  // Rueda desde (x0, y0) a z0 de altura hasta (x1, y1) y cae mostrando "valor"
  d.tirar = (valor, desde, hasta, op) => {
    const dx = hasta.x - desde.x;
    const dz = (hasta.y - desde.y) / Math.sin(APU_DADO.MIRADA * Math.PI / 180);
    const largo = Math.hypot(dx, dz) || 1;
    const M1 = porApu(giroApu(0, 1, 0, op.torcido), APU_ARRIBA[valor]);
    d.valor = valor;
    d.tiro = { valor, desde, hasta, eje: [dz / largo, 0, -dx / largo], vueltas: op.vueltas, dura: op.dura, espera: op.espera || 0, ms: 0, M1, final: op.final, golpes: 0, listo: false, alGolpear: op.alGolpear };
    imagen.setVisible(false);
    sombra.setVisible(false);
  };
  // Avanza el tiro. Devuelve true cuando el dado ya está quieto
  d.avanzar = (delta) => {
    const T = d.tiro;
    if (!T || T.listo) return true;
    T.ms += delta;
    if (T.ms < T.espera) return false;
    imagen.setVisible(true);
    sombra.setVisible(true);
    const k = Math.min(1, (T.ms - T.espera) / T.dura);
    // Ángulo que falta para quedar plano. final: 'canto' = duda en el canto y cae; 'devuelta' = se pasa y vuelve
    const total = T.vueltas * APU_CUARTO;
    let falta;
    if (T.final === 'plano') falta = total * Math.pow(1 - k, 2.2);
    else {
      const canto = (T.final === 'canto' ? 0.27 : -0.24) * Math.PI;
      if (k < 0.74) falta = canto + (total - canto) * Math.pow(1 - k / 0.74, 2);
      else if (k < 0.86) falta = canto + Math.sin((k - 0.74) / 0.12 * Math.PI * 2) * 0.05;
      else falta = canto * (1 - Math.pow((k - 0.86) / 0.14, 2));
    }
    // El dado avanza lo que rueda
    const resto = Math.max(-0.5, falta / total);
    const x = T.hasta.x + (T.desde.x - T.hasta.x) * resto;
    const y = T.hasta.y + (T.desde.y - T.hasta.y) * resto;
    // Altura: sale del vaso, cae y da botes cada vez más bajos; parado en el canto queda más alto
    const canto = (Math.abs(Math.cos(falta)) + Math.abs(Math.sin(falta)) - 1) * A / 2;
    let z = 0;
    const tramos = [[0, 0.22, T.desde.z, 46], [0.22, 0.42, 0, 30], [0.42, 0.56, 0, 12]];
    tramos.forEach(([a, b, z0, alto], i) => {
      if (k >= a && k < b) { const s = (k - a) / (b - a); z = z0 * (1 - s) + 4 * alto * s * (1 - s); }
      if (k >= b && T.golpes === i) { T.golpes++; if (T.alGolpear) T.alGolpear(1 - i * 0.3, d); }
    });
    pintar(porApu(giroApu(T.eje[0], T.eje[1], T.eje[2], -falta), T.M1));
    poner(x, y, Math.max(z, canto * (k > 0.5 ? 1 : 0.6)));
    if (k >= 1) d.terminar();
    return T.listo;
  };
  d.terminar = () => {
    const T = d.tiro;
    if (!T || T.listo) return;
    T.listo = true;
    imagen.setVisible(true);
    sombra.setVisible(true);
    pintar(T.M1);
    poner(T.hasta.x, T.hasta.y, 0);
    if (T.alGolpear) T.alGolpear(0.8, d);
  };
  // Dado quieto en la mesa (al abrir)
  d.ponerEn = (valor, x, y, torcido) => {
    d.valor = valor;
    pintar(porApu(giroApu(0, 1, 0, torcido || 0), APU_ARRIBA[valor]));
    poner(x, y, 0);
  };
  // Girando en el aire (cuando lo bota el gato)
  d.girar = (ejeZ, angulo) => pintar(porApu(giroApu(0.5, 0, ejeZ ? -0.86 : 0.86, angulo), d.tiro ? d.tiro.M1 : APU_ARRIBA[d.valor || 1]));
  d.destruir = () => { escena.tweens.killTweensOf([imagen, sombra, d]); imagen.destroy(); sombra.destroy(); };
  return d;
}

function texturaSombraApu(escena) {
  const H = hojaApu(28, 14);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 28; x++) if (((x - 13.5) / 14) ** 2 + ((y - 6.5) / 7) ** 2 < 1) puntoApu(H, x, y, 0x03100f);
  return texturaApu(escena, 'apu_sombra', [H]);
}
