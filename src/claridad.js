// v0.76: que la pelea se entienda con la pantalla llena. Solo es dibujo: no cambia daño ni tiempos.
//  - Avisos de peligro: todos con el mismo color y encima del montón. Se llenan a medida que
//    se acerca el golpe. El que no le puede pegar al perro queda como una línea tenue
//  - El perro: con enemigos encima se oscurece lo que tiene alrededor, aparece una flecha sobre él y
//    se dibuja otra vez encima de todo (también de los avisos)
//  - Ruido: mientras más enemigos se ven, menos destellos, chispas y números chicos
//  - El montón: los de atrás se ven más apagados; los de la orilla y los que atacan, normales
// Los números están en src/config.js, sección CLARIDAD.

function iniciarClaridad(escena) {
  const C = CONFIG.CLARIDAD;
  escena.avisosSuelo = escena.add.graphics().setDepth(4); // charco y anillo a los pies del perro
  escena.claridad = { ruido: 0, focos: [], franjasUsadas: 0, franjas: [] };
  for (let i = 0; i < 64; i++) escena.claridad.franjas.push({ x: 0, y: 0, angulo: 0, largo: 0, medio: 0, t: 0, color: 0, puesto: 0 });
  if (!C.ACTIVO) return;
  const flecha = texturaFlechaPerro(escena);
  escena.perrosEnJuego().forEach((perro, i) => {
    escena.claridad.focos.push({
      perro, fuerza: 0, bajoAviso: 0,
      // Copia del perro con su contorno, encima de los avisos (801): aparece solo cuando está rodeado
      copia: [2, 1, 0].map((anillo) => escena.add.image(perro.x, perro.y, anillo ? texturaContorno(escena, perro.texture.key, anillo) : perro.texture.key, perro.frame.name)
        .setDepth(801.9 - anillo * 0.01).setVisible(false)),
      // entre los enemigos (6) y el perro (10)
      sombra: escena.add.image(perro.x, perro.y, texturaHalo(escena)).setTintFill(0x070718).setDepth(9.5).setVisible(false),
      flecha: escena.add.image(perro.x, perro.y, flecha).setScale(2).setDepth(803.5).setVisible(false)
        .setTint(CONFIG.IMPACTO.CONTORNO_COLOR)
    });
  });
  // Después de la física, para que no queden un cuadro atrás
  const seguir = () => seguirFocos(escena);
  escena.events.on('postupdate', seguir);
  escena.events.once('shutdown', () => { escena.events.off('postupdate', seguir); escena.claridad = null; });
}

function texturaFlechaPerro(escena) {
  const clave = 'flecha_perro';
  if (escena.textures.exists(clave)) return clave;
  const filas = ['#########', '#ooooooo#', '.#ooooo#.', '..#ooo#..', '...#o#...', '....#....'];
  const t = escena.textures.createCanvas(clave, 9, 6);
  const ctx = t.getContext();
  filas.forEach((fila, y) => {
    for (let x = 0; x < 9; x++) {
      if (fila[x] === '.') continue;
      ctx.fillStyle = fila[x] === '#' ? '#0b0d20' : '#ffffff';
      ctx.fillRect(x, y, 1, 1);
    }
  });
  t.refresh();
  return clave;
}

// De 0 (pocos enemigos a la vista) a 1 (pantalla llena)
function ruidoVisual(escena) {
  return escena.claridad ? escena.claridad.ruido : 0;
}

// Una vez por cuadro, después de mover y separar a los enemigos
function actualizarClaridad(escena, delta) {
  const cl = escena.claridad;
  const C = CONFIG.CLARIDAD;
  if (!cl) return;
  pintarFranjas(escena);
  if (!C.ACTIVO) return;
  const v = escena.cameras.main.worldView;
  const lista = escena.enemigos.getChildren();
  const focos = cl.focos;
  let visibles = 0;
  for (let k = 0; k < focos.length; k++) focos[k].cerca = 0;
  for (let i = 0; i < lista.length; i++) {
    const e = lista[i];
    // El que está más abajo en la pantalla va por delante; el que ataca, por delante de todos
    if (e.depth < 6.4) {
      const ataca = e.estado === 'avisar' || e.estado === 'embestir' || e.estado === 'saltar';
      e.setDepth((ataca ? 6.2 : 6) + e.y * 0.00001);
      if (e.borde) e.borde.setDepth(e.depth - 0.000002);
    }
    if (e.x < v.x || e.y < v.y || e.x > v.right || e.y > v.bottom) continue;
    visibles++;
    for (let k = 0; k < focos.length; k++) {
      const dx = e.x - focos[k].perro.x;
      const dy = e.y - focos[k].perro.y;
      if (dx * dx + dy * dy < C.FOCO_RADIO * C.FOCO_RADIO) focos[k].cerca++;
    }
  }
  const meta = Phaser.Math.Clamp((visibles - C.RUIDO_DESDE) / (C.RUIDO_HASTA - C.RUIDO_DESDE), 0, 1);
  cl.ruido += (meta - cl.ruido) * Math.min(1, delta / 400);
  for (let k = 0; k < focos.length; k++) {
    const f = focos[k];
    const t = Phaser.Math.Clamp((f.cerca - C.FOCO_DESDE) / (C.FOCO_HASTA - C.FOCO_DESDE), 0, 1);
    f.fuerza += (t - f.fuerza) * Math.min(1, delta / 250);
  }
}

function seguirFocos(escena) {
  const cl = escena.claridad;
  if (!cl) return;
  const C = CONFIG.CLARIDAD;
  for (let k = 0; k < cl.focos.length; k++) {
    const f = cl.focos[k];
    const p = f.perro;
    const ver = f.fuerza > 0.03 && p.active && !p.caido && !escena.gameOver;
    f.sombra.setVisible(ver);
    f.flecha.setVisible(ver && !escena.coop); // en cooperativo ya están P1 y P2 encima de cada perro
    // La copia también sale con la pantalla llena o si tiene un aviso encima: lo teñía de coral
    const copia = escena.tiempoSobrevivido < f.bajoAviso ? 1 : Math.min(1, Math.max(f.fuerza, cl.ruido) * 1.6);
    const verCopia = copia > 0.05 && p.active && !p.caido && !escena.gameOver;
    for (let i = 0; i < 3; i++) f.copia[i].setVisible(verCopia);
    if (!verCopia) continue;
    f.sombra.setPosition(p.x, p.y + 6).setScale(C.FOCO_RADIO / 40 * 1.15, C.FOCO_RADIO / 40).setAlpha(C.FOCO_ALFA * f.fuerza);
    for (let i = 0; i < 3; i++) { // 0 = anillo oscuro, 1 = anillo claro, 2 = el perro
      f.copia[i].setPosition(p.x, p.y).setScale(p.scaleX, p.scaleY).setFlipX(p.flipX).setRotation(p.rotation).setFrame(p.frame.name)
        .setAlpha(copia * (i === 2 ? p.alpha : 1));
    }
    f.copia[2].setTint(p.tintTopLeft); // el mismo color que el perro (mojado, golpeado...)
    f.copia[2].tintFill = p.tintFill;
    f.copia[0].setTint(0x000000);
    // El mismo color que su contorno de siempre (con poca vida parpadea en rojo, src/impacto.js)
    const contorno = escena.impacto && escena.impacto.contornos.find((c) => c.perro === p);
    f.copia[1].setTint(contorno ? contorno.claro.tintTopLeft : CONFIG.IMPACTO.CONTORNO_COLOR);
    const salto = Math.floor(escena.tiempoSobrevivido / 260) % 2 * 2;
    f.flecha.setPosition(Math.round(p.x), Math.round(p.y - p.displayHeight * 0.5 - 12 - salto)).setAlpha(Math.min(1, f.fuerza * 1.5));
  }
}

// true si se dibuja apagado: rodeado de otros, lejos del perro y sin atacar
function apagadoEnElMonton(escena, e) {
  const C = CONFIG.CLARIDAD;
  if (!C.ACTIVO || e.elite || e.estado !== 'acercarse' || !(e.apretado > 0)) { e.apagado = false; return false; }
  const p = perroMasCercano(escena, e.x, e.y);
  const cerca = (e.x - p.x) * (e.x - p.x) + (e.y - p.y) * (e.y - p.y) < C.APAGADO_DISTANCIA * C.APAGADO_DISTANCIA;
  e.apagado = !cerca && e.apretado > (e.apagado ? C.APAGADO_VECINOS - 0.8 : C.APAGADO_VECINOS);
  return e.apagado;
}

// ¿Se ve el destello blanco de este golpe? Con la pantalla llena, solo la mordida y los golpes grandes:
// el aura y los charcos les pegan a todos a la vez y la pantalla parpadeaba entera
function destelloVisible(escena, dano) {
  return ruidoVisual(escena) < 0.4 || escena.golpeDeMordida || escena.golpeFuerte || dano >= CONFIG.CLARIDAD.DESTELLO_DANO;
}

// Cambia el color de un texto solo si es otro: Phaser vuelve a dibujar el texto entero en cada setColor
function colorTexto(texto, color) {
  if (texto.style.color !== color) texto.setColor(color);
}

// ---------------- Avisos de peligro ----------------

// ¿La línea de este ataque pasa cerca de algún perro?
function amenazaAlPerro(escena, x, y, angulo, largo, ancho) {
  const c = Math.cos(angulo);
  const s = Math.sin(angulo);
  const perros = escena.perrosEnJuego();
  for (let k = 0; k < perros.length; k++) {
    const p = perros[k];
    const t = Phaser.Math.Clamp((p.x - x) * c + (p.y - y) * s, 0, largo);
    if (Math.hypot(p.x - x - c * t, p.y - y - s * t) < ancho + CONFIG.CLARIDAD.AVISO_AMENAZA) {
      const foco = escena.claridad.focos[k];
      if (foco) foco.bajoAviso = escena.tiempoSobrevivido + 150;
      return true;
    }
  }
  return false;
}

// Franja por donde va a pasar un ataque recto. t: de 0 (recién avisa) a 1 (sale).
// Se anota y se dibuja al final del cuadro (pintarFranjas): si son muchas, completas van solo las que salen antes
function avisoFranja(escena, x, y, angulo, largo, medio, t, color) {
  const cl = escena.claridad;
  if (cl.franjasUsadas >= cl.franjas.length) return;
  const f = cl.franjas[cl.franjasUsadas++];
  f.x = x; f.y = y; f.angulo = angulo; f.largo = largo; f.medio = medio;
  f.t = Phaser.Math.Clamp(t, 0, 1);
  f.color = color || COLOR_AVISO;
  f.puesto = amenazaAlPerro(escena, x, y, angulo, largo, medio) ? (color ? f.t * 0.01 : f.t) : -1; // primero las que dañan; la que no va hacia el perro, al final
}

function pintarFranjas(escena) {
  const cl = escena.claridad;
  const n = cl.franjasUsadas;
  cl.franjasUsadas = 0;
  for (let i = 0; i < n; i++) {
    const f = cl.franjas[i];
    let antes = 0;
    for (let k = 0; k < n && f.puesto >= 0; k++) if (k !== i && (cl.franjas[k].puesto > f.puesto || (cl.franjas[k].puesto === f.puesto && k < i))) antes++;
    pintarFranja(escena.avisos, f, f.puesto >= 0 && antes < CONFIG.CLARIDAD.FRANJAS_COMPLETAS);
  }
}

function pintarFranja(g, f, completa) {
  const c = Math.cos(f.angulo);
  const s = Math.sin(f.angulo);
  const { x, y, medio, color } = f;
  const fx = x + c * f.largo;
  const fy = y + s * f.largo;
  if (!completa) { // no va hacia el perro, o hay varias que salen antes: apenas se marca
    const corto = Math.min(1, (f.puesto >= 0 ? 80 : 50) / f.largo); // solo hacia dónde apunta, sin cruzar la pantalla
    g.lineStyle(3, color, f.puesto >= 0 ? 0.7 : 0.4);
    g.lineBetween(x, y, x + (fx - x) * corto, y + (fy - y) * corto);
    return;
  }
  const ox = -s * medio;
  const oy = c * medio;
  const mx = x + c * f.largo * f.t;
  const my = y + s * f.largo * f.t;
  g.fillStyle(color, 0.13);
  cintaAviso(g, x, y, fx, fy, ox, oy);
  g.fillStyle(color, 0.24); // se llena: cuando llega a la punta, sale el ataque
  cintaAviso(g, x, y, mx, my, ox, oy);
  // Bordes con línea oscura por fuera: se notan sobre cualquier dibujo
  for (let k = -1; k <= 1; k += 2) {
    g.lineStyle(4, 0x12081a, 0.5);
    g.lineBetween(x + ox * k, y + oy * k, fx + ox * k, fy + oy * k);
    g.lineStyle(2, color, 1);
    g.lineBetween(x + ox * k, y + oy * k, fx + ox * k, fy + oy * k);
  }
  g.lineStyle(3, 0xfff1d6, 0.9); // hasta dónde va la carga
  g.lineBetween(mx + ox, my + oy, mx - ox, my - oy);
  g.fillStyle(color, 1); // punta
  g.fillTriangle(fx + ox, fy + oy, fx - ox, fy - oy, fx + c * medio * 0.8, fy + s * medio * 0.8);
}

function cintaAviso(g, x1, y1, x2, y2, ox, oy) {
  g.fillTriangle(x1 + ox, y1 + oy, x2 + ox, y2 + oy, x2 - ox, y2 - oy);
  g.fillTriangle(x1 + ox, y1 + oy, x2 - ox, y2 - oy, x1 - ox, y1 - oy);
}

// Abanico de un golpe de cerca (escobillazo, corte, carterazo)
function avisoArco(escena, x, y, largo, angulo, medio, t, color) {
  sectorAviso(escena.avisos, x, y, largo, angulo - medio, angulo + medio, Phaser.Math.Clamp(t, 0, 1), color || COLOR_AVISO, true);
}

// Círculo donde va a caer algo (botella, salto, red, panzazo)
function avisoCirculo(escena, x, y, radio, t, color) {
  color = color || COLOR_AVISO;
  if (!amenazaAlPerro(escena, x, y, 0, 0, radio)) { // cae lejos del perro
    bordeAviso(escena.avisos, x, y, radio, 0, Math.PI * 2, 2, color, 0.4, false);
    return;
  }
  sectorAviso(escena.avisos, x, y, radio, 0, Math.PI * 2, Phaser.Math.Clamp(t, 0, 1), color, false);
}

// Los círculos de Phaser tienen 100 lados. Con pocas líneas rectas se ven igual en pixel art y cuestan la quinta parte
function sectorAviso(g, x, y, r, desde, hasta, t, color, conLados) {
  g.fillStyle(color, 0.11);
  rellenoAviso(g, x, y, r, desde, hasta);
  g.fillStyle(color, 0.22); // se llena: al llegar al borde, pega
  rellenoAviso(g, x, y, Math.max(5, r * t), desde, hasta);
  bordeAviso(g, x, y, r, desde, hasta, 4, 0x12081a, 0.5, conLados);
  bordeAviso(g, x, y, r, desde, hasta, 2, color, 1, conLados);
}

function ladosAviso(desde, hasta) {
  return Math.max(4, Math.round((hasta - desde) / (Math.PI * 2) * 18));
}

function rellenoAviso(g, x, y, r, desde, hasta) {
  const n = ladosAviso(desde, hasta);
  const paso = (hasta - desde) / n;
  for (let i = 0; i < n; i++) {
    const a = desde + paso * i;
    g.fillTriangle(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + paso) * r, y + Math.sin(a + paso) * r);
  }
}

function bordeAviso(g, x, y, r, desde, hasta, grosor, color, alfa, conLados) {
  const n = ladosAviso(desde, hasta);
  g.lineStyle(grosor, color, alfa);
  g.beginPath();
  if (conLados) g.moveTo(x, y);
  for (let i = 0; i <= n; i++) {
    const a = desde + (hasta - desde) * i / n;
    if (i === 0 && !conLados) g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    else g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  if (conLados) g.lineTo(x, y);
  g.strokePath();
}

// Cuánto lleva cargado el ataque de un enemigo que avisa durante totalMs
function cargaAviso(enemigo, totalMs, ahora) {
  return 1 - (enemigo.estadoHasta - ahora) / Math.max(1, totalMs);
}
