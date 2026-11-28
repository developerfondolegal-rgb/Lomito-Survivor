// ===============================================================
//  COLECCIONABLES ULTRA RAROS NUEVOS - pixel art mejorado (16x16)
//  Mismo formato que SPRITES_COLECCIONABLES (src/coleccionables.js): { colores, cuadros } y '.' = transparente.
//  Cada clave reemplaza al dibujo viejo con el MISMO id (la textura es 'col_' + id).
//  Los contornos usan una letra propia (o) en un tono oscuro del color de cada cosa;
//  K/W/R (COLORES_COMUNES) solo se usan si la letra no esta en 'colores'.
//  Generado por col.py: no editar a mano.
// ===============================================================
const COLECCIONABLES_NUEVOS = {
  // chaleco naranja reflectante: tirantes con franja plateada, dos bandas anchas y abertura central con velcro  (16x16, 1 cuadro)
  chalequito: {
    colores: { o: 0x6b2a06, l: 0xffa24a, b: 0xff7a1a, d: 0xd85a0e, g: 0xa03e08, s: 0xffffff, S: 0xd4e4e8, z: 0x9db4bc },
    cuadros: [
      [
        '...ooo....ooo...',
        '..olsbo..obSdo..',
        '..olsdo..obSgo..',
        '..olsbboobdSgo..',
        '.olbsbdoobdSddo.',
        '.olbsbbzgddSdgo.',
        '.olbsbbSgddSdgo.',
        'ollbsbbdgddSdddo',
        'ollbsbbdgddSddgo',
        'ossssssdgSSSSSSo',
        'oSSSSSSdgzzzzzzo',
        'olbbbbbdgdddddgo',
        'olbbbbbdgdddddgo',
        'ossssssdgSSSSSSo',
        'oSSSSSSdgzzzzzzo',
        '.oooooooooooooo.'
      ]
    ]
  },

  // sweater rojo tejido a mano: cuello, puños y pretina acanalados crema y franja de rombos nórdicos  (16x16, 1 cuadro)
  sweater: {
    colores: { o: 0x4a1010, l: 0xf26b5f, b: 0xd84343, d: 0xa52a2c, g: 0x781c20, y: 0xfff3d2, Y: 0xdcc690 },
    cuadros: [
      [
        '.....oooooo.....',
        '....oyYyYyYo....',
        '..oolyggggYboo..',
        '.ollbbdbbbddbdo.',
        'olbbbbdbbdbdbddo',
        'olbbYyYyYyYybdgo',
        'oldbdbbbbbbgbdgo',
        'olbbdydydYdgbdgo',
        'olbbybybYdYgbdgo',
        'oldbdydydYdgbdgo',
        'olbbddbbdbbgbdgo',
        'olbbYyYyYyYybdgo',
        'oyYydbbbbbbgYyYo',
        'oyYyYyYyYyYyYyYo',
        '.oooooooooooooo.',
        '................'
      ]
    ]
  },

  // osito verde zombie con ojo de X y ojo-botón, boca cosida en zigzag, relleno asomando y polera azul  (16x16, 1 cuadro)
  peluche: {
    colores: { o: 0x1f2a10, l: 0xb4e07a, b: 0x8cc24e, d: 0x5e8f34, g: 0x3d6522, p: 0xe8d49c, P: 0xb89a60, u: 0x7f93e0, v: 0x5a6bc4, w: 0x3b4795, k: 0x233012, f: 0xfffbe8, F: 0xd8d2b8, r: 0xd84343 },
    cuadros: [
      [
        '...oo......oo...',
        '..olbooooookbo..',
        '.olPPlllllkkPPo.',
        '.obPklkllbbbPgo.',
        '..ollkllbbFfbo..',
        '..olklkbbbfkbo..',
        '..obbbpkkpbbdo..',
        '..obbbpppPbddo..',
        '.ooobbkPkdkdooo.',
        'offbuuukdkvvbbdo',
        'ofFbduuuvvvbbddo',
        'obbbduwvvvvdddgo',
        'obbdvvvwvvrwdggo',
        '.ooobbbvvbbdooo.',
        '...obdgwwdddo...',
        '....oooooooo....'
      ]
    ]
  },

  // manta de picnic cuadrillé rojo/blanco/rosa con una esquina doblada y flecos  (16x16, 1 cuadro)
  mantita: {
    colores: { o: 0x6e1c1c, w: 0xfff6f0, W: 0xe8d8d0, p: 0xf4a3a0, P: 0xcc7c7a, r: 0xe04040, R: 0xa82a2a },
    cuadros: [
      [
        '................',
        '................',
        '.ooooooooo......',
        'opprrpprrPo.....',
        'opprrpprrwPo....',
        'owwppwwppPwPo...',
        'owwppwwppPWwPo..',
        'opprrpprrPpWpPo.',
        'opprrpprrPWwWwPo',
        'owwppwwppwwppwwo',
        'owwppwwppwwppwwo',
        'oPPRRPPRRPPRRPPo',
        'oPPRRPPRRPPRRPPo',
        '.oPoRoPoRoPoRoPo',
        'oPo.oPo.oPo.oPo.',
        '.o...o...o...o..'
      ]
    ]
  },

  // capa roja con cuello dorado, dos broches unidos por cadenita, pliegues y dobladillo en tres puntas  (16x16, 1 cuadro)
  capa: {
    colores: { o: 0x4a0c14, l: 0xff6a5a, b: 0xe53232, d: 0xb01e28, g: 0x7e1220, y: 0xfff08a, G: 0xffcc2e, q: 0xc98a0a, u: 0xffb52e },
    cuadros: [
      [
        '....oooooooo....',
        '...oGGGGGGGGo...',
        '...olgggggggo...',
        '..oyGGqGqGqqqo..',
        '..oGGbbdbddqqo..',
        '..olbdblbdgddo..',
        '.olbbdblbdgdddo.',
        '.olbbgblbdgddgo.',
        '.olbbdblbdgddgo.',
        'olbbbdblbdgddddo',
        'olbbbgblbdgdddgo',
        'olbbbdbbbdgdddgo',
        'olbbbdbbbdgddugo',
        'obbbdobbbgouuugo',
        '.obdo.obdo.ouqo.',
        '..oo...oo...oo..'
      ]
    ]
  },

  // antifaz azul noche brillante con ojos blancos asomando, hilo dorado y detalle dorado en la frente  (16x16, 1 cuadro)
  antifaz: {
    colores: { o: 0x0b1220, l: 0x6a8cb8, b: 0x35517a, d: 0x21344f, g: 0x162338, w: 0xfff8ea, k: 0x101820, G: 0xffcc2e, q: 0xc98a0a },
    cuadros: [
      [
        '................',
        '................',
        '................',
        '................',
        '..oooooooooooo..',
        '.olllllGGbbbbdo.',
        'olbGGbbGGddGGddo',
        'olGwwwGqqGwwwGgo',
        'olbGwkGddGkwGdgo',
        'obbbGGdoobGGddgo',
        '.obddddoodggggo.',
        '..ooooo..ooooo..',
        '................',
        '................',
        '................',
        '................'
      ]
    ]
  },

  // collar verde agua con rayas diagonales, hebilla plateada y chapita blanca con cruz roja  (16x16, 1 cuadro)
  antipulgas: {
    colores: { o: 0x08403a, l: 0x7ff0de, b: 0x2cc2b0, s: 0xf4fbfb, S: 0xbcd0d4, z: 0x8aa1a8, r: 0xe53935 },
    cuadros: [
      [
        '.....oooooo.....',
        '...oollsslboo...',
        '..ollblsSbllbo..',
        '.olbbbboolbbblo.',
        '.olbboo..ooblbo.',
        'olbbo......olbbo',
        'oblbo......olbbo',
        '.olbboo..oolbbo.',
        '.obbllboollblbo.',
        '..olbbblzbbbbo..',
        '...oobsszsboo...',
        '....osszrsso....',
        '....ossrrrSo....',
        '.....oSsrsSo....',
        '.....osSSSo.....',
        '......oooo......'
      ]
    ]
  },

  // lentes de marco grueso carey con cristales celestes con brillo y bisagras doradas  (16x16, 1 cuadro)
  lentes: {
    colores: { o: 0x2e1608, l: 0xd28a45, b: 0x9a5522, d: 0x6a3412, g: 0x4a220a, c: 0xd9f6ff, C: 0x8fd3ee, e: 0x4f9cc4, w: 0xffffff, G: 0xffcc2e },
    cuadros: [
      [
        '................',
        '................',
        '................',
        '................',
        '.ooooo....ooooo.',
        'oGlllboooobbbdGo',
        'odbcwCblbbcwCddo',
        'olcwCCbbbdwCCCgo',
        'olcCCCbdddCCCCgo',
        'obbeeedoodeeedgo',
        '.obdddo..odgggo.',
        '..oooo....oooo..',
        '................',
        '................',
        '................',
        '................'
      ]
    ]
  },

  // zapatilla azul de lona con cordones blancos, franja roja, puntera y suela blancas, cordón suelto y mugre  (16x16, 1 cuadro)
  zapatilla: {
    colores: { o: 0x0e2b52, l: 0x6fb8ff, b: 0x3d8ee8, d: 0x2465b8, w: 0xffffff, W: 0xd8dde6, z: 0x9aa2b4, r: 0xe53935, R: 0xa82424, m: 0x8a6a40 },
    cuadros: [
      [
        '..oo............',
        '.owwo...........',
        '.oWowoooo.......',
        '..owlolbbo......',
        '.olllolbbbo.....',
        'olbbllwwbbbo....',
        'olbbbbbwwbbboo..',
        'olbbbbbbwwbbbbo.',
        'olbrrrrbbbbbbbbo',
        'olbbRRRRbbbwwwmo',
        'obbdddddbbwwwmwo',
        'owwwwwwwwwwwwwwo',
        'oWzWzWzWzWzWzWzo',
        'ozzzzzzzzzzzzzzo',
        '.oooooooooooooo.',
        '................'
      ]
    ]
  },

  // bandana roja anudada (banda arriba con puntas y triángulo), borde punteado y gotitas de cachemira blancas  (16x16, 1 cuadro)
  panuelo: {
    colores: { o: 0x5a0f12, l: 0xff6a5e, b: 0xe03030, d: 0xb11e24, g: 0x7e1219, w: 0xfff6f0, W: 0xefc9c4 },
    cuadros: [
      [
        '..oooooooooooo..',
        '.olllllbbbbbbbo.',
        'oldgwbbwbdwdgdgo',
        'oldbWbbdbdWdddgo',
        '.oWbWbWdWdWdWdo.',
        '.obbbbbdbddddgo.',
        '..obbwbdbdwdgo..',
        '...olWwdbdWgo...',
        '...obbbwbddgo...',
        '....obbdbdgo....',
        '.....obdwgo.....',
        '......obdo......',
        '......obdo......',
        '.......oo.......',
        '................',
        '................'
      ]
    ]
  },

  // cascabel dorado esférico con brillo, ranura y agujero, y lazo rojo arriba  (16x16, 1 cuadro)
  cascabel: {
    colores: { o: 0x5a3300, h: 0xfffbc4, l: 0xffe45c, b: 0xffc01c, d: 0xd58d08, g: 0x9a5e06, r: 0xe53935, R: 0xa82424, p: 0xff7a70 },
    cuadros: [
      [
        '................',
        '....oo....oo....',
        '...oppooooppo...',
        '...oprrRRrrro...',
        '....orrRRrro....',
        '...ollllllbbo...',
        '...olhhllbbbo...',
        '..olhhllbbbbbo..',
        '..olhllbbbbbbo..',
        '..ollbbbbbbbdo..',
        '..obbbbbbbbddo..',
        '..odggggggggdo..',
        '...obbdggddgo...',
        '....oddggggo....',
        '.....ooggoo.....',
        '.......oo.......'
      ]
    ]
  },

  // gorro de lana verde con punto tejido, franja amarilla, doblez acanalado y pompón blanco esponjoso  (16x16, 1 cuadro)
  gorro: {
    colores: { o: 0x12381a, l: 0x8be07d, b: 0x4fb85a, d: 0x2f8a3c, g: 0x1d5e2a, y: 0xffe36a, Y: 0xe0b020, h: 0xfffdf4, w: 0xf2ead8, W: 0xcfc3a4 },
    cuadros: [
      [
        '......oooo......',
        '.....ohwhwoo....',
        '....owwhwwwwo...',
        '....owhwwwWo....',
        '...oolwWWWdWo...',
        '..olldwbbdWlbo..',
        '..oldblbdbbldo..',
        '.oyyyyyyyYYYYYo.',
        '.oYYYYYYYYYYYYo.',
        '.olbldbbbdbbbdo.',
        '.obdddddddddddo.',
        'olllllllbbbbbbgo',
        'olblblbldbdbdbgo',
        'olblblbldbdbdbgo',
        'olgdgdgdgdgdgdgo',
        '.oooooooooooooo.'
      ]
    ]
  },

  // boleto de micro de papel crema con franja azul y buscito, líneas de texto, perforación del talón y sello rojo  (16x16, 1 cuadro)
  boleto: {
    colores: { o: 0x4d3a14, w: 0xfff8dc, P: 0xf3e6b4, p: 0xd6c27e, B: 0x3f6fd0, b: 0x2a4a9a, r: 0xe04040, R: 0xa82a2a, t: 0x5a4a30, y: 0xffd54a },
    cuadros: [
      [
        '................',
        '................',
        '..ooooooo..ooo..',
        '.owwwwwwwoowwwo.',
        'owBwwwwBBPoPPPpo',
        'owbyBBybbPpPRrpo',
        'owPPPPPPPPPPrrpo',
        'owtttttttPpPPPpo',
        'owPPPPPPPPPtttpo',
        'owtttttPPPpPPPpo',
        'owPPPPPPPPPttPpo',
        'owRRRttttPoPPPpo',
        '.opppppppoopppo.',
        '..ooooooo..ooo..',
        '................',
        '................'
      ]
    ]
  },

  // gorra (jockey) azul con gajos, botoncito, insignia amarilla con punto rojo al frente y visera larga hacia la derecha  (16x16, 1 cuadro)
  jockey: {
    colores: { o: 0x0c1a3a, l: 0x6aa0f0, b: 0x2f65bd, d: 0x1d4285, g: 0x122a58, y: 0xffe05a, Y: 0xd9a010, r: 0xe04040, w: 0xf4f8ff, W: 0xc4d0e8, z: 0x8a9ac0 },
    cuadros: [
      [
        '................',
        '................',
        '.....ooo........',
        '....olbdo.......',
        '...olldlboo.....',
        '..olbbdbblbo....',
        '.oldbbdbbdyo....',
        'olbbdbdbdrYbo...',
        'olbbdbdbdyYdo...',
        'olbbdbdbdbbdoo..',
        'oddddddwwwwwwwo.',
        'oddddddWwwwwwwwo',
        '.ogggggozzzzzzo.',
        '..ooooo.oooooo..',
        '................',
        '................'
      ]
    ]
  },

  // bolsa de papel de feria con tomate, limón y ramita de culantro asomando, etiquetita con trazo rojo  (16x16, 1 cuadro)
  yapa: {
    colores: { o: 0x4a2c0c, l: 0xe8c88a, b: 0xc8a064, d: 0x9a7440, r: 0xee4a3c, R: 0xb92a26, h: 0xffa89a, y: 0xffe94a, Y: 0xd9b410, v: 0x4fb04a, V: 0x2c7a30, e: 0xfff8d0 },
    cuadros: [
      [
        '........oo......',
        '.......ovVo.....',
        '...oooovvvo.....',
        '..ohhvvVVoooo...',
        '.ohhvvrroeeeyo..',
        '.ohhrrrreeeyyyo.',
        '.orrrrrryyyyyYYo',
        '.orrrrrRoyyyYoo.',
        '.ollbllbllbllbo.',
        '.odbbdbbdbbdbdo.',
        '.olbbbbbdbbbddo.',
        '.olbeeebdbbbddo.',
        '.olbeRRbdbbbddo.',
        '.olbleebdbbbbdo.',
        '.obdddddddddddo.',
        '..oooooooooooo..'
      ]
    ]
  },

  // carro de feria: bolsa escocesa roja y azul con cierre, asa metálica y dos ruedas, con lechuga y zanahoria asomando  (16x16, 1 cuadro)
  carro: {
    colores: { o: 0x1c2440, T: 0xe04a3c, t: 0xb02a26, U: 0x3a5cc0, u: 0x223c8c, M: 0xd4dce4, m: 0x8a949e, k: 0x2a2a30, z: 0x606068, v: 0x58c04c, V: 0x2c8a30, n: 0xf08a2a },
    cuadros: [
      [
        '...oo..oo..oooo.',
        '..ovvooVvoomMmmo',
        '.oVvVvonno.oMmo.',
        '.ooVvvonnoooMmo.',
        'omMmMmMmMmMoMmo.',
        'oTUUTTUUTTumMmo.',
        'otuuttuuttuoMmo.',
        'otuuttuuttuoMmo.',
        'oTUUTTUUTTuoMmo.',
        'oTUUTTUUTTuoMmo.',
        'otuuttuuttumMmo.',
        'otukktutkkuoMmo.',
        '.okkkkookkkooo..',
        '.okkMkookMko....',
        '..okzo.okzko....',
        '...oo...ooo.....'
      ]
    ]
  }
};
