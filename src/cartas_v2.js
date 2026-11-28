// ===============================================================
//  CARTAS DE NIVEL v2 (v0.66): diseño "Arcade retro hilarante".
//
//  Reemplaza el ASPECTO de la pantalla de subir de nivel (GameScene.mostrarCartasPerro).
//  Las reglas no cambian: qué cartas salen, el orden, las teclas 1/2/3, el turno de J1/J2
//  y lo que hace cada carta al elegirla siguen en GameScene y src/coop.js.
//
//  Todo se arma por TIPO de carta (ataque, mejora, fusión, evolución): el marco, las luces,
//  la ventana y la animación son código compartido. Cada carta solo aporta su ícono pixel art
//  (SPRITES_INSTINTOS / SPRITES_OBJETOS), su onomatopeya, su cara de ojos saltones, un efecto
//  de la lista CARTAS_V2_EFECTOS y sus números (que salen de las funciones reales del juego).
//  Lo que una carta no defina lo pone CARTAS_V2_DEFECTO[tipo] (src/cartas_v2_datos.js), así una
//  carta nueva del juego se ve bien sin tocar este archivo.
//
//  PARTE A: funciones puras (sin Phaser al cargar; se prueban en Node).
//  PARTE B: dibujo con Phaser (texturas una vez por sesión, carta, franja, fondo, hover).
//
//  Números de diseño: CONFIG.CARTAS_V2 (src/config.js). Medidas: maqueta escena_v2.py
//  (coordenadas relativas al CENTRO del cuerpo de la carta, 220x290).
// ===============================================================

// Gags de cartas nuevas mientras no se regenere src/cartas_v2_datos.js (se mezclan encima de
// CARTAS_V2_DEF). Ejemplo: grunido: { onom: '¡GRRR!', cara: [6, 5, 3.4, 0.9, 'enojado'], efecto: 'ondas' }
const CARTAS_V2_EXTRA = {};

// ===============================================================
//  PARTE A — pura
// ===============================================================

// 'ataque' | 'mejora' | 'fusion' | 'evolucion' a partir de la opción de carta del juego
function tipoCartaV2(op) {
  if (op && op.evolucion) return 'evolucion';
  if (op && op.fusion) return 'fusion';
  return op && op.ataque ? 'ataque' : 'mejora';
}

function idCartaV2(op) {
  if (op.evolucion) return op.evolucion.id;
  if (op.fusion) return op.fusion.id;
  return op.id;
}

function nombreInstintoV2(id) {
  const i = INSTINTOS.find((x) => x.id === id);
  return i ? i.nombre : id;
}

function nombreObjetoV2(id) {
  const o = OBJETOS.find((x) => x.id === id);
  return o ? o.nombre : id;
}

// Lo que aporta la carta (onom, cara, efecto, íconos) mezclado con el defecto de su tipo
function defCartaV2(op) {
  const tipo = tipoCartaV2(op);
  const id = idCartaV2(op);
  const defecto = CARTAS_V2_DEFECTO[tipo] || CARTAS_V2_DEFECTO.mejora || {};
  const d = Object.assign({}, defecto, CARTAS_V2_DEF[id] || {}, CARTAS_V2_EXTRA[id] || {});
  if (CARTAS_V2_EFECTOS.indexOf(d.efecto) < 0) d.efecto = CARTAS_V2_EFECTOS.indexOf(defecto.efecto) >= 0 ? defecto.efecto : 'brillos';
  if (!d.onom) d.onom = defecto.onom || '¡PAM!';
  d.tipo = tipo;
  d.id = id;
  // Íconos: instinto (y objeto en fusiones y evoluciones). Sin sprite = ícono genérico "?"
  let instinto = id;
  let objeto = null;
  if (tipo === 'fusion') { instinto = op.fusion.instinto; objeto = op.fusion.objeto; }
  if (tipo === 'evolucion') {
    const c = (CONFIG.ATAQUES.EVOLUCIONES || {})[id] || {};
    instinto = c.INSTINTO || id;
    objeto = c.OBJETO || null;
    const raza = typeof RAZAS !== 'undefined' ? RAZAS.find((r) => r.id === c.RAZA) : null;
    d.raza = raza ? raza.nombre : (c.RAZA || '');
  }
  d.iconoInstinto = { id: instinto, sprite: (typeof SPRITES_INSTINTOS !== 'undefined' && SPRITES_INSTINTOS[instinto]) || CARTAS_V2_ICONO_GENERICO };
  d.iconoObjeto = objeto ? { id: objeto, sprite: (typeof SPRITES_OBJETOS !== 'undefined' && SPRITES_OBJETOS[objeto]) || CARTAS_V2_ICONO_GENERICO } : null;
  if (tipo === 'fusion' || tipo === 'evolucion') {
    // ojos del instinto: los de su propia carta (o el defecto de las mejoras)
    const di = Object.assign({}, CARTAS_V2_DEFECTO.mejora || {}, CARTAS_V2_DEF[instinto] || {}, CARTAS_V2_EXTRA[instinto] || {});
    d.caraInstinto = di.cara || null;
  }
  return d;
}

// Pone el nivel de un instinto un momento, llama a fn y lo deja como estaba (SIEMPRE)
function conNivelV2(escena, id, nivel, fn) {
  const tenia = Object.prototype.hasOwnProperty.call(escena.instintos, id);
  const antes = escena.instintos[id];
  escena.instintos[id] = nivel;
  try {
    return fn();
  } finally {
    if (tenia) escena.instintos[id] = antes;
    else delete escena.instintos[id];
  }
}

// Filas "antes → después" con los números REALES del perro que elige.
// nv = nivel actual del instinto; se muestra nv → nv+1. Si nv es 0, solo el valor de Nv 1.
function filasCartaV2(escena, op) {
  const n = (v, dec) => numeroPausa(v, dec === undefined ? 1 : dec);
  const s = (ms) => numeroPausa(ms / 1000, 2) + ' s';
  const px = (v) => Math.round(v) + ' px';
  const pct = (v) => Math.round(v * 100) + '%';
  const uno = (etiqueta, valor) => ({ etiqueta, antes: null, despues: valor });
  const tipo = tipoCartaV2(op);
  let filas = [];

  if (tipo === 'fusion') {
    const F = CONFIG.FUSIONES[op.fusion.id];
    switch (op.fusion.id) {
      case 'frenesi': filas = [uno('Espera mordida', pct(F.MORDIDA_MULTIPLICADOR)), uno('Muerde a', F.OBJETIVOS + ' enemigos')]; break;
      case 'aullido': filas = [uno('Radio ladrido', '+' + F.RADIO_EXTRA + ' px'), uno('Enemigos huyen', s(F.HUIR_MS))]; break;
      case 'estampida': filas = [uno('Huella cada', F.HUELLA_CADA_MS + ' ms'), uno('Dura', s(F.HUELLA_DURA_MS)), uno('Daño', n(F.DANO) + ' cada ' + s(F.GOLPE_CADA_MS))]; break;
      case 'cuero': filas = [{ etiqueta: 'Daño recibido', antes: '100%', despues: pct(F.MULTIPLICADOR) }, uno('Dura', s(F.DURACION_MS))]; break;
      default: filas = [];
    }
    return filas.slice(0, 4);
  }
  if (tipo === 'evolucion') {
    const E = CONFIG.ATAQUES.EVOLUCIONES[op.evolucion.id];
    switch (op.evolucion.id) {
      case 'rebote': filas = [uno('Rebota a', E.REBOTES + ' enemigos'), uno('Salta hasta', E.DISTANCIA + ' px'), uno('Cada salto', pct(E.DANO) + ' daño')]; break;
      case 'sacudida': filas = [uno('Sujeta', s(E.AGARRE_MS)), uno('Sacude cada', s(E.SACUDIDA_CADA_MS)), uno('Daño sacudida', n(E.SACUDIDA_DANO) + ' x mord.'), uno('Área al soltar', E.EXPLOSION_RADIO + ' px')]; break;
      case 'embestida': filas = [uno('Daño', n(E.DANO) + ' x mordida'), uno('Ancho', '+' + E.ANCHO + ' px'), uno('Sprint', '+' + s(E.DURACION_EXTRA_MS))]; break;
      case 'marca': filas = [uno('Marca dura', s(E.MARCA_MS)), uno('Marcados', '+' + pct(E.DANO_EXTRA) + ' daño'), uno('Ladrido', '+' + E.RADIO_EXTRA + ' px')]; break;
      default: filas = [];
    }
    return filas.slice(0, 4);
  }

  // Instintos: cada valor se calcula con la función del juego y el nivel puesto un momento
  const id = op.id;
  const nv = escena.instintos[id] || 0;
  const sig = nv + 1;
  const MAX = CONFIG.INSTINTO_NIVEL_MAX;
  const A = CONFIG.ATAQUES;
  const en = (nivel, fn) => conNivelV2(escena, id, nivel, fn);
  // fila con antes → después (o solo Nv 1 si la carta es nueva); f(nivel) da el texto
  const fila = (etiqueta, f) => (nv === 0 ? uno(etiqueta, f(1)) : { etiqueta, antes: f(nv), despues: f(sig) });
  const fijo = (etiqueta, f) => uno(etiqueta, f(Math.max(1, nv)));
  const fe = () => factorEnfriamiento(escena);

  switch (id) {
    case 'mordidaRapida': filas = [fila('Mordida', (v) => s(en(v, () => escena.intervaloMordida())))]; break;
    case 'colmillos': filas = [fila('Daño mordida', (v) => n(en(v, () => escena.danoMordida())))]; break;
    case 'patasLigeras': filas = [fila('Velocidad', (v) => String(Math.round(en(v, () => escena.velocidadPerro()))))]; break;
    case 'pellejoDuro':
      // aplicarInstinto suma PELLEJO_VIDA a la vida máxima real del perro
      filas = [nv === 0 ? uno('Vida máxima', String(Math.round(escena.vidaMax + CONFIG.PELLEJO_VIDA)))
        : { etiqueta: 'Vida máxima', antes: String(Math.round(escena.vidaMax)), despues: String(Math.round(escena.vidaMax + CONFIG.PELLEJO_VIDA)) },
      uno('Te curas', String(CONFIG.PELLEJO_CURA))];
      break;
    case 'olfato': filas = [fila('Imán', (v) => px(en(v, () => escena.radioIman())))]; break;
    case 'ladrido':
      filas = [fila('Daño', (v) => n(en(v, () => escena.danoLadrido()))), fila('Radio', (v) => px(en(v, () => escena.radioLadrido()))),
        fila('Cada', (v) => s(en(v, () => escena.intervaloLadrido()))), uno('Empuja', CONFIG.LADRIDO_EMPUJE_MS + ' ms')];
      break;
    case 'rasguno': {
      const d = (v) => en(v, () => datosRasguno(v));
      filas = [fila('Daño', (v) => n(d(v).dano)), fila('Abanico', (v) => d(v).angulo + '°'), fila('Alcance', (v) => px(d(v).alcance)),
        fila('Cada', (v) => s(en(v, () => d(v).cadaMs * fe())))];
      break;
    }
    case 'escarbar': {
      const d = (v) => en(v, () => datosEscarbar(v));
      filas = [fila('Daño', (v) => n(d(v).dano)), fila('Terrones', (v) => String(d(v).terrones)), fila('Frena', (v) => s(d(v).frenoMs)),
        fila('Cada', (v) => s(en(v, () => d(v).cadaMs * fe())))];
      break;
    }
    case 'patada': {
      const d = (v) => en(v, () => datosPatada(v, escena));
      filas = [fila('Daño', (v) => n(d(v).dano)), fila('Empuje', (v) => String(d(v).empuje)), fijo('Abanico', (v) => d(v).angulo + '°'), fijo('Cada', (v) => s(d(v).cadaMs))];
      break;
    }
    case 'caca': {
      const d = (v) => en(v, () => datosCaca(v, escena));
      filas = [fila('Daño al caer', (v) => n(d(v).danoGolpe)), fila('Cacas', (v) => String(d(v).cacas)), fila('Mancha', (v) => s(d(v).manchaMs)), fijo('Cada', (v) => s(d(v).cadaMs))];
      break;
    }
    case 'meada': {
      const d = (v) => en(v, () => datosMeada(v));
      const ps = 1000 / A.MEADA.TICK_MS;
      filas = [fila('Daño/s', (v) => n(d(v).dano * ps)), fila('Charco', (v) => px(d(v).radio)), fila('Dura', (v) => s(d(v).duraMs))];
      break;
    }
    case 'ladridoFuerte': {
      const d = (v) => en(v, () => datosLadridoFuerte(v, escena));
      filas = [fila('Daño', (v) => n(d(v).dano)), fila('Radio', (v) => px(d(v).radio)), fila('Cada', (v) => s(d(v).cadaMs)), fijo('Aturde', (v) => s(d(v).aturdeMs))];
      break;
    }
    case 'hedor': {
      const d = (v) => en(v, () => datosHedor(v));
      const ps = 1000 / A.HEDOR.TICK_MS;
      filas = [fila('Radio', (v) => px(d(v).radio)), fila('Daño/s', (v) => n(d(v).dano * ps)), fila('Moscas', (v) => String(d(v).moscas))];
      break;
    }
    case 'enfriamiento':
      filas = [fila('Espera', (v) => '-' + pct(1 - en(v, () => factorEnfriamiento(escena)))), uno('No afecta', 'la mordida')];
      break;
    case 'regeneracion': filas = [fila('Vida por s', (v) => n(en(v, () => vidaPorSegundoLenguetazo(escena)), 2))]; break;
    case 'armadura':
      filas = [fila('Daño recibido', (v) => '-' + pct(en(v, () => reduccionArmadura(escena)))),
        uno('Al nivel ' + MAX, '-' + pct(en(MAX, () => reduccionArmadura(escena))))];
      break;
    case 'suerte':
      filas = [fila('Rarezas altas', (v) => '+' + pct(en(v, () => multiplicadorSuerte(escena)) - 1)),
        uno('Al nivel ' + MAX, '+' + pct(en(MAX, () => multiplicadorSuerte(escena)) - 1))];
      break;
    default: filas = []; // instinto nuevo sin filas: la carta muestra textoMejoraInstinto
  }
  return filas.slice(0, 4);
}

// Puntitos de nivel (instintos) y requisitos (fusiones y evoluciones).
// escena es opcional: si se da, el objeto de la evolución muestra el nivel que tiene el perro.
function nombresLedsV2(op, escena) {
  const MAX = CONFIG.INSTINTO_NIVEL_MAX;
  const OMAX = CONFIG.OBJETO_NIVEL_MAX;
  const nivelObj = (id, pide) => (escena && escena.nivelObjeto ? Math.min(OMAX, escena.nivelObjeto(id)) : pide);
  if (op.fusion) {
    return { actual: null, siguiente: null, max: MAX, requisitos: [
      { nombre: nombreInstintoV2(op.fusion.instinto), tiene: MAX, max: MAX },
      { nombre: nombreObjetoV2(op.fusion.objeto), tiene: nivelObj(op.fusion.objeto, OMAX), max: OMAX }] };
  }
  if (op.evolucion) {
    const c = CONFIG.ATAQUES.EVOLUCIONES[op.evolucion.id] || {};
    const req = [{ nombre: nombreInstintoV2(c.INSTINTO), tiene: MAX, max: MAX }];
    if (c.OBJETO) req.push({ nombre: nombreObjetoV2(c.OBJETO), tiene: nivelObj(c.OBJETO, c.OBJETO_NIVEL || 1), max: OMAX });
    return { actual: null, siguiente: null, max: MAX, requisitos: req };
  }
  const nv = escena ? (escena.instintos[op.id] || 0) : 0;
  return { actual: nv, siguiente: nv + 1, max: MAX, requisitos: null };
}

// Lo que ya tiene el perro (franja "Tu equipo"): ataques, mejoras, y fusiones/evoluciones activas.
// Los instintos van en el orden de INSTINTOS (el juego no guarda en qué orden se ganaron).
function equipoV2(escena) {
  const lista = [];
  const inst = (ataque) => INSTINTOS.filter((i) => !!i.ataque === ataque && (escena.instintos[i.id] || 0) > 0)
    .forEach((i) => lista.push({ id: i.id, tipo: ataque ? 'ataque' : 'mejora', nombre: i.nombre, nivel: escena.instintos[i.id] }));
  inst(true);
  inst(false);
  FUSIONES.filter((f) => escena.fusiones && escena.fusiones[f.id])
    .forEach((f) => lista.push({ id: f.id, tipo: 'fusion', nombre: f.nombre, nivel: null, instinto: f.instinto }));
  if (typeof EVOLUCIONES !== 'undefined') {
    EVOLUCIONES.filter((e) => escena.evoluciones && escena.evoluciones[e.id]).forEach((e) => {
      const c = CONFIG.ATAQUES.EVOLUCIONES[e.id] || {};
      lista.push({ id: e.id, tipo: 'evolucion', nombre: e.nombre, nivel: null, instinto: c.INSTINTO });
    });
  }
  const max = CONFIG.CARTAS_V2.EQUIPO_MAX;
  if (lista.length <= max) return lista;
  const quedan = lista.slice(0, max - 1);
  quedan.push({ id: null, tipo: 'mas', nombre: '+' + (lista.length - (max - 1)), nivel: null, cuantos: lista.length - (max - 1) });
  return quedan;
}

// Todo lo de una carta que depende del perro que elige (se calcula DENTRO de mostrarCartasPerro)
function datosCartaV2(escena, op) {
  const def = defCartaV2(op);
  const nombre = op.evolucion ? op.evolucion.nombre : op.fusion ? op.fusion.nombre : op.nombre;
  const frase = op.evolucion ? op.evolucion.frase : op.fusion ? op.fusion.frase : op.frase;
  const filas = filasCartaV2(escena, op);
  const leds = nombresLedsV2(op, escena);
  let textoJuego = '';
  if (filas.length === 0 && !op.fusion && !op.evolucion && typeof textoMejoraInstinto === 'function') textoJuego = textoMejoraInstinto(escena, op.id);
  return { tipo: def.tipo, id: def.id, def, nombre, frase, filas, leds, textoJuego, nuevo: !op.fusion && !op.evolucion && leds.actual === 0 };
}

// Posición y giro de cada carta en el abanico (1, 2 o 3 cartas)
function posicionesCartasV2(n, w) {
  const C = CONFIG.CARTAS_V2;
  if (n >= 3) return C.FILA_X.map((dx, i) => ({ x: w / 2 + dx, y: C.FILA_Y[i], giro: C.FILA_GIRO[i] }));
  if (n === 2) return [{ x: w / 2 - C.DOS_CARTAS_X, y: C.DOS_CARTAS_Y, giro: -C.DOS_CARTAS_GIRO }, { x: w / 2 + C.DOS_CARTAS_X, y: C.DOS_CARTAS_Y, giro: C.DOS_CARTAS_GIRO }];
  return [{ x: w / 2, y: C.UNA_CARTA_Y, giro: 0 }];
}

// Letras: se piden al cargar el script. Si no cargaron cuando se abren las cartas, se usa FUENTE.
const FUENTES_V2_LISTAS = {};
function precargarFuentesCartasV2() {
  if (typeof document === 'undefined' || !document.fonts || !document.fonts.load) return;
  const F = CONFIG.CARTAS_V2.FUENTES;
  const pedir = (clave, css) => {
    document.fonts.load(css).then((caras) => {
      if (caras && caras.length) FUENTES_V2_LISTAS[clave] = true;
    }).catch(() => {});
  };
  pedir('titulo', '16px "' + F.titulo + '"');
  pedir('numeros', '16px "' + F.numeros + '"');
  pedir('nombre', 'bold 22px "' + F.nombre + '"');
}
precargarFuentesCartasV2();

function fuenteV2(clave) {
  return FUENTES_V2_LISTAS[clave] ? '"' + CONFIG.CARTAS_V2.FUENTES[clave] + '"' : FUENTE;
}

// ===============================================================
//  PARTE B — Phaser
// ===============================================================

// Geometría de la carta (relativa al centro del cuerpo). Sale de escena_v2.py (restando M y TOP).
const CV2 = {
  HW: 110, HH: 145,              // medio cuerpo
  VX: -100, VY: -179, VW: 200,   // ventana: esquina superior izquierda y ancho (alto = VENTANA_ALTO)
  TINTA: '#08061a',
  TINTA_N: 0x08061a,
  PAD_X: 12, PAD_Y: 48,          // márgenes de la textura del cuerpo (sombra y ventana que sobresale)
  SIL_Y: -39                     // la silueta (cuerpo + marco de la ventana) empieza 39 px sobre el cuerpo
};

function colorV2(css) {
  return parseInt(String(css).replace('#', ''), 16);
}

function rgbaV2(css, a) {
  const c = colorV2(css);
  return 'rgba(' + ((c >> 16) & 255) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ',' + a + ')';
}

// Generador de números al azar con semilla (ruido del marco, estrellas de la ventana)
function azarV2(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Pinta un sprite {colores, cuadros} ampliado k veces (escala entera) en un canvas
function pintarSpriteV2(ctx, sprite, k, ox, oy) {
  const filas = sprite.cuadros[0];
  filas.forEach((fila, y) => {
    for (let x = 0; x < fila.length; x++) {
      const letra = fila[x];
      if (letra === '.' || letra === ' ') continue;
      let c = sprite.colores[letra];
      if (c === undefined && typeof COLORES_COMUNES !== 'undefined') c = COLORES_COMUNES[letra];
      if (c === undefined) continue;
      ctx.fillStyle = '#' + c.toString(16).padStart(6, '0');
      ctx.fillRect(ox + x * k, oy + y * k, k, k);
    }
  });
}

function tamanoSpriteV2(sprite) {
  return { w: sprite.cuadros[0][0].length, h: sprite.cuadros[0].length };
}

// Textura de canvas nueva (o null si ya existe) con filtro LINEAR (se gira sin dentarse)
function canvasV2(escena, clave, w, h, lineal) {
  if (escena.textures.exists(clave)) return null;
  const tex = escena.textures.createCanvas(clave, w, h);
  if (lineal !== false) tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  return { tex, ctx };
}

// Ícono pre-ampliado (escala entera): 'cv2_ic_<id>_<k>' (instintos) o 'cv2_ob_<id>_<k>' (objetos)
function texturaIconoV2(escena, icono, k, objeto) {
  const clave = (objeto ? 'cv2_ob_' : 'cv2_ic_') + icono.id + '_' + k;
  if (!escena.textures.exists(clave)) {
    const t = tamanoSpriteV2(icono.sprite);
    const c = canvasV2(escena, clave, t.w * k, t.h * k);
    pintarSpriteV2(c.ctx, icono.sprite, k, 0, 0);
    c.tex.refresh();
  }
  return clave;
}

// Silueta de la carta: cuerpo con esquinas cortadas + marco de la ventana (ox, oy = esquina del cuerpo)
function siluetaV2(ctx, ox, oy) {
  const W = 220, H = 290, e = 6;
  ctx.beginPath();
  ctx.moveTo(ox + e, oy); ctx.lineTo(ox + W - e, oy); ctx.lineTo(ox + W, oy + e); ctx.lineTo(ox + W, oy + H - e);
  ctx.lineTo(ox + W - e, oy + H); ctx.lineTo(ox + e, oy + H); ctx.lineTo(ox, oy + H - e); ctx.lineTo(ox, oy + e);
  ctx.closePath();
  ctx.rect(ox + 5, oy + CV2.SIL_Y, 210, 143);
}

function poligonoV2(ctx, pts, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
  ctx.fill();
}

// Cuerpo de la carta de un tipo (marco escalonado, sombra dura, interior con scanlines y ruido,
// luz de borde, marco de la ventana y tira oscura de abajo). referencia: escena_v2.py carta()
function texturaCuerpoV2(escena, tipo) {
  const c = canvasV2(escena, 'cv2_cuerpo_' + tipo, 220 + CV2.PAD_X * 2, 290 + CV2.PAD_Y + 16);
  if (!c) return;
  const ctx = c.ctx;
  const T = CARTAS_V2_TIPOS[tipo];
  const x0 = CV2.PAD_X, y0 = CV2.PAD_Y, x1 = x0 + 219, y1 = y0 + 289, e = 6;
  const marco = { fusion: '#ffb300', evolucion: '#d03df0' }[tipo] || T.c;
  ctx.fillStyle = 'rgba(0,0,0,0.59)';
  ctx.fillRect(x0 + 6, y0 + 8, 220, 290);
  const octo = [[x0 + e, y0], [x1 - e, y0], [x1, y0 + e], [x1, y1 - e], [x1 - e, y1], [x0 + e, y1], [x0, y1 - e], [x0, y0 + e]];
  poligonoV2(ctx, octo, marco);
  if (tipo === 'fusion' || tipo === 'evolucion') {
    // holográfico: franjas tornasol en el marco (quieto; la luz que recorre el borde llega en v0.67)
    const cols = tipo === 'fusion' ? ['rgba(255,154,213,0.6)', 'rgba(154,255,234,0.6)', 'rgba(255,245,154,0.7)']
      : ['rgba(255,154,213,0.6)', 'rgba(180,154,255,0.6)', 'rgba(154,255,234,0.6)'];
    ctx.save();
    ctx.beginPath();
    octo.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.clip();
    ctx.lineWidth = 3;
    for (let k = 0; k < 510; k += 18) {
      const xx = x0 + (k + 36) % 510 - 290;
      ctx.strokeStyle = cols[(k / 18) % 3];
      ctx.beginPath(); ctx.moveTo(xx, y1); ctx.lineTo(xx + 290, y0); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.fillStyle = CV2.TINTA;
  ctx.fillRect(x0 + 7, y0 + 7, 206, 276);
  ctx.fillStyle = '#0c0c2e';
  ctx.fillRect(x0 + 9, y0 + 9, 202, 272);
  ctx.fillStyle = '#0a0a26';
  for (let yy = y0 + 9; yy < y1 - 9; yy += 3) ctx.fillRect(x0 + 9, yy, 202, 1);
  const azar = azarV2(tipo.length * 977);
  ctx.fillStyle = '#1c1c4a';
  for (let i = 0; i < 140; i++) ctx.fillRect(x0 + 9 + Math.floor(azar() * 201), y0 + 9 + Math.floor(azar() * 271), 1, 1);
  // luz de borde arriba-izquierda y sombra abajo-derecha
  ctx.fillStyle = 'rgba(255,255,255,0.78)';
  ctx.fillRect(x0 + 6, y0 + 1, 208, 2);
  ctx.fillStyle = T.suave;
  ctx.fillRect(x0 + 1, y0 + 6, 2, 278);
  ctx.fillStyle = T.osc;
  ctx.fillRect(x0 + 6, y1 - 3, 208, 2);
  // marco de la ventana (sobresale 34 px): filete negro de 5 px y borde de 3 px (c2, o c en las mejoras)
  ctx.fillStyle = CV2.TINTA;
  ctx.fillRect(x0 + 5, y0 + CV2.SIL_Y, 210, 143);
  ctx.fillStyle = tipo === 'mejora' ? T.c : T.c2;
  ctx.fillRect(x0 + 7, y0 + CV2.SIL_Y + 2, 206, 139);
  // tira oscura de abajo (puntitos de nivel o requisitos)
  ctx.fillStyle = '#07071c';
  ctx.fillRect(x0 + 9, y0 + 257, 202, 24);
  c.tex.refresh();
}

// Ventana del ícono por tipo: cielo en 3 franjas, horizonte al 62% y rejilla en perspectiva
// que avanza (8 cuadros). Fusión y evolución traen además sus rayos girando (10 dorados / 8 violetas).
function texturaVentanaV2(escena, tipo) {
  const W = CV2.VW, H = CONFIG.CARTAS_V2.VENTANA_ALTO, N = 8;
  const c = canvasV2(escena, 'cv2_ventana_' + tipo, W * N, H);
  if (!c) return;
  const ctx = c.ctx;
  const T = CARTAS_V2_TIPOS[tipo];
  const hz = Math.floor(H * 0.62);
  const azar = azarV2(31 + tipo.length);
  const estrellas = [];
  for (let i = 0; i < 14; i++) estrellas.push([4 + Math.floor(azar() * (W - 8)), 3 + Math.floor(azar() * (hz - 9))]);
  const rayos = tipo === 'fusion' ? { n: 10, col: 'rgba(255,228,143,0.24)' } : tipo === 'evolucion' ? { n: 8, col: 'rgba(243,184,255,0.24)' } : null;
  for (let f = 0; f < N; f++) {
    const ox = f * W;
    const fase = f / N;
    ctx.save();
    ctx.beginPath(); ctx.rect(ox, 0, W, H); ctx.clip();
    ctx.fillStyle = T.cielo[0];
    ctx.fillRect(ox, 0, W, H);
    T.cielo.forEach((col, i) => {
      ctx.fillStyle = col;
      const a = Math.floor(i * H * 0.22);
      ctx.fillRect(ox, a, W, Math.floor((i + 1) * H * 0.22) + 1 - a);
    });
    ctx.fillStyle = '#05051a';
    ctx.fillRect(ox, hz, W, H - hz);
    ctx.strokeStyle = T.osc;
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath(); ctx.moveTo(ox + W / 2 + i * 6, hz); ctx.lineTo(ox + W / 2 + i * 44, H); ctx.stroke();
    }
    for (let k = 0; k < 6; k++) {
      const y = hz + Math.floor(Math.pow((k + fase) / 6, 2) * (H - hz));
      ctx.fillStyle = k === 5 ? T.c : T.osc;
      ctx.fillRect(ox, y, W, 1);
    }
    ctx.fillStyle = T.c;
    ctx.fillRect(ox, hz - 1, W, 2);
    ctx.fillStyle = '#ffffff';
    estrellas.forEach(([sx, sy]) => { if ((f + sx) % 5) ctx.fillRect(ox + sx, sy, 2, 2); });
    if (rayos) {
      // un período de los rayos = 8 cuadros (a 12 cuadros/s giran ~1 vuelta cada 6 s, como la maqueta)
      const cx = ox + W / 2, cy = 74;
      ctx.fillStyle = rayos.col;
      for (let k = 0; k < rayos.n; k++) {
        const a = k / rayos.n * Math.PI * 2 + fase * Math.PI * 2 / rayos.n;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a - 0.12) * 120, cy + Math.sin(a - 0.12) * 120);
        ctx.lineTo(cx + Math.cos(a + 0.12) * 120, cy + Math.sin(a + 0.12) * 120);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
    c.tex.add(f, 0, ox, 0, W, H);
  }
  c.tex.refresh();
}

// Barrido de brillo del hover, ya recortado a la silueta de la carta (12 cuadros): así no hace
// falta una máscara (que cuesta en celular y no sigue bien al Container girado)
function texturaBrilloV2(escena) {
  const W = 220, H = 329, N = 12, COLS = 4;
  const c = canvasV2(escena, 'cv2_brillo', W * COLS, H * Math.ceil(N / COLS));
  if (!c) return;
  const ctx = c.ctx;
  for (let f = 0; f < N; f++) {
    const ox = (f % COLS) * W, oy = Math.floor(f / COLS) * H;
    const bx = -120 + (f / (N - 1)) * (220 + 240);
    const y0 = -CV2.SIL_Y, y1 = y0 + 289;
    ctx.save();
    siluetaV2(ctx, ox, oy - CV2.SIL_Y);
    ctx.clip();
    poligonoV2(ctx, [[ox + bx, oy + y1], [ox + bx + 40, oy + y1], [ox + bx + 330, oy + y0 - 40], [ox + bx + 290, oy + y0 - 40]], 'rgba(255,255,255,0.35)');
    poligonoV2(ctx, [[ox + bx + 48, oy + y1], [ox + bx + 56, oy + y1], [ox + bx + 346, oy + y0 - 40], [ox + bx + 338, oy + y0 - 40]], 'rgba(255,255,255,0.47)');
    ctx.restore();
    c.tex.add(f, 0, ox, oy, W, H);
  }
  c.tex.refresh();
}

// Textura que no cambia por carta (se hacen todas juntas una vez por sesión)
function texturasComunesV2(escena) {
  let c;
  // carta apagada: la silueta en negro (se le baja el alpha a 0.62)
  if ((c = canvasV2(escena, 'cv2_apagada', 220, 329))) {
    c.ctx.fillStyle = '#040210';
    siluetaV2(c.ctx, 0, -CV2.SIL_Y);
    c.ctx.fill();
    c.tex.refresh();
  }
  // brillo exterior suave (blanco; se tiñe del color del tipo)
  if ((c = canvasV2(escena, 'cv2_glow', 300, 370))) {
    const ctx = c.ctx;
    ctx.shadowColor = 'rgba(255,255,255,0.9)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 2000;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(40 - 2000, 40, 220, 290);
    c.tex.refresh();
  }
  // halo redondo (detrás del ícono)
  if ((c = canvasV2(escena, 'cv2_glowcirc', 64, 64))) {
    const g = c.ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.ctx.fillStyle = g;
    c.ctx.fillRect(0, 0, 64, 64);
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_px', 4, 4))) { c.ctx.fillStyle = '#ffffff'; c.ctx.fillRect(0, 0, 4, 4); c.tex.refresh(); }
  // colmillos blancos abajo de la ventana (Ladrido fuerte)
  if ((c = canvasV2(escena, 'cv2_colmillos', 200, 16))) {
    for (let xx = 2; xx < 190; xx += 14) {
      poligonoV2(c.ctx, [[xx, 16], [xx + 12, 16], [xx + 6, 1]], '#ffffff');
      c.ctx.strokeStyle = '#c9c9e8'; c.ctx.lineWidth = 1;
      c.ctx.beginPath(); c.ctx.moveTo(xx + 2, 16); c.ctx.lineTo(xx + 6, 7); c.ctx.stroke();
    }
    c.tex.refresh();
  }
  // tecla (keycap) sin número
  if ((c = canvasV2(escena, 'cv2_tecla', 40, 42))) {
    const ctx = c.ctx;
    ctx.fillStyle = CV2.TINTA; ctx.fillRect(0, 4, 40, 38);
    ctx.fillStyle = '#8a90c0'; ctx.fillRect(2, 2, 36, 35);
    ctx.fillStyle = '#e8ecff'; ctx.fillRect(2, 2, 36, 31);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(4, 4, 9, 3);
    c.tex.refresh();
  }
  // arco de onda de sonido (radio 64; el centro del círculo está en el borde izquierdo)
  if ((c = canvasV2(escena, 'cv2_arco', 68, 108))) {
    const ctx = c.ctx;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(1, 54, 63, -50 * Math.PI / 180, 50 * Math.PI / 180); ctx.stroke();
    c.tex.refresh();
  }
  // estrellita (cruz con centro)
  if ((c = canvasV2(escena, 'cv2_fx_estrella', 9, 9))) {
    c.ctx.fillStyle = '#ffffff';
    c.ctx.fillRect(0, 4, 9, 1); c.ctx.fillRect(4, 0, 1, 9); c.ctx.fillRect(3, 3, 3, 3);
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_gota', 7, 11))) {
    poligonoV2(c.ctx, [[3.5, 0], [0.5, 6], [6.5, 6]], '#ffe14d');
    c.ctx.beginPath(); c.ctx.arc(3.5, 7, 3, 0, Math.PI * 2); c.ctx.fill();
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_mosca', 9, 6))) {
    c.ctx.fillStyle = CV2.TINTA; c.ctx.fillRect(3, 2, 3, 3);
    c.ctx.fillStyle = '#ffffff'; c.ctx.fillRect(0, 0, 2, 2); c.ctx.fillRect(7, 0, 2, 2); c.ctx.fillRect(1, 1, 2, 1); c.ctx.fillRect(6, 1, 2, 1);
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_corazon', 13, 13))) {
    poligonoV2(c.ctx, [[0.5, 4.5], [6.5, 12.5], [12.5, 4.5], [9.5, 0.5], [6.5, 3.5], [3.5, 0.5]], '#ff4d8d');
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_linea', 46, 3))) { c.ctx.fillStyle = '#ffe14d'; c.ctx.fillRect(0, 0, 46, 3); c.tex.refresh(); }
  if ((c = canvasV2(escena, 'cv2_fx_impacto', 136, 136))) {
    const ctx = c.ctx;
    ctx.strokeStyle = '#fff3a0'; ctx.lineWidth = 3;
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(68 + Math.cos(a) * 46, 68 + Math.sin(a) * 46); ctx.lineTo(68 + Math.cos(a) * 64, 68 + Math.sin(a) * 64); ctx.stroke();
    }
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_zarpazo', 54, 104))) {
    const ctx = c.ctx;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.78)';
    ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(52, 102); ctx.stroke();
    ctx.strokeStyle = '#ff2e54';
    ctx.beginPath(); ctx.moveTo(44, 86); ctx.lineTo(52, 102); ctx.stroke();
    c.tex.refresh();
  }
  // olor: línea ondulada (8 cuadros de fase)
  if ((c = canvasV2(escena, 'cv2_fx_olor', 20 * 8, 60))) {
    const ctx = c.ctx;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
    for (let f = 0; f < 8; f++) {
      ctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const x = f * 20 + 10 + Math.sin(j * 0.8 + f / 8 * Math.PI * 2) * 6, y = 57 - j * 7;
        if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
      c.tex.add(f, 0, f * 20, 0, 20, 60);
    }
    c.tex.refresh();
  }
  // "z" de pixel art (sin depender de la letra)
  if ((c = canvasV2(escena, 'cv2_fx_z', 9, 9))) {
    const z = ['KKKKKKK', 'KWWWWWK', 'KKKKWKK', '..KWK..', '.KWKKKK', 'KWWWWWK', 'KKKKKKK'];
    pintarSpriteV2(c.ctx, { colores: { K: 0x08061a, W: 0xffffff }, cuadros: [z] }, 1, 1, 1);
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_fx_mira', 120, 120))) {
    const ctx = c.ctx;
    ctx.strokeStyle = '#ff2e54'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(60, 60, 44, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ff2e54';
    ctx.fillRect(4, 59, 112, 2); ctx.fillRect(59, 4, 2, 112);
    c.tex.refresh();
  }
  // gatito aturdido (Ladrido fuerte) x2
  const gato = SPRITES_CARTAS_V2.props && SPRITES_CARTAS_V2.props.gatoAturdido;
  if (gato) texturaIconoV2(escena, { id: 'gatoAturdido', sprite: gato }, 2, true);
}

// Todas las texturas de las cartas: UNA vez por sesión (las de íconos nuevos se agregan solas)
function crearTexturasCartasV2(escena) {
  if (!escena.textures.exists('cv2_listo')) {
    Object.keys(CARTAS_V2_TIPOS).forEach((tipo) => {
      texturaCuerpoV2(escena, tipo);
      texturaVentanaV2(escena, tipo);
    });
    texturaBrilloV2(escena);
    texturasComunesV2(escena);
    const C = CONFIG.CARTAS_V2;
    INSTINTOS.forEach((i) => {
      const icono = { id: i.id, sprite: SPRITES_INSTINTOS[i.id] || CARTAS_V2_ICONO_GENERICO };
      [C.ICONO_ESCALA, C.ICONO_FUSION_ESCALA, 3].forEach((k) => texturaIconoV2(escena, icono, k));
    });
    escena.textures.createCanvas('cv2_listo', 1, 1);
  }
}

// ---------------- Textos ----------------

function textoV2(escena, x, y, texto, clave, tam, color, extra) {
  const t = escena.add.text(x, y, texto, Object.assign({
    fontFamily: fuenteV2(clave), fontSize: tam + 'px', color
  }, extra || {}));
  return textoNitido(t);
}

// Achica la letra de 1 en 1 px hasta que el texto quepa en el ancho
function ajustarTextoV2(t, ancho, minimo) {
  let tam = parseInt(t.style.fontSize, 10);
  while (t.width > ancho && tam > minimo) {
    tam--;
    t.setFontSize(tam);
  }
  return t;
}

// ---------------- Ojos saltones ----------------

function arcoElipseV2(g, cx, cy, rx, ry, a0, a1, ancho, color) {
  g.lineStyle(ancho, color, 1);
  g.beginPath();
  const pasos = 10;
  for (let i = 0; i <= pasos; i++) {
    const a = (a0 + (a1 - a0) * i / pasos) * Math.PI / 180;
    const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
    if (i) g.lineTo(x, y); else g.moveTo(x, y);
  }
  g.strokePath();
}

// Dibuja los ojos de una cara [x, y, separación, radio, expresión, mirada?] sobre un ícono de
// w x h ya ampliado k veces (Graphics dentro de 'cont', centrado como el ícono).
// Devuelve { g, parpadea } (g se aplasta en Y para parpadear). referencia: cartas_catalogo.py cara()
function ojosV2(escena, cont, k, cara, w, h) {
  if (!cara) return null;
  const x = cara[0], y = cara[1], dist = cara[2], ru = cara[3], expr = cara[4];
  const mirar = cara[5] || null;
  const r = Math.max(4, Math.floor(ru * k * 0.9 + 3));
  const cy = y * k;
  const xs = dist === 0 ? [x * k] : [x * k - dist * k / 2, x * k + dist * k / 2];
  const g = escena.add.graphics();
  g.setPosition(-w / 2, -h / 2 + cy); // se dibuja con y relativa a la línea de los ojos
  const N = CV2.TINTA_N, B = 0xffffff;
  xs.forEach((exf, j) => {
    const ex = Math.floor(exf);
    const rr = r + (j === 1 && xs.length > 1 ? 1 : 0);
    const s = j === 0 && xs.length > 1 ? -1 : 1;
    if (expr === 'feliz' || expr === 'dormido') {
      const a0 = expr === 'feliz' ? 200 : 20, a1 = expr === 'feliz' ? 340 : 160;
      const dy = expr === 'dormido' ? 3 : 0;
      arcoElipseV2(g, ex, dy, rr, rr, a0, a1, 6, B);
      arcoElipseV2(g, ex, dy, rr, rr, a0, a1, 3, N);
      return;
    }
    g.fillStyle(N, 1).fillCircle(ex, 0, rr + 1);
    g.fillStyle(B, 1).fillCircle(ex, 0, rr);
    if (expr === 'x') {
      g.lineStyle(2, N, 1);
      g.lineBetween(ex - rr + 2, -rr + 2, ex + rr - 2, rr - 2);
      g.lineBetween(ex - rr + 2, rr - 2, ex + rr - 2, -rr + 2);
      return;
    }
    const m = mirar || { bizco: [-s * 0.8, 0.2], enojado: [0.2, 0.2], asustado: [0, 0], ansioso: [0, -0.9], orgulloso: [-0.7, -0.5] }[expr] || [0.4, 0.1];
    const pr = Math.max(2, Math.floor(rr / 2) - (expr === 'asustado' ? 1 : 0));
    const px = ex + Math.floor(m[0] * (rr - pr)), py = Math.floor(m[1] * (rr - pr));
    g.fillStyle(N, 1).fillCircle(px, py, pr);
    g.fillStyle(B, 1).fillRect(px - 1, py - 1, 1, 1);
    if (expr === 'enojado') {
      g.lineStyle(3, N, 1);
      if (s < 0) g.lineBetween(ex - rr - 1, -rr, ex + rr + 1, -rr - 6);
      else g.lineBetween(ex - rr - 1, -rr - 4, ex + rr + 1, -rr - 1);
    }
    if (expr === 'asustado') {
      g.lineStyle(2, N, 1);
      g.lineBetween(ex - rr, -rr - 4 + (s > 0 ? 2 : 0), ex + rr, -rr - 4 + (s < 0 ? 2 : 0));
    }
  });
  if (expr === 'orgulloso' && xs.length > 1) arcoElipseV2(g, (xs[0] + xs[1]) / 2, r + 10, 9, 6, 20, 160, 2, N); // boquita
  cont.add(g);
  return { g, parpadea: expr !== 'feliz' && expr !== 'dormido' && expr !== 'x', proximo: 0 };
}

// Ícono con sombra dura (6 px), y ojos. Devuelve el Container (se aplasta y estira entero)
function iconoConOjosV2(escena, clave, k, cara, w, h, tinteSombra) {
  const cont = escena.add.container(0, 0);
  const sombra = escena.add.image(6, 6, clave).setTintFill(tinteSombra).setAlpha(0.67);
  const img = escena.add.image(0, 0, clave);
  cont.add([sombra, img]);
  const ojos = ojosV2(escena, cont, k, cara, w, h);
  return { cont, ojos };
}

// ---------------- Efectos (13, compartidos) ----------------
// Cada uno: n = cuántos objetos usa (del pool), tex = textura, cada(img, k, t, cx, cy, tipo) = dónde va.
// (cx, cy) = centro del ícono en coordenadas de la ventana (0..200, 0..132). referencia: cartas_catalogo.py efecto()
const fase01V2 = (t, k, v) => ((t * v + k) % 1 + 1) % 1;
const EFECTOS_V2 = {
  lineas: { n: 5, tex: 'cv2_fx_linea', origen: [0, 0.5], cada: (o, k, t, cx, cy) => { o.x = cx - 100 - fase01V2(t, k / 5, 1.5) * 50; o.y = cy - 40 + k * 20; } },
  ondas: { n: 3, tex: 'cv2_arco', origen: [1 / 68, 0.5], cada: (o, k, t, cx, cy) => {
    const r = fase01V2(t, k / 3, 1.4) * 70 + 20;
    o.x = cx + 20; o.y = cy; o.s = r / 63; o.a = Math.max(0, 1 - r / 90);
  } },
  estrellas: { n: 4, tex: 'cv2_fx_estrella', tinte: 0xffe14d, cada: (o, k, t, cx, cy) => {
    const a = t * 4 + k * Math.PI / 2;
    o.x = cx + Math.cos(a) * 66; o.y = cy - 20 + Math.sin(a) * 28;
  } },
  gotas: { n: 8, tex: 'cv2_fx_gota', cada: (o, k, t, cx, cy) => { o.x = cx - 70 + k * 20 + (k % 3) * 4; o.y = cy - 55 + fase01V2(t, k / 8 + 0.13 * k, 1.2) * 110; } },
  moscas: { n: 5, tex: 'cv2_fx_mosca', cada: (o, k, t, cx, cy) => {
    const a = t * (3 + k * 0.4) + k * 1.3;
    o.x = cx + Math.cos(a) * (62 + k * 4); o.y = cy - 6 + Math.sin(a * 1.7) * 36;
  } },
  corazones: { n: 3, tex: 'cv2_fx_corazon', cada: (o, k, t, cx, cy) => {
    const p = fase01V2(t, k / 3, 0.8);
    o.x = cx + 36 + k * 16 - Math.sin(p * 6) * 6; o.y = cy + 30 - p * 80; o.a = 1 - p;
  } },
  tierra: { n: 7, tex: 'cv2_px', cada: (o, k, t, cx, cy) => {
    const p = fase01V2(t, k / 7, 1.1);
    o.x = cx - 50 + k * 17; o.y = cy + 30 - Math.sin(p * Math.PI) * (50 + (k % 3) * 12);
    o.s = (3 + k % 3) / 4; o.tinte = k % 2 ? 0x8d6e63 : 0x5d4037;
  } },
  brillos: { n: 4, tex: 'cv2_fx_estrella', cada: (o, k, t, cx, cy) => {
    o.x = cx + [-50, 40, 8, -22][k]; o.y = cy + [-36, -20, 30, 12][k]; o.s = 1.25;
    o.v = Math.floor(t * 6 + k * 2) % 4 !== 0;
  } },
  impacto: { n: 1, tex: 'cv2_fx_impacto', cada: (o, k, t, cx, cy) => { o.x = cx; o.y = cy; o.s = (46 + 6 * Math.sin(t * 8)) / 46; } },
  zarpazos: { n: 3, tex: 'cv2_fx_zarpazo', origen: [0, 0], cada: (o, k, t, cx, cy) => { o.x = cx - 30 + k * 30 + Math.sin(t * 4 + k) * 3 - 32; o.y = cy - 52; } },
  olor: { n: 3, tex: 'cv2_fx_olor', origen: [0.5, 1], cada: (o, k, t, cx, cy, tipo) => {
    o.x = cx - 40 + k * 40; o.y = cy - 27;
    const fase = ((t * 4 + k) % (Math.PI * 2)) / (Math.PI * 2);
    o.f = Math.floor(fase * 8) % 8; o.tinte = tipo === 'ataque' ? 0x9ccc65 : 0x81d4fa;
  } },
  zzz: { n: 3, tex: 'cv2_fx_z', cada: (o, k, t, cx, cy) => {
    const p = fase01V2(t, k / 3, 0.6);
    o.x = cx + 52 + p * 20; o.y = cy - 4 - p * 50; o.a = 1 - p; o.s = (8 + k * 3) / 8;
  } },
  mira: { n: 1, tex: 'cv2_fx_mira', cada: (o, k, t, cx, cy) => { o.x = cx; o.y = cy; o.s = 1 + 0.04 * Math.sin(t * 4); } }
};

// Muestra solo la parte de la imagen que cae dentro de la ventana (sin máscara: con setCrop).
// La imagen no está girada; (x, y) = posición en coordenadas de la ventana.
function recortarEnVentanaV2(img, x, y) {
  const W = CV2.VW, H = CONFIG.CARTAS_V2.VENTANA_ALTO;
  const fw = img.frame.realWidth, fh = img.frame.realHeight;
  const sx = img.scaleX, sy = img.scaleY;
  const izq = x - img.originX * fw * sx, arr = y - img.originY * fh * sy;
  const der = izq + fw * sx, aba = arr + fh * sy;
  if (der <= 0 || izq >= W || aba <= 0 || arr >= H) { img.setVisible(false); return; }
  img.setVisible(true);
  if (izq >= 0 && arr >= 0 && der <= W && aba <= H) {
    if (img.isCropped) img.setCrop();
    return;
  }
  const cx0 = Math.max(0, -izq / sx), cy0 = Math.max(0, -arr / sy);
  const cx1 = Math.min(fw, (W - izq) / sx), cy1 = Math.min(fh, (H - arr) / sy);
  img.setCrop(cx0, cy0, Math.max(1, cx1 - cx0), Math.max(1, cy1 - cy0));
}

// ---------------- La carta ----------------

// saltar = índice que no se dibuja (el que parpadea lo dibuja ledGanaV2), o -1
function ledsV2(g, x, y, total, cur, s, paso, full, cc, saltar) {
  for (let i = 0; i < total; i++) {
    if (i === saltar) continue;
    const xx = x + i * paso;
    const on = full !== null && full !== undefined ? i < full : i < cur;
    if (on) {
      g.fillStyle(cc, 1).fillRect(xx, y, s, s);
      if (s >= 9) g.fillStyle(0xd9ffe6, 1).fillRect(xx + 2, y + 2, 3, 3);
    } else {
      g.fillStyle(0x14143a, 1).fillRect(xx, y, s, s);
      g.lineStyle(1, 0x3a3a78, 1).strokeRect(xx + 0.5, y + 0.5, s - 1, s - 1);
    }
  }
}

// El puntito del nivel que se gana: parpadea amarillo / rosa a 6 Hz
function ledGanaV2(g, xx, y, s, prendido) {
  g.clear();
  g.fillStyle(prendido ? 0xffffff : 0xff2ea6, 1).fillRect(xx - 3, y - 3, s + 6, s + 6);
  g.fillStyle(prendido ? 0xffd400 : 0xfff9c0, 1).fillRect(xx, y, s, s);
}

function flechaV2(g, x, y, ancho, alto, color) {
  g.fillStyle(color, 1);
  g.fillRect(x, y - 1.5, ancho - 7, 3);
  g.fillTriangle(x + ancho - 7, y - alto / 2, x + ancho, y, x + ancho - 7, y + alto / 2);
}

// Globo de onomatopeya (estrella-burbuja). Decoración: nunca un número del juego.
function globoV2(escena, texto, tipo) {
  const C = CONFIG.CARTAS_V2;
  const col = C.GLOBO_COLORES[tipo] || C.GLOBO_COLORES.mejora;
  const ataque = tipo === 'ataque';
  const t = textoV2(escena, 0, 1, texto, ataque ? 'titulo' : 'numeros', ataque ? 16 : 22, col[1]).setOrigin(0.5);
  const pad = 6;
  const w = t.width + pad * 2 + 10, h = (ataque ? 16 : 22) + pad * 2 + 6;
  const puntas = Math.max(9, Math.min(12, texto.length + 4));
  const pts = [], sombra = [];
  for (let i = 0; i < puntas * 2; i++) {
    const a = i / (puntas * 2) * Math.PI * 2;
    const rx = i % 2 === 0 ? w / 2 : w / 2 - 7, ry = i % 2 === 0 ? h / 2 : h / 2 - 5;
    pts.push({ x: Math.cos(a) * rx, y: Math.sin(a) * ry });
    sombra.push({ x: Math.cos(a) * rx + 3, y: Math.sin(a) * ry + 3 });
  }
  const g = escena.add.graphics();
  g.fillStyle(CV2.TINTA_N, 1).fillPoints(sombra, true);
  g.fillStyle(colorV2(col[0]), 1).fillPoints(pts, true);
  g.lineStyle(1.5, CV2.TINTA_N, 1).strokePoints(pts, true);
  const cont = escena.add.container(0, 0, [g, t]);
  const escala = Math.min(1, 170 / w);
  cont.setScale(escala);
  cont.setAngle(C.GLOBO_GIRO[tipo] || 0);
  return { cont, ancho: w * escala };
}

// Sticker rectangular (¡NUEVO!, SOLO <RAZA>)
function stickerV2(escena, x, y, texto, tam, angulo) {
  const t = textoV2(escena, 0, 0, texto, 'titulo', tam, '#ffffff').setOrigin(0.5);
  const w = t.width + 16, h = tam + 16;
  const g = escena.add.graphics();
  g.fillStyle(0xffffff, 1).fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle(0xff2ea6, 1).fillRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6);
  return escena.add.container(x, y, [g, t]).setAngle(angulo);
}

// Crea una carta. op = opción del juego; datos = datosCartaV2 (calculado con el perro que elige).
// Devuelve { raiz (Container), zona, ... }. Todo en coordenadas relativas al centro del cuerpo.
function crearCartaV2(escena, op, i, cx, cy, angulo, datos) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const tipo = datos.tipo;
  const T = CARTAS_V2_TIPOS[tipo];
  const def = datos.def;
  const col = colorV2(T.c), col2 = colorV2(T.c2);
  const holo = tipo === 'fusion' || tipo === 'evolucion';
  const VH = C.VENTANA_ALTO;
  const raiz = escena.add.container(cx, cy);
  const carta = { raiz, i, op, tipo, datos, x: cx, y: cy, giro: angulo, estado: { h: 0, osc: 0, ap: 0 }, fx: [], ojos: [], extra: [] };
  const aVentana = (x, y) => [CV2.VX + x, CV2.VY + y]; // de la ventana a la carta

  // 1. brillo exterior, cuerpo y ventana
  carta.glow = escena.add.image(0, 0, 'cv2_glow').setTint(holo ? col2 : col).setAlpha(0.75);
  const cuerpo = escena.add.image(0, 0, 'cv2_cuerpo_' + tipo)
    .setOrigin((CV2.PAD_X + CV2.HW) / (220 + CV2.PAD_X * 2), (CV2.PAD_Y + CV2.HH) / (290 + CV2.PAD_Y + 16));
  carta.ventana = escena.add.image(CV2.VX, CV2.VY, 'cv2_ventana_' + tipo, 0).setOrigin(0, 0);
  carta.cuadroVentana = 0;
  raiz.add([carta.glow, cuerpo, carta.ventana]);

  // centro del ícono (en la ventana)
  const icx = def.especial ? 78 : 100;
  const icy = 50;
  carta.icx = icx; carta.icy = icy;

  // 2. detrás del ícono: ataque = 3 arcos de onda; evolución = chispas que suben (los rayos van en la ventana)
  const limitado = capa.limitado;
  if (tipo === 'ataque') {
    for (let k = 0; k < 3; k++) {
      const o = escena.add.image(0, 0, 'cv2_arco').setOrigin(1 / 68, 0.5);
      raiz.add(o);
      carta.extra.push({ img: o, cada: (q, t) => { const r = ((t * 1.6 + k / 3) % 1) * 70 + 20; q.x = 70; q.y = 66; q.s = r / 63; q.a = Math.max(0, 1 - r / 90); } });
    }
  }
  if (tipo === 'evolucion' && !limitado) {
    for (let k = 0; k < 4; k++) {
      const o = escena.add.image(0, 0, 'cv2_fx_estrella').setTint(0xf3b8ff).setScale(0.6);
      raiz.add(o);
      carta.extra.push({ img: o, cada: (q, t) => { q.x = 30 + k * 46 + Math.sin(t * 2 + k) * 6; q.y = VH - 6 - fase01V2(t, k / 4, 0.7) * (VH - 12); q.a = 0.9; q.s = 0.6; } });
    }
  }

  // 4. efecto de la carta (pool de MAX_EFECTOS_POR_CARTA objetos; detrás del ícono, dentro de la ventana)
  const ef = EFECTOS_V2[def.efecto] || EFECTOS_V2.brillos;
  let nfx = Math.min(ef.n, C.MAX_EFECTOS_POR_CARTA);
  if (limitado) nfx = Math.ceil(nfx / 2);
  for (let k = 0; k < nfx; k++) {
    const o = escena.add.image(0, 0, ef.tex, ef.tex === 'cv2_fx_olor' ? 0 : undefined);
    if (ef.origen) o.setOrigin(ef.origen[0], ef.origen[1]);
    if (ef.tinte) o.setTint(ef.tinte);
    raiz.add(o);
    carta.fx.push(o);
  }
  carta.efecto = ef;

  // 3. ícono (rompe el marco por arriba): sombra dura, squash & stretch, ojos saltones
  const icono = escena.add.container(aVentana(icx, icy)[0], aVentana(icx, icy)[1]);
  const halo = escena.add.image(0, 0, 'cv2_glowcirc').setTint(holo ? col2 : col).setAlpha(0.5);
  icono.add(halo);
  carta.partes = [];
  if (def.iconoObjeto) {
    // fusión / evolución: instinto + objeto con un "+" blanco entre ellos
    const ki = C.ICONO_FUSION_ESCALA, ko = C.OBJETO_ESCALA;
    const ti = tamanoSpriteV2(def.iconoInstinto.sprite), to = tamanoSpriteV2(def.iconoObjeto.sprite);
    const wi = ti.w * ki, hi = ti.h * ki, wo = to.w * ko, ho = to.h * ko;
    const total = wi + 34 + wo, alto = Math.max(hi, ho) + 10;
    const a = iconoConOjosV2(escena, texturaIconoV2(escena, def.iconoInstinto, ki), ki, def.caraInstinto, wi, hi, 0x000014);
    a.cont.setPosition(-total / 2 + wi / 2, alto / 2 - 4 - hi / 2);
    const b = iconoConOjosV2(escena, texturaIconoV2(escena, def.iconoObjeto, ko, true), ko, def.cara2, wo, ho, 0x000014);
    b.cont.setPosition(-total / 2 + wi + 34 + wo / 2, alto / 2 - 2 - ho / 2);
    const mas = escena.add.graphics();
    const mx = -total / 2 + wi + 17;
    mas.fillStyle(CV2.TINTA_N, 1).fillRect(mx - 11, -4, 23, 8).fillRect(mx - 4, -11, 8, 22);
    mas.fillStyle(0xffffff, 1).fillRect(mx - 10, -3, 21, 6).fillRect(mx - 3, -10, 6, 20);
    halo.setDisplaySize(total + 24, alto + 24);
    icono.add([a.cont, mas, b.cont]);
    carta.partes.push({ cont: a.cont, sx: -1, sy: 1, k: 1 }, { cont: b.cont, sx: 1, sy: -1, k: 1 });
    [a.ojos, b.ojos].forEach((o) => { if (o) carta.ojos.push(o); });
  } else {
    const k = C.ICONO_ESCALA;
    const t = tamanoSpriteV2(def.iconoInstinto.sprite);
    const a = iconoConOjosV2(escena, texturaIconoV2(escena, def.iconoInstinto, k), k, def.cara || def.caraInstinto, t.w * k, t.h * k, 0x000014);
    halo.setDisplaySize(t.w * k + 24, t.h * k + 24);
    icono.add(a.cont);
    // ataque: más ancho al estirarse (maqueta: 1 + sq * 1,4)
    carta.partes.push({ cont: a.cont, sx: 1, sy: -1, k: tipo === 'ataque' ? 1.4 : 1 });
    if (a.ojos) carta.ojos.push(a.ojos);
  }
  carta.icono = icono;
  raiz.add(icono);
  carta.ojos.forEach((o) => { o.proximo = 600 + Math.random() * 2400; });

  // Ladrido fuerte (especial: true): gatito aturdido con estrellitas y colmillos abajo de la ventana
  if (def.especial) {
    const gato = escena.add.image(0, 0, 'cv2_ob_gatoAturdido_2');
    raiz.add(gato);
    carta.extra.push({ img: gato, sinRecorte: true, cada: (q, t) => { q.x = 171 + Math.sin(t * 9) * 2; q.y = 82; q.ang = Math.sin(t * 6) * 15; } });
    for (let k = 0; k < 3; k++) {
      const e = escena.add.image(0, 0, 'cv2_fx_estrella').setTint(0xffe14d).setScale(0.8);
      raiz.add(e);
      carta.extra.push({ img: e, cada: (q, t) => { const a = t * 5 + k * Math.PI * 2 / 3; q.x = 170 + Math.cos(a) * 14; q.y = 68 + Math.sin(a) * 4; q.s = 0.8; } });
    }
    raiz.add(escena.add.image(CV2.VX, CV2.VY + VH - 16, 'cv2_colmillos').setOrigin(0, 0));
  }

  // 5. globo de onomatopeya arriba a la derecha de la ventana
  const globo = globoV2(escena, def.onom, tipo);
  globo.cont.setPosition(123 - globo.ancho / 2, -173);
  raiz.add(globo.cont);
  capa.tweens.push(escena.tweens.add({ targets: globo.cont, scale: globo.cont.scale * 1.12, duration: 220, yoyo: true, repeat: -1, repeatDelay: 1160, ease: 'Sine.easeInOut', delay: 300 + i * 200 }));

  // sticker "SOLO <RAZA>" (evolución) en la esquina inferior izquierda de la ventana
  if (tipo === 'evolucion' && def.raza) {
    const r = def.raza.toUpperCase();
    raiz.add(stickerV2(escena, -52, -73, 'SOLO ' + r, r.length < 8 ? 9 : 8, -8));
  }

  // 6. tecla (solo en PC) y cinta del tipo (vertical, borde derecho)
  if (!modoTactil()) {
    const tecla = escena.add.container(-108, -170).setAngle(-10);
    tecla.add([escena.add.image(0, 0, 'cv2_tecla'), textoV2(escena, 0, -3, String(i + 1), 'titulo', 16, CV2.TINTA).setOrigin(0.5)]);
    raiz.add(tecla);
  }
  const tc = textoV2(escena, 0, -1, T.etiqueta, 'numeros', 22, CV2.TINTA).setOrigin(0.5);
  const cw = tc.width + 40;
  const cg = escena.add.graphics();
  cg.fillStyle(tipo === 'fusion' ? 0xffd400 : col, 1).fillRect(-cw / 2, -11, cw, 22);
  cg.fillStyle(colorV2(T.osc), 1).fillRect(-cw / 2, 7, cw, 4);
  raiz.add(escena.add.container(108, -107, [cg, tc]).setAngle(90));

  // 7. nombre, frase, línea punteada y filas "antes → después"
  const g = escena.add.graphics(); // todo lo quieto de la parte de abajo (una sola Graphics)
  const nombre = textoV2(escena, -97, -40, (datos.nombre || '').toUpperCase(), 'nombre', 22, '#ffffff', { fontStyle: 'bold' });
  nombre.setShadow(2, 2, T.osc, 0, false, true);
  ajustarTextoV2(nombre, 196, 10);
  // frase: hasta 2 líneas; si no cabe, la segunda termina en "..."
  const frase = textoV2(escena, -97, -13, datos.frase || '', 'numeros', 17, '#aeb6e8', { wordWrap: { width: 194 }, lineSpacing: -3 });
  let partes = frase.getWrappedText(datos.frase || '');
  if (partes.length > 2) {
    let segunda = partes[1].trim().split(' ');
    do {
      segunda = segunda.slice(0, -1);
      frase.setText(partes[0].trim() + '\n' + segunda.join(' ') + '...');
    } while (segunda.length > 1 && frase.getWrappedText(frase.text).length > 2);
    partes = frase.getWrappedText(frase.text);
  }
  const lineas = Math.min(2, partes.length);
  raiz.add([g, nombre, frase]);
  let yy = -13 + lineas * 14 + 9;
  g.fillStyle(tipo === 'mejora' ? col : col2, 1);
  for (let xx = -98; xx < 97; xx += 8) g.fillRect(xx, yy, 4, 2);
  yy += 5;
  const filas = datos.filas;
  const paso = filas.length >= 4 && yy + 17 * filas.length >= 108 ? 14 : 17;
  if (filas.length) {
    filas.forEach((f, k) => {
      const my = yy + 9 + k * paso;
      const xr = 97;
      raiz.add(textoV2(escena, -97, my, f.etiqueta.toUpperCase(), 'numeros', 16, '#8f9bd6').setOrigin(0, 0.5));
      if (f.antes === null || f.antes === undefined) {
        raiz.add(textoV2(escena, xr, my, String(f.despues), 'numeros', 20, '#ffffff').setOrigin(1, 0.5));
        return;
      }
      const d = textoV2(escena, xr, my, String(f.despues), 'numeros', 26, '#39ff88').setOrigin(1, 0.5);
      d.setShadow(1, 1, '#0a4a22', 0, false, true);
      const ax = xr - d.width - 6;
      flechaV2(g, ax - 16, my, 16, 11, 0xffd400); // VT323 no tiene "→": se dibuja
      raiz.add([d, textoV2(escena, ax - 20, my, String(f.antes), 'numeros', 20, '#6d74a6').setOrigin(1, 0.5)]);
    });
  } else if (datos.textoJuego) {
    raiz.add(textoV2(escena, -97, yy + 2, datos.textoJuego, 'numeros', 17, '#ffcc80', { wordWrap: { width: 194 }, maxLines: 3, lineSpacing: -3 }));
  }

  // 8. fila inferior: puntitos de nivel (instintos) o los 2 requisitos (fusiones y evoluciones)
  const L = datos.leds;
  const by = 116;
  if (L.requisitos) {
    const cc = tipo === 'fusion' ? 0xffd400 : 0xff9ae8;
    L.requisitos.slice(0, 2).forEach((r, k) => {
      raiz.add(textoV2(escena, -97, by + 4 + k * 10, r.nombre.toUpperCase(), 'numeros', 14, '#ffe07a').setOrigin(0, 0.5));
      ledsV2(g, 100 - r.max * 11, by + k * 10, r.max, 0, 7, 11, r.tiene, cc, -1);
    });
  } else {
    raiz.add(textoV2(escena, -97, by + 8, 'NV', 'titulo', 8, '#ffe07a').setOrigin(0, 0.5));
    ledsV2(g, -74, by + 1, L.max, L.actual, 13, 17, null, 0x39ff88, L.actual);
    if (L.actual < L.max) {
      carta.led = escena.add.graphics();
      carta.ledX = -74 + L.actual * 17;
      carta.ledY = by + 1;
      carta.ledPrendido = null;
      raiz.add(carta.led);
    }
  }

  // 9. ¡NUEVO! (solo cuando el instinto está en Nv 0)
  if (datos.nuevo) {
    const nuevo = stickerV2(escena, -82, -76, '¡NUEVO!', 16, -14);
    raiz.add(nuevo);
    capa.tweens.push(escena.tweens.add({ targets: nuevo, scale: 1.08, duration: 250, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
  }

  // 10. brillo de hover (pre-recortado a la silueta) y velo de carta apagada
  if (!limitado) {
    carta.brillo = escena.add.image(-110, -145 + CV2.SIL_Y, 'cv2_brillo', 0).setOrigin(0, 0).setVisible(false);
    raiz.add(carta.brillo);
  }
  carta.apagada = escena.add.image(-110, -145 + CV2.SIL_Y, 'cv2_apagada').setOrigin(0, 0).setAlpha(0);
  raiz.add(carta.apagada);

  // zona del mouse: cuerpo + ventana (en celular el toque elige directo, sin hover)
  carta.zona = escena.add.zone(0, (-145 + CV2.SIL_Y + 145) / 2, 220, 290 - CV2.SIL_Y).setInteractive({ useHandCursor: true });
  raiz.add(carta.zona);
  if (!modoTactil()) {
    carta.zona.on('pointerover', () => {
      if (escena.coop) {
        if (escena.eligeJ2) return; // el mouse es de J1
        escena.cartaSeleccion = i;
        moverSeleccionCartasV2(escena, i);
        return;
      }
      enfocarCartaV2(escena, i);
    });
    carta.zona.on('pointerout', () => { if (!escena.coop) desenfocarCartaV2(escena); });
  }
  carta.zona.on('pointerdown', () => escena.tocarCarta(i));

  // aparece con un fundido simple (v0.67 pone la intro con caída)
  raiz.setAlpha(0);
  capa.tweens.push(escena.tweens.add({
    targets: carta.estado, ap: 1, duration: C.APARECER_MS, delay: i * C.APARECER_ENTRE_MS, ease: 'Quad.easeOut',
    onUpdate: () => raiz.setAlpha(carta.estado.ap)
  }));
  capa.cartasCont.add(raiz);
  capa.cartas.push(carta);
  return carta;
}

// ---------------- Hover / selección ----------------

function tweenEstadoV2(escena, carta, valores) {
  const capa = escena.capaCartasV2;
  if (carta.tweenHover) {
    carta.tweenHover.stop();
    capa.tweens = capa.tweens.filter((tw) => tw !== carta.tweenHover);
  }
  carta.tweenHover = escena.tweens.add(Object.assign({ targets: carta.estado, duration: CONFIG.CARTAS_V2.HOVER_MS, ease: 'Back.easeOut' }, valores));
  capa.tweens.push(carta.tweenHover);
}

function enfocarCartaV2(escena, i) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.cartas[i]) return;
  if (capa.foco === i) return;
  capa.foco = i;
  capa.tFoco = capa.t;
  capa.cartas.forEach((c, j) => {
    tweenEstadoV2(escena, c, { h: j === i ? 1 : 0, osc: j === i ? 0 : 1 });
    if (c.brillo) c.brillo.setVisible(false);
  });
  capa.cartasCont.bringToTop(capa.cartas[i].raiz);
  marcarEquipoV2(escena, capa.cartas[i]);
}

function desenfocarCartaV2(escena) {
  const capa = escena.capaCartasV2;
  if (!capa || capa.foco < 0) return;
  capa.foco = -1;
  capa.cartas.forEach((c) => {
    tweenEstadoV2(escena, c, { h: 0, osc: 0 });
    if (c.brillo) c.brillo.setVisible(false);
  });
  marcarEquipoV2(escena, null);
}

// Cooperativo: el halo del jugador y el hover pasan a la carta i
function moverSeleccionCartasV2(escena, i) {
  const capa = escena.capaCartasV2;
  if (!capa) return;
  desenfocarCartaV2(escena);
  enfocarCartaV2(escena, i);
  if (capa.halo && capa.cartas[i]) capa.cartas[i].raiz.add(capa.halo);
}

// Halo grueso del color del jugador alrededor de la carta seleccionada (cooperativo)
function crearHaloCoopV2(escena, color) {
  const capa = escena.capaCartasV2;
  const g = escena.add.graphics();
  g.lineStyle(5, color, 1).strokeRect(-118, -145 + CV2.SIL_Y - 8, 236, 290 - CV2.SIL_Y + 16);
  g.setScrollFactor(0);
  capa.halo = g;
  return g;
}

// ---------------- Franja "Tu equipo" ----------------

function dibujarCasilleroV2(c, marcado) {
  const g = c.g;
  const T = CARTAS_V2_TIPOS[c.e.tipo] || CARTAS_V2_TIPOS.mejora;
  const col = colorV2(T.c);
  const W = CONFIG.CARTAS_V2.EQUIPO_CASILLERO;
  g.clear();
  g.fillStyle(marcado ? 0xffd400 : col, 1).fillRect(0, 0, W, 54);
  g.fillStyle(marcado ? 0x26204a : 0x0e0e38, 1).fillRect(2, 2, W - 4, 50);
  g.fillStyle(0x05051a, 1).fillRect(5, 7, 40, 40);
  g.lineStyle(1, col, 1).strokeRect(5.5, 7.5, 39, 39);
  if (c.tipoTexto) c.tipoTexto.setColor(marcado ? '#ffd400' : T.c);
  if (c.glow) c.glow.setVisible(marcado);
  if (c.flecha) c.flecha.setVisible(marcado);
  if (c.leds) {
    c.leds.clear();
    if (c.e.nivel !== null && c.e.nivel !== undefined) ledsV2(c.leds, 50, 38, CONFIG.INSTINTO_NIVEL_MAX, c.e.nivel, 9, 13, null, 0x39ff88, -1);
    else ledsV2(c.leds, 50, 38, CONFIG.INSTINTO_NIVEL_MAX, 0, 9, 13, CONFIG.INSTINTO_NIVEL_MAX, c.e.tipo === 'fusion' ? 0xffd400 : 0xff9ae8, -1);
  }
  c.marcado = marcado;
}

function crearFranjaEquipoV2(escena, equipo) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const x0 = 138, y0 = 466, x1 = 922, y1 = 536;
  const cont = escena.add.container(0, 0);
  const glow = escena.add.image((x0 + x1) / 2, (y0 + y1) / 2, 'cv2_glow').setTint(0x00e5ff).setAlpha(0.8).setDisplaySize(x1 - x0 + 60, y1 - y0 + 60);
  const g = escena.add.graphics();
  g.fillStyle(0x00e5ff, 1).fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle(0x07072a, 1).fillRect(x0 + 3, y0 + 3, x1 - x0 - 6, y1 - y0 - 6);
  g.fillStyle(0x00e5ff, 1).fillRect(x0 + 12, y0 - 8, 100, 14);
  cont.add([glow, g, textoV2(escena, x0 + 62, y0 - 1, 'TU EQUIPO', 'titulo', 8, '#05051a').setOrigin(0.5)]);
  capa.casilleros = [];
  if (!equipo.length) {
    cont.add(textoV2(escena, (x0 + x1) / 2, (y0 + y1) / 2, 'TODAVÍA NADA', 'numeros', 18, '#8f9bd6').setOrigin(0.5));
  }
  equipo.forEach((e, k) => {
    const sx = 146 + k * C.EQUIPO_PASO, sy = y0 + 8;
    const sc = escena.add.container(sx, sy);
    const c = { e, cont: sc, g: escena.add.graphics() };
    if (e.tipo === 'mas') {
      c.g.fillStyle(0x00e5ff, 1).fillRect(0, 0, C.EQUIPO_CASILLERO, 54);
      c.g.fillStyle(0x0e0e38, 1).fillRect(2, 2, C.EQUIPO_CASILLERO - 4, 50);
      sc.add([c.g, textoV2(escena, C.EQUIPO_CASILLERO / 2, 27, e.nombre + ' MÁS', 'numeros', 22, '#ffffff').setOrigin(0.5)]);
      cont.add(sc);
      return;
    }
    const T = CARTAS_V2_TIPOS[e.tipo] || CARTAS_V2_TIPOS.mejora;
    c.glow = escena.add.image(C.EQUIPO_CASILLERO / 2, 27, 'cv2_glow').setTint(0xffd400).setDisplaySize(C.EQUIPO_CASILLERO + 40, 54 + 40).setVisible(false);
    sc.add([c.glow, c.g]);
    const idIcono = e.instinto || e.id;
    const icono = { id: idIcono, sprite: SPRITES_INSTINTOS[idIcono] || CARTAS_V2_ICONO_GENERICO };
    sc.add(escena.add.image(25, 27, texturaIconoV2(escena, icono, 3)));
    const nombre = textoV2(escena, 50, 12, e.nombre.toUpperCase(), 'numeros', 16, '#ffffff').setOrigin(0, 0.5);
    ajustarTextoV2(nombre, C.EQUIPO_CASILLERO - 54, 11);
    let corto = e.nombre.toUpperCase();
    while (nombre.width > C.EQUIPO_CASILLERO - 54 && corto.length > 4) { corto = corto.slice(0, -1); nombre.setText(corto + '.'); }
    c.tipoTexto = textoV2(escena, 50, 27, T.etiqueta, 'numeros', 14, T.c).setOrigin(0, 0.5);
    c.leds = escena.add.graphics();
    sc.add([nombre, c.tipoTexto, c.leds]);
    if (e.nivel !== null && e.nivel !== undefined) {
      c.flecha = textoV2(escena, C.EQUIPO_CASILLERO - 4, 27, e.nivel + '>' + (e.nivel + 1), 'numeros', 20, '#ffd400').setOrigin(1, 0.5).setVisible(false);
      c.flecha.setShadow(1, 1, CV2.TINTA, 0, false, true);
      c.ledGana = escena.add.graphics().setVisible(false);
      sc.add([c.flecha, c.ledGana]);
    }
    dibujarCasilleroV2(c, false);
    capa.casilleros.push(c);
    cont.add(sc);
  });

  // chapita "ESPACIOS DE ATAQUE" arriba a la derecha (antes era un texto de una línea)
  const max = CONFIG.ATAQUES.ESPACIOS_MAX || 0;
  if (max > 0) {
    const usados = escena.datosCartasV2 ? escena.datosCartasV2.espaciosUsados : espaciosAtaqueUsados(escena);
    const ch = escena.add.container(774 + 88, 6 + 22).setAngle(3);
    const cg = escena.add.graphics();
    cg.fillStyle(CV2.TINTA_N, 1).fillRect(-88, -22, 176, 44);
    cg.fillStyle(0x06061a, 1).fillRect(-86, -20, 172, 40);
    cg.lineStyle(2, 0xff2e54, 1).strokeRect(-85, -19, 170, 38);
    let x = -58;
    for (let k = 0; k < max; k++) {
      if (k < usados) cg.fillStyle(0xff2e54, 1).fillRect(x, 2, 12, 11);
      else { cg.fillStyle(0x14143a, 1).fillRect(x, 2, 12, 11); cg.lineStyle(1, 0x5a3a5a, 1).strokeRect(x + 0.5, 2.5, 11, 10); }
      x += 16;
    }
    ch.add([cg, textoV2(escena, 0, -10, 'ESPACIOS DE ATAQUE', 'numeros', 18, '#ffb3c2').setOrigin(0.5),
      textoV2(escena, x + 6, 8, usados + '/' + max, 'numeros', 20, usados >= max ? '#ffab40' : '#ffffff').setOrigin(0, 0.5)]);
    cont.add(ch);
  }
  capa.raiz.add(cont);
  capa.franja = cont;
  return cont;
}

// La franja ilumina el casillero de la carta en hover (borde dorado y puntitos "nv → nv+1")
function marcarEquipoV2(escena, carta) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.casilleros) return;
  capa.casilleros.forEach((c) => {
    const si = !!carta && c.e.id === carta.datos.id;
    if (si !== !!c.marcado) dibujarCasilleroV2(c, si);
    if (c.ledGana) c.ledGana.setVisible(si && c.e.nivel < CONFIG.INSTINTO_NIVEL_MAX);
  });
}

// ---------------- Fondo (barrio neón y los de los mapas) ----------------

function claveFondoV2(fondo) {
  const k = Object.keys(FONDOS_CARTAS).find((id) => FONDOS_CARTAS[id] === fondo);
  return k || ('x' + String(fondo.nombre || 'fondo').replace(/[^a-z0-9]/gi, ''));
}

function mezclaV2(a, b, k) {
  const ca = colorV2(a), cb = colorV2(b);
  const c = (s) => Math.round(((ca >> s) & 255) + ((((cb >> s) & 255) - ((ca >> s) & 255)) * k));
  return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')';
}

// La parte quieta del fondo (cielo, sol o reloj, skyline, postes, piso, horizonte, sombras): una textura por mapa
function texturaFondoV2(escena, fondo, clave) {
  const W = 960, H = 540, hz = 250;
  const c = canvasV2(escena, clave, W, H);
  if (!c) return;
  const ctx = c.ctx;
  const cielo = fondo.cielo || ['#0a0620', '#1e0a34', '#320e48'];
  for (let y = 0; y < hz; y += 6) {
    const k = y / hz;
    ctx.fillStyle = k < 0.5 ? mezclaV2(cielo[0], cielo[1], k * 2) : mezclaV2(cielo[1], cielo[2], (k - 0.5) * 2);
    ctx.fillRect(0, y, W, 6);
  }
  if (fondo.sol) {
    let i = 0;
    for (let y = hz - 70; y < hz; y += 7, i++) {
      const ww = Math.floor(Math.sqrt(Math.max(0, 70 * 70 - (y - hz) * (y - hz))));
      ctx.fillStyle = i > 4 ? fondo.sol[1] : fondo.sol[0];
      ctx.fillRect(480 - ww, y, ww * 2, 5 - Math.floor(i / 3));
    }
  } else {
    // reloj de estación en lugar del sol
    ctx.fillStyle = CV2.TINTA; ctx.beginPath(); ctx.arc(480, hz - 62, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(480, hz - 62, 52, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = CV2.TINTA; ctx.lineWidth = 2;
    for (let h = 0; h < 12; h++) {
      const a = h / 12 * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(480 + Math.cos(a) * 42, hz - 62 + Math.sin(a) * 42); ctx.lineTo(480 + Math.cos(a) * 48, hz - 62 + Math.sin(a) * 48); ctx.stroke();
    }
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(480, hz - 62); ctx.lineTo(480 + 18, hz - 62 - 31); ctx.stroke();
    ctx.strokeStyle = '#d62828'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(480, hz - 62); ctx.lineTo(480 + 24, hz - 62); ctx.stroke();
  }
  if (fondo.edificios) {
    fondo.edificios.forEach(([x0, w, h, ven]) => {
      ctx.fillStyle = fondo.edificio || '#120a28';
      ctx.fillRect(x0, hz - h, w, h);
      (ven || []).forEach(([vx, vy]) => {
        ctx.fillStyle = (vx + vy) % 3 ? fondo.ventanas[0] : fondo.ventanas[1];
        ctx.fillRect(x0 + vx, hz - h + vy, 3, 3);
      });
    });
  } else {
    ctx.fillStyle = fondo.sombra_horizonte;
    ctx.fillRect(0, hz - 14, W, 14);
  }
  [70, 890].forEach((px) => {
    ctx.fillStyle = '#05030f';
    ctx.fillRect(px, hz - 80, 3, 80);
    ctx.fillRect(px - 6, hz - 82, 15, 3);
    const g = ctx.createRadialGradient(px + 2, hz - 81, 2, px + 2, hz - 81, 34);
    g.addColorStop(0, rgbaV2(fondo.halo, 0.45));
    g.addColorStop(1, rgbaV2(fondo.halo, 0));
    ctx.fillStyle = g;
    ctx.fillRect(px - 34, hz - 115, 72, 68);
  });
  ctx.fillStyle = fondo.sombra_horizonte;
  ctx.fillRect(0, hz, W, H - hz);
  ctx.strokeStyle = fondo.piso; ctx.lineWidth = 1;
  for (let i = -16; i <= 16; i++) { ctx.beginPath(); ctx.moveTo(480 + i * 14, hz); ctx.lineTo(480 + i * 120, H); ctx.stroke(); }
  ctx.fillStyle = fondo.horizonte;
  ctx.fillRect(0, hz - 1, W, 2);
  if (fondo.franja_seguridad) {
    ctx.fillStyle = fondo.franja_seguridad;
    for (let x = 0; x < W; x += 24) ctx.fillRect(x, hz + 6, 12, 3);
  }
  // sombras elípticas de los objetos y props (los objetos se dibujan aparte porque se mecen)
  const sombra = (x, y, w) => { ctx.fillStyle = 'rgba(0,0,0,0.47)'; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 3.5, w / 2, 3.5, 0, 0, Math.PI * 2); ctx.fill(); };
  (fondo.objetos || []).forEach((o) => {
    const s = SPRITES_CARTAS_V2.fondo[o.id];
    if (s) sombra(o.x, o.y - 4, tamanoSpriteV2(s).w * o.k);
  });
  (fondo.props || []).forEach((p) => {
    const s = SPRITES_CARTAS_V2.props[p.id];
    if (s) { const t = tamanoSpriteV2(s); sombra(p.x, p.y + t.h * p.k - 2, t.w * p.k); }
  });
  c.tex.refresh();
}

// Rayos que giran (blancos; se tiñen con fondo.rayos). Se dibujan a la mitad y se agrandan x2.
function texturaRayosFondoV2(escena) {
  const c = canvasV2(escena, 'cv2_rayos_fondo', 420, 420);
  if (!c) return;
  c.ctx.fillStyle = 'rgba(255,255,255,0.157)';
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2;
    c.ctx.beginPath();
    c.ctx.moveTo(210, 210);
    c.ctx.lineTo(210 + Math.cos(a - 0.07) * 210, 210 + Math.sin(a - 0.07) * 210);
    c.ctx.lineTo(210 + Math.cos(a + 0.07) * 210, 210 + Math.sin(a + 0.07) * 210);
    c.ctx.closePath();
    c.ctx.fill();
  }
  c.tex.refresh();
}

// Dibuja el fondo de la pantalla de cartas a partir de una entrada de FONDOS_CARTAS (genérico: sin if por mapa)
function crearFondoCartasV2(escena, fondo) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const w = escena.scale.width, h = escena.scale.height;
  const clave = 'cv2_fondo_' + claveFondoV2(fondo);
  texturaFondoV2(escena, fondo, clave);
  texturaRayosFondoV2(escena);
  const velo = escena.add.rectangle(w / 2, h / 2, w, h, 0x000000, C.VELO_ALPHA);
  const cont = escena.add.container((w - 960) / 2, (h - 540) / 2).setAlpha(C.FONDO_ALPHA);
  const F = { fondo, cont, props: [], chispas: [] };
  cont.add(escena.add.image(0, 0, clave).setOrigin(0, 0));
  // ventanas que se apagan y prenden (se redibuja 2 veces por segundo)
  if (fondo.edificios) { F.ventanas = escena.add.graphics(); cont.add(F.ventanas); F.ventanasPaso = -1; }
  // líneas horizontales del piso que avanzan (14 por cuadro, en una Graphics)
  F.piso = escena.add.graphics();
  cont.add(F.piso);
  // rayos que giran detrás de la carta dorada o violeta (o de la del medio)
  F.rayos = escena.add.image(480, 244, 'cv2_rayos_fondo').setScale(2).setTint(colorV2(fondo.rayos || '#ffd400'));
  cont.add(F.rayos);
  // objetos del mapa y props (basura y huesos) con su bamboleo
  (fondo.objetos || []).forEach((o) => {
    const s = SPRITES_CARTAS_V2.fondo[o.id];
    if (!s) return;
    const img = escena.add.image(o.x, o.y, texturaIconoV2(escena, { id: 'f_' + o.id, sprite: s }, o.k, true)).setOrigin(0, 1);
    cont.add(img);
    F.props.push({ img, y: o.y, amp: 1.5, vel: 2, fase: o.x });
  });
  (fondo.props || []).forEach((p) => {
    const s = SPRITES_CARTAS_V2.props[p.id];
    if (!s) return;
    const img = escena.add.image(p.x, p.y, texturaIconoV2(escena, { id: 'p_' + p.id, sprite: s }, p.k, true)).setOrigin(0, 0);
    cont.add(img);
    F.props.push({ img, y: p.y, amp: 2, vel: 2.4, fase: p.fase || 0 });
  });
  // chispas que suben (pool fijo)
  const n = capa.limitado ? C.CHISPAS_LIMITADO : C.CHISPAS;
  const cols = fondo.chispas || ['#ffffff'];
  for (let i = 0; i < n; i++) {
    const v = 25 + Math.random() * 45;
    const img = escena.add.image(0, 0, 'cv2_px').setOrigin(0, 0).setTint(colorV2(cols[i % cols.length])).setAlpha(0.86).setScale(v > 50 ? 0.75 : 0.5);
    cont.add(img);
    F.chispas.push({ img, x: Math.random() * 960, y: Math.random() * 540, v, fase: Math.random() * 6.3 });
  }
  capa.raiz.add([velo, cont]);
  capa.fondo = F;
  return cont;
}

function animarFondoV2(capa, t) {
  const F = capa.fondo;
  if (!F) return;
  const hz = 250, H = 540;
  const fondo = F.fondo;
  F.piso.clear();
  const fase = (t * 1.6) % 1;
  for (let k = 0; k < 14; k++) {
    const z = (k + fase) / 14;
    const y = hz + Math.floor(Math.pow(z, 2.2) * (H - hz));
    F.piso.fillStyle(colorV2(k % 2 ? (fondo.piso_hi || fondo.piso) : (fondo.piso_h0 || fondo.piso)), 1);
    F.piso.fillRect(0, y, 960, z > 0.6 ? 2 : 1);
  }
  F.rayos.setRotation(t * 0.6);
  if (F.ventanas) {
    const paso = Math.floor(t * 2);
    if (paso !== F.ventanasPaso) {
      F.ventanasPaso = paso;
      F.ventanas.clear();
      F.ventanas.fillStyle(colorV2(fondo.edificio || '#120a28'), 1);
      fondo.edificios.forEach(([x0, w, h, ven]) => (ven || []).forEach(([vx, vy]) => {
        if ((vx * 7 + vy * 3 + paso) % 11 === 0) F.ventanas.fillRect(x0 + vx, hz - h + vy, 3, 3);
      }));
    }
  }
  F.props.forEach((p) => { p.img.y = p.y + Math.round(Math.sin(t * p.vel + p.fase) * p.amp); });
  F.chispas.forEach((c) => {
    c.img.y = (((c.y - c.v * t) % H) + H) % H;
    c.img.x = c.x + Math.sin(t * 1.5 + c.fase) * 6;
  });
}

// ---------------- Título ----------------

// "¡SUBISTE A NIVEL N!" (degradado amarillo→naranja, sombra rosa, borde negro, girado) y el subtítulo
function crearTituloCartasV2(escena, titulo, subtitulo, colorCss) {
  const capa = escena.capaCartasV2;
  const cont = escena.add.container(452 + (escena.scale.width - 960) / 2, 46).setAngle(-4);
  const t = textoV2(escena, 0, -18, titulo, 'titulo', 32, colorCss || '#ffe14d', { stroke: CV2.TINTA, strokeThickness: 6 }).setOrigin(0.5);
  if (!colorCss) {
    const grad = t.context.createLinearGradient(0, 0, 0, t.height);
    grad.addColorStop(0.2, '#fff078');
    grad.addColorStop(0.9, '#ff6414');
    t.setFill(grad);
  }
  t.setShadow(5, 5, '#c0107a', 0, true, true);
  ajustarTextoV2(t, 900, 16);
  const s = textoV2(escena, 0, 22, subtitulo, 'numeros', 24, '#9ae9ff').setOrigin(0.5);
  s.setShadow(2, 2, CV2.TINTA, 0, false, true);
  ajustarTextoV2(s, 720, 14); // que no choque con la chapita de espacios (arriba a la derecha)
  cont.add([t, s]);
  capa.raiz.add(cont);
  capa.titulo = { cont, t, s };
  return cont;
}

// Cooperativo: "ELIGE: JUGADOR N" en el color del jugador
function tituloCoopCartasV2(escena, texto, colorCss, subtitulo) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.titulo) return;
  const t = capa.titulo.t;
  t.setText(texto);
  t.setFill(colorCss);
  if (subtitulo) capa.titulo.s.setText(subtitulo);
}

// ---------------- Abrir, animar y cerrar ----------------

// Capa nueva (un solo Container raíz: depth 3000 y sin scroll)
function abrirCapaCartasV2(escena) {
  if (escena.capaCartasV2) cerrarCartasV2(escena);
  const raiz = escena.add.container(0, 0).setDepth(3000).setScrollFactor(0);
  escena.capaCartasV2 = {
    raiz, cartas: [], cartasCont: null, tweens: [], t: 0, foco: -1, tFoco: 0,
    limitado: efectosLimitados(escena), halo: null, casilleros: [], fondo: null
  };
  return escena.capaCartasV2;
}

// Después de crear todo: las cartas encima del fondo y todo sin scroll (también lo anidado)
function terminarCapaCartasV2(escena) {
  const capa = escena.capaCartasV2;
  const sinScroll = (o) => {
    if (o.setScrollFactor) o.setScrollFactor(0);
    if (o.list) o.list.forEach(sinScroll);
  };
  sinScroll(capa.raiz);
}

// Lo que no es tween: bamboleo, squash & stretch, parpadeos, efectos, rejilla de la ventana y fondo.
// Se llama al INICIO de GameScene.update (antes del if (this.eligiendo)). Sin cartas: no hace nada.
function actualizarCartasV2(escena, delta) {
  const capa = escena.capaCartasV2;
  if (!capa) return;
  if (!capa.raiz || !capa.raiz.scene) { escena.capaCartasV2 = null; return; }
  const C = CONFIG.CARTAS_V2;
  capa.t += (delta || 16) / 1000;
  const t = capa.t;
  animarFondoV2(capa, t);
  const cuadro = Math.floor(t * C.CUADROS_POR_SEGUNDO) % 8;
  const prendido = Math.floor(t * 6) % 2 === 0;
  const q = {};
  capa.cartas.forEach((carta) => {
    const e = carta.estado;
    // posición: hover (sube, crece, gira y tiembla) y aparición (sube 20 px)
    const tiembla = e.h > 0.05 ? Math.sin(t * 9) : 0;
    carta.raiz.x = carta.x + tiembla * 1.5 * Math.min(1, e.h);
    carta.raiz.y = carta.y - C.HOVER_SUBE * e.h + C.APARECER_SUBE * (1 - e.ap);
    carta.raiz.setScale(1 + (C.HOVER_ESCALA - 1) * e.h);
    carta.raiz.setAngle(carta.giro + C.HOVER_GIRO * e.h + tiembla * C.HOVER_TIEMBLA * Math.min(1, e.h));
    carta.glow.setAlpha(0.75 + 0.25 * Math.min(1, e.h));
    carta.apagada.setAlpha(C.OTRAS_OSCURAS * Phaser.Math.Clamp(e.osc, 0, 1));
    if (carta.brillo) {
      const enFoco = capa.foco === carta.i && e.h > 0.5;
      carta.brillo.setVisible(enFoco);
      if (enFoco) carta.brillo.setFrame(Math.floor((((t - capa.tFoco) * 1000) % C.BRILLO_CADA_MS) / C.BRILLO_CADA_MS * 12));
    }
    if (cuadro !== carta.cuadroVentana) { carta.cuadroVentana = cuadro; carta.ventana.setFrame(cuadro); }
    // ícono: squash & stretch (seno de ~1,1 s) y balanceo de 3 px
    const sq = 0.06 * Math.sin(t * Math.PI * 2 * 1.1) * (1 + e.h);
    carta.partes.forEach((p) => p.cont.setScale(1 + p.sx * sq * p.k, 1 + p.sy * sq));
    carta.icono.y = CV2.VY + carta.icy + Math.sin(t * Math.PI * 2 * 0.9 + carta.i) * 3 - 6 * e.h;
    // parpadeo (scaleY 1 → 0,1 → 1 en 120 ms, cada 2,7 a 3,3 s)
    carta.ojos.forEach((o) => {
      if (!o.parpadea) return;
      o.proximo -= delta || 16;
      if (o.proximo <= 0) { o.proximo = 2700 + Math.random() * 600; o.hasta = 120; }
      if (o.hasta > 0) { o.hasta -= delta || 16; o.g.scaleY = o.hasta > 0 ? 0.1 : 1; }
    });
    // efecto de la carta y extras (dentro de la ventana; se recortan con setCrop)
    carta.fx.forEach((img, k) => {
      q.s = 1; q.a = 1; q.v = true; q.f = null; q.tinte = null; q.ang = 0;
      carta.efecto.cada(q, k, t, carta.icx, carta.icy, carta.tipo);
      aplicarEfectoV2(img, q);
    });
    carta.extra.forEach((x) => {
      q.s = x.img.scaleX; q.a = 1; q.v = true; q.f = null; q.tinte = null; q.ang = 0;
      x.cada(q, t);
      if (x.sinRecorte) { x.img.setPosition(CV2.VX + q.x, CV2.VY + q.y).setAngle(q.ang); return; }
      aplicarEfectoV2(x.img, q);
    });
    if (carta.led && prendido !== carta.ledPrendido) {
      carta.ledPrendido = prendido;
      ledGanaV2(carta.led, carta.ledX, carta.ledY, 13, prendido);
    }
  });
  // franja: el puntito del nivel que se gana parpadea en el casillero marcado
  if (capa.casilleros) {
    capa.casilleros.forEach((c) => {
      if (c.ledGana && c.ledGana.visible && c.ledPrendido !== prendido) {
        c.ledPrendido = prendido;
        ledGanaV2(c.ledGana, 50 + c.e.nivel * 13, 38, 9, prendido);
      }
    });
  }
}

function aplicarEfectoV2(img, q) {
  if (!q.v) { img.setVisible(false); return; }
  img.setScale(q.s).setAlpha(q.a);
  if (q.f !== null) img.setFrame(q.f);
  if (q.tinte !== null) img.setTint(q.tinte);
  img.setPosition(CV2.VX + q.x, CV2.VY + q.y);
  recortarEnVentanaV2(img, q.x, q.y);
}

// Destruye todo lo creado (raíz, tweens y pools) y deja escena.capaCartasV2 = null
function cerrarCartasV2(escena) {
  const capa = escena.capaCartasV2;
  if (!capa) return;
  capa.tweens.forEach((tw) => { if (tw) tw.stop(); });
  capa.tweens = [];
  capa.cartas.forEach((c) => escena.tweens.killTweensOf(c.estado));
  if (capa.raiz && capa.raiz.scene) capa.raiz.destroy();
  capa.cartas = [];
  capa.casilleros = [];
  capa.fondo = null;
  capa.halo = null;
  escena.capaCartasV2 = null;
}

// Abre la pantalla de cartas v2 completa (la llama GameScene.mostrarCartasPerro).
// datos = this.datosCartasV2 (ya calculado con el perro que elige).
function mostrarCartasV2(escena, opciones, datos) {
  crearTexturasCartasV2(escena);
  const capa = abrirCapaCartasV2(escena);
  crearFondoCartasV2(escena, FONDOS_CARTAS.barrio); // v0.68: FONDOS_CARTAS[mapaId] || FONDOS_CARTAS.barrio
  // rayos del fondo detrás de la carta de fusión/evolución (si hay), si no detrás de la del medio
  const pos = posicionesCartasV2(opciones.length, escena.scale.width);
  const dorada = opciones.findIndex((o) => o.fusion || o.evolucion);
  const centro = pos[dorada >= 0 ? dorada : Math.floor((pos.length - 1) / 2)];
  capa.fondo.rayos.setPosition(centro.x - (escena.scale.width - 960) / 2, centro.y - 40);
  crearTituloCartasV2(escena, datos.titulo, datos.subtitulo);
  capa.cartasCont = escena.add.container(0, 0);
  capa.raiz.add(capa.cartasCont);
  opciones.forEach((op, i) => crearCartaV2(escena, op, i, pos[i].x, pos[i].y, pos[i].giro, datos.cartas[i]));
  crearFranjaEquipoV2(escena, datos.equipo);
  terminarCapaCartasV2(escena);
  return { raiz: capa.raiz, posiciones: pos };
}
