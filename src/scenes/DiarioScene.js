// Desafío del día (v0.75): el perro, el lugar, las dos reglas, el objetivo y el premio de hoy.
// Enter o Espacio para jugar, Esc para volver. La lógica está en src/diario.js

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

class DiarioScene extends Phaser.Scene {
  constructor() {
    super('DiarioScene');
  }

  create() {
    musicaMenu(this);
    const w = this.scale.width;
    const h = this.scale.height;
    const e = margenExtra();
    this.empezando = false;
    crearSprites(this);
    this.anims.resumeAll();

    const hoy = desafioDelDia();
    this.dia = hoy.dia;
    const cumplido = diarioCumplidoHoy();
    const racha = rachaDiario();
    const mapa = buscarMapa(hoy.mapa);
    const raza = RAZAS.find((r) => r.id === hoy.raza);

    fondoNoche(this, hoy.mapa, 0.42);
    sombraLateral(this, 'der', 640);
    const x0 = 34 + e;
    const texto = (x, y, t, tam, color, extra) => this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -3, ...extra });

    const [, mes, dia] = hoy.dia.split('-').map(Number);
    tituloNoche(this, x0, 20 + e / 2, 'Desafío del día', 30);
    this.textoFecha = texto(x0, 60 + e / 2, '', 16, NOCHE_UI.texto, { stroke: '#0b0d20', strokeThickness: 4 });
    this.fecha = dia + ' de ' + MESES[mes - 1];

    // Izquierda: el perro de hoy bajo la luz
    const cx = 190 + e;
    const luz = this.add.graphics();
    [[130, 0.07], [90, 0.09], [52, 0.1]].forEach(([r, a]) => {
      luz.fillStyle(0xffcf8a, a).fillTriangle(cx, -60, cx - r, 400, cx + r, 400).fillEllipse(cx, 400, r * 2.2, r * 0.42);
    });
    perroGrande(this, cx, 402, hoy.raza, 6, true);
    tituloNoche(this, cx, 424, raza.nombre, 20).setOrigin(0.5, 0);
    texto(cx, 452, 'en ' + mapa.nombre, 16, NOCHE_UI.texto, { stroke: '#0b0d20', strokeThickness: 4 }).setOrigin(0.5, 0);

    // Derecha: reglas, objetivo y premio
    const px = 384 + e / 2;
    const pw = w - px - 34 - e;
    const py = 96 + e / 2;
    const fondo = this.add.graphics();
    const g = this.add.graphics();
    const xi = px + 20;
    const ancho = pw - 40;
    let y = py + 14;
    hoy.reglas.forEach((r) => {
      tituloNoche(this, xi, y, r.nombre, 17);
      y += 27 + texto(xi, y + 25, r.texto, 16, NOCHE_UI.texto, { wordWrap: { width: ancho } }).height + 10;
    });
    g.fillStyle(0x36407a, 1).fillRect(xi, y, ancho, 1);
    y += 12;
    texto(xi, y, 'Objetivo', 15, NOCHE_UI.suave);
    texto(xi, y + 19, hoy.objetivo.texto(hoy.meta), 22, '#ffffff');
    // Premio (con la racha que tendrías hoy)
    const xd = px + pw - 20;
    texto(xd, y, cumplido ? 'Ganado hoy' : 'Premio', 15, NOCHE_UI.suave).setOrigin(1, 0);
    const premio = texto(xd, y + 19, '+' + premioDiario(cumplido ? racha : racha + 1), 22, cumplido ? '#8dffb0' : NOCHE_UI.titulo).setOrigin(1, 0);
    this.add.image(xd - premio.width - 20, y + 33, 'hueso', 0).setScale(2.2);
    y += 60;

    // Racha: siete días
    g.fillStyle(0x36407a, 1).fillRect(xi, y, ancho, 1);
    y += 10;
    const llenos = racha === 0 ? 0 : ((racha - 1) % 7) + 1;
    texto(xi, y + 4, racha === 0 ? 'Empieza tu racha hoy' : racha === 1 ? '1 día seguido' : racha + ' días seguidos', 15, racha ? NOCHE_UI.titulo : NOCHE_UI.suave);
    for (let i = 0; i < 7; i++) {
      const bx = xd - 7 * 30 + 4 + i * 30;
      const lleno = i < llenos;
      g.fillStyle(NOCHE_UI.tinta, 1).fillRect(bx - 2, y, 28, 28);
      g.fillStyle(lleno ? NOCHE_UI.ambar : 0x36407a, 1).fillRect(bx, y + 2, 24, 24);
      if (!lleno) g.fillStyle(NOCHE_UI.panel, 1).fillRect(bx + 2, y + 4, 20, 20);
      else this.add.image(bx + 12, y + 14, 'hueso', 0).setScale(1.6).setTintFill(0x4a240c);
    }

    y += 44; // fin del panel
    panelNoche(fondo, px, py, pw, y - py, true, 0.93);
    texto(px, y + 12, cumplido ? 'Ya lo cumpliste hoy. Puedes repetirlo, sin premio.' : 'De a uno. No va al ranking; las noches y los tesoros sí cuentan.', 14, NOCHE_UI.suave, { wordWrap: { width: pw - 250 } });
    this.boton = botonNoche(this, w - 34 - e - 110, h - 66 - e / 2, 220, 54, cumplido ? 'Repetir' : '¡A jugar!', true, () => this.jugar(), 21);
    if (modoTactil()) botonNoche(this, x0 + 60, h - 40 - e / 2, 120, 40, 'Volver', false, () => this.scene.start('MenuScene'), 14);
    leyendaTeclas(this, [['Enter', 'Jugar'], ['Esc', 'Volver']]);

    const teclado = this.input.keyboard;
    ['ENTER', 'SPACE'].forEach((k) => teclado.on('keydown-' + k, (ev) => { if (!ev.repeat) this.jugar(); }));
    ['ESC', 'D'].forEach((k) => teclado.on('keydown-' + k, (ev) => { if (!ev.repeat && !this.empezando) this.scene.start('MenuScene'); }));
    this.pintarFecha();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.pintarFecha() });
  }

  // "22 de diciembre. El próximo llega en 7 h 12 min". A medianoche se dibuja el nuevo.
  pintarFecha() {
    if (hoyDiario() !== this.dia && !this.empezando) { this.scene.restart(); return; }
    const min = Math.ceil(msHastaManana() / 60000);
    const falta = min >= 60 ? Math.floor(min / 60) + ' h ' + (min % 60) + ' min' : min + ' min';
    this.textoFecha.setText(this.fecha + '. El próximo llega en ' + falta);
  }

  jugar() {
    if (this.empezando) return;
    this.empezando = true;
    sonidoCartaV2(this, 'elegir');
    this.cameras.main.fadeOut(300, 0, 0, 0);
    this.time.delayedCall(320, () => this.scene.start('GameScene', { diario: true }));
  }
}
