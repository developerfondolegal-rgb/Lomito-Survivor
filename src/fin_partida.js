// Fin de la partida (v0.73, estilo Noche mojada): puntaje, qué lograste y qué te llevas.
// La abre GameScene.terminarJuego(). R = otra noche, M = apuestas (o menú), como siempre.

const GUARDADO_MEJOR = 'lomitoSurvivor_mejores'; // { mapa: mejor puntaje } en este navegador

function mejoresNoches() {
  try { return JSON.parse(window.localStorage.getItem(GUARDADO_MEJOR)) || {}; } catch (err) { return {}; }
}

// Devuelve el puntaje anterior y guarda el nuevo si es mejor
function mejorNoche(mapaId, puntaje) {
  const todo = mejoresNoches();
  const antes = Number(todo[mapaId]) || 0;
  if (puntaje > antes) {
    todo[mapaId] = puntaje;
    try { window.localStorage.setItem(GUARDADO_MEJOR, JSON.stringify(todo)); } catch (err) { /* sin guardado */ }
  }
  return antes;
}

function pantallaFin(g, victoria) {
  const w = g.scale.width;
  const h = g.scale.height;
  const e = margenExtra();
  const cx = w / 2;
  const fijo = (o, prof) => o.setScrollFactor(0).setDepth(prof || 2001);
  const texto = (x, y, t, tam, color, extra) => fijo(g.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -3, ...extra }));
  const numero = (n) => Number(n).toLocaleString('es-CL');
  const lugar = buscarMapa(g.mapaId).nombre;

  // Fondo: el lugar donde jugaste, casi a oscuras
  fijo(g.add.rectangle(cx, h / 2, w, h, NOCHE_UI.tinta, 1), 2000);
  const foto = claveImagenMenu(g, g.mapaId);
  if (foto) fijo(g.add.image(cx, h / 2, foto), 2000).setDisplaySize(w, h).setTint(victoria ? 0x6a5448 : 0x353a5c);
  fijo(g.add.rectangle(cx + 150, 250 + e / 2, w - 330, 320, NOCHE_UI.tinta, 0.5), 2000);
  fijo(tituloNoche(g, cx, 40 + e / 2, victoria ? '¡Amaneció!' : 'Fin de la noche', 42).setOrigin(0.5));
  texto(cx, 78 + e / 2, victoria ? 'Sobreviviste la noche en ' + lugar : 'Aguantaste ' + g.formatearTiempo(g.tiempoSobrevivido) + ' en ' + lugar,
    16, NOCHE_UI.texto).setOrigin(0.5);

  // Izquierda: tu perro (o los dos)
  const ids = [g.razaId].concat(g.coop && g.jugador2 ? [g.jugador2.razaId] : []);
  ids.forEach((id, i) => {
    const p = perroGrande(g, 160 + e + (ids.length > 1 ? (i ? 68 : -62) : 0), 372, id, ids.length > 1 ? 3.4 : 5.2);
    p.fijar(2001 + i);
    if (!victoria) p.sprite.setTint(0x9aa4d8);
  });
  const nombres = [g.textosRaza.nombre].concat(ids.length > 1 ? [g.jugador2.textosRaza.nombre] : []).join(' y ');
  texto(160 + e, 392, nombres, 16, NOCHE_UI.titulo).setOrigin(0.5);

  // Centro: puntaje y logros
  const x0 = 330;
  const x1 = 622;
  const datos = datosPartida(g, victoria);
  texto(x0, 104, 'Puntaje', 15, NOCHE_UI.suave);
  const cifra = texto(x0, 116, numero(datos.puntaje), 46, '#ffffff');
  if (!g.partidaDePrueba && !g.coop && !g.diario) {
    const antes = mejorNoche(g.mapaId, datos.puntaje);
    const mejor = datos.puntaje > antes;
    texto(x1, 146, mejor ? (antes ? 'Tu mejor noche: +' + numero(datos.puntaje - antes) : '¡Tu primera marca!') : 'Tu mejor: ' + numero(antes),
      14, mejor ? '#8dffb0' : NOCHE_UI.suave).setOrigin(1, 0);
  }
  estadoRanking(g, datos, cifra, texto(x0, 172, '', 14, NOCHE_UI.texto, { wordWrap: { width: x1 - x0 } }), 160 + e, fijo);

  const filas = [
    ['Tiempo', g.formatearTiempo(g.tiempoSobrevivido)],
    ['Nivel', g.nivel],
    ['Derrotados', g.derrotados]
  ];
  if (g.jefeAparecido) filas.push([NOMBRE_JEFE, g.jefeDerrotado ? 'Derrotado' : 'Sigue vivo', g.jefeDerrotado ? NOCHE_UI.titulo : '#ff9a8a']);
  filas.push(['Desafíos', g.desafiosCompletados.length + (g.desafiosFallidos ? ' (fallidos: ' + g.desafiosFallidos + ')' : '')]);
  if (g.ultrasPartida.length) filas.push(['Ultra raros', g.ultrasPartida.length, '#f8bbd0']);
  if (g.diario) { // v0.75: desafío del día (src/diario.js)
    revisarDiario(g);
    filas.push(['Desafío del día', g.diarioListo ? 'Cumplido' : textoProgresoDiario(g), g.diarioListo ? '#8dffb0' : undefined]);
  }
  const alto = filas.length > 6 ? 25 : 28;
  const lineas = fijo(g.add.graphics());
  filas.forEach(([n, v, color], i) => {
    const y = 214 + i * alto;
    lineas.fillStyle(0x36407a, 1).fillRect(x0, y, x1 - x0, 1);
    texto(x0, y + 5, n, 15, NOCHE_UI.suave);
    texto(x1, y + 5, String(v), 15, color || NOCHE_UI.texto).setOrigin(1, 0);
  });

  // Derecha arriba: lo que ganaste. Los huesitos se suman al total ahora mismo (src/huesitos.js)
  const px = w - 292 - Math.max(14, e);
  const pw = 278;
  const huesitos = cobrarHuesitos(g, victoria);
  const nuevos = victoria && !g.partidaDePrueba ? registrarNocheSobrevivida(g.mapaId) : []; // desbloqueo de lugares (src/mapas.js)
  const logros = cerrarLogros(g, victoria); // v0.75: suma la partida y paga los logros nuevos (src/logros.js)
  const panel = fijo(g.add.graphics());
  fijo(tituloNoche(g, px + 14, 114, 'Ganaste', 16), 2002);
  fijo(g.add.image(px + 30, 152, 'hueso', 0).setScale(2.4), 2002);
  texto(px + 52, 139, '+' + huesitos.total, 22, '#ffffff').setDepth(2002);
  texto(px + pw - 14, 146, 'Tienes ' + huesitosGuardados(), 14, NOCHE_UI.suave).setOrigin(1, 0).setDepth(2002);
  const det = texto(px + 14, 170, textoDesgloseHuesitos(huesitos), 11, NOCHE_UI.suave, { wordWrap: { width: pw - 28 } }).setDepth(2002);
  let abajo = det.y + det.height + 8;
  // v0.75: premios aparte (ya sumados al total)
  const premios = [];
  if (g.premioDiario) premios.push('Desafío del día +' + g.premioDiario);
  if (logros.length) premios.push(textoLogrosNuevos(logros));
  if (!g.partidaDePrueba) { // v0.77: partes de tesoros del refugio (src/refugio.js). Se nombran dos como mucho
    const partes = partesNuevasRefugio();
    partes.slice(0, partes.length > 2 ? 1 : 2).forEach((p) => premios.push(p.nombre + ' (' + p.tiene + ' de ' + p.de + '): ' + p.adorno));
    if (partes.length > 2) premios.push('Y ' + (partes.length - 1) + ' partes más para el refugio');
  }
  if (premios.length) {
    const t = texto(px + 14, abajo - 2, premios.join('\n'), 14, '#8dffb0', { wordWrap: { width: pw - 28 } }).setDepth(2002);
    abajo += t.height + 6;
  }
  if (nuevos.length) {
    const t = texto(px + 24, abajo + 7, 'Nuevo lugar: ' + nuevos.map((id) => buscarMapa(id).nombre).join(' y '), 16, NOCHE_UI.oscuro, { wordWrap: { width: pw - 48 } }).setDepth(2003);
    fijo(g.add.graphics(), 2002).fillStyle(NOCHE_UI.ambar, 1).fillRect(px + 14, abajo, pw - 28, t.height + 14);
    abajo += t.height + 24;
  }
  panelNoche(panel, px, 102, pw, abajo - 102, true, 0.95);

  // Derecha abajo: objetos y fusiones que llevabas
  const y2 = abajo + 12;
  fijo(tituloNoche(g, px + 14, y2 + 10, g.coop ? 'Llevaban' : 'Llevabas', 16), 2002);
  const casillas = fijo(g.add.graphics(), 2002);
  const objetos = g.inventario.slice(0, 6);
  objetos.forEach((id, i) => {
    const x = px + 34 + i * 42;
    panelNoche(casillas, x - 19, y2 + 36, 38, 38, false);
    fijo(g.add.image(x, y2 + 53, id, 0).setScale(1.7), 2002);
    const n = g.objetos[id];
    texto(x + 18, y2 + 75, n >= CONFIG.OBJETO_NIVEL_MAX ? 'MAX' : n, 11, NOCHE_UI.texto, { stroke: '#0b0d20', strokeThickness: 3 }).setOrigin(1, 1).setDepth(2003);
  });
  if (!objetos.length) texto(px + 14, y2 + 38, 'Ningún objeto', 14, NOCHE_UI.suave).setDepth(2002);
  const mias = FUSIONES.filter((f) => g.fusiones[f.id]).map((f) => f.nombre).concat(nombresEvoluciones(g).map((n) => '★ ' + n));
  let fus = mias.join(', ');
  if (g.coop) { // v0.28: las de cada perro
    const deJ2 = nombresFusionesJ2(g);
    fus = [mias.length ? 'P1: ' + mias.join(', ') : '', deJ2.length ? 'P2: ' + deJ2.join(', ') : ''].filter(Boolean).join('. ');
  }
  const yF = y2 + (objetos.length ? 84 : 62);
  const tf = texto(px + 14, yF, fus ? 'Fusiones: ' + fus : 'Sin fusiones', 13, fus ? NOCHE_UI.titulo : NOCHE_UI.suave, { wordWrap: { width: pw - 28 } }).setDepth(2002);
  const tope = 392;
  if (tf.y + tf.height > tope - 4) tf.setScale(Math.max(0.6, (tope - 4 - tf.y) / tf.height));
  panelNoche(panel, px, y2, pw, Math.min(tope, yF + tf.height + 10) - y2, false, 0.95);

  // Abajo: a quiénes derrotaste (dibujo y cantidad; solo los que cayeron)
  const cayeron = g.listaEnemigos().filter((x) => g.derrotadosPorTipo[x.id]).sort((a, b) => g.derrotadosPorTipo[b.id] - g.derrotadosPorTipo[a.id]).slice(0, 14);
  const paso = Math.min(72, (w - x0 - 30 - e) / Math.max(1, Math.min(cayeron.length, 14)) * (cayeron.length > 8 ? 2 : 1));
  const porFila = cayeron.length > 8 ? Math.ceil(cayeron.length / 2) : 8;
  cayeron.forEach((x, i) => {
    const xx = x0 + (i % porFila) * paso;
    const yy = 408 + Math.floor(i / porFila) * 30;
    const clave = CONFIG.ENEMIGOS[x.id].SPRITE;
    if (clave && g.textures.exists(clave)) {
      const s = fijo(g.add.image(xx + 14, yy + 13, clave, 0).setOrigin(0.5, 1));
      s.setScale(28 / s.height);
    }
    texto(xx + 31, yy - 9, String(g.derrotadosPorTipo[x.id]), 14, NOCHE_UI.texto);
  });

  // Botones (también funcionan R y M)
  const apuestas = CONFIG.APUESTAS.EN_FIN_DE_PARTIDA;
  const botones = [
    ['Otra noche', 230, true, () => g.scene.restart(g.datosReinicio())],
    ['Mejorar perro', 184, false, () => g.scene.start('ArbolScene', { raza: g.razaId })]
  ];
  if (apuestas) botones.push(['Apuestas', 150, false, () => g.scene.start('ApuestasScene', { modo: 'fin' })]);
  botones.push(['Menú', 120, false, () => g.scene.start('MenuScene')]);
  let bx = cx - (botones.reduce((s, b) => s + b[1], 0) + (botones.length - 1) * 16) / 2;
  botones.forEach(([t, ancho, principal, f]) => {
    botonNoche(g, bx + ancho / 2, 478 - e / 2, ancho, 42, t, principal, f, principal ? 19 : 14).objetos.forEach((o) => fijo(o, 2002));
    bx += ancho + 16;
  });
  if (typeof vigilarNube === 'function') setTimeout(vigilarNube, 400); // v0.75: sube lo ganado (src/nube.js)
  leyendaTeclas(g, [['R', 'Otra noche'], ['M', apuestas ? 'Apuestas' : 'Menú']]).forEach((o) => fijo(o, 2002));
}

// Envío al ranking online (src/online.js): se envía solo; el texto dice cómo le fue.
function estadoRanking(g, datos, cifra, texto, xBoton, fijo) {
  // El desafío del día tiene tabla solo si está 005_ranking_mapas.sql: si no se sabe, primero se pregunta
  if (g.diario && !g.partidaDePrueba && onlineDisponible() && ONLINE.porLugar === null && !g.diarioPreguntado) {
    g.diarioPreguntado = true;
    revisarRankingPorLugar().then(() => { if (texto.active) estadoRanking(g, datos, cifra, texto, xBoton, fijo); });
    return;
  }
  const poner = (estado, color) => {
    if (!texto.active) return; // ya se fue de esta pantalla
    cifra.setText(Number(datos.puntaje).toLocaleString('es-CL'));
    texto.setText(estado).setColor(color);
  };
  if (g.partidaDePrueba) poner('Partida de prueba: no va al ranking', '#ffb74d');
  else if (g.diario && ONLINE.porLugar === false) poner('Desafío del día: no va al ranking', NOCHE_UI.suave); // falta 005
  else if (g.diario && !desafioReal(g.diario)) {
    // Se jugó en la plaza porque el lugar de hoy sigue cerrado (src/diario.js)
    poner('La tabla de hoy es de ' + buscarMapa(g.diario.mapaDelDia).lugar + ', y todavía no la abres. El premio vale igual', NOCHE_UI.suave);
  }
  else if (g.coop) poner('Partida de dos: todavía no va al ranking', NOCHE_UI.suave); // así no se mezcla con el de 1 jugador
  else if (!onlineDisponible()) poner(TEXTO_SOLO_ONLINE, NOCHE_UI.suave);
  else if (!ONLINE.usuario) {
    // v0.26: aviso y botón para entrar con Google
    poner('Este puntaje no se guardó. Entra con tu cuenta para aparecer en el ranking', NOCHE_UI.titulo);
    botonNoche(g, xBoton, 424, 210, 36, 'Entrar con Google', false, () => {
      entrarConGoogle().catch((err) => avisoBreve(g, g.scale.width / 2, 450, 'No se pudo entrar: ' + mensajeError(err)).setScrollFactor(0));
    }, 13).objetos.forEach((o) => fijo(o, 2002));
  } else if (!ONLINE.apodo) poner('Elige tu apodo en el menú para aparecer en el ranking', NOCHE_UI.suave);
  else {
    poner('Enviando al ranking...', NOCHE_UI.suave);
    enviarPartida(datos)
      .then((guardado) => {
        datos.puntaje = guardado;
        const listo = g.diario ? 'En la tabla de hoy ✓' : 'En el ranking ✓';
        poner(listo, '#8dffb0');
        // Tu puesto, con tu mejor noche en ese lugar (sin 005_ranking_mapas.sql, en el general)
        const filtro = g.diario ? filtroDiario(g.diario) : ONLINE.porLugar === false ? {} : { mapa: g.mapaId };
        const donde = g.diario ? '' : filtro.mapa ? ' en ' + buscarMapa(g.mapaId).lugar : ' en el general';
        return miPuesto(filtro).then((r) => { if (r.posicion) poner(listo + '  Puesto ' + r.posicion + donde, '#8dffb0'); }).catch(() => {});
      })
      .catch((err) => {
        if (err.pendiente) poner('Quedó guardada: entrará al ranking sola más tarde', NOCHE_UI.titulo);
        else poner('No se pudo enviar: ' + err.message, '#ff9a8a');
      });
  }
}
