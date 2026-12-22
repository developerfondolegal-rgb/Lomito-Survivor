// Elegir perro (v0.73): uno a la vez bajo el farol, con barras para comparar.
// ← → o la rueda para mirar, Enter para elegir, Esc para volver. En celular: desliza o toca abajo.
// Cooperativo (src/coop.js): primero elige J1 y después J2. Después se elige el lugar (MapaScene).

class PerroScene extends Phaser.Scene {
  constructor() {
    super('PerroScene');
  }

  create() {
    musicaMenu(this);
    const w = this.scale.width;
    const h = this.scale.height;
    const e = margenExtra();
    this.margenExtra = e;
    this.capaAvisoSesion = []; // ventana "¿Jugar sin guardar?" (v0.26)
    this.razaJ1 = null;        // lo que ya eligió J1 (cooperativo)
    this.listo = false;
    crearSprites(this);
    this.anims.resumeAll();

    this.razas = razasJugables();
    this.seleccion = Math.max(0, this.razas.findIndex((r) => r.id === razaGuardada()));

    fondoNoche(this, 'plaza', 0.3);
    // Luz del farol que cae sobre el perro
    const luz = this.add.graphics();
    [[150, 0.07], [105, 0.08], [62, 0.09]].forEach(([r, a]) => {
      luz.fillStyle(0xffcf8a, a);
      luz.fillTriangle(w / 2, -60, w / 2 - r, 392, w / 2 + r, 392);
      luz.fillEllipse(w / 2, 392, r * 2.2, r * 0.42);
    });

    this.titulo = tituloNoche(this, 34 + e, 24 + e / 2, '', 28);
    this.perro = perroGrande(this, w / 2, 394, this.razas[this.seleccion].id, 6.5, true);

    // Izquierda: nombre, frase y barras
    const x0 = 34 + e;
    this.nombre = tituloNoche(this, x0, 92 + e / 2, '', 30);
    this.frase = this.add.text(x0, 132 + e / 2, '', { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.texto, wordWrap: { width: 270 }, lineSpacing: -2 });
    this.barras = this.add.graphics();
    const maximo = (k) => Math.max(...this.razas.map((r) => CONFIG.RAZAS[r.id][k]));
    this.datosBarra = [['Vida', 'VIDA', NOCHE_UI.verde], ['Velocidad', 'VELOCIDAD', 0x5ad0ff], ['Mordida', 'MORDIDA_DANO', NOCHE_UI.rojo]].map(([n, k, color], i) => {
      const y = 196 + e / 2 + i * 48;
      this.add.text(x0, y, n, { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.suave });
      const numero = this.add.text(x0 + 262, y, '', { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.texto }).setOrigin(1, 0);
      return { k, color, y: y + 23, x: x0, numero, max: maximo(k), valor: 0 };
    });

    // Derecha: poder y lo bueno y lo malo
    const px = w - 34 - e - 270;
    panelNoche(this.add.graphics(), px, 96 + e / 2, 270, 232, true);
    this.poder = tituloNoche(this, px + 16, 108 + e / 2, '', 17).setWordWrapWidth(240);
    this.poderTexto = this.add.text(px + 16, 0, '', { fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.texto, wordWrap: { width: 240 }, lineSpacing: -2 });
    this.bueno = this.add.text(px + 16, 0, '', { fontFamily: FUENTE, fontSize: '15px', color: '#8dffb0', wordWrap: { width: 240 }, lineSpacing: -2 });
    this.malo = this.add.text(px + 16, 0, '', { fontFamily: FUENTE, fontSize: '15px', color: '#ff9a8a', wordWrap: { width: 240 }, lineSpacing: -2 });

    // Abajo: todos los perros
    const sep = Math.min(90, (w - 290 - 2 * e) / this.razas.length);
    const lado = sep - 9;
    this.fichas = this.razas.map((r, i) => {
      const x = x0 + lado / 2 + i * sep;
      const y = h - 86 - e;
      const g = this.add.graphics();
      const d = dibujarPerro(this, x, y, r.id);
      d.setScale(((lado - 8) / d.height));
      d.anims.pause();
      if (this.razaBloqueada(r)) d.setTint(0x333a5e);
      const zona = this.add.zone(x, y, lado, lado).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => (i === this.seleccion && modoTactil() ? null : this.irA(i)));
      const marca = this.add.text(x - lado / 2 + 5, y - lado / 2 + 1, '', { fontFamily: FUENTE, fontSize: '15px', color: '#ffffff', stroke: '#0b0d20', strokeThickness: 4 });
      return { g, x, y, lado, marca };
    });
    this.botonElegir = botonNoche(this, w - 34 - e - 86, h - 84 - e, 172, 54, 'Elegir', true, () => this.elegir(), 20);
    if (modoTactil()) botonNoche(this, w - 34 - e - 60, 38 + e / 2, 120, 40, 'Volver', false, () => this.scene.start('MenuScene'), 14);
    leyendaTeclas(this, [['← →', 'Cambiar'], ['Enter', 'Elegir'], ['Esc', 'Volver']]);

    const teclado = this.input.keyboard;
    ['LEFT', 'A'].forEach((k) => teclado.on('keydown-' + k, () => this.avanzar(-1)));
    ['RIGHT', 'D'].forEach((k) => teclado.on('keydown-' + k, () => this.avanzar(1)));
    ['ENTER', 'SPACE'].forEach((k) => teclado.on('keydown-' + k, () => this.elegir()));
    teclado.on('keydown-ESC', () => this.volver());
    this.input.on('wheel', (p, o, dx, dy) => {
      if (this.time.now < (this.ruedaEn || 0)) return;
      const v = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(v) < 1) return;
      this.ruedaEn = this.time.now + 150;
      this.avanzar(v > 0 ? 1 : -1);
    });
    this.input.on('pointerup', (p) => { // deslizar sobre el perro
      const dx = p.x - p.downX;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(p.y - p.downY) || p.downY > h - 140) return;
      this.avanzar(dx < 0 ? 1 : -1);
    });

    this.mostrar();
  }

  razaBloqueada(raza) {
    return !!(CONFIG.RAZAS[raza.id] && CONFIG.RAZAS[raza.id].BLOQUEADA);
  }

  volver() {
    if (this.capaAvisoSesion.length > 0) { this.cerrarAvisoSesion(); this.razaJ1 = null; this.listo = false; this.mostrar(); return; }
    if (this.razaJ1) { this.razaJ1 = null; this.mostrar(); return; } // vuelve a elegir J1
    this.scene.start('MenuScene');
  }

  avanzar(dir) {
    if (this.capaAvisoSesion.length > 0) return;
    const n = this.razas.length;
    this.irA(((this.seleccion + dir) % n + n) % n);
  }

  irA(i) {
    if (this.capaAvisoSesion.length > 0 || i === this.seleccion) return;
    this.seleccion = i;
    sonidoCartaV2(this, 'hover');
    this.perro.cambiar(this.razas[i].id);
    const s = this.perro.sprite;
    const y = s.y;
    s.y = y - 26;
    this.tweens.add({ targets: s, y, duration: 180, ease: 'Bounce.easeOut' });
    this.mostrar();
  }

  mostrar() {
    const raza = this.razas[this.seleccion];
    const cfg = CONFIG.RAZAS[raza.id];
    const bloqueada = this.razaBloqueada(raza);
    this.titulo.setText(!coopActivo() ? 'Elige tu perro' : this.razaJ1 ? 'Jugador 2, elige tu perro' : 'Jugador 1, elige tu perro')
      .setColor(!coopActivo() ? NOCHE_UI.titulo : colorTextoJugador(this.razaJ1 ? 2 : 1));
    this.nombre.setText(raza.nombre);
    this.frase.setText(raza.frase);
    const espera = cfg.PODER_ESPERA_MS > 0 ? ', cada ' + cfg.PODER_ESPERA_MS / 1000 + ' s' : '';
    this.poder.setText('Poder: ' + sinTeclas(raza.poder) + espera);
    this.poderTexto.setText(raza.poderTexto).setY(this.poder.y + this.poder.height + 6);
    this.bueno.setText('+ ' + raza.fortalezas).setY(this.poderTexto.y + this.poderTexto.height + 10);
    this.malo.setText('− ' + raza.debilidades).setY(this.bueno.y + this.bueno.height + 4);
    this.datosBarra.forEach((b) => {
      b.numero.setText(String(cfg[b.k]));
      this.tweens.killTweensOf(b);
      this.tweens.add({ targets: b, valor: cfg[b.k] / b.max, duration: 220, ease: 'Quad.easeOut', onUpdate: () => this.pintarBarras(), onComplete: () => this.pintarBarras() });
    });
    this.fichas.forEach((f, i) => {
      const sel = i === this.seleccion;
      const x = f.x - f.lado / 2;
      const y = f.y - f.lado / 2;
      f.g.clear();
      f.g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 3, y - 3, f.lado + 6, f.lado + 6);
      f.g.fillStyle(sel ? NOCHE_UI.ambar : 0x36407a, 1).fillRect(x, y, f.lado, f.lado);
      if (!sel) f.g.fillStyle(NOCHE_UI.panel, 1).fillRect(x + 2, y + 2, f.lado - 4, f.lado - 4);
      f.marca.setText(this.razaJ1 && this.razaJ1.id === this.razas[i].id ? 'P1' : '').setColor(colorTextoJugador(1));
    });
    this.botonElegir.cambiar(bloqueada ? 'Bloqueada' : 'Elegir');
    this.botonElegir.activar(!bloqueada);
  }

  pintarBarras() {
    this.barras.clear();
    this.datosBarra.forEach((b) => barraNoche(this.barras, b.x, b.y, 262, 11, b.valor, b.color));
  }

  // Aviso de cuenta: sin sesión el puntaje no se guarda (v0.26)
  sinSesion() {
    return onlineDisponible() && !ONLINE.cargando && !ONLINE.usuario;
  }

  elegir() {
    const raza = this.razas[this.seleccion];
    if (!raza || this.capaAvisoSesion.length > 0 || this.listo || this.razaBloqueada(raza)) return;
    if (!this.razaJ1) guardarRaza(raza.id); // se recuerda la de J1
    let datos = { raza: raza.id };
    if (coopActivo()) {
      if (!this.razaJ1) { // v0.28: el primero es el de J1; el segundo, el de J2
        this.razaJ1 = raza;
        sonidoCartaV2(this, 'elegir');
        this.mostrar();
        return;
      }
      datos = { raza: this.razaJ1.id, razaJ2: raza.id };
    }
    this.listo = true;
    sonidoCartaV2(this, 'elegir');
    // v0.26: sin sesión, una vez por sesión del navegador se pregunta si quiere entrar con Google
    if (this.sinSesion() && !avisoSesionYaVisto()) {
      marcarAvisoSesionVisto();
      this.mostrarAvisoSesion(datos);
      return;
    }
    this.scene.start('MapaScene', datos); // después se elige el lugar (src/scenes/MapaScene.js)
  }

  // Ventana: "Iniciar sesión con Google" o "Jugar sin guardar" (v0.26)
  // datos: lo que recibe MapaScene ({ raza } o, en cooperativo, { raza, razaJ2 })
  mostrarAvisoSesion(datos) {
    const w = this.scale.width;
    const h = this.scale.height;
    const capa = this.capaAvisoSesion;
    const fondo = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7).setInteractive(); // no deja tocar lo de atrás
    capa.push(fondo);
    const ancho = 520;
    const alto = 210;
    const g = this.add.graphics();
    panelNoche(g, w / 2 - ancho / 2, h / 2 - alto / 2, ancho, alto, true);
    capa.push(g);
    capa.push(this.add.text(w / 2, h / 2 - 70, '⚠ No has iniciado sesión', {
      fontFamily: FUENTE, fontSize: '22px', color: '#ffd54f', fontStyle: 'bold'
    }).setOrigin(0.5));
    capa.push(this.add.text(w / 2, h / 2 - 28, 'Si juegas sin sesión, tu puntaje no se guarda en el ranking.', {
      fontFamily: FUENTE, fontSize: '15px', color: '#ffffff', align: 'center', wordWrap: { width: ancho - 40 }
    }).setOrigin(0.5));
    capa.push(...botonNoche(this, w / 2 - 125, h / 2 + 48, 230, 44, 'Entrar con Google', true, () => {
      entrarConGoogle().catch((err) => avisoBreve(this, w / 2, h / 2 + 120, 'No se pudo entrar: ' + mensajeError(err)));
    }, 15).objetos);
    capa.push(...botonNoche(this, w / 2 + 125, h / 2 + 48, 230, 44, 'Jugar sin guardar', false, () => {
      this.cerrarAvisoSesion();
      this.scene.start('MapaScene', datos);
    }, 15).objetos);
    capa.forEach((o) => o.setDepth(3000));
  }

  cerrarAvisoSesion() {
    this.capaAvisoSesion.forEach((o) => o.destroy());
    this.capaAvisoSesion = [];
  }
}
