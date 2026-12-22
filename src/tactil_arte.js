// Dibujo de los controles táctiles: joystick y botones redondos con ícono (estilo Noche mojada).
// La lógica (dónde van, qué hacen) está en src/tactil.js.

const ICONOS_TACTILES = {
  pausa: { colores: { A: 0xffc46e, a: 0xa8541c }, cuadros: [[
    '................',
    '................',
    '..KKKKK..KKKKK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KAAaK..KAAaK..',
    '..KKKKK..KKKKK..',
    '................',
    '................'
  ]] },
  // Rayo
  sprint: { colores: { A: 0xffd257, a: 0xd9822b, L: 0xfff3c0 }, cuadros: [[
    '........KKKKK...',
    '.......KLAAAK...',
    '......KLAAAK....',
    '......KLAAK.....',
    '.....KLAAAK.....',
    '.....KLAAK......',
    '....KLAAAKKKK...',
    '....KLAAAAAaK...',
    '....KKKKAAaK....',
    '.......KAAaK....',
    '......KAAaK.....',
    '......KAaK......',
    '.....KAaK.......',
    '.....KaK........',
    '....KaK.........',
    '....KK..........'
  ]] },
  // Boca abierta con ondas de sonido
  rugir: { colores: { A: 0xff9a5a, a: 0xb8501f, R: 0xb8242c }, cuadros: [[
    '................',
    '..KKKKKKK....K..',
    '.KAAAAAAAK..KAK.',
    '.KAAAAAAAAK..KAK',
    '.KAAWKWKWKK..KAK',
    '.KAAKRRRKK.K.KAK',
    '.KAARRRK..KAK.KA',
    '.KAARRK...KAK.KA',
    '.KAARRK...KAK.KA',
    '.KAARRRK..KAK.KA',
    '.KAAKRRRKK.K.KAK',
    '.KAAWKWKWKK..KAK',
    '.KaAAAAAAaK..KAK',
    '.KaaaaaaaK..KAK.',
    '..KKKKKKK....K..',
    '................'
  ]] },
  // Gotas y pliegues que saltan para los dos lados
  sacudir: { colores: { A: 0xf0ae5a, a: 0xb86d2c, L: 0xffd592, C: 0x8fe3ff }, cuadros: [[
    '................',
    '.KK..........KK.',
    'KCCK..KKKK..KCCK',
    'KCCK.KLLAAK.KCCK',
    '.KK.KLAAAAaK.KK.',
    '....KaaaaaaK....',
    'KKKKLLAAAAAaKKKK',
    'KCCKaaaaaaaaKCCK',
    'KKKKLLAAAAAaKKKK',
    '....KaaaaaaK....',
    '.KK.KLAAAAaK.KK.',
    'KCCK.KAAAaK.KCCK',
    'KCCK..KKKK..KCCK',
    '.KK..........KK.',
    '................',
    '................'
  ]] },
  // Huella que sale disparada
  esquivar: { colores: { C: 0x8fe3ff, c: 0x3d8ec9, L: 0xffffff }, cuadros: [[
    '................',
    '........KKK.KKK.',
    '.......KLCKKLCK.',
    'KKKKK..KCCKKCCK.',
    'KcccK...KKKKKKKK',
    'KKKKK..KK..KKLCK',
    '......KLCKKKKCCK',
    'KKKKKKKCCKLLCKK.',
    'KcccccKKKLCCCCK.',
    'KKKKKKKKLCCCCCcK',
    '......KLCCCCCCcK',
    'KKKKK.KLCCCCCCcK',
    'KcccK.KCCCKKCCcK',
    'KKKKK..KccKKccK.',
    '........KK..KK..',
    '................'
  ]] }
};

function crearTexturasTactiles(escena) {
  Object.keys(ICONOS_TACTILES).forEach((id) => {
    if (!escena.textures.exists('tactil_' + id)) crearTexturaPixel(escena, 'tactil_' + id, ICONOS_TACTILES[id]);
  });
  if (typeof crearTexturasZonasArte === 'function') crearTexturasZonasArte(escena); // la huella de la palanca
}

// Botón redondo. b: { x, y, r, color, apretado }. carga: 0 a 1 (1 = listo)
function dibujarBotonTactil(g, b, carga, alfa, puede) {
  const y = b.y + (b.apretado ? 3 : 0);
  const listo = puede === undefined ? carga >= 1 : puede;
  g.fillStyle(NOCHE_UI.tinta, Math.min(1, alfa + 0.3)).fillCircle(b.x, b.y + 4, b.r + 1).fillCircle(b.x, y, b.r + 1);
  g.fillStyle(listo ? b.color : NOCHE_UI.borde, Math.min(1, alfa + 0.4)).fillCircle(b.x, y, b.r - 1);
  g.fillStyle(b.apretado ? NOCHE_UI.panelClaro : 0x1b2148, Math.min(1, alfa + 0.45)).fillCircle(b.x, y, b.r - 5);
  if (carga < 1) { // se va llenando como un reloj
    g.fillStyle(b.color, 0.45).slice(b.x, y, b.r - 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, carga), false).fillPath();
  }
}

// Palanca. activa = hay un dedo puesto (j: base bx,by y perilla x,y)
function dibujarPalanca(g, bx, by, x, y, radio, alfa, activa) {
  g.fillStyle(NOCHE_UI.tinta, alfa * (activa ? 1 : 0.6)).fillCircle(bx, by, radio);
  g.lineStyle(3, NOCHE_UI.borde, activa ? 0.95 : 0.6).strokeCircle(bx, by, radio);
  for (let i = 0; i < 4; i++) { // puntas arriba, abajo y a los lados
    const a = i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a), d = radio * 0.86, k = radio * 0.13;
    g.fillStyle(NOCHE_UI.ambar, activa ? 0.9 : 0.5)
      .fillTriangle(bx + c * d, by + s * d, bx + c * (d - k) - s * k, by + s * (d - k) + c * k, bx + c * (d - k) + s * k, by + s * (d - k) - c * k);
  }
  const r = radio * 0.44;
  g.fillStyle(NOCHE_UI.tinta, activa ? 0.95 : 0.55).fillCircle(x, y + 3, r + 2);
  g.fillStyle(NOCHE_UI.ambar, activa ? 0.95 : 0.5).fillCircle(x, y, r);
  g.fillStyle(0x2b2350, activa ? 1 : 0.6).fillCircle(x, y, r - 4);
}
