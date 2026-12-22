// El refugio (v0.77): la casona en corte que se repara entre partidas.
//  - Las reglas (precios, hazañas, guardado): src/refugio.js. El plano y los dibujos: src/refugio_arte.js.
//  - El perro: src/refugio_perro.js. Adornar y la tienda: src/refugio_tienda.js.
//  - Aquí: la casa, las obras y los trofeos.
// Teclado: flechas para elegir pieza, Enter para ver o hacer la obra, A adornar, T mirar los tesoros,
//          N salir a la noche, Esc volver. Con mouse o dedo: tocar la pieza, el perro o un tesoro.
// La casa va en un solo contenedor (this.mundo) y solo se vuelve a armar cuando algo cambia, no en cada cuadro.

// Los adornos de piedra son grises como el muro del patio: una luz cálida los despega del fondo
const LUZ_DE_AFUERA = { estatua: { x: 0, y: -24, r: 34, color: 0xffb860 }, pileta: { x: 0, y: -24, r: 36, color: 0xffb860 } };

class RefugioScene extends Phaser.Scene {
  constructor() {
    super('RefugioScene');
  }

  create() {
    musicaMenu(this);
    crearSprites(this);
    crearTexturasObjetos(this);
    crearTexturasColeccionables(this);
    crearSpritesRazas(this);
    this.anims.resumeAll();
    this.cameras.main.setBackgroundColor(NOCHE_UI.tinta);
    this.e = margenExtra();
    this.listo = false;
    this.modo = 'casa';       // 'casa' | 'adornar'
    this.ocupado = false;     // mientras dura una reparación
    this.obraAbierta = null;  // pieza del panel abierto
    this.foco = null;         // pieza elegida con el teclado o al tocar
    this.capas = {};
    const vuelta = this.vuelta = (this.vuelta || 0) + 1; // si se sale antes de cargar, no se arma nada
    this.events.once('shutdown', () => { this.vuelta++; });
    const espera = this.add.text(this.scale.width / 2, this.scale.height / 2, 'Abriendo la puerta...', { fontFamily: FUENTE, fontSize: '18px', color: NOCHE_UI.suave }).setOrigin(0.5);
    crearTexturasRefugio(this, () => {
      if (this.vuelta !== vuelta) return;
      espera.destroy();
      if (typeof crearTexturasAdornos === 'function') crearTexturasAdornos(this);
      this.armar();
    });
  }

  armar() {
    const E = REFUGIO_ESCALA;
    this.mundo = this.add.container(0, 0);
    const capa = () => { const c = this.add.container(0, 0); this.mundo.add(c); return c; };
    const imagen = (clave, r) => this.add.image(r[0] * E, r[1] * E, clave).setOrigin(0).setScale(E);

    // La casa: el fondo trae todo en ruinas y encima va el dibujo de la etapa de cada pieza
    this.capaCasa = capa();
    this.capaCasa.add(this.add.image(0, 0, 'rf_casa').setOrigin(0).setScale(E));
    this.lluvias = [];
    const lluvia = (c, x, y, an, al, alfa) => {
      const t = this.add.tileSprite(x * E, y * E, an, al, 'rf_lluvia').setOrigin(0).setScale(E).setAlpha(alfa);
      t.corridaX = x; t.corridaY = y;
      c.add(t);
      this.lluvias.push(t);
      return t;
    };
    this.imagenPieza = {};
    Object.keys(REFUGIO_RECORTES).forEach((k) => {
      this.imagenPieza[k] = imagen('rf_' + (k === 'techo' ? 'techo_1' : k + '_1'), REFUGIO_RECORTES[k]);
      this.capaCasa.add(this.imagenPieza[k]);
    });
    lluvia(this.capaCasa, 0, 0, 480, 82, 0.8);
    lluvia(this.capaCasa, 337, 82, 143, 144, 0.6);
    this.capaClima = capa();
    // Zonas para tocar las piezas
    this.capaZonas = capa();
    Object.keys(PLANO_REFUGIO).forEach((id) => {
      const [x, y, an, al] = PLANO_REFUGIO[id].r;
      const z = this.add.zone(x * E, y * E, an * E, al * E).setOrigin(0).setInteractive({ useHandCursor: true });
      z.on('pointerdown', (p) => this.tocarPieza(id, (p.x - this.mundo.x) / E));
      this.capaZonas.add(z);
    });
    this.capaTrofeos = capa();
    this.capaAdornos = capa();
    this.capaLuces = capa();
    const capaPerro = capa();
    this.capaDelante = capa();
    lluvia(capa(), 337, 156, 143, 90, 0.45);
    this.capaHuecos = capa();
    this.capaObra = capa();
    this.capaMarcas = capa();
    this.marco = this.add.graphics();
    this.mundo.add(this.marco);

    this.ambiente();
    this.perro = new PerroRefugio(this, capaPerro, razaGuardada());

    this.dibujarBase();
    this.refrescar();
    this.teclado();
    this.listo = true;

    // Al entrar: partes de tesoros nuevas (por si se ganaron sin pasar por la pantalla final), o qué hacer
    const nuevas = partesNuevasRefugio();
    if (nuevas.length) this.aviso(nuevas.length === 1 ? 'Parte nueva: ' + nuevas[0].nombre + ' de ' + nuevas[0].adorno : 'Tienes ' + nuevas.length + ' partes de tesoros nuevas. Míralas en Adornar');
    else if (!PIEZAS_REFUGIO.some((p) => etapaPieza(p.id) > 0)) this.aviso('La casona está abandonada. Toca una pieza para arreglarla');
    this.cameras.main.fadeIn(220, 11, 13, 32);
  }

  // Lo que se mueve solo: fuego, humo, vapor. Pocos objetos y siempre los mismos
  ambiente() {
    const E = REFUGIO_ESCALA;
    const fuego = this.fuego = this.add.image(212 * E, 219 * E, 'rf_luz').setScale(5).setTint(0xff7a28).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.35);
    this.capaClima.add(fuego);
    this.tweens.add({ targets: fuego, alpha: 0.5, scale: 5.4, duration: 170, yoyo: true, repeat: -1, repeatDelay: 90 });
    const nube = (x, y, tam, alto, ms, tinte, alfa, demora) => {
      const n = this.add.image(x * E, y * E, 'rf_polvo').setScale(tam).setTint(tinte).setAlpha(0);
      this.capaClima.add(n);
      this.tweens.add({ targets: n, y: (y - alto) * E, x: (x + alto * 0.45) * E, scale: tam * 2.1, alpha: { from: alfa, to: 0 }, duration: ms, delay: demora, repeat: -1 });
      return n;
    };
    [0, 1, 2, 3].forEach((i) => nube(203, 30, 1.6, 26, 3600, 0x8088b0, 0.5, i * 900));
    [0, 1].forEach((i) => nube(226, 187, 0.8, 14, 1900, 0xe8ecf8, 0.4, i * 950));
  }

  // Goteras de las piezas en ruinas y vapor de lo que ya funciona. Se rehace al cambiar una etapa
  climaPiezas() {
    const E = REFUGIO_ESCALA;
    this.goteras = (this.goteras || []).filter((o) => { this.tweens.killTweensOf(o); o.destroy(); return false; });
    const gota = (x, y, al, demora) => {
      const g = this.add.rectangle(x * E, y * E, 2, 6, 0x9cc4ff, 0.9).setAlpha(0);
      this.capaClima.add(g);
      this.goteras.push(g);
      this.tweens.add({ targets: g, y: (y + al) * E, alpha: { from: 1, to: 0.7 }, duration: 520, ease: 'Quad.easeIn', delay: demora, repeat: -1, repeatDelay: 1100 + demora });
    };
    if (etapaPieza('cocina') === 0) { gota(140, 163, 66, 0); gota(178, 163, 60, 640); }
    if (etapaPieza('taller') === 0) { gota(58, 90, 60, 200); gota(70, 86, 64, 500); gota(47, 92, 56, 900); }
    if (etapaPieza('bano') === 0) gota(67, 200, 28, 300);
    const vapor = (x, y, demora) => {
      const n = this.add.image(x * E, y * E, 'rf_polvo').setScale(1.2).setTint(0xf0f4ff).setAlpha(0);
      this.capaClima.add(n);
      this.goteras.push(n);
      this.tweens.add({ targets: n, y: (y - 18) * E, scale: 2.6, alpha: { from: 0.42, to: 0 }, duration: 2300, delay: demora, repeat: -1 });
    };
    if (etapaPieza('cocina') === 3) [0, 760, 1500].forEach((d, i) => vapor(121 + i * 4, 184, d));
    if (etapaPieza('bano') === 3) [0, 900, 1700].forEach((d, i) => vapor(22 + i * 8, 200, d));
  }

  // ---------------- Cosas de siempre en pantalla ----------------

  // Junta los objetos de una parte de la interfaz, para poder quitarlos todos de una vez
  capa(nombre) {
    (this.capas[nombre] || []).forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    return (this.capas[nombre] = []);
  }
  poner(capa, o, prof) { o.setDepth(prof || 10); capa.push(o); return o; }
  texto(capa, x, y, t, tam, color, extra, prof) {
    return this.poner(capa, this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -4, ...extra }), prof);
  }
  boton(capa, x, y, ancho, alto, t, principal, f, tam, prof) {
    const b = botonNoche(this, x, y, ancho, alto, t, principal, f, tam);
    b.objetos.forEach((o) => this.poner(capa, o, prof));
    return b;
  }
  quitarAviso() { if (this.avisoBreveTexto && this.avisoBreveTexto.active) this.avisoBreveTexto.destroy(); }
  aviso(t) { return avisoBreve(this, this.modo === 'adornar' ? 312 : this.scale.width / 2, 120, t); }

  // Arriba: título y huesitos. Abajo: botones
  dibujarBase() {
    const capa = this.capa('base');
    const w = this.scale.width, h = this.scale.height, e = this.e;
    const x0 = 20 + e;
    const adornar = this.modo === 'adornar';
    this.poner(capa, tituloNoche(this, x0, 12 + e / 2, adornar ? 'Adornar' : 'El refugio', 27));
    if (adornar) return;
    const g = this.poner(capa, this.add.graphics());
    const n = this.texto(capa, x0 + 38, 62 + e / 2, huesitosGuardados().toLocaleString('es-CL'), 17, '#ffffff').setOrigin(0, 0.5);
    this.poner(capa, this.add.image(x0 + 20, 62 + e / 2, 'hueso', 0).setScale(1.9));
    const hechas = PIEZAS_REFUGIO.reduce((t, p) => t + etapaPieza(p.id), 0);
    const total = PIEZAS_REFUGIO.reduce((t, p) => t + p.obras.length, 0);
    const sep = x0 + 48 + Math.ceil(n.width);
    this.poner(capa, this.add.image(sep + 20, 62 + e / 2, 'rf_martillo').setScale(1.8));
    const o = this.texto(capa, sep + 36, 62 + e / 2, hechas === total ? 'Casa terminada' : hechas + ' de ' + total + ' obras', 15, hechas === total ? '#8dffb0' : NOCHE_UI.texto).setOrigin(0, 0.5);
    const ancho = sep + 48 + Math.ceil(o.width) - x0;
    panelNoche(g, x0, 46 + e / 2, ancho, 32, false, 0.92);
    g.fillStyle(NOCHE_UI.borde, 1).fillRect(sep + 4, 52 + e / 2, 2, 20);

    if (this.obraAbierta) return; // con el panel abierto, abajo no hay nada que tocar
    const y = h - 28 - e / 2;
    this.boton(capa, x0 + 70, y, 140, 38, 'Adornar', false, () => this.abrirAdornar(), 15);
    this.boton(capa, x0 + 206, y, 108, 38, 'Menú', false, () => this.salir('MenuScene'), 15);
    this.boton(capa, w - 20 - e - 118, y - 2, 236, 44, 'Salir a la noche', true, () => this.salir('PerroScene'), 16);
    leyendaTeclas(this, [['← ↑ ↓ →', 'Pieza'], ['Enter', 'Obra'], ['A N T', 'Atajos']]).forEach((ob) => { ob.x += x0 + 260; ob.y -= 4; this.poner(capa, ob); });
  }

  salir(a) {
    if (this.ocupado) return;
    this.scene.start(a);
  }

  // Vuelve a armar lo que depende del guardado. Se llama solo cuando algo cambia
  refrescar() {
    Object.keys(REFUGIO_RECORTES).forEach((k) => {
      const n = etapaPieza(k === 'techo' ? 'taller' : k);
      const clave = k === 'techo' ? 'rf_techo_' + (n === 3 ? 3 : 1) : 'rf_' + k + '_' + n;
      this.imagenPieza[k].setVisible(n > 0);
      if (n > 0) this.imagenPieza[k].setTexture(clave);
    });
    this.climaPiezas();
    this.dibujarTrofeos();
    this.dibujarAdornos();
    this.dibujarMarcas();
  }

  dibujarAdornos() {
    const E = REFUGIO_ESCALA;
    [this.capaAdornos, this.capaDelante, this.capaLuces].forEach((c) => vaciarContenedor(this, c));
    const puestos = datosRefugio().puestos;
    const orden = { techo: 1, pared: 0, piso: 2, patio: 3 };
    this.adornoEn = {};
    HUECOS_REFUGIO.filter((h) => puestos[h.id] && buscarAdorno(puestos[h.id])).sort((a, b) => orden[a.lugar] - orden[b.lugar]).forEach((h) => {
      const id = puestos[h.id];
      const o = imagenAdorno(this, id).setOrigin(...ORIGEN_ADORNO[h.lugar]);
      const p = lugarAdorno(h, o.displayWidth / E);
      o.setPosition(p.x * E, p.y * E);
      if (h.lugar === 'patio') o.setTint(LUZ_DE_AFUERA[id] ? 0xffdcae : 0xccd4f4); // afuera es de noche
      (h.delante ? this.capaDelante : this.capaAdornos).add(o);
      this.adornoEn[h.id] = o;
      if (this.modo === 'adornar') {
        o.setInteractive({ useHandCursor: true });
        o.on('pointerdown', () => tocarAdornoPuesto(this, id));
      }
      const arte = datosArteAdorno(id);
      const luz = LUZ_DE_AFUERA[id] || (arte && arte.luz);
      if (luz) {
        const l = this.add.image((p.x + luz.x) * E, (p.y + luz.y) * E, 'rf_luz').setScale(luz.r * E / 32).setTint(luz.color).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.55);
        this.capaLuces.add(l);
        this.tweens.add({ targets: l, alpha: 0.45, duration: 1300 + Math.random() * 500, yoyo: true, repeat: -1 });
      }
    });
  }

  // ---------------- Trofeos ----------------

  dibujarTrofeos() {
    const E = REFUGIO_ESCALA;
    const etapa = etapaPieza('trofeos');
    this.capaTrofeos.removeAll(true);
    this.trofeos = [];
    const hayCorona = cuentasRefugio().jefes >= 1;
    if (etapa === 0) return;
    const poner = (clave, x, y, datos, opciones) => {
      const o = this.add.image(Math.round(x * E), Math.round(y * E), clave).setOrigin(0.5, 1).setScale(E);
      const tiene = !opciones || !opciones.falta;
      if (!tiene) o.setTintFill(0x2c0c1c).setAlpha(0.85);
      if (opciones && opciones.corte) o.setCrop(0, 0, o.width, opciones.corte);
      o.setInteractive({ useHandCursor: true });
      const t = { o, ...datos, tiene };
      o.on('pointerdown', () => { if (this.modo === 'casa' && !this.obraAbierta) this.mirarTrofeo(t); else if (this.modo === 'casa') this.cerrarObra(); });
      this.capaTrofeos.add(o);
      this.trofeos.push(t);
      return o;
    };
    const corona = { nombre: 'La corona de ' + NOMBRE_JEFE, frase: '«Todavía le queda un poco de palta.»' };
    if (etapa === 1) { // recién sacados los escombros: lo que tienes espera en cajas
      const lista = coleccionablesQueTienes().map((c) => ['col_' + c.id, c]).concat(hayCorona ? [['rf_corona', corona]] : []);
      const lugares = lista.map((l, i) => ({ l, p: lugarEnCaja(i), atras: i % 6 > 2 ? 0 : 1 })).sort((a, b) => b.atras - a.atras);
      lugares.forEach(({ l, p }) => poner(l[0], p.x, p.y, l[1], { corte: 16 - Math.max(0, p.y - 138) }));
      return;
    }
    lugaresTrofeos().forEach((p, i) => {
      const c = COLECCIONABLES[i];
      if (c) poner('col_' + c.id, p.x, p.y, c, { falta: copiasColeccionable(c.id) === 0 });
    });
    const sinCorona = { nombre: 'Un cojín vacío', frase: 'Aquí va la corona de ' + NOMBRE_JEFE + '. Derrótalo una vez' };
    poner('rf_corona', LUGAR_CORONA.x, LUGAR_CORONA.y, hayCorona ? corona : sinCorona, { falta: !hayCorona });
    if (etapa === 3) { // vidrio de las vitrinas: un reflejo que no tapa los toques
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.1);
      [[214, 83, 18], [266, 83, 18], [240, 103, 17], [300, 103, 17]].forEach(([x, y, al]) => {
        for (let k = 0; k < al; k++) g.fillRect((x + 8 - Math.floor(k / 2)) * E, (y + k) * E, 5 * E, E).fillRect((x + 16 - Math.floor(k / 2)) * E, (y + k) * E, 2 * E, E);
      });
      this.capaTrofeos.add(g);
    }
  }

  // Globo con el nombre y la frase del tesoro
  mirarTrofeo(t) {
    const capa = this.capa('globo');
    this.trofeoVisto = t;
    this.quitarAviso();
    sonidoCartaV2(this, 'hover');
    const m = t.o.getBounds();
    const titulo = t.tiene || !t.id ? t.nombre : 'Falta este tesoro';
    const frase = t.tiene || !t.id ? t.frase : 'Se encuentra en ' + nombreLugarTesoro(t.id) + ', si tienes suerte';
    const g = this.poner(capa, this.add.graphics(), 40);
    const a = this.texto(capa, 0, 0, titulo, 16, NOCHE_UI.titulo, {}, 41);
    const b = this.texto(capa, 0, 0, frase, 14, NOCHE_UI.texto, { wordWrap: { width: 250 } }, 41);
    const an = Math.ceil(Math.max(a.width, b.width)) + 24, al = Math.ceil(a.height + b.height) + 18;
    const x = Phaser.Math.Clamp(Math.round(m.centerX - an / 2), 14 + this.e, this.scale.width - an - 14 - this.e);
    const y = m.top - al - 12 > 8 ? m.top - al - 12 : m.bottom + 12;
    panelNoche(g, x, Math.round(y), an, al, true, 0.97);
    a.setPosition(x + 12, Math.round(y) + 8);
    b.setPosition(x + 12, Math.round(y) + 8 + a.height);
    if (t.tiene) this.tweens.add({ targets: t.o, y: t.o.y - 6, duration: 110, yoyo: true });
    if (this.globoFin) this.globoFin.remove();
    this.globoFin = this.time.delayedCall(4200, () => this.capa('globo'));
  }

  // ---------------- Obras ----------------

  dibujarMarcas() {
    const E = REFUGIO_ESCALA;
    vaciarContenedor(this, this.capaMarcas);
    if (this.modo !== 'casa' || this.obraAbierta) return;
    const cuentas = cuentasRefugio();
    PIEZAS_REFUGIO.forEach((p) => {
      const o = proximaObra(p.id, cuentas);
      if (!o) return;
      const [x, y, an, al] = PLANO_REFUGIO[p.id].r;
      const g = this.add.graphics();
      const c = this.add.container(0, 0, [g]);
      this.capaMarcas.add(c);
      if (!o.lista) { // todavía no: solo un martillo en la esquina
        c.setPosition(x * E + 21, y * E + 24);
        panelNoche(g, -14, -14, 28, 28, false, 0.9);
        c.add(this.add.image(0, 0, 'rf_martillo').setScale(1.8).setTint(0xa9b2dc));
        c.setAlpha(0.92);
        return;
      }
      const t = this.add.text(-22, 0, o.precio.toLocaleString('es-CL'), { fontFamily: FUENTE, fontSize: '17px', color: NOCHE_UI.titulo }).setOrigin(0, 0.5);
      const ancho = Math.ceil(t.width) + 82;
      t.x = -ancho / 2 + 36;
      c.setPosition((x + an / 2) * E, (y + al * 0.62) * E);
      panelNoche(g, -ancho / 2, -17, ancho, 34, true, 0.95);
      g.fillStyle(NOCHE_UI.panelClaro, 1).fillRect(-ancho / 2 + 2, -15, ancho - 4, 30);
      c.add([this.add.image(-ancho / 2 + 20, 0, 'rf_martillo').setScale(2), t, this.add.image(ancho / 2 - 22, 0, 'hueso', 0).setScale(1.9)]);
      this.tweens.add({ targets: c, y: c.y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  enmarcar(id) {
    const E = REFUGIO_ESCALA;
    this.marco.clear();
    if (!id) return;
    const [x, y, an, al] = PLANO_REFUGIO[id].r.map((v) => v * E);
    this.marco.lineStyle(3, NOCHE_UI.ambar, 1).strokeRect(x - 1, y - 1, an + 2, al + 2);
  }

  tocarPieza(id, x) {
    if (!this.listo || this.ocupado) return;
    this.capa('globo');
    if (this.modo === 'adornar') return;
    if (this.obraAbierta === id) { this.cerrarObra(); return; }
    if (this.obraAbierta) this.cerrarObra(true);
    this.foco = id;
    this.perro.ir(x === undefined ? this.centro(id) : x, PLANO_REFUGIO[id].piso);
    if (proximaObra(id)) this.abrirObra(id);
    else { this.enmarcar(null); this.dibujarBase(); this.dibujarMarcas(); }
  }

  centro(id) {
    const [x, , an] = PLANO_REFUGIO[id].r;
    return id === 'living' ? 262 : id === 'trofeos' ? 250 : x + an / 2;
  }

  cerrarObra(seguir) {
    this.obraAbierta = null;
    this.capa('obra');
    this.enmarcar(null);
    if (seguir) return;
    this.dibujarBase();
    this.dibujarMarcas();
  }

  abrirObra(id) {
    const o = proximaObra(id);
    if (!o) return;
    const pieza = buscarPiezaRefugio(id);
    this.obraAbierta = id;
    this.quitarAviso();
    this.enmarcar(id);
    this.dibujarBase();
    this.dibujarMarcas();
    const capa = this.capa('obra');
    const [x, , an] = PLANO_REFUGIO[id].r;
    const ancho = 352;
    const px = (x + an / 2) * REFUGIO_ESCALA < 460 ? this.scale.width - ancho - 24 - this.e : 24 + this.e;
    const fondo = this.poner(capa, this.add.zone(px + ancho / 2, 0, ancho, 10).setInteractive(), 19); // tapa los toques a la casa
    const g = this.poner(capa, this.add.graphics(), 20);
    const tx = px + 18, tw = ancho - 36;
    let y = 0;
    const cosas = [];
    const pon = (ob, dy) => { ob.setDepth(21); cosas.push([ob, dy]); capa.push(ob); return ob; };
    const txt = (dx, dy, t, tam, color, extra) => pon(this.add.text(tx + dx, 0, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -4, ...extra }), dy);

    pon(tituloNoche(this, tx, 0, pieza.nombre, 19), 14);
    txt(0, 44, 'Etapa ' + o.numero + ' de ' + o.de, 14, NOCHE_UI.suave);
    y = 70;
    const nombre = txt(0, y, o.nombre, 20, '#ffffff', { wordWrap: { width: tw } });
    y += nombre.height + 10;
    const lineas = [];
    o.requisitos.forEach((r) => {
      pon(this.add.image(tx + 9, 0, r.listo ? 'rf_check' : 'rf_falta').setScale(1.8), y + 11);
      const t = txt(28, y, r.texto, 15, r.listo ? '#8dffb0' : NOCHE_UI.texto, { wordWrap: { width: tw - 28 } });
      y += t.height + 6;
      const av = txt(tw, y - 5, r.avance, 13, NOCHE_UI.suave).setOrigin(1, 0);
      lineas.push([tx + 28, y, tw - 28 - av.width - 12, r.parte, r.listo]);
      y += 24;
    });
    const linea = y;
    y += 12;
    const cifra = txt(30, y, o.precio.toLocaleString('es-CL'), 21, o.alcanza ? NOCHE_UI.titulo : '#ff9a8a');
    pon(this.add.image(tx + 12, 0, 'hueso', 0).setScale(2.2), y + 14);
    txt(tw, y + 5, o.alcanza ? 'Tienes ' + huesitosGuardados().toLocaleString('es-CL') : 'Te faltan ' + (o.precio - huesitosGuardados()).toLocaleString('es-CL'), 15, o.alcanza ? NOCHE_UI.suave : '#ff9a8a').setOrigin(1, 0);
    y += cifra.height + 14;
    const alto = y + 58;
    const y0 = Math.round(Phaser.Math.Clamp(this.scale.height / 2 - alto / 2 + 20, 96 + this.e / 2, this.scale.height - alto - 20));
    cosas.forEach(([ob, dy]) => { ob.y = y0 + dy; });
    fondo.setPosition(px + ancho / 2, y0 + alto / 2).setSize(ancho, alto);
    fondo.input.hitArea.setSize(ancho, alto);
    panelNoche(g, px, y0, ancho, alto, true, 0.97);
    for (let i = 0; i < o.de; i++) { // las etapas en cuadritos
      const cx = px + ancho - 18 - (o.de - i) * 22 + 4;
      g.fillStyle(i < o.numero - 1 ? NOCHE_UI.verde : i === o.numero - 1 ? NOCHE_UI.ambar : 0x262c55, 1).fillRect(cx, y0 + 50, 16, 8);
    }
    g.fillStyle(0x36407a, 1).fillRect(tx, y0 + linea + 2, tw, 1);
    lineas.forEach(([lx, ly, la, parte, listo]) => barraNoche(g, lx, y0 + ly + 3, la, 8, parte, listo ? NOCHE_UI.verde : NOCHE_UI.ambar));
    const by = y0 + alto - 34;
    if (o.lista) {
      this.boton(capa, tx + 100, by, 200, 42, 'Reparar', true, () => this.reparar(), 18, 22);
      this.boton(capa, px + ancho - 18 - 52, by, 104, 42, 'Cerrar', false, () => this.cerrarObra(), 14, 22);
    } else {
      const falta = !o.cumple ? (o.requisitos.length > 1 ? 'Cumple las hazañas para poder empezar' : 'Cumple la hazaña para poder empezar') : 'Junta huesitos en la noche y vuelve';
      this.texto(capa, tx, by, falta, 14, NOCHE_UI.titulo, { wordWrap: { width: 196 } }, 22).setOrigin(0, 0.5);
      this.boton(capa, px + ancho - 18 - 52, by, 104, 42, 'Cerrar', false, () => this.cerrarObra(), 14, 22);
    }
  }

  // Paga la obra y muestra el cambio: polvo, martillazos y la luz que se enciende
  reparar() {
    const id = this.obraAbierta;
    if (!id || this.ocupado) return;
    if (!hacerObra(id)) return;
    this.cerrarObra(true);
    this.ocupado = true;
    this.dibujarBase();
    this.dibujarMarcas();
    const E = REFUGIO_ESCALA;
    const [x, y, an, al] = PLANO_REFUGIO[id].r.map((v) => v * E);
    const cx = x + an / 2, cy = y + al / 2;
    const azar = Phaser.Math.Between;
    const polvo = (n, fuerza) => {
      for (let i = 0; i < n; i++) {
        const p = this.add.image(azar(x + 12, x + an - 12), azar(y + al * 0.45, y + al - 6), 'rf_polvo').setScale(azar(2, 4)).setAlpha(0.95);
        this.capaObra.add(p);
        this.tweens.add({ targets: p, x: p.x + azar(-30, 30) * fuerza, y: p.y - azar(14, 54) * fuerza, scale: p.scale * 1.9, alpha: 0, duration: azar(500, 950), ease: 'Quad.easeOut', onComplete: () => p.destroy() });
      }
    };
    const martillo = this.add.image(cx + 26, cy + 10, 'rf_martillo').setScale(5).setOrigin(0.45, 0.95).setAngle(40);
    this.capaObra.add(martillo);
    const golpe = (i) => {
      martillo.setPosition(cx + [26, -34, 8][i], cy + [14, 4, 26][i]).setAngle(40).setFlipX(i === 1);
      const g = i === 1 ? 1 : -1;
      martillo.setAngle(-g * 40);
      this.tweens.add({ targets: martillo, angle: g * 38, duration: 110, ease: 'Quad.easeIn', onComplete: () => {
        sonido(this, i === 2 ? 'critico' : 'golpe');
        polvo(9, 1);
        this.tweens.add({ targets: this.mundo, y: 4, duration: 40, yoyo: true, onComplete: () => { this.mundo.y = 0; } });
        for (let k = 0; k < 6; k++) { // chispas
          const s = this.add.rectangle(martillo.x + g * 26, martillo.y - 4, 4, 4, k % 2 ? 0xffe49a : 0xffb356);
          this.capaObra.add(s);
          this.tweens.add({ targets: s, x: s.x + azar(-46, 46), y: s.y - azar(-10, 44), alpha: 0, duration: 330, onComplete: () => s.destroy() });
        }
      } });
    };
    [0, 1, 2].forEach((i) => this.time.delayedCall(80 + i * 250, () => golpe(i)));
    this.time.delayedCall(840, () => {
      martillo.destroy();
      polvo(22, 1.6);
      const tapa = this.add.rectangle(cx, cy, an, al, 0xe8d8bc, 0.95);
      this.capaObra.add(tapa);
      this.refrescar();
      this.capaMarcas.setVisible(false);
      this.tweens.add({ targets: tapa, alpha: 0, duration: 520, onComplete: () => tapa.destroy() });
      // La luz parpadea y queda encendida
      const luz = this.add.image(cx, y + al * 0.3, 'rf_luz').setScale(an / 60).setTint(0xffc880).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
      this.capaObra.add(luz);
      this.tweens.chain({ targets: luz, tweens: [{ alpha: 0.7, duration: 60, delay: 260 }, { alpha: 0.1, duration: 70 }, { alpha: 0.95, duration: 80 }, { alpha: 0, duration: 900 }], onComplete: () => luz.destroy() });
      sonido(this, 'logro');
      this.perro.quietoMs = 0;
      this.perro.levantar();
      this.perro.saltar(3);
      const n = etapaPieza(id);
      const pieza = buscarPiezaRefugio(id);
      const abre = n === 2 && HUECOS_REFUGIO.some((h) => h.pieza === id);
      this.aviso(n >= pieza.obras.length ? '¡' + pieza.nombre + ': quedó como nueva!' : pieza.obras[n - 1].nombre + ': ¡listo!' + (abre ? ' Ya puedes adornar esta pieza' : ''));
      this.perro.ir(this.centro(id), PLANO_REFUGIO[id].piso);
    });
    this.time.delayedCall(1500, () => {
      this.ocupado = false;
      this.capaMarcas.setVisible(true);
      this.dibujarBase();
    });
  }

  // ---------------- Adornar (src/refugio_tienda.js) ----------------

  abrirAdornar() {
    if (this.ocupado) return;
    if (this.obraAbierta) this.cerrarObra(true);
    this.capa('globo');
    entrarAdornar(this);
  }

  // ---------------- Teclado y movimiento ----------------

  teclado() {
    const k = this.input.keyboard;
    const flecha = (dx, dy) => (ev) => {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (this.ocupado) return;
      if (this.modo === 'adornar') moverTienda(this, dx, dy);
      else this.moverFoco(dx, dy);
    };
    k.on('keydown-LEFT', flecha(-1, 0));
    k.on('keydown-RIGHT', flecha(1, 0));
    k.on('keydown-UP', flecha(0, -1));
    k.on('keydown-DOWN', flecha(0, 1));
    const aceptar = (ev) => {
      if (ev.repeat || this.ocupado) return;
      if (this.modo === 'adornar') { aceptarTienda(this); return; }
      if (this.obraAbierta) { const o = proximaObra(this.obraAbierta); if (o && o.lista) this.reparar(); else this.cerrarObra(); return; }
      const id = this.foco || 'living';
      if (proximaObra(id)) this.abrirObra(id);
      else this.aviso(id === 'living' ? 'El living siempre está bueno. Adórnalo a tu gusto' : buscarPiezaRefugio(id).nombre + ': ya está terminada');
    };
    k.on('keydown-ENTER', aceptar);
    k.on('keydown-SPACE', aceptar);
    k.on('keydown-A', (ev) => { if (!ev.repeat && this.modo === 'casa') this.abrirAdornar(); });
    k.on('keydown-N', (ev) => { if (!ev.repeat && this.modo === 'casa') this.salir('PerroScene'); });
    k.on('keydown-P', (ev) => { if (!ev.repeat && this.modo === 'casa') this.perro.acariciar(); });
    k.on('keydown-T', () => {
      if (this.modo !== 'casa' || this.obraAbierta || !this.trofeos.length) return;
      this.mirarTrofeo(this.trofeos[(this.trofeos.indexOf(this.trofeoVisto) + 1) % this.trofeos.length]);
    });
    k.on('keydown-Q', () => { if (this.modo === 'adornar') cambiarPestana(this, -1); });
    k.on('keydown-E', () => { if (this.modo === 'adornar') cambiarPestana(this, 1); });
    k.on('keydown-G', () => { if (this.modo === 'adornar') guardarAdornoElegido(this); });
    k.on('keydown-ESC', (ev) => {
      if (ev.repeat || this.ocupado) return;
      if (this.modo === 'adornar') volverTienda(this);
      else if (this.obraAbierta) this.cerrarObra();
      else this.salir('MenuScene');
    });
  }

  moverFoco(dx, dy) {
    if (this.obraAbierta) this.cerrarObra(true);
    const id = this.foco || 'living';
    let f = GRILLA_REFUGIO.findIndex((fila) => fila.includes(id));
    let c = GRILLA_REFUGIO[f].indexOf(id);
    if (id === 'patio' && dy) f = 1;
    f = Phaser.Math.Clamp(f + dy, 0, 1);
    c = Phaser.Math.Clamp(c + dx, 0, 3);
    if (GRILLA_REFUGIO[f][c] === id && !this.foco) return;
    this.foco = GRILLA_REFUGIO[f][c];
    sonidoCartaV2(this, 'hover');
    this.enmarcar(this.foco);
    this.dibujarBase();
    this.dibujarMarcas();
    this.perro.ir(this.centro(this.foco), PLANO_REFUGIO[this.foco].piso);
  }

  update(time, delta) {
    if (!this.listo) return;
    const y = -((time * 0.2) % 128), x = (time * 0.056) % 128;
    this.lluvias.forEach((t) => t.setTilePosition(Math.round(t.corridaX + x), Math.round(t.corridaY + y)));
    this.perro.update(delta);
  }
}

// Dónde se encuentra un tesoro: 'la plaza', 'la terminal' o 'la feria'
function nombreLugarTesoro(id) {
  const m = mapaDeColeccionable(id);
  return m ? buscarMapa(m).lugar : 'cualquier lugar';
}
