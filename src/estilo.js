// v0.70: estilo compartido de todo el juego (el mismo de las cartas de nivel: neón y pixel art).
//  - FUENTE: la letra normal. Cambiarla aquí la cambia en todas las pantallas.
//  - tituloNeon: título grande amarillo a naranja con sombra rosa.
//  - fondoNeon: el barrio neón animado detrás de los menús.
//  - panelNeon y barraNeon: cuadros y barras del marcador de la partida.
//  - esperarFuentes: el juego empieza recién cuando las letras cargaron (src/main.js).
// Los archivos de letra están en assets/fuentes. Si no cargan, se usa Arial.

const FUENTE = '"Pixelify Sans", Arial, sans-serif';
const FUENTE_TITULO = '"Press Start 2P", "Pixelify Sans", Arial, sans-serif';
const FUENTE_NUMEROS = 'VT323, "Pixelify Sans", Arial, sans-serif';

const NEON = {
  tinta: 0x08061a,       // borde casi negro
  panel: 0x120e36,       // fondo de cuadros y botones
  panelClaro: 0x2a2070,  // botón con el mouse encima
  borde: 0x5a50b8,       // borde de lo que no está elegido
  cian: 0x00e5ff,
  rosa: 0xff2e93,
  amarillo: 0xffd400,
  verde: 0x3ddc84,
  rojo: 0xff3b5c
};

// Llama a listo() cuando cargaron las letras, o a los maxMs si alguna falla
function esperarFuentes(listo, maxMs) {
  let llamado = false;
  const una = () => { if (!llamado) { llamado = true; listo(); } };
  if (!document.fonts || !document.fonts.load) { una(); return; }
  setTimeout(una, maxMs);
  Promise.all(['16px "Pixelify Sans"', 'bold 16px "Pixelify Sans"', '16px "Press Start 2P"', '16px VT323']
    .map((f) => document.fonts.load(f, 'Aáñ¡9'))).then(una, una);
}

function tituloNeon(escena, x, y, texto, tam, anchoMax) {
  const t = escena.add.text(x, y, texto, {
    fontFamily: FUENTE_TITULO, fontSize: (tam || 24) + 'px', color: '#ffe14d', stroke: '#08061a', strokeThickness: 6
  }).setOrigin(0.5);
  let n = tam || 24;
  while (anchoMax && t.width > anchoMax && n > 10) t.setFontSize(--n);
  const grad = t.context.createLinearGradient(0, 0, 0, t.height);
  grad.addColorStop(0.2, '#fff078');
  grad.addColorStop(0.9, '#ff6414');
  const s = Math.max(2, Math.round(n / 8));
  return t.setFill(grad).setShadow(s, s, '#c0107a', 0, true, true);
}

// Fondo de los menús: el mismo barrio de las cartas de nivel, con un velo para que se lea lo de encima.
// velo: 0 = se ve entero, 1 = negro
function fondoNeon(escena, velo) {
  escena.cameras.main.setBackgroundColor(NEON.tinta);
  try {
    crearTexturasCartasV2(escena);
    const antes = escena.capaCartasV2;
    const raiz = escena.add.container(0, 0).setDepth(-20);
    const capa = { raiz, limitado: true };
    escena.capaCartasV2 = capa; // crearFondoCartasV2 dibuja en la capa de cartas de la escena
    crearFondoCartasV2(escena, fondoCartasV2(mapaGuardado()));
    escena.capaCartasV2 = antes || null;
    capa.fondo.rayos.setVisible(false);
    let t = 0;
    const mover = (tiempo, delta) => { t += delta / 1000; animarFondoV2(capa, t); };
    escena.events.on('update', mover);
    escena.events.once('shutdown', () => escena.events.off('update', mover));
  } catch (e) {
    console.warn('Fondo neón apagado:', e); // queda el color liso
  }
  return escena.add.rectangle(escena.scale.width / 2, escena.scale.height / 2, escena.scale.width, escena.scale.height,
    NEON.tinta, velo === undefined ? 0.6 : velo).setDepth(-19);
}

// Cuadro del marcador: fondo oscuro casi sólido (se lee sobre pasto, agua o cemento) y borde de 2 px
function panelNeon(g, x, y, ancho, alto, borde, alfa) {
  g.fillStyle(NEON.tinta, alfa === undefined ? 0.8 : alfa);
  g.fillRect(x + 2, y, ancho - 4, alto);
  g.fillRect(x, y + 2, ancho, alto - 4);
  g.fillStyle(borde, 0.9);
  g.fillRect(x + 4, y + 2, ancho - 8, 2);
  g.fillRect(x + 4, y + alto - 4, ancho - 8, 2);
  g.fillRect(x + 2, y + 4, 2, alto - 8);
  g.fillRect(x + ancho - 4, y + 4, 2, alto - 8);
}

// Barra (vida, experiencia, poder, jefes): marco oscuro, relleno con brillo arriba y sombra abajo
function barraNeon(g, x, y, ancho, alto, parte, color, vacio) {
  const p = Math.max(0, Math.min(1, parte || 0));
  g.fillStyle(NEON.tinta, 1);
  g.fillRect(x - 2, y - 2, ancho + 4, alto + 4);
  g.fillStyle(vacio === undefined ? 0x2b2560 : vacio, 1);
  g.fillRect(x, y, ancho, alto);
  if (p <= 0) return;
  const lleno = Math.max(1, Math.round(ancho * p));
  const banda = Math.max(2, Math.floor(alto / 5));
  g.fillStyle(color, 1);
  g.fillRect(x, y, lleno, alto);
  g.fillStyle(0xffffff, 0.4);
  g.fillRect(x, y, lleno, banda);
  g.fillStyle(0x000000, 0.22);
  g.fillRect(x, y + alto - banda, lleno, banda);
}
