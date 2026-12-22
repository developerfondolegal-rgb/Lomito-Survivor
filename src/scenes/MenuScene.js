// Pantalla de inicio: elegir la raza del perro (después se elige el mapa en
// src/scenes/MapaScene.js) (y abrir el Álbum de coleccionables,
// el Árbol de habilidades, el Rincón de apuestas y el Ranking).
// Arriba a la derecha: entrar con Google / salir y el apodo (src/online.js).
// Arriba a la izquierda se ven los huesitos guardados (src/huesitos.js).

const FUENTE = 'Arial, sans-serif';

// v0.40: carrusel de razas del menú
const CARRUSEL = {
  GUARDADO: 'lomito_ultima_raza', // última raza elegida (localStorage)
  ESCALAS: [1, 0.8, 0.65],        // tamaño de la carta del centro, la de al lado y la siguiente
  OSCURO: [0, 0.35, 0.55],        // qué tan oscurecidas quedan (0 = nada)
  DURACION_MS: 200,               // cuánto demora el movimiento al avanzar
  DESLIZAR_PX: 40                 // cuánto hay que deslizar el dedo para avanzar una carta
};

// Dibuja un perro en pixel art. v0.23: las razas jugables usan los sprites
// nuevos de 32 x 32 (src/razas_sprites.js, escala 2, empieza quieto: idle).
// Si la raza no tiene sprite nuevo, usa el dibujo viejo (src/sprites.js) o
// uno por defecto pintado con su COLOR.
// La usan la pantalla de inicio y la escena de juego.
function dibujarPerro(escena, x, y, razaId) {
  crearSpritesRazas(escena);
  const nueva = claveSpriteRaza(razaId);
  if (nueva) return escena.add.sprite(x, y, nueva, 0).setScale(escalaSpriteRaza(nueva)).play(nueva + '_idle');
  const clave = claveSprite(razaId, SPRITE_PERRO_POR_DEFECTO);
  const perro = agregarSprite(escena, x, y, clave);
  if (clave !== razaId && CONFIG.RAZAS[razaId]) perro.setTint(CONFIG.RAZAS[razaId].COLOR);
  return perro;
}

class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    musicaMenu(this); // v0.44: si ya sonaba (venimos del inicio), sigue sin reiniciarse
    const w = this.scale.width;
    const e = margenExtra(); // en celular, todo lo de las esquinas se aleja un poco más del borde (0 en PC)
    this.margenExtra = e;
    crearSprites(this);
    this.anims.resumeAll(); // por si venimos de un Game Over (animaciones en pausa)

    this.add.text(w / 2, 50, 'Lomito Survivor', {
      fontFamily: FUENTE, fontSize: '48px', color: '#ffe082', fontStyle: 'bold'
    }).setOrigin(0.5);

    // v0.26.1: la raza se elige solo con clic / toque (la tecla 2 es para el cooperativo)
    // v0.28: en cooperativo eligen los dos, primero J1 y después J2 (ver elegir)
    this.razaJ1 = null;           // raza que ya eligió J1 (cooperativo)
    this.marcasRaza = [];         // marcas "P1" / "P2" sobre las cartas
    this.textoTitulo = textoNitido(this.add.text(w / 2, 95, '', {
      fontFamily: FUENTE, fontSize: '18px', color: '#dddddd'
    }).setOrigin(0.5));

    this.add.text(w - 10 - e, this.scale.height - 8 - e, 'Lomito Survivor - v' + VERSION_JUEGO, {
      fontFamily: FUENTE, fontSize: '13px', color: '#888888'
    }).setOrigin(1, 1);

    this.capaAvisoSesion = []; // ventana "¿Jugar sin guardar?" (v0.26)
    this.seleccion = this.indiceGuardado(); // v0.40: carta del centro del carrusel
    this.crearControlesCarrusel();
    this.crearCartas();
    // v0.38: cuando termina de bajar la letra Cinzel, se redibujan las cartas (si nadie eligió aún)
    esperarFuenteCarta(this, () => { if (!this.razaJ1 && this.capaAvisoSesion.length === 0) this.crearCartas(); });
    this.crearBotonAlbum();
    this.dibujarTitulo();

    // Botones de abajo: Álbum, Árbol y Rincón (dejan libre la esquina de la versión)
    const yBotones = this.scale.height - 26 - e / 2;
    // Árbol de habilidades por raza (src/scenes/ArbolScene.js)
    botonPantalla(this, w / 2 - 20, yBotones, 196, 34, 'Árbol' + (modoTactil() ? '' : ' (G)'),
      0x9ccc65, () => this.scene.start('ArbolScene'));
    // Rincón de apuestas con los huesitos guardados (src/scenes/ApuestasScene.js)
    botonPantalla(this, w / 2 + 186, yBotones, 196, 34, 'Rincón de apuestas' + (modoTactil() ? '' : ' (B)'),
      0xf2d64b, () => this.scene.start('ApuestasScene', { modo: 'fin' }), 15);

    // Celular: botón de pantalla completa (src/tactil.js). No se muestra si ya se abrió
    // como app desde la pantalla de inicio. En iPhone no se puede: muestra cómo agregarlo a inicio.
    if (modoTactil() && !esModoApp()) {
      const bx = w - 96 - e;
      const by = 28 + e / 2;
      botonPantalla(this, bx, by, 172, 34, '⛶ Pantalla completa', 0x90caf9, () => {
        alternarPantallaCompleta(() => avisoBreve(this, w - 190 - e, by + 40, AVISO_IPHONE));
      }, 15);
    }

    // v0.42: botón de la música (src/musica.js), abajo a la derecha, sobre la versión
    botonMusica(this, w - 24 - e, this.scale.height - 50 - e);

    // Ranking online (src/scenes/RankingScene.js), abajo a la izquierda
    botonPantalla(this, 14 + e + 62, yBotones, 124, 34, 'Ranking' + (modoTactil() ? '' : ' (L)'),
      0x4fc3f7, () => this.scene.start('RankingScene'), 15);

    // v0.34: "Cómo jugar" (src/scenes/ComoJugarScene.js), justo sobre las cartas: a la derecha
    // (a la izquierda está el texto del cooperativo). En celular con el botón de pantalla completa
    // la cuenta baja hasta ahí, así que va a la izquierda (en celular el texto del coop es corto).
    const comoJugarIzq = modoTactil() && !esModoApp();
    const xComoJugar = comoJugarIzq ? 14 + e + 75 : w - 10 - e - 75;
    botonPantalla(this, xComoJugar, 114 + e / 2, 150, 28, 'Cómo jugar' + (modoTactil() ? '' : ' (I)'),
      0xffcc80, () => this.scene.start('ComoJugarScene'), 15);

    // Cuenta: "Entrar con Google" / "Salir" y el apodo (se redibuja cuando cambia la sesión)
    this.capaCuenta = [];
    this.dibujarCuenta();
    const desuscribir = alCambiarOnline(() => this.dibujarCuenta());
    this.events.once('shutdown', desuscribir);

    // Huesitos guardados (la moneda del juego)
    this.textoHuesitos = this.add.text(14 + e, 12 + e / 2, '', {
      fontFamily: FUENTE, fontSize: '18px', color: '#f2d64b', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
    });
    this.actualizarHuesitos();

    // v0.26: cooperativo local (src/coop.js). En PC se activa con la tecla COOP.TECLA_MENU
    // o tocando el texto; en celular sin control solo se avisa que existe en PC.
    this.capaCoop = [];
    this.coopPermitidoAntes = coopPermitido();
    this.dibujarCoop();
    this.teclaCoop = this.input.keyboard.addKey(nombreTeclaPhaser(CONFIG.COOP.TECLA_MENU));

    this.teclaAlbum = this.input.keyboard.addKey('A');
    this.teclaRincon = this.input.keyboard.addKey('B');
    this.teclaArbol = this.input.keyboard.addKey('G');
    this.teclaH = this.input.keyboard.addKey('H'); // modo de prueba: +100 huesitos guardados
    this.teclaRanking = this.input.keyboard.addKey('L');
    this.teclaApodo = this.input.keyboard.addKey('N'); // cambiar apodo (con sesión)
    this.teclaComoJugar = this.input.keyboard.addKey('I'); // v0.34: cartas "Cómo jugar"
    // v0.40: carrusel (← → para mirar, Enter / Espacio para jugar con la del centro)
    // (con eventos: no se pierde un toque de tecla muy rápido)
    this.input.keyboard.on('keydown-LEFT', () => this.avanzar(-1));
    this.input.keyboard.on('keydown-RIGHT', () => this.avanzar(1));
    this.input.keyboard.on('keydown-ENTER', () => this.elegir(this.seleccion));
    this.input.keyboard.on('keydown-SPACE', () => this.elegir(this.seleccion));
  }

  // Línea del cooperativo, arriba a la izquierda debajo de los huesitos (v0.26)
  dibujarCoop() {
    this.capaCoop.forEach((o) => o.destroy());
    this.capaCoop = [];
    const x = 14 + this.margenExtra;
    const y = 38 + this.margenExtra / 2;
    const estilo = (color) => ({
      fontFamily: FUENTE, fontSize: '13px', color, fontStyle: 'bold', stroke: '#000000', strokeThickness: 3,
      wordWrap: { width: 250 }
    });
    if (!coopPermitido()) {
      // Celular / tablet sin control: solo informativo (no hace nada al tocarlo)
      this.capaCoop.push(this.add.text(x, y, '🎮 Jugar COOP local en PC (teclado o control)', estilo('#90caf9')));
      return;
    }
    const activo = coopActivo();
    const tecla = CONFIG.COOP.TECLA_MENU;
    const texto = activo
      ? '👥 COOP: 2 jugadores (' + (modoTactil() ? 'toca aquí' : 'presiona ' + tecla) + ' para quitar)\n' +
        (modoTactil() ? 'P1: joystick · P2: control' : 'P1: WASD + Espacio · P2: flechas + Enter o control')
      : '👤 1 jugador · ' + (modoTactil() ? 'Toca aquí' : 'Presiona ' + tecla) + ' para COOP local';
    const t = this.add.text(x, y, texto, estilo(activo ? '#9ccc65' : '#b0bec5')).setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => this.cambiarCoop());
    this.capaCoop.push(t);
  }

  cambiarCoop() {
    if (this.capaAvisoSesion.length > 0) return;
    alternarCoop();
    this.dibujarCoop();
    this.reiniciarEleccion(); // v0.28: si se apaga (o prende) a mitad de la elección, se empieza de nuevo
  }

  // v0.28: título de arriba de las cartas. 1 jugador: como siempre.
  // Cooperativo: "Jugador 1 elige su raza" y después "Jugador 2 elige su raza"
  dibujarTitulo() {
    if (!coopActivo()) {
      const como = modoTactil() ? 'desliza y toca la del centro para empezar' : '◀ ▶ para mirar · Enter o clic para jugar';
      this.textoTitulo.setText('Elige tu raza (' + como + ')').setColor('#dddddd');
      return;
    }
    const comoCoop = modoTactil() ? 'toca la del centro' : '◀ ▶ y Enter o clic';
    if (!this.razaJ1) {
      this.textoTitulo.setText('Jugador 1 elige su raza (' + comoCoop + ')').setColor(colorTextoJugador(1));
    } else {
      this.textoTitulo.setText('Jugador 2 elige su raza  ·  J1: ' + this.razaJ1.nombre)
        .setColor(colorTextoJugador(2));
    }
  }

  // v0.28: borra lo elegido y vuelve a "Jugador 1 elige" (o a 1 jugador)
  reiniciarEleccion() {
    this.razaJ1 = null;
    this.marcasRaza.forEach((o) => o.destroy());
    this.marcasRaza = [];
    this.dibujarTitulo();
    this.moverCarrusel(false);
  }

  // v0.28: "P1" / "P2" en la carta elegida. v0.38: arriba a la izquierda de la ventana del perro
  // (sin tapar textos); la carta queda encendida y levantada
  marcarRaza(indice, n) {
    const c = this.posCartas[indice];
    const v = c.carta.ventana;
    const t = this.add.text(v.izq + 6 + (n === 2 ? 30 : 0), v.arriba + 5, 'P' + n, {
      fontFamily: FUENTE, fontSize: '16px', color: colorTextoJugador(n), fontStyle: 'bold', stroke: '#000000', strokeThickness: 4
    });
    c.carta.contenedor.add(t);
    t.indice = indice;
    this.marcasRaza.push(t);
    this.moverCarrusel(false); // la carta marcada queda con el marco encendido
  }

  // Aviso de cuenta: sin sesión el puntaje no se guarda (v0.26)
  sinSesion() {
    return onlineDisponible() && !ONLINE.cargando && !ONLINE.usuario;
  }

  // Arriba a la derecha (en celular, debajo del botón de pantalla completa)
  dibujarCuenta() {
    this.capaCuenta.forEach((o) => o.destroy());
    this.capaCuenta = [];
    const capa = this.capaCuenta;

    // v0.26: sin sesión, aviso llamativo arriba de las cartas de raza (donde se elige para jugar)
    if (this.sinSesion()) {
      capa.push(this.add.text(this.scale.width / 2, 117, '⚠ Inicia sesión con Google para guardar tu puntaje en el ranking', {
        fontFamily: FUENTE, fontSize: '14px', color: '#ffd54f', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
      }).setOrigin(0.5));
    }
    const e = this.margenExtra;
    const derecha = this.scale.width - 10 - e;
    const ancho = 172;
    const cx = this.scale.width - 96 - e;
    const cy = (modoTactil() && !esModoApp() ? 70 : 28) + e / 2; // en celular el de arriba es pantalla completa
    const texto = (t, y, color) => {
      const obj = this.add.text(derecha, y, t, {
        fontFamily: FUENTE, fontSize: '14px', color, fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
      }).setOrigin(1, 0.5);
      capa.push(obj);
      return obj;
    };

    if (!onlineDisponible()) {
      texto(TEXTO_SOLO_ONLINE.replace(' en la', '\nen la'), cy, '#9e9e9e').setAlign('right'); // en 2 líneas para no tocar el título
      return;
    }
    if (ONLINE.cargando) {
      texto('Conectando...', cy, '#9e9e9e');
      return;
    }
    if (!ONLINE.usuario) {
      capa.push(...botonPantalla(this, cx, cy, ancho, 34, 'Entrar con Google', 0x81d4fa, () => {
        entrarConGoogle().catch((err) => avisoBreve(this, this.scale.width / 2, 120, 'No se pudo entrar: ' + mensajeError(err)));
      }, 15));
      return;
    }
    if (ONLINE.apodo) {
      // "Cambiar apodo" y "Salir" en la misma fila (no bajan hasta las cartas)
      const anchoSalir = 84;
      const anchoCambiar = 150;
      capa.push(...botonPantalla(this, derecha - anchoSalir / 2, cy, anchoSalir, 34, 'Salir', 0xef9a9a, () => salirOnline(), 15));
      capa.push(...botonPantalla(this, derecha - anchoSalir - 10 - anchoCambiar / 2, cy, anchoCambiar, 34,
        'Cambiar apodo' + (modoTactil() ? '' : ' (N)'), 0x9ccc65, () => pedirApodo(true), 14));
      texto('★ ' + ONLINE.apodo, cy + 28, '#ffe082');
      return;
    }
    capa.push(...botonPantalla(this, cx, cy, ancho, 34, 'Salir', 0xef9a9a, () => salirOnline(), 15));
    if (ONLINE.apodoCargado) {
      // Primera vez: hay que elegir apodo
      const t = texto('Elegir apodo', cy + 28, '#9ccc65').setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => pedirApodo());
      pedirApodo();
    } else {
      texto('...', cy + 28, '#9e9e9e');
    }
  }

  actualizarHuesitos() {
    this.textoHuesitos.setText('Huesitos: ' + huesitosGuardados());
  }

  update(time) {
    // v0.26: si se conecta o desconecta un control, se actualiza la línea del cooperativo
    if (!this.revisarControlEn || time >= this.revisarControlEn) {
      this.revisarControlEn = time + 1000;
      const permitido = coopPermitido();
      if (permitido !== this.coopPermitidoAntes) {
        this.coopPermitidoAntes = permitido;
        this.dibujarCoop();
      }
    }
    // Con la ventana de sesión abierta solo funciona Esc (la cierra)
    if (this.capaAvisoSesion.length > 0) {
      Phaser.Input.Keyboard.JustDown(this.teclaCoop); // no se guarda para después
      if (Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey('ESC'))) {
        this.cerrarAvisoSesion();
        if (coopActivo()) this.reiniciarEleccion(); // cooperativo: se vuelve a elegir desde J1
      }
      return;
    }
    if (Phaser.Input.Keyboard.JustDown(this.teclaCoop)) this.cambiarCoop();
    if (Phaser.Input.Keyboard.JustDown(this.teclaAlbum)) this.scene.start('AlbumScene');
    if (Phaser.Input.Keyboard.JustDown(this.teclaRincon)) this.scene.start('ApuestasScene', { modo: 'fin' });
    if (Phaser.Input.Keyboard.JustDown(this.teclaArbol)) this.scene.start('ArbolScene');
    if (Phaser.Input.Keyboard.JustDown(this.teclaRanking)) this.scene.start('RankingScene');
    if (Phaser.Input.Keyboard.JustDown(this.teclaApodo)) pedirApodo(true);
    if (Phaser.Input.Keyboard.JustDown(this.teclaComoJugar)) this.scene.start('ComoJugarScene');    // Modo de prueba: H da huesitos guardados (cuánto, en CONFIG.HUESITOS.PRUEBA_TECLA_H)
    if (MODO_PRUEBA && Phaser.Input.Keyboard.JustDown(this.teclaH)) {
      sumarHuesitos(CONFIG.HUESITOS.PRUEBA_TECLA_H);
      this.actualizarHuesitos();
      const t = this.add.text(14 + this.margenExtra, 36 + this.margenExtra / 2, '+' + CONFIG.HUESITOS.PRUEBA_TECLA_H + ' (prueba)', {
        fontFamily: FUENTE, fontSize: '15px', color: '#f2d64b', stroke: '#000000', strokeThickness: 3
      });
      this.tweens.add({ targets: t, y: t.y - 10, alpha: 0, duration: 900, onComplete: () => t.destroy() });
    }
  }

  // Botón "Álbum" abajo a la izquierda (src/scenes/AlbumScene.js)
  crearBotonAlbum() {
    const cx = this.scale.width / 2 - 226;
    const cy = this.scale.height - 26 - this.margenExtra / 2;
    const ancho = 196;
    const alto = 34;
    const encontrados = cuantosEncontrados() + ' / ' + listaColeccionables().length; // de todos los mapas
    const g = this.add.graphics();
    const pintar = (encima) => {
      g.clear();
      marcoPixel(g, cx - ancho / 2, cy - alto / 2, ancho, alto, encima ? 0xffffff : 0xce93d8, encima ? 0x4a3560 : 0x2a1f3a);
    };
    pintar(false);
    this.add.text(cx, cy, 'Álbum' + (modoTactil() ? '' : ' (A)') + '   ✦ ' + encontrados, {
      fontFamily: FUENTE, fontSize: '15px', color: '#f3e5f5', fontStyle: 'bold'
    }).setOrigin(0.5);
    const zona = this.add.zone(cx, cy, ancho, alto).setInteractive({ useHandCursor: true });
    zona.on('pointerover', () => pintar(true));
    zona.on('pointerout', () => pintar(false));
    zona.on('pointerdown', () => this.scene.start('AlbumScene'));
  }

  // Solo las razas que tienen textos (razas.js) y números (config.js).
  // v0.40: sin límite (el carrusel aguanta muchas razas)
  listaRazas() {
    return RAZAS.filter((r) => CONFIG.RAZAS[r.id]);
  }

  // v0.40: última raza elegida (si ya no existe, la primera)
  indiceGuardado() {
    let id = null;
    try { id = window.localStorage.getItem(CARRUSEL.GUARDADO); } catch (err) { id = null; }
    return Math.max(0, this.listaRazas().findIndex((r) => r.id === id));
  }

  guardarRaza(id) {
    try { window.localStorage.setItem(CARRUSEL.GUARDADO, id); } catch (err) { /* sin guardado: no pasa nada */ }
  }

  // v0.40: cuántas cartas se ven a cada lado de la del centro (PC 2 → 5 cartas; celular 1 → 3)
  ladoVisible() {
    return modoTactil() ? 1 : 2;
  }

  // v0.40: medidas del carrusel. Ocupa el espacio entre "Cómo jugar" (arriba) y los botones
  // de abajo, dejando una fila para los puntitos.
  medidasCarrusel() {
    const w = this.scale.width;
    const e = this.margenExtra;
    const arriba = 135 + e / 2;
    const abajo = this.scale.height - 26 - e / 2 - 17 - 4; // borde de arriba de los botones de abajo
    const yPuntos = abajo - 8;
    const alto = Math.floor(yPuntos - 12 - arriba);
    const ancho = Math.floor(alto * (modoTactil() ? 0.78 : 0.66));
    const E = CARRUSEL.ESCALAS;
    const paso1 = Math.round(ancho * (E[0] + E[1]) / 2 * 0.92);          // centro → la de al lado
    const paso2 = paso1 + Math.round(ancho * (E[1] + E[2]) / 2 * 0.86);  // → la siguiente
    const pasos = [0, paso1, paso2, paso2 + Math.round(ancho * 0.5)];
    if (modoTactil()) pasos[2] = paso1 + Math.round(ancho * 0.6);         // en celular la 2.ª ya va escondida
    return { w, cx: w / 2, cy: Math.round(arriba + alto / 2), ancho, alto, yPuntos, pasos };
  }

  // v0.40: dónde va (x, escala, oscuro, alfa) la carta que está a "d" lugares del centro
  lugarCarrusel(d) {
    const m = this.medidas;
    const lado = this.ladoVisible();
    const a = Math.min(Math.abs(d), lado + 1);
    const visible = Math.abs(d) <= lado;
    return {
      x: m.cx + Math.sign(d) * m.pasos[a],
      escala: visible ? CARRUSEL.ESCALAS[a] : CARRUSEL.ESCALAS[lado] * 0.8,
      oscuro: visible ? CARRUSEL.OSCURO[a] : 0.7,
      alfa: visible ? 1 : 0,
      visible
    };
  }

  // Distancia circular de la carta i a la seleccionada (entre -n/2 y n/2)
  distancia(i) {
    const n = this.razas.length;
    let d = ((i - this.seleccion) % n + n) % n;
    if (d > n / 2) d -= n;
    return d;
  }

  // v0.38: cartas estilo coleccionable (src/cartas_raza.js). v0.40: todas se arman del tamaño
  // de la del centro (escala 1, texto nítido) y el carrusel las achica, oscurece y mueve.
  crearCartas() {
    (this.cartas || []).forEach((c) => c.contenedor.destroy());
    this.cartas = [];
    this.razas = this.listaRazas();
    this.seleccion = Phaser.Math.Clamp(this.seleccion || 0, 0, this.razas.length - 1);
    this.posCartas = []; // v0.28: para marcar la raza elegida en cooperativo
    this.medidas = this.medidasCarrusel();
    const m = this.medidas;

    this.razas.forEach((raza, i) => {
      const carta = crearCartaRaza(this, m.cx, m.cy, m.ancho, m.alto, raza, {
        bloqueada: this.razaBloqueada(raza),
        carrusel: true,
        sMax: 1.45,
        alElegir: () => this.tocarCarta(i)
      });
      // velo oscuro de las cartas de los lados (va encima de todo en la carta)
      carta.k = carta.contenedor.scaleX; // por si la carta tuvo que achicarse para caber
      carta.velo = this.add.rectangle(0, 0, m.ancho / carta.k + 6, m.alto / carta.k + 6, 0x000000, 1).setAlpha(0);
      carta.contenedor.add(carta.velo);
      this.cartas.push(carta);
      this.posCartas.push({ x: m.cx, y: m.cy, ancho: m.ancho, alto: m.alto, carta });
    });
    this.crearPuntos();
    this.moverCarrusel(false);
  }

  // v0.40: flechas ◀ ▶ a los costados, rueda del mouse y deslizar con el dedo
  crearControlesCarrusel() {
    const m = this.medidasCarrusel();
    const r = modoTactil() ? 30 : 22;
    const margen = 10 + this.margenExtra + r;
    [-1, 1].forEach((dir) => {
      const x = dir < 0 ? margen : m.w - margen;
      const g = this.add.graphics().setDepth(500);
      const pintar = (encima) => {
        g.clear();
        g.fillStyle(0x000000, 0.55);
        g.fillCircle(x, m.cy, r + 3);
        g.fillStyle(encima ? 0x4a3a18 : 0x1d1510, 1);
        g.fillCircle(x, m.cy, r);
        g.lineStyle(3, encima ? 0xfff6cf : 0xd4a537, 1);
        g.strokeCircle(x, m.cy, r);
        g.fillStyle(encima ? 0xfff6cf : 0xf2cf63, 1);
        const t = r * 0.45;
        g.fillTriangle(x + dir * t * 1.1, m.cy, x - dir * t * 0.7, m.cy - t, x - dir * t * 0.7, m.cy + t);
      };
      pintar(false);
      const zona = this.add.zone(x, m.cy, r * 2 + 16, r * 2 + 40).setInteractive({ useHandCursor: true }).setDepth(500);
      zona.on('pointerover', () => pintar(true));
      zona.on('pointerout', () => pintar(false));
      zona.on('pointerdown', () => this.avanzar(dir));
    });

    // rueda del mouse: una carta cada 150 ms aunque la rueda mande muchos pasos
    this.input.on('wheel', (p, objetos, dx, dy) => {
      if (this.time.now < (this.ruedaEn || 0)) return;
      const v = Math.abs(dy) >= Math.abs(dx) ? dy : dx;
      if (Math.abs(v) < 1) return;
      this.ruedaEn = this.time.now + 150;
      this.avanzar(v > 0 ? 1 : -1);
    });

    // deslizar (dedo, o mouse arrastrado) empezando sobre las cartas
    this.input.on('pointerup', (p) => {
      const dx = p.x - p.downX;
      if (Math.abs(dx) < CARRUSEL.DESLIZAR_PX || Math.abs(dx) < Math.abs(p.y - p.downY)) return;
      if (Math.abs(p.downY - m.cy) > m.alto / 2 + 10) return; // empezó fuera de las cartas
      this.avanzar(dx < 0 ? 1 : -1);
    });
  }

  // v0.40: puntitos debajo del carrusel (uno por raza; el dorado grande es el seleccionado)
  crearPuntos() {
    (this.capaPuntos || []).forEach((o) => o.destroy());
    this.capaPuntos = [];
    const m = this.medidas;
    const n = this.razas.length;
    const sep = Math.min(modoTactil() ? 26 : 18, (m.w * 0.6) / Math.max(1, n));
    const inicio = m.cx - ((n - 1) * sep) / 2;
    this.puntos = this.razas.map((raza, i) => {
      const x = inicio + i * sep;
      const g = this.add.graphics().setDepth(500);
      const zona = this.add.zone(x, m.yPuntos, sep, 24).setInteractive({ useHandCursor: true }).setDepth(500);
      zona.on('pointerdown', () => this.irA(i));
      this.capaPuntos.push(g, zona);
      return { g, x };
    });
  }

  dibujarPuntos() {
    const y = this.medidas.yPuntos;
    const extra = modoTactil() ? 1 : 0;
    this.puntos.forEach(({ g, x }, i) => {
      const sel = i === this.seleccion;
      const marcada = this.marcasRaza.some((t) => t.indice === i);
      let color = this.razaBloqueada(this.razas[i]) ? 0x616161 : 0x8d7a55;
      if (marcada) color = 0xd4a537;
      if (sel) color = 0xffe08a;
      g.clear();
      g.fillStyle(0x000000, 0.6);
      g.fillCircle(x, y, (sel ? 7 : 5) + extra);
      g.fillStyle(color, 1);
      g.fillCircle(x, y, (sel ? 5 : 3) + extra);
    });
  }

  // v0.40: mueve la selección (dir = -1 / 1). Es circular.
  avanzar(dir) {
    if (this.capaAvisoSesion.length > 0 || !this.razas.length) return;
    const n = this.razas.length;
    this.seleccion = ((this.seleccion + dir) % n + n) % n;
    this.moverCarrusel(true);
  }

  irA(i) {
    if (this.capaAvisoSesion.length > 0 || i === this.seleccion) return;
    this.seleccion = i;
    this.moverCarrusel(true);
  }

  // Clic / toque en una carta: la del centro inicia; una de los lados viene al centro
  tocarCarta(i) {
    if (this.capaAvisoSesion.length > 0) return;
    if (i === this.seleccion) this.elegir(i);
    else this.irA(i);
  }

  // Pone cada carta en su lugar (con movimiento suave si "animar")
  moverCarrusel(animar) {
    if (!this.cartas) return;
    const m = this.medidas;
    this.cartas.forEach((carta, i) => {
      const d = this.distancia(i);
      const anterior = carta.d;
      carta.d = d;
      const lugar = this.lugarCarrusel(d);
      const cont = carta.contenedor;
      carta.encender(d === 0 || this.marcasRaza.some((t) => t.indice === i));
      cont.setDepth(100 - Math.abs(d) * 10);
      carta.zona.input.enabled = lugar.visible;
      const k = carta.k;
      const fin = { x: lugar.x, y: m.cy, scaleX: lugar.escala * k, scaleY: lugar.escala * k, alpha: lugar.alfa };
      this.tweens.killTweensOf(cont);
      this.tweens.killTweensOf(carta.velo);
      // si dio la vuelta (de un extremo al otro), entra desde afuera de su lado en vez de cruzar
      if (animar && anterior !== undefined && Math.abs(d - anterior) > 1) {
        const desde = this.lugarCarrusel(d + (d < 0 ? -1 : 1));
        cont.setPosition(desde.x, m.cy).setScale(desde.escala * k).setAlpha(0);
      }
      if (animar) {
        cont.setVisible(true);
        this.tweens.add({
          targets: cont, ...fin, duration: CARRUSEL.DURACION_MS, ease: 'Quad.easeOut',
          onComplete: () => cont.setVisible(lugar.visible)
        });
        this.tweens.add({ targets: carta.velo, alpha: lugar.oscuro, duration: CARRUSEL.DURACION_MS });
      } else {
        cont.setPosition(fin.x, fin.y).setScale(fin.scaleX).setAlpha(fin.alpha).setVisible(lugar.visible);
        carta.velo.setAlpha(lugar.oscuro);
      }
    });
    this.dibujarPuntos();
  }

  // v0.38: raza bloqueada (gris y con candado, no se puede elegir). Hoy ninguna raza está
  // bloqueada: se bloquea poniendo BLOQUEADA: true en su bloque de CONFIG.RAZAS (src/config.js)
  razaBloqueada(raza) {
    return !!(CONFIG.RAZAS[raza.id] && CONFIG.RAZAS[raza.id].BLOQUEADA);
  }

  elegir(indice) {
    const raza = this.razas[indice];
    if (!raza || this.capaAvisoSesion.length > 0) return;
    if (this.razaBloqueada(raza)) {
      avisoBreve(this, this.scale.width / 2, this.medidas.yPuntos - 22, '🔒 ' + raza.nombre + ' está bloqueada');
      return;
    }
    if (this.marcasRaza.length >= 2) return; // cooperativo: ya eligieron los dos
    if (!this.razaJ1) this.guardarRaza(raza.id); // v0.40: se recuerda la raza de J1
    let datos = { raza: raza.id };
    // v0.28: cooperativo: el primer clic es la raza de J1; el segundo, la de J2
    if (coopActivo()) {
      if (!this.razaJ1) {
        this.razaJ1 = raza;
        this.marcarRaza(indice, 1);
        this.dibujarTitulo();
        return;
      }
      this.marcarRaza(indice, 2);
      this.textoTitulo.setText('J1: ' + this.razaJ1.nombre + '  ·  J2: ' + raza.nombre).setColor('#9ccc65');
      datos = { raza: this.razaJ1.id, razaJ2: raza.id };
    }
    // v0.26: sin sesión, una vez por sesión del navegador se pregunta si quiere entrar con Google
    // (cooperativo: sale una sola vez, después de que eligieron los dos)
    if (this.sinSesion() && !avisoSesionYaVisto()) {
      marcarAvisoSesionVisto();
      this.mostrarAvisoSesion(datos);
      return;
    }
    this.scene.start('MapaScene', datos); // después se elige el mapa (src/scenes/MapaScene.js)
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
    marcoPixel(g, w / 2 - ancho / 2, h / 2 - alto / 2, ancho, alto, 0xffd54f, 0x2b2333);
    capa.push(g);
    capa.push(this.add.text(w / 2, h / 2 - 70, '⚠ No has iniciado sesión', {
      fontFamily: FUENTE, fontSize: '22px', color: '#ffd54f', fontStyle: 'bold'
    }).setOrigin(0.5));
    capa.push(this.add.text(w / 2, h / 2 - 28, 'Si juegas sin sesión, tu puntaje no se guarda en el ranking.', {
      fontFamily: FUENTE, fontSize: '15px', color: '#ffffff', align: 'center', wordWrap: { width: ancho - 40 }
    }).setOrigin(0.5));
    capa.push(...botonPantalla(this, w / 2 - 125, h / 2 + 45, 230, 38, 'Iniciar sesión con Google', 0x81d4fa, () => {
      entrarConGoogle().catch((err) => avisoBreve(this, w / 2, h / 2 + 120, 'No se pudo entrar: ' + mensajeError(err)));
    }, 15));
    capa.push(...botonPantalla(this, w / 2 + 125, h / 2 + 45, 230, 38, 'Jugar sin guardar', 0x9ccc65, () => {
      this.cerrarAvisoSesion();
      this.scene.start('MapaScene', datos);
    }, 15));
    capa.forEach((o) => o.setDepth(3000));
  }

  cerrarAvisoSesion() {
    this.capaAvisoSesion.forEach((o) => o.destroy());
    this.capaAvisoSesion = [];
  }
}
