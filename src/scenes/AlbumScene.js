// Álbum de coleccionables ultra raros (se abre desde la pantalla de inicio
// con el botón "Álbum" o la tecla A). Una vitrina por lugar (Q / E); flechas o toque para mirar cada tesoro.
// Los coleccionables, sus textos, dibujos y el guardado están en src/coleccionables.js
// (marcoPixel viene de src/pausa.js; FUENTE, de MenuScene.js)

class AlbumScene extends Phaser.Scene {
  constructor() {
    super('AlbumScene');
  }

  create() {
    fondoNoche(this, 'feria', 0.26);
    crearSprites(this);
    crearTexturasObjetos(this);
    crearTexturasColeccionables(this);
    this.mapas = listaMapas();
    this.mapaId = mapaGuardado(); // empieza en el último mapa elegido
    this.capa = [];
    this.capaConfirmar = [];
    this.brillos = [];
    this.teclaEsc = this.input.keyboard.addKey('ESC');
    this.teclaA = this.input.keyboard.addKey('A');
    this.cursors = this.input.keyboard.createCursorKeys();
    this.elegido = 0;
    ['Q', 'E'].forEach((k) => this.input.keyboard.on('keydown-' + k, () => {
      if (this.capaConfirmar.length === 0) this.cambiarMapa(k === 'Q' ? -1 : 1);
    }));
    this.dibujar();
  }

  update(time) {
    // Brillo arcoíris de los coleccionables encontrados
    this.brillos.forEach((b, i) => { if (b.active) b.setTint(colorArcoiris(time, i * 0.09)); });

    const teclado = Phaser.Input.Keyboard;
    const esc = teclado.JustDown(this.teclaEsc);
    const a = teclado.JustDown(this.teclaA);
    if (this.capaConfirmar.length > 0) {
      if (esc) this.cerrarConfirmar();
    } else if (esc || a) {
      this.scene.start('MenuScene');
    } else if (teclado.JustDown(this.cursors.left)) {
      this.mover(-1);
    } else if (teclado.JustDown(this.cursors.right)) {
      this.mover(1);
    } else if (teclado.JustDown(this.cursors.up)) {
      this.mover(-4);
    } else if (teclado.JustDown(this.cursors.down)) {
      this.mover(4);
    }
  }

  // Pasa a la vitrina del lugar anterior (-1) o siguiente (1)
  cambiarMapa(paso) {
    const n = this.mapas.length;
    const i = this.mapas.findIndex((m) => m.id === this.mapaId);
    this.mapaId = this.mapas[(i + paso + n) % n].id;
    this.elegido = 0;
    this.dibujar();
  }

  mover(paso) {
    const n = listaColeccionables(this.mapaId).length;
    const i = this.elegido + paso;
    if (i < 0 || i >= n) return;
    this.elegido = i;
    sonidoCartaV2(this, 'hover');
    this.dibujar();
  }

  // v0.73: vitrina con repisas a la izquierda y la ficha del tesoro elegido a la derecha
  dibujar() {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.brillos = [];
    const w = this.scale.width;
    const h = this.scale.height;
    const e = margenExtra();
    const capa = this.capa;
    const lista = listaColeccionables(this.mapaId);
    const x0 = 34 + e;

    capa.push(tituloNoche(this, x0, 18 + e / 2, 'Vitrina de tesoros', 27));
    capa.push(this.add.text(x0, 54 + e / 2, buscarMapa(this.mapaId).nombre + ': ' + cuantosEncontrados(this.mapaId) + ' de ' + lista.length, {
      fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.suave
    }));
    if (this.mapas.length > 1) {
      capa.push(...botonNoche(this, 520 + e / 2, 42 + e / 2, 44, 40, '<', false, () => this.cambiarMapa(-1), 18).objetos);
      capa.push(...botonNoche(this, 574 + e / 2, 42 + e / 2, 44, 40, '>', false, () => this.cambiarMapa(1), 18).objetos);
    }

    // Repisas
    const columnas = 4;
    const filas = Math.max(3, Math.ceil(lista.length / columnas));
    const paso = 142;
    const alto = Math.min(126, 384 / filas);
    const g = this.add.graphics();
    capa.push(g);
    const luz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    capa.push(luz);
    for (let i = 0; i < filas * columnas; i++) {
      const x = x0 + (i % columnas) * paso;
      const y = 82 + e / 2 + Math.floor(i / columnas) * alto;
      g.fillStyle(NOCHE_UI.tinta, 0.72).fillRect(x, y, paso - 10, alto - 14);
      g.fillStyle(0x8a4f22, 1).fillRect(x - 3, y + alto - 14, paso - 4, 6);
      g.fillStyle(0x5a3216, 1).fillRect(x - 3, y + alto - 8, paso - 4, 3);
      const c = lista[i];
      if (!c) continue;
      const tiene = copiasColeccionable(c.id) > 0;
      const cx = x + (paso - 10) / 2;
      if (tiene) { // foquito de la vitrina
        luz.fillStyle(0xff9d45, 0.1).fillTriangle(cx, y - 30, cx - 52, y + alto - 14, cx + 52, y + alto - 14);
        luz.fillStyle(0xff9d45, 0.12).fillTriangle(cx, y - 10, cx - 34, y + alto - 14, cx + 34, y + alto - 14);
      }
      const icono = this.add.image(cx, y + alto - 16, claveColeccionable(c.id), 0).setOrigin(0.5, 1);
      icono.setScale(Math.min(4.4, (alto - 26) / icono.height));
      if (!tiene) icono.setTintFill(0x1d2350);
      capa.push(icono);
      if (i === this.elegido) {
        const marco = this.add.graphics();
        marco.lineStyle(3, NOCHE_UI.ambar, 1).strokeRect(x, y, paso - 10, alto - 15);
        capa.push(marco);
      }
      const zona = this.add.zone(cx, y + alto / 2 - 7, paso - 10, alto - 10).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => { this.elegido = i; this.dibujar(); });
      capa.push(zona);
    }

    this.dibujarFicha(lista[Math.min(this.elegido, lista.length - 1)], w - 312 - e, 82 + e / 2, 278, h - 172 - e);

    capa.push(...botonNoche(this, w - 34 - e - 90, h - 42 - e / 2, 180, 38, 'Borrar progreso', false, () => this.abrirConfirmar(), 12).objetos);
    if (modoTactil()) capa.push(...botonNoche(this, x0 + 70, h - 40 - e / 2, 140, 40, 'Volver', false, () => this.scene.start('MenuScene'), 14).objetos);
    capa.push(...leyendaTeclas(this, [['← → ↑ ↓', 'Mirar'], ['Q E', 'Cambiar lugar'], ['Esc', 'Volver']]));
  }

  // Ficha: dibujo grande, qué hace, nivel y copias (sin encontrar: silueta y cómo conseguirlo)
  dibujarFicha(c, x, y, ancho, alto) {
    if (!c) return;
    const capa = this.capa;
    const info = infoColeccionable(c.id);
    const tiene = info.copias > 0;
    const cx = x + ancho / 2;
    const g = this.add.graphics();
    panelNoche(g, x, y, ancho, alto, true, 0.95);
    capa.push(g);
    const texto = (yy, t, tam, color) => {
      const o = this.add.text(cx, yy, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, align: 'center', lineSpacing: -3, wordWrap: { width: ancho - 30 } }).setOrigin(0.5, 0);
      capa.push(o);
      return o;
    };
    if (tiene) {
      const brillo = this.add.image(cx, y + 74, 'brillo_objeto').setScale(ESCALA_PIXEL * 2).setAlpha(0.7);
      this.brillos.push(brillo);
      capa.push(brillo);
    }
    const icono = this.add.image(cx, y + 74, claveColeccionable(c.id), 0);
    icono.setScale(112 / icono.height);
    if (!tiene) icono.setTintFill(0x1d2350);
    capa.push(icono);
    const nombre = tituloNoche(this, cx, y + 140, tiene ? c.nombre : 'Sin encontrar', 17).setOrigin(0.5, 0).setAlign('center').setWordWrapWidth(ancho - 24);
    capa.push(nombre);
    let yy = nombre.y + nombre.height + 8;
    if (!tiene) {
      const desafios = (CONFIG.ULTRA_DESAFIOS || []).map((id) => buscarDesafio(id).nombre).join(' o ');
      texto(yy, 'Lo sueltan muy pocas veces los enemigos de ' + buscarMapa(mapaDeColeccionable(c.id)).nombre + ', más los élites y el jefe.' +
        (desafios ? ' Cumplir ' + desafios + ' siempre da un tesoro.' : ''), 15, NOCHE_UI.texto);
      return;
    }
    yy += texto(yy, textoBonusColeccionable(c.id, info.nivel), 15, '#8dffb0').height + 6;
    yy += texto(yy, c.frase, 13, NOCHE_UI.suave).height + 6;
    const yb = y + alto - 62;
    texto(yb, 'Nivel ' + info.nivel + ' de ' + nivelMaximoColeccion(), 15, NOCHE_UI.titulo);
    barraNoche(g, x + 18, yb + 24, ancho - 36, 9, info.max ? 1 : info.progreso / Math.max(1, info.necesita), NOCHE_UI.ambar);
    texto(yb + 37, info.max ? 'Al máximo, con ' + info.copias + ' copias' : info.progreso + ' de ' + info.necesita + ' copias para subir', 13, NOCHE_UI.suave);
  }

  boton(cx, cy, ancho, texto, color, alHacerClic, capa) {
    const lista = capa || this.capa;
    const alto = 34;
    const g = this.add.graphics();
    const pintar = (encima) => {
      g.clear();
      marcoPixel(g, cx - ancho / 2, cy - alto / 2, ancho, alto, encima ? 0xffffff : color, encima ? 0x2a3162 : 0x1b2148);
    };
    pintar(false);
    const etiqueta = this.add.text(cx, cy, texto, {
      fontFamily: FUENTE, fontSize: '16px', color: colorTextoCol(color), fontStyle: 'bold'
    }).setOrigin(0.5);
    const zona = this.add.zone(cx, cy, ancho, alto).setInteractive({ useHandCursor: true });
    zona.on('pointerover', () => pintar(true));
    zona.on('pointerout', () => pintar(false));
    zona.on('pointerdown', alHacerClic);
    lista.push(g, etiqueta, zona);
    return [g, etiqueta, zona];
  }

  // ---------------- Borrar progreso (pide confirmar) ----------------

  abrirConfirmar() {
    if (this.capaConfirmar.length > 0) return;
    const w = this.scale.width;
    const h = this.scale.height;
    const capa = this.capaConfirmar;

    // El fondo oscuro tapa los clics a lo de atrás
    capa.push(this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.75).setInteractive());
    const g = this.add.graphics();
    marcoPixel(g, w / 2 - 260, h / 2 - 110, 520, 220, 0xef5350, 0x2b1d24);
    capa.push(g);
    capa.push(this.add.text(w / 2, h / 2 - 70, '¿Borrar todo tu progreso?', {
      fontFamily: FUENTE, fontSize: '26px', color: '#ef9a9a', fontStyle: 'bold'
    }).setOrigin(0.5));
    capa.push(this.add.text(w / 2, h / 2 - 20,
      'Se perderán todos tus coleccionables, sus copias y niveles,\ntus huesitos guardados y el árbol de habilidades de todas las razas' + (ONLINE.usuario ? ',\ntambién en tu cuenta.' : '.') + '\nNo se puede deshacer.', {
        fontFamily: FUENTE, fontSize: '15px', color: '#ffffff', align: 'center'
      }).setOrigin(0.5));
    this.boton(w / 2 - 120, h / 2 + 55, 200, 'Sí, borrar', 0xef5350, () => {
      borrarColeccion();
      borrarHuesitos(); // src/huesitos.js
      borrarArbol();    // src/arbol.js
      this.cerrarConfirmar();
      this.dibujar();
      this.avisoBorrado();
    }, capa);
    this.boton(w / 2 + 120, h / 2 + 55, 200, modoTactil() ? 'Cancelar' : 'Cancelar (Esc)', 0xffb356, () => this.cerrarConfirmar(), capa);
  }

  cerrarConfirmar() {
    this.capaConfirmar.forEach((o) => o.destroy());
    this.capaConfirmar = [];
  }

  avisoBorrado() {
    const t = this.add.text(this.scale.width / 2, this.scale.height / 2, 'Progreso borrado', {
      fontFamily: FUENTE, fontSize: '28px', color: '#ef9a9a', fontStyle: 'bold', stroke: '#000000', strokeThickness: 5
    }).setOrigin(0.5);
    this.tweens.add({ targets: t, alpha: 0, delay: 1200, duration: 600, onComplete: () => t.destroy() });
  }
}
