// Generado por cartas_v2_datos.py (material de cartas v0.66-v0.68). NO editar a mano: se regenera.
// Datos de las cartas de nivel nuevas (diseño v2 "Arcade retro hilarante"). Scripts clásicos: todo es global.
// Los sprites usan el mismo formato del juego ({ colores, cuadros }, colores como 0xRRGGBB) y se crean con crearTexturaPixel.
// Nada de aquí cambia números del juego: los stats de cada carta se calculan en src/cartas_v2.js con las funciones reales.

// Colores y cielo de cada tipo de carta. 'c' = marco/cinta, 'c2' = ventana/detalle, 'osc' = sombra, 'suave' = luz de borde.
const CARTAS_V2_TIPOS = {
 "ataque": {
  "c": "#ff2e54",
  "c2": "#ffb300",
  "osc": "#7a0c26",
  "suave": "#ff8aa0",
  "etiqueta": "ATAQUE",
  "cielo": [
   "#2a0414",
   "#5a0a24",
   "#8a1430"
  ]
 },
 "mejora": {
  "c": "#2e9bff",
  "c2": "#00ffd5",
  "osc": "#0b3a7a",
  "suave": "#9ad2ff",
  "etiqueta": "MEJORA",
  "cielo": [
   "#020a26",
   "#06205a",
   "#0e3f8a"
  ]
 },
 "fusion": {
  "c": "#ffd400",
  "c2": "#ff7a00",
  "osc": "#7a4a00",
  "suave": "#fff3a0",
  "etiqueta": "FUSIÓN",
  "cielo": [
   "#2a1004",
   "#6a2a06",
   "#c25a0a"
  ]
 },
 "evolucion": {
  "c": "#ff3df2",
  "c2": "#a64dff",
  "osc": "#4a0a6a",
  "suave": "#ffb0f8",
  "etiqueta": "EVOLUCIÓN",
  "cielo": [
   "#14042a",
   "#3a0a5a",
   "#6a1a8a"
  ]
 }
};

// Lo que aporta cada carta (por id de instinto, fusión o evolución):
//  onom: texto del globo cómico (decoración, NO es un stat)
//  cara: [x, y, separación, radio, expresión, mirada?] en cuadritos del ícono (12x12; objetos 16x16). Ojos saltones. separación 0 = un solo ojo
//  cara2: lo mismo, para el ícono del objeto (fusiones y evoluciones)
//  efecto: nombre de la lista CARTAS_V2_EFECTOS
//  especial: true = tiene un dibujo propio (solo Ladrido fuerte: el gatito aturdido)
const CARTAS_V2_DEF = {
 "ladrido": {
  "onom": "¡GUAU!",
  "cara": [
   5.6,
   5.4,
   3.4,
   0.9,
   "enojado"
  ],
  "efecto": "ondas"
 },
 "rasguno": {
  "onom": "¡RAAAS!",
  "cara": [
   5.6,
   5.6,
   3.8,
   0.9,
   "enojado"
  ],
  "efecto": "zarpazos"
 },
 "escarbar": {
  "onom": "¡PLOF!",
  "cara": [
   6.0,
   8.6,
   3.6,
   0.9,
   "normal",
   [
    0,
    -1
   ]
  ],
  "efecto": "tierra"
 },
 "patada": {
  "onom": "¡PAFF!",
  "cara": [
   7.6,
   7.2,
   2.6,
   0.8,
   "bizco"
  ],
  "efecto": "impacto"
 },
 "caca": {
  "onom": "¡SPLAT!",
  "cara": [
   6.0,
   6.8,
   3.2,
   0.9,
   "feliz"
  ],
  "efecto": "olor"
 },
 "meada": {
  "onom": "¡PSSSS!",
  "cara": [
   6.0,
   4.0,
   2.4,
   0.8,
   "asustado"
  ],
  "efecto": "gotas"
 },
 "ladridoFuerte": {
  "onom": "¡GUAUUU!",
  "cara": [
   3.3,
   2.9,
   0.0,
   1.0,
   "enojado",
   [
    1,
    0
   ]
  ],
  "efecto": "ondas",
  "especial": true
 },
 "hedor": {
  "onom": "¡PUAJ!",
  "cara": [
   6.0,
   5.4,
   4.4,
   1.0,
   "x"
  ],
  "efecto": "moscas"
 },
 "mordidaRapida": {
  "onom": "¡ÑAM ÑAM!",
  "cara": [
   7.6,
   2.6,
   3.2,
   0.8,
   "ansioso"
  ],
  "efecto": "lineas"
 },
 "colmillos": {
  "onom": "¡CRUNCH!",
  "cara": [
   6.0,
   3.0,
   2.6,
   0.8,
   "bizco"
  ],
  "efecto": "brillos"
 },
 "patasLigeras": {
  "onom": "¡ZUUM!",
  "cara": [
   7.6,
   7.6,
   2.8,
   0.9,
   "normal",
   [
    -1,
    0
   ]
  ],
  "efecto": "lineas"
 },
 "pellejoDuro": {
  "onom": "¡DURÍSIMO!",
  "cara": [
   6.0,
   4.4,
   3.4,
   1.0,
   "orgulloso"
  ],
  "efecto": "brillos"
 },
 "olfato": {
  "onom": "¡SNIF SNIF!",
  "cara": [
   7.0,
   4.5,
   4.0,
   0.9,
   "normal",
   [
    -1,
    -0.6
   ]
  ],
  "efecto": "olor"
 },
 "enfriamiento": {
  "onom": "¡FIU!",
  "cara": [
   6.2,
   8.3,
   3.0,
   0.8,
   "asustado"
  ],
  "efecto": "lineas"
 },
 "regeneracion": {
  "onom": "¡SLURP!",
  "cara": [
   7.6,
   8.4,
   2.4,
   0.7,
   "feliz"
  ],
  "efecto": "corazones"
 },
 "armadura": {
  "onom": "¡TOING!",
  "cara": [
   6.0,
   4.4,
   3.4,
   1.0,
   "orgulloso"
  ],
  "efecto": "brillos"
 },
 "suerte": {
  "onom": "¡YUPI!",
  "cara": [
   6.0,
   5.2,
   3.4,
   0.9,
   "feliz"
  ],
  "efecto": "estrellas"
 },
 "frenesi": {
  "onom": "¡ÑAM x2!",
  "cara2": [
   8,
   7.2,
   4.6,
   1.2,
   "asustado"
  ],
  "efecto": "lineas"
 },
 "aullido": {
  "onom": "¡AUUUU!",
  "cara2": [
   8,
   7.0,
   4.6,
   1.2,
   "asustado"
  ],
  "efecto": "ondas"
 },
 "estampida": {
  "onom": "¡TRUM TRUM!",
  "cara2": [
   8,
   8.0,
   5.0,
   1.3,
   "x"
  ],
  "efecto": "tierra"
 },
 "cuero": {
  "onom": "¡NI COSQUILLAS!",
  "cara2": [
   8,
   7.0,
   6.0,
   1.3,
   "dormido"
  ],
  "efecto": "zzz"
 },
 "rebote": {
  "onom": "¡BOING!",
  "cara2": [
   8,
   8.0,
   4.0,
   1.2,
   "feliz"
  ],
  "efecto": "impacto"
 },
 "sacudida": {
  "onom": "¡SAC SAC!",
  "cara2": [
   8,
   7.0,
   4.6,
   1.2,
   "asustado"
  ],
  "efecto": "impacto"
 },
 "embestida": {
  "onom": "¡ZAS!",
  "cara2": [
   8,
   8.0,
   5.0,
   1.3,
   "x"
  ],
  "efecto": "lineas"
 },
 "marca": {
  "onom": "¡TE VI!",
  "cara2": [
   8,
   9.0,
   3.6,
   1.0,
   "orgulloso"
  ],
  "efecto": "mira"
 }
};

// Si una carta no define algo, se usa esto según su tipo
const CARTAS_V2_DEFECTO = {
 "ataque": {
  "onom": "¡PAM!",
  "cara": [
   6.0,
   5.5,
   3.4,
   0.9,
   "enojado"
  ],
  "efecto": "impacto"
 },
 "mejora": {
  "onom": "¡TOING!",
  "cara": [
   6.0,
   5.0,
   3.4,
   0.9,
   "feliz"
  ],
  "efecto": "brillos"
 },
 "fusion": {
  "onom": "¡FUSIÓN!",
  "cara2": null,
  "efecto": "brillos"
 },
 "evolucion": {
  "onom": "¡EVOLUCIONÓ!",
  "cara2": null,
  "efecto": "estrellas"
 }
};

// Efectos pequeños y compartidos que una carta puede elegir (se programan una vez, en src/cartas_v2.js)
const CARTAS_V2_EFECTOS = ['lineas', 'ondas', 'estrellas', 'gotas', 'moscas', 'corazones', 'tierra', 'brillos', 'impacto', 'zarpazos', 'olor', 'zzz', 'mira'];

// Ícono genérico (signo de pregunta) para una carta sin pixel art
const CARTAS_V2_ICONO_GENERICO = {
 "colores": {
  "Y": 15914571
 },
 "cuadros": [
  [
   "............",
   "...KKKKKK...",
   "..KYYYYYYK..",
   "..KYKKKKYYK.",
   "..KYK..KYYK.",
   "......KYYK..",
   ".....KYYK...",
   "....KYYK....",
   "....KYYK....",
   "............",
   "....KYYK....",
   "............"
  ]
 ]
};

// Fondo de la pantalla de cartas por mapa. Un mapa sin entrada usa 'barrio' (fallback).
//  cielo: 3 colores de arriba a abajo (se interpola en franjas de 6 px). sol: [claro, oscuro] o null (la Terminal pone un reloj en su lugar).
//  piso: color de las líneas que salen del horizonte; piso_hi: líneas horizontales impares; piso_h0: horizontales pares (si falta, = piso).
//  horizonte: línea del horizonte; sombra_horizonte: color del piso y de la franja del horizonte; halo: luz de los dos postes; chispas: colores de las partículas; rayos: color de los rayos.
//  franja_seguridad (solo terminal): franja amarilla discontinua bajo el horizonte. edificios (solo barrio): skyline [x, ancho, alto, [[vx, vy], ...]] con ventanas ('ventanas' = 2 colores). props (solo barrio): basura y huesos sueltos.
//  objetos: 3 o 4 por mapa: id de SPRITES_CARTAS_V2.fondo, x = borde izquierdo (puede ser negativa: el objeto se asoma por el borde de la pantalla), y = el PIE del objeto, k = escala entera (se dibuja el sprite ampliado k veces). Debajo de cada objeto va una sombra elíptica de 8 px de alto.
const FONDOS_CARTAS = {
 "barrio": {
  "nombre": "Barrio neón",
  "cielo": [
   "#0a0620",
   "#1e0a34",
   "#320e48"
  ],
  "sol": [
   "#ffb347",
   "#ff4a8a"
  ],
  "piso": "#5a1a7a",
  "piso_h0": "#7a1a8a",
  "piso_hi": "#b02aa0",
  "horizonte": "#ff4ad0",
  "halo": "#ffcf5a",
  "sombra_horizonte": "#0d0626",
  "chispas": [
   "#ffd400",
   "#00e5ff",
   "#ff2ea6",
   "#ffffff",
   "#ff7a00"
  ],
  "rayos": "#ffd400",
  "edificio": "#120a28",
  "ventanas": [
   "#ffcf5a",
   "#6ad4ff"
  ],
  "edificios": [
   [
    0,
    64,
    36,
    [
     [
      10,
      14
     ],
     [
      28,
      6
     ],
     [
      10,
      6
     ],
     [
      34,
      30
     ],
     [
      10,
      30
     ],
     [
      46,
      6
     ],
     [
      10,
      6
     ],
     [
      22,
      6
     ]
    ]
   ],
   [
    69,
    38,
    67,
    [
     [
      22,
      22
     ],
     [
      10,
      22
     ],
     [
      22,
      22
     ],
     [
      4,
      30
     ],
     [
      4,
      14
     ],
     [
      22,
      14
     ],
     [
      16,
      6
     ],
     [
      28,
      14
     ],
     [
      22,
      22
     ]
    ]
   ],
   [
    107,
    57,
    41,
    [
     [
      34,
      30
     ],
     [
      46,
      22
     ],
     [
      34,
      6
     ],
     [
      16,
      22
     ],
     [
      16,
      22
     ],
     [
      52,
      14
     ],
     [
      28,
      6
     ],
     [
      52,
      14
     ]
    ]
   ],
   [
    166,
    48,
    47,
    [
     [
      40,
      14
     ],
     [
      40,
      22
     ],
     [
      22,
      30
     ],
     [
      10,
      14
     ],
     [
      34,
      6
     ],
     [
      34,
      22
     ],
     [
      4,
      38
     ],
     [
      34,
      6
     ]
    ]
   ],
   [
    214,
    37,
    94,
    [
     [
      28,
      62
     ],
     [
      10,
      54
     ],
     [
      22,
      62
     ],
     [
      16,
      14
     ],
     [
      28,
      6
     ],
     [
      28,
      54
     ],
     [
      4,
      22
     ],
     [
      22,
      86
     ],
     [
      10,
      14
     ],
     [
      4,
      86
     ],
     [
      22,
      30
     ],
     [
      10,
      78
     ],
     [
      22,
      46
     ]
    ]
   ],
   [
    252,
    48,
    72,
    [
     [
      28,
      46
     ],
     [
      40,
      54
     ],
     [
      22,
      22
     ],
     [
      34,
      46
     ],
     [
      34,
      38
     ],
     [
      40,
      54
     ],
     [
      40,
      46
     ],
     [
      28,
      6
     ],
     [
      28,
      30
     ],
     [
      34,
      22
     ],
     [
      22,
      14
     ],
     [
      4,
      6
     ],
     [
      4,
      22
     ]
    ]
   ],
   [
    301,
    42,
    35,
    [
     [
      22,
      30
     ],
     [
      34,
      22
     ],
     [
      4,
      30
     ],
     [
      22,
      22
     ],
     [
      28,
      30
     ]
    ]
   ],
   [
    345,
    59,
    89,
    [
     [
      10,
      30
     ],
     [
      16,
      22
     ],
     [
      10,
      46
     ],
     [
      40,
      62
     ],
     [
      16,
      70
     ],
     [
      28,
      14
     ],
     [
      28,
      22
     ],
     [
      28,
      30
     ],
     [
      4,
      62
     ],
     [
      4,
      46
     ],
     [
      34,
      46
     ],
     [
      4,
      6
     ],
     [
      46,
      62
     ],
     [
      16,
      14
     ],
     [
      34,
      38
     ],
     [
      46,
      30
     ],
     [
      16,
      6
     ],
     [
      22,
      6
     ],
     [
      22,
      14
     ],
     [
      40,
      46
     ]
    ]
   ],
   [
    409,
    49,
    53,
    [
     [
      22,
      22
     ],
     [
      16,
      6
     ],
     [
      34,
      46
     ],
     [
      22,
      14
     ],
     [
      40,
      14
     ],
     [
      10,
      46
     ],
     [
      10,
      6
     ],
     [
      34,
      38
     ],
     [
      22,
      46
     ]
    ]
   ],
   [
    460,
    30,
    89,
    [
     [
      4,
      62
     ],
     [
      22,
      22
     ],
     [
      4,
      6
     ],
     [
      16,
      14
     ],
     [
      4,
      30
     ],
     [
      22,
      14
     ],
     [
      22,
      6
     ],
     [
      10,
      6
     ],
     [
      22,
      54
     ],
     [
      4,
      6
     ]
    ]
   ],
   [
    492,
    56,
    87,
    [
     [
      28,
      6
     ],
     [
      4,
      30
     ],
     [
      16,
      70
     ],
     [
      40,
      30
     ],
     [
      22,
      14
     ],
     [
      34,
      14
     ],
     [
      10,
      70
     ],
     [
      16,
      78
     ],
     [
      10,
      30
     ],
     [
      4,
      62
     ],
     [
      34,
      62
     ],
     [
      40,
      78
     ],
     [
      40,
      70
     ],
     [
      16,
      6
     ],
     [
      28,
      62
     ],
     [
      22,
      70
     ],
     [
      10,
      22
     ],
     [
      28,
      62
     ]
    ]
   ],
   [
    548,
    46,
    81,
    [
     [
      16,
      22
     ],
     [
      10,
      70
     ],
     [
      4,
      62
     ],
     [
      10,
      14
     ],
     [
      40,
      54
     ],
     [
      28,
      30
     ],
     [
      16,
      6
     ],
     [
      22,
      30
     ],
     [
      4,
      30
     ],
     [
      40,
      38
     ],
     [
      16,
      14
     ],
     [
      4,
      54
     ],
     [
      40,
      46
     ],
     [
      22,
      70
     ]
    ]
   ],
   [
    594,
    48,
    46,
    [
     [
      28,
      6
     ],
     [
      22,
      14
     ],
     [
      40,
      6
     ],
     [
      34,
      6
     ],
     [
      34,
      30
     ],
     [
      16,
      6
     ],
     [
      40,
      30
     ],
     [
      28,
      14
     ]
    ]
   ],
   [
    644,
    34,
    69,
    [
     [
      10,
      22
     ],
     [
      16,
      62
     ],
     [
      16,
      38
     ],
     [
      4,
      14
     ],
     [
      28,
      6
     ],
     [
      4,
      14
     ],
     [
      4,
      22
     ],
     [
      16,
      54
     ],
     [
      16,
      6
     ]
    ]
   ],
   [
    679,
    63,
    84,
    [
     [
      16,
      46
     ],
     [
      22,
      46
     ],
     [
      34,
      6
     ],
     [
      16,
      78
     ],
     [
      58,
      22
     ],
     [
      10,
      38
     ],
     [
      52,
      78
     ],
     [
      16,
      22
     ],
     [
      46,
      54
     ],
     [
      40,
      14
     ],
     [
      34,
      46
     ],
     [
      46,
      30
     ],
     [
      46,
      78
     ],
     [
      40,
      22
     ],
     [
      46,
      6
     ],
     [
      16,
      70
     ],
     [
      46,
      62
     ],
     [
      58,
      6
     ],
     [
      10,
      22
     ],
     [
      40,
      6
     ]
    ]
   ],
   [
    743,
    30,
    34,
    [
     [
      10,
      14
     ],
     [
      16,
      14
     ],
     [
      22,
      6
     ]
    ]
   ],
   [
    774,
    47,
    55,
    [
     [
      16,
      38
     ],
     [
      28,
      22
     ],
     [
      40,
      14
     ],
     [
      16,
      22
     ],
     [
      40,
      14
     ],
     [
      40,
      46
     ],
     [
      40,
      6
     ],
     [
      28,
      30
     ],
     [
      22,
      22
     ]
    ]
   ],
   [
    822,
    39,
    60,
    [
     [
      22,
      30
     ],
     [
      4,
      6
     ],
     [
      10,
      30
     ],
     [
      4,
      54
     ],
     [
      34,
      22
     ],
     [
      10,
      54
     ],
     [
      16,
      30
     ],
     [
      34,
      30
     ],
     [
      28,
      38
     ]
    ]
   ],
   [
    861,
    42,
    78,
    [
     [
      34,
      6
     ],
     [
      4,
      70
     ],
     [
      28,
      22
     ],
     [
      22,
      6
     ],
     [
      16,
      6
     ],
     [
      28,
      38
     ],
     [
      28,
      54
     ],
     [
      28,
      62
     ],
     [
      28,
      54
     ],
     [
      22,
      70
     ],
     [
      34,
      6
     ],
     [
      28,
      22
     ]
    ]
   ],
   [
    906,
    53,
    32,
    [
     [
      22,
      14
     ],
     [
      28,
      6
     ],
     [
      4,
      6
     ],
     [
      34,
      22
     ],
     [
      40,
      14
     ],
     [
      4,
      14
     ]
    ]
   ]
  ],
  "objetos": [
   {
    "id": "basurero",
    "x": 884,
    "y": 444,
    "k": 3
   }
  ],
  "props": [
   {
    "id": "hueso",
    "x": 48,
    "y": 412,
    "k": 3,
    "fase": 0.0
   },
   {
    "id": "lata",
    "x": 900,
    "y": 430,
    "k": 3,
    "fase": 1.1
   },
   {
    "id": "espina",
    "x": 846,
    "y": 222,
    "k": 2,
    "fase": 2.0
   },
   {
    "id": "bolsa",
    "x": 22,
    "y": 330,
    "k": 3,
    "fase": 0.5
   },
   {
    "id": "hueso",
    "x": 610,
    "y": 446,
    "k": 2,
    "fase": 1.7
   },
   {
    "id": "espina",
    "x": 82,
    "y": 236,
    "k": 2,
    "fase": 3.1
   },
   {
    "id": "lata",
    "x": 350,
    "y": 446,
    "k": 2,
    "fase": 2.6
   }
  ]
 },
 "plaza": {
  "nombre": "La plaza",
  "cielo": [
   "#041a14",
   "#0f5a3a",
   "#4ac27a"
  ],
  "sol": [
   "#ffd54f",
   "#ff8a3d"
  ],
  "piso": "#1f6a2a",
  "piso_hi": "#2fae44",
  "horizonte": "#b8ff5a",
  "halo": "#ffe9a0",
  "sombra_horizonte": "#0a2a14",
  "chispas": [
   "#c5ff6a",
   "#ffe14d",
   "#ffffff",
   "#7cf0ff",
   "#ff9ad5"
  ],
  "rayos": "#ffe14d",
  "objetos": [
   {
    "id": "arbol",
    "x": -14,
    "y": 332,
    "k": 7
   },
   {
    "id": "banca",
    "x": 14,
    "y": 446,
    "k": 4
   },
   {
    "id": "pileta",
    "x": 826,
    "y": 338,
    "k": 6
   },
   {
    "id": "auto",
    "x": 858,
    "y": 454,
    "k": 4
   }
  ]
 },
 "terminal": {
  "nombre": "Terminal de buses",
  "cielo": [
   "#040a1c",
   "#143a6e",
   "#4a86c0"
  ],
  "sol": null,
  "piso": "#2b3b57",
  "piso_hi": "#e0b000",
  "horizonte": "#ffd400",
  "halo": "#ffc766",
  "sombra_horizonte": "#0a1020",
  "chispas": [
   "#ffd400",
   "#ffffff",
   "#ff8a3d",
   "#6ad4ff",
   "#ffffff"
  ],
  "rayos": "#ffd400",
  "objetos": [
   {
    "id": "bus",
    "x": -150,
    "y": 346,
    "k": 6
   },
   {
    "id": "bus_terminal_1",
    "x": 820,
    "y": 346,
    "k": 6
   },
   {
    "id": "cartel",
    "x": 20,
    "y": 450,
    "k": 5
   },
   {
    "id": "basurero",
    "x": 902,
    "y": 456,
    "k": 3
   }
  ],
  "franja_seguridad": "#e0b000"
 },
 "feria": {
  "nombre": "Feria libre",
  "cielo": [
   "#2a0a14",
   "#8a2230",
   "#ff8a3a"
  ],
  "sol": [
   "#ffcf3a",
   "#ff5a3a"
  ],
  "piso": "#6a3414",
  "piso_hi": "#ffa040",
  "horizonte": "#ff8a3d",
  "halo": "#ffd08a",
  "sombra_horizonte": "#2a0e10",
  "chispas": [
   "#ff5a4d",
   "#7cf06a",
   "#ffa040",
   "#ffe14d",
   "#ffffff"
  ],
  "rayos": "#ffd400",
  "objetos": [
   {
    "id": "toldo_feria_0",
    "x": -64,
    "y": 352,
    "k": 6
   },
   {
    "id": "toldo_feria_1",
    "x": 832,
    "y": 352,
    "k": 6
   },
   {
    "id": "cajones_feria_2",
    "x": 22,
    "y": 452,
    "k": 5
   },
   {
    "id": "cajones_feria_3",
    "x": 884,
    "y": 456,
    "k": 4
   }
  ]
 }
};

// Pixel art de los objetos de fondo y de los props (huesos, latas...), listo para crearTexturaPixel.
const SPRITES_CARTAS_V2 = {
 fondo: {
 "arbol": {
  "colores": {
   "A": 3042096,
   "B": 4886332,
   "C": 2051362,
   "D": 8016432,
   "E": 5913118
  },
  "cuadros": [
   [
    "..............................",
    ".............AAAAA............",
    "...........AAAAAAAAA..........",
    ".........AAAAAAAAAAAAA........",
    "........AAABBBAAAAAAAAA.......",
    ".......CABBBBBBBAAAAAAAC......",
    "......CAABBBBBBBAAAAAAAAC.....",
    ".....CCABBBBBBBBBAAAAAAACC....",
    ".....CAABBBBBBBBBAAAAAAAAC....",
    "....CCAABBBBBBBBBAAAAAAAACC...",
    "....CAAAABBBBBBBAAAAAAAAAAC...",
    "...AAAAAABBBBBBBAAABBBAAAAAA..",
    "..AAAAAAAAABBBAAAABBBBBAAAAAA.",
    ".AAAAAAAAAAAAAAAABBBBBBBAAAAAA",
    "AAAAAAAAAAAAAAAAABBBBBBBAAAAAA",
    "AAAAAAAAAAAAAAAAABBBBBBBAAAAAA",
    "AAAAAAAAAAAAAAAAAABBBBBAAAAAAA",
    "AAAAAAAAAAAAAAAAAAABBBAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAACAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAACAAAAAAAAAAAAAA",
    ".AAAAAAAAAAAAACCCAAAAAAAAAAAAA",
    "..AAAAAAAAAAACCCCCAAAAAAAAAAA.",
    "...AAAAAAAAACCCCCCCAAAAAAAAA..",
    ".....AAAAA..CCCCCCC..AAAAA....",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............DDEEE............",
    ".............................."
   ]
  ]
 },
 "pileta": {
  "colores": {
   "A": 12575999,
   "B": 7039076,
   "C": 9078398,
   "D": 6264278,
   "E": 4867908
  },
  "cuadros": [
   [
    "................................",
    "................................",
    "................................",
    "...............AA...............",
    "..............AAA...............",
    "..............AA................",
    ".............BBAABAA............",
    "...........BBBBAABAAB...........",
    "..........BBBBBBBBBBBB..........",
    "..........BBBBBBBBBBBB..........",
    "...........BBBBBBBBBB...........",
    ".............BBBBBB.............",
    "..............CCCC.....AA.......",
    "..............CCCC.....AA.......",
    "..........BBBBCCCCBBBB..........",
    "......BBBBBBBBCCCCBBBBBBBB......",
    "....BBBBBBDDDDCCCCDDDDBBBBBB....",
    "...BBBBDDDDDDDCCCCDDDDDDDBBBB...",
    "..BBBDDDDDDDDDCCCCDDDDDDDDDBBB..",
    ".BBBDDDDDDDDDDCCCCDDDDDDDDDDBBB.",
    ".BBBDDDDDDDDDDCCCCDDDDDDDDDDBBB.",
    "EEBBBDDDDDDDDDDDDDDDDDDDDDDBBBEE",
    "EEEBBBBDDDDDDDDDDDDDDDDDDBBBBEEE",
    "EEEEBBBBBBDDDDDDDDDDDDBBBBBBEEEE",
    ".EEEEEBBBBBBBBBBBBBBBBBBBBEEEEE.",
    "..EEEEEEEEBBBBBBBBBBBBEEEEEEEE..",
    "...EEEEEEEEEEEEEEEEEEEEEEEEEE...",
    "......EEEEEEEEEEEEEEEEEEEE......",
    "..........EEEEEEEEEEEE..........",
    "................................"
   ]
  ]
 },
 "banca": {
  "colores": {
   "A": 9263668,
   "B": 11696716,
   "C": 3811870
  },
  "cuadros": [
   [
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "........................",
    "BBBBBBBBBBBBBBBBBBBBBBBB",
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "........................",
    "BBBBBBBBBBBBBBBBBBBBBBBB",
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    ".CC..................CC.",
    ".CC..................CC.",
    ".CC..................CC.",
    ".CC..................CC.",
    ".CC..................CC.",
    ".CC..................CC."
   ]
  ]
 },
 "auto": {
  "colores": {
   "A": 8001555,
   "B": 10475775,
   "C": 11740702,
   "D": 16731469,
   "E": 16769357,
   "F": 525844,
   "G": 10132122
  },
  "cuadros": [
   [
    "................................",
    "................................",
    "..........AAAAAAAAAAAAA.........",
    ".........AABBBBBABBBBBAA........",
    ".........ABBBBBBABBBBBBA........",
    "........AABBBBBBABBBBBBAA.......",
    ".......AABBBBBBBABBBBBBBAA......",
    ".......AABBBBBBBABBBBBBBAA......",
    "CCCCCCAABBBBBBBBABBBBBBBBAACCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
    "DDCCCCCCCCCCCCCCCCCCCCCCCCCCCEEE",
    "DDCCCCCCCCCCCCCCCCCCCCCCCCCCCEEE",
    "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCFFFCCCCCCCCCCCCCCFFFCCCCCC",
    "CCCCCFFFFFCCCCCCCCCCCCFFFFFCCCCC",
    "CCCCFFFGFFFCCCCCCCCCCFFFGFFFCCCC",
    "....FFGGGFF..........FFGGGFF....",
    "....FFFGFFF..........FFFGFFF....",
    ".....FFFFF............FFFFF.....",
    "......FFF..............FFF......"
   ]
  ]
 },
 "bus": {
  "colores": {
   "A": 12434877,
   "B": 15263976,
   "C": 16771488,
   "D": 2767445,
   "E": 10475775,
   "F": 15690752,
   "G": 16769357,
   "H": 525844,
   "I": 10132122
  },
  "cuadros": [
   [
    "................................................",
    "................................................",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFGGG",
    "BBBBBBBBHHHBBBBBBBBBBBBBBBBBBBBBBBBHHHBBBBBBBGGG",
    "BBBBBBBHHHHHBBBBBBBBBBBBBBBBBBBBBBHHHHHBBBBBBBBB",
    "BBBBBBHHHIHHHBBBBBBBBBBBBBBBBBBBBHHHIHHHBBBBBBBB",
    "......HHIIIHH....................HHIIIHH........",
    "......HHHIHHH....................HHHIHHH........",
    ".......HHHHH......................HHHHH.........",
    "........HHH........................HHH.........."
   ]
  ]
 },
 "cartel": {
  "colores": {
   "A": 525844,
   "B": 2051740,
   "C": 16777215,
   "D": 16765952,
   "E": 3816006
  },
  "cuadros": [
   [
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "ABBCCCCCCCCCCCCCCCCCCBBA",
    "ABBCCCCCCCCCCCCCCCCCCBBA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "ABBDDDDDDDDDDDDBBBBBBBBA",
    "ABBDDDDDDDDDDDDBBBBBBBBA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "ABBBBBBBBBBBBBBBBBBBBBBA",
    "AAAAAAAAAAAAAAAAAAAAAAAA",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE...........",
    "...........EE..........."
   ]
  ]
 },
 "toldo": {
  "colores": {
   "A": 2057160,
   "B": 15658734,
   "C": 5913118,
   "D": 15022389,
   "E": 16750592,
   "F": 8172354,
   "G": 16635957,
   "H": 11039802,
   "I": 8016424
  },
  "cuadros": [
   [
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    "..CC........................CC..",
    "..CC........................CC..",
    "..CCDD.....EE.....FF.....GG.CC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "HHHHDDHHHHHEEHHHHHFFHHHHHGGHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII"
   ]
  ]
 },
 "cajones": {
  "colores": {
   "A": 15022389,
   "B": 13209685,
   "C": 11039802,
   "D": 8016424,
   "E": 8172354
  },
  "cuadros": [
   [
    ".......AAAAAAAAAA.......",
    ".......AAAAAAAAAA.......",
    "......BAAAAAAAAAAB......",
    "......BBBBBBBBBBBB......",
    "......CCCCCCCCCCCC......",
    "......CCCCCCCCCCCC......",
    "......DDDDDDDDDDDD......",
    "......CCCCCCCCCCCC......",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    "BAAAAACCCCCCCCCCCCEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBB",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "DDDDDDDDDDDDDDDDDDDDDDDD",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC"
   ]
  ]
 },
 "basurero": {
  "colores": {
   "A": 5929546,
   "B": 3824186,
   "C": 2769450
  },
  "cuadros": [
   [
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "........AAAAAA........",
    "........AAAAAA........",
    "AAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAA",
    "..AAAAAAAAAAAAAAAAAA..",
    "..BBBBBBBBBBBBBBBBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBCBBBBCBBBBCBBB..",
    "..BBBBBBBBBBBBBBBBBB..",
    "..BBBBBBBBBBBBBBBBBB..",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................",
    "......................"
   ]
  ]
 },
 "bus_terminal_1": {
  "colores": {
   "A": 1793568,
   "B": 3046706,
   "C": 16771488,
   "D": 2767445,
   "E": 10475775,
   "F": 15690752,
   "G": 16769357,
   "H": 525844,
   "I": 10132122
  },
  "cuadros": [
   [
    "................................................",
    "................................................",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBCCCCCCBBCCCCCCBBCCCCCCBBCCCCCCBBDDDDDDEEEEEEC",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBEEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF",
    "FFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFGGG",
    "BBBBBBBBHHHBBBBBBBBBBBBBBBBBBBBBBBBHHHBBBBBBBGGG",
    "BBBBBBBHHHHHBBBBBBBBBBBBBBBBBBBBBBHHHHHBBBBBBBBB",
    "BBBBBBHHHIHHHBBBBBBBBBBBBBBBBBBBBHHHIHHHBBBBBBBB",
    "......HHIIIHH....................HHIIIHH........",
    "......HHHIHHH....................HHHIHHH........",
    ".......HHHHH......................HHHHH.........",
    "........HHH........................HHH.........."
   ]
  ]
 },
 "toldo_feria_0": {
  "colores": {
   "A": 2057160,
   "B": 15658734,
   "C": 5913118,
   "D": 15022389,
   "E": 16750592,
   "F": 8172354,
   "G": 16635957,
   "H": 11039802,
   "I": 8016424
  },
  "cuadros": [
   [
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    "..CC........................CC..",
    "..CC........................CC..",
    "..CCDD.....EE.....FF.....GG.CC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "HHHHDDHHHHHEEHHHHHFFHHHHHGGHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII"
   ]
  ]
 },
 "toldo_feria_1": {
  "colores": {
   "A": 14040124,
   "B": 15658734,
   "C": 5913118,
   "D": 15022389,
   "E": 16750592,
   "F": 8172354,
   "G": 16635957,
   "H": 11039802,
   "I": 8016424
  },
  "cuadros": [
   [
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    "AAAABBBBAAAABBBBAAAABBBBAAAABBBB",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    ".AAC.BB..AA..BB..AA..BB..AA.CBB.",
    "..CC........................CC..",
    "..CC........................CC..",
    "..CCDD.....EE.....FF.....GG.CC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..DDDDDD.EEEEEE.FFFFFF.GGGGGGC..",
    "..CDDDD...EEEE...FFFF...GGGGCC..",
    "HHHHDDHHHHHEEHHHHHFFHHHHHGGHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "HHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHH",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII",
    "IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII"
   ]
  ]
 },
 "cajones_feria_2": {
  "colores": {
   "A": 16750592,
   "B": 13209685,
   "C": 11039802,
   "D": 8016424,
   "E": 16635957
  },
  "cuadros": [
   [
    ".......AAAAAAAAAA.......",
    ".......AAAAAAAAAA.......",
    "......BAAAAAAAAAAB......",
    "......BBBBBBBBBBBB......",
    "......CCCCCCCCCCCC......",
    "......CCCCCCCCCCCC......",
    "......DDDDDDDDDDDD......",
    "......CCCCCCCCCCCC......",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    "BAAAAACCCCCCCCCCCCEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBB",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "DDDDDDDDDDDDDDDDDDDDDDDD",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC"
   ]
  ]
 },
 "cajones_feria_3": {
  "colores": {
   "A": 15022389,
   "B": 13209685,
   "C": 11039802,
   "D": 8016424,
   "E": 8172354
  },
  "cuadros": [
   [
    ".......AAAAAAAAAA.......",
    ".......AAAAAAAAAA.......",
    "......BAAAAAAAAAAB......",
    "......BBBBBBBBBBBB......",
    "......CCCCCCCCCCCC......",
    "......CCCCCCCCCCCC......",
    "......DDDDDDDDDDDD......",
    "......CCCCCCCCCCCC......",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    ".AAAAACCCCCCCCCCCCEEEEE.",
    "BAAAAACCCCCCCCCCCCEEEEEB",
    "BBBBBBBBBBBBBBBBBBBBBBBB",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "DDDDDDDDDDDDDDDDDDDDDDDD",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC",
    "CCCCCCCCCCCCCCCCCCCCCCCC"
   ]
  ]
 }
},
 props: {
 "hueso": {
  "colores": {
   "A": 15985362,
   "B": 13220239
  },
  "cuadros": [
   [
    ".AA........AA.",
    "AAAA......AAAA",
    "AAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAA",
    "AAABBBBBBBBAAA",
    ".AA........AA."
   ]
  ]
 },
 "lata": {
  "colores": {
   "A": 13226716,
   "B": 14034984,
   "C": 16773328,
   "D": 7998476
  },
  "cuadros": [
   [
    "AAAAAAA",
    "AAAAAAA",
    "BBBBBBB",
    "BBBBBBB",
    "BCCCCCB",
    "BCCCCCB",
    "BCCCCCB",
    "BBBBBBD",
    "DBBBBBB",
    "BDDBBBB",
    "BBBBBBB"
   ]
  ]
 },
 "espina": {
  "colores": {
   "A": 14280434,
   "B": 525844
  },
  "cuadros": [
   [
    "....A.A.A.A.A.....A",
    "...AA.A.A.A.A....AA",
    ".ABAA.A.A.A.A...AAA",
    "AAAAAAAAAAAAAAAAAAA",
    ".AAAA.A.A.A.A...AAA",
    "...AA.A.A.A.A....AA",
    "....A.A.A.A.A.....A"
   ]
  ]
 },
 "bolsa": {
  "colores": {
   "A": 1776420,
   "B": 4868706
  },
  "cuadros": [
   [
    "........A........",
    "........A........",
    ".......AAA.......",
    ".......AAA.......",
    ".....AAAAAAA.....",
    "...AAAAAAAAAAA...",
    "..AAABAAAAAAAAA..",
    ".AAABAAAAAAAAAAA.",
    "AAABAAAAAAAAAAAAA",
    "AAAAAAAAAAABAAAAA",
    "AAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAA",
    "AAAAAAAAAAAAAAAAA",
    ".AAAAAAAAAAAAAAA.",
    "..AAAAAAAAAAAAA..",
    "...AAAAAAAAAAA...",
    ".....AAAAAAA....."
   ]
  ]
 },
 "gatoAturdido": {
  "colores": {
   "A": 10395294,
   "B": 525844,
   "C": 16027569
  },
  "cuadros": [
   [
    "...............",
    "...A......A....",
    "...AA....AA....",
    "..AAA....AAA...",
    "..AAAAAAAAAA...",
    "..AAAAAAAAAA...",
    "..ABBAAABBAA..A",
    "..ABBAAABBAA.A.",
    "..AAACCAAAAA.A.",
    "..AAACCAAAAAA..",
    "..AAAAAAAAAA...",
    "..............."
   ]
  ]
 }
}
};
