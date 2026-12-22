// ===============================================================
//  LA FERIA LIBRE RENOVADA (v0.76): DÓNDE VA CADA COSA
//  (script clásico, solo define datos y funciones)
//
//  generarFeriaNueva() arma el mapa de la entrada 'feria' de MAPAS (src/mapas.js).
//  Devuelve el mismo tipo de mapa de siempre (mapaVacio de src/mapa.js: centro,
//  inicio, solidos, faroles, basureros, adornos) y además:
//    feria:      { pasillos, puestos, puntos }: por dónde se camina, qué vende cada
//                puesto y los lugares importantes (lo usa la gente de la feria)
//    imagenes:   dibujos que se pintan al empezar (src/feria_puestos.js, feCrearImagenes)
//    zonasMini:  rectángulos de suelo para la miniatura
//    calcos:     mugre y cosas tiradas que se pintan EN el suelo (src/feria_suelo.js)
//    usarCampo:  true = los enemigos usan el "mapa de caminos" (src/mapa.js)
//    lucesSuaves: luz de los puestos (src/mapa.js, actualizarOscuridad)
//    escala:     1 píxel de dibujo = 2 de pantalla (igual que los personajes)
//
//  El plano, de arriba hacia abajo (mapa de 4800 x 4200, en px de MUNDO):
//    - Casas del barrio y su vereda, a todo el ancho.
//    - Izquierda: calles de verduras, frutas y flores. Al medio, la avenida con el
//      arco FERIA LIBRE. Después la pescadería (piso de baldosa) y, a la derecha,
//      la zona de carga con camiones.
//    - La calle principal cruza todo el mapa de lado a lado.
//    - Abajo: la cola de la feria (cachureos en paños), la calle de la ropa, la
//      multicancha con el escenario (espacio abierto para los jefes) y la cocinería.
//  Las calles miden 200 px o más (entre los paños, mesas y pallets, 96 o más) y ninguna
//  termina en un callejón.
//
//  No usa la escena: se puede llamar desde la miniatura (dibujarMiniaturaMapa).
//  Siempre sale igual con la misma CONFIG.MAPA_SEMILLA.
//  Las cantidades (cajones, mugre, luces) están en src/config.js, MAPAS.feria.
// ===============================================================

const FE_ESCALA = 2;

// Medidas de un puesto, en px de mundo (el dibujo mide la mitad)
const FE_PUESTO = {
  ANCHO: 160,        // puesto que mira arriba o abajo: ancho del mesón
  FONDO_SUR: 124,    // fondo del que mira abajo (toldo, mesón y frente)
  FONDO_NORTE: 84,   // fondo del que mira arriba (se ve menos toldo)
  PIES: 10,          // el choque de arriba parte un poco antes: así el perro no pisa la fruta
  LARGO: 130,        // puesto que mira a un lado: largo del mesón
  LADO: 100          // y su fondo
};

// Islas de puestos pegados. Horizontales (H): norte = los que miran arriba, sur = los que
// miran abajo. Verticales (V): izq y der. x, y = esquina de arriba a la izquierda.
const FE_ISLAS = [
  // Verduras, frutas y flores (arriba a la izquierda)
  { id: 'c1', x: 400, y: 426, norte: ['flores', 'flores', 'flores', 'flores', 'flores'], sur: ['verduras', 'verduras', 'frutas', 'verduras', 'huevos'] },
  { id: 'c2', x: 1560, y: 426, norte: ['flores', 'flores', 'abarrotes', 'huevos'], sur: ['frutas', 'verduras', 'frutas', 'verduras'] },
  { id: 'b1', x: 240, y: 934, norte: ['frutas', 'verduras', 'frutas'], sur: ['verduras', 'abarrotes', 'verduras'] },
  { id: 'b2', x: 1000, y: 934, norte: ['verduras', 'frutas', 'verduras', 'huevos'], sur: ['frutas', 'verduras', 'frutas', 'verduras'] },
  { id: 'b3', x: 1880, y: 934, norte: ['quesos', 'frutas'], sur: ['verduras', 'quesos'] },
  { id: 'a1', x: 320, y: 1442, norte: ['verduras', 'huevos', 'verduras', 'frutas', 'verduras'], sur: ['abarrotes', 'verduras', 'frutas', 'verduras', 'frutas'] },
  { id: 'a2', x: 1400, y: 1442, norte: ['frutas', 'verduras', 'frutas', 'verduras', 'abarrotes'], sur: ['verduras', 'huevos', 'flores', 'verduras', 'frutas'] },
  // Pescadería y quesos (arriba al medio)
  { id: 'p1', x: 2680, y: 560, sur: ['pescado', 'pescado', 'pescado', 'pescado', 'pescado'] },
  { id: 'p2', x: 2900, y: 960, norte: ['pescado', 'pescado'], sur: ['pescado', 'pescado'] },
  { id: 'a3', x: 2600, y: 1442, norte: ['pescado', 'pescado', 'quesos', 'quesos', 'huevos'], sur: ['frutas', 'verduras', 'quesos', 'verduras', 'frutas'] },
  // Vereda de abajo de la calle principal
  { id: 'd1', x: 200, y: 2010, norte: ['abarrotes', 'verduras', 'abarrotes', 'frutas'], sur: ['cachureos', 'ropa', 'cachureos', 'ropa'] },
  { id: 'e1', x: 3240, y: 2010, norte: ['verduras', 'quesos', 'frutas', 'abarrotes', 'huevos'], sur: ['comida', 'comida', 'comida', 'comida', 'comida'] },
  // La calle de la ropa
  { id: 'v1', x: 1120, y: 2010, izq: ['ropa', 'ropa', 'abarrotes', 'ropa', 'ropa'], der: ['ropa', 'ropa', 'ropa', 'ropa', 'ropa'] },
  { id: 'v2', x: 1600, y: 2010, izq: ['ropa', 'ropa', 'ropa', 'ropa', 'abarrotes'], der: ['frutas', 'comida', 'ropa', 'abarrotes', 'verduras'] },
  { id: 'v1b', x: 1120, y: 2940, izq: ['ropa', 'abarrotes', 'ropa'], der: ['ropa', 'ropa', 'ropa'] },
  { id: 'v2b', x: 1600, y: 2940, izq: ['ropa', 'ropa', 'abarrotes'], der: ['comida', 'frutas', 'huevos'] },
  // Cocinería (abajo a la derecha)
  { id: 'v3', x: 4400, y: 2320, izq: ['comida', 'comida', 'comida', 'comida', 'comida'], der: ['abarrotes', 'frutas', 'verduras', 'huevos', 'abarrotes'] },
  { id: 'f1', x: 3360, y: 3110, norte: ['comida', 'comida', 'comida', 'comida'], sur: ['verduras', 'frutas', 'quesos', 'verduras'] },
  // La última calle
  { id: 'g1', x: 1160, y: 3620, norte: ['abarrotes', 'ropa', 'verduras', 'ropa'], sur: ['frutas', 'verduras', 'flores', 'flores'] },
  { id: 'g2', x: 2080, y: 3560, norte: ['frutas', 'comida', 'comida', 'verduras'], sur: ['flores', 'flores', 'verduras', 'frutas'] },
  { id: 'g3', x: 3000, y: 3640, norte: ['verduras', 'frutas', 'huevos', 'verduras'], sur: ['verduras', 'abarrotes', 'frutas', 'verduras'] },
  { id: 'g4', x: 3960, y: 3600, norte: ['frutas', 'verduras', 'abarrotes', 'frutas'], sur: ['huevos', 'verduras', 'frutas', 'verduras'] }
];

const FE_PLANO = {
  INICIO: { x: 2400, y: 1790 },
  CASAS_ALTO: 180,                                  // casas de arriba (no se camina)
  VEREDA_NORTE: { x: 0, y: 180, w: 4800, h: 126 },
  VEREDA_SUR: { x: 0, y: 3972, w: 4800, h: 98 },
  TECHOS_Y: 4070,                                   // techos de abajo (no se camina)
  PESCADERIA: { x: 2610, y: 540, w: 880, h: 892 },  // piso de baldosa mojada
  CARGA: { x: 3560, y: 330, w: 1210, h: 1290 },
  CANCHA: { x: 1860, y: 2400, w: 1200, h: 1080 },   // multicancha, frente al escenario
  COCINERIA: { x: 3130, y: 2234, w: 1240, h: 860 },
  COLA: { x: 0, y: 2270, w: 1070, h: 1700 },        // cachureos: maicillo y cemento viejo
  // Escenario: atrás tiene puestos que miran a la calle principal
  ESCENARIO: { x: 2080, y: 2010, puestos: ['frutas', 'verduras', 'frutas', 'verduras'], w: 640, h: 352 },
  ARCO: { x: 2168, y: 1650, w: 464, poste: { w: 32, h: 40 } },  // pegado a las esquinas de a2 y a3
  // Camiones de lado: x, y = esquina de lo que choca (300 x 120). hacia: a dónde mira la cabina
  CAMIONES: [
    { x: 3740, y: 470, carga: 'papas', hacia: 'izq', color: 0 },
    { x: 4340, y: 440, carga: 'zapallos', hacia: 'der', color: 1 },
    { x: 3680, y: 1090, carga: 'sandias', hacia: 'der', color: 2 },
    { x: 4300, y: 1200, carga: 'cajones', hacia: 'izq', color: 3 }
  ],
  // Rumas de carga: [tipo, x, y, w, h] (esquina, px de mundo)
  RUMAS: [
    ['sandias', 4440, 760, 160, 100], ['pallet', 3700, 790, 100, 70], ['sacos', 3820, 794, 90, 66],
    ['pallet', 4100, 440, 100, 70], ['pallet', 4240, 1450, 100, 70], ['sacos', 4340, 1454, 90, 66], ['zapallos', 3880, 1420, 140, 90],
    ['pallet', 4700, 930, 100, 70], ['pallet', 4700, 1000, 100, 70], ['sacos', 4710, 1070, 90, 66], ['zapallos', 4060, 1240, 140, 90], ['pallet', 3960, 670, 100, 70]
  ],
  // Mesas de la cocinería: centro (px de mundo). Al medio queda espacio para rodear
  MESAS: [[3330, 2420], [3600, 2390], [3890, 2400], [4180, 2430], [3290, 2670], [4210, 2690], [3380, 2920], [3680, 2950], [3970, 2940], [4240, 2930]],
  // Cachureos: centro del montón que choca. El paño del suelo es más grande y se pisa
  PANOS: [
    [170, 2440], [460, 2420], [780, 2450], [310, 2700], [640, 2690], [930, 2740], [150, 2960], [470, 2970], [800, 3010],
    [300, 3240], [620, 3260], [940, 3290], [160, 3510], [480, 3520], [790, 3560], [320, 3790], [660, 3800], [950, 3830]
  ],
  // Carritos sueltos (mote con huesillo, sopaipillas): centro
  CARRITOS: [['mote', 2900, 1290], ['sopaipillas', 1990, 2560], ['mote', 2940, 2560], ['sopaipillas', 4140, 1800], ['mote', 110, 1800]],
  // Postes con ampolletas, donde no hay toldos de los que colgar los cables
  POSTES: [
    [1900, 2440], [3040, 2440], [1900, 2960], [3040, 2960], [1900, 3440], [3040, 3440], [2470, 3460],
    [3150, 2560], [3150, 3040], [4340, 2300], [4320, 3060], [3760, 2330], [3780, 2660],
    [3620, 700], [4240, 660], [4700, 700], [3610, 1330], [4170, 1080], [4700, 1420], [4180, 1580], [3860, 1690], [4500, 1990],
    [100, 2300], [600, 2560], [1040, 2520], [320, 2860], [1010, 3110], [620, 3120], [150, 3380], [640, 3680], [1040, 3560], [170, 3920]
  ],
  // Cables con ampolletas entre postes (índices de POSTES)
  CABLES: [[0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [6, 5], [7, 12], [12, 9], [8, 12], [12, 10], [11, 12], [13, 16], [14, 17], [15, 18], [17, 19], [20, 21], [22, 23], [23, 24], [25, 27], [27, 26], [28, 29], [29, 30]],
  // Cables sueltos de toldo a toldo, donde el zigzag automático no alcanza: [x1, y1, x2, y2]
  CUELGAS: [[2700, 2022, 3000, 1636], [3000, 1636, 3270, 2022], [3270, 2022, 3390, 1636], [3390, 1636, 3620, 2022], [3620, 2022, 3860, 1562]],
  // Líneas por donde se camina: [x1, y1, x2, y2, ancho que se busca]. feMedirPasillos las recorta
  // donde hay algo y entrega el ancho que de verdad queda libre
  PASILLOS: [
    [60, 350, 3500, 350, 140],                                           // vereda de arriba
    [120, 784, 2560, 784, 260], [120, 1287, 2560, 1287, 250],            // calles de verduras
    [60, 1822, 4740, 1822, 300],                                         // la calle principal
    [2400, 330, 2400, 1960, 360],                                        // la avenida del arco
    [1260, 380, 1260, 860, 240], [1260, 1230, 1260, 1960, 220], [820, 740, 820, 1330, 260], [1760, 740, 1760, 1330, 200],
    [160, 380, 160, 1960, 130],
    [2790, 760, 2790, 1380, 180], [3340, 760, 3340, 1380, 180], [2560, 822, 3500, 822, 230], [2560, 1300, 3500, 1300, 230], // pescadería
    [3560, 330, 3560, 1960, 100], [4180, 620, 4180, 1010, 200],          // carga
    [980, 2070, 980, 2230, 220], [1460, 2010, 1460, 3560, 240], [1940, 2010, 1940, 2380, 220], // ropa
    [1080, 2800, 1820, 2800, 250], [1080, 3475, 1820, 3475, 250],
    [2960, 2010, 2960, 2380, 400], [2060, 2700, 2860, 2700, 300], [2060, 3260, 2860, 3260, 300], [2100, 2560, 2100, 3400, 280], [2800, 2560, 2800, 3400, 280], // multicancha
    [3460, 2550, 4080, 2550, 160], [3460, 2790, 4080, 2790, 160], [3230, 2300, 3230, 2560, 130], // cocinería
    [4700, 2100, 4700, 3500, 150], [3200, 3470, 4740, 3470, 240],
    [120, 3950, 4680, 3950, 160], [1960, 3560, 1960, 3900, 200], [2860, 3560, 2860, 3900, 240], [3800, 3560, 3800, 3900, 260],
    [60, 2590, 1000, 2590, 110], [60, 2850, 1000, 2850, 110], [60, 3130, 1000, 3130, 110], [60, 3410, 1000, 3410, 110], [60, 3680, 1000, 3680, 110] // cola
  ],
  PUNTOS: { cocineria: { x: 3780, y: 2790 }, carga: { x: 4170, y: 870 }, escenario: { x: 2450, y: 2560 } }
};

// Qué deja caer cada tipo de caja: nada especial, solo cambia el dibujo
const FE_CAJONES = ['tomates', 'naranjas', 'lechugas', 'limones', 'manzanas', 'vacios'];

function feEsHorizontal(isla) { return !isla.izq && !isla.der; }

// Medidas de una isla en px de mundo: lo que se dibuja (h) y dónde parte el lado sur
function feMedidasIsla(isla) {
  const P = FE_PUESTO;
  if (!feEsHorizontal(isla)) {
    const n = Math.max((isla.izq || []).length, (isla.der || []).length);
    return { w: P.LADO * 2, h: n * P.LARGO, n };
  }
  const n = Math.max((isla.norte || []).length, (isla.sur || []).length);
  const norte = isla.norte ? P.FONDO_NORTE : 0;
  return { w: n * P.ANCHO, h: norte + (isla.sur ? P.FONDO_SUR : 0), norte, n };
}

function generarFeriaNueva() {
  const cfg = CONFIG.MAPAS.feria;
  const P = FE_PLANO, U = FE_PUESTO, E = FE_ESCALA;
  const A = cfg.ANCHO, H = cfg.ALTO;
  const rnd = new Phaser.Math.RandomDataGenerator([String(CONFIG.MAPA_SEMILLA) + '_feria_nueva']);
  const mapa = mapaVacio(A / 2, H / 2, { x: P.INICIO.x, y: P.INICIO.y });
  mapa.escala = E;
  mapa.usarCampo = true;
  mapa.imagenes = {};
  mapa.calcos = [];
  mapa.lucesSuaves = [];
  mapa.sombrasRect = [];                 // sombra en el suelo de lo que tiene forma de caja
  mapa.crearImagenes = (escena) => feCrearImagenes(escena, mapa);
  const puestos = [];

  const choque = (tipo, x, y, w, h) => {  // x, y = esquina
    const s = { forma: 'rect', x: x + w / 2, y: y + h / 2, w, h, tipo };
    mapa.solidos.push(s);
    return s;
  };
  // Un dibujo con su esquina en (x, y) de mundo; w, h en px de mundo. "alto" = cuántos px de
  // mundo de arriba van encima del perro (lo que es más alto que él: camiones, telón...)
  const poner = (tipo, clave, x, y, w, h, datos, alto) => {   // xc, yc = centro del dibujo completo (para su brillo)
    if (!mapa.imagenes[clave]) mapa.imagenes[clave] = Object.assign({ w: w / E, h: h / E, alto: (alto || 0) / E, tipo }, datos);
    const a = { tipo, clave, x: x + w / 2, y: y + h / 2, xc: x + w / 2, yc: y + h / 2, profundidad: 2 };
    if (!alto) { mapa.adornos.push(a); return; }
    mapa.adornos.push(Object.assign({}, a, { cuadro: 'bajo', y: y + alto + (h - alto) / 2 }));
    mapa.adornos.push(Object.assign({}, a, { cuadro: 'alto', y: y + alto / 2, profundidad: 11 }));
  };
  const sombra = (x, y, w, h) => mapa.sombrasRect.push({ x, y, w, h });

  // 1) Los bordes: casas arriba y techos abajo (van pintados en el suelo)
  choque('casas', 0, 0, A, P.CASAS_ALTO);
  choque('casas', 0, P.TECHOS_Y, A, H - P.TECHOS_Y);

  // 2) Las islas de puestos: un solo choque por isla (sin rendijas entre puestos)
  FE_ISLAS.forEach((isla) => {
    const m = feMedidasIsla(isla);
    const clave = 'fe_isla_' + isla.id;
    if (feEsHorizontal(isla)) {
      const pies = isla.norte ? U.PIES : 0;
      const techo = isla.norte ? 0 : 20;   // sin puestos atrás: el borde del toldo tapa a quien pasa por detrás
      choque('puesto', isla.x, isla.y - pies + techo, m.w, m.h + pies - techo);
      poner('isla', clave, isla.x, isla.y, m.w, m.h, { isla }, techo);
      (isla.norte || []).forEach((rubro, i) => puestos.push({
        x: isla.x + U.ANCHO * (i + 0.5), y: isla.y - pies + (U.FONDO_NORTE + pies) / 2, w: U.ANCHO, h: U.FONDO_NORTE + pies, rubro, cara: 'arriba' }));
      (isla.sur || []).forEach((rubro, i) => puestos.push({
        x: isla.x + U.ANCHO * (i + 0.5), y: isla.y + m.norte + techo + (U.FONDO_SUR - techo) / 2, w: U.ANCHO, h: U.FONDO_SUR - techo, rubro, cara: 'abajo', cartel: feAnchoCartel(isla.id, 'sur', i, rubro) }));
    } else {
      choque('puesto', isla.x, isla.y, m.w, m.h);
      poner('isla', clave, isla.x, isla.y, m.w, m.h, { isla });
      ['izq', 'der'].forEach((cara, k) => (isla[cara] || []).forEach((rubro, i) => puestos.push({
        x: isla.x + U.LADO * (k + 0.5), y: isla.y + U.LARGO * (i + 0.5), w: U.LADO, h: U.LARGO, rubro, cara })));
    }
    sombra(isla.x, isla.y, m.w, m.h);
  });

  // 3) El escenario, con puestos por atrás que miran a la calle principal
  const es = P.ESCENARIO;
  choque('escenario', es.x, es.y - U.PIES, es.w, es.h + U.PIES);
  poner('isla', 'fe_isla_escenario', es.x, es.y, es.w, U.FONDO_NORTE, { isla: { id: 'escenario', norte: es.puestos } });
  poner('escenario', 'fe_escenario', es.x, es.y + U.FONDO_NORTE, es.w, es.h - U.FONDO_NORTE, {});
  es.puestos.forEach((rubro, i) => puestos.push({
    x: es.x + U.ANCHO * (i + 0.5), y: es.y - U.PIES + (U.FONDO_NORTE + U.PIES) / 2, w: U.ANCHO, h: U.FONDO_NORTE + U.PIES, rubro, cara: 'arriba' }));
  sombra(es.x, es.y, es.w, es.h);

  // 4) El arco FERIA LIBRE: los postes chocan, el letrero pasa por encima del perro
  const ar = P.ARCO;
  choque('arco', ar.x, ar.y, ar.poste.w, ar.poste.h);
  choque('arco', ar.x + ar.w - ar.poste.w, ar.y, ar.poste.w, ar.poste.h);
  mapa.imagenes.fe_arco = { w: ar.w / E, h: 86, alto: 0, tipo: 'arco' };
  mapa.adornos.push({ tipo: 'arco', clave: 'fe_arco', x: ar.x + ar.w / 2, y: ar.y + ar.poste.h - 86, profundidad: 12 });

  // 5) Carga: camiones, rumas de sandías y zapallos, pallets y sacos
  P.CAMIONES.forEach((c) => {
    choque('camion', c.x, c.y, 300, 120);
    poner('camion', 'fe_camion_' + c.carga, c.x - 10, c.y - 70, 320, 196, { camion: c }, 80);
    sombra(c.x, c.y + 20, 300, 100);
  });
  P.RUMAS.forEach((q, i) => {
    choque(q[0] === 'pallet' || q[0] === 'sacos' ? 'pallet' : 'ruma', q[1], q[2], q[3], q[4]);
    poner('ruma', 'fe_ruma_' + i, q[1], q[2] - 24, q[3], q[4] + 24, { ruma: q[0], semilla: i }, 24);
    if (q[0] === 'pallet') sombra(q[1], q[2], q[3], q[4]); else sombra(q[1] + 16, q[2] + q[4] - 30, q[3] - 32, 30);
  });

  // 6) Mesas de la cocinería
  P.MESAS.forEach((q, i) => {
    choque('mesa', q[0] - 48, q[1] - 30, 96, 60);
    poner('mesa', 'fe_mesa_' + (i % 3), q[0] - 60, q[1] - 40, 120, 80, { semilla: i % 3 });
    sombra(q[0] - 48, q[1] - 26, 96, 60);
  });

  // 7) Cachureos: el paño va en el suelo (se pisa) y solo choca el montón del medio
  P.PANOS.forEach((q, i) => {
    choque('cachureo', q[0] - 44, q[1] - 28, 88, 56);
    poner('cachureo', 'fe_cachureo_' + (i % 6), q[0] - 48, q[1] - 48, 96, 80, { semilla: i % 6 }, 20);
    mapa.calcos.push({ clave: 'pano', x: q[0], y: q[1] + 6, w: 190, h: 124, variante: i });
    puestos.push({ x: q[0], y: q[1], w: 88, h: 56, rubro: 'cachureos', cara: 'abajo' });
  });

  // 8) Carritos
  P.CARRITOS.forEach((q) => {
    choque('carrito', q[1] - 36, q[2] - 22, 72, 44);
    poner('carrito', 'fe_carrito_' + q[0], q[1] - 46, q[2] - 82, 92, 108, { carrito: q[0] }, 60);
    sombra(q[1] - 36, q[2] - 18, 72, 44);
  });

  // 9) Letreros altos sobre los puestos (puntos de referencia): no chocan, van encima
  mapa.imagenes.fe_pez = { w: 96, h: 74, alto: 0, tipo: 'pez' };
  mapa.adornos.push({ tipo: 'letrero', clave: 'fe_pez', x: 3060, y: 990, profundidad: 11.5 });

  // 10) Postes con ampolletas
  const postes = P.POSTES.map((q) => ({ x: q[0], y: q[1] }));
  postes.forEach((q) => {
    mapa.solidos.push({ forma: 'circulo', x: q.x, y: q.y, r: 9, tipo: 'poste' });
    mapa.imagenes.fe_poste = { w: 16, h: 74, alto: 0, tipo: 'poste' };
    mapa.adornos.push({ tipo: 'poste', clave: 'fe_poste', x: q.x, y: q.y + 6 - 74, profundidad: 11.2 });
    mapa.sombrasRect.push({ x: q.x - 8, y: q.y - 4, w: 16, h: 10 });
  });

  // 11) Luces: cables con ampolletas de toldo a toldo y entre postes
  fePonerLuces(mapa, postes, cfg);

  // Luz de los puestos (mapa.lucesSuaves): abre la oscuridad sobre cada isla, sin halo ni sombras.
  // Una luz cada dos puestos alcanza para los dos lados de la isla
  FE_ISLAS.forEach((isla) => {
    const m = feMedidasIsla(isla), acostada = feEsHorizontal(isla);
    const n = Math.max(1, Math.round((acostada ? m.w : m.h) / 300));
    for (let i = 0; i < n; i++) mapa.lucesSuaves.push(acostada ? { x: isla.x + m.w * (i + 0.5) / n, y: isla.y + m.h / 2 + 10 } : { x: isla.x + m.w / 2, y: isla.y + m.h * (i + 0.5) / n });
  });
  mapa.lucesSuaves.push({ x: es.x + 160, y: es.y + 190 }, { x: es.x + 480, y: es.y + 190 }, { x: ar.x + 110, y: ar.y - 20 }, { x: ar.x + 354, y: ar.y - 20 });

  // 12) Cajones apilados al costado de los puestos: sueltan comida, como los basureros
  fePonerCajones(mapa, cfg, rnd, poner, sombra);

  // 13) Mugre del suelo
  fePonerMugre(mapa, cfg, rnd);

  const zr = (tipo, r) => ({ tipo, x: r.x, y: r.y, w: r.w, h: r.h });
  mapa.zonasMini = [zr('vereda', P.VEREDA_NORTE), zr('vereda', P.VEREDA_SUR), zr('pescaderia', P.PESCADERIA), zr('carga', P.CARGA),
    zr('cancha', P.CANCHA), zr('cocineria', P.COCINERIA), zr('cola', P.COLA)];
  mapa.feria = {
    pasillos: feMedirPasillos(mapa.solidos, P.PASILLOS),
    puestos,
    puntos: P.PUNTOS
  };
  return mapa;
}

// Recorre cada pasillo cada 20 px y se queda con los tramos donde cabe alguien con holgura.
// Devuelve [{ x1, y1, x2, y2, ancho }] con el ancho libre de verdad (cajones y postes incluidos)
function feMedirPasillos(solidos, lineas) {
  const MIN = 48, LARGO_MIN = 160, PASO = 20;    // MIN = espacio libre a cada lado
  const lista = [];
  lineas.forEach(([x1, y1, x2, y2, ancho]) => {
    const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / PASO);
    let desde = -1, menor = 0;
    for (let i = 0; i <= n + 1; i++) {
      const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
      let d = 0;
      if (i <= n) while (d < ancho / 2 && puntoLibre(solidos, x, y, d + 4, true)) d += 4;
      if (d >= MIN) {
        if (desde < 0) { desde = i; menor = d; }
        menor = Math.min(menor, d);
        continue;
      }
      if (desde >= 0 && (i - 1 - desde) * PASO >= LARGO_MIN) {
        lista.push({ x1: Math.round(x1 + (x2 - x1) * desde / n), y1: Math.round(y1 + (y2 - y1) * desde / n),
          x2: Math.round(x1 + (x2 - x1) * (i - 1) / n), y2: Math.round(y1 + (y2 - y1) * (i - 1) / n), ancho: menor * 2 });
      }
      desde = -1;
    }
  });
  return lista;
}

// Cables de ampolletas: en zigzag por las calles con puestos a los dos lados, y entre postes.
// Cada cable es una luz (mapa.faroles). f.color cambia el tono del halo (la pescadería es fría).
function fePonerLuces(mapa, postes, cfg) {
  const E = FE_ESCALA;
  const luz = (x, y, color) => {
    const f = { x, y };
    if (color) f.color = color;
    mapa.faroles.push(f);
    return f;
  };
  const cable = (a, b, color) => {
    const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
    const dx = Math.round((b.x - a.x) / E), dy = Math.round((b.y - a.y) / E);
    const comba = Math.max(6, Math.round(Math.hypot(dx, dy) * 0.12));
    const frio = color === 0xbfe4ff;
    const clave = 'fe_cable_' + (dx * (dx < 0 ? -1 : 1)) + '_' + dy * (dx < 0 ? -1 : 1) + (frio ? '_f' : '');
    const w = Math.abs(dx) + 12, h = Math.abs(dy) + comba + 14;
    if (!mapa.imagenes[clave]) mapa.imagenes[clave] = { w, h, alto: 0, tipo: 'cable', dx: Math.abs(dx), dy: dx < 0 ? -dy : dy, comba, frio, conBrillo: true };
    const cx = x - 6 * E + w * E / 2, cy = y - 4 * E + h * E / 2;
    mapa.adornos.push({ tipo: 'cable', clave, x: cx, y: cy, profundidad: 12 });
    luz((a.x + b.x) / 2, (a.y + b.y) / 2 + 40, color);
  };
  // ¿Hay toldo de donde colgarlo?
  const colgar = (x, y) => mapa.solidos.some((s) => (s.tipo === 'puesto' || s.tipo === 'escenario') &&
    Math.abs(x - s.x) < s.w / 2 - 6 && Math.abs(y - s.y) < s.h / 2 - 6);
  const calles = [   // horizontales: [y, ancho, desde, hasta] / verticales: { x }
    { y: 784, ancho: 300, desde: 420, hasta: 2180 }, { y: 1287, ancho: 300, desde: 340, hasta: 2180 },
    { y: 1826, ancho: 360, desde: 340, hasta: 2280 },
    { y: 822, ancho: 280, desde: 2920, hasta: 3220, frio: true }, { y: 1300, ancho: 270, desde: 2920, hasta: 3220, frio: true },
    { x: 1460, ancho: 280, desde: 2040, hasta: 3300 }, { x: 980, ancho: 280, desde: 2030, hasta: 2200 }, { x: 1940, ancho: 280, desde: 2060, hasta: 2330 },
    { y: 3440, ancho: 330, desde: 3380, hasta: 3980 }, { x: 2400, ancho: 400, desde: 1470, hasta: 1640 }
  ];
  calles.forEach((c) => {
    const largo = c.y !== undefined;
    const m = c.ancho / 2 + 18;
    let lado = 1, previo = null;
    for (let t = c.desde; t <= c.hasta; t += 30) {
      const p = largo ? { x: t, y: c.y + lado * m } : { x: (c.x + lado * m), y: t };
      if (!colgar(p.x, p.y)) continue;
      if (previo && t - previo.t < cfg.CABLE_CADA) continue;
      if (previo && t - previo.t < cfg.CABLE_CADA * 2.2) cable(previo.p, p, c.frio ? 0xbfe4ff : undefined);
      previo = { p, t };
      lado = -lado;
    }
  });
  const alto = (q) => ({ x: q.x, y: q.y - 128 });
  FE_PLANO.CUELGAS.forEach((q) => cable({ x: q[0], y: q[1] }, { x: q[2], y: q[3] }));
  FE_PLANO.CABLES.forEach(([i, j]) => cable(alto(postes[i]), alto(postes[j])));
  postes.forEach((q) => { luz(q.x, q.y).poste2 = true; });
  // Luz propia: escenario, pescadería y cocinas
  [[2220, 2400], [2580, 2400]].forEach((q) => luz(q[0], q[1], 0xff7ac0));
  [[2760, 720], [3080, 720], [3400, 720], [2900, 1190], [3230, 1190]].forEach((q) => luz(q[0], q[1], 0xbfe4ff));
  [[3320, 2260], [3640, 2260], [3960, 2260], [3520, 3090], [3840, 3090], [4380, 2480], [4380, 2820]].forEach((q) => luz(q[0], q[1], 0xff8a3c));
  // Entrada (bajo el arco) y zona de carga: focos de trabajo
  [[2400, 1740], [2300, 1620], [2500, 1620]].forEach((q) => luz(q[0], q[1]));
  [[3890, 560], [4490, 560], [3830, 1180], [4450, 1300], [4180, 880], [4520, 850], [3780, 860], [3700, 1500], [4360, 1560]].forEach((q) => luz(q[0], q[1], 0xffe0a0));
  // Cruces que quedaban a oscuras
  [[3300, 3480], [3880, 3470], [4560, 3490], [2020, 3740], [2880, 3740], [3850, 3760], [1260, 640], [820, 1080]].forEach((q) => luz(q[0], q[1]));
  // Ampolletas de las calles con toldos a un solo lado
  [[560, 400], [880, 400], [1700, 400], [2040, 400], [280, 1100], [2240, 1040], [3000, 520], [3300, 520],
    [1300, 3590], [1640, 3590], [2220, 3530], [2560, 3530], [1300, 3870], [1640, 3870], [2240, 3810], [2560, 3810],
    [3160, 3890], [3480, 3890], [4120, 3850], [4440, 3850], [4640, 2440], [4640, 2800], [1090, 2300], [1090, 3100], [1840, 3100], [300, 2250], [700, 2250]].forEach((q) => luz(q[0], q[1]));
  // Vereda de las casas: un farol cada tanto
  for (let x = 220; x < CONFIG.MAPA_ANCHO; x += cfg.LUZ_VEREDA_CADA) luz(x, 230);
}

// Rumas de cajones pegadas a los costados de las islas (sin rendijas) y en las esquinas de la carga
function fePonerCajones(mapa, cfg, rnd, poner, sombra) {
  const lugares = [];
  FE_ISLAS.forEach((isla) => {
    const m = feMedidasIsla(isla);
    if (feEsHorizontal(isla)) {
      [-1, 1].forEach((lado) => [0.28, 0.72].forEach((t) => lugares.push({ x: lado < 0 ? isla.x - 20 : isla.x + m.w + 20, y: isla.y + m.h * t })));
    } else {
      [-1, 1].forEach((lado) => [0.3, 0.7].forEach((t) => lugares.push({ x: isla.x + m.w * t, y: lado < 0 ? isla.y - 18 : isla.y + m.h + 18 })));
    }
  });
  FE_PLANO.CAMIONES.forEach((c) => lugares.push({ x: c.x + (c.hacia === 'izq' ? 320 : -20), y: c.y + 80 }));
  const casa = FE_PLANO.CASAS_ALTO;
  for (let x = 500; x < CONFIG.MAPA_ANCHO - 200; x += 520) lugares.push({ x, y: casa + 18 });
  rnd.shuffle(lugares).forEach((q) => {
    if (mapa.basureros.length >= cfg.CAJONES) return;
    if (Math.hypot(q.x - mapa.inicio.x, q.y - mapa.inicio.y) < 160) return;
    // pegado a su puesto, pero sin tocar postes ni cerrar un paso
    const w = 44, h = 36;
    const otros = mapa.solidos.filter((s) => Math.abs(s.x - q.x) >= s.w / 2 + w / 2 + 3 || Math.abs(s.y - q.y) >= s.h / 2 + h / 2 + 3 || s.forma === 'circulo');
    if (!puntoLibre(otros, q.x, q.y, cfg.CAJON_HOLGURA)) return;
    mapa.solidos.push({ forma: 'rect', x: q.x, y: q.y, w, h, tipo: 'cajones' });
    const k = rnd.between(0, FE_CAJONES.length - 1);
    poner('cajones', 'fe_cajones_' + k, q.x - w / 2, q.y - h / 2 - 20, w, h + 20, { fruta: FE_CAJONES[k], semilla: k }, 20);
    sombra(q.x - w / 2, q.y - h / 2, w, h);
    mapa.basureros.push({ x: q.x, y: q.y });
  });
}

// Lo que queda tirado: cartones, hojas, fruta reventada, bolsas, papeles, manchas de aceite, rejillas
function fePonerMugre(mapa, cfg, rnd) {
  const M = cfg.MUGRE;
  const A = CONFIG.MAPA_ANCHO;
  const y0 = FE_PLANO.CASAS_ALTO + 20, y1 = FE_PLANO.TECHOS_Y - 20;
  const C = FE_PLANO.CANCHA;
  const libre = (x, y, m) => puntoLibre(mapa.solidos, x, y, m, true) && !(x > C.x + 40 && x < C.x + C.w - 40 && y > C.y + 60 && y < C.y + C.h - 40 && rnd.frac() < 0.75);
  const cerca = (x, y) => mapa.solidos.some((s) => s.tipo === 'puesto' && Math.abs(x - s.x) < s.w / 2 + 90 && Math.abs(y - s.y) < s.h / 2 + 90);
  const repartir = (clave, n, margen, juntoAPuestos, variantes) => {
    for (let k = 0, puestas = 0; k < n * 30 && puestas < n; k++) {
      const x = rnd.between(30, A - 30), y = rnd.between(y0, y1);
      if (!libre(x, y, margen) || (juntoAPuestos && !cerca(x, y))) continue;
      mapa.calcos.push({ clave, x, y, variante: rnd.between(0, variantes - 1), giro: rnd.between(0, 3) });
      puestas++;
    }
  };
  repartir('carton', M.CARTONES, 30, false, 4);
  repartir('hojas', M.HOJAS, 8, true, 6);
  repartir('fruta', M.FRUTA_REVENTADA, 8, true, 4);
  repartir('bolsa', M.BOLSAS, 12, false, 3);
  repartir('papel', M.PAPELES, 6, false, 4);
  repartir('aceite', M.ACEITE, 30, false, 3);
  repartir('rejilla', M.REJILLAS, 30, false, 1);
  repartir('tapa', M.TAPAS, 60, false, 1);
}
