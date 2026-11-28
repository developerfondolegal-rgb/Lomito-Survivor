// ===============================================================
//  ITEMS NUEVOS (pickups, comida, objetos y auto del curao) - pixel art mejorado
//  Mismo formato que SPRITES (src/sprites.js): { colores, cuadros } y '.' = transparente.
//  Cada clave reemplaza al dibujo viejo con el MISMO nombre de textura.
//  Los contornos usan una letra propia (o) en un tono oscuro del color de cada cosa;
//  K/W/R (COLORES_COMUNES) solo se usan si la letra no esta en 'colores' (la chispa usa W).
//  Generado por items.py: no editar a mano.
// ===============================================================
const ITEMS_NUEVOS = {
  // restos de sopaipilla (con mordida)  (10x10, 1 cuadro)
  sopaipilla: {
    colores: { o: 0x5a2e0e, d: 0xb96a1c, b: 0xe2a038, l: 0xf4c862, h: 0xfff3b0, c: 0xf8e8b4, C: 0xd9b878, q: 0x9a5014 },
    cuadros: [
      [
        '...oooo...',
        '..olllbo..',
        '.ollqbbbo.',
        'ollhbbbbbo',
        'ollbqbhbbo',
        'obbbbbbqdo',
        'obhbbhbCCo',
        '.obqbbCoo.',
        '..odddCo..',
        '...oooo...'
      ]
    ]
  },

  // marraqueta  (13x9, 1 cuadro)
  pan: {
    colores: { o: 0x5a3010, g: 0x8a4a1c, d: 0xbf7a34, b: 0xe0a352, l: 0xf3c780, h: 0xfdebb8, f: 0xfff6dc },
    cuadros: [
      [
        '....ooooo....',
        '..oobbdlloo..',
        '.olfhdglfhdo.',
        'obhdddghbddgo',
        'odgggggggggdo',
        'ollfhbglfhbdo',
        '.obbddgbbddo.',
        '..oodgdddoo..',
        '....ooooo....'
      ]
    ]
  },

  // hueso (moneda/XP), hueso blanco  (11x7, 1 cuadro)
  hueso: {
    colores: { o: 0x4a4036, d: 0xa89a86, b: 0xd8d0c0, l: 0xefeae0, h: 0xfffdf8 },
    cuadros: [
      [
        '.oo.....oo.',
        'ohlo...obdo',
        'olbbooobddo',
        '.ollllbbdo.',
        'obbdooodddo',
        'obdo...oddo',
        '.oo.....oo.'
      ]
    ]
  },

  // paloma, 2 cuadros (alas arriba / alas abajo), mira a la DERECHA  (16x16, 2 cuadros)
  paloma: {
    colores: { o: 0x1f2633, e: 0x3b4659, g: 0x5b6980, B: 0x8b99b0, L: 0xb6c3d6, H: 0x6d7b92, W: 0xeef1f6, N: 0x3fae86, V: 0xa85ab8, O: 0xff9a1a, k: 0x35383f, c: 0xd9d2c0, P: 0xe57373 },
    animacion: 9,
    cuadros: [
      [
        '....oooo........',
        '...oggggo.......',
        '..ogegego.......',
        '..oBgegegoooo...',
        '..oBBeeeBoLLeo..',
        '...oBLeeLLLBOco.',
        '...oBBLeeBBHgkko',
        '..oLLBBLNNVggoo.',
        '.ooLLLBBBNVVo...',
        'ogBWBBBHHHggo...',
        'oegWWHHHHggo....',
        'oeeooggggoo.....',
        '.oo..ooPoPo.....',
        '......oPoPo.....',
        '.......o.o......',
        '................'
      ],
      [
        '................',
        '................',
        '................',
        '..........ooo...',
        '.........oLLeo..',
        '.....ooooLLBOco.',
        '...ooLLLNNBHgkko',
        '..oLLLLLNNVggoo.',
        '.ooLLLBBBNVVo...',
        'ogBWBBLLLBggo...',
        'oegWgBLBBggo....',
        'oeeoggBBBoo.....',
        '.oooggegeo......',
        '...oegegeo......',
        '....ooegeo......',
        '......ooo.......'
      ]
    ]
  },

  // collar viejo  (16x16, 1 cuadro)
  collar: {
    colores: { o: 0x26140a, d: 0x4e2c14, b: 0x7a4622, l: 0xa0612e, h: 0xc98a4c, s: 0xd8b27a, m: 0x6f7b8a, M: 0xbcc7d3, n: 0xf4f8fb, g: 0xd9a326, G: 0xffe27a, k: 0x8c610c },
    cuadros: [
      [
        '.....oooooo.....',
        '...oohhlhhsoo...',
        '..olhsllllbhlo..',
        '.olhlldoohbbbho.',
        '.ohldoo..oohMbo.',
        'ohhMo......olbho',
        'ohldo......ohmdo',
        'olmdo......ohddo',
        '.ohbdoooooohldo.',
        '..ohblMnMMhldo..',
        '...olbMkkmddo...',
        '....ooggGgoo....',
        '.....ogGkgo.....',
        '.....ogGgko.....',
        '......ookko.....',
        '........oo......'
      ]
    ]
  },

  // pelota de tenis  (16x16, 1 cuadro)
  pelota: {
    colores: { o: 0x2c3a0c, d: 0x6a7d1c, a: 0x90a826, b: 0xc4de3a, l: 0xe2f468, h: 0xf8ffb4, w: 0xf6f5e6, v: 0xc3c5ae, q: 0x3f4d10 },
    cuadros: [
      [
        '......oooo......',
        '....oolllloo....',
        '...olllllwwbo...',
        '..ollllllwbbao..',
        '.ollhhllbwbbaao.',
        '.owwwllbbwbbaao.',
        'olllwwbbbwbaabdo',
        'olllbwbbawwaaado',
        'obbbbwwbaawbaddo',
        'obbbbbwaaawwdddo',
        '.obbbawaaaavwwo.',
        '.oaaaawaadddddo.',
        '..obaawadddddo..',
        '...odwwdddddo...',
        '....ooddddoo....',
        '......oooo......'
      ]
    ]
  },

  // hueso de caracu  (16x16, 1 cuadro)
  caracu: {
    colores: { o: 0x3a2a14, n: 0xfff6dc, h: 0xf5e8c4, l: 0xe3d0a0, b: 0xc6af7c, d: 0x9a8458, e: 0x6f5c38, M: 0xb4552c, m: 0xe58a58, q: 0x7c3216, w: 0xffd0a8 },
    cuadros: [
      [
        '................',
        '....oooooooo....',
        '..oonnnnnnnnoo..',
        '.onnddmmmMdhhho.',
        'onnndmmMMMMdhllo',
        'onndmmwwMqqqbllo',
        'onnndMMMqqqblleo',
        'ohhhdbbqqbblleeo',
        'ohnbllllllbddeeo',
        'ohnbllbbbbbdbeeo',
        'ohhhllbbebbddeeo',
        '.ohhldlbbdbddeo.',
        '..ohlllbbbbddo..',
        '...oooooooooo...',
        '................',
        '................'
      ]
    ]
  },

  // placa de identificacion  (16x16, 1 cuadro)
  placa: {
    colores: { o: 0x222a33, n: 0xffffff, h: 0xe8eef4, l: 0xc6d1dc, b: 0x9aa8b8, d: 0x667585, e: 0x47556a },
    cuadros: [
      [
        '......oooo......',
        '.....ohhddo.....',
        '.....ohoodo.....',
        '.....obhldo.....',
        '....ohhbdllo....',
        '...ohhnllllbo...',
        '..ohlnlllllbbo..',
        '.olhneeeeeelbdo.',
        '.ollllllllllddo.',
        '.ollleeeeeebddo.',
        '.oblllllllbbddo.',
        '..oblleeeehddo..',
        '..obblllbbbddo..',
        '...oddddddddo...',
        '....ooddddoo....',
        '......oooo......'
      ]
    ]
  },

  // frazada doblada  (16x16, 1 cuadro)
  frazada: {
    colores: { o: 0x2a0e0c, k: 0x5e1612, d: 0x8a2620, r: 0xb9362c, R: 0xd9533f, h: 0xf08a68, y: 0xf3e6c0, Y: 0xc9b98c },
    cuadros: [
      [
        '................',
        '................',
        '..oooooooooooo..',
        '.ohhhhhhhhhhhho.',
        '.oRykyrrrrykyrYo',
        '.oRykydRrrykyRo.',
        '.oRykyrdRRykyrYo',
        '.oRykyrdRrykyro.',
        '.oRykyrrdRykyrYo',
        '.oRYkYrrrrYkYro.',
        '.oRdddddddddddo.',
        '.oddkddkddkddko.',
        '..odrdrdrdrdro..',
        '..okkkkkkkkkko..',
        '...oooooooooo...',
        '................'
      ]
    ]
  },

  // huella de pata (sin contorno, se pinta sobre el suelo y se desvanece)  (9x8, 1 cuadro)
  huella: {
    colores: { p: 0xffd699, P: 0xffb74d, d: 0xe28a1e },
    cuadros: [
      [
        '..pP.pP..',
        '..PP.PP..',
        'pP.....Pd',
        'PP.....Pd',
        '...pPPP..',
        '..pPPPPd.',
        '.pPPPPPPd',
        '..PPPPdd.'
      ]
    ]
  },

  // chispa blanca de 4 puntas (el juego la tine con setTint)  (7x7, 1 cuadro)
  chispa: {
    colores: { g: 0xcfd8dc },
    cuadros: [
      [
        '...g...',
        '...W...',
        '..gWg..',
        'gWWWWWg',
        '..gWg..',
        '...W...',
        '...g...'
      ]
    ]
  },

  // auto del curao 14x22 (frente arriba)  (14x22, 1 cuadro)
  auto_curao: {
    colores: { o: 0x14210c, D: 0x86b85a, C: 0x5f8f3a, c: 0x3f6726, r: 0x4d7a2e, k: 0x2e4c1a, u: 0xa35a26, U: 0x74401a, B: 0x4f84c4, b: 0x2f5a92, V: 0x5a98c8, v: 0xb9e2ff, x: 0xf2fbff, L: 0xffffff, y: 0xfff2a0, R: 0xff3030, q: 0x7a1818, M: 0xc2c8ce, m: 0x767d84, T: 0x262626, P: 0xd9c898, p: 0xa8946a, e: 0x54381c, a: 0x9aa0a6, g: 0x6f7a82 },
    cuadros: [
      [
        '...oooooooo...',
        '..omMMMMmMmo..',
        '.oCLyCCCCyLCo.',
        '.oDCCCCCCuuco.',
        'ToDCCDkCCUucoT',
        'ToDCCCDkkCCcoT',
        'ToDuuCCCkCCcoT',
        'ToDcccccccccoT',
        '.oCVvvVxxVVBo.',
        '.oCVvVvVxxVBo.',
        '.oDccccccccco.',
        '.oDaaaaaaaabo.',
        '.oDCPeWWePrbo.',
        '.oDCpeppeprBo.',
        '.oDCrrrrrrrBo.',
        'ToDggggggggboT',
        'ToDcccccccccoT',
        'ToCVaavaaVVBoT',
        'TouuCCckCCUcoT',
        '.ouRRCCCCqRco.',
        '..oMgMmmmmmo..',
        '...oooogooo...'
      ]
    ]
  }
};
