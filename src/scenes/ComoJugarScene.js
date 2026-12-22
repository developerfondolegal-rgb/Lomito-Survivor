// ===============================================================
//  CÓMO JUGAR: guía para consultar, con dibujos animados del propio juego.
//  Se abre desde el menú (botón "Cómo jugar" o tecla I). A jugar se aprende en la
//  primera partida, con los consejos de src/tutorial.js: esto es para mirar después.
//
//  Seis secciones (GUIA_SECCIONES): controles, la noche, razas, enemigos, cartas y entre partidas.
//  PC: Q y E o los números cambian de sección, las flechas miran dentro de la sección,
//  Enter juega y Esc vuelve. Celular: se toca la pestaña o se desliza el dedo.
//
//  Los números salen de src/config.js. Las listas (razas, enemigos, fusiones, evoluciones) salen
//  de sus archivos: si agregas uno, aparece solo. Para darle un consejo propio, agrégalo en
//  GUIA_RAZAS o en GUIA_ENEMIGOS; si no tiene, se usa su descripción.
// ===============================================================

const GUIA_SECCIONES = [
  { id: 'controles', nombre: 'Controles' },
  { id: 'noche', nombre: 'La noche' },
  { id: 'razas', nombre: 'Razas' },
  { id: 'enemigos', nombre: 'Enemigos' },
  { id: 'cartas', nombre: 'Cartas' },
  { id: 'entre', nombre: 'Entre partidas' }
];

// Una frase por raza. tecla: la que usa su poder (sin tecla = pasivo). boton: el del celular
const GUIA_RAZAS = {
  quiltro: { frase: () => 'Equilibrado. Se cura de a poco.' },
  pitbull: { frase: (c) => 'Mucha vida, pero lento. Cada ' + segundosGuia(c.PODER_ESPERA_MS) + ' su mordida aturde.' },
  galgo: { tecla: 'Espacio', boton: 'SPRINT', frase: () => 'Rapidísimo y frágil. Esquiva con su Sprint, más largo.' },
  beagle: { frase: () => 'Atrae huesos de lejos y marca a los que no se ven.' },
  chowchow: { tecla: 'Espacio', boton: 'RUGIR', frase: () => 'Lento y duro. Su rugido espanta.' + enTactil('', ' Esquiva con Q (P2: Retroceso).') },
  grandanes: { frase: () => 'Gigante, fácil de golpear. Su sombra frena a los de adelante.' },
  sharpei: { tecla: 'Espacio', boton: 'SACUDIR', frase: () => 'Guarda golpes en sus arrugas y los devuelve al sacudirse.' + enTactil('', ' Esquiva con Q (P2: Retroceso).') }
};

// que: lo que hace. consejo: cómo enfrentarlo
const GUIA_ENEMIGOS = {
  rival: { que: 'Te persigue sin parar.', consejo: 'Muévete en círculos y deja que tu perro muerda.' },
  manada: { que: 'Perritos rápidos y débiles, en grupo.', consejo: 'No dejes que te rodeen: júntalos a un lado.' },
  borracho: { que: 'Camina en zigzag. Tira botellas de lejos y pega botellazos de cerca.', consejo: 'Muévete cuando levante la botella.' },
  drogadicto: { que: 'Se detiene, avisa con una línea y embiste.', consejo: 'Sal de la línea antes de que parta.' },
  paloma: { que: 'Bandada que revolotea y picotea.', consejo: 'Aguantan poco: deja que se acerquen.' },
  auxiliar: { que: 'Grita "¡viene, viene!" y embiste lejos y fuerte.', consejo: 'Cuando grite, hazte a un lado.' },
  bravo: { que: 'Más grande, rápido y fuerte que el rival.', consejo: 'Guarda la esquiva para él.' },
  monaEnemiga: { que: 'Se frena, abre la boca y se lanza.', consejo: 'Aléjate cuando abra la boca.' },
  limpiavidrios: { que: 'Su agua jabonosa te deja lento. De cerca, escobillazo.', consejo: 'No te quedes quieto: esquiva el agua.' },
  perroJabon: { que: 'Si el agua te moja, te embiste. Sin su dueño se enoja.', consejo: 'Mantente seco y muérdelo primero.' },
  malandra: { que: 'Corta en arco con su cuchilla.', consejo: 'Aléjate cuando brille el filo.' },
  perroMalandra: { que: 'Embiste cuando su dueño corta. Sin él se enoja.', consejo: 'Sepáralos: ataca cuando esté solo.' },
  personalPerrera: { que: 'Te deja quieto con la red y llama a la manada.', consejo: 'Esquiva la red y derrótalo pronto.' },
  tripaseca: { que: 'Te agarra con el brazo largo o cruza estirándose.', consejo: 'Muévete hacia los lados, nunca en línea recta.' },
  pitbullPandilla: { que: 'Llegan de a 3 a 5 y te rodean antes de morder.', consejo: 'Escapa antes de que cierren el círculo.' },
  gatoCallejero: { que: 'Rápido y frágil. Se agacha y salta hacia ti.', consejo: 'Si se agacha, cambia de dirección.' },
  careSapo: { que: 'Bofetada, patada y porra. Su silbato te asusta: no puedes morder.', consejo: 'Con el silbato, corre. Y no pises la nube verde.' },
  jefeBorracho: { que: 'Botellazo de cerca, botellas de lejos y un eructo. A media vida se enfurece.', consejo: 'Rodéalo y no pises la nube verde.' },
  gatoCapo: { que: 'Zarpazos, llama a su pandilla y da un panzazo.', consejo: 'Sal del círculo rojo antes del panzazo.' },
  senora: { que: 'Da carterazos en arco. Va con su perrito.', consejo: 'Hazte a un lado cuando levante la cartera.' },
  perroSenora: { que: 'Embiste cuando ella pega. Sin su dueña se enoja.', consejo: 'Vigila a la señora: él ataca con ella.' },
  jefe: { que: 'Embiste y aúlla para llamar a su manada. A media vida se enfurece.', consejo: 'Sal de la franja roja y muérdelo cuando quede cansado.' }
};

// Fusiones y evoluciones en pocas palabras (sin frase aquí, se usa la de siempre)
const GUIA_FUSIONES = {
  frenesi: 'Mordida muy rápida, a 2 enemigos a la vez',
  aullido: 'Ladrido más grande que los hace huir',
  estampida: 'Dejas un rastro de huellas que daña',
  cuero: 'Tras un golpe, recibes la mitad de daño',
  rebote: 'La mordida rebota a otros cercanos',
  sacudida: 'Sujeta, sacude y daña en área',
  embestida: 'Tu Sprint daña y aparta a todos',
  marca: 'Los marcados reciben más daño'
};

// "4,5 s"
function segundosGuia(ms) { return String(Math.round(ms / 100) / 10).replace('.', ',') + ' s'; }

// Hora del reloj en que llega el Jefe (por ejemplo "05:12")
function horaJefeTutorial() {
  return horaDeLaNoche(Math.min(CONFIG.JEFE.MINUTO * 60000, duracionNocheMs()));
}

// Enemigos de la guía: primero los de siempre, después los mini jefes y al final el Jefe
function enemigosGuia() {
  const mini = (id) => id === 'tripaseca' || !!CONFIG.ENEMIGOS[id].MINIJEFE;
  const lista = ENEMIGOS.filter((x) => CONFIG.ENEMIGOS[x.id]).map((x) => {
    const cfg = CONFIG.ENEMIGOS[x.id];
    // Los mini jefes llegan como evento: su hora está en otra sección de config
    const evento = x.id === 'tripaseca' ? CONFIG.TRIPA_SECA : (CONFIG.MINIJEFES || {})[x.id];
    const dueno = Object.keys(CONFIG.ENEMIGOS).find((id) => CONFIG.ENEMIGOS[id].ACOMPANANTE === x.id);
    const de = evento || CONFIG.ENEMIGOS[dueno] || cfg;
    return {
      id: x.id, nombre: x.nombre, clave: cfg.SPRITE || x.id, mini: mini(x.id),
      desde: de.DESDE_SEGUNDOS || 0, mapas: de.MAPAS || null,
      que: (GUIA_ENEMIGOS[x.id] || {}).que || x.descripcion, consejo: (GUIA_ENEMIGOS[x.id] || {}).consejo
    };
  });
  lista.sort((a, b) => a.mini - b.mini || a.desde - b.desde);
  lista.push({ id: 'jefe', nombre: NOMBRE_JEFE, clave: SPRITE_JEFE, mini: true, jefe: true, desde: CONFIG.JEFE.MINUTO * 60, mapas: null, ...GUIA_ENEMIGOS.jefe });
  return lista;
}

class ComoJugarScene extends Phaser.Scene {
  constructor() {
    super('ComoJugarScene');
  }

  create() {
    musicaMenu(this);
    crearSprites(this);
    crearSpritesNuevos(this);
    crearSpritesRazas(this);
    crearTexturasComunes(this); // sopaipilla y pan
    crearTexturasObjetos(this);
    crearTexturasColeccionables(this);
    crearTexturasTerminalNueva(this); // los buses
    if (!this.textures.exists('auto_curao')) crearTexturaPixel(this, 'auto_curao', ITEMS_NUEVOS.auto_curao);
    this.anims.resumeAll();
    this.tactil = modoTactil();
    this.seccion = this.seccion || 0;
    this.enemigoElegido = this.enemigoElegido || 0;
    this.capa = [];
    this.animaciones = [];
    this.saliendo = false;

    fondoNoche(this, 'plaza', 0.2);
    const w = this.scale.width;
    const h = this.scale.height;
    const e = margenExtra();
    this.x0 = 34 + e;
    this.ancho = w - 2 * this.x0;
    const yPie = this.tactil ? h - 34 - e / 2 : h - 29;
    tituloNoche(this, this.x0, 12 + e / 2, 'Cómo jugar', 28);
    this.crearPestanas(54 + e / 2, this.tactil ? 36 : 30);
    this.y0 = 54 + e / 2 + (this.tactil ? 36 : 30) + 14;
    this.y1 = yPie - (this.tactil ? 28 : 29);

    botonNoche(this, w - this.x0 - 88, yPie, 176, this.tactil ? 40 : 36, '¡A jugar!', true, () => this.salir('PerroScene'), 17);
    if (this.tactil) botonNoche(this, this.x0 + 60, yPie, 120, 40, 'Volver', false, () => this.salir('MenuScene'), 14);
    leyendaTeclas(this, [['Q  E', 'Sección'], ['← → ↑ ↓', 'Mirar'], ['Enter', 'Jugar'], ['Esc', 'Volver']]);

    const k = this.input.keyboard;
    k.on('keydown-Q', () => this.cambiar(-1));
    k.on('keydown-E', () => this.cambiar(1));
    k.on('keydown-LEFT', () => this.mirar(-1, 0));
    k.on('keydown-RIGHT', () => this.mirar(1, 0));
    k.on('keydown-UP', () => this.mirar(0, -1));
    k.on('keydown-DOWN', () => this.mirar(0, 1));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX'].forEach((t, i) => k.on('keydown-' + t, () => this.ir(i)));
    k.on('keydown-ENTER', (ev) => { if (!ev.repeat) this.salir('PerroScene'); });
    ['ESC', 'I'].forEach((t) => k.on('keydown-' + t, (ev) => { if (!ev.repeat) this.salir('MenuScene'); }));
    // Deslizar el dedo también cambia de sección
    this.input.on('pointerup', (p) => {
      const dx = p.upX - p.downX;
      if (p.wasTouch && Math.abs(dx) > 90 && Math.abs(p.upY - p.downY) < 60) this.cambiar(dx < 0 ? 1 : -1);
    });

    this.dibujar();
    this.cameras.main.fadeIn(200, 0, 0, 0);
  }

  update(t) {
    this.animaciones.forEach((f) => f(t));
  }

  salir(escena) {
    if (this.saliendo) return;
    this.saliendo = true;
    this.cameras.main.fadeOut(160, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start(escena));
  }

  cambiar(paso) {
    this.ir((this.seccion + paso + GUIA_SECCIONES.length) % GUIA_SECCIONES.length);
  }

  ir(i) {
    if (i === this.seccion || this.saliendo) return;
    this.seccion = i;
    sonidoCartaV2(this, 'hover');
    this.dibujar();
  }

  // Flechas: en Enemigos recorren la lista; en las demás, izquierda y derecha cambian de sección
  mirar(dx, dy) {
    if (GUIA_SECCIONES[this.seccion].id !== 'enemigos') { if (dx) this.cambiar(dx); return; }
    const actual = this.casillas[this.enemigoElegido];
    let mejor = -1;
    let menor = Infinity;
    this.casillas.forEach((c, i) => {
      const ax = c.x - actual.x;
      const ay = c.y - actual.y;
      const adelante = dx ? ax * dx : ay * dy;
      if (adelante < 10) return;
      const d = adelante + Math.abs(dx ? ay : ax) * (dx ? 20 : 3); // hacia los lados no cambia de fila
      if (d < menor) { menor = d; mejor = i; }
    });
    if (dx && (mejor < 0 || Math.abs(this.casillas[mejor].y - actual.y) > 10)) { // al final de la fila, sigue en la otra
      mejor = (this.enemigoElegido + dx + this.casillas.length) % this.casillas.length;
    }
    if (mejor >= 0) this.elegirEnemigo(mejor);
  }

  // ---------------- Piezas ----------------

  crearPestanas(y, alto) {
    const sep = 6;
    const ancho = (this.ancho - sep * (GUIA_SECCIONES.length - 1)) / GUIA_SECCIONES.length;
    const g = this.add.graphics();
    const textos = GUIA_SECCIONES.map((s, i) => {
      const x = this.x0 + i * (ancho + sep);
      const t = this.add.text(x + ancho / 2, y + alto / 2, s.nombre, { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.suave }).setOrigin(0.5);
      if (t.width > ancho - 10) t.setScale((ancho - 10) / t.width);
      const zona = this.add.zone(x + ancho / 2, y + alto / 2, ancho + sep, alto + 10).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => this.ir(i));
      zona.on('pointerover', () => { if (i !== this.seccion) t.setColor(NOCHE_UI.texto); });
      zona.on('pointerout', () => { if (i !== this.seccion) t.setColor(NOCHE_UI.suave); });
      return t;
    });
    this.pintarPestanas = () => {
      g.clear();
      g.fillStyle(NOCHE_UI.borde, 1).fillRect(this.x0, y + alto, this.ancho, 2);
      textos.forEach((t, i) => {
        const x = this.x0 + i * (ancho + sep);
        const si = i === this.seccion;
        g.fillStyle(si ? NOCHE_UI.panelClaro : 0x10142e, si ? 1 : 0.85).fillRect(x, y, ancho, alto);
        if (si) g.fillStyle(NOCHE_UI.ambar, 1).fillRect(x, y + alto - 1, ancho, 4);
        t.setColor(si ? NOCHE_UI.titulo : NOCHE_UI.suave);
      });
    };
  }

  poner(o) { this.capa.push(o); return o; }

  // Texto de la sección. maxAncho: corta en líneas. maxAlto: si se pasa, se achica
  texto(x, y, t, tam, color, maxAncho, maxAlto) {
    const o = this.poner(this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color: color || NOCHE_UI.texto, lineSpacing: -3 }));
    if (maxAncho) o.setWordWrapWidth(maxAncho);
    for (let n = tam - 1; maxAlto && o.height > maxAlto && n >= 11; n--) o.setFontSize(n + 'px');
    return o;
  }

  // Una línea que nunca se sale del ancho
  linea(x, y, t, tam, color, maxAncho) {
    const o = this.texto(x, y, t, tam, color);
    if (o.width > maxAncho) o.setScale(maxAncho / o.width, 1);
    return o;
  }

  // Ventana con suelo mojado de noche; lo que se agrega adentro no se sale. (0, 0) = su esquina
  ventana(x, y, ancho, alto, tono) {
    const g = this.poner(this.add.graphics());
    g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 3, y - 3, ancho + 6, alto + 6);
    g.fillStyle(NOCHE_UI.borde, 1).fillRect(x - 1, y - 1, ancho + 2, alto + 2);
    const cont = this.poner(this.add.container(x, y));
    const forma = this.poner(this.make.graphics({ add: false }));
    forma.fillStyle(0xffffff, 1).fillRect(x, y, ancho, alto);
    cont.setMask(forma.createGeometryMask());
    cont.add(this.add.image(0, 0, sueloGuia(this, Math.ceil(ancho), Math.ceil(alto), tono)).setOrigin(0));
    return cont;
  }

  // Personaje de "alto" píxeles parado en (x, y)
  bicho(cont, x, y, clave, alto, anim) {
    const s = this.add.sprite(x, y, clave, 0).setOrigin(0.5, 0.94);
    s.setScale(alto / s.height);
    s.mover = (nombre) => { if (this.anims.exists(clave + '_' + nombre)) s.play(clave + '_' + nombre, true); };
    s.mover(anim || 'idle');
    if (!cont) return this.poner(s);
    // Sombra en el suelo, que lo sigue
    const sombra = this.add.ellipse(x, y, alto * 0.62, alto * 0.16, 0x05060f, 0.45);
    cont.add([sombra, s]);
    this.animaciones.push(() => sombra.setPosition(s.x, s.y - 1).setVisible(s.visible && !s.rotation).setAlpha(s.alpha));
    return s;
  }

  // Tarjeta: ventana arriba y dos textos abajo
  tarjeta(x, y, ancho, alto, titulo, linea, tono, altoTexto) {
    const at = altoTexto || 56;
    const g = this.poner(this.add.graphics());
    panelNoche(g, x, y, ancho, alto, false, 0.93);
    this.linea(x + 11, y + alto - at + 2, titulo, 18, NOCHE_UI.titulo, ancho - 22);
    this.texto(x + 11, y + alto - at + 23, linea, 14, NOCHE_UI.texto, ancho - 20, at - 25);
    const v = this.ventana(x + 5, y + 5, ancho - 10, alto - at - 8, tono);
    v.ancho = ancho - 10;
    v.alto = alto - at - 8;
    return v;
  }

  // Reparte n tarjetas en filas. Devuelve [{ x, y, ancho, alto }]
  cuadricula(n, columnas, y0, y1) {
    const sep = 12;
    const filas = Math.ceil(n / columnas);
    const ancho = (this.ancho - sep * (columnas - 1)) / columnas;
    const alto = (y1 - y0 - sep * (filas - 1)) / filas;
    return Array.from({ length: n }, (_, i) => ({
      x: this.x0 + (i % columnas) * (ancho + sep), y: y0 + Math.floor(i / columnas) * (alto + sep), ancho, alto
    }));
  }

  dibujar() {
    this.capa.forEach((o) => o.destroy());
    this.capa = [];
    this.animaciones = [];
    this.casillas = [];
    this.pintarPestanas();
    this[GUIA_SECCIONES[this.seccion].id]();
  }

  // ---------------- 1. Controles ----------------

  controles() {
    const c = this.cuadricula(6, 3, this.y0, this.y1);
    const T = this.tactil;
    const de = (i, titulo, linea) => this.tarjeta(c[i].x, c[i].y, c[i].ancho, c[i].alto, titulo, linea);

    // Moverse: el perro da vueltas y se hunde la tecla de ese lado
    let v = de(0, 'Moverse', T ? 'Arrastra el dedo en la mitad izquierda' : 'WASD o las flechas');
    const suelo = v.alto - 16;
    const perro = this.bicho(v, 0, 0, claveSpriteRaza('quiltro'), 64, 'correr');
    const cy = v.alto / 2;
    let palanca = null;
    let cruces = [];
    if (T) {
      palanca = { g: this.add.graphics(), dedo: dedoNoche(this, 0, 0, 3) };
      v.add([palanca.g, palanca.dedo]);
    } else {
      cruces = [crucetaTeclas(this, 52, cy, false, 24), crucetaTeclas(this, v.ancho - 52, cy, true, 24)];
      v.add(cruces.map((k) => k.cont));
    }
    this.animaciones.push((t) => {
      const lados = ['der', 'abajo', 'izq', 'arriba'];
      const k = (t / 900) % 4;
      const lado = lados[Math.floor(k)];
      const f = k % 1;
      const rx = T ? 52 : 34;
      const ry = Math.max(10, cy - 38);
      const px = { der: -1 + 2 * f, abajo: 1, izq: 1 - 2 * f, arriba: -1 }[lado];
      const py = { der: -1, abajo: -1 + 2 * f, izq: 1, arriba: 1 - 2 * f }[lado];
      perro.setPosition((T ? v.ancho * 0.66 : v.ancho / 2) + px * rx, cy + 27 + py * ry);
      if (lado === 'der') perro.setFlipX(false);
      if (lado === 'izq') perro.setFlipX(true);
      cruces.forEach((x) => x.apretar({ [lado]: true }));
      if (palanca) {
        const dx = { der: 1, izq: -1 }[lado] || 0;
        const dy = { abajo: 1, arriba: -1 }[lado] || 0;
        const bx = 58;
        palanca.g.clear().fillStyle(0x000000, 0.35).fillCircle(bx, cy, 34);
        palanca.g.lineStyle(3, NOCHE_UI.ambar, 1).strokeCircle(bx, cy, 34);
        palanca.g.fillStyle(0xffffff, 0.8).fillCircle(bx + dx * 18, cy + dy * 18, 13);
        palanca.dedo.setPosition(bx + dx * 18, cy + dy * 18);
      }
    });

    // Morder solo
    v = de(1, 'Tu perro muerde solo', 'Basta con acercarse al enemigo');
    const p2 = this.bicho(v, v.ancho * 0.36, suelo, claveSpriteRaza('quiltro'), 64);
    const malo = this.bicho(v, 0, suelo, CONFIG.ENEMIGOS.rival.SPRITE, 64, 'correr').setFlipX(true);
    const clave = texturaMandibula(this, 'normal', { '#': '#2a0f1c', e: '#b3324f', E: '#ff7d8c', d: '#fff8e6', s: '#e3c9a4' });
    const dientes = [this.add.image(0, 0, clave).setOrigin(0.5, 1).setScale(2), this.add.image(0, 0, clave).setOrigin(0.5, 0).setScale(2).setFlipY(true)];
    v.add(dientes);
    let mordiendo = false;
    this.animaciones.push((t) => {
      const k = (t % 2600) / 2600;
      const xm = v.ancho * 0.36 + 62;
      malo.setVisible(k < 0.62 || (k < 0.78 && Math.floor(t / 60) % 2 === 0));
      malo.setX(k < 0.5 ? v.ancho + 40 - (v.ancho + 40 - xm) * (k / 0.5) : xm + Math.min(1, (k - 0.5) / 0.12) * 14);
      if (k > 0.5) malo.setTintFill(0xffffff); else malo.clearTint();
      if (k > 0.62) malo.clearTint();
      const muerde = k > 0.44 && k < 0.6;
      const abierta = k < 0.5 ? 20 : 0;
      dientes.forEach((d, i) => d.setVisible(muerde).setPosition(xm, suelo - 28 + (i ? 1 : -1) * (abierta - 14) * 1));
      if (muerde !== mordiendo) { mordiendo = muerde; p2.mover(muerde ? 'ataque' : 'idle'); }
    });

    // Esquivar
    const boton = T ? 'Botón ESQUIVAR' : 'Espacio o Q';
    v = de(2, 'Esquivar', boton + '. Se recarga en ' + segundosGuia(CONFIG.ESQUIVE.ESPERA_MS));
    const rival = this.bicho(v, v.ancho / 2 + 6, suelo, CONFIG.ENEMIGOS.bravo.SPRITE, 64).setFlipX(true);
    const sombras = [0.2, 0.35, 0.5].map((a) => this.bicho(v, 0, suelo, claveSpriteRaza('quiltro'), 64, 'correr').setAlpha(a).setTint(0x9ff0ff));
    const p3 = this.bicho(v, 0, suelo, claveSpriteRaza('quiltro'), 64, 'correr');
    const tecla = T ? null : teclaNoche(this, v.ancho / 2 + 6, 19, 'Espacio', 22);
    if (tecla) v.add(tecla.cont);
    const aro = this.add.graphics();
    v.add(aro);
    this.animaciones.push((t) => {
      const k = (t % 2800) / 2800;
      const a = v.ancho * 0.24;
      const b = v.ancho * 0.8;
      const x = k < 0.35 ? -40 + (a + 40) * (k / 0.35) : k < 0.5 ? a + (b - a) * ((k - 0.35) / 0.15) : b + (v.ancho + 50 - b) * ((k - 0.5) / 0.5);
      p3.setX(x);
      const dash = k > 0.35 && k < 0.56;
      if (dash) p3.setTint(0xbdf6ff); else p3.clearTint();
      sombras.forEach((s, i) => s.setVisible(dash).setX(Math.max(a, x - (3 - i) * 20)));
      rival.setAlpha(dash ? 0.75 : 1);
      if (tecla) tecla.apretar(k > 0.33 && k < 0.5);
      if (T) {
        const abajo = k > 0.33 && k < 0.5;
        aro.clear().fillStyle(abajo ? 0x4f8fb0 : NOCHE_UI.tinta, 0.9).fillCircle(v.ancho - 32, 30, abajo ? 20 : 22);
        aro.lineStyle(3, 0x8fe3ff, 1).strokeCircle(v.ancho - 32, 30, abajo ? 20 : 22);
        aro.fillStyle(0xf6ead2, 1).fillTriangle(v.ancho - 38, 21, v.ancho - 38, 39, v.ancho - 23, 30);
      }
    });

    // Curarse
    v = de(3, 'Come para curarte', 'Sopaipillas, pan o la pileta de La plaza');
    const comida = this.add.image(v.ancho * 0.66, suelo - 14, 'sopaipilla', 0);
    comida.setScale(Math.max(1, Math.round(34 / comida.height)));
    const pan = this.add.image(v.ancho * 0.84, suelo - 14, 'pan', 0);
    pan.setScale(Math.max(1, Math.round(34 / pan.height)));
    v.add([comida, pan]);
    const p4 = this.bicho(v, 0, suelo, claveSpriteRaza('quiltro'), 64, 'correr');
    const barra = this.add.graphics();
    v.add(barra);
    this.animaciones.push((t) => {
      const k = (t % 3200) / 3200;
      const x = -36 + (v.ancho + 80) * Math.min(1, k / 0.92);
      p4.setX(x);
      const vida = 0.25 + (x > comida.x - 14 ? 0.35 : 0) + (x > pan.x - 14 ? 0.35 : 0);
      comida.setVisible(x < comida.x - 14).setY(suelo - 14 + Math.sin(t / 200) * 2);
      pan.setVisible(x < pan.x - 14).setY(suelo - 14 + Math.sin(t / 200 + 1) * 2);
      barra.clear();
      barraNoche(barra, 14, 14, v.ancho - 28, 10, vida, vida < 0.35 ? NOCHE_UI.rojo : NOCHE_UI.verde);
    });

    // Huesos y nivel
    v = de(4, 'Junta huesos y sube de nivel', 'Elige 1 de 3 cartas: ' + (T ? 'tócala' : 'clic o teclas 1, 2 y 3'));
    const xp = this.add.graphics();
    const huesos = [0.38, 0.54, 0.7].map((f) => this.add.image(v.ancho * f, suelo - 12, 'hueso', 0).setScale(3));
    const p5 = this.bicho(v, 0, suelo, claveSpriteRaza('quiltro'), 64, 'correr');
    v.addAt(huesos[0], 1); v.addAt(huesos[1], 1); v.addAt(huesos[2], 1);
    v.add(xp);
    this.animaciones.push((t) => {
      const k = (t % 4400) / 4400;
      const x = -36 + (v.ancho + 80) * (k / 0.5);
      p5.setX(x);
      huesos.forEach((o) => o.setVisible(k < 0.5 && x < o.x - 14));
      const n = huesos.filter((o) => x >= o.x - 14).length;
      xp.clear();
      if (k < 0.5) { barraNoche(xp, 14, 14, v.ancho - 28, 8, n / 3, NOCHE_UI.xp); return; }
      const elegida = k > 0.72;
      ['ataque', 'mejora', 'fusion'].forEach((tipo, i) => {
        const f = Phaser.Math.Clamp((k - 0.5 - i * 0.03) / 0.08, 0, 1);
        const xx = v.ancho / 2 + (i - 1) * 58 - 23;
        const yy = v.alto / 2 - 32 + (1 - f) * v.alto - (elegida && i === 1 ? 7 : 0);
        const color = colorV2(CARTAS_V2_TIPOS[tipo].c);
        xp.fillStyle(NOCHE_UI.tinta, 1).fillRect(xx - 3, yy - 3, 52, 70);
        xp.fillStyle(color, elegida && i !== 1 ? 0.35 : 1).fillRect(xx, yy, 46, 64);
        xp.fillStyle(0x141935, 1).fillRect(xx + 3, yy + 3, 40, 58);
        xp.fillStyle(color, elegida && i !== 1 ? 0.25 : 0.75).fillRect(xx + 8, yy + 9, 30, 24);
        xp.fillStyle(NOCHE_UI.borde, 1).fillRect(xx + 8, yy + 41, 30, 4).fillRect(xx + 8, yy + 49, 20, 4);
      });
    });

    // Pausa y practicar
    const r = c[5];
    const g = this.poner(this.add.graphics());
    panelNoche(g, r.x, r.y, r.ancho, r.alto, false, 0.93);
    this.linea(r.x + 14, r.y + 8, 'Pausa', 18, NOCHE_UI.titulo, r.ancho);
    if (T) this.texto(r.x + 14, r.y + 30, 'Botón II, arriba a la derecha', 14, NOCHE_UI.texto, r.ancho - 24);
    else {
      this.poner(teclaNoche(this, r.x + 28, r.y + 47, 'P', 24).cont);
      this.poner(teclaNoche(this, r.x + 74, r.y + 47, 'Esc', 24).cont);
      this.linea(r.x + 112, r.y + 36, 'Muestra tu equipo', 14, NOCHE_UI.texto, r.ancho - 120);
    }
    g.fillStyle(0x36407a, 1).fillRect(r.x + 14, r.y + 72, r.ancho - 28, 1);
    this.linea(r.x + 14, r.y + 77, '¿Quieres practicar?', 18, NOCHE_UI.titulo, r.ancho - 28);
    const listo = leerConsejos().pedido;
    const aviso = this.linea(r.x + 14, r.y + 98, listo ? 'Listos para tu próxima partida' : 'Consejos en tu próxima partida', 14, listo ? '#8dffb0' : NOCHE_UI.texto, r.ancho - 28);
    const b = botonNoche(this, r.x + r.ancho / 2, r.y + r.alto - (T ? 27 : 25), r.ancho - 32, T ? 34 : 30, listo ? 'Activados' : 'Activar consejos', false, () => {
      if (!pedirConsejos()) return;
      b.cambiar('Activados');
      b.activar(false);
      aviso.setText('Listos para tu próxima partida').setScale(1).setColor('#8dffb0');
    }, 14);
    if (listo) b.activar(false);
    this.capa.push(...b.objetos);
  }

  // ---------------- 2. La noche ----------------

  noche() {
    const N = CONFIG.NOCHE;
    const x = this.x0;
    const w = this.ancho;
    const y = this.y0;
    const alto = 128;
    const v = this.ventana(x, y, w, alto, 'cielo');
    const largo = (N.HORA_FIN - N.HORA_INICIO + 24) % 24 || 24;
    const orilla = 26;
    const donde = (hora) => orilla + (((hora - N.HORA_INICIO + 24) % 24) / largo) * (w - orilla * 2 - 66);
    const xFin = donde(N.HORA_INICIO) + (w - orilla * 2 - 66);
    const enMinuto = (m) => orilla + (m / N.DURACION_MINUTOS) * (xFin - orilla);
    const suelo = 92;
    const g = this.add.graphics();
    v.add(g);
    const colores = [0x4a568f, 0x5d4a9c, 0x8a3f86, 0xc2553f];
    N.FASES.forEach((f, i) => {
      const a = donde(f.HORA);
      const b = i + 1 < N.FASES.length ? donde(N.FASES[i + 1].HORA) : xFin;
      g.fillStyle(NOCHE_UI.tinta, 1).fillRect(a - 2, suelo - 2, b - a + 4, 12);
      g.fillStyle(colores[i % colores.length], 1).fillRect(a, suelo, b - a - 2, 8);
      g.fillStyle(0xffffff, 0.25).fillRect(a, suelo, b - a - 2, 2);
      const t = this.add.text(a, suelo + 13, String(f.HORA).padStart(2, '0') + ':00  ' + f.NOMBRE, { fontFamily: FUENTE, fontSize: '14px', color: NOCHE_UI.texto });
      if (t.width > b - a - 6) t.setScale((b - a - 6) / t.width, 1);
      v.add(t);
    });
    // Amanecer
    const sol = this.add.graphics();
    v.add(sol);
    const xs = w - 46;
    [[34, 0xffb356, 0.16], [26, 0xffb356, 0.3], [18, 0xffd25e, 1]].forEach(([r, c, a]) => sol.fillStyle(c, a).fillCircle(xs, suelo - 34, r));
    v.add(this.add.text(xs, suelo + 13, String(N.HORA_FIN).padStart(2, '0') + ':00', { fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.titulo }).setOrigin(0.5, 0));
    // Quién llega y cuándo: los mini jefes de todos los mapas y el Jefe
    const lista = enemigosGuia().filter((x) => x.mini && (x.jefe || (x.mapas && x.mapas.length >= listaMapas().length)));
    lista.forEach((b) => {
      const xb = enMinuto(b.desde / 60);
      g.fillStyle(b.jefe ? NOCHE_UI.rojo : NOCHE_UI.ambar, 1).fillRect(xb - 2, suelo - 8, 4, 18);
      this.bicho(v, xb, suelo - 6, b.clave, b.jefe ? 76 : 52);
    });
    const perro = this.bicho(v, 0, suelo + 1, claveSpriteRaza('quiltro'), 48, 'correr');
    this.animaciones.push((t) => perro.setX(orilla + ((t / 9000) % 1) * (xFin - orilla)));

    const meta = this.texto(x + 2, y + alto + 8, 'Ganas si llegas a las ' + String(N.HORA_FIN).padStart(2, '0') + ':00 y derrotas a ' + NOMBRE_JEFE + ', que llega a las ' + horaJefeTutorial() + '.', 17, NOCHE_UI.titulo);
    if (meta.width > w) meta.setScale(w / meta.width, 1);
    const sub = this.texto(x + 2, y + alto + 30, 'La noche dura ' + N.DURACION_MINUTOS + ' minutos y cada fase es más difícil.', 14, NOCHE_UI.suave);

    // Peligros
    const c = this.cuadricula(5, 5, sub.y + 26, this.y1);
    const de = (i, a, b, tono) => this.tarjeta(c[i].x, c[i].y, c[i].ancho, c[i].alto, a, b, tono, 74);

    let p = de(0, 'Curao al volante', 'Sal de la franja roja');
    const franja = this.add.graphics();
    const auto = this.add.image(0, 0, 'auto_curao', 0);
    auto.setScale(2);
    p.add([franja, auto]);
    const k1 = this.bicho(p, 0, 0, claveSpriteRaza('quiltro'), 44, 'correr');
    const v1 = p;
    this.animaciones.push((t) => {
      const k = (t % 3000) / 3000;
      const my = v1.alto * 0.36;
      franja.clear();
      if (k < 0.8) franja.fillStyle(0xff3b4f, 0.25 + 0.15 * Math.sin(t / 90)).fillRect(0, my - 26, v1.ancho, 52);
      auto.setPosition(-60 + (v1.ancho + 140) * Phaser.Math.Clamp((k - 0.5) / 0.28, 0, 1), my).setRotation(giroHorizontal(auto));
      const f = Phaser.Math.Clamp((k - 0.2) / 0.22, 0, 1);
      k1.setPosition(v1.ancho / 2, my + 20 + f * (v1.alto - 8 - my - 20)).setAlpha(k > 0.93 ? (1 - k) / 0.07 : 1);
    });

    p = de(1, 'Jauría', 'Sal del carril amarillo');
    const v2 = p;
    const carril = this.add.graphics();
    p.add(carril);
    const perros = [0, 1, 2, 3].map(() => this.bicho(v2, 0, 0, CONFIG.ENEMIGOS.manada.SPRITE, 40, 'correr'));
    const k2 = this.bicho(p, 0, 0, claveSpriteRaza('quiltro'), 44, 'correr');
    this.animaciones.push((t) => {
      const k = ((t + 1100) % 3000) / 3000;
      const my = v2.alto * 0.38;
      carril.clear();
      if (k < 0.85) {
        carril.fillStyle(0xffc107, 0.18 + 0.08 * Math.sin(t / 90)).fillRect(0, my - 26, v2.ancho, 52);
        carril.fillStyle(0xffc107, 0.8).fillRect(0, my - 27, v2.ancho, 2).fillRect(0, my + 25, v2.ancho, 2);
      }
      perros.forEach((d, i) => d.setPosition(-30 - i * 32 + (v2.ancho + 190) * Phaser.Math.Clamp((k - 0.45) / 0.4, 0, 1), my + 16 + (i % 2 ? 8 : -6)));
      const f = Phaser.Math.Clamp((k - 0.18) / 0.22, 0, 1);
      k2.setPosition(v2.ancho / 2, my + 20 + f * (v2.alto - 8 - my - 20)).setAlpha(k > 0.93 ? (1 - k) / 0.07 : 1);
    });

    p = de(2, 'Buses', 'En la Terminal. Atropellan a todos', 'frio');
    const v3 = p;
    const bus = this.add.image(v3.ancho / 2, 0, 'tm_bus_2', 0).setScale(2).setAngle(180);
    p.add(bus);
    const k3 = this.bicho(p, 0, v3.alto - 10, CONFIG.ENEMIGOS.rival.SPRITE, 40);
    this.animaciones.push((t) => {
      const k = (t % 3400) / 3400;
      bus.setY(-100 + (v3.alto + 210) * Phaser.Math.Clamp((k - 0.15) / 0.5, 0, 1));
      const f = Phaser.Math.Clamp((k - 0.36) / 0.2, 0, 1); // al rival lo pilla
      k3.setPosition(v3.ancho / 2 + 12 + f * 90, v3.alto - 14 - Math.sin(f * Math.PI) * 50).setRotation(f * 7);
    });

    p = de(3, 'Gente apurada', 'En la Terminal. Hazte a un lado', 'frio');
    const v4 = p;
    const gente = ['nuevo_pasajeroMaleta', 'nuevo_estudiante', 'nuevo_pasajeraBolsas', 'nuevo_abuelo'].filter((id) => this.textures.exists(id))
      .map((id) => { const s = this.bicho(v4, 0, 0, id, 58, 'caminar'); s.mover('correr'); return s; });
    this.animaciones.push((t) => {
      const k = (t % 3800) / 3800;
      gente.forEach((s, i) => s.setPosition(-30 - i * 32 + (v4.ancho + 190) * k, v4.alto - 10 - (i % 2) * 18));
    });

    p = de(4, 'Zonas del suelo', 'Míralas antes de entrar');
    const cortas = { miedo: 'No atacas', peligro: 'Doble daño', barro: 'Más lento', segura: 'No te pegan', curacion: 'Te cura' };
    const paso = (p.alto - 8) / ZONAS.length;
    const gz = this.add.graphics();
    p.add(gz);
    gz.fillStyle(NOCHE_UI.tinta, 0.62).fillRect(0, 0, p.ancho, p.alto);
    ZONAS.forEach((z, i) => {
      const yy = 4 + paso * (i + 0.5);
      gz.fillStyle(z.color, 0.3).fillCircle(18, yy, 9);
      gz.lineStyle(2, z.color, 1).strokeCircle(18, yy, 9);
      const tz = this.add.text(36, yy, cortas[z.id] || z.nombre, { fontFamily: FUENTE, fontSize: '14px', color: z.colorTexto }).setOrigin(0, 0.5);
      if (tz.width > p.ancho - 42) tz.setScale((p.ancho - 42) / tz.width);
      p.add(tz);
    });
  }

  // ---------------- 3. Razas ----------------

  razas() {
    const lista = RAZAS.filter((r) => CONFIG.RAZAS[r.id]);
    const columnas = lista.length > 6 ? 4 : 3; // caben 8; con más, se achican
    this.linea(this.x0 + 2, this.y0 - 3, 'Cada raza juega distinto. Eliges una antes de cada partida.', 15, NOCHE_UI.suave, this.ancho);
    this.cuadricula(lista.length, columnas, this.y0 + 26, this.y1).forEach((c, i) => {
      const raza = lista[i];
      const cfg = CONFIG.RAZAS[raza.id];
      const guia = GUIA_RAZAS[raza.id] || {};
      const v = this.tarjeta(c.x, c.y, c.ancho, c.alto, raza.nombre, guia.frase ? guia.frase(cfg) : raza.fortalezas, null, 72);
      const clave = claveSpriteRaza(raza.id);
      const alto = Math.min(88, v.alto - 8);
      const perro = clave ? this.bicho(v, 52, v.alto - 5, clave, alto) : dibujarPerro(this, 52, v.alto - 34, raza.id);
      if (!clave) v.add(perro);
      let corre = false;
      this.animaciones.push((t) => {
        const si = clave && (t / 1000 + i * 1.3) % 6 > 3.6; // por turnos, cada una corre un rato
        if (si !== corre) { corre = si; if (perro.mover) perro.mover(si ? 'correr' : 'idle'); }
      });
      // Su poder: tecla o "pasivo"
      const poder = raza.poder.replace(/\s*\[.*\]/, '').split(' · ').pop();
      const xt = 104;
      const at = v.ancho - xt - 6;
      const tp = this.add.text(xt, v.alto / 2 - 12, poder, { fontFamily: FUENTE, fontSize: '17px', color: NOCHE_UI.texto, stroke: '#0b0d20', strokeThickness: 4 }).setOrigin(0, 0.5);
      if (tp.width > at) tp.setScale(at / tp.width, 1);
      v.add(tp);
      const tecla = guia.tecla || (/\[(.+)\]/.exec(raza.poder) || [])[1];
      if (tecla) {
        const k = teclaNoche(this, 0, v.alto / 2 + 14, this.tactil ? guia.boton || 'PODER' : tecla, 20);
        k.cont.setScale(Math.min(1, at / (k.ancho + 4))).setX(xt + k.ancho * k.cont.scaleX / 2);
        v.add(k.cont);
        this.animaciones.push((t) => k.apretar(t % 1600 > 1250));
      } else v.add(this.add.text(xt, v.alto / 2 + 11, 'Actúa solo', { fontFamily: FUENTE, fontSize: '13px', color: '#8dffb0', stroke: '#0b0d20', strokeThickness: 4 }).setOrigin(0, 0.5));
    });
  }

  // ---------------- 4. Enemigos ----------------

  enemigos() {
    const lista = this.listaEnemigos = enemigosGuia();
    this.enemigoElegido = Math.min(this.enemigoElegido, lista.length - 1);
    const normales = lista.filter((x) => !x.mini).length;
    const columnas = Math.max(6, Math.ceil(normales / 3));
    const anchoLista = Math.round(this.ancho * 0.57);
    const sep = 7;
    const filas = Math.ceil(normales / columnas) + Math.ceil((lista.length - normales) / columnas);
    const lado = Math.min((anchoLista - sep * (columnas - 1)) / columnas, (this.y1 - this.y0 - 50 - sep * (filas - 1)) / filas);
    const anchoC = (anchoLista - sep * (columnas - 1)) / columnas;
    this.linea(this.x0, this.y0 - 4, 'Enemigos', 16, NOCHE_UI.suave, 200);
    const yMini = this.y0 + 20 + Math.ceil(normales / columnas) * (lado + sep);
    this.linea(this.x0, yMini, 'Mini jefes y jefe', 16, NOCHE_UI.suave, 200);
    this.linea(this.x0 + 150, yMini + 2, 'Nunca llegan dos mini jefes a la vez', 13, '#8089bd', anchoLista - 150);
    this.marcoEnemigos = this.poner(this.add.graphics());
    this.casillas = lista.map((en, i) => {
      const j = i < normales ? i : i - normales;
      const x = this.x0 + (j % columnas) * (anchoC + sep);
      const y = (i < normales ? this.y0 + 20 : yMini + 24) + Math.floor(j / columnas) * (lado + sep);
      const s = this.bicho(null, x + anchoC / 2, y + lado - 5, en.clave, Math.min(lado - 8, 64));
      s.anims.stop();
      s.setFrame(0);
      const zona = this.poner(this.add.zone(x + anchoC / 2, y + lado / 2, anchoC + sep, lado + sep).setInteractive({ useHandCursor: true }));
      zona.on('pointerdown', () => this.elegirEnemigo(i));
      zona.on('pointerover', (p) => { if (!p.wasTouch) this.elegirEnemigo(i); });
      return { x, y, ancho: anchoC, alto: lado, s };
    });
    this.fichaX = this.x0 + anchoLista + 18;
    this.capaFicha = [];
    this.elegirEnemigo(this.enemigoElegido, true);
  }

  elegirEnemigo(i, primera) {
    if (i === this.enemigoElegido && !primera) return;
    if (!primera) sonidoCartaV2(this, 'hover');
    this.enemigoElegido = i;
    const g = this.marcoEnemigos.clear();
    this.casillas.forEach((c, n) => {
      panelNoche(g, c.x, c.y, c.ancho, c.alto, n === i, 0.93);
      g.fillStyle(n === i ? 0x4a2f14 : 0x1b2148, 1).fillRect(c.x + 3, c.y + 3, c.ancho - 6, c.alto - 6);
    });
    // La ficha se rehace entera
    this.capaFicha.forEach((o) => { o.destroy(); this.capa.splice(this.capa.indexOf(o), 1); });
    this.animaciones = [];
    const desde = this.capa.length;
    const en = this.listaEnemigos[i];
    const x = this.fichaX;
    const ancho = this.x0 + this.ancho - x;
    const y = this.y0;
    const fondo = this.poner(this.add.graphics());
    panelNoche(fondo, x, y, ancho, this.y1 - y, false, 0.95);
    const altoV = Math.round((this.y1 - y) * 0.48);
    const v = this.ventana(x + 6, y + 6, ancho - 12, altoV, en.jefe ? 'rojo' : null);
    const s = this.bicho(v, (ancho - 12) / 2, altoV - 8, en.clave, Math.min(altoV - 10, en.mini ? 144 : 128));
    let paso = -1;
    const pasos = [en.clave + '_idle', en.clave + '_correr', en.clave + '_caminar', en.clave + '_ataque'].filter((a) => this.anims.exists(a));
    this.animaciones.push((t) => {
      const n = Math.floor(t / 1500) % Math.max(1, pasos.length);
      if (n !== paso && pasos.length) { paso = n; s.play({ key: pasos[n], repeat: -1 }); }
    });
    const xt = x + 16;
    const at = ancho - 32;
    let yy = y + altoV + 14;
    this.linea(xt, yy, en.nombre, 23, NOCHE_UI.titulo, at);
    yy += 30;
    const lugares = !en.mapas || en.mapas.length >= listaMapas().length ? 'Todos los mapas' : en.mapas.map((m) => buscarMapa(m).nombre).join(' y ');
    const hora = horaDeLaNoche(Math.min(en.desde * 1000, duracionNocheMs()));
    this.linea(xt, yy, lugares + (en.desde ? '. Desde las ' + hora : '. Desde el comienzo'), 14, NOCHE_UI.suave, at);
    yy += 25;
    const libre = this.y1 - yy - 10;
    const que = this.texto(xt, yy, en.que, 16, NOCHE_UI.texto, at, libre * 0.5);
    if (en.consejo) {
      yy += que.height + 10;
      const cons = this.texto(xt + 14, yy, en.consejo, 16, '#8dffb0', at - 14, this.y1 - yy - 8);
      fondo.fillStyle(NOCHE_UI.verde, 1).fillRect(xt, yy + 3, 4, cons.height - 5);
    }
    this.capaFicha = this.capa.slice(desde);
  }

  // ---------------- 5. Cartas y fusiones ----------------

  cartas() {
    const x = this.x0;
    const w = this.ancho;
    const g = this.poner(this.add.graphics());
    const iInst = (id) => claveInstintoV2(this, id);
    // Los cuatro colores
    const tipos = [
      ['ataque', 'Ataque', 'Pega solo, sin apretar nada', iInst('ladrido')],
      ['mejora', 'Mejora', 'Más vida, velocidad o daño', iInst('patasLigeras')],
      ['fusion', 'Fusión', 'Junta una carta y un objeto', iInst('mordidaRapida')],
      ['evolucion', 'Evolución', 'Solo para tu raza', iInst('colmillos')]
    ];
    const altoT = 66;
    this.cuadricula(4, 4, this.y0, this.y0 + altoT).forEach((c, i) => {
      const [tipo, nombre, que, icono] = tipos[i];
      const color = CARTAS_V2_TIPOS[tipo].c;
      g.fillStyle(NOCHE_UI.tinta, 1).fillRect(c.x - 3, c.y - 3, c.ancho + 6, c.alto + 6);
      g.fillStyle(colorV2(color), 1).fillRect(c.x, c.y, c.ancho, c.alto);
      g.fillStyle(0x10142e, 1).fillRect(c.x + 2, c.y + 2, c.ancho - 4, c.alto - 4);
      g.fillStyle(colorV2(color), 0.22).fillRect(c.x + 2, c.y + 2, 54, c.alto - 4);
      this.poner(this.add.image(c.x + 29, c.y + c.alto / 2, icono).setDisplaySize(44, 44));
      this.linea(c.x + 66, c.y + 6, nombre, 18, color, c.ancho - 72);
      this.texto(c.x + 66, c.y + 28, que, 13, NOCHE_UI.texto, c.ancho - 72, 34);
    });

    // Recetas
    const y = this.y0 + altoT + 14;
    const col = (w - 16) / 2;
    const fusiones = FUSIONES.filter((f) => buscarObjeto(f.objeto));
    const evoluciones = EVOLUCIONES.filter((ev) => cfgEvolucion(ev.id));
    const nMax = Math.max(fusiones.length, evoluciones.length);
    const yLista = y + 44;
    const yObj = this.y1 - 42;
    const alto = Math.min(64, (yObj - 12 - yLista) / nMax);
    const receta = (xc, yc, iconos, nombre, frase, color) => {
      g.fillStyle(NOCHE_UI.tinta, 0.88).fillRect(xc, yc, col, alto - 5);
      g.fillStyle(colorV2(color), 1).fillRect(xc, yc, 3, alto - 5);
      let xi = xc + 26;
      const cy = yc + (alto - 5) / 2;
      iconos.forEach(([clave, raza], n) => {
        if (n) { this.texto(xi - 10, cy, '+', 16, NOCHE_UI.suave).setOrigin(0.5); xi += 13; }
        const im = this.poner(this.add.image(xi, cy, clave, 0));
        const lado = Math.min(alto - 11, raza ? 46 : 36);
        im.setScale(lado / Math.max(im.width, im.height));
        xi += 34;
      });
      const xt = xi - 8;
      this.linea(xt, yc + 2, nombre, 16, color, xc + col - xt - 6);
      this.texto(xt, yc + 21, frase, 14, NOCHE_UI.texto, xc + col - xt - 6, alto - 25);
    };
    this.linea(x, y, 'Fusiones', 19, CARTAS_V2_TIPOS.fusion.c, col);
    this.linea(x, y + 22, 'Carta en nivel ' + CONFIG.INSTINTO_NIVEL_MAX + ' y objeto en nivel ' + CONFIG.OBJETO_NIVEL_MAX + ' (MAX)', 14, NOCHE_UI.suave, col);
    fusiones.forEach((f, i) => receta(x, yLista + i * alto, [[iInst(f.instinto)], [f.objeto]], f.nombre, GUIA_FUSIONES[f.id] || f.frase, CARTAS_V2_TIPOS.fusion.c));
    const x2 = x + col + 16;
    this.linea(x2, y, 'Evoluciones', 19, CARTAS_V2_TIPOS.evolucion.c, col);
    this.linea(x2, y + 22, 'Tu raza, su carta en nivel ' + CONFIG.INSTINTO_NIVEL_MAX + ' y su objeto', 14, NOCHE_UI.suave, col);
    evoluciones.forEach((ev, i) => {
      const c = cfgEvolucion(ev.id);
      receta(x2, yLista + i * alto, [[claveSpriteRaza(c.RAZA), true], [iInst(c.INSTINTO)], [c.OBJETO]], ev.nombre, GUIA_FUSIONES[ev.id] || ev.frase, CARTAS_V2_TIPOS.evolucion.c);
    });

    // Objetos del suelo
    panelNoche(g, x, yObj, w, 42, false, 0.93);
    const t = this.texto(x + 12, yObj + 21, 'Objetos: pasa por encima para tomarlos', 15, NOCHE_UI.titulo).setOrigin(0, 0.5);
    let xo = t.x + t.width + 26;
    OBJETOS.forEach((o) => {
      const im = this.poner(this.add.image(xo, yObj + 21, o.id, 0));
      im.setScale(32 / Math.max(im.width, im.height));
      xo += 38;
    });
    xo += 4;
    const libre = x + w - 10 - xo;
    const nombres = RAREZAS.map((r) => this.texto(0, yObj + 21, r.nombre, 14, r.colorTexto).setOrigin(0, 0.5));
    const total = nombres.reduce((s, n) => s + n.width, 0) + 14 * (nombres.length - 1);
    const k = Math.min(1, libre / total);
    nombres.forEach((n) => { n.setScale(k, 1).setX(xo); xo += (n.width + 14) * k; });
  }

  // ---------------- 6. Entre partidas ----------------

  entre() {
    const T = this.tactil;
    const c = this.cuadricula(6, 3, this.y0, this.y1);
    const de = (i, titulo, linea, tecla) => {
      const v = this.tarjeta(c[i].x, c[i].y, c[i].ancho, c[i].alto, titulo, linea, null, 66);
      if (tecla && !T) {
        const teclas = tecla.map((t) => teclaNoche(this, 0, 20, t, 20));
        let xt = v.ancho - 8;
        teclas.reverse().forEach((k) => { k.cont.setX(xt - k.ancho / 2); xt -= k.ancho + 6; });
        v.teclas = teclas.map((k) => k.cont);
      }
      return v;
    };
    const cerrar = (v) => { if (v.teclas) v.add(v.teclas); }; // al final, para que queden encima

    // Lugares
    const mapas = listaMapas();
    const pide = mapas.filter((m) => (CONFIG.MAPAS[m.id].DESBLOQUEO || {}).MAPA);
    const noches = pide.length ? CONFIG.MAPAS[pide[0].id].DESBLOQUEO.NOCHES || 1 : 1;
    let v = de(0, 'Lugares', 'Sobrevive ' + (noches === 1 ? 'una noche' : noches + ' noches') + ' en uno para abrir el siguiente');
    const am = (v.ancho - 12 - (mapas.length - 1) * 16) / mapas.length;
    const gm = this.add.graphics();
    mapas.forEach((m, i) => {
      const x = 6 + i * (am + 16);
      const clave = claveImagenMenu(this, m.id);
      const altoM = v.alto - 32;
      if (clave) {
        const im = this.add.image(x + am / 2, 7 + altoM / 2, clave);
        const k = altoM / im.height; // recorte del centro
        im.setScale(k).setCrop(im.width / 2 - am / 2 / k, 0, am / k, im.height);
        v.add(im);
      }
      gm.lineStyle(2, i ? NOCHE_UI.borde : NOCHE_UI.ambar, 1).strokeRect(x, 7, am, altoM);
      const t = this.add.text(x + am / 2, v.alto - 12, m.nombre, { fontFamily: FUENTE, fontSize: '13px', color: i ? NOCHE_UI.texto : NOCHE_UI.titulo }).setOrigin(0.5);
      if (t.width > am + 8) t.setScale((am + 8) / t.width);
      v.add(t);
      if (i) puntaFlecha(gm, x - 9, 7 + altoM / 2, 0, 7, NOCHE_UI.ambar, 1);
    });
    v.add(gm);

    // Huesitos
    v = de(1, 'Huesitos', 'Se guardan. Gástalos en el Árbol y en Apuestas', ['G', 'B']);
    const gh = this.add.graphics();
    v.add(gh);
    const v1 = v;
    const lluvia = Array.from({ length: 7 }, (_, i) => {
      const o = this.add.image(30 + i * 13, 0, 'hueso', 0).setScale(2.5);
      v1.add(o);
      return o;
    });
    const nudos = [[0, 0], [-34, -30], [0, -36], [34, -30], [-52, -58], [52, -58]];
    this.animaciones.push((t) => {
      lluvia.forEach((o, i) => { const k = (t / 1500 + i * 0.37) % 1; o.setPosition(24 + ((i * 37) % 92), -14 + k * (v1.alto + 10)).setRotation(k * 3 + i); });
      gh.clear();
      const bx = v1.ancho * 0.66;
      const by = v1.alto - 12;
      const e = Math.min(1, (v1.alto - 26) / 62);
      nudos.forEach(([dx, dy], i) => { if (i) gh.lineStyle(3, 0x4a568f, 1).lineBetween(bx, by - 4, bx + dx * e, by + dy * e); });
      const n = Math.floor(t / 600) % (nudos.length + 2);
      nudos.forEach(([dx, dy], i) => {
        gh.fillStyle(NOCHE_UI.tinta, 1).fillRect(bx + dx * e - 9, by + dy * e - 9, 18, 18);
        gh.fillStyle(i < n ? NOCHE_UI.ambar : 0x2a3162, 1).fillRect(bx + dx * e - 6, by + dy * e - 6, 12, 12);
      });
    });
    cerrar(v);

    // Desafío del día y logros
    v = de(2, 'Desafío del día y logros', 'Uno nuevo cada día. Los logros dan huesitos', ['D', 'O']);
    const v2 = v;
    const gd = this.add.graphics();
    v.add(gd);
    const dias = 5;
    this.animaciones.push((t) => {
      const hoy = Math.floor(t / 900) % (dias + 1);
      gd.clear();
      const x0 = 14;
      const lado = Math.min(30, (v2.ancho - 90) / dias);
      const y0 = v2.alto / 2 - lado / 2 + 8;
      for (let i = 0; i < dias; i++) {
        const x = x0 + i * (lado + 5);
        gd.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y0 - 2, lado + 4, lado + 4);
        gd.fillStyle(i < hoy ? 0x24633f : 0x1b2148, 1).fillRect(x, y0, lado, lado);
        gd.fillStyle(i < hoy ? NOCHE_UI.verde : NOCHE_UI.borde, 1).fillRect(x, y0, lado, 6);
        if (i < hoy) gd.lineStyle(4, 0x8dffb0, 1).beginPath().moveTo(x + lado * 0.25, y0 + lado * 0.6).lineTo(x + lado * 0.45, y0 + lado * 0.78).lineTo(x + lado * 0.78, y0 + lado * 0.36).strokePath();
      }
      const cx = v2.ancho - 34;
      const cy = v2.alto / 2 + 8; // copa
      const brillo = hoy === dias;
      gd.fillStyle(brillo ? 0xffe08a : NOCHE_UI.ambar, 1).fillRect(cx - 13, cy - 18, 26, 18).fillRect(cx - 9, cy, 18, 5).fillRect(cx - 3, cy + 5, 6, 8).fillRect(cx - 11, cy + 13, 22, 5);
      gd.fillRect(cx - 20, cy - 15, 5, 11).fillRect(cx + 15, cy - 15, 5, 11).fillRect(cx - 17, cy - 6, 5, 4).fillRect(cx + 12, cy - 6, 5, 4);
      gd.fillStyle(0xffffff, 0.5).fillRect(cx - 9, cy - 15, 4, 12);
    });
    cerrar(v);

    // Álbum
    v = de(3, 'Álbum', 'Guarda los ultra raros que encuentras', ['A']);
    const raros = Object.keys(SPRITES_COLECCIONABLES).map(claveColeccionable).filter((k) => this.textures.exists(k));
    const v3 = v;
    const n3 = Math.min(5, raros.length);
    const figuras = Array.from({ length: n3 }, (_, i) => {
      const o = this.add.image(v3.ancho * ((i + 0.5) / n3), v3.alto / 2 + 10, raros[i], 0);
      o.setScale(42 / Math.max(o.width, o.height));
      v3.add(o);
      return o;
    });
    this.animaciones.push((t) => {
      const n = Math.floor(t / 700) % (n3 + 2);
      figuras.forEach((o, i) => { if (i <= n) o.clearTint(); else o.setTintFill(0x39437d); o.setY(v3.alto / 2 + 10 - (i === n ? Math.abs(Math.sin(t / 110)) * 7 : 0)); });
    });
    cerrar(v);

    // Cuenta
    v = de(4, 'Cuenta y ranking', 'Entra con Google y elige un apodo. Tu progreso te sigue');
    const v4 = v;
    const gr = this.add.graphics();
    v.add(gr);
    const podio = [[1, 0.78, 'quiltro'], [0, 0.52, 'galgo'], [2, 0.36, 'pitbull']];
    const altoP = v4.alto - 58;
    podio.forEach(([lugar, h, raza], i) => {
      const x = v4.ancho / 2 + (lugar - 1) * 76;
      const alto = Math.max(12, altoP * h + 8);
      gr.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 37, v4.alto - alto - 3, 74, alto + 3);
      gr.fillStyle(i ? NOCHE_UI.borde : NOCHE_UI.ambar, 1).fillRect(x - 34, v4.alto - alto, 68, alto);
      gr.fillStyle(0xffffff, 0.25).fillRect(x - 34, v4.alto - alto, 68, 3);
      v4.add(this.add.text(x, v4.alto - alto / 2, String(i + 1), { fontFamily: FUENTE_TITULO, fontSize: '16px', color: i ? NOCHE_UI.texto : NOCHE_UI.oscuro }).setOrigin(0.5));
      this.bicho(v4, x, v4.alto - alto + 1, claveSpriteRaza(raza), 48);
    });

    // De a dos
    const R = CONFIG.COOP.REVIVIR_SEGUNDOS;
    v = de(5, 'De a dos', T ? 'En el computador, con teclado o control' : 'Si tu compañero cae, quédate cerca ' + R + ' s. No va al ranking', T ? null : [CONFIG.COOP.TECLA_MENU]);
    const v5 = v;
    const suelo = v5.alto - 38;
    [['P1', 'WASD y Espacio', 'quiltro', '#ffc46e', 0.27], ['P2', 'Flechas y Enter\no un control', 'chowchow', '#7cc4ff', 0.73]].forEach(([quien, teclas, raza, color, f]) => {
      const x = v5.ancho * f;
      const s = this.bicho(v5, x, suelo, claveSpriteRaza(raza), 56, 'correr');
      if (f > 0.5) s.setFlipX(true);
      v5.add(this.add.text(x, suelo - 60, quien, { fontFamily: FUENTE, fontSize: '14px', color, stroke: '#0b0d20', strokeThickness: 4 }).setOrigin(0.5));
      const t = this.add.text(x, suelo + 2, teclas, { fontFamily: FUENTE, fontSize: '14px', color: NOCHE_UI.texto, stroke: '#0b0d20', strokeThickness: 4, align: 'center', lineSpacing: -7 }).setOrigin(0.5, 0);
      if (t.width > v5.ancho / 2 - 6) t.setScale((v5.ancho / 2 - 6) / t.width);
      v5.add(t);
    });
    cerrar(v);
  }
}

// El auto está dibujado a lo largo: si viene parado hacia arriba, se gira para cruzar de lado
function giroHorizontal(img) { return img.height > img.width ? Math.PI / 2 : 0; }

// Suelo mojado de noche con la luz de un farol, en píxeles de 3. tono: null | 'frio' | 'rojo' | 'cielo'
function sueloGuia(escena, ancho, alto, tono) {
  const clave = 'guia_suelo_' + (tono || 'calle') + '_' + ancho + 'x' + alto;
  if (escena.textures.exists(clave)) return clave;
  const t = escena.textures.createCanvas(clave, ancho, alto);
  const ctx = t.getContext();
  const P = 3;
  const [oscuro, claro] = { frio: [[20, 24, 50], [74, 84, 122]], rojo: [[30, 13, 28], [140, 52, 48]], cielo: [[14, 17, 42], [70, 48, 92]] }[tono] || [[22, 21, 46], [140, 96, 62]];
  const azar = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const fx = tono === 'cielo' ? ancho : ancho * 0.5;
  for (let y = 0; y < alto; y += P) {
    for (let x = 0; x < ancho; x += P) {
      const d = Math.hypot((x - fx) / (ancho * 0.62), (y - alto * 0.55) / (alto * 0.85));
      let luz = Math.max(0, 1 - d);
      // Escalones de luz con tramado, como los faroles del juego
      luz = Math.min(1, Math.floor(luz * 6 + ((x / P + y / P) % 2 ? 0.25 : 0.75)) / 6);
      const piedra = tono !== 'cielo' ? azar(x / P, y / P) : 0.5; // piedritas sueltas
      const ruido = (azar(x, y) - 0.5) * 8 + (piedra > 0.965 ? 22 : piedra < 0.05 ? -16 : 0);
      const c = [0, 1, 2].map((i) => Math.max(0, Math.round(oscuro[i] + (claro[i] - oscuro[i]) * luz + ruido)));
      // Poza de lluvia: refleja el cielo y brilla en la orilla
      if (tono !== 'cielo') {
        const p = Math.hypot((x - ancho * 0.8) / (ancho * 0.17), (y - alto * 0.8) / (alto * 0.11)) + (azar(Math.floor(x / 12), 5) - 0.5) * 0.25;
        if (p < 1) { c[0] = c[0] * 0.42 + 6; c[1] = c[1] * 0.45 + 12; c[2] = c[2] * 0.6 + 34; if (y % 9 < P && azar(Math.floor(x / 15), y) > 0.8) { c[0] += 34; c[1] += 34; c[2] += 36; } }
        else if (p < 1.14) { c[0] *= 0.6; c[1] *= 0.6; c[2] *= 0.75; }
      }
      ctx.fillStyle = 'rgb(' + c.join(',') + ')';
      ctx.fillRect(x, y, P, P);
    }
  }
  if (tono === 'cielo') { // edificios con ventanas prendidas
    for (let i = 0, x = 0; x < ancho; i++) {
      const w = 30 + Math.floor(azar(i, 3) * 10) * 6;
      const h = 21 + Math.floor(azar(i, 7) * 12) * 3;
      ctx.fillStyle = 'rgba(9,11,28,0.72)';
      ctx.fillRect(x, alto - 45 - h, w - 3, h + 45);
      ctx.fillStyle = 'rgba(255,190,90,0.5)';
      for (let vy = alto - 40 - h; vy < alto - 50; vy += 12) for (let vx = x + 6; vx < x + w - 9; vx += 12) if (azar(vx, vy) > 0.72) ctx.fillRect(vx, vy, 3, 6);
      x += w;
    }
  }
  t.refresh();
  return clave;
}
