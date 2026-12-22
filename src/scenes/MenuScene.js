// Pantalla de inicio (v0.73, estilo Noche mojada): el último perro que jugaste en grande, "Jugar" y lo demás.
// "Jugar" lleva a elegir perro (src/scenes/PerroScene.js) y después al barrio (src/scenes/MapaScene.js).
// Arriba a la derecha: entrar con Google / salir y el apodo (src/online.js).
// (FUENTE y las piezas de dibujo vienen de src/estilo.js)

const GUARDADO_RAZA = 'lomito_ultima_raza'; // última raza elegida (localStorage)

function razaGuardada() {
  let id = null;
  try { id = window.localStorage.getItem(GUARDADO_RAZA); } catch (err) { id = null; }
  const lista = razasJugables();
  return (lista.find((r) => r.id === id) || lista[0]).id;
}
function guardarRaza(id) {
  try { window.localStorage.setItem(GUARDADO_RAZA, id); } catch (err) { /* sin guardado: no pasa nada */ }
}
// Solo las razas que tienen textos (razas.js) y números (config.js)
function razasJugables() {
  return RAZAS.filter((r) => CONFIG.RAZAS[r.id]);
}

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
    const h = this.scale.height;
    const e = margenExtra(); // en celular, todo lo de las esquinas se aleja un poco más del borde (0 en PC)
    this.margenExtra = e;
    crearSprites(this);
    crearTexturasObjetos(this);
    this.anims.resumeAll(); // por si venimos de un Game Over (animaciones en pausa)

    fondoNoche(this, 'feria_puestos', 0.7); // sin el letrero, que chocaba con el título
    sombraLateral(this, 'izq', 620);
    const x0 = 46 + e;

    // Título
    tituloNoche(this, x0, 34 + e / 2, 'Lomito', 52).setShadow(0, 5, '#6b2e12', 0, false, true);
    tituloNoche(this, x0, 88 + e / 2, 'Survivor', 52).setShadow(0, 5, '#6b2e12', 0, false, true);

    // El último perro que jugaste
    this.perro = perroGrande(this, w - 245, h - 92, razaGuardada(), 8);

    // Botones. Uno solo principal
    const jugar = () => this.scene.start('PerroScene');
    botonNoche(this, x0 + 150, 206 + e / 2, 300, 60, 'Jugar', true, jugar, 28);
    // v0.75: desafío del día (src/diario.js), con un punto de luz si hoy falta cumplirlo
    const yDia = 206 + e / 2;
    botonNoche(this, x0 + 387, yDia, 142, 60, 'Desafío\ndel día', false, () => this.scene.start('DiarioScene'), 15);
    const puntoDeLuz = (x, y) => {
      const punto = this.add.graphics();
      punto.fillStyle(NOCHE_UI.tinta, 1).fillRect(x, y, 18, 18);
      punto.fillStyle(NOCHE_UI.ambar, 1).fillRect(x + 3, y + 3, 12, 12);
      this.tweens.add({ targets: punto, alpha: 0.45, duration: 800, yoyo: true, repeat: -1 });
    };
    if (!diarioCumplidoHoy()) puntoDeLuz(x0 + 446, yDia - 38);
    // v0.77: el refugio (src/scenes/RefugioScene.js), con el punto de luz si alcanza para algo o hay partes nuevas
    const yRefugio = 270 + e / 2;
    botonNoche(this, x0 + 150, yRefugio, 300, 44, 'Refugio', false, () => this.scene.start('RefugioScene'), 18);
    if (refugioTieneAlgo()) puntoDeLuz(x0 + 288, yRefugio - 30);
    botonNoche(this, x0 + 387, yRefugio, 142, 44, 'Mejorar perro', false, () => this.scene.start('ArbolScene'), 15);
    const chicos = [
      ['Álbum', () => this.scene.start('AlbumScene')],
      ['Logros', () => this.scene.start('LogrosScene')],
      ['Apuestas', () => this.scene.start('ApuestasScene', { modo: 'fin' })]
    ];
    chicos.forEach(([t, f], i) => botonNoche(this, x0 + 71 + i * 158, 323 + e / 2, 142, 42, t, false, f, 15));
    botonNoche(this, x0 + 110.5, 374 + e / 2, 221, 40, 'Ranking', false, () => this.scene.start('RankingScene'), 15);
    botonNoche(this, x0 + 347.5, 374 + e / 2, 221, 40, 'Cómo jugar', false, () => this.scene.start('ComoJugarScene'), 15);

    // Huesitos guardados (la moneda del juego)
    this.add.image(x0 + 16, 414 + e / 2, 'hueso', 0).setScale(2.6);
    this.textoHuesitos = this.add.text(x0 + 40, 414 + e / 2, '', { fontFamily: FUENTE, fontSize: '19px', color: '#fff3d6' }).setOrigin(0, 0.5);
    this.actualizarHuesitos();

    // v0.26: cooperativo local (src/coop.js)
    this.capaCoop = [];
    this.coopPermitidoAntes = coopPermitido();
    this.dibujarCoop();

    // Celular: pantalla completa (src/tactil.js). En iPhone no se puede: muestra cómo agregarlo a inicio
    if (modoTactil() && !esModoApp()) {
      botonNoche(this, x0 + 86, h - 40 - e, 172, 40, 'Pantalla llena', false, () => {
        alternarPantallaCompleta(() => avisoBreve(this, w / 2, h - 84 - e, AVISO_IPHONE));
      }, 13);
    }
    leyendaTeclas(this, [['Enter', 'Jugar'], [CONFIG.COOP.TECLA_MENU, coopActivo() ? 'Un jugador' : 'Dos jugadores'], ['D', 'Desafío del día'], ['R G A O B L I', 'Atajos']]);

    botonMusica(this, w - 24 - e, h - 46 - e); // v0.42 (src/musica.js)
    this.add.text(w - 10 - e, h - 8 - e, 'v' + VERSION_JUEGO, { fontFamily: FUENTE, fontSize: '13px', color: '#8d98d8' }).setOrigin(1, 1);

    // Cuenta: "Entrar con Google" / "Salir" y el apodo (se redibuja cuando cambia la sesión)
    this.capaCuenta = [];
    this.dibujarCuenta();
    const desuscribir = alCambiarOnline(() => { this.dibujarCuenta(); this.actualizarHuesitos(); });
    this.events.once('shutdown', desuscribir);

    const teclado = this.input.keyboard;
    teclado.on('keydown-ENTER', jugar);
    teclado.on('keydown-SPACE', jugar);
    this.teclaCoop = teclado.addKey(nombreTeclaPhaser(CONFIG.COOP.TECLA_MENU));
    this.teclaRefugio = teclado.addKey('R'); // v0.77
    this.teclaAlbum = teclado.addKey('A');
    this.teclaRincon = teclado.addKey('B');
    this.teclaArbol = teclado.addKey('G');
    this.teclaH = teclado.addKey('H'); // modo de prueba: +100 huesitos guardados
    this.teclaRanking = teclado.addKey('L');
    this.teclaApodo = teclado.addKey('N'); // cambiar apodo (con sesión)
    this.teclaComoJugar = teclado.addKey('I'); // v0.34: cartas "Cómo jugar"
    this.teclaDiario = teclado.addKey('D');    // v0.75
    this.teclaLogros = teclado.addKey('O');

    // v0.75: logros que se cumplieron fuera de una partida (tesoros, mejoras o lo de antes de v0.75)
    const logros = revisarLogros(null);
    if (logros.length) {
      this.actualizarHuesitos();
      sonido(this, 'logro');
      avisoBreve(this, w - 260, h - 66 - e, textoLogrosNuevos(logros) + ' huesitos');
    }
  }

  // Línea del cooperativo, debajo de los huesitos. En PC se cambia con la tecla COOP.TECLA_MENU o tocándola
  dibujarCoop() {
    this.capaCoop.forEach((o) => o.destroy());
    this.capaCoop = [];
    const x = 46 + this.margenExtra;
    const y = 432 + this.margenExtra / 2;
    const estilo = (color) => ({ fontFamily: FUENTE, fontSize: '15px', color, lineSpacing: -2, wordWrap: { width: 330 } });
    if (!coopPermitido()) {
      this.capaCoop.push(this.add.text(x, y, 'De a dos se juega en PC, con teclado o control', estilo(NOCHE_UI.suave)));
      return;
    }
    const activo = coopActivo();
    const t = this.add.text(x, y, activo
      ? 'Dos jugadores\n' + (modoTactil() ? 'P1: joystick, P2: control' : 'P1: WASD y Espacio, P2: flechas y Enter o control')
      : 'Un jugador', estilo(activo ? '#8dffb0' : NOCHE_UI.suave)).setInteractive({ useHandCursor: true });
    t.on('pointerdown', () => this.cambiarCoop());
    this.capaCoop.push(t);
  }

  cambiarCoop() {
    alternarCoop();
    this.scene.restart(); // la leyenda y el texto cambian juntos
  }

  // Arriba a la derecha: entrar, o el apodo y salir
  dibujarCuenta() {
    this.capaCuenta.forEach((o) => o.destroy());
    this.capaCuenta = [];
    const capa = this.capaCuenta;
    const e = this.margenExtra;
    const derecha = this.scale.width - 20 - e;
    const y = 36 + e / 2;
    const texto = (t, yy, color, tam) => {
      const obj = this.add.text(derecha, yy, t, {
        fontFamily: FUENTE, fontSize: (tam || 15) + 'px', color, align: 'right', stroke: '#0b0d20', strokeThickness: 4
      }).setOrigin(1, 0.5);
      capa.push(obj);
      return obj;
    };
    const boton = (x, ancho, t, f) => capa.push(...botonNoche(this, x, y, ancho, 38, t, false, f, 13).objetos);

    if (!onlineDisponible()) { texto(TEXTO_SOLO_ONLINE, y, NOCHE_UI.suave); return; }
    if (ONLINE.cargando) { texto('Conectando...', y, NOCHE_UI.suave); return; }
    if (!ONLINE.usuario) {
      boton(derecha - 98, 196, 'Entrar con Google', () => {
        entrarConGoogle().catch((err) => avisoBreve(this, this.scale.width / 2, 120, 'No se pudo entrar: ' + mensajeError(err)));
      });
      texto('Guarda tu progreso y tu puntaje', y + 34, NOCHE_UI.texto);
      return;
    }
    boton(derecha - 40, 80, 'Salir', () => salirOnline());
    if (ONLINE.apodo) {
      boton(derecha - 173, 170, 'Cambiar apodo', () => pedirApodo(true));
      texto('★ ' + ONLINE.apodo, y + 36, NOCHE_UI.titulo, 18);
    } else if (ONLINE.apodoCargado) {
      boton(derecha - 173, 170, 'Elegir apodo', () => pedirApodo()); // primera vez
      pedirApodo();
    } else {
      texto('...', y + 34, NOCHE_UI.suave);
    }
    // v0.75: progreso en la nube (src/nube.js)
    const nube = {
      guardando: ['Guardando tu progreso...', NOCHE_UI.suave],
      lista: ['Progreso guardado en tu cuenta', '#8dffb0'],
      error: ['Sin conexión: tu progreso se guardará después', NOCHE_UI.suave]
    }[NUBE.estado];
    if (nube) texto(nube[0], y + 62, nube[1], 14);
  }

  actualizarHuesitos() {
    const n = huesitosGuardados();
    this.textoHuesitos.setText(n + (n === 1 ? ' huesito' : ' huesitos'));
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
    const J = Phaser.Input.Keyboard.JustDown;
    if (J(this.teclaCoop) && coopPermitido()) { this.cambiarCoop(); return; }
    if (J(this.teclaRefugio)) this.scene.start('RefugioScene');
    else if (J(this.teclaAlbum)) this.scene.start('AlbumScene');
    else if (J(this.teclaRincon)) this.scene.start('ApuestasScene', { modo: 'fin' });
    else if (J(this.teclaArbol)) this.scene.start('ArbolScene');
    else if (J(this.teclaRanking)) this.scene.start('RankingScene');
    else if (J(this.teclaComoJugar)) this.scene.start('ComoJugarScene');
    else if (J(this.teclaDiario)) this.scene.start('DiarioScene');
    else if (J(this.teclaLogros)) this.scene.start('LogrosScene');
    if (J(this.teclaApodo)) pedirApodo(true);
    // Modo de prueba: H da huesitos guardados (cuánto, en CONFIG.HUESITOS.PRUEBA_TECLA_H)
    if (MODO_PRUEBA && J(this.teclaH)) {
      sumarHuesitos(CONFIG.HUESITOS.PRUEBA_TECLA_H);
      this.actualizarHuesitos();
      avisoBreve(this, 180, 360, '+' + CONFIG.HUESITOS.PRUEBA_TECLA_H + ' (prueba)');
    }
  }
}
