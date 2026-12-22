// v0.73: estilo compartido de los menús y del marcador: "Noche mojada".
//  - FUENTE: la letra normal de todo el juego. FUENTE_TITULO: la de títulos y botones.
//  - fondoNoche, tituloNoche, panelNoche, barraNoche, botonNoche, leyendaTeclas: las piezas de cada pantalla.
//  - perroGrande: el perro en grande, con el borde iluminado como en la partida.
//  - esperarFuentes: el juego empieza recién cuando las letras cargaron (src/main.js).
// Letras en assets/fuentes (licencia SIL OFL) e imágenes en assets/img. Si algo no carga, hay respaldo.

const FUENTE = '"Jersey 15", Arial, sans-serif';
const FUENTE_TITULO = 'Silkscreen, "Jersey 15", Arial, sans-serif';

const NOCHE_UI = {
  tinta: 0x0b0d20,        // fondo casi negro
  panel: 0x141935,        // cuadros y botones secundarios
  panelClaro: 0x2a3162,   // con el mouse encima
  borde: 0x4a568f,        // borde de lo que no está elegido
  ambar: 0xffb356,        // lo importante: borde elegido y botón principal
  ambarOscuro: 0xa8541c,
  xp: 0x25c6f5,
  verde: 0x3ddc84,
  rojo: 0xff5b4a,
  texto: '#f6ead2', titulo: '#ffc46e', suave: '#a9b2dc', oscuro: '#2a1208'
};

// La letra del juego es más angosta y baja que la de antes: se agranda para que se lea igual.
// Solo tiene un grosor, así que se quita la negrita (el navegador la inventaba borrosa).
(function letraDelJuego() {
  const fabrica = Phaser.GameObjects.GameObjectFactory.prototype;
  const original = fabrica.text;
  fabrica.text = function (x, y, texto, estilo) {
    if (estilo && estilo.fontFamily === FUENTE) {
      estilo = { ...estilo, fontStyle: 'normal' };
      if (estilo.fontSize) estilo.fontSize = Math.round(parseFloat(estilo.fontSize) * 1.2) + 'px';
    }
    return original.call(this, x, y, texto, estilo);
  };
})();

// Llama a listo() cuando cargaron las letras, o a los maxMs si alguna falla
function esperarFuentes(listo, maxMs) {
  let llamado = false;
  const una = () => { if (!llamado) { llamado = true; listo(); } };
  if (!document.fonts || !document.fonts.load) { una(); return; }
  setTimeout(una, maxMs);
  Promise.all(['16px "Jersey 15"', '16px Silkscreen'].map((f) => document.fonts.load(f, 'Aáñ¡9'))).then(una, una);
}

// Imágenes de los menús (las carga BienvenidaScene, la primera pantalla)
const IMAGENES_MENU = ['barrio', 'plaza', 'terminal', 'feria', 'feria_puestos'];
function cargarImagenesMenu(escena) {
  if (window.location.protocol === 'file:') return; // con doble clic el navegador bloquea las imágenes: fondo liso
  IMAGENES_MENU.forEach((n) => escena.load.image('menu_' + n, 'assets/img/' + n + '.jpg?v=' + VERSION_JUEGO));
}
function claveImagenMenu(escena, nombre) {
  return escena.textures.exists('menu_' + nombre) ? 'menu_' + nombre : null;
}

// Imagen de fondo a pantalla completa. brillo: 1 = como es, 0.4 = muy oscura (para leer lo de encima)
function fondoNoche(escena, nombre, brillo) {
  const w = escena.scale.width;
  const h = escena.scale.height;
  escena.cameras.main.setBackgroundColor(NOCHE_UI.tinta);
  const clave = claveImagenMenu(escena, nombre);
  if (!clave) return null;
  const v = Math.round(255 * (brillo === undefined ? 1 : brillo));
  return escena.add.image(w / 2, h / 2, clave).setDisplaySize(w, h).setDepth(-20).setTint((v << 16) | (v << 8) | v);
}

// Sombra que se desvanece hacia un lado, para leer textos sobre la imagen. lado: 'izq' o 'der'
function sombraLateral(escena, lado, ancho) {
  const h = escena.scale.height;
  const g = escena.add.graphics().setDepth(-15);
  const c = NOCHE_UI.tinta;
  const x = lado === 'izq' ? 0 : escena.scale.width - ancho;
  const a = lado === 'izq' ? [0.94, 0] : [0, 0.94];
  g.fillGradientStyle(c, c, c, c, a[0], a[1], a[0], a[1]);
  g.fillRect(x, 0, ancho, h);
  return g;
}

function tituloNoche(escena, x, y, texto, tam) {
  return escena.add.text(x, y, texto, {
    fontFamily: FUENTE_TITULO, fontSize: (tam || 28) + 'px', color: NOCHE_UI.titulo
  }).setShadow(0, 3, '#5a2a14', 0, false, true);
}

// Cuadro con borde. elegido = borde ámbar
function panelNoche(g, x, y, ancho, alto, elegido, alfa) {
  g.fillStyle(NOCHE_UI.tinta, 1);
  g.fillRect(x - 3, y - 3, ancho + 6, alto + 6);
  g.fillStyle(elegido ? NOCHE_UI.ambar : NOCHE_UI.borde, 1);
  g.fillRect(x, y, ancho, alto);
  g.fillStyle(NOCHE_UI.tinta, alfa === undefined ? 1 : alfa);
  g.fillRect(x + 2, y + 2, ancho - 4, alto - 4);
}

// Barra (vida, experiencia, poder, jefes): marco oscuro, relleno con brillo arriba y sombra abajo
function barraNoche(g, x, y, ancho, alto, parte, color, vacio) {
  const p = Math.max(0, Math.min(1, parte || 0));
  g.fillStyle(NOCHE_UI.tinta, 1);
  g.fillRect(x - 2, y - 2, ancho + 4, alto + 4);
  g.fillStyle(vacio === undefined ? 0x262c55 : vacio, 1);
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

// Botón. principal = ámbar (uno solo por pantalla). (x, y) es el centro.
// Devuelve { objetos, texto, activar(si), cambiar(texto) }
function botonNoche(escena, x, y, ancho, alto, texto, principal, alTocar, tam) {
  const g = escena.add.graphics();
  const t = escena.add.text(x, y - 1, texto, { fontFamily: FUENTE_TITULO, fontSize: (tam || 17) + 'px', color: NOCHE_UI.texto, align: 'center' }).setOrigin(0.5);
  const zona = escena.add.zone(x, y, ancho, alto).setInteractive({ useHandCursor: true });
  let activo = true;
  const ajustar = () => { t.setScale(1); if (t.width > ancho - 14) t.setScale((ancho - 14) / t.width); };
  const pintar = (encima, hundido) => {
    const bx = x - ancho / 2;
    const by = y - alto / 2 + (hundido ? 3 : 0);
    const p = principal && activo;
    g.clear();
    g.fillStyle(NOCHE_UI.tinta, 1);
    g.fillRect(bx - 3, by - 3, ancho + 6, alto + 6 + (hundido ? 1 : 4));
    if (!hundido) { g.fillStyle(p ? NOCHE_UI.ambarOscuro : 0x080a18, 1); g.fillRect(bx, by + alto, ancho, 4); }
    if (p) {
      g.fillStyle(encima ? 0xffd08a : NOCHE_UI.ambar, 1);
      g.fillRect(bx, by, ancho, alto);
      g.fillStyle(0xffffff, 0.28);
      g.fillRect(bx, by, ancho, 3);
    } else {
      g.fillStyle(encima && activo ? NOCHE_UI.ambar : NOCHE_UI.borde, 1);
      g.fillRect(bx, by, ancho, alto);
      g.fillStyle(encima && activo ? NOCHE_UI.panelClaro : 0x1b2148, 1);
      g.fillRect(bx + 2, by + 2, ancho - 4, alto - 4);
    }
    t.setColor(!activo ? '#7f88b8' : p ? NOCHE_UI.oscuro : NOCHE_UI.texto).setY(y - 1 + (hundido ? 3 : 0));
  };
  ajustar();
  pintar(false);
  zona.on('pointerover', () => pintar(true));
  zona.on('pointerout', () => pintar(false));
  zona.on('pointerdown', (p, lx, ly, ev) => {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    if (!activo) return;
    pintar(true, true);
    sonidoCartaV2(escena, 'hover');
    escena.time.delayedCall(70, () => { if (g.active) { pintar(false); alTocar(); } });
  });
  return {
    objetos: [g, t, zona], texto: t,
    activar(si) { activo = si; pintar(false); },
    cambiar(nuevo) { t.setText(nuevo); ajustar(); pintar(false); }
  };
}

// Pregunta antes de borrar algo. Agrega todo a "capa" (la escena la destruye al cerrar).
// d: { titulo, texto, si, no, alSi, alNo }. El botón ámbar es el que no borra nada
function dialogoNoche(escena, capa, d) {
  const w = escena.scale.width, h = escena.scale.height;
  const ancho = 580;
  capa.push(escena.add.rectangle(w / 2, h / 2, w, h, NOCHE_UI.tinta, 0.82).setInteractive()); // tapa los toques a lo de atrás
  const g = escena.add.graphics();
  const titulo = tituloNoche(escena, w / 2, 0, d.titulo, 21).setOrigin(0.5);
  if (titulo.width > ancho - 40) titulo.setScale((ancho - 40) / titulo.width);
  const texto = escena.add.text(w / 2, 0, d.texto, {
    fontFamily: FUENTE, fontSize: '15px', color: NOCHE_UI.texto, align: 'center', lineSpacing: 4, wordWrap: { width: ancho - 60 }
  }).setOrigin(0.5, 0);
  const alto = Math.round(texto.height) + 162;
  const y = Math.round(h / 2 - alto / 2);
  panelNoche(g, w / 2 - ancho / 2, y, ancho, alto, true, 1);
  g.fillStyle(NOCHE_UI.rojo, 1).fillRect(w / 2 - ancho / 2 + 2, y + 2, ancho - 4, 4); // franja roja: esto no se deshace
  titulo.y = y + 38;
  texto.y = y + 68;
  capa.push(g, titulo, texto);
  capa.push(...botonNoche(escena, w / 2 - 135, y + alto - 42, 246, 42, d.si, false, d.alSi, 14).objetos);
  capa.push(...botonNoche(escena, w / 2 + 135, y + alto - 42, 246, 42, d.no, true, d.alNo, 14).objetos);
}

// Teclas al pie: [['Enter', 'Jugar'], ['Esc', 'Volver']]. En celular no se muestran.
function leyendaTeclas(escena, lista) {
  if (modoTactil()) return [];
  let x = 24;
  const y = escena.scale.height - 24;
  const objetos = [];
  lista.forEach(([tecla, que]) => {
    const flechas = /[←→↑↓]/.test(tecla);
    const k = escena.add.text(x + 7, y, tecla, { fontFamily: flechas ? 'Arial' : FUENTE_TITULO, fontSize: '12px', color: '#1b1430' }).setOrigin(0, 0.5);
    const ancho = Math.max(24, k.width + 13);
    k.setX(x + (ancho - k.width) / 2);
    const g = escena.add.graphics();
    g.fillStyle(0x8d7f9e, 1).fillRect(x, y - 9, ancho, 21);
    g.fillStyle(0xf6ead2, 1).fillRect(x, y - 11, ancho, 20);
    escena.children.moveBelow(g, k);
    const t = escena.add.text(x + ancho + 7, y, que, { fontFamily: FUENTE, fontSize: '15px', color: '#d6d3ee', stroke: '#0b0d20', strokeThickness: 3 }).setOrigin(0, 0.5);
    x += ancho + t.width + 26;
    objetos.push(g, k, t);
  });
  return objetos;
}

// Perro en grande, con el lado del farol iluminado. (x, y) = los pies.
// El reposo se ve con el dibujo de 96x96 (src/personajes_grandes.js) si la raza lo tiene; las demás animaciones,
// y las razas sin versión grande, usan el de 48. El tamaño en pantalla y la línea del suelo son los mismos.
// Devuelve { cambiar(raza), fijar(prof), destruir(), sprite }
function perroGrande(escena, x, y, razaId, escala, conReflejo) {
  let sprite = null;
  let brillo = null;
  let reflejo = null;
  let chica = null;   // clave del dibujo de 48
  let grande = null;  // y del de 96, si la raza lo tiene
  let puesta = null;  // la que se está viendo
  const crear = (id) => {
    const lugar = sprite ? escena.children.getIndex(sprite) : -1;
    [sprite, brillo, reflejo].forEach((o) => { if (o) o.destroy(); });
    sprite = dibujarPerro(escena, x, y, id);
    chica = sprite.texture.key;
    grande = typeof crearPersonajeGrande === 'function' ? crearPersonajeGrande(escena, chica) : null;
    if (grande) sprite.play(grande + '_idle');
    sprite.setOrigin(0.5, 0.95);
    const clave = texturaBrillo(escena, sprite.texture.key, 'der');
    brillo = clave ? escena.add.image(x, y, clave, 0).setOrigin(0.5, 0.95).setBlendMode(Phaser.BlendModes.ADD).setTint(0xff9d45).setAlpha(0.75) : null;
    reflejo = conReflejo ? escena.add.image(x, y, sprite.texture.key, 0).setOrigin(0.5, 0.05).setFlipY(true).setAlpha(0.16) : null;
    // Al cambiar de raza ocupa el lugar del anterior: si no, el reflejo taparía las miniaturas
    if (lugar >= 0) [sprite, brillo, reflejo].filter(Boolean).forEach((o, i) => escena.children.moveTo(o, lugar + i));
    puesta = null;
    seguir();
  };
  const seguir = () => {
    if (!sprite || !sprite.active) return;
    const anim = sprite.anims.currentAnim;
    if (grande && anim && anim.key === chica + '_idle') sprite.play(grande + '_idle'); // volvió al reposo desde una pose de 48
    if (sprite.texture.key !== puesta) { // cambió de dibujo (96 o 48): mismo tamaño en pantalla, y brillo y reflejo a juego
      puesta = sprite.texture.key;
      const e = (escala * 48) / sprite.height;
      sprite.setScale(e);
      if (brillo) brillo.setTexture(texturaBrillo(escena, puesta, 'der'), sprite.frame.name).setScale(e);
      if (reflejo) reflejo.setTexture(puesta, sprite.frame.name).setScale(e, e * 0.5);
    }
    const n = sprite.frame.name;
    if (brillo) brillo.setFrame(n).setPosition(sprite.x, sprite.y).setFlipX(sprite.flipX).setVisible(sprite.visible);
    if (reflejo) reflejo.setFrame(n).setPosition(sprite.x, sprite.y).setFlipX(sprite.flipX);
  };
  crear(razaId);
  escena.events.on('postupdate', seguir);
  escena.events.once('shutdown', () => escena.events.off('postupdate', seguir));
  return {
    get sprite() { return sprite; },
    cambiar: crear,
    fijar(prof) { [reflejo, sprite, brillo].forEach((o) => { if (o) o.setScrollFactor(0).setDepth(prof); }); }, // pegado a la pantalla
    destruir() { escena.events.off('postupdate', seguir); [sprite, brillo, reflejo].forEach((o) => { if (o) o.destroy(); }); sprite = null; }
  };
}
