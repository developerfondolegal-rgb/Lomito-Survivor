// ===============================================================
//  RINCÓN DE APUESTAS (v0.76: rediseñado como un rincón de callejón)
//  Se abre en dos momentos:
//   - modo 'fase': al cambiar de fase la noche. La partida queda
//     congelada detrás y solo se apuestan los huesitos de la partida.
//     "Seguir jugando" (Esc) vuelve a la partida justo donde estaba.
//   - modo 'fin': al terminar la partida (tecla M) o desde el inicio (B).
//     Se apuesta el total guardado o 1 copia de un coleccionable.
//     "Salir" (Esc) va a la pantalla de inicio.
//
//  En la mesa se ve todo lo que importa: a la izquierda lo que arriesgas,
//  a la derecha lo que pone el Guarén (lo que ganas) y al centro ruedan los dados.
//
//  Los pagos y probabilidades están en src/config.js, sección APUESTAS
//  (ahí está calculado el valor esperado de cada juego).
//  Dibujos: src/apuestas_arte.js y src/apuestas_personajes.js. Dados: src/apuestas_dados.js.
//  Los huesitos están en src/huesitos.js; los coleccionables, en src/coleccionables.js.
// ===============================================================

// Los tres juegos (los números están en CONFIG.APUESTAS). regla = lo que explica el Guarén
const JUEGOS_APUESTA = [
  { id: 'exacto', nombre: 'Número exacto', pago: () => CONFIG.APUESTAS.EXACTO_PAGO, aciertas: () => 1 / 6,
    regla: 'Elige un número del 1 al 6. Tiras un dado: si sale ese, ganas.' },
  { id: 'maquina', nombre: 'Contra el Guarén', pago: () => CONFIG.APUESTAS.MAQUINA_PAGO, aciertas: () => 575 / 1296,
    regla: 'Dos dados tú, dos dados yo. Gana la suma más alta. Si empatamos, gano yo.' },
  { id: 'bajoalto', nombre: 'Bajo o alto', pago: () => CONFIG.APUESTAS.BAJO_ALTO_PAGO, aciertas: () => 0.5 * (1 - CONFIG.APUESTAS.GATO_PROBABILIDAD),
    regla: 'Bajo es 1, 2 o 3. Alto es 4, 5 o 6. Y si aparece el gato... mejor ni lo nombro.' }
];

const FRASES_GUAREN = {
  fase: ['La noche cambió de fase. ¿Una apuestita antes de seguir?', 'Pasa, lomito. Aquí adentro no te persigue nadie.'],
  fin: ['Bienvenido al Rincón. La casa casi siempre gana, te aviso.', 'Siéntate, lomito. Los dados están limpios. Yo, más o menos.'],
  sinNada: ['Sin huesitos no hay mesa, lomito. Vuelve cuando juntes algunos.'],
  agita: ['Agítalo bien, sin chuparlo.', '¡Que ruede!', 'Suelta el vaso, no te lo comas.', 'Sin mirar para el lado...'],
  casa: ['Ahora me toca a mí...', 'Mira y aprende.', 'Muñeca de profesional.'],
  gana: ['¡No puede ser! Revisen ese dado.', 'Toma tus huesitos y no lo andes contando.', 'Suerte de perro, literalmente.', 'Bah. Los traía contados para el arriendo.'],
  pierde: ['Los dados no muerden. Yo tampoco. Mucho.', 'Eso se va directo al saco.', 'Gracias por cooperar con el queso.', 'Casi nadie le gana a la casa, no te sientas mal.'],
  racha: ['Por hoy ya está, lomito. Guarda tus huesitos y vuelve otro día.', 'Hazme caso: anda a pasear. Los dados no se van a ir a ninguna parte.'],
  empate: ['¡Empate! Y el empate es mío. Está escrito en el paño, letra chica.'],
  gato: ['¿Ya... ya se fue?', 'Yo no estoy. Aquí no hay ningún guarén.', 'Con ese no se discute. La apuesta se pierde.']
};

const MENSAJES_GATO = [
  'El gato saltó a la mesa y botó el dado.',
  'El gato se sentó encima del dado. La casa gana.',
  'El gato botó el dado mirándote a los ojos.',
  'El gato tiró todo. Fue muy tierno, eso sí.'
];

function tirarDado() {
  return Phaser.Math.Between(1, 6);
}

// Número con decimales en español: 1.8 -> "1,8"
function numeroApuesta(n) {
  return String(Math.round(n * 100) / 100).replace('.', ',');
}
const milesApuesta = (n) => n.toLocaleString('es-CL');

// Dónde va cada cosa (píxeles de pantalla)
const APU_LUGAR = {
  perro: { x: 88, y: 408, escala: 4 }, guaren: { x: 858, y: 318 }, saco: { x: 906, y: 414 },
  tuya: { x: 286, y: 326 }, suya: { x: 688, y: 326 }, // los dos montones
  dado: { x: 480, y: 322 }, tuyos: [{ x: 378, y: 314 }, { x: 442, y: 326 }], suyos: [{ x: 596, y: 314 }, { x: 532, y: 326 }],
  ampolleta: { x: 480, y0: 70, largo: 134 }, carteles: [298, 480, 662], cartelY: 63
};

// ---------------- Montón de huesitos ----------------

// Puestos del montón, en el orden en que se van llenando: una capa sobre otra
const APU_PUESTOS = (function puestosDelMonton() {
  const puestos = [];
  const capa = (n, r, alto, fase) => { for (let i = 0; i < n; i++) { const a = fase + (i / n) * Math.PI * 2; puestos.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.42, z: alto, giro: (i * 5 + n) % 4 }); } };
  capa(1, 0, 0, 0); capa(6, 24, 0, 0.4); capa(4, 15, 9, 0.2); capa(2, 7, 18, 0.6);
  capa(9, 42, 0, 0.1); capa(6, 30, 9, 0.7); capa(4, 18, 18, 1.1); capa(3, 9, 27, 0); capa(1, 0, 36, 0);
  capa(4, 52, 0, 0.8);
  return puestos;
})();
// Cuántos huesos se dibujan para una cantidad (crece rápido al principio)
const huesosDelMonton = (cantidad) => Math.max(cantidad > 0 ? 1 : 0, Math.min(APU_PUESTOS.length, Math.round(Math.sqrt(cantidad) * 1.42)));

function crearMontonApu(escena, x, y) {
  const m = { x, y, piezas: [], clave: '' };
  const sombra = escena.add.image(x, y + 8, texturaSombraApu(escena)).setScale(3).setAlpha(0).setDepth(13);
  m.limpiar = () => { m.piezas.forEach((p) => { escena.tweens.killTweensOf(p); p.destroy(); }); m.piezas = []; m.clave = ''; sombra.setAlpha(0); };
  // textura = 'apu_hueso' o el dibujo de un coleccionable; n = cuántas piezas
  m.poner = (textura, n, animar) => {
    if (m.clave !== textura || (textura !== 'apu_hueso' && m.piezas.length !== n)) m.limpiar(); // los tesoros van en fila: se acomodan de nuevo
    m.clave = textura;
    while (m.piezas.length > n) { const p = m.piezas.pop(); escena.tweens.killTweensOf(p); p.destroy(); }
    const desde = m.piezas.length;
    for (let i = desde; i < n; i++) {
      const col = textura !== 'apu_hueso';
      const q = col ? { x: (i - (n - 1) / 2) * 31, y: (i % 2) * 8, z: 10, giro: 0 } : APU_PUESTOS[i];
      const p = escena.add.image(Math.round((x + q.x) / 3) * 3, Math.round((y + q.y - q.z) / 3) * 3, textura, q.giro)
        .setScale(col && n > 1 ? 2 : 3).setDepth(14 + q.z / 100 + q.y / 1000);
      m.piezas.push(p);
      if (animar) {
        const alto = p.y;
        p.setAlpha(0);
        escena.tweens.add({ targets: p, y: { from: alto - 70, to: alto }, alpha: { from: 1, to: 1 }, duration: 260, delay: Math.min(260, (i - desde) * 24), ease: 'Bounce.easeOut' });
      }
    }
    escena.tweens.add({ targets: sombra, alpha: n ? 0.45 : 0, scaleX: textura === 'apu_hueso' ? 2 + Math.min(2, n / 14) : 2.4 + n * 0.4, duration: 120 });
  };
  // Las piezas vuelan en arco hacia otro lado
  m.volar = (px, py, alLlegar) => {
    const piezas = m.piezas;
    m.piezas = [];
    m.clave = '';
    sombra.setAlpha(0);
    piezas.forEach((p, i) => {
      escena.tweens.killTweensOf(p);
      p.setDepth(40);
      const x0 = p.x;
      const y0 = p.y;
      const fx = px + ((i * 37) % 40) - 20;
      const fy = py + ((i * 23) % 18) - 9;
      escena.tweens.addCounter({
        from: 0, to: 1, duration: 420, delay: i * Math.min(26, 380 / piezas.length), ease: 'Sine.easeIn',
        onUpdate: (t) => { if (!p.active) return; const k = t.getValue(); p.setPosition(x0 + (fx - x0) * k, y0 + (fy - y0) * k - Math.sin(k * Math.PI) * 74); },
        onComplete: () => { if (p.active) p.destroy(); if (i % 3 === 0) sonido(escena, 'apuestaHueso', { tono: 1 + i * 0.02 }); if (i === 0 && alLlegar) alLlegar(); }
      });
    });
    return piezas;
  };
  return m;
}

class ApuestasScene extends Phaser.Scene {
  constructor() {
    super('ApuestasScene');
  }

  init(datos) {
    this.modo = datos && datos.modo === 'fase' ? 'fase' : 'fin';
  }

  create() {
    const A = CONFIG.APUESTAS;
    if (this.modo === 'fase') musicaEnPausa(true); // la música del mapa sigue, más bajita
    else musicaMenu(this);                         // v0.44: al salir de la partida vuelve la música del menú
    this.anims.resumeAll(); // por si venimos de la pantalla final (animaciones en pausa)
    crearSprites(this);
    crearTexturasColeccionables(this);
    crearTexturasApuestas(this);
    crearPersonajesApuestas(this);

    this.juego = 0;                       // índice en JUEGOS_APUESTA
    this.numeroElegido = 6;               // Número exacto
    this.alto = true;                     // Bajo o alto: true = alto
    this.apostarColeccionable = false;    // modo fin: false = huesitos guardados, true = 1 copia
    this.colIndice = 0;                   // coleccionable elegido
    this.monto = A.MINIMO;
    this.tirando = false;
    this.pasos = [];                      // la animación de la tirada, paso a paso
    this.resultado = null;                // lo último que salió (para pintar la casilla)
    this.encima = null;                   // casilla bajo el mouse
    this.reloj = 0;
    this.bloqueo = A.ESPERA_AL_ABRIR_MS;  // no toma teclas todavía: venías esquivando con Espacio
    this.perdidas = 0;                    // seguidas; a la cuarta el Guarén te manda a pasear
    this.dados = [];
    this.gato = null;
    this.vaiven = 0;                      // cuánto se balancea la ampolleta
    this.saldoVisto = this.disponibleHuesitos();
    this.saldoMeta = this.saldoVisto;

    // La partida está congelada y tapada: no hace falta dibujarla
    if (this.modo === 'fase') {
      this.scene.setVisible(false, 'GameScene');
      this.events.once('shutdown', () => this.scene.setVisible(true, 'GameScene'));
    }
    this.cameras.main.setBackgroundColor(NOCHE_UI.tinta);
    this.cameras.main.fadeIn(180, 11, 13, 32);

    this.crearLugar();
    this.crearPersonajes();
    this.crearInterfaz();

    const teclado = this.input.keyboard;
    this.teclas = {
      izq: teclado.addKey('LEFT'), der: teclado.addKey('RIGHT'),
      arriba: teclado.addKey('UP'), abajo: teclado.addKey('DOWN'),
      uno: teclado.addKey('ONE'), dos: teclado.addKey('TWO'), tres: teclado.addKey('THREE'),
      tab: teclado.addKey('TAB'), espacio: teclado.addKey('SPACE'), enter: teclado.addKey('ENTER'),
      esc: teclado.addKey('ESC')
    };
    // Un toque en cualquier parte apura la tirada
    this.input.on('pointerdown', () => { if (this.tirando) this.saltarTirada(); });

    this.ajustarMonto();
    if (this.modo === 'fin' && this.disponibleHuesitos() < A.MINIMO && coleccionablesQueTienes().length > 0) {
      this.apostarColeccionable = true; // sin huesitos: se parte en coleccionables
    }
    this.refrescar(true);
    if (this.hayAlgo()) this.decir(this.modo, 'habla');
    else this.decir('sinNada', 'encoge');
  }

  update(tiempo, delta) {
    delta = Math.min(delta, 50); // si la pestaña estuvo tapada, sigue sin saltos
    this.reloj += delta;
    this.bloqueo -= delta;
    this.animarLugar(delta);
    this.avanzarTirada(delta);
    this.leerTeclas();
  }

  leerTeclas() {
    const t = this.teclas;
    // Una tecla que ya venía apretada desde la partida no cuenta
    const just = (k) => Phaser.Input.Keyboard.JustDown(k) && !(k.originalEvent && k.originalEvent.repeat);
    const tocadas = {};
    Object.keys(t).forEach((n) => { tocadas[n] = just(t[n]); });
    if (this.bloqueo > 0) return;
    if (this.tirando) {
      if (tocadas.esc || tocadas.espacio || tocadas.enter) this.saltarTirada();
      return;
    }
    if (tocadas.esc) { this.salir(); return; }
    if (tocadas.uno) this.elegirJuego(0);
    if (tocadas.dos) this.elegirJuego(1);
    if (tocadas.tres) this.elegirJuego(2);
    if (tocadas.tab) this.cambiarQueApostar();
    if (tocadas.izq) this.cambiarMonto(-1);
    if (tocadas.der) this.cambiarMonto(1);
    if (tocadas.arriba) this.cambiarEleccion(1);
    if (tocadas.abajo) this.cambiarEleccion(-1);
    // Dejar apretada una flecha sigue cambiando el monto
    [[t.izq, -1], [t.der, 1]].forEach(([k, paso]) => {
      if (!this.apostarColeccionable && k.isDown && k.getDuration() > 380 && this.reloj > (this.repiteEn || 0)) { this.repiteEn = this.reloj + 55; this.cambiarMonto(paso); }
    });
    if (tocadas.espacio || tocadas.enter) this.tirar();
  }

  // ---------------- Saldo ----------------

  escenaJuego() {
    return this.scene.get('GameScene');
  }

  // Huesitos que se pueden apostar ahora
  disponibleHuesitos() {
    return this.modo === 'fase' ? huesitosDePartida(this.escenaJuego()) : huesitosGuardados();
  }

  // Cambia el saldo de huesitos (y guarda al instante)
  cambiarSaldo(cambio) {
    if (this.modo === 'fase') this.escenaJuego().huesitosApuestas += cambio;
    else sumarHuesitos(cambio);
  }

  coleccionableElegido() {
    const lista = coleccionablesQueTienes();
    if (lista.length === 0) return null;
    this.colIndice = Phaser.Math.Clamp(this.colIndice, 0, lista.length - 1);
    return lista[this.colIndice];
  }

  // ¿Hay algo para apostar con lo elegido?
  puedeApostar() {
    if (this.apostarColeccionable) return this.coleccionableElegido() !== null;
    return this.disponibleHuesitos() >= CONFIG.APUESTAS.MINIMO;
  }

  // ¿Hay algo para apostar en este rincón?
  hayAlgo() {
    if (this.disponibleHuesitos() >= CONFIG.APUESTAS.MINIMO) return true;
    return this.modo === 'fin' && coleccionablesQueTienes().length > 0;
  }

  // El monto queda entre el mínimo y el máximo, y nunca más de lo que tienes
  ajustarMonto() {
    const A = CONFIG.APUESTAS;
    const tope = Math.min(A.MAXIMO, this.disponibleHuesitos());
    this.monto = Math.max(A.MINIMO, Math.min(this.monto, tope));
  }

  // Copias extra si ganas con un coleccionable: (pago − 1) hacia abajo, mínimo 1
  copiasSiGanas() {
    return Math.max(1, Math.floor(JUEGOS_APUESTA[this.juego].pago() - 1));
  }

  // Lo que se suma si ganas (sin contar lo apostado)
  huesitosSiGanas() {
    return Math.floor(this.monto * JUEGOS_APUESTA[this.juego].pago()) - this.monto;
  }

  // ---------------- Controles ----------------

  elegirJuego(i) {
    if (this.tirando || i === this.juego) return;
    this.juego = i;
    this.limpiarMesa();
    this.carteles[i].golpe = 1;
    sonidoCartaV2(this, 'hover');
    this.refrescar(true);
    this.decirTexto(JUEGOS_APUESTA[i].regla, 'habla');
  }

  cambiarQueApostar(coleccionable) {
    if (this.tirando || this.modo !== 'fin') return;
    const quiere = coleccionable === undefined ? !this.apostarColeccionable : coleccionable;
    if (quiere === this.apostarColeccionable || (quiere && coleccionablesQueTienes().length === 0)) return;
    this.apostarColeccionable = quiere;
    this.limpiarMesa();
    sonidoCartaV2(this, 'hover');
    this.refrescar(true);
  }

  // Flechas izquierda / derecha: el monto o el coleccionable
  cambiarMonto(paso) {
    if (this.tirando || !this.hayAlgo()) return;
    if (this.apostarColeccionable) {
      const n = coleccionablesQueTienes().length;
      if (n < 2) return;
      this.colIndice = (this.colIndice + paso + n) % n;
    } else {
      const antes = this.monto;
      // de vuelta a los múltiplos del paso si el tope lo dejó en un número raro
      const P = CONFIG.APUESTAS.PASO;
      this.monto = paso > 0 ? (Math.floor(this.monto / P) + 1) * P : (Math.ceil(this.monto / P) - 1) * P;
      this.ajustarMonto();
      if (this.monto === antes) return;
      sonido(this, 'apuestaHueso', { tono: 0.8 + Math.min(1, this.monto / 200) * 0.7 });
    }
    this.limpiarMesa();
    this.refrescar(true);
  }

  // Flechas arriba / abajo: el número (Número exacto) o bajo/alto
  cambiarEleccion(paso) {
    const id = JUEGOS_APUESTA[this.juego].id;
    if (id === 'exacto') this.elegirCasilla(((this.numeroElegido - 1 + paso + 6) % 6) + 1);
    else if (id === 'bajoalto') this.elegirCasilla(!this.alto);
  }

  elegirCasilla(valor) {
    if (this.tirando) return;
    const id = JUEGOS_APUESTA[this.juego].id;
    if (id === 'exacto') this.numeroElegido = valor;
    else if (id === 'bajoalto') this.alto = valor;
    else return;
    this.limpiarMesa();
    sonido(this, 'apuestaMarcar');
    this.refrescar();
  }

  salir() {
    if (this.tirando || this.bloqueo > 0) return;
    this.bloqueo = 1e9; // que no salga dos veces
    this.tweens.killAll();
    if (this.modo === 'fase') {
      musicaEnPausa(false);
      this.scene.resume('GameScene'); // la partida sigue justo donde estaba
      this.scene.stop();
    } else {
      this.scene.start('MenuScene');
    }
  }

  // ---------------- El lugar ----------------

  crearLugar() {
    const L = APU_LUGAR;
    const img = (x, y, clave, cuadro, prof) => this.add.image(x, y, clave, cuadro).setScale(APU_ESCALA).setDepth(prof);
    const ADD = Phaser.BlendModes.ADD;
    this.add.image(0, 0, 'apu_fondo').setOrigin(0).setScale(APU_ESCALA).setDepth(0).setInteractive();

    // El gato, mirando desde arriba de la pandereta
    this.gatoLejos = img(708, 42, 'apu_gato_lejos', 0, 1);
    // Neón
    this.neon = [0, 1].map((i) => img(76, 134, 'apu_neon', i, 1));
    this.neonHalo = [[52, 0xff4fb0], [114, 0x3fb8ff]].map(([x, c]) => this.add.image(x, 134, texturaHalo(this)).setBlendMode(ADD).setTint(c).setScale(2.6).setAlpha(0.3).setDepth(1));
    const aviso = this.add.text(174, 115, 'BUSCADO', { fontFamily: FUENTE_TITULO, fontSize: '8px', color: '#6a1b2e' }).setOrigin(0.5).setDepth(1);
    aviso.setScale(Math.min(1, 50 / aviso.width)); // en celular la letra mínima es más grande
    [[362, 'HOY NO SE FÍA'], [600, 'MAÑANA SÍ']].forEach(([x, t]) => this.add.text(x, 216, t, { fontFamily: FUENTE_TITULO, fontSize: '15px', color: '#5b1f2c' }).setOrigin(0.5).setAlpha(0.72).setDepth(1));

    // Lluvia (detrás de los personajes)
    const lluvia = texturaLluvia(this);
    this.lluvia = [[2, 0.4, -170, 760], [3, 0.24, -240, 980]].map(([e, a, vx, vy]) =>
      ({ img: this.add.tileSprite(0, 0, 960, 540, lluvia).setOrigin(0).setTileScale(e).setAlpha(a).setDepth(2), vx, vy, e }));
    this.gotas = Array.from({ length: modoTactil() ? 5 : 12 }, () => ({ img: this.add.ellipse(0, 0, 14, 5).setStrokeStyle(2, 0x9fc4ff, 1).setDepth(2).setVisible(false), ms: Math.random() * 700 }));

    // El cordel con los carteles tapa el cable: la ampolleta cuelga por detrás
    this.cable = this.add.graphics().setDepth(3);
    this.halo = this.add.image(480, 200, texturaHalo(this)).setBlendMode(ADD).setTint(0xffa850).setScale(5.5).setAlpha(0.5).setDepth(3);
    this.ampolleta = img(480, 200, 'apu_ampolleta', 0, 4);
    this.cono = this.add.image(480, 214, 'apu_cono').setOrigin(0.5, 0).setScale(APU_ESCALA).setBlendMode(ADD).setTint(0xffa850).setAlpha(0.42).setDepth(30);
    this.polillas = [0, 1].map((i) => ({ img: this.add.rectangle(480, 200, 3, 3, 0xf6dfb0).setDepth(5), fase: i * 2.4, r: 34 + i * 14 }));

    // El paño: las casillas se vuelven a pintar con cada cambio
    pintarPanoApu(this, { juego: 'exacto' });
    img(0, (APU_FILA.y0 - 3) * APU_ESCALA, 'apu_pano', undefined, 6).setOrigin(0);

    this.saco = img(L.saco.x, L.saco.y, 'apu_saco', 0, 12);

    // Sombra de abajo, para leer los botones
    const g = this.add.graphics().setDepth(50);
    g.fillGradientStyle(NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, 0, 0, 0.96, 0.96).fillRect(0, 436, 960, 44);
    g.fillStyle(NOCHE_UI.tinta, 0.96).fillRect(0, 480, 960, 60);
    g.fillGradientStyle(NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, NOCHE_UI.tinta, 0.85, 0.85, 0, 0).fillRect(0, 0, 960, 64);
  }

  animarLugar(delta) {
    const t = this.reloj / 1000;
    const L = APU_LUGAR.ampolleta;
    this.vaiven = Math.max(0.025, this.vaiven - delta * 0.00022);
    const a = Math.sin(t * (this.vaiven > 0.05 ? 4.2 : 1.7)) * this.vaiven;
    const x = L.x + Math.sin(a) * L.largo;
    const y = L.y0 + Math.cos(a) * L.largo;
    this.cable.clear().lineStyle(3, 0x0b0814, 1).lineBetween(L.x, 0, L.x, L.y0).lineBetween(L.x, L.y0, x, y - 24);
    const parpadeo = this.parpadeo > this.reloj ? (Math.sin(this.reloj * 0.09) > 0 ? 0.25 : 1) : 1;
    this.ampolleta.setPosition(Math.round(x), Math.round(y)).setTint(parpadeo < 1 ? 0x8a6a50 : 0xffffff);
    this.halo.setPosition(x, y + 4).setAlpha((0.46 + Math.sin(t * 9) * 0.015) * parpadeo);
    this.cono.setPosition(x, y + 14).setRotation(-a * 0.8).setAlpha((0.4 + Math.sin(t * 9) * 0.012) * parpadeo);
    this.polillas.forEach((p) => p.img.setPosition(Math.round((x + Math.cos(t * 2.3 + p.fase) * p.r + Math.sin(t * 7 + p.fase) * 6) / 3) * 3, Math.round((y + Math.sin(t * 3.1 + p.fase * 2) * p.r * 0.5) / 3) * 3).setVisible(Math.sin(t * 40 + p.fase) > -0.5));

    this.lluvia.forEach((c) => { c.img.tilePositionX -= (c.vx * delta) / 1000 / c.e; c.img.tilePositionY -= (c.vy * delta) / 1000 / c.e; });
    this.gotas.forEach((s) => {
      s.ms -= delta;
      if (s.ms <= 0) { s.ms = 380 + Math.random() * 500; const izq = Math.random() < 0.5; s.img.setPosition(izq ? Math.random() * 190 : 790 + Math.random() * 170, 452 + Math.random() * 40).setVisible(true); }
      s.img.setScale(1.6 - s.ms / 600).setAlpha(Math.max(0, Math.min(0.5, s.ms / 500)));
    });

    // Neón cansado: a ratos falla
    const falla = (n) => (Math.sin(t * 1.3 + n * 2) > 0.96 && Math.sin(t * 47) > 0 ? 0.25 : 1);
    this.neon.forEach((n, i) => { const v = i === 1 ? 0.55 + 0.45 * (Math.sin(t * 3.4) > -0.2) : 1; n.setAlpha(v * falla(i)); this.neonHalo[i].setAlpha(0.3 * v * falla(i)); });
    if (this.gato && this.gatoLame) this.gato.setFrame(t % 4 < 2.4 ? 5 + (Math.floor(t * 3) % 2) : t % 4 < 2.55 ? 2 : 1); // se lame y te mira
    if (this.gatoLejos.visible) this.gatoLejos.setFrame(t % 4.1 < 0.16 ? 1 : 0);

    // Los carteles se balancean cuando algo los mueve
    this.carteles.forEach((c, i) => { c.golpe = Math.max(0, c.golpe - delta / 700); c.caja.setAngle(Math.sin(t * 13 + i) * 3 * c.golpe * c.golpe); });

    // Saldo que sube o baja contando
    if (this.saldoVisto !== this.saldoMeta) {
      const falta = this.saldoMeta - this.saldoVisto;
      this.saldoVisto += Math.sign(falta) * Math.max(1, Math.floor(Math.abs(falta) * delta / 160));
      if (Math.sign(this.saldoMeta - this.saldoVisto) !== Math.sign(falta)) this.saldoVisto = this.saldoMeta;
      this.textoSaldo.setText(milesApuesta(this.saldoVisto));
    }
    this.animarGuaren(delta);
  }

  // ---------------- Los personajes ----------------

  crearPersonajes() {
    const L = APU_LUGAR;
    const juego = this.modo === 'fase' ? this.escenaJuego() : null;
    if (juego && juego.coop && juego.razaJ2) perroGrande(this, L.perro.x - 34, L.perro.y - 14, juego.razaJ2, 3.4).fijar(10); // el segundo jugador mira
    this.perro = perroGrande(this, L.perro.x, L.perro.y, juego ? juego.razaId : razaGuardada(), L.perro.escala);
    this.perro.fijar(11);
    this.guaren = this.add.image(L.guaren.x, L.guaren.y, 'apu_guaren', 0).setScale(APU_ESCALA).setDepth(10);
    this.poseGuaren = { nombre: 'quieto', hasta: 0 };
    const h = this.hocicoDelPerro();
    this.lugarVaso = { x: Math.max(160, h.x + 22), y: h.y + 26 };
    this.vaso = this.add.image(this.lugarVaso.x, this.lugarVaso.y, 'apu_vaso', 1).setScale(APU_ESCALA).setDepth(16);
    this.tuya = crearMontonApu(this, L.tuya.x, L.tuya.y);
    this.suya = crearMontonApu(this, L.suya.x, L.suya.y);
  }

  // Punta del hocico: el punto más a la derecha de la mitad de arriba del dibujo (sirve para cualquier raza)
  hocicoDelPerro() {
    const s = this.perro.sprite;
    const f = s.frame;
    const mejor = { x: 0, y: s.height * 0.4 };
    try {
      const d = s.texture.getSourceImage().getContext('2d').getImageData(f.cutX, f.cutY, f.cutWidth, f.cutHeight).data;
      for (let y = 0; y < f.cutHeight * 0.62; y++) for (let x = f.cutWidth - 1; x > mejor.x; x--) if (d[(y * f.cutWidth + x) * 4 + 3] > 200) { mejor.x = x; mejor.y = y; break; }
    } catch (e) { mejor.x = s.width * 0.9; }
    return { x: s.x + (mejor.x - s.width * s.originX) * s.scaleX, y: s.y + (mejor.y - s.height * s.originY) * s.scaleY };
  }

  // nombre: quieto, habla, agita, lanza, mira, rie, pierde, susto, escondido, encoge
  posar(nombre, ms) {
    this.poseGuaren = { nombre, hasta: ms ? this.reloj + ms : 0 };
  }

  animarGuaren() {
    const p = this.poseGuaren;
    if (p.hasta && this.reloj > p.hasta) { p.nombre = p.luego || 'quieto'; p.hasta = 0; }
    const t = this.reloj;
    const dos = (ms) => (Math.floor(t / ms) % 2) + 1;
    let c = p.nombre;
    if (c === 'quieto') c = t % 3400 < 130 ? 'parpadeo' : 'quieto' + dos(620);
    else if (c === 'habla') c = this.letrasDichas < this.globoTexto.length ? 'habla' + dos(95) : 'quieto' + dos(620);
    else if (APU_POSES_GUAREN[c + '1']) c += dos({ agita: 80, rie: 130, escondido: 700 }[c] || 420);
    this.guaren.setFrame(APU_CUADROS_GUAREN.indexOf(c));
    this.guaren.x = APU_LUGAR.guaren.x + (p.nombre === 'escondido' ? (Math.floor(t / 45) % 2) * 3 : 0);
    // Letras del globo, una a una
    if (this.letrasDichas < this.globoTexto.length) {
      this.letrasDichas = Math.min(this.globoTexto.length, this.letrasDichas + 1.6);
      this.textoGlobo.setText(this.globoTexto.slice(0, Math.floor(this.letrasDichas)));
    }
  }

  decir(cual, pose) {
    this.decirTexto(Phaser.Utils.Array.GetRandom(FRASES_GUAREN[cual]), pose);
  }

  decirTexto(texto, pose, ms) {
    const t = this.textoGlobo;
    t.setText(texto);
    const alto = t.height + 18;
    const x = 754; // justo después del tercer cartel
    const ancho = 190 - margenExtra();
    const abajo = 188;
    this.globoTexto = t.getWrappedText(texto).join('\n');
    this.letrasDichas = 0;
    t.setText('').setPosition(x + 12, abajo - alto + 8);
    const g = this.globo.clear();
    const forma = (c, m) => {
      g.fillStyle(c, 1);
      g.fillRect(x - m, abajo - alto - m + 3, ancho + m * 2, alto + m * 2 - 6);
      g.fillRect(x + 3 - m, abajo - alto - m, ancho - 6 + m * 2, alto + m * 2);
      for (let i = 0; i < 5; i++) g.fillRect(x + 68 + i * 3 - m, abajo + i * 3, 15 - i * 3 + m * 2, 3 + m);
    };
    forma(NOCHE_UI.tinta, 3);
    forma(0xf6ead2, 0);
    if (pose) this.posar(pose, ms);
  }

  perroHace(anim, ms) {
    const s = this.perro.sprite;
    if (!s || !s.active) return;
    const base = s.texture.key;
    if (this.anims.exists(base + '_' + anim)) s.play({ key: base + '_' + anim, repeat: -1 });
    if (this.vuelvePerro) this.vuelvePerro.remove();
    if (ms) this.vuelvePerro = this.time.delayedCall(ms, () => { if (s.active && this.anims.exists(base + '_idle')) s.play(base + '_idle'); });
  }

  perroSalta(veces, alto) {
    const s = this.perro.sprite;
    this.tweens.killTweensOf(s);
    s.y = APU_LUGAR.perro.y;
    this.tweens.add({ targets: s, y: s.y - alto, duration: 130, yoyo: true, repeat: veces - 1, ease: 'Sine.easeOut' });
  }

  // ---------------- La interfaz ----------------

  crearInterfaz() {
    const e = margenExtra();
    const L = APU_LUGAR;
    const P = 60; // sobre todo lo demás
    const letra = (x, y, t, tam, color, extra) => this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, ...extra }).setDepth(P);
    tituloNoche(this, 34 + e, 14 + e / 2, 'Rincón de apuestas', 28).setDepth(P);

    // Saldo
    const sx = 960 - 34 - e - 190;
    panelNoche(this.add.graphics().setDepth(P), sx, 12 + e / 2, 190, 46, true, 0.94);
    this.add.image(sx + 26, 35 + e / 2, 'hueso', 0).setScale(3).setDepth(P);
    this.textoSaldo = this.add.text(sx + 50, 15 + e / 2, milesApuesta(this.saldoVisto), { fontFamily: FUENTE_TITULO, fontSize: '19px', color: NOCHE_UI.titulo }).setDepth(P);
    letra(sx + 50, 37 + e / 2, this.modo === 'fase' ? 'solo los de esta partida' : 'huesitos guardados', 12, NOCHE_UI.suave);

    // Cordel y los tres carteles
    const g = this.add.graphics().setDepth(8);
    g.lineStyle(3, 0x0b0814, 1).lineBetween(206, 70, 754, 70);
    g.lineStyle(1, 0x9c7044, 1).lineBetween(206, 69, 754, 69);
    this.carteles = JUEGOS_APUESTA.map((j, i) => {
      const w = APU_CARTEL.w * 3;
      const caja = this.add.container(L.carteles[i], L.cartelY).setDepth(9);
      const marco = this.add.graphics();
      const img = this.add.image(0, 0, 'apu_carteles', i).setScale(3).setOrigin(0.5, 0);
      const nombre = this.add.text(0, 79, j.nombre, { fontFamily: FUENTE, fontSize: '16px', color: '#2a1208' }).setOrigin(0.5);
      const datos = this.add.text(0, 97, 'Paga x' + numeroApuesta(j.pago()) + ' · aciertas ' + Math.round(j.aciertas() * 100) + '%', { fontFamily: FUENTE, fontSize: '13px', color: '#7a1f24' }).setOrigin(0.5);
      caja.add([marco, img, nombre, datos]);
      if (!modoTactil()) {
        caja.add(this.add.rectangle(-w / 2 + 15, 22, 15, 15, 0x2a1208));
        caja.add(this.add.text(-w / 2 + 15, 22, String(i + 1), { fontFamily: FUENTE_TITULO, fontSize: '11px', color: '#f6ead2' }).setOrigin(0.5));
      }
      const c = { caja, marco, img, nombre, datos, golpe: 0, w };
      const zona = this.add.zone(L.carteles[i], L.cartelY + 57, w, 114).setInteractive({ useHandCursor: true }).setDepth(P);
      zona.on('pointerover', () => { c.encima = true; this.pintarCarteles(); });
      zona.on('pointerout', () => { c.encima = false; this.pintarCarteles(); });
      zona.on('pointerdown', () => { if (this.bloqueo <= 0) this.elegirJuego(i); });
      return c;
    });

    // Globo del Guarén
    this.globo = this.add.graphics().setDepth(55);
    this.textoGlobo = this.add.text(0, 0, '', { fontFamily: FUENTE, fontSize: '14px', color: NOCHE_UI.oscuro, wordWrap: { width: 170 - margenExtra() }, lineSpacing: -3 }).setDepth(56);
    this.globoTexto = '';
    this.letrasDichas = 0;

    // Sobre el paño
    this.textoArriesgas = letra(L.tuya.x, 356, '', 17, '#ffb3a4', { stroke: '#06201d', strokeThickness: 5 }).setOrigin(0.5).setDepth(18);
    this.textoGanas = letra(L.suya.x, 356, '', 17, '#a5ffc0', { stroke: '#06201d', strokeThickness: 5 }).setOrigin(0.5).setDepth(18);
    this.letrerosPano = [];
    this.zonasPano = [];
    this.avisoVacio = [
      this.add.text(480, 308, 'Vuelve cuando\ntengas huesitos', { fontFamily: FUENTE_TITULO, fontSize: '19px', color: NOCHE_UI.titulo, align: 'center', stroke: '#06201d', strokeThickness: 6 }).setOrigin(0.5),
      letra(480, 350, 'La apuesta mínima es de ' + CONFIG.APUESTAS.MINIMO + ' huesitos', 14, NOCHE_UI.texto, { stroke: '#06201d', strokeThickness: 5 }).setOrigin(0.5)
    ];
    this.avisoVacio.forEach((o) => o.setDepth(18).setVisible(false));

    // Resultado, grande, entre la ampolleta y los dados
    this.textoGrande = this.add.text(480, 238, '', { fontFamily: FUENTE_TITULO, fontSize: '40px', color: '#ffffff', stroke: '#0b0d20', strokeThickness: 10 }).setOrigin(0.5).setDepth(P);
    this.textoChico = letra(480, 270, '', 15, NOCHE_UI.texto, { stroke: '#0b0d20', strokeThickness: 6, align: 'center', lineSpacing: -4 }).setOrigin(0.5);

    // Fila de abajo
    const y = this.yFila = modoTactil() ? 492 : 480;
    const fijar = (b) => { b.objetos.forEach((o) => o.setDepth(P)); return b; };
    const listo = (fn) => () => { if (this.bloqueo <= 0 && !this.tirando) fn(); };
    if (this.modo === 'fin') {
      this.fichas = [['Huesitos', 'hueso', false], ['Tesoro', null, true]].map(([n, icono, col], i) => {
        const x = 34 + e + i * 92;
        const f = { col, x, g: this.add.graphics().setDepth(P), icono: this.add.image(x + 42, y - 10, icono || 'hueso', 0).setDepth(P), texto: letra(x + 42, y + 10, n, 13, NOCHE_UI.texto).setOrigin(0.5) };
        f.zona = this.add.zone(x + 42, y, 84, 44).setInteractive({ useHandCursor: true }).setDepth(P);
        f.zona.on('pointerdown', () => { if (this.bloqueo <= 0) this.cambiarQueApostar(col); });
        return f;
      });
    } else {
      this.fichas = [];
      this.textoTuApuesta = letra(34 + e, y, 'Tu apuesta', 18, NOCHE_UI.texto).setOrigin(0, 0.5);
    }
    const mx = this.modo === 'fin' ? 244 + e : 160 + e;
    this.botonMenos = fijar(botonNoche(this, mx, y, 44, 42, '−', false, () => {}, 22));
    this.botonMas = fijar(botonNoche(this, mx + 116, y, 44, 42, '+', false, () => {}, 22));
    this.cuadroMonto = this.add.graphics().setDepth(P);
    panelNoche(this.cuadroMonto, mx + 28, y - 21, 60, 42, false, 1);
    this.textoMonto = this.add.text(mx + 58, y - 1, '', { fontFamily: FUENTE_TITULO, fontSize: '19px', color: NOCHE_UI.titulo }).setOrigin(0.5).setDepth(P);
    this.iconoMonto = this.add.image(mx + 58, y, 'hueso', 0).setScale(2).setDepth(P).setVisible(false);
    // − y + : un toque cambia uno; dejar apretado sigue
    [[this.botonMenos, -1], [this.botonMas, 1]].forEach(([b, paso]) => {
      const zona = b.objetos[2];
      zona.on('pointerdown', () => {
        if (this.bloqueo > 0 || this.tirando) return;
        this.cambiarMonto(paso);
        if (this.repite) this.repite.remove();
        this.repite = this.time.addEvent({ delay: 60, loop: true, startAt: -340, callback: () => { if (!this.apostarColeccionable) this.cambiarMonto(paso); } });
      });
      ['pointerup', 'pointerout'].forEach((ev) => zona.on(ev, () => { if (this.repite) this.repite.remove(); }));
    });
    this.input.on('pointerup', () => { if (this.repite) this.repite.remove(); });

    this.botonTirar = fijar(botonNoche(this, 480 + (this.modo === 'fin' ? e : 0), y, 180, 44, 'Tirar', true, listo(() => this.tirar()), 21));
    const salida = this.modo === 'fase' ? 'Seguir jugando' : 'Salir';
    const ancho = this.modo === 'fase' ? 190 : 130;
    this.botonSalir = fijar(botonNoche(this, 960 - 34 - e - ancho / 2, y, ancho, 42, salida, false, listo(() => this.salir()), 15));
    this.botonSalirSolo = fijar(botonNoche(this, 480, y, 260, 44, salida, true, listo(() => this.salir()), 18));
    this.textoInfo = letra(588 + e, y, '', 13, NOCHE_UI.suave, { lineSpacing: -3 }).setOrigin(0, 0.5);

    leyendaTeclas(this, [['1 2 3', 'Juego'], ['↑ ↓', 'Elegir'], ['← →', 'Apuesta'], ...(this.modo === 'fin' ? [['Tab', 'Huesitos o tesoro']] : []), ['Espacio', 'Tirar'], ['Esc', this.modo === 'fase' ? 'Seguir jugando' : 'Salir']])
      .forEach((o) => o.setDepth(P));
  }

  pintarCarteles() {
    this.carteles.forEach((c, i) => {
      const elegido = i === this.juego;
      const v = elegido ? 0xffffff : c.encima ? 0xe6dce6 : 0xb3a6bd;
      c.img.setTint(v);
      c.nombre.setAlpha(elegido ? 1 : 0.8);
      c.caja.setY(APU_LUGAR.cartelY + (elegido ? 3 : 0));
      c.marco.clear();
      if (elegido) c.marco.fillStyle(NOCHE_UI.ambar, 1).fillRect(-c.w / 2 - 3, 9, c.w + 6, 108);
    });
  }

  // Pone al día todo lo que depende de lo elegido
  refrescar(animar) {
    this.ajustarMonto();
    if (this.apostarColeccionable && !this.coleccionableElegido()) this.apostarColeccionable = false;
    const juego = JUEGOS_APUESTA[this.juego];
    const nada = !this.hayAlgo();
    const col = this.apostarColeccionable ? this.coleccionableElegido() : null;
    const puede = this.puedeApostar();
    this.pintarCarteles();
    this.pintarPano();

    // Los dos montones
    if (!this.tirando) {
      if (nada || !puede) { this.tuya.limpiar(); this.suya.limpiar(); } else if (col) {
        this.tuya.poner(claveColeccionable(col.id), 1, animar);
        this.suya.poner(claveColeccionable(col.id), Math.min(4, this.copiasSiGanas()), animar);
      } else {
        this.tuya.poner('apu_hueso', huesosDelMonton(this.monto), animar);
        this.suya.poner('apu_hueso', huesosDelMonton(this.huesitosSiGanas()), animar);
      }
    }
    const copias = this.copiasSiGanas();
    this.textoArriesgas.setText(!puede ? '' : col ? 'Arriesgas 1 copia' : 'Arriesgas ' + this.monto);
    this.textoGanas.setText(!puede ? '' : col ? 'Ganas +' + copias + (copias === 1 ? ' copia' : ' copias') : 'Ganas +' + milesApuesta(this.huesitosSiGanas()));
    this.avisoVacio.forEach((o) => o.setVisible(nada && !this.resultado));

    // Fila de abajo
    const mostrar = (b, si) => b.objetos.forEach((o) => { o.setVisible(si); if (o.input) o.input.enabled = si; });
    const top = Math.min(CONFIG.APUESTAS.MAXIMO, this.disponibleHuesitos());
    mostrar(this.botonTirar, !nada);
    mostrar(this.botonSalir, !nada);
    mostrar(this.botonSalirSolo, nada);
    mostrar(this.botonMenos, !nada);
    mostrar(this.botonMas, !nada);
    this.cuadroMonto.setVisible(!nada);
    if (this.textoTuApuesta) this.textoTuApuesta.setVisible(!nada);
    const varios = coleccionablesQueTienes().length > 1;
    this.botonTirar.activar(puede);
    this.botonMenos.cambiar(col ? '<' : '−');
    this.botonMas.cambiar(col ? '>' : '+');
    this.botonMenos.activar(col ? varios : puede && this.monto > CONFIG.APUESTAS.MINIMO);
    this.botonMas.activar(col ? varios : puede && this.monto < top);
    this.textoMonto.setVisible(!nada && !col).setText(puede ? String(this.monto) : '0');
    this.iconoMonto.setVisible(!nada && !!col);
    if (col) this.iconoMonto.setTexture(claveColeccionable(col.id), 0);
    if (nada) this.textoInfo.setText('');
    else if (col) {
      const info = infoColeccionable(col.id);
      this.textoInfo.setText(col.nombre + '\n' + (info.copias === 1 ? 'es tu única copia' : 'tienes ' + info.copias + ', nivel ' + info.nivel)).setColor(info.copias === 1 ? '#ffb3a4' : NOCHE_UI.texto);
    } else this.textoInfo.setText(puede ? 'Mínimo ' + CONFIG.APUESTAS.MINIMO + '\nMáximo ' + top : 'Te faltan huesitos:\nmínimo ' + CONFIG.APUESTAS.MINIMO).setColor(NOCHE_UI.suave);
    const libre = (this.modo === 'fase' ? 718 : 780) - 588 - 2 * margenExtra();
    this.textoInfo.setScale(1);
    if (this.textoInfo.width > libre) this.textoInfo.setScale(libre / this.textoInfo.width, 1);

    this.fichas.forEach((f) => {
      const tiene = !f.col || coleccionablesQueTienes().length > 0;
      f.g.clear();
      [f.g, f.icono, f.texto, f.zona].forEach((o) => o.setVisible(!nada));
      if (nada) return;
      panelNoche(f.g, f.x, this.yFila - 21, 84, 42, f.col === this.apostarColeccionable, 1);
      if (f.col === this.apostarColeccionable) f.g.fillStyle(0x4a2f14, 1).fillRect(f.x + 2, this.yFila - 19, 80, 38);
      if (f.col) f.icono.setTexture(claveColeccionable((this.coleccionableElegido() || COLECCIONABLES[0]).id), 0);
      f.icono.setScale(f.col ? 20 / f.icono.height : 2);
      if (tiene) f.icono.clearTint(); else f.icono.setTintFill(0x4a568f);
      f.texto.setText(tiene ? (f.col ? 'Tesoro' : 'Huesitos') : 'Sin tesoros').setColor(tiene ? NOCHE_UI.texto : '#7f88b8');
    });
  }

  // Las casillas donde se elige, y sus letreros
  pintarPano() {
    const id = JUEGOS_APUESTA[this.juego].id;
    const r = this.resultado;
    pintarPanoApu(this, {
      juego: id, encima: this.encima, gano: r && r.gana,
      eleccion: id === 'exacto' ? this.numeroElegido : id === 'bajoalto' ? this.alto : null,
      salio: r ? r.casilla : null
    });
    if (this.panoDe === id && this.zonasPano.length) return;
    this.panoDe = id;
    this.zonasPano.concat(this.letrerosPano).forEach((o) => o.destroy());
    this.letrerosPano = [];
    const letrero = (x, t, tam) => { const o = this.add.text(x, 397, t, { fontFamily: FUENTE_TITULO, fontSize: tam + 'px', color: '#fff1d2', stroke: '#06201d', strokeThickness: 4 }).setOrigin(0.5).setDepth(7); this.letrerosPano.push(o); return o; };
    const casillas = casillasApu(id);
    this.zonasPano = casillas.map((c) => {
      const m = centroCasillaApu(c);
      if (id === 'bajoalto') letrero(m.x + (c.valor ? 68 : -68), c.valor ? 'Alto' : 'Bajo', 20);
      if (id === 'maquina') this[c.valor === 'tu' ? 'sumaTuya' : 'sumaSuya'] = letrero(m.x, c.valor === 'tu' ? 'Tú' : 'Guarén', 18);
      const zona = this.add.zone(m.x, m.y, m.ancho, m.alto + 8).setDepth(17);
      if (id === 'maquina') return zona;
      zona.setInteractive({ useHandCursor: true });
      zona.on('pointerover', () => { this.encima = c.valor; this.pintarPano(); });
      zona.on('pointerout', () => { this.encima = null; this.pintarPano(); });
      zona.on('pointerdown', () => { if (this.bloqueo <= 0) this.elegirCasilla(c.valor); });
      return zona;
    });
    if (id === 'maquina') {
      const t = this.add.text(480, 397, 'Empate:\ngana la casa', { fontFamily: FUENTE, fontSize: '14px', color: '#c9e6bd', align: 'center', lineSpacing: -5 }).setOrigin(0.5).setDepth(7);
      this.letrerosPano.push(t);
    }
  }

  // Saca los dados, el gato y el resultado anterior
  limpiarMesa() {
    this.dados.forEach((d) => d.destruir());
    this.dados = [];
    this.resultado = null;
    this.textoGrande.setText('');
    this.textoChico.setText('');
    if (this.panoDe === 'maquina') { this.sumaTuya.setText('Tú'); this.sumaSuya.setText('Guarén'); }
    this.vaso.setVisible(true).setFrame(1).setPosition(this.lugarVaso.x, this.lugarVaso.y);
    if (this.gato) this.sacarGato();
  }

  // ---------------- La tirada ----------------

  tirar() {
    if (this.tirando || this.bloqueo > 0) return;
    this.ajustarMonto(); // el saldo pudo cambiar desde el último dibujo
    if (!this.puedeApostar()) return;
    const A = CONFIG.APUESTAS;
    const juego = JUEGOS_APUESTA[this.juego];
    const monto = this.monto;

    // 1) Se decide el resultado
    const r = { tuyos: [], maquina: [], gato: false, gana: false, casilla: null };
    if (juego.id === 'exacto') {
      r.tuyos = [tirarDado()];
      r.gana = r.tuyos[0] === this.numeroElegido;
      r.casilla = r.tuyos[0];
    } else if (juego.id === 'maquina') {
      r.tuyos = [tirarDado(), tirarDado()];
      r.maquina = [tirarDado(), tirarDado()];
      r.gana = r.tuyos[0] + r.tuyos[1] > r.maquina[0] + r.maquina[1]; // empate: gana la casa
      r.casilla = r.gana ? 'tu' : 'casa';
    } else {
      r.tuyos = [tirarDado()];
      r.gato = Math.random() < A.GATO_PROBABILIDAD;
      r.gana = !r.gato && (r.tuyos[0] >= 4) === this.alto;
      r.casilla = r.gato ? null : r.tuyos[0] >= 4;
    }

    // 2) Se guarda el saldo AL INSTANTE (antes de la animación): si cierras el juego
    //    a mitad de la tirada, lo ganado o perdido ya quedó y no se cuenta dos veces
    if (this.apostarColeccionable) {
      const c = this.coleccionableElegido();
      const cambio = cambiarCopiasColeccionable(c.id, r.gana ? this.copiasSiGanas() : -1);
      r.premio = { col: c, cambio };
    } else {
      const ganancia = r.gana ? this.huesitosSiGanas() : -monto;
      this.cambiarSaldo(ganancia);
      r.premio = { ganancia };
      this.saldoMeta = this.saldoVisto = this.saldoMeta - monto; // en pantalla, por ahora solo sale lo apostado
      this.textoSaldo.setText(milesApuesta(this.saldoVisto));
    }

    // 3) La tirada, paso a paso
    this.limpiarMesa();
    this.refrescar();
    this.tirando = true;
    this.inicioTirada = this.reloj;
    this.apurado = false;
    this.prepararPasos(juego, r);
    this.botonTirar.activar(false);
    this.botonMenos.activar(false);
    this.botonMas.activar(false);
    this.decir('agita', 'mira');
  }

  // Cada paso: { dura (ms), entra(), cuadro(parte de 0 a 1, delta) → true si ya terminó, sale() }
  prepararPasos(juego, r) {
    const A = CONFIG.APUESTAS;
    const L = APU_LUGAR;
    const V = this.lugarVaso;
    const golpe = (fuerza) => {
      sonido(this, 'apuestaGolpe', { vol: fuerza });
      if (fuerza >= 1) { this.cameras.main.shake(70, 0.0025); this.vaiven = Math.max(this.vaiven, 0.06); }
    };
    const lanzar = (caras, bando, desde, lugares) => caras.map((valor, i) => {
      const d = crearDadoApu(this, this.dados.length, bando);
      const hasta = lugares[i];
      this.dados.push(d);
      d.tirar(valor, desde, hasta, {
        dura: A.DADO_MS + i * 260, espera: i * 70, vueltas: Math.max(5, Math.round(Math.abs(hasta.x - desde.x) / 57) + 1),
        torcido: Phaser.Math.FloatBetween(-0.32, 0.32), final: i === caras.length - 1 ? Phaser.Utils.Array.GetRandom(['canto', 'devuelta']) : 'plano', alGolpear: golpe
      });
      return d;
    });
    let ultimo = -1;
    const ruidoVaso = (k) => { const n = Math.floor(k * A.AGITAR_MS / 95); if (n !== ultimo) { ultimo = n; sonido(this, 'apuestaAgitar'); } };
    const rodar = (caras, bando, desde, lugares, alFinal) => {
      let mios = [];
      return {
        dura: 6000,
        entra: () => { mios = lanzar(caras, bando, desde, lugares); },
        cuadro: (k, delta) => mios.map((d) => d.avanzar(delta)).every((x) => x),
        sale: () => { mios.forEach((d) => d.terminar()); if (alFinal) alFinal(); }
      };
    };
    const lugares = juego.id === 'maquina' ? L.tuyos : [L.dado];
    const suma = (l) => l.reduce((a, b) => a + b, 0);

    const pasos = [
      { // el perro agita el vaso
        dura: A.AGITAR_MS,
        entra: () => { this.perroHace('ataque'); },
        cuadro: (k) => {
          const s = Math.floor(this.reloj / 55);
          this.vaso.setFrame([0, 1, 2, 1][s % 4]).setPosition(V.x + [0, 3, 0, -3][s % 4], V.y - 12 - [0, 9, 3, 12][s % 4]);
          this.perro.sprite.y = L.perro.y - (s % 2) * 3;
          ruidoVaso(k);
        },
        sale: () => { this.perro.sprite.y = L.perro.y; this.perroHace('idle'); this.vaso.setFrame(4).setPosition(V.x + 24, V.y - 26); }
      },
      rodar(r.tuyos, 'tuyo', { x: V.x + 60, y: V.y, z: 40 }, lugares, () => { if (juego.id === 'maquina') { this.sumaTuya.setText('Tú: ' + suma(r.tuyos)); sonido(this, 'apuestaMarcar'); } })
    ];
    if (juego.id === 'maquina') {
      pasos.push({ dura: 420, entra: () => { this.vaso.setFrame(1).setPosition(V.x, V.y); this.decir('casa', 'habla'); } });
      pasos.push({ dura: A.AGITAR_MS, entra: () => { ultimo = -1; this.posar('agita'); }, cuadro: (k) => ruidoVaso(k), sale: () => this.posar('lanza') });
      pasos.push(rodar(r.maquina, 'casa', { x: 742, y: 330, z: 46 }, L.suyos, () => { this.sumaSuya.setText('Guarén: ' + suma(r.maquina)); }));
    }
    if (r.gato) this.pasosDelGato(pasos);
    pasos.push({ dura: 160, entra: () => {} }); // un respiro antes del resultado
    this.pasos = pasos;
    this.pasoMs = 0;
    this.pasoNuevo = true;
    this.alTerminar = () => this.mostrarResultado(r);
  }

  avanzarTirada(delta) {
    if (!this.tirando) return;
    const p = this.pasos[0];
    if (!p) {
      this.tirando = false;
      this.alTerminar();
      return;
    }
    if (this.pasoNuevo) { this.pasoNuevo = false; this.pasoMs = 0; if (p.entra) p.entra(); }
    this.pasoMs += delta;
    const k = Math.min(1, this.pasoMs / p.dura);
    const listo = p.cuadro ? p.cuadro(k, delta) : false;
    if (listo === true || k >= 1) { if (p.sale) p.sale(); this.pasos.shift(); this.pasoNuevo = true; }
  }

  // Espacio, Enter, Esc o un toque durante la tirada: directo al resultado
  saltarTirada() {
    if (!this.tirando || this.reloj - this.inicioTirada < 180) return;
    this.apurado = true;
    this.pasos.forEach((p, i) => { if (!(i === 0 && !this.pasoNuevo) && p.entra) p.entra(); if (p.sale) p.sale(); });
    this.pasos = [];
    this.tirando = false;
    this.alTerminar();
  }

  // El gato: ampolleta que titila, sombra, ¡PUM!, y el dado empujado al suelo con toda calma
  pasosDelGato(pasos) {
    const M = APU_LUGAR.dado;
    const dado = () => this.dados[0];
    const rodada = pasos[1];
    let ms = 0;
    // El dado no alcanza a parar: nadie sabrá qué iba a salir
    pasos[1] = { ...rodada, cuadro: (k, delta) => { ms += delta; rodada.cuadro(k, delta); return ms > CONFIG.APUESTAS.DADO_MS * 0.8; }, sale: () => {} };
    const sombra = this.add.image(M.x, M.y + 18, texturaSombraApu(this)).setScale(1).setAlpha(0).setDepth(19);
    const X = M.x - 6;
    const Y = M.y - 42;
    pasos.push(
      { // algo pasa
        dura: 620,
        entra: () => { this.gatoLejos.setVisible(false); this.parpadeo = this.reloj + 560; this.decirTexto('¿Escuchaste eso...?', 'susto'); sonido(this, 'aviso', { tono: 0.6, vol: 0.6 }); },
        cuadro: (k) => { sombra.setAlpha(k * 0.6).setScale(1 + k * 5); }
      },
      { // cae
        dura: 210,
        entra: () => { this.gato = this.add.image(X, -120, 'apu_gato', 0).setScale(APU_ESCALA).setDepth(35); },
        cuadro: (k) => { this.gato.y = -120 + (Y + 120) * k * k; },
        sale: () => {
          this.gato.setPosition(X, Y).setFrame(1).setDepth(21);
          sombra.destroy();
          this.parpadeo = 0;
          this.vaiven = 0.34;
          this.carteles.forEach((c) => { c.golpe = 1.4; });
          this.cameras.main.shake(260, 0.014);
          sonido(this, 'apuestaGolpe', { tono: 0.45, vol: 1.6 });
          sonido(this, 'apuestaGato');
          this.tweens.add({ targets: this.gato, scaleY: { from: 2.1, to: 3 }, scaleX: { from: 3.7, to: 3 }, y: { from: Y + 32, to: Y }, duration: 230, ease: 'Back.easeOut' });
          this.tweens.add({ targets: this.tuya.piezas.concat(this.suya.piezas), y: '-=34', duration: 130, yoyo: true, ease: 'Sine.easeOut' });
          this.polvo(M.x, M.y + 30);
          this.perroHace('dano', 700);
          this.perroSalta(1, 26);
          this.decirTexto('¡EL GATO!', 'escondido');
          const d = dado();
          if (d) d.poner(M.x + 74, M.y + 22, 0, 22);
          if (this.apurado) return; // ahí va el resultado
          const t = this.add.text(M.x - 212, 226, '¡MIAU!', { fontFamily: FUENTE_TITULO, fontSize: '46px', color: '#ffc46e', stroke: '#0b0d20', strokeThickness: 12 }).setOrigin(0.5).setDepth(61).setAngle(-6);
          this.tweens.add({ targets: t, scale: { from: 1.7, to: 1 }, duration: 180, ease: 'Back.easeOut' });
          this.tweens.add({ targets: t, alpha: 0, delay: 620, duration: 200, onComplete: () => t.destroy() });
        }
      },
      { dura: 900, cuadro: (k) => { this.gato.setFrame(k > 0.6 && k < 0.72 ? 2 : 1); } },
      { // empujoncitos al dado, sin dejar de mirarte
        dura: 1150,
        cuadro: (k) => {
          const d = dado();
          const paso = Math.min(2, Math.floor(k * 3));
          const p = (k * 3) % 1;
          this.gato.setFrame(p < 0.5 ? 3 : 4);
          if (d) d.poner(M.x + 74 + (paso + Math.min(1, Math.max(0, p - 0.42) * 6)) * 15, M.y + 22 + (paso + (p > 0.5 ? 1 : 0)) * 22, 0, 22);
          if (paso !== this.ultimoEmpuje) { this.ultimoEmpuje = paso; sonido(this, 'apuestaMarcar', { tono: 0.6 }); }
        }
      },
      { // y abajo
        dura: 420,
        entra: () => { this.gato.setFrame(4); },
        cuadro: (k) => { const d = dado(); if (d) { d.girar(true, k * 5); d.poner(M.x + 119 + k * 26, M.y + 88 + k * k * 150, 0, 49); d.sombra.setVisible(false); } },
        sale: () => {
          const d = dado();
          if (d) { d.destruir(); this.dados = []; }
          sonido(this, 'apuestaGolpe', { tono: 1.5, vol: 0.7 });
          this.gato.setPosition(X, Y).setScale(3).setFrame(5);
          this.gatoLame = true;
        }
      }
    );
  }

  polvo(x, y) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const p = this.add.rectangle(x, y, 9, 9, i % 2 ? 0xc7a883 : 0x8a7a6a).setDepth(20);
      this.tweens.add({ targets: p, x: x + Math.cos(a) * 130, y: y + Math.sin(a) * 34 - 10, scale: 0.2, alpha: 0, duration: 420, ease: 'Quad.easeOut', onComplete: () => p.destroy() });
    }
  }

  // Se va como llegó: cuando quiere
  sacarGato() {
    const g = this.gato;
    this.gato = null;
    this.gatoLame = false;
    this.tweens.killTweensOf(g);
    g.setFrame(7).setDepth(45).setScale(3).setFlipX(true);
    this.tweens.add({ targets: g, x: -160, y: { value: 60, ease: 'Sine.easeOut' }, duration: 460, onComplete: () => { g.destroy(); this.gatoLejos.setVisible(true); } });
  }

  // ---------------- El resultado ----------------

  mostrarResultado(r) {
    const juego = JUEGOS_APUESTA[this.juego];
    const suma = (l) => l.reduce((a, b) => a + b, 0);
    this.resultado = r;
    this.bloqueo = 320; // que el toque para apurar no tire de nuevo
    this.perdidas = r.gana ? 0 : this.perdidas + 1;

    let grande;
    let chico;
    if (juego.id === 'exacto') chico = r.gana ? 'Salió ' + r.tuyos[0] + ', tu número' : 'Salió ' + r.tuyos[0] + '. Tenías el ' + this.numeroElegido;
    else if (juego.id === 'maquina') chico = suma(r.tuyos) + ' contra ' + suma(r.maquina) + (suma(r.tuyos) === suma(r.maquina) ? ': empate, gana la casa' : r.gana ? ': ganas tú' : ': gana el Guarén');
    else chico = r.gato ? Phaser.Utils.Array.GetRandom(MENSAJES_GATO) : 'Salió ' + r.tuyos[0] + ', ' + (r.tuyos[0] >= 4 ? 'alto' : 'bajo');
    if (r.premio.col) {
      const { antes, despues } = r.premio.cambio;
      const n = despues.copias - antes.copias;
      grande = (n > 0 ? '+' + n : '−' + -n) + (Math.abs(n) === 1 ? ' copia' : ' copias');
      if (despues.copias === 0) chico += '\nTe quedaste sin ' + r.premio.col.nombre;
      else if (despues.nivel !== antes.nivel) chico += '\n' + r.premio.col.nombre + ': nivel ' + antes.nivel + ' → ' + despues.nivel;
    } else grande = (r.gana ? '+' : '−') + milesApuesta(Math.abs(r.premio.ganancia));

    // Los huesitos cambian de dueño
    const L = APU_LUGAR;
    this.tuya.piezas.concat(this.suya.piezas).forEach((p) => this.tweens.killTweensOf(p));
    const contar = () => { if (this.resultado === r) this.saldoMeta = this.disponibleHuesitos(); }; // si ya tiraste otra vez, no adelanta el resultado
    if (r.gana) { this.suya.volar(L.perro.x + 40, L.perro.y - 40, contar); this.tuya.volar(L.perro.x + 40, L.perro.y - 40); } else { this.tuya.volar(L.saco.x, L.saco.y - 50, contar); this.suya.volar(L.saco.x, L.saco.y - 50); }
    this.time.delayedCall(260, contar);

    this.textoGrande.setText(grande).setColor(r.gana ? '#8dffb0' : '#ff9a8a').setY(chico.includes('\n') ? 214 : 238);
    this.textoChico.setWordWrapWidth(r.gato ? 230 : 460).setText(chico);
    // con el gato en la mesa, el resultado va al lado: nadie le tapa la cara
    const gx = r.gato ? 256 : 480;
    this.textoGrande.setX(gx).setY(r.gato ? 206 : this.textoGrande.y);
    this.textoChico.setPosition(gx, r.gato ? 252 : chico.includes('\n') ? 256 : 270);
    this.tweens.add({ targets: this.textoGrande, scale: { from: r.gana ? 1.9 : 1.35, to: 1 }, duration: 260, ease: 'Back.easeOut' });

    if (r.gana) {
      sonido(this, 'apuestaGana');
      this.perroHace('correr', 1100);
      this.perroSalta(4, 30);
      this.decir('gana', 'pierde', 2600);
      this.chispas();
    } else if (r.gato) {
      sonido(this, 'apuestaPierde');
      this.decir('gato', 'escondido');
    } else {
      sonido(this, 'apuestaPierde');
      this.perroHace('dano', 900);
      const empate = juego.id === 'maquina' && suma(r.tuyos) === suma(r.maquina);
      this.decir(this.perdidas >= 4 ? 'racha' : empate ? 'empate' : 'pierde', this.perdidas >= 4 ? 'encoge' : 'rie', 1700);
    }
    this.poseGuaren.hasta = this.poseGuaren.nombre === 'escondido' ? 0 : this.reloj + 2200;

    // La mesa queda lista para otra
    this.pintarPano();
    this.ajustarMonto();
    this.refrescarDespues = this.time.delayedCall(950, () => { if (!this.tirando) this.refrescar(true); });
    this.tuya.poner('', 0);
    this.suya.poner('', 0);
    this.botonTirar.activar(this.puedeApostar());
  }

  // Papelitos de luz sobre los dados que ganaron
  chispas() {
    const x = this.panoDe === 'maquina' ? 405 : 480;
    for (let i = 0; i < 18; i++) {
      const p = this.add.rectangle(x, 310, 6, 6, [0xffb356, 0x8dffb0, 0xfff1d2][i % 3]).setDepth(41);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
      const v = 60 + Math.random() * 110;
      this.tweens.add({ targets: p, x: x + Math.cos(a) * v, duration: 700 });
      this.tweens.add({ targets: p, y: 310 + Math.sin(a) * v * 0.8, duration: 300, ease: 'Quad.easeOut', yoyo: true, hold: 0 });
      this.tweens.add({ targets: p, alpha: 0, delay: 420, duration: 260, onComplete: () => p.destroy() });
    }
  }
}
