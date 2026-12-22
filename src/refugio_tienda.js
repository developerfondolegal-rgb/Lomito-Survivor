// Adornar el refugio (v0.77): la tienda a la derecha y la casa a la izquierda.
//  - Pestañas: piso, pared, techo y patio. Al elegir algo se ve qué pide, cuánto cuesta y dónde va.
//  - Lo que ya es tuyo se pone tocando un hueco resaltado. Tocar lo que está puesto sirve para moverlo o guardarlo.
//  - Los tesoros por partes muestran un cuadro con cada parte y la hazaña que la da.
// Las reglas están en src/refugio.js y los huecos en src/refugio_arte.js. "r" es siempre la escena RefugioScene.

const PESTANAS_TIENDA = [['piso', 'Piso'], ['pared', 'Pared'], ['techo', 'Techo'], ['patio', 'Patio']];
const TIENDA_POR_PAGINA = 6;
const TIENDA_ANCHO = 318;

const listaTienda = (r) => ADORNOS_REFUGIO.filter((a) => a.lugar === r.tienda.pestana);
const nombrePiezaRefugio = (id) => (id === 'living' ? 'Living' : buscarPiezaRefugio(id).nombre);

function entrarAdornar(r) {
  r.modo = 'adornar';
  r.quitarAviso();
  r.enmarcar(null);
  r.tienda = r.tienda || { pestana: 'piso', sel: null };
  r.tienda.eligiendo = false;
  if (!r.tienda.sel) r.tienda.sel = listaTienda(r)[0].id;
  r.dibujarBase();
  r.dibujarMarcas();
  r.dibujarAdornos();
  correrCasa(r);
  dibujarTienda(r);
}

function volverTienda(r) {
  if (r.tienda.eligiendo) { r.tienda.eligiendo = false; dibujarHuecos(r); return; }
  if (r.capas.partes && r.capas.partes.length) { cerrarPartes(r); return; }
  salirDeAdornar(r);
}

function salirDeAdornar(r) {
  r.modo = 'casa';
  r.tienda.eligiendo = false;
  ['tienda', 'partes', 'fijos'].forEach((c) => r.capa(c));
  vaciarContenedor(r, r.capaHuecos);
  r.tweens.add({ targets: r.mundo, x: 0, duration: 260, ease: 'Quad.easeOut' });
  r.dibujarBase();
  r.dibujarMarcas();
  r.dibujarAdornos();
}

function vaciarContenedor(r, c) {
  c.list.forEach((o) => r.tweens.killTweensOf(o));
  c.removeAll(true);
}

// La casa entera cabe a la izquierda de la tienda; para el patio, se corre
function correrCasa(r) {
  const x = r.tienda.pestana === 'patio' ? -(TIENDA_ANCHO + r.e) : -10;
  r.tweens.killTweensOf(r.mundo);
  if (r.mundo.x !== x) r.tweens.add({ targets: r.mundo, x, duration: 260, ease: 'Quad.easeOut' });
}

function cambiarPestana(r, paso) {
  const i = PESTANAS_TIENDA.findIndex(([id]) => id === r.tienda.pestana);
  elegirPestana(r, PESTANAS_TIENDA[(i + paso + 4) % 4][0]);
}
function elegirPestana(r, id) {
  if (id === r.tienda.pestana) return;
  r.tienda.pestana = id;
  correrCasa(r);
  elegirAdorno(r, listaTienda(r)[0].id);
}
function elegirAdorno(r, id) {
  r.tienda.sel = id;
  r.tienda.eligiendo = false;
  sonidoCartaV2(r, 'hover');
  dibujarTienda(r);
}
function tocarAdornoPuesto(r, id) {
  if (r.modo !== 'adornar') return;
  r.tienda.pestana = buscarAdorno(id).lugar;
  correrCasa(r);
  elegirAdorno(r, id);
}

// Flechas: elegir en la tienda, o el hueco si ya se está colocando
function moverTienda(r, dx, dy) {
  const t = r.tienda;
  if (t.eligiendo) {
    const n = huecosAbiertos(r).length;
    t.hueco = (t.hueco + (dx || dy) + n) % n;
    sonidoCartaV2(r, 'hover');
    dibujarHuecos(r);
    return;
  }
  const lista = listaTienda(r);
  const i = lista.findIndex((a) => a.id === t.sel);
  const j = Phaser.Math.Clamp(i + dx + dy * 3, 0, lista.length - 1);
  if (j !== i) elegirAdorno(r, lista[j].id);
}

// Enter: comprar, empezar a colocar, o poner en el hueco elegido
function aceptarTienda(r) {
  const t = r.tienda;
  if (!tieneAdorno(t.sel)) { comprarEnTienda(r); return; }
  const abiertos = huecosAbiertos(r);
  if (!abiertos.length) return;
  if (!t.eligiendo) {
    t.eligiendo = true;
    t.hueco = Math.max(0, abiertos.findIndex((h) => !datosRefugio().puestos[h.id]));
    dibujarHuecos(r);
    return;
  }
  colocarEnHueco(r, abiertos[t.hueco].id);
}

function comprarEnTienda(r) {
  const e = estadoAdorno(r.tienda.sel);
  if (!comprarAdorno(e.id)) {
    r.aviso(!e.cumple ? (e.partes ? 'Todavía faltan partes' : 'Primero cumple la hazaña') : 'Te faltan ' + (e.precio - huesitosGuardados()).toLocaleString('es-CL') + ' huesitos');
    return;
  }
  sonido(r, 'logro');
  r.tienda.eligiendo = false;
  r.aviso(huecosAbiertos(r).length ? '¡Listo! ' + e.nombre + ': elige dónde ponerlo' : '¡Listo! Queda guardado hasta que tengas dónde ponerlo');
  dibujarTienda(r);
}

function colocarEnHueco(r, hueco) {
  if (!ponerAdorno(hueco, r.tienda.sel)) return;
  sonido(r, 'objeto');
  r.tienda.eligiendo = false;
  r.dibujarAdornos();
  const o = r.adornoEn[hueco];
  const y = o.y;
  o.y = y - 10;
  r.tweens.add({ targets: o, y, duration: 160, ease: 'Bounce.easeOut' });
  dibujarTienda(r);
}

function guardarAdornoElegido(r) {
  const e = estadoAdorno(r.tienda.sel);
  if (!e.puestoEn) return;
  ponerAdorno(e.puestoEn, null);
  sonido(r, 'sprint');
  r.tienda.eligiendo = false;
  r.dibujarAdornos();
  dibujarTienda(r);
}

// ---------------- Huecos sobre la casa ----------------

const huecosAbiertos = (r) => HUECOS_REFUGIO.filter((h) => cabeEnHueco(h, r.tienda.sel) && huecoAbierto(h));

function dibujarHuecos(r) {
  const E = REFUGIO_ESCALA;
  const capa = r.capaHuecos;
  vaciarContenedor(r, capa);
  const id = r.tienda.sel;
  const lugar = r.tienda.pestana;
  const puestos = datosRefugio().puestos;
  const [ox, oy] = ORIGEN_ADORNO[lugar];

  // Las piezas que todavía no se pueden adornar lo dicen
  const cerradas = {};
  HUECOS_REFUGIO.filter((h) => cabeEnHueco(h, id) && !huecoAbierto(h)).forEach((h) => { cerradas[h.pieza] = 1; });
  Object.keys(cerradas).forEach((p) => {
    const [x, y, pa, pl] = PLANO_REFUGIO[p].r.map((v) => v * E);
    const g = r.add.graphics();
    g.fillStyle(NOCHE_UI.tinta, 0.5).fillRect(x, y, pa, pl);
    const t = r.add.text(x + pa / 2 + 11, y + pl / 2, 'En etapa 2', { fontFamily: FUENTE, fontSize: '14px', color: NOCHE_UI.suave }).setOrigin(0.5);
    g.fillStyle(NOCHE_UI.tinta, 0.9).fillRect(Math.round(t.x - t.width / 2 - 30), y + pl / 2 - 14, Math.ceil(t.width) + 40, 28);
    capa.add([g, t, r.add.image(Math.round(t.x - t.width / 2 - 15), y + pl / 2, 'rf_candado').setScale(1.8)]);
  });
  if (!tieneAdorno(id)) return;

  // Cómo quedaría, al pasar el mouse o elegir con las flechas
  const muestra = r.add.image(0, 0, texturaAdorno(r, id), 0).setScale(E).setOrigin(ox, oy).setAlpha(0.65).setVisible(false);
  const an = muestra.displayWidth, al = muestra.displayHeight; // el recuadro mide lo mismo que el adorno
  const verMuestra = (h) => { const p = lugarAdorno(h, an / E); muestra.setPosition(p.x * E, p.y * E).setVisible(true); };
  huecosAbiertos(r).forEach((h, i) => {
    const actual = puestos[h.id];
    const elegido = r.tienda.eligiendo && r.tienda.hueco === i;
    const color = elegido ? NOCHE_UI.ambar : actual === id ? 0xffffff : actual ? 0xffc46e : NOCHE_UI.verde;
    const p = lugarAdorno(h, an / E);
    const x = Math.round(p.x * E - an * ox), y = Math.round(p.y * E - al * oy);
    const g = r.add.graphics();
    if (!actual) g.fillStyle(NOCHE_UI.tinta, 0.35).fillRect(x, y, an, al).fillStyle(color, 0.24).fillRect(x, y, an, al);
    g.lineStyle(4, NOCHE_UI.tinta, 0.75).strokeRect(x + 1, y + 1, an - 2, al - 2);
    g.fillStyle(color, 1);
    const raya = elegido ? 1 : 10, lleno = elegido ? 1 : 6; // punteado; continuo en el elegido
    for (let k = 0; k < an; k += raya) { const l = Math.min(lleno, an - k); g.fillRect(x + k, y, l, 2).fillRect(x + k, y + al - 2, l, 2); }
    for (let k = 0; k < al; k += raya) { const l = Math.min(lleno, al - k); g.fillRect(x, y + k, 2, l).fillRect(x + an - 2, y + k, 2, l); }
    if (!actual) g.fillRect(x + an / 2 - 7, y + al / 2 - 2, 14, 4).fillRect(x + an / 2 - 2, y + al / 2 - 7, 4, 14);
    capa.add(g);
    if (!elegido && !actual) r.tweens.add({ targets: g, alpha: 0.72, duration: 650, yoyo: true, repeat: -1 });
    if (elegido) verMuestra(h);
    if (actual === id) return; // ya está ahí
    const z = r.add.zone(x - 2, y - 4, an + 4, al + 8).setOrigin(0).setInteractive({ useHandCursor: true });
    z.on('pointerover', () => verMuestra(h));
    z.on('pointerout', () => muestra.setVisible(false));
    z.on('pointerdown', () => colocarEnHueco(r, h.id));
    capa.add(z);
  });
  capa.add(muestra);
}

// ---------------- La tienda ----------------

function dibujarTienda(r) {
  const capa = r.capa('tienda');
  const t = r.tienda;
  const w = r.scale.width, h = r.scale.height, e = r.e;
  const x0 = w - TIENDA_ANCHO - e;
  const m = x0 + 14;
  const ancho = TIENDA_ANCHO - 28;
  const P = 20;
  const g = r.poner(capa, r.add.graphics(), P);
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x0, 0, TIENDA_ANCHO + e, h);
  g.fillStyle(NOCHE_UI.borde, 1).fillRect(x0, 0, 2, h);
  r.poner(capa, r.add.zone(x0, 0, TIENDA_ANCHO + e, h).setOrigin(0).setInteractive(), P - 1);

  r.poner(capa, tituloNoche(r, m, 13 + e / 2, 'Tienda', 19), P + 1);
  const total = r.texto(capa, x0 + TIENDA_ANCHO - 16, 26 + e / 2, huesitosGuardados().toLocaleString('es-CL'), 17, '#ffffff', {}, P + 1).setOrigin(1, 0.5);
  r.poner(capa, r.add.image(total.x - total.width - 18, 26 + e / 2, 'hueso', 0).setScale(1.9), P + 1);

  // Pestañas
  const y1 = 48 + e / 2;
  const pw = (ancho - 18) / 4;
  PESTANAS_TIENDA.forEach(([id, nombre], i) => {
    const x = m + i * (pw + 6), si = id === t.pestana;
    g.fillStyle(si ? NOCHE_UI.ambar : NOCHE_UI.borde, 1).fillRect(x, y1, pw, 28);
    g.fillStyle(si ? NOCHE_UI.panelClaro : NOCHE_UI.panel, 1).fillRect(x + 2, y1 + 2, pw - 4, si ? 26 : 24);
    const n = r.poner(capa, r.add.text(x + pw / 2, y1 + 13, nombre, { fontFamily: FUENTE_TITULO, fontSize: '12px', color: si ? NOCHE_UI.titulo : NOCHE_UI.suave }).setOrigin(0.5), P + 1);
    if (n.width > pw - 6) n.setScale((pw - 6) / n.width);
    r.poner(capa, r.add.zone(x, y1 - 4, pw, 36).setOrigin(0).setInteractive({ useHandCursor: true }), P + 2).on('pointerdown', () => elegirPestana(r, id));
  });
  g.fillStyle(NOCHE_UI.ambar, 1).fillRect(m, y1 + 28, ancho, 2);

  // Tarjetas
  const cuentas = cuentasRefugio();
  const lista = listaTienda(r);
  const pagina = Math.floor(Math.max(0, lista.findIndex((a) => a.id === t.sel)) / TIENDA_POR_PAGINA);
  const paginas = Math.ceil(lista.length / TIENDA_POR_PAGINA);
  const cw = (ancho - 16) / 3, ch = 82, y2 = y1 + 38;
  lista.slice(pagina * TIENDA_POR_PAGINA, (pagina + 1) * TIENDA_POR_PAGINA).forEach((a, i) => {
    const x = m + (i % 3) * (cw + 8), y = y2 + Math.floor(i / 3) * (ch + 7);
    const st = estadoAdorno(a.id, cuentas);
    const si = a.id === t.sel;
    g.fillStyle(si ? NOCHE_UI.ambar : NOCHE_UI.borde, 1).fillRect(x, y, cw, ch);
    g.fillStyle(si ? NOCHE_UI.panelClaro : NOCHE_UI.panel, 1).fillRect(x + 2, y + 2, cw - 4, ch - 4);
    g.fillStyle(0x0f1330, 1).fillRect(x + 5, y + 5, cw - 10, 52);
    const img = r.poner(capa, r.add.image(x + cw / 2, y + 31, texturaAdorno(r, a.id), 0), P + 1);
    img.setScale(img.width * 2 <= cw - 12 && img.height * 2 <= 50 ? 2 : Math.min(1, (cw - 12) / img.width, 50 / img.height));
    if (!st.tiene && !st.cumple) img.setTint(0x6672a6);
    const yt = y + ch - 13;
    const pie = (texto, color) => r.texto(capa, x + cw / 2, yt, texto, 13, color, {}, P + 1).setOrigin(0.5);
    if (st.tiene) pie(st.puestoEn ? 'Puesto' : 'Guardado', st.puestoEn ? NOCHE_UI.suave : '#8dffb0');
    else if (st.partes && !st.cumple) pie(st.partes.filter((p) => p.tiene).length + ' de ' + st.partes.length, NOCHE_UI.titulo);
    else {
      const p = pie(st.precio.toLocaleString('es-CL'), !st.cumple ? NOCHE_UI.suave : st.alcanza ? NOCHE_UI.titulo : '#ff9a8a');
      p.x -= 10;
      const im = st.cumple ? r.add.image(0, yt, 'hueso', 0).setScale(1.4) : r.add.image(0, yt, 'rf_candado').setScale(1.4);
      r.poner(capa, im.setX(p.x + p.width / 2 + 13), P + 1);
    }
    r.poner(capa, r.add.zone(x, y, cw, ch).setOrigin(0).setInteractive({ useHandCursor: true }), P + 2).on('pointerdown', () => { t.sinPartes = false; elegirAdorno(r, a.id); });
  });

  // Páginas
  const y3 = y2 + 2 * ch + 7 + 18;
  if (paginas > 1) {
    const ir = (d) => elegirAdorno(r, lista[((pagina + d + paginas) % paginas) * TIENDA_POR_PAGINA].id);
    r.boton(capa, m + 26, y3, 52, 24, '<', false, () => ir(-1), 14, P + 1);
    r.boton(capa, m + ancho - 26, y3, 52, 24, '>', false, () => ir(1), 14, P + 1);
    // El dedo necesita más espacio que el botón
    [[m, -1], [m + ancho - 80, 1]].forEach(([x, d]) => r.poner(capa, r.add.zone(x, y3 - 19, 80, 38).setOrigin(0).setInteractive({ useHandCursor: true }), P + 3).on('pointerdown', () => ir(d)));
    r.texto(capa, m + ancho / 2, y3, (pagina + 1) + ' / ' + paginas, 14, NOCHE_UI.suave, {}, P + 1).setOrigin(0.5);
  }

  // Ficha de lo elegido
  const st = estadoAdorno(t.sel, cuentas);
  let y = y3 + 21;
  g.fillStyle(0x36407a, 1).fillRect(m, y, ancho, 1);
  y += 8;
  const nombre = r.texto(capa, m, y, st.nombre, 18, NOCHE_UI.titulo, {}, P + 1);
  let cabe = ancho;
  if (!st.tiene) { // el precio, en la misma línea
    const precio = r.texto(capa, m + ancho - 26, y + 1, st.precio.toLocaleString('es-CL'), 17, st.alcanza ? '#ffffff' : '#ff9a8a', {}, P + 1).setOrigin(1, 0);
    r.poner(capa, r.add.image(m + ancho - 11, y + 12, 'hueso', 0).setScale(1.7), P + 1);
    cabe -= precio.width + 36;
  }
  if (nombre.width > cabe) nombre.setScale(cabe / nombre.width, 1);
  y += 25;
  if (st.partes) {
    const tengo = st.partes.filter((p) => p.tiene).length;
    y += r.texto(capa, m, y, st.tiene ? '«' + st.frase + '»' : 'Se arma con ' + st.partes.length + ' partes. Tienes ' + tengo, 14, NOCHE_UI.texto, { wordWrap: { width: ancho } }, P + 1).height + 4;
    if (!st.tiene) { barraNoche(g, m + 2, y + 2, ancho - 4, 8, tengo / st.partes.length, NOCHE_UI.ambar); y += 16; }
  } else if (!st.tiene) {
    if (!st.requisitos.length) y += r.texto(capa, m, y, 'Solo pide huesitos', 14, NOCHE_UI.texto, {}, P + 1).height;
    st.requisitos.forEach((q) => {
      r.poner(capa, r.add.image(m + 8, y + 11, q.listo ? 'rf_check' : 'rf_falta').setScale(1.6), P + 1);
      const tx = r.texto(capa, m + 24, y, q.texto, 14, q.listo ? '#8dffb0' : NOCHE_UI.texto, { wordWrap: { width: ancho - 24 } }, P + 1);
      y += tx.height + 4;
      const av = r.texto(capa, m + ancho, y - 4, q.avance, 12, NOCHE_UI.suave, {}, P + 1).setOrigin(1, 0);
      barraNoche(g, m + 26, y + 2, ancho - 26 - av.width - 10, 7, q.parte, q.listo ? NOCHE_UI.verde : NOCHE_UI.ambar);
      y += 20;
    });
  }
  if (st.tiene) {
    const donde = st.puestoEn && HUECOS_REFUGIO.find((q) => q.id === st.puestoEn);
    y += r.texto(capa, m, y, donde ? 'Está en: ' + nombrePiezaRefugio(donde.pieza) + '. Toca otro espacio para moverlo'
      : huecosAbiertos(r).length ? 'Toca un espacio verde de la casa para ponerlo' : 'Todavía no hay dónde ponerlo: lleva ' + (st.lugar === 'patio' ? 'el patio' : 'una pieza') + ' a la etapa 2', 14, NOCHE_UI.texto, { wordWrap: { width: ancho } }, P + 1).height;
  }

  // Botón: uno solo, según lo que se pueda hacer
  const by = h - 32 - e / 2;
  const bx = m + ancho / 2;
  if (!st.tiene) {
    if (st.listo) {
      const b = r.boton(capa, bx, by, ancho, 44, (st.partes ? 'Armar ' : 'Comprar ') + st.precio.toLocaleString('es-CL'), true, () => comprarEnTienda(r), 18, P + 1);
      b.texto.x -= 16;
      r.poner(capa, r.add.image(b.texto.x + b.texto.displayWidth / 2 + 24, by - 1, 'hueso', 0).setScale(2), P + 2);
    } else {
      r.boton(capa, bx, by, ancho, 44, !st.cumple ? (st.partes ? 'Faltan partes' : 'Falta la hazaña') : 'Te faltan ' + (st.precio - huesitosGuardados()).toLocaleString('es-CL'), false, () => {}, 15, P + 1).activar(false);
    }
  } else if (st.puestoEn) r.boton(capa, bx, by, ancho, 44, 'Guardar', false, () => guardarAdornoElegido(r), 16, P + 1);

  // El adorno en grande, si queda espacio (igual que como se ve en la casa)
  const abajo = by - 28;
  const grande = r.poner(capa, imagenAdorno(r, st.id).setOrigin(0.5).setPosition(bx, Math.round((y + abajo) / 2)), P + 1);
  if (grande.displayHeight > abajo - y) grande.setVisible(false);
  else if (!st.tiene && !st.cumple) grande.setTint(0x6672a6);

  // Abajo a la izquierda, siempre lo mismo
  const fijos = r.capa('fijos');
  r.boton(fijos, 20 + e + 62, h - 28 - e / 2, 124, 38, 'Volver', false, () => salirDeAdornar(r), 15);
  const teclas = [['← ↑ ↓ →', 'Elegir'], ['Q E', 'Pestaña']];
  if (st.puestoEn) teclas.splice(1, 1, ['Enter', 'Mover'], ['G', 'Guardar']);
  else if (st.tiene || st.listo) teclas.splice(1, 0, ['Enter', st.tiene ? 'Colocar' : st.partes ? 'Armar' : 'Comprar']);
  leyendaTeclas(r, teclas).forEach((o) => { o.x += 140; o.y -= 4; r.poner(fijos, o); });

  dibujarHuecos(r);
  dibujarPartes(r, st);
}

// Se vuelven a ver al elegir otra vez el tesoro
function cerrarPartes(r) {
  r.tienda.sinPartes = r.tienda.sel;
  r.capa('partes');
}

// Las partes de un tesoro: las que faltan, en silueta, con la hazaña que da cada una
function dibujarPartes(r, st) {
  const capa = r.capa('partes');
  if (r.tienda.sinPartes !== st.id) r.tienda.sinPartes = false;
  if (!st.partes || st.tiene || r.tienda.sinPartes) return;
  const P = 30;
  const n = st.partes.length;
  const columnas = n === 4 ? 2 : 3;
  const filas = Math.ceil(n / columnas);
  const an = r.scale.width - TIENDA_ANCHO - r.e * 2 - 44;
  const x0 = 22 + r.e;
  const sep = 10;
  const cw = (an - 32 - (columnas - 1) * sep) / columnas;
  const ch = 154;
  const al = 82 + filas * (ch + sep) + 6;
  const y0 = Math.round(Math.max(66, 272 - al / 2));
  r.poner(capa, r.add.zone(x0, y0, an, al).setOrigin(0).setInteractive(), P - 1);
  const g = r.poner(capa, r.add.graphics(), P);
  panelNoche(g, x0, y0, an, al, true, 0.97);
  r.poner(capa, tituloNoche(r, x0 + 16, y0 + 12, st.nombre, 19), P + 1);
  r.texto(capa, x0 + 16, y0 + 42, '«' + st.frase + '»', 15, NOCHE_UI.texto, {}, P + 1);
  const cerrar = r.poner(capa, r.add.image(x0 + an - 24, y0 + 24, 'rf_equis').setScale(2.4), P + 1);
  r.poner(capa, r.add.zone(cerrar.x - 22, cerrar.y - 22, 44, 44).setOrigin(0).setInteractive({ useHandCursor: true }), P + 2).on('pointerdown', () => cerrarPartes(r));
  st.partes.forEach((p, i) => {
    const x = Math.round(x0 + 16 + (i % columnas) * (cw + sep)), y = y0 + 76 + Math.floor(i / columnas) * (ch + sep);
    g.fillStyle(p.tiene ? NOCHE_UI.verde : NOCHE_UI.borde, 1).fillRect(x, y, cw, ch);
    g.fillStyle(NOCHE_UI.panel, 1).fillRect(x + 2, y + 2, cw - 4, ch - 4);
    g.fillStyle(p.tiene ? 0x4a2f14 : 0x0f1330, 1).fillRect(x + 6, y + 6, cw - 12, 58);
    const img = r.poner(capa, r.add.image(x + cw / 2, y + 35, texturaAdorno(r, st.id, i)), P + 1);
    img.setScale(Math.max(1, Math.min(3, Math.floor(54 / img.height), Math.floor((cw - 20) / img.width))));
    if (!p.tiene) img.setTintFill(0x39437a);
    r.texto(capa, x + 10, y + 68, p.nombre, 16, p.tiene ? '#8dffb0' : NOCHE_UI.titulo, {}, P + 1);
    const q = p.requisitos[0];
    r.texto(capa, x + 10, y + 89, q.texto, 14, NOCHE_UI.texto, { wordWrap: { width: cw - 20 } }, P + 1);
    if (p.tiene) {
      r.poner(capa, r.add.image(x + 18, y + ch - 15, 'rf_check').setScale(1.6), P + 1);
      r.texto(capa, x + 34, y + ch - 25, 'La tienes', 14, '#8dffb0', {}, P + 1);
    } else {
      const av = r.texto(capa, x + cw - 10, y + ch - 24, q.avance, 13, NOCHE_UI.suave, {}, P + 1).setOrigin(1, 0);
      barraNoche(g, x + 12, y + ch - 18, cw - 34 - av.width, 7, q.parte, NOCHE_UI.ambar);
    }
  });
}
