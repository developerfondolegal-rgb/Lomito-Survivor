// Logros (v0.75): 12 por página, con su avance y su premio en huesitos.
// ← → cambia de página, Esc vuelve. La lista y las cuentas están en src/logros.js

class LogrosScene extends Phaser.Scene {
  constructor() {
    super('LogrosScene');
  }

  create() {
    musicaMenu(this);
    crearSprites(this);
    crearSpritesNuevos(this);
    crearSpritesRazas(this);
    crearTexturasObjetos(this);
    crearTexturasColeccionables(this);
    this.anims.resumeAll();
    fondoNoche(this, 'barrio', 0.28);

    this.pagina = this.pagina || 0;
    this.capa = [];
    const e = margenExtra();
    const h = this.scale.height;
    const teclado = this.input.keyboard;
    ['LEFT', 'A', 'Q'].forEach((k) => teclado.on('keydown-' + k, () => this.cambiar(-1)));
    ['RIGHT', 'D', 'E'].forEach((k) => teclado.on('keydown-' + k, () => this.cambiar(1)));
    ['ESC', 'O'].forEach((k) => teclado.on('keydown-' + k, (ev) => { if (!ev.repeat) this.scene.start('MenuScene'); }));
    if (modoTactil()) botonNoche(this, 34 + e + 60, h - 36 - e / 2, 120, 40, 'Volver', false, () => this.scene.start('MenuScene'), 14);
    leyendaTeclas(this, [['← →', 'Cambiar página'], ['Esc', 'Volver']]);
    this.dibujar();
  }

  cambiar(paso) {
    const n = Math.ceil(LOGROS.length / 12);
    this.pagina = (this.pagina + paso + n) % n;
    sonidoCartaV2(this, 'hover');
    this.dibujar();
  }

  dibujar() {
    this.capa.forEach((o) => o.destroy());
    const capa = this.capa = [];
    const w = this.scale.width;
    const e = margenExtra();
    const x0 = 34 + e;
    const y0 = 88 + e / 2;
    const poner = (o) => { capa.push(o); return o; };
    const texto = (x, y, t, tam, color, extra) => poner(this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -4, ...extra }));
    const logrados = datosLogros().logrados;
    const cuentas = cuentasLogros(null);
    const hechos = LOGROS.filter((l) => logrados[l.id]);

    poner(tituloNoche(this, x0, 16 + e / 2, 'Logros', 28));
    texto(x0, 54 + e / 2, hechos.length + ' de ' + LOGROS.length + '. Has ganado ' + hechos.reduce((t, l) => t + l.premio, 0) + ' huesitos', 16, NOCHE_UI.suave);
    const paginas = Math.ceil(LOGROS.length / 12);
    capa.push(...botonNoche(this, w - 34 - e - 130, 42 + e / 2, 44, 40, '<', false, () => this.cambiar(-1), 18).objetos);
    capa.push(...botonNoche(this, w - 34 - e - 22, 42 + e / 2, 44, 40, '>', false, () => this.cambiar(1), 18).objetos);
    texto(w - 34 - e - 76, 42 + e / 2, (this.pagina + 1) + ' / ' + paginas, 17, NOCHE_UI.texto).setOrigin(0.5);

    const g = poner(this.add.graphics());
    const sep = 12;
    const ancho = (w - 2 * x0 - 2 * sep) / 3;
    const alto = modoTactil() ? 84 : 88; // en celular, espacio para el botón Volver
    LOGROS.slice(this.pagina * 12, this.pagina * 12 + 12).forEach((l, i) => {
      const x = x0 + (i % 3) * (ancho + sep);
      const y = y0 + Math.floor(i / 3) * (alto + (modoTactil() ? 9 : 11));
      const listo = !!logrados[l.id];
      panelNoche(g, x, y, ancho, alto, listo, 0.93);

      // Dibujo (en silueta hasta lograrlo)
      g.fillStyle(listo ? 0x4a2f14 : 0x1b2148, 1).fillRect(x + 9, y + 9, 56, 56);
      const clave = l.icono.startsWith('raza:') ? claveSpriteRaza(l.icono.slice(5)) : l.icono;
      if (clave && this.textures.exists(clave)) {
        const s = poner(this.add.image(x + 37, y + 37, clave, 0));
        s.setScale(Math.min(50 / s.height, 50 / s.width));
        if (!listo) s.setTintFill(0x4a568f);
      }

      const xt = x + 74;
      const at = ancho - 74 - 10;
      const nombre = texto(xt, y + 6, l.nombre, 16, listo ? NOCHE_UI.titulo : NOCHE_UI.texto);
      if (nombre.width > at) nombre.setScale(at / nombre.width, 1);
      texto(xt, y + 26, l.texto, 13, NOCHE_UI.suave, { wordWrap: { width: at } });

      // Avance y premio
      const lleva = listo ? l.meta : Math.min(l.meta, l.valor(cuentas));
      const n = (v) => (l.segundos ? Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0') : v.toLocaleString('es-CL'));
      const premio = texto(x + ancho - 10, y + alto - 5, '+' + l.premio, 14, listo ? '#8dffb0' : NOCHE_UI.titulo).setOrigin(1, 1);
      poner(this.add.image(premio.x - premio.width - 12, y + alto - 14, 'hueso', 0).setScale(1.4));
      if (listo) texto(xt, y + alto - 5, 'Logrado', 13, '#8dffb0').setOrigin(0, 1);
      else {
        const cifra = texto(xt, y + alto - 5, n(lleva) + ' / ' + n(l.meta), 12, NOCHE_UI.texto).setOrigin(0, 1);
        const bx = xt + cifra.width + 10;
        barraNoche(g, bx, y + alto - 17, Math.max(20, premio.x - premio.width - 30 - bx), 6, lleva / l.meta, NOCHE_UI.ambar);
      }
    });
  }
}
