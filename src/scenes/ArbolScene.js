// Árbol de habilidades por raza (se abre desde la pantalla de inicio con
// la tecla G o el botón "Árbol"). Se compra con los huesitos guardados.
// Los datos, textos, íconos y el guardado están en src/arbol.js;
// los costos y números, en src/config.js (sección ARBOL).
// (marcoPixel viene de src/pausa.js; FUENTE, de MenuScene.js; botonPantalla,
//  margenExtra, avisoBreve y modoTactil, de src/tactil.js)
//
// Abajo de las ramas está "Colmillos afilados" (v0.22): mejora general para todas
// las razas, por niveles (↓ desde la última rama para elegirla).
//
// Teclado: ← → mejora · ↑ ↓ rama · Q / E (o 1 a 7) raza · Enter o Espacio comprar
//          R reiniciar el árbol de la raza · Esc o G volver

const ARBOL_BLOQUEADO = 0x39437a;  // borde de las mejoras bloqueadas

class ArbolScene extends Phaser.Scene {
  constructor() {
    super('ArbolScene');
  }

  init(datos) {
    // Se puede abrir con una raza ya elegida: scene.start('ArbolScene', { raza: 'galgo' })
    this.razaPedida = datos && datos.raza;
  }

  create() {
    fondoNoche(this, 'barrio', 0.3);
    crearSprites(this);
    crearTexturasObjetos(this);
    this.perro = null;
    this.perroRaza = null;
    this.e = margenExtra(); // en celular, todo se aleja un poco más de los bordes (0 en PC)
    this.capa = [];
    this.capaConfirmar = [];
    this.razas = RAZAS.filter((r) => CONFIG.RAZAS[r.id] && ramasDeRaza(r.id).length > 0);
    this.razaIndice = Math.max(0, this.razas.findIndex((r) => r.id === this.razaPedida));
    this.elegirPrimerNodo();

    const teclas = ['ESC', 'G', 'LEFT', 'RIGHT', 'UP', 'DOWN', 'Q', 'E', 'ENTER', 'SPACE', 'R', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'];
    this.teclas = {};
    teclas.forEach((t) => { this.teclas[t] = this.input.keyboard.addKey(t); });

    this.dibujar();
  }

  update() {
    const t = (nombre) => Phaser.Input.Keyboard.JustDown(this.teclas[nombre]);

    // Con la confirmación abierta solo sirven Enter (sí) y Esc (no)
    if (this.capaConfirmar.length > 0) {
      if (t('ESC')) this.cerrarConfirmar();
      else if (t('ENTER')) this.confirmarReinicio();
      return;
    }

    if (t('ESC') || t('G')) { this.scene.start('MenuScene'); return; }
    if (t('Q')) this.cambiarRaza(-1);
    if (t('E')) this.cambiarRaza(1);
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'].forEach((nombre, i) => {
      if (t(nombre) && i < this.razas.length && i !== this.razaIndice) this.cambiarRaza(i - this.razaIndice);
    });
    if (t('LEFT')) this.moverSeleccion(-1, 0);
    if (t('RIGHT')) this.moverSeleccion(1, 0);
    if (t('UP')) this.moverSeleccion(0, -1);
    if (t('DOWN')) this.moverSeleccion(0, 1);
    if (t('ENTER') || t('SPACE')) this.comprar();
    if (t('R')) this.abrirConfirmar();
  }

  // ---------------- Selección ----------------

  raza() {
    return this.razas[this.razaIndice];
  }

  ramas() {
    return ramasDeRaza(this.raza().id);
  }

  // Al cambiar de raza: la primera mejora disponible (o la primera de todas)
  elegirPrimerNodo() {
    const razaId = this.raza().id;
    this.selGeneral = false; // true = está elegido Colmillos afilados
    this.selRama = 0;
    this.selNodo = 0;
    const ramas = ramasDeRaza(razaId);
    for (let r = 0; r < ramas.length; r++) {
      const nivel = nivelRama(razaId, ramas[r].id);
      if (nivel < ARBOL_NODOS) {
        this.selRama = r;
        this.selNodo = nivel;
        return;
      }
    }
  }

  cambiarRaza(paso) {
    const n = this.razas.length;
    this.razaIndice = (this.razaIndice + paso + n) % n;
    this.elegirPrimerNodo();
    this.dibujar();
  }

  // ← → mejora, ↑ ↓ rama (v0.73). Debajo de la última rama está Colmillos afilados
  moverSeleccion(dx, dy) {
    const n = this.ramas().length;
    if (this.selGeneral) {
      if (dy < 0) { this.selGeneral = false; this.selRama = n - 1; this.dibujar(); }
      return;
    }
    if (dy > 0 && this.selRama === n - 1) { this.selGeneral = true; this.dibujar(); return; }
    this.selRama = Phaser.Math.Clamp(this.selRama + dy, 0, n - 1);
    this.selNodo = Phaser.Math.Clamp(this.selNodo + dx, 0, ARBOL_NODOS - 1);
    this.dibujar();
  }

  seleccionarGeneral() {
    this.selGeneral = true;
    this.dibujar();
  }

  seleccionar(rama, nodo) {
    this.selGeneral = false;
    this.selRama = rama;
    this.selNodo = nodo;
    this.dibujar();
  }

  // ---------------- Comprar ----------------

  comprar() {
    if (this.selGeneral) { this.comprarGeneral(); return; }
    const razaId = this.raza().id;
    const rama = this.ramas()[this.selRama];
    const i = this.selNodo;
    const estado = estadoNodo(razaId, rama.id, i);
    const w = this.scale.width;
    const aviso = (texto) => avisoBreve(this, w / 2 + 70, 50, texto);
    if (estado === 'comprado') { aviso('Ya tienes esta mejora'); return; }
    if (estado === 'bloqueado') { aviso('Primero compra "' + rama.nodos[nivelRama(razaId, rama.id)].nombre + '"'); return; }
    const costo = costoNodo(i);
    const tienes = huesitosGuardados();
    if (tienes < costo) { aviso('Te faltan ' + (costo - tienes) + ' huesitos'); return; }
    if (!comprarNodo(razaId, rama.id, i)) return;
    // Pasa sola a la siguiente mejora de la rama
    if (this.selNodo < ARBOL_NODOS - 1) this.selNodo++;
    this.dibujar();
    aviso('¡' + rama.nodos[i].nombre + ' comprada!');
  }

  // Colmillos afilados (mejora general)
  comprarGeneral() {
    const aviso = (texto) => avisoBreve(this, this.scale.width / 2 + 70, 50, texto);
    const costo = costoColmillos();
    if (costo === null) { aviso('Colmillos afilados ya está al máximo'); return; }
    const tienes = huesitosGuardados();
    if (tienes < costo) { aviso('Te faltan ' + (costo - tienes) + ' huesitos'); return; }
    if (!comprarColmillos()) return;
    this.dibujar();
    aviso('¡Colmillos afilados nivel ' + nivelColmillos() + '!');
  }

  // ---------------- Dibujo ----------------

  dibujar() {
    this.capa.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    this.capa = [];
    const capa = this.capa;
    const w = this.scale.width;
    const h = this.scale.height;
    const e = this.e;
    const raza = this.raza();
    const tactil = modoTactil();
    const texto = (x, y, t, tam, color, extra) => {
      const obj = this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, ...extra });
      capa.push(obj);
      return obj;
    };

    const x0 = 34 + e;
    capa.push(tituloNoche(this, x0, 18 + e / 2, 'Mejora a tu perro', 27));
    const total = texto(w - 34 - e, 24 + e / 2, String(huesitosGuardados()), 21, '#ffffff').setOrigin(1, 0);
    capa.push(this.add.image(total.x - total.width - 24, 37 + e / 2, 'hueso', 0).setScale(2.4));

    // Izquierda: el perro y cuántas mejoras lleva
    if (this.perroRaza !== raza.id) {
      if (this.perro) this.perro.destruir();
      this.perro = perroGrande(this, 126 + e, 292, raza.id, 4);
      this.perroRaza = raza.id;
    }
    capa.push(tituloNoche(this, 126 + e, 304, raza.nombre, 19).setOrigin(0.5, 0));
    texto(126 + e, 332, mejorasCompradas(raza.id) + ' de ' + ramasDeRaza(raza.id).length * ARBOL_NODOS + ' mejoras', 15, NOCHE_UI.suave).setOrigin(0.5, 0);
    capa.push(...botonNoche(this, 92 + e, 384, 56, 42, '<', false, () => this.cambiarRaza(-1), 18).objetos);
    capa.push(...botonNoche(this, 160 + e, 384, 56, 42, '>', false, () => this.cambiarRaza(1), 18).objetos);

    // Centro: una rama por fila
    this.ramas().forEach((rama, r) => this.dibujarRama(rama, r, 262 + e, 126 + e / 2 + r * 114, 104));
    this.dibujarGeneral(232 + e, 456, 440, 42);

    // Derecha: la mejora elegida
    const px = 700 + e / 2;
    if (this.selGeneral) this.dibujarPanelGeneral(px, 74 + e / 2, w - 34 - e - px, 403 - e / 2);
    else this.dibujarPanel(px, 74 + e / 2, w - 34 - e - px, 403 - e / 2);

    capa.push(...botonNoche(this, w - 34 - e - 95, h - 30 - e / 2, 190, 34, 'Reiniciar mejoras', false, () => this.abrirConfirmar(), 12).objetos);
    if (tactil) capa.push(...botonNoche(this, x0 + 70, h - 38 - e / 2, 140, 40, 'Volver', false, () => this.scene.start('MenuScene'), 14).objetos);
    capa.push(...leyendaTeclas(this, [['← → ↑ ↓', 'Elegir'], ['Enter', 'Comprar'], ['Q E', 'Cambiar perro'], ['Esc', 'Volver']]));
  }

  // Rombo de una mejora
  rombo(g, cx, cy, r, color) {
    g.fillStyle(color, 1).fillPoints([{ x: cx, y: cy - r }, { x: cx + r, y: cy }, { x: cx, y: cy + r }, { x: cx - r, y: cy }], true);
  }

  // Una rama: su nombre y sus 4 mejoras de izquierda a derecha
  dibujarRama(rama, r, x0, cy, paso) {
    const capa = this.capa;
    const razaId = this.raza().id;
    const nivel = nivelRama(razaId, rama.id);
    const radio = 29;
    capa.push(tituloNoche(this, x0 - 30, cy - 52, rama.nombre, 14).setColor(colorTextoCol(rama.color)).setShadow(0, 2, '#0b0d20', 0));
    const g = this.add.graphics();
    capa.push(g);
    for (let i = 0; i < ARBOL_NODOS - 1; i++) {
      g.fillStyle(i + 1 < nivel ? rama.color : ARBOL_BLOQUEADO, 1).fillRect(x0 + i * paso + radio, cy - 3, paso - radio * 2, 6);
    }
    for (let i = 0; i < ARBOL_NODOS; i++) {
      const cx = x0 + i * paso;
      const estado = estadoNodo(razaId, rama.id, i);
      const elegido = !this.selGeneral && r === this.selRama && i === this.selNodo;
      if (elegido) {
        const cursor = this.add.graphics();
        this.rombo(cursor, cx, cy, radio + 6, 0xffffff);
        this.tweens.add({ targets: cursor, alpha: 0.4, duration: 450, yoyo: true, repeat: -1 });
        capa.push(cursor);
      }
      // comprada: llena; disponible: borde de color; bloqueada: apagada
      const d = this.add.graphics();
      capa.push(d);
      this.rombo(d, cx, cy, radio + 2, NOCHE_UI.tinta);
      this.rombo(d, cx, cy, radio - 1, estado === 'bloqueado' ? 0x2a3162 : rama.color);
      if (estado !== 'comprado') this.rombo(d, cx, cy, radio - 5, 0x141935);
      const icono = i === ARBOL_NODOS - 1 ? 'estrella' : rama.icono; // la última es la especial
      dibujarIconoArbol(d, cx - 12, cy - 12, estado === 'bloqueado' ? 'candado' : icono, 3,
        estado === 'comprado' ? 0x1a1230 : estado === 'disponible' ? rama.color : 0x4a568f);
      capa.push(this.add.text(cx, cy + 33, rama.nodos[i].nombre, {
        fontFamily: FUENTE, fontSize: '13px', color: estado === 'bloqueado' ? '#8f99cc' : NOCHE_UI.texto, align: 'center', lineSpacing: -5, wordWrap: { width: paso - 4 },
        stroke: '#0b0d20', strokeThickness: 3
      }).setOrigin(0.5, 0));
      const zona = this.add.zone(cx, cy + 10, paso - 4, 92).setInteractive({ useHandCursor: true });
      zona.on('pointerdown', () => this.seleccionar(r, i));
      capa.push(zona);
    }
  }

  // Colmillos afilados (mejora para todos los perros): un cuadrito por nivel
  dibujarGeneral(x, cy, ancho, alto) {
    const capa = this.capa;
    const nivel = nivelColmillos();
    const total = nivelesColmillos();
    const g = this.add.graphics();
    capa.push(g);
    panelNoche(g, x, cy - alto / 2, ancho, alto, this.selGeneral);
    dibujarIconoArbol(g, x + 12, cy - 12, 'mordida', 3, 0xffffff);
    capa.push(this.add.text(x + 48, cy, 'Colmillos afilados, para todos', { fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.texto }).setOrigin(0, 0.5));
    for (let i = 0; i < total; i++) g.fillStyle(i < nivel ? NOCHE_UI.ambar : 0x333b68, 1).fillRect(x + ancho - 14 - (total - i) * 22, cy - 8, 17, 17);
    const zona = this.add.zone(x + ancho / 2, cy, ancho, alto + 6).setInteractive({ useHandCursor: true });
    zona.on('pointerdown', () => this.seleccionarGeneral());
    capa.push(zona);
  }

  // Panel de la derecha (v0.73): nombre, qué hace, costo y botón Comprar
  dibujarDetalle(x, y, ancho, alto, d) {
    const capa = this.capa;
    const anchoTexto = ancho - 28;
    const texto = (yy, t, tam, color) => {
      const o = this.add.text(x + 14, yy, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -2, wordWrap: { width: anchoTexto } });
      capa.push(o);
      return o;
    };
    const g = this.add.graphics();
    panelNoche(g, x, y, ancho, alto, true, 0.95);
    capa.push(g);
    const nombre = tituloNoche(this, x + 14, y + 14, d.nombre, 17).setColor(d.color).setWordWrapWidth(anchoTexto).setShadow(0, 2, '#0b0d20', 0);
    capa.push(nombre);
    const sub = texto(nombre.y + nombre.height + 6, d.sub, 13, NOCHE_UI.suave);
    texto(sub.y + sub.height + 10, d.efecto, 15, NOCHE_UI.texto);
    const ye = y + alto - 146;
    if (d.costo === null) texto(ye + 22, d.tengo, 17, NOCHE_UI.titulo);
    else {
      const queda = huesitosGuardados() - d.costo;
      texto(ye, 'Cuesta', 14, NOCHE_UI.suave);
      texto(ye + 14, String(d.costo), 24, '#ffffff');
      texto(ye + 46, d.falta || (queda >= 0 ? 'Te quedarían ' + queda : 'Te faltan ' + -queda), 14, !d.falta && queda >= 0 ? NOCHE_UI.suave : '#ff9a8a');
    }
    // Aunque no se pueda, al tocarlo comprar() explica por qué
    const b = botonNoche(this, x + ancho / 2, y + alto - 36, ancho - 28, 46, d.costo === null ? 'Ya la tienes' : 'Comprar', d.puede, () => this.comprar(), 17);
    capa.push(...b.objetos);
  }

  dibujarPanelGeneral(x, y, ancho, alto) {
    const nivel = nivelColmillos();
    const total = nivelesColmillos();
    const costo = costoColmillos();
    const por = Math.round((CONFIG.ARBOL.COLMILLOS_DANIO_POR_NIVEL || 0) * 100);
    this.dibujarDetalle(x, y, ancho, alto, {
      nombre: 'Colmillos afilados', color: NOCHE_UI.titulo, sub: 'Nivel ' + nivel + ' de ' + total + ', para todos los perros',
      efecto: '+' + por + '% de daño en todos tus ataques por nivel.\nAhora: +' + Math.round(bonusColmillos() * 100) + '%.\nNo se pierde al reiniciar las mejoras de un perro.',
      costo, tengo: 'Al máximo', puede: costo !== null && huesitosGuardados() >= costo
    });
  }

  dibujarPanel(x, y, ancho, alto) {
    const razaId = this.raza().id;
    const rama = this.ramas()[this.selRama];
    const i = this.selNodo;
    const estado = estadoNodo(razaId, rama.id, i);
    const costo = costoNodo(i);
    this.dibujarDetalle(x, y, ancho, alto, {
      nombre: rama.nodos[i].nombre, color: colorTextoCol(rama.color),
      sub: i === ARBOL_NODOS - 1 ? 'Habilidad especial de ' + rama.nombre : rama.nombre + ', mejora ' + (i + 1) + ' de ' + ARBOL_NODOS,
      efecto: textoNodo(razaId, rama.id, i), costo: estado === 'comprado' ? null : costo, tengo: 'Ya la tienes',
      falta: estado === 'bloqueado' ? 'Primero: ' + rama.nodos[nivelRama(razaId, rama.id)].nombre : '',
      puede: estado === 'disponible' && huesitosGuardados() >= costo
    });
  }

  // ---------------- Reiniciar el árbol de la raza (pide confirmar) ----------------

  abrirConfirmar() {
    if (this.capaConfirmar.length > 0) return;
    const raza = this.raza();
    const w = this.scale.width;
    const h = this.scale.height;
    const gastado = gastadoEnRaza(raza.id);
    if (mejorasCompradas(raza.id) === 0 && gastado === 0) {
      avisoBreve(this, w / 2 + 70, 50, raza.nombre + ' todavía no tiene mejoras');
      return;
    }
    const devolucion = CONFIG.ARBOL.DEVOLUCION === undefined ? 1 : CONFIG.ARBOL.DEVOLUCION;
    const devuelve = Math.floor(gastado * devolucion);
    const capa = this.capaConfirmar;
    const tactil = modoTactil();

    // El fondo oscuro tapa los toques a lo de atrás
    capa.push(this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.75).setInteractive());
    const g = this.add.graphics();
    marcoPixel(g, w / 2 - 270, h / 2 - 110, 540, 220, 0xef5350, 0x2b1d24);
    capa.push(g);
    capa.push(this.add.text(w / 2, h / 2 - 72, '¿Reiniciar el árbol de ' + raza.nombre + '?', {
      fontFamily: FUENTE, fontSize: '24px', color: '#ef9a9a', fontStyle: 'bold'
    }).setOrigin(0.5));
    capa.push(this.add.text(w / 2, h / 2 - 22,
      'Se quitan sus ' + mejorasCompradas(raza.id) + ' mejoras y te devolvemos\n' +
      devuelve + ' huesitos (el ' + Math.round(devolucion * 100) + '% de lo gastado).\nLas otras razas no cambian.', {
        fontFamily: FUENTE, fontSize: '15px', color: '#ffffff', align: 'center'
      }).setOrigin(0.5));
    capa.push(...botonPantalla(this, w / 2 - 125, h / 2 + 58, 210, 38, tactil ? 'Sí, reiniciar' : 'Sí, reiniciar (Enter)', 0xef5350,
      () => this.confirmarReinicio(), 15));
    capa.push(...botonPantalla(this, w / 2 + 125, h / 2 + 58, 210, 38, tactil ? 'Cancelar' : 'Cancelar (Esc)', 0xffb356,
      () => this.cerrarConfirmar(), 15));
  }

  confirmarReinicio() {
    const raza = this.raza();
    const devuelto = reiniciarArbolRaza(raza.id);
    this.cerrarConfirmar();
    this.elegirPrimerNodo();
    this.dibujar();
    avisoBreve(this, this.scale.width / 2 + 70, 50, 'Árbol de ' + raza.nombre + ' reiniciado: +' + devuelto + ' huesitos');
  }

  cerrarConfirmar() {
    this.capaConfirmar.forEach((o) => o.destroy());
    this.capaConfirmar = [];
  }
}
