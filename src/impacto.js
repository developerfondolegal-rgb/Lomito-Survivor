// v0.69: que los golpes se sientan. Todo es visual, menos el retroceso (chico).
//  - Números de daño sobre los enemigos (amarillos y grandes si es crítico)
//  - Chispas al golpear y pedacitos al derrotar
//  - Retroceso corto del enemigo mordido (no a jefes ni mini jefes, ni si está atacando)
//  - Pausa mínima ("golpe seco") en críticos y al derrotar élites o jefes
//  - Contorno claro del perro, para no perderlo entre los enemigos
// Los números están en src/config.js, sección IMPACTO.
//
// Números y pedacitos salen de listas de tamaño fijo creadas al empezar la partida:
// nunca se crean ni se borran objetos en medio de la pelea.

const NUMEROS_PIXEL = [ // 5 x 7 cada uno
  '01110 10001 10011 10101 11001 10001 01110', '00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00110 01000 10000 11111', '01110 10001 00001 00110 00001 10001 01110',
  '00010 00110 01010 10010 11111 00010 00010', '11111 10000 11110 00001 00001 10001 01110',
  '01110 10000 10000 11110 10001 10001 01110', '11111 00001 00010 00100 01000 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110', '01110 10001 10001 01111 00001 00001 01110'
];

// Letra pixelada de los números: blanca con borde negro (se pinta con setTint)
function crearLetraNumeros(escena) {
  const clave = 'numeros_dano';
  if (escena.cache.bitmapFont.exists(clave)) return clave;
  const ancho = 7;
  const alto = 9;
  const textura = escena.textures.createCanvas(clave, ancho * 10, alto);
  const ctx = textura.getContext();
  const pasar = (color, borde) => {
    ctx.fillStyle = color;
    NUMEROS_PIXEL.forEach((n, i) => n.split(' ').forEach((fila, y) => {
      for (let x = 0; x < 5; x++) {
        if (fila[x] === '1') ctx.fillRect(i * ancho + 1 + x - borde, 1 + y - borde, 1 + borde * 2, 1 + borde * 2);
      }
    }));
  };
  pasar('#000000', 1);
  pasar('#ffffff', 0);
  textura.refresh();
  escena.cache.bitmapFont.add(clave, Phaser.GameObjects.RetroFont.Parse(escena, {
    image: clave, width: ancho, height: alto, chars: '0123456789', charsPerRow: 10
  }));
  return clave;
}

function iniciarImpacto(escena) {
  const C = CONFIG.IMPACTO;
  const movil = modoTactil();
  const letra = crearLetraNumeros(escena);
  if (!escena.textures.exists('pixel_blanco')) {
    const t = escena.textures.createCanvas('pixel_blanco', 4, 4);
    t.getContext().fillStyle = '#ffffff';
    t.getContext().fillRect(0, 0, 4, 4);
    t.refresh();
  }
  const numeros = [];
  for (let i = 0; i < (movil ? C.NUMEROS_MAX_MOVIL : C.NUMEROS_MAX); i++) {
    // encima de la oscuridad (800), para leerlos también de noche
    numeros.push({ texto: escena.add.bitmapText(0, 0, letra, '0').setLetterSpacing(-1).setOrigin(0.5).setDepth(805).setVisible(false), ms: 0 });
  }
  const pedazos = [];
  for (let i = 0; i < (movil ? C.PEDAZOS_MAX_MOVIL : C.PEDAZOS_MAX); i++) {
    pedazos.push({ img: escena.add.image(0, 0, 'pixel_blanco').setDepth(8).setVisible(false), ms: 0 });
  }
  escena.impacto = { numeros, pedazos, turnoNumero: 0, numerosVivos: 0, turnoPedazo: 0, pausaMs: 0, proximaPausa: 0, contornos: [] };

  ponerContorno(escena, escena.perro, C.CONTORNO_COLOR, () => escena.vida / escena.vidaMax);
  if (escena.coop && escena.jugador2) {
    escena.impacto.contornos[0].color = CONFIG.COOP.COLOR_J1;
    const j2 = escena.jugador2;
    ponerContorno(escena, j2.perro, CONFIG.COOP.COLOR_J2, () => j2.vida / j2.vidaMax);
  }
  // Después de la física y de las animaciones: el contorno nunca queda un cuadro atrás
  const seguir = () => seguirContornos(escena);
  escena.events.on('postupdate', seguir);
  escena.events.once('shutdown', () => { escena.events.off('postupdate', seguir); escena.impacto = null; });
}

// ---------------- Contorno del perro ----------------

// Textura con los anillos de la silueta, con los mismos cuadros que el dibujo (2 píxeles más por lado).
// Solo por fuera: no marca los huecos entre las patas ni la sombra semitransparente del piso.
// anillo 1 = pegado al dibujo · anillo 2 = el siguiente hacia afuera
function texturaContorno(escena, clave, anillo) {
  const nueva = 'contorno' + anillo + '_' + clave;
  if (escena.textures.exists(nueva)) return nueva;
  const original = escena.textures.get(clave);
  const fuente = original.getSourceImage();
  const pixeles = fuente.getContext('2d').getImageData(0, 0, fuente.width, fuente.height).data;
  const nombres = original.getFrameNames().sort((a, b) => Number(a) - Number(b));
  const cuadros = nombres.length > 0 ? nombres.map((n) => original.get(n)) : [original.get()];
  const M = 2;
  const w = cuadros[0].width + M * 2;
  const h = cuadros[0].height + M * 2;
  const textura = escena.textures.createCanvas(nueva, w * cuadros.length, h);
  const ctx = textura.getContext();
  ctx.fillStyle = '#ffffff';
  const lados = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  cuadros.forEach((c, i) => {
    const lleno = (x, y) => x >= M && y >= M && x < w - M && y < h - M &&
      pixeles[((c.cutY + y - M) * fuente.width + c.cutX + x - M) * 4 + 3] > 200;
    // Desde la esquina se marca todo lo que está afuera (0 = sin marcar)
    const marca = new Uint8Array(w * h);
    const cola = [[0, 0]];
    marca[0] = 9;
    while (cola.length > 0) {
      const [x, y] = cola.pop();
      lados.forEach(([dx, dy]) => {
        const a = x + dx;
        const b = y + dy;
        if (a < 0 || b < 0 || a >= w || b >= h || marca[b * w + a] || lleno(a, b)) return;
        marca[b * w + a] = 9;
        cola.push([a, b]);
      });
    }
    // Anillo 1: afuera y tocando el dibujo. Anillo 2: afuera y tocando el anillo 1
    [1, 2].forEach((n) => {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (marca[y * w + x] !== 9) continue;
          const toca = lados.some(([dx, dy]) => (n === 1 ? lleno(x + dx, y + dy)
            : x + dx >= 0 && x + dx < w && y + dy >= 0 && y + dy < h && marca[(y + dy) * w + x + dx] === 1));
          if (!toca) continue;
          marca[y * w + x] = n;
          if (n === anillo) ctx.fillRect(i * w + x, y, 1, 1);
        }
      }
    });
    textura.add(nombres.length > 0 ? nombres[i] : i, 0, i * w, 0, w, h);
  });
  textura.refresh();
  return nueva;
}

// Dos anillos: uno claro pegado al dibujo y uno oscuro por fuera (se nota en pasto, arena y cemento)
function ponerContorno(escena, perro, color, vida) {
  if (!CONFIG.IMPACTO.CONTORNO_ACTIVO) return;
  const anillo = (clave, profundidad) => escena.add.image(perro.x, perro.y, clave, perro.frame.name).setDepth(profundidad);
  escena.impacto.contornos.push({
    perro, color, vida,
    claro: anillo(texturaContorno(escena, perro.texture.key, 1), perro.depth - 0.1),
    oscuro: anillo(texturaContorno(escena, perro.texture.key, 2), perro.depth - 0.2).setTint(0x000000)
  });
}

function seguirContornos(escena) {
  if (!escena.impacto) return;
  const C = CONFIG.IMPACTO;
  escena.impacto.contornos.forEach((c) => {
    const p = c.perro;
    const alfa = p.caido ? 0.45 : 1;
    [c.claro, c.oscuro].forEach((o) => {
      o.setPosition(p.x, p.y).setScale(p.scaleX, p.scaleY).setFlipX(p.flipX).setRotation(p.rotation)
        .setFrame(p.frame.name).setVisible(p.active && p.visible);
    });
    // Con poca vida parpadea en rojo
    const poca = c.vida() <= C.POCA_VIDA && !p.caido;
    c.claro.setAlpha(alfa).setTint(poca && Math.floor(escena.tiempoSobrevivido / 180) % 2 === 0 ? 0xff5252 : c.color);
    c.oscuro.setAlpha(alfa * 0.8);
  });
}

// ---------------- Golpes ----------------

function seVeEnPantalla(escena, x, y) {
  return escena.cameras.main.worldView.contains(x, y);
}

// Lo llama GameScene.danarEnemigo con el daño real (después de los bonus)
function impactoDano(escena, enemigo, dano) {
  const im = escena.impacto;
  if (!im || !seVeEnPantalla(escena, enemigo.x, enemigo.y)) return;
  const fuerte = !!escena.golpeFuerte;
  mostrarNumeroDano(escena, enemigo, dano, fuerte);
  if (!escena.golpeDeMordida) sonido(escena, 'golpe'); // la mordida ya tiene su propio sonido
  // v0.76: con la pantalla llena, chispas solo en la mordida y los golpes fuertes
  if (fuerte || (!efectosLimitados(escena) && (escena.golpeDeMordida || ruidoVisual(escena) < 0.4))) {
    soltarPedazos(escena, enemigo.x, enemigo.y, fuerte ? 7 : 3, fuerte ? 0xffd54f : 0xffffff, fuerte ? 190 : 120);
  }
}

function mostrarNumeroDano(escena, enemigo, dano, fuerte) {
  const C = CONFIG.IMPACTO;
  if (!C.NUMEROS_ACTIVOS) return;
  const im = escena.impacto;
  let n = enemigo.numeroDano;
  // Varios golpes casi juntos al mismo enemigo: se suman en un solo número
  if (n && n.enemigo === enemigo && n.ms > C.NUMERO_MS - C.NUMERO_JUNTAR_MS) {
    n.total += dano;
    fuerte = fuerte || n.fuerte;
  } else {
    // v0.76: con la pantalla llena, los golpes de un mismo lugar se juntan en un solo número
    if (!fuerte && ruidoVisual(escena) > 0.25) {
      const junto = numeroCercano(im, C, enemigo.x, enemigo.y);
      if (junto) {
        junto.total += dano;
        junto.texto.setText(String(Math.max(1, Math.round(junto.total))));
        return;
      }
    }
    // Con muchos números a la vez se omiten algunos de los normales, para que no tapen la pelea
    if (!fuerte && im.numerosVivos > C.NUMEROS_LIMITAR_DESDE && Math.random() < 0.7) return;
    im.numerosVivos++;
    n = im.numeros[im.turnoNumero];
    im.turnoNumero = (im.turnoNumero + 1) % im.numeros.length;
    n.enemigo = enemigo;
    n.total = dano;
    n.ms = C.NUMERO_MS;
    n.x = enemigo.x + Phaser.Math.Between(-10, 10);
    n.y = enemigo.y - enemigo.displayHeight * 0.4;
    enemigo.numeroDano = n;
  }
  n.fuerte = fuerte;
  n.texto.setText(String(Math.max(1, Math.round(n.total)))).setScale(fuerte ? 3 : 2)
    .setTint(fuerte ? 0xffd54f : 0xffffff).setPosition(n.x, n.y).setAlpha(1).setVisible(true);
}

// Un número normal que acaba de salir cerca de ahí
function numeroCercano(im, C, x, y) {
  for (let i = 0; i < im.numeros.length; i++) {
    const n = im.numeros[i];
    if (n.fuerte || n.ms < C.NUMERO_MS - C.NUMERO_ZONA_MS) continue;
    if (Math.abs(n.x - x) < C.NUMERO_ZONA && Math.abs(n.y - y) < C.NUMERO_ZONA) return n;
  }
  return null;
}

function soltarPedazos(escena, x, y, cuantos, color, fuerza) {
  const im = escena.impacto;
  if (!im || !CONFIG.IMPACTO.PEDAZOS_ACTIVOS) return;
  for (let i = 0; i < cuantos; i++) {
    const p = im.pedazos[im.turnoPedazo];
    im.turnoPedazo = (im.turnoPedazo + 1) % im.pedazos.length;
    const a = Math.random() * Math.PI * 2;
    const v = fuerza * (0.5 + Math.random() * 0.5);
    p.vx = Math.cos(a) * v;
    p.vy = Math.sin(a) * v - 40;
    p.ms = CONFIG.IMPACTO.PEDAZO_MS;
    p.img.setPosition(x, y).setTint(color).setScale(Math.random() < 0.5 ? 1 : 1.5).setAlpha(1).setVisible(true);
  }
}

// Lo llama GameScene.danarEnemigo cuando el enemigo se queda sin vida
function impactoMuerte(escena, enemigo) {
  if (!escena.impacto) return;
  const grande = enemigo.esJefe || enemigo.elite || enemigo.cfg.MINIJEFE || enemigo.tipo === 'tripaseca';
  if (!grande && !seVeEnPantalla(escena, enemigo.x, enemigo.y)) return;
  sonido(escena, grande ? 'muerteGrande' : 'muerte');
  soltarPedazos(escena, enemigo.x, enemigo.y, grande ? 24 : efectosLimitados(escena) ? 3 : Math.round(8 - 4 * ruidoVisual(escena)),
    grande ? 0xffd54f : enemigo.cfg.COLOR || 0xffffff, grande ? 320 : 170);
  if (grande) pausaDeGolpe(escena, CONFIG.IMPACTO.PAUSA_GRANDE_MS, true);
}

// Después de morder: el enemigo retrocede un poco y, si fue fuerte, la pausa mínima
function impactoMordida(escena, enemigo, fuerte) {
  const C = CONFIG.IMPACTO;
  if (!escena.impacto) return;
  if (fuerte) pausaDeGolpe(escena, C.PAUSA_CRITICO_MS);
  if (!enemigo.active || enemigo.esJefe || enemigo.cfg.MINIJEFE || enemigo.tipo === 'tripaseca') return;
  if (enemigo.estado !== 'acercarse') return; // no le corta el ataque
  const a = Phaser.Math.Angle.Between(escena.perro.x, escena.perro.y, enemigo.x, enemigo.y);
  const v = C.RETROCESO * (enemigo.elite ? 0.4 : 1) * (fuerte ? 1.5 : 1);
  enemigo.retroceso = { x: Math.cos(a) * v, y: Math.sin(a) * v, hasta: escena.tiempoSobrevivido + C.RETROCESO_MS };
}

// Cada cuadro, después de moverEnemigos
function aplicarRetrocesos(escena) {
  const ahora = escena.tiempoSobrevivido;
  escena.enemigos.getChildren().forEach((en) => {
    const r = en.retroceso;
    if (!r) return;
    if (ahora >= r.hasta || en.estado !== 'acercarse') { en.retroceso = null; return; }
    if (ahora < en.empujadoHasta || ahora < en.aturdidoHasta) return; // manda el ladrido o el aturdido
    en.body.setVelocity(r.x, r.y);
  });
}

// ---------------- Pausa mínima ----------------

function pausaDeGolpe(escena, ms, siempre) {
  const im = escena.impacto;
  if (!im || !(ms > 0)) return;
  if (!siempre && escena.tiempoSobrevivido < im.proximaPausa) return; // no a cada rato: cansaría
  im.pausaMs = Math.max(im.pausaMs, ms);
  im.proximaPausa = escena.tiempoSobrevivido + CONFIG.IMPACTO.PAUSA_CADA_MS;
}

// Lo llama GameScene.update. Devuelve true si este cuadro el juego está detenido.
// (el reloj de la partida no avanza: no cambia el puntaje ni los tiempos)
function enPausaDeGolpe(escena, delta) {
  const im = escena.impacto;
  if (!im) return false;
  const detenido = im.pausaMs > 0;
  im.pausaMs = Math.max(0, im.pausaMs - delta);
  escena.physics.world.timeScale = detenido ? 50 : 1; // en Phaser, más alto = más lento
  return detenido;
}

// ---------------- Cada cuadro ----------------

function actualizarImpacto(escena, delta) {
  const im = escena.impacto;
  if (!im) return;
  const C = CONFIG.IMPACTO;
  const s = delta / 1000;
  im.numerosVivos = 0;
  im.numeros.forEach((n) => {
    if (n.ms <= 0) return;
    im.numerosVivos++;
    n.ms -= delta;
    if (n.ms <= 0) { n.texto.setVisible(false); n.enemigo = null; return; }
    const t = 1 - n.ms / C.NUMERO_MS;
    n.texto.setPosition(n.x, n.y - 26 * (1 - (1 - t) * (1 - t))).setAlpha(Math.min(1, (1 - t) * 2.5));
  });
  im.pedazos.forEach((p) => {
    if (p.ms <= 0) return;
    p.ms -= delta;
    if (p.ms <= 0) { p.img.setVisible(false); return; }
    p.vy += 420 * s; // caen
    p.img.x += p.vx * s;
    p.img.y += p.vy * s;
    p.img.setAlpha(Math.min(1, (p.ms / C.PEDAZO_MS) * 2));
  });
}

// Al terminar la partida: nada queda flotando
function limpiarImpacto(escena) {
  const im = escena.impacto;
  if (!im) return;
  im.numeros.forEach((n) => { n.ms = 0; n.enemigo = null; n.texto.setVisible(false); });
  im.pedazos.forEach((p) => { p.ms = 0; p.img.setVisible(false); });
  im.pausaMs = 0;
  escena.physics.world.timeScale = 1;
}
