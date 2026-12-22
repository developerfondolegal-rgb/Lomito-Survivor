// El refugio (v0.76): cómo se arma la casona en corte. Los dibujos vienen en src/refugio_dibujos.js
// (generado por herramientas/refugio) y la pantalla que la usa es src/scenes/RefugioScene.js.
// Todas las medidas de este archivo van en píxeles de dibujo: 1 = 2 de pantalla (la casa entera mide 480 x 270).

const REFUGIO_ESCALA = 2;

// Lugar de cada pieza [x, y, ancho, alto], piso (1 o 2) y por dónde se camina (de x1 a x2)
const PLANO_REFUGIO = {
  taller: { r: [10, 82, 88, 72], piso: 2 },
  dormitorio: { r: [103, 82, 88, 72], piso: 2 },
  trofeos: { r: [196, 82, 136, 72], piso: 2 },
  bano: { r: [10, 160, 88, 72], piso: 1 },
  cocina: { r: [103, 160, 88, 72], piso: 1 },
  living: { r: [196, 160, 136, 72], piso: 1 },
  patio: { r: [337, 156, 143, 86], piso: 1 }
};
// Para moverse con las flechas
const GRILLA_REFUGIO = [['taller', 'dormitorio', 'trofeos', 'patio'], ['bano', 'cocina', 'living', 'patio']];

const SUELO_REFUGIO = { 1: 231, 2: 153 };           // altura de las patas en cada piso
const ESCALERA_REFUGIO = { abajo: 321, arriba: 294 }; // x donde empieza y donde termina (sube hacia la izquierda)

// Dónde se puede poner cada adorno. (x, y) = ancla: piso y patio abajo al centro, techo arriba, pared al centro.
// El "id" es el guardado de los jugadores: no se cambia nunca. Se habilitan con la pieza en etapa 2 (el living, siempre).
//  alto:  lo más alto que cabe ahí (para no tapar los trofeos, la tina o la cama)
//  ancho: x para los adornos anchos (en la pared, tapan la ventana entera). Sin esto, los anchos no van en esa pared
const HUECOS_REFUGIO = [
  { id: 'living_1', pieza: 'living', lugar: 'piso', x: 249, y: 229 },
  { id: 'living_2', pieza: 'living', lugar: 'piso', x: 285, y: 229 },
  { id: 'living_3', pieza: 'living', lugar: 'pared', x: 274, y: 183, ancho: 256 },
  { id: 'living_4', pieza: 'living', lugar: 'pared', x: 217, y: 176 },
  { id: 'living_5', pieza: 'living', lugar: 'techo', x: 246, y: 161 },
  { id: 'trofeos_1', pieza: 'trofeos', lugar: 'piso', x: 266, y: 151, alto: 26 },
  { id: 'dormitorio_1', pieza: 'dormitorio', lugar: 'piso', x: 172, y: 151 },
  { id: 'dormitorio_2', pieza: 'dormitorio', lugar: 'piso', x: 124, y: 152, alto: 26 },
  { id: 'dormitorio_3', pieza: 'dormitorio', lugar: 'pared', x: 178, y: 113, ancho: 161 },
  { id: 'dormitorio_4', pieza: 'dormitorio', lugar: 'techo', x: 147, y: 83 },
  { id: 'cocina_1', pieza: 'cocina', lugar: 'piso', x: 177, y: 229 },
  { id: 'cocina_2', pieza: 'cocina', lugar: 'piso', x: 133, y: 230, alto: 18 },
  { id: 'cocina_3', pieza: 'cocina', lugar: 'pared', x: 178, y: 190 },
  { id: 'cocina_4', pieza: 'cocina', lugar: 'techo', x: 147, y: 161 },
  { id: 'bano_1', pieza: 'bano', lugar: 'piso', x: 82, y: 229 },
  { id: 'bano_2', pieza: 'bano', lugar: 'piso', x: 36, y: 230, alto: 18 },
  { id: 'bano_3', pieza: 'bano', lugar: 'pared', x: 84, y: 190 },
  { id: 'bano_4', pieza: 'bano', lugar: 'techo', x: 54, y: 161 },
  { id: 'taller_1', pieza: 'taller', lugar: 'piso', x: 76, y: 151 },
  { id: 'taller_2', pieza: 'taller', lugar: 'pared', x: 75, y: 112 },
  { id: 'taller_3', pieza: 'taller', lugar: 'techo', x: 54, y: 83 },
  { id: 'patio_1', pieza: 'patio', lugar: 'patio', x: 364, y: 226 },
  { id: 'patio_2', pieza: 'patio', lugar: 'patio', x: 402, y: 226 },
  { id: 'patio_3', pieza: 'patio', lugar: 'patio', x: 439, y: 226 },
  { id: 'patio_4', pieza: 'patio', lugar: 'patio', x: 382, y: 242, alto: 43, delante: true }, // delante del perro
  { id: 'patio_5', pieza: 'patio', lugar: 'patio', x: 440, y: 242, alto: 43, delante: true }
];
const ORIGEN_ADORNO = { piso: [0.5, 1], patio: [0.5, 1], techo: [0.5, 0], pared: [0.5, 0.5] };
const ADORNO_ANCHO = 40; // desde aquí, un adorno de pared es de los anchos
const etapaHuecoRefugio = (h) => (h.pieza === 'living' ? 3 : etapaPieza(h.pieza));
const huecoAbierto = (h) => etapaHuecoRefugio(h) >= 2;
function cabeEnHueco(h, id) {
  const arte = datosArteAdorno(id);
  if (h.lugar !== buscarAdorno(id).lugar) return false;
  return !arte || !((h.alto && arte.h > h.alto) || (h.lugar === 'pared' && arte.w > ADORNO_ANCHO && !h.ancho));
}
// Ancla de un adorno de ese ancho en el hueco, corrida lo justo para que no se salga de la pieza (píxeles de dibujo)
function lugarAdorno(h, ancho) {
  const [x, , an] = PLANO_REFUGIO[h.pieza].r;
  const m = Math.min(ancho, an) / 2;
  return { x: Phaser.Math.Clamp(h.ancho && ancho > ADORNO_ANCHO ? h.ancho : h.x, x + m, x + an - m), y: h.y };
}

// ---------------- Trofeos ----------------
// Etapa 1: en cajas de cartón. Etapas 2 y 3: dos repisas de 7 y dos sobre el mueble bajo, con la corona al medio.
// Devuelve [{ x, y }] (abajo al centro) en el orden de COLECCIONABLES; la corona aparte
function lugaresTrofeos() {
  const l = [];
  for (let i = 0; i < 14; i++) l.push({ x: 217 + (i % 7) * 17.6, y: 82 + (i < 7 ? 19 : 38) });
  l.push({ x: 217, y: 138 }, { x: 250, y: 138 });
  return l;
}
const LUGAR_CORONA = { x: 233.5, y: 138 };
const lugarEnCaja = (n) => ({ x: 209 + Math.floor(n / 6) * 34 + (n % 3) * 10 + (n % 6 > 2 ? 4 : 0), y: 142 - (n % 6 > 2 ? 0 : 5) });

const CORONA_REFUGIO = {
  colores: { o: 0x5a2f08, y: 0xf8c848, Y: 0xfff0a0, d: 0xc47a14, r: 0xe8323c, b: 0x46aef0, c: 0x7c1c34, C: 0xbc3450 },
  cuadros: [[
    '.oo....oo....oo.',
    'oYyo..oYyo..oYyo',
    '.oo...oyyo...oo.',
    'oyo..oYyydo..oyo',
    'oYyooYyyyydooydo',
    'oYyyyyyrryyyyddo',
    'oYybyyyrryyybddo',
    'oYyyyyyyyyyyyddo',
    '.oddddddddddddo.',
    '.oYyyyyyyyyyydo.',
    '..oooooooooooo..',
    '.oCCCCCCCCCCCCo.',
    'ooccccccccccccoo'
  ]]
};

// ---------------- Dibujos chicos de la interfaz (mismo formato que src/sprites.js) ----------------
const ICONOS_REFUGIO = {
  rf_martillo: { colores: { k: 0x0b0d20, g: 0x8896a8, G: 0xe8f2f6, m: 0xd9a95a, n: 0x86592e }, cuadros: [[
    '..kkkkkkk.', '.kggggggk.', 'kGggggggGk', '.kggggggk.', '..kkkmkkk.', '...kmmk...', '...kmnk...', '...kmnk...', '...knnk...', '....kk....']] },
  rf_candado: { colores: { k: 0x0b0d20, w: 0xa9b2dc, y: 0x7f88b8 }, cuadros: [[
    '..kkkkk..', '.kwwwwwk.', '.kwkkkwk.', 'kkwkkkwkk', 'kyyyyyyyk', 'kyyykyyyk', 'kyyykyyyk', 'kyyyyyyyk', 'kkkkkkkkk']] },
  rf_check: { colores: { k: 0x0b0d20, g: 0x3ddc84, G: 0xa8ffcc }, cuadros: [[
    '........kk', '.......kGk', 'kk....kGgk', 'kGk..kGgk.', 'kGgkkGgk..', '.kGgggk...', '..kggk....', '...kk.....']] },
  rf_falta: { colores: { k: 0x0b0d20, a: 0x4a568f, n: 0x1b2148 }, cuadros: [[
    'kkkkkkkkk', 'kaaaaaaak', 'kannnnnak', 'kannnnnak', 'kannnnnak', 'kannnnnak', 'kannnnnak', 'kaaaaaaak', 'kkkkkkkkk']] },
  rf_corazon: { colores: { k: 0x5a1024, r: 0xff5b7a, w: 0xffd0da }, cuadros: [[
    '.kk...kk.', 'krrk.krrk', 'krwrkrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....']] },
  rf_equis: { colores: { k: 0x0b0d20, r: 0xf6ead2 }, cuadros: [[
    'kk...kk', 'krk.krk', '.krkrk.', '..krk..', '.krkrk.', 'krk.krk', 'kk...kk']] },
  rf_zeta: { colores: { k: 0x0b0d20, w: 0xbcd0ff }, cuadros: [[
    'kkkkkk', 'kwwwwk', 'kkkwkk', '.kwkk.', 'kwkkkk', 'kwwwwk', 'kkkkkk']] },
  rf_polvo: { colores: { a: 0xd0bca0, b: 0xa89078, c: 0xf0e2c8 }, cuadros: [[
    '..aaaa..', '.accaaa.', 'accaaaab', 'acaaaaab', 'aaaaaabb', 'aaaaabbb', '.aabbbb.', '..bbbb..']] }
};

// Mancha de luz por escalones, para sumar encima (fuego, lámparas y adornos con luz)
function texturaLuzRefugio(escena) {
  if (escena.textures.exists('rf_luz')) return;
  const L = 64;
  const t = escena.textures.createCanvas('rf_luz', L, L);
  const ctx = t.getContext();
  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      const d = Math.hypot(x - 31.5, y - 31.5) / 32;
      if (d >= 1) continue;
      const trama = ((x + y) % 2) * 0.5 + ((x % 2) * 0.25);           // tramado, como la luz de la casa
      const a = Math.floor(Math.pow(1 - d, 1.5) * 9 + trama) / 9;
      if (a <= 0) continue;
      ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.7).toFixed(2) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
}

// Un cuadro de lluvia que se repite sin que se note el corte
function texturaLluviaRefugio(escena) {
  if (escena.textures.exists('rf_lluvia')) return;
  const L = 128;
  const t = escena.textures.createCanvas('rf_lluvia', L, L);
  const ctx = t.getContext();
  const azar = new Phaser.Math.RandomDataGenerator(['lluvia']);
  for (let i = 0; i < 46; i++) {
    const x = azar.between(0, L - 1), y = azar.between(0, L - 1), largo = azar.between(5, 10);
    ctx.fillStyle = 'rgba(150,176,232,' + azar.realInRange(0.2, 0.5).toFixed(2) + ')';
    for (let k = 0; k < largo; k++) ctx.fillRect((x - Math.floor(k * 0.28) + L) % L, (y + k) % L, 1, 1);
  }
  t.refresh();
}

// Pone todas las imágenes del refugio en la memoria del juego y llama a listo(). La primera vez tarda un instante
function crearTexturasRefugio(escena, listo) {
  texturaLuzRefugio(escena);
  texturaLluviaRefugio(escena);
  if (!escena.textures.exists('rf_corona')) crearTexturaPixel(escena, 'rf_corona', CORONA_REFUGIO);
  Object.keys(ICONOS_REFUGIO).forEach((k) => { if (!escena.textures.exists(k)) crearTexturaPixel(escena, k, ICONOS_REFUGIO[k]); });

  const todo = {};
  Object.keys(REFUGIO_DIBUJOS).forEach((k) => { todo['rf_' + k] = REFUGIO_DIBUJOS[k]; });
  Object.keys(REFUGIO_ECHADOS).forEach((k) => { todo['rf_echado_' + k] = REFUGIO_ECHADOS[k]; });
  const texturas = escena.textures;
  const faltan = Object.keys(todo).filter((k) => !texturas.exists(k));
  let n = faltan.length;
  const una = () => { if (--n <= 0) terminar(); };
  const terminar = () => {
    Object.keys(REFUGIO_ECHADOS).forEach((k) => {
      const clave = 'rf_echado_' + k;
      const t = texturas.get(clave);
      if (!t.has('0')) [0, 1].forEach((i) => t.add(i, 0, i * 48, 0, 48, 48));
      if (!escena.anims.exists(clave)) escena.anims.create({ key: clave, frames: [{ key: clave, frame: 0 }, { key: clave, frame: 1 }], frameRate: 1.1, repeat: -1 });
    });
    listo();
  };
  if (!n) { terminar(); return; }
  faltan.forEach((k) => {
    // Con un elemento de imagen propio: así funciona igual con doble clic (file://)
    const img = new Image();
    img.onload = () => { if (!texturas.exists(k)) texturas.addImage(k, img); una(); };
    img.onerror = una;
    img.src = 'data:image/png;base64,' + todo[k];
  });
}

// ---------------- Adornos ----------------

// Clave del dibujo de un adorno (o de la parte i de un tesoro). Mientras no exista, un cuadro provisorio
function texturaAdorno(escena, id, parte) {
  const clave = 'ref_' + id + (parte === undefined ? '' : '_p' + parte);
  if (escena.textures.exists(clave)) return clave;
  const falta = 'rf_provisorio_' + clave;
  if (!escena.textures.exists(falta)) {
    const a = buscarAdorno(id);
    const [w, h] = parte !== undefined ? [16, 16] : { piso: [26, 26], patio: [36, 28], techo: [70, 16], pared: [26, 20] }[a.lugar];
    const t = escena.textures.createCanvas(falta, w, h);
    const ctx = t.getContext();
    const tono = (ADORNOS_REFUGIO.indexOf(a) * 47) % 360;
    ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'hsl(' + tono + ',45%,55%)'; ctx.fillRect(1, 1, w - 2, h - 2);
    ctx.fillStyle = 'hsl(' + tono + ',45%,38%)'; ctx.fillRect(1, h - 5, w - 2, 4);
    ctx.fillStyle = 'hsl(' + tono + ',55%,75%)'; ctx.fillRect(1, 1, w - 2, 2);
    t.refresh();
  }
  return falta;
}
const datosArteAdorno = (id) => (typeof ADORNOS_ARTE !== 'undefined' && ADORNOS_ARTE[id]) || null;

// El adorno como objeto de la escena, a escala del mundo y con su animación si tiene
function imagenAdorno(escena, id, escala) {
  const clave = texturaAdorno(escena, id);
  const arte = datosArteAdorno(id);
  const e = escala || REFUGIO_ESCALA;
  if (!arte || !arte.anim || clave !== 'ref_' + id) return escena.add.image(0, 0, clave, arte && arte.anim ? 0 : undefined).setScale(e);
  const anim = clave + '_anim';
  if (!escena.anims.exists(anim)) {
    escena.anims.create({ key: anim, frames: Array.from({ length: arte.anim.cuadros }, (_, i) => ({ key: clave, frame: i })), frameRate: 1000 / arte.anim.ms, repeat: -1 });
  }
  return escena.add.sprite(0, 0, clave, 0).setScale(e).play(anim);
}
