// Datos de las cartas de nivel (src/cartas_v2.js). v0.74: estilo Noche mojada.
// Los dibujos de los instintos están en src/iconos_cartas.js y los de los objetos en src/objetos.js.

// Color de cada tipo de carta: c = etiqueta, luz y niveles · c2 = segundo color de los pedazos · osc = sombra
const CARTAS_V2_TIPOS = {
  ataque: { c: '#ff7a5c', c2: '#ffb356', osc: '#5a1a22', etiqueta: 'Ataque' },
  mejora: { c: '#6fbcff', c2: '#a9e0ff', osc: '#16365e', etiqueta: 'Mejora' },
  fusion: { c: '#ffd25e', c2: '#ff9a3c', osc: '#5e3a10', etiqueta: 'Fusión' },
  evolucion: { c: '#d59bff', c2: '#ff9ae8', osc: '#3f1f66', etiqueta: 'Evolución' }
};

// Lo que grita cada carta al apuntarla y al elegirla (adorno, no es un número del juego)
const CARTAS_V2_DEF = {
  ladrido: { onom: '¡GUAU!' },
  rasguno: { onom: '¡RAAAS!' },
  escarbar: { onom: '¡PLOF!' },
  patada: { onom: '¡PAFF!' },
  caca: { onom: '¡SPLAT!' },
  meada: { onom: '¡PSSSS!' },
  ladridoFuerte: { onom: '¡GUAUUU!' },
  hedor: { onom: '¡PUAJ!' },
  mordidaRapida: { onom: '¡ÑAM ÑAM!' },
  colmillos: { onom: '¡CRUNCH!' },
  patasLigeras: { onom: '¡ZUUM!' },
  pellejoDuro: { onom: '¡DURÍSIMO!' },
  olfato: { onom: '¡SNIF SNIF!' },
  enfriamiento: { onom: '¡FIU!' },
  regeneracion: { onom: '¡SLURP!' },
  armadura: { onom: '¡TOING!' },
  suerte: { onom: '¡YUPI!' },
  frenesi: { onom: '¡ÑAM x2!' },
  aullido: { onom: '¡AUUUU!' },
  estampida: { onom: '¡TRUM TRUM!' },
  cuero: { onom: '¡NI COSQUILLAS!' },
  rebote: { onom: '¡BOING!' },
  sacudida: { onom: '¡SAC SAC!' },
  embestida: { onom: '¡ZAS!' },
  marca: { onom: '¡TE VI!' },
  perroMojado: { onom: '¡BRRRRR!' }
};

// Si una carta nueva no tiene grito propio, usa el de su tipo
const CARTAS_V2_DEFECTO = {
  ataque: { onom: '¡PAM!' },
  mejora: { onom: '¡TOING!' },
  fusion: { onom: '¡FUSIÓN!' },
  evolucion: { onom: '¡EVOLUCIONÓ!' }
};

// Signo de pregunta: para un instinto u objeto sin dibujo
const CARTAS_V2_ICONO_GENERICO = {
  colores: { Y: 0xf2d64b },
  cuadros: [[
    '............',
    '...KKKKKK...',
    '..KYYYYYYK..',
    '..KYKKKKYYK.',
    '..KYK..KYYK.',
    '......KYYK..',
    '.....KYYK...',
    '....KYYK....',
    '....KYYK....',
    '............',
    '....KYYK....',
    '............'
  ]]
};

// Huesito que salta al elegir una carta
const SPRITE_HUESO_CONFETI = {
  colores: { A: 0xf3ead2, B: 0xc9b98f },
  cuadros: [[
    '.AA........AA.',
    'AAAA......AAAA',
    'AAAAAAAAAAAAAA',
    'AAAAAAAAAAAAAA',
    'AAABBBBBBBBAAA',
    '.AA........AA.'
  ]]
};
