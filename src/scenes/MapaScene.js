// El barrio (v0.73): elegir dónde pasar la noche, sobre el barrio visto de noche.
// Tu perro camina de un lugar a otro. A la derecha, la ficha del lugar elegido.
// ← → (o 1, 2, 3...) para elegir, Enter o Espacio para jugar, Esc para volver. En celular: toca un lugar.
// Los lugares bloqueados se pueden mirar: la ficha dice qué falta para abrirlos (src/mapas.js).
// Tecla de prueba U: abre todos los mapas (esas partidas no van al ranking).
// Un mapa nuevo solo necesita su punto en LUGARES_BARRIO y, si quiere, su imagen (IMAGENES_MENU, src/estilo.js).

// Dónde está cada mapa en assets/img/barrio.jpg (960 x 540). El que no esté usa LUGARES_DE_SOBRA
const LUGARES_BARRIO = { plaza: [255, 212], terminal: [470, 330], feria: [135, 392] };
const LUGARES_DE_SOBRA = [[430, 150], [330, 450], [90, 230], [560, 440]];

class MapaScene extends Phaser.Scene {
  constructor() {
    super('MapaScene');
  }

  // Recibe la raza elegida (src/scenes/PerroScene.js)
  init(datos) {
    this.razaId = (datos && datos.raza) || Object.keys(CONFIG.RAZAS)[0];
    this.razaJ2 = (datos && datos.razaJ2) || null; // v0.28: raza de J2 (solo en cooperativo)
    this.avisoInicial = (datos && datos.aviso) || '';
  }

  create() {
    musicaMenu(this);
    const w = this.scale.width;
    const h = this.scale.height;
    const e = margenExtra();
    this.e = e;
    this.empezando = false;
    this.capaFicha = [];
    crearSpritesRazas(this);
    crearSpritesNuevos(this);
    crearTexturasColeccionables(this);
    this.anims.resumeAll();

    let libres = 0;
    this.mapas = listaMapas().slice(0, 9).map((m) => {
      const p = LUGARES_BARRIO[m.id] || LUGARES_DE_SOBRA[libres++ % LUGARES_DE_SOBRA.length];
      return { m, x: p[0], y: p[1], abierto: mapaDesbloqueado(m.id) };
    });
    this.indice = Math.max(0, this.mapas.findIndex((l) => l.m.id === mapaGuardado()));

    fondoNoche(this, 'barrio', 1);
    sombraLateral(this, 'der', 420);
    const arriba = this.add.graphics().setDepth(-14);
    arriba.fillGradientStyle(NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, 0.8, 0.8, 0, 0).fillRect(0, 0, w, 110);

    tituloNoche(this, 28 + e, 18 + e / 2, '¿Dónde pasas la noche?', 26);
    const abiertos = this.mapas.filter((l) => l.abierto).length;
    const de2 = this.razaJ2 ? ', dos jugadores' : '';
    this.add.text(30 + e, 54 + e / 2, abiertos + ' de ' + this.mapas.length + ' lugares abiertos' + de2,
      { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.suave, stroke: '#0b0d20', strokeThickness: 4 });

    this.dibujarRuta();
    this.crearLetreros();

    // Tu perro (y el de J2) parado en el lugar elegido
    const l = this.mapas[this.indice];
    this.perros = [this.razaId].concat(this.razaJ2 ? [this.razaJ2] : []).map((id, i) =>
      dibujarPerro(this, l.x - i * 30, l.y + 4 + i * 5, id).setScale(1.1).setDepth(12 + i));

    // Ficha del lugar, a la derecha
    this.ficha = { x: w - 314 - e, y: 22 + e / 2, ancho: 292, alto: h - 44 - e };
    panelNoche(this.add.graphics().setDepth(20), this.ficha.x, this.ficha.y, this.ficha.ancho, this.ficha.alto, true);
    this.botonJugar = botonNoche(this, this.ficha.x + 146, this.ficha.y + this.ficha.alto - 42, 260, 48, '¡A jugar!', true, () => this.jugar(), 21);
    this.botonJugar.objetos.forEach((o) => o.setDepth(22));

    if (modoTactil()) botonNoche(this, 88 + e, h - 34 - e, 120, 42, 'Volver', false, () => this.volver(), 14);
    leyendaTeclas(this, [['← →', 'Elegir'], ['Enter', 'Jugar'], ['Esc', 'Volver']].concat(
      MODO_PRUEBA && this.mapas.some((x) => !x.abierto) ? [['U', 'Abrir todos (prueba)']] : []));

    const teclado = this.input.keyboard;
    ['LEFT', 'A'].forEach((k) => teclado.on('keydown-' + k, () => this.mover(-1)));
    ['RIGHT', 'D'].forEach((k) => teclado.on('keydown-' + k, () => this.mover(1)));
    ['ENTER', 'SPACE'].forEach((k) => teclado.on('keydown-' + k, () => this.jugar()));
    teclado.on('keydown-ESC', () => this.volver());
    teclado.on('keydown-U', () => {
      if (!MODO_PRUEBA || this.mapas.every((x) => x.abierto)) return;
      desbloquearTodosPrueba();
      this.scene.restart({ ...this.datosRazas(), aviso: 'Prueba: todos los mapas abiertos (no van al ranking)' });
    });
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'].slice(0, this.mapas.length)
      .forEach((k, i) => teclado.on('keydown-' + k, () => this.marcar(i)));

    this.marcar(this.indice, true);
    if (this.avisoInicial) this.avisar(this.avisoInicial);
  }

  avisar(texto) {
    avisoBreve(this, (this.scale.width - 320) / 2, this.scale.height - 74 - this.e, texto);
  }

  // Puntos que unen los lugares: ámbar si el siguiente ya está abierto
  dibujarRuta() {
    const g = this.add.graphics().setDepth(5);
    for (let i = 1; i < this.mapas.length; i++) {
      const a = this.mapas[i - 1];
      const b = this.mapas[i];
      const n = Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 17);
      for (let k = 2; k < n - 1; k++) {
        const x = Math.round(a.x + (b.x - a.x) * (k / n));
        const y = Math.round(a.y + (b.y - a.y) * (k / n));
        g.fillStyle(NOCHE_UI.tinta, 0.9).fillRect(x - 4, y - 4, 8, 8);
        g.fillStyle(b.abierto ? NOCHE_UI.ambar : 0x8d98d8, 1).fillRect(x - 2, y - 2, 4, 4);
      }
    }
  }

  // Un letrero sobre cada lugar (se toca el letrero o el lugar)
  crearLetreros() {
    this.mapas.forEach((l, i) => {
      l.g = this.add.graphics().setDepth(14);
      l.texto = this.add.text(0, 0, l.m.nombre.replace(/ (de buses|libre)$/, ''), { fontFamily: FUENTE_TITULO, fontSize: '15px', color: NOCHE_UI.texto }).setOrigin(0, 0.5).setDepth(15);
      l.ancho = l.texto.width + (l.abierto ? 26 : 48);
      l.yl = l.y - 82;
      l.texto.setPosition(l.x - l.ancho / 2 + (l.abierto ? 13 : 35), l.yl);
      l.luz = this.add.image(l.x, l.y, texturaHalo(this)).setTint(NOCHE_UI.ambar).setBlendMode(Phaser.BlendModes.ADD).setScale(3.4, 1.9).setDepth(4).setAlpha(0);
      [[l.x, l.yl, l.ancho + 12, 44], [l.x, l.y - 4, 150, 96]].forEach(([x, y, a, b]) => {
        this.add.zone(x, y, a, b).setInteractive({ useHandCursor: true }).setDepth(16).on('pointerdown', () => this.marcar(i));
      });
    });
  }

  pintarLetreros() {
    this.mapas.forEach((l, i) => {
      const sel = i === this.indice;
      const x = l.x - l.ancho / 2;
      const y = l.yl - 16;
      l.g.clear();
      l.g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 3, y - 3, l.ancho + 6, 38);
      l.g.fillStyle(sel ? NOCHE_UI.ambar : NOCHE_UI.borde, 1).fillRect(x, y, l.ancho, 32);
      if (!sel) l.g.fillStyle(NOCHE_UI.panel, 1).fillRect(x + 2, y + 2, l.ancho - 4, 28);
      l.g.fillStyle(sel ? NOCHE_UI.ambar : NOCHE_UI.borde, 1).fillRect(l.x - 2, y + 35, 4, 20);
      l.texto.setColor(sel ? NOCHE_UI.oscuro : l.abierto ? NOCHE_UI.texto : '#aab2dc');
      if (!l.abierto) candadoChico(l.g, x + 19, l.yl, sel ? 0x2a1208 : 0xa9b2dc, sel ? NOCHE_UI.ambar : NOCHE_UI.panel);
      this.tweens.killTweensOf(l.luz);
      l.luz.setAlpha(sel ? 0.5 : 0);
      if (sel) this.tweens.add({ targets: l.luz, alpha: 0.28, duration: 900, yoyo: true, repeat: -1 });
    });
  }

  mover(paso) {
    const n = this.mapas.length;
    this.marcar(((this.indice + paso) % n + n) % n);
  }

  marcar(i, sinCaminar) {
    if (this.empezando || (i === this.indice && !sinCaminar)) return;
    this.indice = i;
    this.pintarLetreros();
    this.dibujarFicha();
    const l = this.mapas[i];
    if (sinCaminar) return;
    sonidoCartaV2(this, 'hover');
    this.perros.forEach((p, k) => {
      const x = l.x - k * 30;
      const y = l.y + 4 + k * 5;
      this.tweens.killTweensOf(p);
      p.setFlipX(x < p.x);
      p.play(p.texture.key + '_correr', true);
      this.tweens.add({
        targets: p, x, y, duration: Phaser.Math.Clamp(Math.hypot(x - p.x, y - p.y) * 2.4, 200, 800), ease: 'Sine.easeInOut',
        onComplete: () => { p.setFlipX(false); p.play(p.texture.key + '_idle', true); }
      });
    });
  }

  // La ficha se vuelve a dibujar con cada lugar
  dibujarFicha() {
    this.capaFicha.forEach((o) => o.destroy());
    const capa = this.capaFicha = [];
    const { m: mapa, abierto } = this.mapas[this.indice];
    const { x, y, ancho } = this.ficha;
    const poner = (o, prof) => { capa.push(o.setDepth(prof || 21)); return o; };
    const texto = (tx, ty, t, tam, color, extra) => poner(this.add.text(tx, ty, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -3, ...extra }));
    const xi = x + 16;
    const xd = x + ancho - 16;

    // Imagen del lugar (apagada si está cerrado)
    const altoFoto = 138;
    const clave = claveImagenMenu(this, mapa.id);
    if (clave) {
      const k = (ancho - 4) / 960 * 1.12;
      const f = poner(this.add.image(x + 2, y + 2, clave).setOrigin(0).setScale(k));
      f.setCrop(0, 60, (ancho - 4) / k, altoFoto / k).setY(y + 2 - 60 * k);
      if (!abierto) f.setTint(0x3a4270);
    }
    const g = poner(this.add.graphics());
    g.fillStyle(NOCHE_UI.ambar, 1).fillRect(x, y + altoFoto + 2, ancho, 2);
    if (!abierto) candadoChico(g, x + ancho / 2, y + altoFoto / 2, 0xf6ead2, 0x1b2148, 3);

    let yy = y + altoFoto + 14;
    const nombre = poner(tituloNoche(this, xi, yy, mapa.nombre, 21));
    if (nombre.width > ancho - 32) nombre.setScale((ancho - 32) / nombre.width);
    yy += 30;
    const desc = texto(xi, yy, mapa.descripcion, 14, NOCHE_UI.texto, { wordWrap: { width: ancho - 32 } });
    yy += desc.height + 9;

    // Peligro: 1 a 3
    const dif = dificultadMapa(mapa.id);
    const nivel = Math.max(dif.VIDA, dif.DANO, dif.CANTIDAD);
    const puntos = nivel <= 1 ? 1 : nivel < 1.5 ? 2 : 3;
    texto(xi, yy, 'Peligro', 15, NOCHE_UI.suave);
    for (let i = 0; i < 3; i++) g.fillStyle(i < puntos ? NOCHE_UI.rojo : 0x333b68, 1).fillRect(xd - 56 + i * 20, yy + 3, 16, 16);
    yy += 28;

    // Quiénes te esperan (el último es el jefe, en silueta hasta que sobrevivas una noche ahí)
    texto(xi, yy, 'Te esperan', 15, NOCHE_UI.suave);
    yy += 24;
    const gana = (Number(datosDesbloqueo().noches[mapa.id]) || 0) > 0;
    const caras = enemigosDeFicha(this, mapa.id).slice(0, 4).map((c) => [c, false]).concat([[SPRITE_JEFE, !gana]]);
    caras.forEach(([c, silueta], i) => {
      const cx = xi + 23 + i * 52;
      g.fillStyle(0x36407a, 1).fillRect(cx - 23, yy, 46, 46);
      g.fillStyle(0x1b2148, 1).fillRect(cx - 21, yy + 2, 42, 42);
      const s = poner(this.add.image(cx, yy + 43, c, 0).setOrigin(0.5, 1));
      s.setScale(42 / s.height);
      if (silueta) s.setTintFill(0x070916);
    });
    yy += 56;

    if (abierto) {
      const lista = listaColeccionables(mapa.id);
      const n = cuantosEncontrados(mapa.id);
      texto(xi, yy, 'Ultra raros', 15, NOCHE_UI.suave);
      texto(xd, yy, n + ' de ' + lista.length, 15, NOCHE_UI.texto).setOrigin(1, 0);
      barraNoche(g, xi, yy + 24, ancho - 32, 7, lista.length ? n / lista.length : 0, NOCHE_UI.ambar);
    } else {
      texto(xi, yy, textoDesbloqueo(mapa.id) + ' para abrirlo', 16, NOCHE_UI.titulo, { wordWrap: { width: ancho - 32 } });
    }
    this.botonJugar.cambiar(abierto ? '¡A jugar!' : 'Cerrado');
    this.botonJugar.activar(abierto);
  }

  jugar() {
    const l = this.mapas[this.indice];
    if (!l || this.empezando) return;
    if (!l.abierto) { // cerrado: dice qué hay que hacer
      this.avisar(l.m.nombre + ': ' + textoDesbloqueo(l.m.id));
      this.cameras.main.shake(120, 0.004);
      return;
    }
    this.empezando = true;
    guardarMapaElegido(l.m.id);
    sonidoCartaV2(this, 'elegir');
    // La cámara se acerca al lugar y empieza la noche
    const cam = this.cameras.main;
    cam.pan(l.x, l.y, 380, 'Sine.easeIn');
    cam.zoomTo(2.2, 380, 'Sine.easeIn');
    cam.fadeOut(380, 0, 0, 0);
    this.time.delayedCall(400, () => this.scene.start('GameScene', { ...this.datosRazas(), mapa: l.m.id }));
  }

  volver() {
    if (!this.empezando) this.scene.start('PerroScene');
  }

  // { raza } en 1 jugador; { raza, razaJ2 } en cooperativo (v0.28)
  datosRazas() {
    return this.razaJ2 ? { raza: this.razaId, razaJ2: this.razaJ2 } : { raza: this.razaId };
  }
}

// Dibujos de los enemigos que salen en un mapa: primero los que son solo de ese mapa
function enemigosDeFicha(escena, mapaId) {
  const E = CONFIG.ENEMIGOS;
  const propios = Object.keys(E).filter((id) => E[id].SPRITE && escena.textures.exists(E[id].SPRITE) && (!E[id].MAPAS || E[id].MAPAS.includes(mapaId)));
  const peso = (id) => (E[id].MAPAS ? E[id].MAPAS.length : 9) + (E[id].SOLO_CON_DUENO ? 20 : 0);
  return propios.sort((a, b) => peso(a) - peso(b)).map((id) => E[id].SPRITE);
}

// Candado de pixel art centrado en (x, y). k = tamaño del píxel
function candadoChico(g, x, y, color, hueco, k) {
  const p = k || 1.6;
  const r = (c, a, b, an, al) => g.fillStyle(c, 1).fillRect(x + a * p, y + b * p, an * p, al * p);
  r(color, -3, -7, 6, 1.5); r(color, -4, -6, 1.6, 6); r(color, 2.4, -6, 1.6, 6); // aro
  r(color, -5, -1, 10, 8); r(hueco, -1, 1.5, 2, 3);                              // cuerpo y ojo
}

// Candado dorado de pixel art (mapas bloqueados)
function dibujarCandado(g, x, y) {
  g.lineStyle(6, 0x000000, 1);
  g.beginPath();
  g.arc(x, y - 8, 12, Math.PI, 0, false);
  g.strokePath();
  g.lineStyle(4, 0xffd54f, 1);
  g.beginPath();
  g.arc(x, y - 8, 12, Math.PI, 0, false);
  g.strokePath();
  g.fillStyle(0x000000, 1).fillRect(x - 19, y - 10, 38, 30);
  g.fillStyle(0xffd54f, 1).fillRect(x - 17, y - 8, 34, 26);
  g.fillStyle(0xc49a00, 1).fillRect(x - 17, y + 12, 34, 6);
  g.fillStyle(0x000000, 1).fillRect(x - 3, y - 2, 6, 6).fillRect(x - 1, y + 3, 2, 8);
}
