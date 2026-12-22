// ===============================================================
//  AVISOS DE LA PARTIDA (estilo Noche mojada)
//  Todo lo que el juego dice mientras se juega sale de aquí:
//   - avisoGrandeNoche: cinta de lado a lado (cambio de fase, jefe, amanecer)
//   - tostadaNoche: tarjeta chica sobre el inventario (élites, sinergias, desafíos cumplidos)
//   - mostrarTextoEvento: placa de peligro (curao, jauría, mini jefes por llegar)
//   - pintarBarraVida: barra con retrato del Jefe y los mini jefes
//   - pintarPanelDesafio: mini desafío en curso
//   - insigniaBorde, flechaEvento y carrilNoche: qué hay fuera de la pantalla y por dónde viene
//  Arriba al centro va todo en una pila, siempre en el mismo orden, así nada se encima:
//  nivel, Jefe, mini jefes, desafío, placas de peligro (ver alturaPila).
//  Las tostadas van abajo para no tapar al perro.
// ===============================================================

const AVISOS = {
  PILA_Y: 52,                // dónde empieza la pila, debajo del cartel de nivel
  ALTO_JEFE: 42, ALTO_MINI: 38, ALTO_DESAFIO: 48, ALTO_PLACA: 42,
  GRANDE_MS: 2300,           // cuánto se queda la cinta grande
  TOSTADA_MS: 2100, TOSTADA_CON_DETALLE_MS: 3200,
  TOSTADAS_MAX: 4,           // cuántas pueden quedar esperando su turno
  TOSTADA_AIRE: 44           // px bajo el centro de la pantalla que quedan libres para ver al perro
};

const ICONOS_DESAFIOS = {
  busqueda: { colores: { A: 0x8fd6ff, a: 0x3d8ec9, L: 0xeaf9ff, C: 0xc58d4c, c: 0x7a4a22 }, cuadros: [[
    '....KKKKK.......',
    '..KKAAAAAKK.....',
    '.KALLAAAAAaK....',
    '.KLLAAAAAAaK....',
    'KALAAAAAAAAaK...',
    'KALAAAAAAAAaK...',
    'KAAAAAAAAAAaK...',
    'KAAAAAAAALAaK...',
    'KAAAAAAALLAaK...',
    '.KAAAAALLAaK....',
    '.KaAAAAAAaaK....',
    '..KKaaaaaKKCK...',
    '....KKKKK.KCCK..',
    '...........KCCK.',
    '............KCcK',
    '.............KK.'
  ]] },
  caceria: { colores: { W: 0xf6ead2, w: 0xb9a98c }, cuadros: [[
    '................',
    '....KKKKKKKK....',
    '..KKWWWWWWWWKK..',
    '.KWWWWWWWWWWWwK.',
    '.KWWWWWWWWWWWwK.',
    'KWWWWWWWWWWWWWwK',
    'KWWKKKWWWKKKWWwK',
    'KWKKKKWWWKKKKWwK',
    'KWWKKKWWWKKKWWwK',
    '.KWWWWWKWWWWWwK.',
    '..KKWWKKKWWwKK..',
    '...KWWWWWWWwK...',
    '...KWKWKWKWwK...',
    '...KWKWKWKWwK...',
    '....KKKKKKKK....',
    '................'
  ]] },
  sinMorder: { colores: { W: 0xf6ead2, w: 0xb9a98c, R: 0xff5b4a, r: 0xb8242c }, cuadros: [[
    '................',
    '.KKK........KKK.',
    'KWWWK......KRRrK',
    'KWWWWK....KRRrK.',
    '.KWWWwKKKKRRrK..',
    '..KKWWWWWRRrK...',
    '....KWWWRRrK....',
    '.....KWRRrKK....',
    '....KKRRrWWwK...',
    '...KKRRrWWWWwKK.',
    '..KWRRrKKKWWWWwK',
    '.KWRRrWK..KWWWwK',
    '.KRRrWwK...KWwK.',
    'KRRrKKK.....KK..',
    '.KKK............',
    '................'
  ]] }
};

function crearTexturasAvisos(escena) {
  Object.keys(ICONOS_DESAFIOS).forEach((id) => {
    if (!escena.textures.exists('desafio_' + id)) crearTexturaPixel(escena, 'desafio_' + id, ICONOS_DESAFIOS[id]);
  });
}
function claveIconoDesafio(id) {
  return ICONOS_DESAFIOS[id] ? 'desafio_' + id : 'zona_' + id; // Aguanta usa el mismo ícono de su zona
}

const colorNumero = (c) => (typeof c === 'number' ? c : Phaser.Display.Color.HexStringToColor(c || '#ffffff').color);

// ---------------- La pila de arriba ----------------

// Altura (y) donde empieza cada piso: 'jefe', 'mini', 'desafio' o 'placa'
function alturaPila(escena, piso) {
  let y = AVISOS.PILA_Y + (escena.margenHudExtra || 0);
  if (piso === 'jefe') return y;
  if (escena.jefeVivo && escena.jefeVivo()) y += AVISOS.ALTO_JEFE;
  if (piso === 'mini') return y;
  if (typeof cantidadBarrasMiniJefes === 'function') y += cantidadBarrasMiniJefes(escena) * AVISOS.ALTO_MINI;
  if (piso === 'desafio') return y;
  return y + (escena.desafio ? AVISOS.ALTO_DESAFIO : 0);
}

// ---------------- Cinta grande ----------------

// op (opcional): { retrato: clave de un personaje } o { fase: número, fases: total }
function avisoGrandeNoche(escena, titulo, subtitulo, color, op) {
  if (escena.capaAvisoGrande) escena.capaAvisoGrande.forEach((o) => { escena.tweens.killTweensOf(o); o.destroy(); });
  const o = op || {};
  const w = escena.scale.width;
  const c = colorNumero(color);
  const alto = subtitulo ? 104 : 76;
  // Debajo de las barras y del desafío, pero sin llegar al perro (centro de la pantalla): si no cabe, se achica
  const arriba = alturaPila(escena, 'placa') + 4;
  const abajo = escena.scale.height / 2 - 30;
  const k = Phaser.Math.Clamp((abajo - arriba) / alto, 0.7, 1);
  const y = Math.max(arriba + alto * k / 2, Math.min(172, abajo - alto * k / 2));
  const caja = escena.add.container(w / 2, y).setScrollFactor(0).setDepth(1600);

  // banda oscura que se desvanece hacia los lados, con dos filetes del color del aviso
  const g = escena.add.graphics();
  const t = NOCHE_UI.tinta;
  const medio = w / 2 / k;
  const banda = (y, h, col, a) => {
    g.fillGradientStyle(col, col, col, col, 0, a, 0, a).fillRect(-medio, y, medio * 0.45, h);
    g.fillStyle(col, a).fillRect(-medio * 0.55, y, medio * 1.1, h);
    g.fillGradientStyle(col, col, col, col, a, 0, a, 0).fillRect(medio * 0.55, y, medio * 0.45, h);
  };
  banda(-alto / 2, alto, t, 0.9);
  banda(-alto / 2, 3, c, 1);
  banda(alto / 2 - 3, 3, c, 1);
  banda(-alto / 2 + 6, 1, c, 0.45);
  banda(alto / 2 - 7, 1, c, 0.45);
  caja.add(g);

  const grande = escena.add.text(0, subtitulo ? -16 : 0, titulo, {
    fontFamily: FUENTE_TITULO, fontSize: '36px', color: typeof color === 'string' ? color : NOCHE_UI.titulo
  }).setOrigin(0.5).setShadow(0, 4, '#05060f', 0, false, true);
  if (grande.width > w - 230) grande.setScale((w - 230) / grande.width);
  caja.add(grande);
  if (subtitulo) caja.add(escena.add.text(0, 24, subtitulo, { fontFamily: FUENTE, fontSize: '19px', color: NOCHE_UI.texto }).setOrigin(0.5));

  if (o.fases) { // lunitas: en qué parte de la noche vamos
    for (let i = 0; i < o.fases; i++) {
      const x = (i - (o.fases - 1) / 2) * 24;
      g.fillStyle(t, 1).fillRect(x - 8, -alto / 2 - 7, 16, 16);
      g.fillStyle(i <= o.fase ? c : NOCHE_UI.borde, 1).fillRect(x - 5, -alto / 2 - 4, 10, 10);
      if (i <= o.fase) g.fillStyle(0xffffff, 0.55).fillRect(x - 5, -alto / 2 - 4, 10, 3);
      else g.fillStyle(t, 1).fillRect(x - 3, -alto / 2 - 2, 6, 6);
    }
  }
  const cara = o.retrato && texturaRetrato(escena, o.retrato);
  if (cara) { // el que llega, en grande a la izquierda del nombre
    const lado = grande.displayWidth / 2 + 62;
    const im = escena.add.image(-lado, 0, cara).setScale(4);
    panelNoche(g, -lado - 48, -48, 96, 96, false, 1);
    g.fillStyle(c, 0.3).fillRect(-lado - 46, -46, 92, 92);
    caja.add(im);
    caja.x += 50;
  }

  escena.capaAvisoGrande = [caja];
  caja.setScale(k, 0);
  grande.setAlpha(0);
  const xTitulo = grande.x;
  grande.x = xTitulo - 40;
  escena.tweens.add({ targets: caja, scaleY: k, duration: 200, ease: 'Cubic.easeOut' });
  escena.tweens.add({ targets: grande, x: xTitulo, alpha: 1, delay: 110, duration: 320, ease: 'Cubic.easeOut' });
  escena.tweens.add({ targets: caja, scaleY: 0, alpha: 0, delay: AVISOS.GRANDE_MS, duration: 220, ease: 'Cubic.easeIn', onComplete: () => caja.destroy() });
}

// ---------------- Tostadas ----------------

// detalle e icono son opcionales. icono: clave de una textura chica
function tostadaNoche(escena, texto, color, detalle, icono) {
  const lista = escena.avisosVisibles = (escena.avisosVisibles || []).filter((a) => a.active);
  const c = colorNumero(color);
  const caja = escena.add.container(escena.scale.width / 2, 0).setScrollFactor(0).setDepth(1500);
  const conIcono = icono && escena.textures.exists(icono);
  const t1 = escena.add.text(0, 0, texto, { fontFamily: FUENTE, fontSize: '18px', color: typeof color === 'string' ? color : NOCHE_UI.titulo }).setOrigin(0, 0.5);
  const t2 = detalle ? escena.add.text(0, 0, detalle, { fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.texto, wordWrap: { width: 430 } }).setOrigin(0, 0.5) : null;
  if (t1.width > 500) t1.setScale(500 / t1.width);
  const margenIzq = conIcono ? 54 : 22;
  const ancho = Math.round(Math.max(t1.displayWidth, t2 ? t2.width : 0) + margenIzq + 20);
  const alto = Math.round(t2 ? 32 + t2.height : 34);
  const g = escena.add.graphics();
  panelNoche(g, -ancho / 2, -alto / 2, ancho, alto, false, 0.94);
  g.fillStyle(c, 1).fillRect(-ancho / 2, -alto / 2, 6, alto);
  caja.add(g);
  if (conIcono) {
    const im = escena.add.image(-ancho / 2 + 30, 0, icono, 0);
    im.setScale(Math.max(1, Math.floor(34 / Math.max(im.width, im.height))));
    caja.add(im);
  }
  t1.setPosition(-ancho / 2 + margenIzq, t2 ? -alto / 2 + 16 : -1);
  caja.add(t1);
  if (t2) { t2.setPosition(-ancho / 2 + margenIzq, -alto / 2 + 27 + t2.height / 2); caja.add(t2); }
  caja.alto = alto;
  // Si no cabe sin tapar al perro (centro de la pantalla), espera a que se vaya uno. Con muchos esperando, se pierde el más viejo
  const espera = escena.tostadasEspera = escena.tostadasEspera || [];
  const usado = lista.reduce((t, a) => t + a.alto + 9, 0);
  if (lista.length && baseTostadas(escena) - usado - alto < escena.scale.height / 2 + AVISOS.TOSTADA_AIRE) {
    caja.destroy();
    espera.push([texto, color, detalle, icono]);
    if (espera.length > AVISOS.TOSTADAS_MAX) espera.shift();
    return null;
  }
  lista.push(caja);
  acomodarTostadas(escena, caja);
  caja.setAlpha(0);
  escena.tweens.add({ targets: caja, alpha: 1, duration: 160 });
  escena.tweens.add({
    targets: caja, alpha: 0, delay: detalle ? AVISOS.TOSTADA_CON_DETALLE_MS : AVISOS.TOSTADA_MS, duration: 350,
    onComplete: () => {
      caja.destroy();
      if (!escena.sys.isActive()) return;
      acomodarTostadas(escena);
      if (espera.length) tostadaNoche(escena, ...espera.shift());
    }
  });
  return caja;
}

// Dónde empieza la pila: sobre el inventario y sobre el consejo de la primera partida, si hay (src/tutorial.js)
function baseTostadas(escena) {
  const conFusiones = escena.capaInventario && escena.capaInventario.length > CONFIG.INVENTARIO_MAX * 3;
  const y = escena.scale.height - 66 - (escena.margenHudExtra || 0) - (conFusiones || (escena.fusiones && Object.keys(escena.fusiones).length) ? 20 : 0);
  return hayConsejo(escena) ? y - 74 : y;
}

// La más nueva abajo; las anteriores suben
function acomodarTostadas(escena, nueva) {
  let y = baseTostadas(escena);
  const lista = (escena.avisosVisibles || []).filter((a) => a.active);
  for (let i = lista.length - 1; i >= 0; i--) {
    const a = lista[i];
    const destino = Math.round(y - a.alto / 2);
    if (a.subir) a.subir.stop(); // si venía moviéndose, manda el lugar nuevo
    if (a === nueva) a.y = destino + 16;
    a.subir = escena.tweens.add({ targets: a, y: destino, duration: 180, ease: 'Cubic.easeOut' });
    y -= a.alto + 9;
  }
}

// ---------------- Placas de peligro (una por tipo de evento) ----------------

// "y" ya no se usa: cada placa toma su lugar en la pila de arriba
function mostrarTextoEvento(escena, clave, texto, y, color) {
  quitarTextoEvento(escena, clave);
  const c = colorNumero(color);
  const caja = escena.add.container(escena.scale.width / 2, 0).setScrollFactor(0).setDepth(1551);
  const t = escena.add.text(0, -1, texto, { fontFamily: FUENTE, fontSize: '21px', color: '#ffffff' }).setOrigin(0.5);
  if (t.width > 470) t.setScale(470 / t.width);
  const ancho = Math.round(t.displayWidth) + 92;
  const g = escena.add.graphics();
  const alto = 32;
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(-ancho / 2 - 3, -alto / 2 - 3, ancho + 6, alto + 6);
  g.fillStyle(c, 1).fillRect(-ancho / 2, -alto / 2, ancho, alto);
  g.fillStyle(0x1a0c14, 1).fillRect(-ancho / 2 + 34, -alto / 2 + 2, ancho - 68, alto - 4);
  g.fillStyle(NOCHE_UI.tinta, 1); // franjas de advertencia a cada lado
  [-1, 1].forEach((lado) => {
    for (let i = 0; i < 3; i++) {
      const x = lado < 0 ? -ancho / 2 + 2 + i * 12 : ancho / 2 - 34 + i * 12;
      g.fillPoints([{ x: x + 5, y: -alto / 2 }, { x: x + 10, y: -alto / 2 }, { x: x + 3, y: alto / 2 }, { x: x - 2, y: alto / 2 }], true);
    }
  });
  const luz = escena.add.rectangle(0, 0, ancho - 68, alto - 4, c, 0.5);
  caja.add([g, luz, t]);
  escena.tweens.add({ targets: luz, fillAlpha: 0, duration: 260, yoyo: true, repeat: -1 });
  caja.once('destroy', () => escena.tweens.killTweensOf(luz));
  caja.setScale(1.25);
  escena.tweens.add({ targets: caja, scale: 1, duration: 180, ease: 'Back.easeOut' });
  escena[clave] = caja;
  escena.placasPeligro = (escena.placasPeligro || []).filter((p) => p.active);
  escena.placasPeligro.push(caja);
  acomodarPlacas(escena);
}

function quitarTextoEvento(escena, clave) {
  const p = escena[clave];
  if (!p) return;
  escena.tweens.killTweensOf(p);
  p.destroy();
  escena[clave] = null;
}

// En cada cuadro (la llama GameScene.actualizarHUD): las barras y los desafíos aparecen y desaparecen
function acomodarPlacas(escena) {
  const lista = escena.placasPeligro;
  if (!lista || !lista.length) return;
  let y = alturaPila(escena, 'placa') + 18;
  let vivas = 0;
  for (const p of lista) if (p.active) { p.y = y; y += AVISOS.ALTO_PLACA; vivas++; }
  if (!vivas) escena.placasPeligro = [];
}

// ---------------- Barra del Jefe y de los mini jefes ----------------

// La cara de un personaje, recortada de su primer cuadro. Devuelve la clave (22 x 22) o null
function texturaRetrato(escena, clave) {
  const nueva = 'retrato_' + clave;
  if (escena.textures.exists(nueva)) return nueva;
  if (!escena.textures.exists(clave)) return null;
  const cuadro = escena.textures.getFrame(clave, 0) || escena.textures.getFrame(clave);
  if (!cuadro) return null;
  const W = cuadro.cutWidth, H = cuadro.cutHeight;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.drawImage(cuadro.source.image, cuadro.cutX, cuadro.cutY, W, H, 0, 0, W, H);
  let d;
  try { d = ctx.getImageData(0, 0, W, H).data; } catch (e) { return null; }
  const hay = (x, y) => d[(y * W + x) * 4 + 3] > 200;
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hay(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 <= x0) return null;
  const an = x1 - x0 + 1, al = y1 - y0 + 1;
  const perro = an > al * 0.8;                     // los perros miran a la derecha: la cabeza está arriba a la derecha
  const lado = Math.round(perro ? Math.min(an, al) * 0.62 : Math.min(al * 0.46, an));
  let cx = 0, n = 0;                               // personas: centro de lo que haya arriba
  for (let y = y0; y < y0 + al * 0.25; y++) for (let x = x0; x <= x1; x++) if (hay(x, y)) { cx += x; n++; }
  const px = perro ? x1 - lado + 1 : Math.round(cx / n - lado / 2);
  const t = escena.textures.createCanvas(nueva, 22, 22);
  const k = t.getContext();
  k.imageSmoothingEnabled = false;
  k.drawImage(c, px, y0 - 1, lado, lado, 0, 0, 22, 22);
  t.refresh();
  return nueva;
}

// g se limpia antes de llamar. texto: el nombre. ser: { vida, vidaMax, furia }.
// op: { ancho, alto, x (centro), y (arriba de todo el cuadro), furiaEn, texto }
function pintarBarraVida(g, texto, ser, op) {
  const parte = Math.max(0, ser.vida / ser.vidaMax);
  const escena = g.scene;
  const x = Math.round(op.x - op.ancho / 2);
  const y = op.y;
  const altoTotal = op.alto + 22;
  const L = altoTotal;                              // lado del retrato
  const furia = !!ser.furia;
  const late = furia && Math.floor(escena.time.now / 220) % 2 === 0;
  // lo que acaba de perder se ve claro un instante y luego baja
  if (ser.vidaVista === undefined || ser.vidaVista < parte) ser.vidaVista = parte;
  ser.vidaVista += (parte - ser.vidaVista) * Math.min(1, escena.game.loop.delta / 260);

  panelNoche(g, x, y, op.ancho, altoTotal, false, 0.9);
  g.fillStyle(furia ? (late ? 0xff5b4a : 0x8a1c26) : NOCHE_UI.ambar, 1).fillRect(x, y, L, altoTotal);
  g.fillStyle(furia ? 0x4a0f18 : 0x2b2350, 1).fillRect(x + 2, y + 2, L - 4, altoTotal - 4);

  const bx = x + L + 7, by = y + 17, ba = op.ancho - L - 14;
  barraNoche(g, bx, by, ba, op.alto, ser.vidaVista, 0xffe2b0, 0x35121c);
  if (parte > 0) {
    const lleno = Math.max(1, Math.round(ba * parte));
    g.fillStyle(furia ? 0xff2d3f : 0xe5483c, 1).fillRect(bx, by, lleno, op.alto);
    g.fillStyle(0xffffff, 0.35).fillRect(bx, by, lleno, Math.max(2, Math.floor(op.alto / 5)));
    g.fillStyle(0x000000, 0.25).fillRect(bx, by + op.alto - 3, lleno, 3);
  }
  g.fillStyle(NOCHE_UI.tinta, 0.55);                // marcas cada 10 %
  for (let i = 1; i < 10; i++) g.fillRect(Math.round(bx + ba * i / 10) - 1, by, 1, op.alto);
  if (!furia) {                                     // colmillo donde empieza la furia
    const fx = Math.round(bx + ba * op.furiaEn);
    g.fillStyle(NOCHE_UI.tinta, 1).fillRect(fx - 2, by - 3, 4, op.alto + 6);
    g.fillStyle(0xffffff, 1).fillRect(fx - 1, by - 2, 2, op.alto + 4);
  }

  texto.setVisible(true).setText(op.texto).setOrigin(0, 0.5).setPosition(bx - 1, y + 8).setColor(furia ? '#ff9a8a' : '#ffd9a0');
  const clave = ser.texture && texturaRetrato(escena, ser.texture.key);
  if (clave) {
    if (!texto.cara) {
      texto.cara = escena.add.image(0, 0, clave).setScrollFactor(0).setDepth(texto.depth);
      texto.once('destroy', () => { if (texto.cara) texto.cara.destroy(); });
    }
    texto.cara.setTexture(clave).setVisible(true).setPosition(x + L / 2, y + altoTotal / 2).setDisplaySize(L - 4, L - 4);
  }
}

function esconderBarraVida(g, texto) {
  if (g) g.clear();
  if (texto) { texto.setVisible(false); if (texto.cara) texto.cara.setVisible(false); }
}

// ---------------- Mini desafío en curso ----------------

function crearPanelDesafio(escena) {
  crearTexturasAvisos(escena);
  const caja = escena.add.container(escena.scale.width / 2, 0).setScrollFactor(0).setDepth(1000).setVisible(false);
  const g = escena.add.graphics();
  const icono = escena.add.image(-158, 0, 'desafio_busqueda', 0).setScale(2);
  const nombre = escena.add.text(-132, -9, '', { fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.titulo }).setOrigin(0, 0.5);
  const avance = escena.add.text(110, -9, '', { fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.texto }).setOrigin(1, 0.5);
  const tiempo = escena.add.text(149, 0, '', { fontFamily: FUENTE_TITULO, fontSize: '19px', color: NOCHE_UI.texto }).setOrigin(0.5);
  caja.add([g, icono, nombre, avance, tiempo]);
  return Object.assign(caja, { g, icono, nombre, avance, tiempo, ultimo: '' });
}

// d: { id, nombre, avance (texto), parte (0 a 1), segundos, alerta (texto o '') }
function pintarPanelDesafio(escena, caja, d) {
  caja.setVisible(true).setY(alturaPila(escena, 'desafio') + 21);
  const apuro = d.segundos <= 10;
  const late = (apuro || d.alerta) && Math.floor(escena.time.now / 300) % 2 === 0;
  const estado = [d.id, d.avance, Math.round(d.parte * 200), d.segundos, d.alerta, late].join('|');
  if (estado === caja.ultimo) return;               // solo se redibuja cuando algo cambió
  caja.ultimo = estado;
  const g = caja.g;
  g.clear();
  panelNoche(g, -181, -20, 362, 40, true, 0.92);
  g.fillStyle(0x2b2350, 1).fillRect(-179, -18, 42, 36);
  g.fillStyle(apuro && late ? 0x7a1622 : 0x1b2148, 1).fillRect(119, -18, 60, 36);
  barraNoche(g, -130, 4, 238, 8, d.parte, NOCHE_UI.ambar);
  caja.icono.setTexture(claveIconoDesafio(d.id), 0);
  caja.nombre.setText(d.nombre);
  caja.avance.setText(d.alerta || d.avance).setColor(d.alerta ? (late ? '#ffffff' : '#ff9a8a') : NOCHE_UI.texto);
  caja.tiempo.setText(String(d.segundos)).setColor(apuro ? '#ffb0a0' : NOCHE_UI.texto);
}

// ---------------- Lo que está fuera de la pantalla ----------------

// Punto del borde de la pantalla en dirección a (sx, sy), y el ángulo
function puntoBorde(escena, sx, sy, margen) {
  const cx = escena.scale.width / 2, cy = escena.scale.height / 2;
  const dx = sx - cx, dy = sy - cy;
  const t = Math.min((cx - margen) / Math.max(Math.abs(dx), 0.001), (cy - margen) / Math.max(Math.abs(dy), 0.001));
  let x = cx + dx * t, y = cy + dy * t;
  // sin meterse debajo del marcador: paneles de arriba, cartel de nivel e inventario
  const e = escena.margenHudExtra || 0;
  const w = cx * 2, h = cy * 2, L = 252 + e, R = w - 200 - e;
  if (y < 172 + e && x < L) { if (y <= margen + 1) x = L; else y = 172 + e; }
  const bajoReloj = (escena.coop ? 190 : 100) + e;
  if (y < bajoReloj && x > R) { if (y <= margen + 1) x = R - (escena.coop ? 46 : 0); else y = bajoReloj; }
  if (Math.abs(x - cx) < 235) y = Math.max(y, alturaPila(escena, 'placa') + 28);
  // abajo: sobre el inventario y sobre los avisos que estén saliendo
  const avisos = (escena.avisosVisibles || []).filter((v) => v.active);
  if (avisos.length && Math.abs(x - cx) < 235) avisos.forEach((v) => { y = Math.min(y, h - 82 - e, v.y - v.alto / 2 - 28); });
  else if (Math.abs(x - cx) < 175) y = Math.min(y, h - 82 - e);
  return { x, y, a: Math.atan2(dy, dx) };
}

// Insignia redonda con punta. r: radio. El ícono (si hay) lo pone quien la usa
function insigniaBorde(g, x, y, a, r, color) {
  const cos = Math.cos(a), sin = Math.sin(a);
  const punta = (largo, ancho) => g.fillTriangle(
    x + cos * largo, y + sin * largo,
    x + cos * r * 0.45 - sin * ancho, y + sin * r * 0.45 + cos * ancho,
    x + cos * r * 0.45 + sin * ancho, y + sin * r * 0.45 - cos * ancho);
  g.fillStyle(NOCHE_UI.tinta, 1);
  punta(r * 1.75 + 3, r * 0.95 + 2);
  g.fillCircle(x, y, r + 2);
  g.fillStyle(color, 1);
  punta(r * 1.75 - 1, r * 0.95 - 1);
  g.fillCircle(x, y, r);
  if (r < 8) return;
  g.fillStyle(NOCHE_UI.tinta, 1).fillCircle(x, y, r - 3);
}

// Chevrones que avanzan desde el borde hacia donde irá el peligro
function flechaEvento(g, escena, inicio, dir, color) {
  const w = escena.scale.width, h = escena.scale.height;
  const m = 30 + margenExtra();
  const s = pantallaDesdeMundo(escena, inicio.x, inicio.y); // con el zoom del cooperativo (src/coop.js)
  let x = Phaser.Math.Clamp(s.x, m, w - m);
  let y = Phaser.Math.Clamp(s.y, m, h - m);
  // Avanza por su propio carril hasta salir de debajo del marcador, las barras y el inventario
  const e = escena.margenHudExtra || 0;
  const piso = alturaPila(escena, 'placa') + 58; // + la placa de peligro
  const tapa = () => (y < 142 + e && x < 262 + e) || (y < (escena.coop ? 190 : 100) + e && x > w - 210 - e) ||
    (y < piso && Math.abs(x - w / 2) < 245) || (y > h - 84 - e && Math.abs(x - w / 2) < 185);
  for (let i = 0; i < 40 && tapa(); i++) { x += dir.x * 8; y += dir.y * 8; }
  const paso = (escena.time.now / 90) % 4;
  for (let i = 0; i < 3; i++) {
    const d = i * 24;
    const k = Math.max(0, 1 - Math.abs(paso - i) * 0.6); // la luz corre de uno a otro
    chevron(g, x + dir.x * d, y + dir.y * d, dir, 21, 11, NOCHE_UI.tinta, 1, 3);
    chevron(g, x + dir.x * d, y + dir.y * d, dir, 21, 11, color, 0.45 + 0.55 * k, 0);
  }
}

// Una "V" que apunta hacia dir. extra: engorda (para el contorno)
function chevron(g, x, y, dir, ancho, grueso, color, alfa, extra) {
  const px = -dir.y, py = dir.x;
  const e = extra || 0;
  const p = (largo, lado) => ({ x: x + dir.x * largo + px * lado, y: y + dir.y * largo + py * lado });
  g.fillStyle(color, alfa);
  g.fillPoints([
    p(ancho * 0.62 + grueso / 2 + e * 1.4, 0), p(grueso / 2 + e * 0.5, ancho + e), p(-grueso / 2 - e, ancho + e),
    p(ancho * 0.62 - grueso / 2 - e * 1.4, 0), p(-grueso / 2 - e, -ancho - e), p(grueso / 2 + e * 0.5, -ancho - e)
  ], true);
}

// Carril por donde pasará algo: bordes y chevrones que corren hacia donde va
function carrilNoche(g, escena, inicio, dir, largo, ancho, color, fuerte) {
  const fx = inicio.x + dir.x * largo, fy = inicio.y + dir.y * largo;
  const px = -dir.y * ancho / 2, py = dir.x * ancho / 2;
  g.lineStyle(ancho, color, fuerte ? 0.24 : 0.15).lineBetween(inicio.x, inicio.y, fx, fy);
  [1, -1].forEach((l) => {
    g.lineStyle(6, NOCHE_UI.tinta, 0.55).lineBetween(inicio.x + px * l, inicio.y + py * l, fx + px * l, fy + py * l);
    g.lineStyle(3, color, fuerte ? 1 : 0.7).lineBetween(inicio.x + px * l, inicio.y + py * l, fx + px * l, fy + py * l);
  });
  const v = escena.cameras.main.worldView;
  const paso = 110;
  const corre = (escena.time.now * 0.22) % paso;
  for (let s = corre; s < largo; s += paso) {
    const x = inicio.x + dir.x * s, y = inicio.y + dir.y * s;
    if (x < v.x - 60 || x > v.right + 60 || y < v.y - 60 || y > v.bottom + 60) continue;
    chevron(g, x, y, dir, Math.min(26, ancho * 0.3), 12, color, fuerte ? 0.75 : 0.5, 0);
  }
}

// ---------------- Amanecer ----------------

// Luz que entra desde arriba a la derecha y va llenando la pantalla. parte: 0 a 1
function pintarAmanecer(escena, parte) {
  if (!escena.solAmanecer) {
    zaTextura(escena, 'luz_amanecer', 240, (dx, dy, d, x, y) => { // zaTextura y zaTrama: src/zonas_arte.js
      const lejos = Math.hypot(x - 200, (y + 20) * 1.2) / 235;
      const a = Math.atan2(y + 20, x - 200);
      const rayo = Math.sin(a * 17) * 0.5 + Math.sin(a * 7 + 1) * 0.5;
      const v = Math.max(0, 1 - lejos) * (0.8 + 0.28 * rayo);
      const n = Math.floor(v * 7 + zaTrama(x, y)) / 7;           // por escalones, como el resto del dibujo
      if (n <= 0) return null;
      return [n > 0.7 ? 0xffdf9a : n > 0.42 ? 0xffb04a : n > 0.2 ? 0xff7f3a : 0xd8503a, Math.min(0.9, n)];
    });
    escena.solAmanecer = escena.add.image(0, 0, 'luz_amanecer').setOrigin(0).setScrollFactor(0).setDepth(802.5)
      .setDisplaySize(escena.scale.width, escena.scale.height).setBlendMode(Phaser.BlendModes.ADD);
    escena.events.once('shutdown', () => { escena.solAmanecer = null; });
  }
  escena.solAmanecer.setAlpha(Math.min(1, parte * 1.4) * 0.75);
}

// ---------------- Cooperativo ----------------

// Cartelito "P1" o "P2" con punta, sobre la cabeza del perro
function etiquetaJugador(escena, texto, color) {
  const g = escena.add.graphics();
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(-16, -23, 32, 18).fillTriangle(-8, -6, 8, -6, 0, 3);
  g.fillStyle(color, 1).fillRect(-14, -21, 28, 14).fillTriangle(-5, -7, 5, -7, 0, -1);
  const t = escena.add.text(0, -14, texto, { fontFamily: FUENTE_TITULO, fontSize: '11px', color: '#0b0d20' }).setOrigin(0.5);
  return escena.add.container(0, 0, [g, t]).setDepth(806);
}

// Ayudar al compañero (revivir o soltar de la red): hasta dónde hay que acercarse y cuánto falta
function anilloAyuda(g, escena, x, y, radio, yMedalla, parte, color, cerca) {
  const giro = escena.time.now / (cerca ? 900 : 3200);
  [[7, NOCHE_UI.tinta, 0.6], [3, color, cerca ? 1 : 0.7]].forEach(([grueso, c, alfa]) => {
    g.lineStyle(grueso, c, alfa);
    for (let i = 0; i < 16; i++) {
      const a = giro + i * Math.PI / 8;
      g.beginPath();
      g.arc(x, y, radio, a, a + 0.24);
      g.strokePath();
    }
  });
  if (cerca) g.fillStyle(color, 0.1).fillCircle(x, y, radio);
  g.fillStyle(NOCHE_UI.tinta, 1).fillCircle(x, yMedalla, 21);
  g.fillStyle(0x262c55, 1).fillCircle(x, yMedalla, 18);
  if (parte > 0) g.fillStyle(color, 1).slice(x, yMedalla, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * parte, false).fillPath();
  g.fillStyle(NOCHE_UI.tinta, 1).fillCircle(x, yMedalla, 12);
  g.fillStyle(0xffffff, 1).fillRect(x - 2, yMedalla - 7, 4, 14).fillRect(x - 7, yMedalla - 2, 14, 4);
}
