// ===============================================================
//  PESTAÑAS DE LA PAUSA HECHAS CON TARJETAS (estilo Noche mojada)
//  Mejoras, Fusiones, Sinergias, Desafíos y Colección. El marco, las pestañas,
//  Resumen y Stats están en src/pausa.js.
//  area = { x, y, ancho, abajo }: el espacio libre entre las pestañas y los botones.
//  Todo se reparte según ese espacio, así cabe igual en PC y en celular.
//  Cada nivel se ve con cuadritos encendidos (ledsPausa), como en las cartas de nivel.
// ===============================================================

const PAUSA_VERDE_TEXTO = '#8dffb0';

// tipo: 'activa' (ámbar), 'lista' (verde), 'normal' o 'apagada'
function tarjetaPausa(g, x, y, ancho, alto, tipo) {
  const c = { activa: [NOCHE_UI.ambar, 0x33241f], lista: [NOCHE_UI.verde, 0x12302f], normal: [0x39437a, 0x171c3d], apagada: [0x232a55, 0x0f1330] }[tipo];
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y - 2, ancho + 4, alto + 5);
  g.fillStyle(c[0], 1).fillRect(x, y, ancho, alto);
  g.fillStyle(c[1], 1).fillRect(x + 2, y + 2, ancho - 4, alto - 4);
}

// Cuadritos de nivel. Devuelve el ancho total
function ledsPausa(g, x, y, nivel, max, color, anchoLed) {
  const a = anchoLed || 13;
  for (let i = 0; i < max; i++) {
    g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x + i * (a + 3) - 1, y - 1, a + 2, 8);
    g.fillStyle(i < nivel ? (color || NOCHE_UI.ambar) : 0x2a3162, 1).fillRect(x + i * (a + 3), y, a, 6);
    if (i < nivel) g.fillStyle(0xffffff, 0.35).fillRect(x + i * (a + 3), y, a, 2);
  }
  return max * (a + 3) - 3;
}

// Casillero con ícono. (cx, cy) = centro
function casilleroPausa(e, capa, g, cx, cy, lado, clave, encendido, colorBorde) {
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(cx - lado / 2 - 2, cy - lado / 2 - 2, lado + 4, lado + 4);
  g.fillStyle(encendido ? (colorBorde || NOCHE_UI.borde) : 0x2a3162, 1).fillRect(cx - lado / 2, cy - lado / 2, lado, lado);
  g.fillStyle(encendido ? 0x231d45 : 0x0e1128, 1).fillRect(cx - lado / 2 + 2, cy - lado / 2 + 2, lado - 4, lado - 4);
  if (!clave || !e.textures.exists(clave)) return null;
  const im = e.add.image(cx, cy, clave, 0);
  const k = (lado - 6) / Math.max(im.width, im.height);
  im.setScale(k >= 1 ? Math.floor(k) : k).setAlpha(encendido ? 1 : 0.35);
  capa.push(im);
  return im;
}

// Texto en una sola línea: si no cabe se achica un poco, y si aún no cabe se corta con puntos
function lineaPausa(e, capa, x, y, texto, tam, color, ancho) {
  const t = textoPausa(e, x, y, texto, tam, color).setOrigin(0, 0.5);
  capa.push(t);
  if (!ancho || t.width <= ancho) return t;
  const k = Math.max(0.86, ancho / t.width);
  if (t.width * k > ancho + 1) {
    let s = texto;
    while (s.length > 4 && t.width * k > ancho) { s = s.slice(0, -1); t.setText(s.trim() + '...'); }
  }
  return t.setScale(k);
}

const alCentroPausa = (e, capa, x, y, texto, tam, color) => {
  const t = textoPausa(e, x, y, texto, tam, color).setOrigin(0.5);
  capa.push(t);
  return t;
};

// ---------------- Mejoras ----------------

function pestanaInventario(e, capa, area) {
  const g = e.add.graphics();
  capa.push(g);
  const alto = area.abajo - area.y;
  const anchoI = Math.round(area.ancho * 0.56);

  // Instintos en dos columnas (los ataques, con el nombre en ámbar)
  capa.push(tituloNoche(e, area.x, area.y, 'Instintos', 15));
  const espacios = CONFIG.ATAQUES.ESPACIOS_MAX || 0;
  if (espacios) capa.push(textoPausa(e, area.x + anchoI, area.y + 1, 'Ataques: ' + espaciosAtaqueUsados(e) + ' de ' + espacios, 14, NOCHE_UI.suave).setOrigin(1, 0));
  const filas = Math.ceil(INSTINTOS.length / 2);
  const paso = Math.min(44, (alto - 28) / filas);
  const lado = Math.min(32, paso - 6);
  const anchoCol = anchoI / 2 - 8;
  INSTINTOS.forEach((inst, i) => {
    const x = area.x + Math.floor(i / filas) * (anchoCol + 16);
    const y = area.y + 28 + (i % filas) * paso + paso / 2;
    const nivel = e.instintos[inst.id] || 0;
    casilleroPausa(e, capa, g, x + lado / 2, y, lado, claveInstintoV2(e, inst.id), nivel > 0);
    lineaPausa(e, capa, x + lado + 10, y - 8, inst.nombre, 14, !nivel ? '#8b95cc' : inst.ataque ? NOCHE_UI.titulo : NOCHE_UI.texto, anchoCol - lado - 12);
    ledsPausa(g, x + lado + 10, y + 5, nivel, CONFIG.INSTINTO_NIVEL_MAX, nivel >= CONFIG.INSTINTO_NIVEL_MAX ? NOCHE_UI.verde : NOCHE_UI.ambar, 15);
  });

  // Objetos
  const ox = area.x + anchoI + 28;
  const anchoO = area.ancho - anchoI - 28;
  capa.push(tituloNoche(e, ox, area.y, 'Objetos', 15));
  capa.push(textoPausa(e, ox + anchoO, area.y + 1, 'Casillas: ' + e.inventario.length + ' de ' + CONFIG.INVENTARIO_MAX, 14, NOCHE_UI.suave).setOrigin(1, 0));
  const pasoO = Math.min(62, (alto - 28) / OBJETOS.length);
  OBJETOS.forEach((o, i) => {
    const y = area.y + 28 + i * pasoO;
    const nivel = e.nivelObjeto(o.id);
    const h = pasoO - 8;
    tarjetaPausa(g, ox, y, anchoO, h, nivel ? 'normal' : 'apagada');
    casilleroPausa(e, capa, g, ox + 28, y + h / 2, 38, o.id, nivel > 0);
    lineaPausa(e, capa, ox + 56, y + h / 2 - 10, o.nombre, 15, nivel ? NOCHE_UI.texto : '#8b95cc', anchoO - 136);
    lineaPausa(e, capa, ox + 56, y + h / 2 + 9, o.frase, 13, nivel ? NOCHE_UI.suave : '#707abb', anchoO - 66);
    ledsPausa(g, ox + anchoO - 66, y + h / 2 - 14, nivel, CONFIG.OBJETO_NIVEL_MAX, nivel >= CONFIG.OBJETO_NIVEL_MAX ? NOCHE_UI.verde : NOCHE_UI.ambar, 16);
  });
}

// ---------------- Fusiones ----------------

function pestanaFusiones(e, capa, area) {
  const g = e.add.graphics();
  capa.push(g);
  lineaPausa(e, capa, area.x, area.y + 6, 'Lleva un instinto y su objeto al nivel máximo: al subir de nivel saldrá la carta dorada que los une.', 14, NOCHE_UI.suave, area.ancho);
  const paso = Math.min(88, (area.abajo - area.y - 24) / FUSIONES.length);
  FUSIONES.forEach((f, i) => {
    const y = area.y + 24 + i * paso;
    const h = paso - 9;
    const medio = y + h / 2;
    const nI = e.instintos[f.instinto] || 0, nO = e.nivelObjeto(f.objeto);
    const mI = CONFIG.INSTINTO_NIVEL_MAX, mO = CONFIG.OBJETO_NIVEL_MAX;
    const lograda = !!e.fusiones[f.id];
    const lista = !lograda && nI >= mI && nO >= mO;
    tarjetaPausa(g, area.x, y, area.ancho, h, lograda ? 'activa' : lista ? 'lista' : 'normal');

    const pieza = (cx, clave, n, m, tiene) => {
      casilleroPausa(e, capa, g, cx, medio - 6, 42, clave, tiene, lograda ? NOCHE_UI.ambar : null);
      const a = Math.floor(44 / m) - 3;
      ledsPausa(g, cx - (m * (a + 3) - 3) / 2, medio + 21, lograda ? m : n, m, lograda || n >= m ? NOCHE_UI.verde : NOCHE_UI.ambar, a);
    };
    pieza(area.x + 36, claveInstintoV2(e, f.instinto), nI, mI, nI > 0 || lograda);
    alCentroPausa(e, capa, area.x + 74, medio - 7, '+', 20, NOCHE_UI.texto);
    pieza(area.x + 112, f.objeto, nO, mO, nO > 0 || lograda);

    const tx = area.x + 154, derecha = 250;
    capa.push(tituloNoche(e, tx, medio - 24, f.nombre, 17));
    capa.push(textoPausa(e, tx, medio + 1, f.frase, 14, NOCHE_UI.texto, false, area.ancho - derecha - 176));

    const rx = area.x + area.ancho - derecha;
    g.fillStyle(lograda ? NOCHE_UI.ambarOscuro : lista ? 0x1f6b4a : 0x2a3162, 1).fillRect(rx, y + 12, 2, h - 24);
    if (lograda || lista) {
      capa.push(tituloNoche(e, rx + 18, medio - 20, lograda ? 'Lograda' : 'Lista', 16).setColor(lograda ? NOCHE_UI.titulo : PAUSA_VERDE_TEXTO));
      lineaPausa(e, capa, rx + 18, medio + 12, lograda ? 'Ya la estás usando' : 'Sale al subir de nivel', 14, NOCHE_UI.texto, derecha - 30);
    } else {
      const fila = (yy, nombre, n, m) => {
        lineaPausa(e, capa, rx + 18, yy, nombre, 14, n >= m ? PAUSA_VERDE_TEXTO : NOCHE_UI.suave, derecha - 90);
        capa.push(textoPausa(e, area.x + area.ancho - 16, yy, n + ' de ' + m, 14, n >= m ? PAUSA_VERDE_TEXTO : NOCHE_UI.texto).setOrigin(1, 0.5));
      };
      fila(medio - 11, nombreInstinto(f.instinto), nI, mI);
      fila(medio + 11, buscarObjeto(f.objeto).nombre, nO, mO);
    }
  });
}

// ---------------- Sinergias ----------------

function pestanaSinergias(e, capa, area) {
  const g = e.add.graphics();
  capa.push(g);
  lineaPausa(e, capa, area.x, area.y + 6, 'Mejoras que se potencian cuando las llevas juntas. Se activan solas.', 14, NOCHE_UI.suave, area.ancho);
  const minimo = CONFIG.SINERGIA_NIVEL_MINIMO || 1;
  const paso = Math.min(100, (area.abajo - area.y - 24) / SINERGIAS.length);
  SINERGIAS.forEach((s, i) => {
    const y = area.y + 24 + i * paso;
    const h = paso - 9;
    const medio = y + h / 2;
    const activa = sinergiaActiva(e, s);
    tarjetaPausa(g, area.x, y, area.ancho, h, activa ? 'activa' : 'normal');
    s.requiere.forEach((req, j) => {
      const cx = area.x + 36 + j * 76;
      const tiene = nivelRequisito(e, req) >= minimo;
      casilleroPausa(e, capa, g, cx, medio, 46, req.instinto ? claveInstintoV2(e, req.instinto) : req.objeto, tiene, tiene ? NOCHE_UI.verde : null);
      if (j > 0) alCentroPausa(e, capa, cx - 38, medio - 1, '+', 20, NOCHE_UI.texto);
    });
    const tx = area.x + 78 + (s.requiere.length - 1) * 76;
    const derecha = 236;
    const anchoT = area.x + area.ancho - derecha - tx - 14;
    capa.push(tituloNoche(e, tx, medio - 32, s.nombre, 17));
    lineaPausa(e, capa, tx, medio + 2, s.frase, 14, NOCHE_UI.texto, anchoT);
    let x = tx; // qué pide, con su marca
    s.requiere.forEach((req) => {
      const tiene = nivelRequisito(e, req) >= minimo;
      g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 1, medio + 17, 11, 11);
      g.fillStyle(tiene ? NOCHE_UI.verde : 0x39437a, 1).fillRect(x + 1, medio + 19, 7, 7);
      const t = lineaPausa(e, capa, x + 16, medio + 22, nombreRequisito(req), 13, tiene ? PAUSA_VERDE_TEXTO : NOCHE_UI.suave);
      x += t.width + 34;
    });
    const rx = area.x + area.ancho - derecha;
    g.fillStyle(activa ? NOCHE_UI.ambarOscuro : 0x2a3162, 1).fillRect(rx, y + 12, 2, h - 24);
    capa.push(tituloNoche(e, rx + 18, medio - 24, activa ? 'Activa' : 'Inactiva', 15).setColor(activa ? NOCHE_UI.titulo : '#8b95cc'));
    lineaPausa(e, capa, rx + 18, medio + 11, textoBonusSinergia(s), 15, activa ? PAUSA_VERDE_TEXTO : NOCHE_UI.suave, derecha - 30);
  });
}

// ---------------- Desafíos (src/desafios.js) y zonas (src/zonas.js) ----------------

function pestanaDesafios(e, capa, area) {
  const g = e.add.graphics();
  capa.push(g);
  const ancho = area.ancho / 2 - 14;
  const x = area.x;

  // El de ahora
  capa.push(tituloNoche(e, x, area.y, 'Desafío actual', 15));
  const d = e.desafio;
  const y0 = area.y + 28, h0 = 104;
  tarjetaPausa(g, x, y0, ancho, h0, d ? 'activa' : 'normal');
  if (d) {
    const c = CONFIG.DESAFIOS[d.id];
    const total = { busqueda: c.OBJETOS, aguanta: c.DENTRO_MS, caceria: c.ENEMIGOS }[d.id];
    casilleroPausa(e, capa, g, x + 36, y0 + 37, 50, claveIconoDesafio(d.id), true, NOCHE_UI.ambar);
    capa.push(tituloNoche(e, x + 74, y0 + 9, buscarDesafio(d.id).nombre, 16));
    capa.push(textoPausa(e, x + 74, y0 + 32, fraseDesafio(d.id), 13, NOCHE_UI.texto, false, ancho - 88));
    barraNoche(g, x + 14, y0 + h0 - 16, ancho - 28, 7, total ? d.progreso / total : 1 - segundosRestantes(e, d) * 1000 / c.TIEMPO_MS, NOCHE_UI.ambar);
    lineaPausa(e, capa, x + 74, y0 + h0 - 28, textoProgresoDesafio(e, d), 14, NOCHE_UI.titulo, ancho - 180);
    capa.push(textoPausa(e, x + ancho - 14, y0 + h0 - 28, 'Quedan ' + segundosRestantes(e, d) + ' s', 14, NOCHE_UI.texto).setOrigin(1, 0.5));
  } else {
    const espera = e.amaneciendo ? 'Ya amanece: no hay más desafíos.'
      : e.jefeVivo() ? 'Mientras el jefe está vivo no hay desafíos.'
        : 'El próximo llega en ' + e.formatearTiempo(Math.max(0, e.proximoDesafio - e.tiempoSobrevivido)) + '.';
    casilleroPausa(e, capa, g, x + 36, y0 + h0 / 2, 50, 'desafio_busqueda', false);
    lineaPausa(e, capa, x + 74, y0 + h0 / 2 - 12, 'Ninguno por ahora', 17, NOCHE_UI.texto, ancho - 88);
    lineaPausa(e, capa, x + 74, y0 + h0 / 2 + 12, espera, 14, NOCHE_UI.suave, ancho - 88);
  }

  // Los cumplidos: los más nuevos, uno por fila
  const y1 = y0 + h0 + 18;
  const hechos = e.desafiosCompletados;
  capa.push(tituloNoche(e, x, y1, 'Cumplidos: ' + hechos.length, 15));
  if (e.desafiosFallidos) capa.push(textoPausa(e, x + ancho, y1 + 1, 'Fallidos: ' + e.desafiosFallidos, 14, NOCHE_UI.suave).setOrigin(1, 0));
  const alto = 29;
  const caben = Math.max(1, Math.floor((area.abajo - y1 - 28) / alto));
  if (!hechos.length) lineaPausa(e, capa, x, y1 + 40, 'Todavía ninguno. Cada uno da un objeto o mucha experiencia.', 14, NOCHE_UI.suave, ancho);
  hechos.slice(-caben).reverse().forEach((r, i) => {
    const y = y1 + 28 + i * alto + alto / 2;
    g.fillStyle(0x2a3162, 1).fillRect(x, y - alto / 2, ancho, 1);
    const icono = e.add.image(x + 12, y, claveIconoDesafio(r.id), 0);
    capa.push(icono);
    lineaPausa(e, capa, x + 30, y, r.nombre, 14, NOCHE_UI.texto, 86);
    capa.push(textoPausa(e, x + 122, y, r.minuto, 14, NOCHE_UI.suave).setOrigin(0, 0.5));
    lineaPausa(e, capa, x + 172, y, r.recompensa, 14, PAUSA_VERDE_TEXTO, ancho - 174);
  });

  // Zonas especiales: qué hace cada una y en cuál estás
  const zx = x + ancho + 28;
  capa.push(tituloNoche(e, zx, area.y, 'Zonas especiales', 15));
  const lista = ZONAS.filter((z) => CONFIG.ZONAS[z.id]).filter((z) => z.id !== 'curacion' || zonasNuevas(e)); // la curación solo sale en La Plaza
  const paso = Math.min(72, (area.abajo - area.y - 28) / lista.length);
  lista.forEach((z, i) => {
    const y = area.y + 28 + i * paso;
    const h = paso - 8;
    const aqui = !!(e.efectoZona && e.efectoZona[z.id]);
    tarjetaPausa(g, zx, y, ancho, h, aqui ? 'activa' : 'normal');
    g.fillStyle(z.color, 1).fillRect(zx, y, 5, h);
    casilleroPausa(e, capa, g, zx + 34, y + h / 2, 40, 'zona_' + z.id, true, z.color);
    lineaPausa(e, capa, zx + 66, y + h / 2 - 10, z.nombre, 15, z.colorTexto, ancho - (aqui ? 180 : 80));
    lineaPausa(e, capa, zx + 66, y + h / 2 + 10, z.frase, 13, NOCHE_UI.texto, ancho - 78);
    if (aqui) capa.push(textoPausa(e, zx + ancho - 12, y + h / 2 - 10, 'Estás aquí', 14, NOCHE_UI.titulo).setOrigin(1, 0.5));
  });
}

// ---------------- Colección (src/coleccionables.js) ----------------

function pestanaColeccion(e, capa, area) {
  const g = e.add.graphics();
  capa.push(g);
  const lista = listaColeccionables(e.mapaId);
  const max = nivelMaximoColeccion();
  capa.push(tituloNoche(e, area.x, area.y - 2, 'Ultra raros: ' + cuantosEncontrados(e.mapaId) + ' de ' + lista.length, 15));
  capa.push(textoPausa(e, area.x + area.ancho, area.y, 'Sus bonus son para siempre y sirven con cualquier raza', 14, NOCHE_UI.suave).setOrigin(1, 0));
  const COLUMNAS = 3;
  const filas = Math.ceil(lista.length / COLUMNAS);
  const ancho = (area.ancho - (COLUMNAS - 1) * 12) / COLUMNAS;
  const paso = Math.min(92, (area.abajo - area.y - 26) / filas);
  lista.forEach((c, i) => {
    const x = area.x + (i % COLUMNAS) * (ancho + 12);
    const y = area.y + 26 + Math.floor(i / COLUMNAS) * paso;
    const h = paso - 8;
    const info = infoColeccionable(c.id);
    const tiene = info.nivel > 0;
    tarjetaPausa(g, x, y, ancho, h, !tiene ? 'apagada' : info.max ? 'activa' : 'normal');
    const im = casilleroPausa(e, capa, g, x + 32, y + h / 2, 46, claveColeccionable(c.id), tiene, info.max ? NOCHE_UI.ambar : NOCHE_UI.borde);
    if (im && !tiene) im.setTintFill(0x39437a).setAlpha(1); // solo la silueta
    const tx = x + 64, at = ancho - 72;
    if (!tiene) {
      lineaPausa(e, capa, tx, y + h / 2 - 9, '???', 15, '#8b95cc', at);
      lineaPausa(e, capa, tx, y + h / 2 + 10, 'Aún no lo encuentras', 13, '#707abb', at);
      return;
    }
    lineaPausa(e, capa, tx, y + 14, c.nombre, 15, info.max ? NOCHE_UI.titulo : NOCHE_UI.texto, at);
    const bonus = textoPausa(e, tx, y + 24, textoBonusColeccionable(c.id, info.nivel), 12, PAUSA_VERDE_TEXTO, false, at);
    capa.push(bonus);
    const libre = h - 24 - 15;
    if (bonus.height > libre) bonus.setScale(Math.max(0.8, libre / bonus.height));
    ledsPausa(g, tx, y + h - 13, info.nivel, max, info.max ? NOCHE_UI.verde : NOCHE_UI.ambar, 13);
    capa.push(textoPausa(e, x + ancho - 10, y + h - 10, info.max ? 'Al máximo' : info.progreso + ' de ' + info.necesita + ' copias', 12, NOCHE_UI.suave).setOrigin(1, 0.5));
  });
}
