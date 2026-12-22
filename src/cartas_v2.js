// ===============================================================
//  CARTAS DE NIVEL (v0.74: estilo Noche mojada)
//
//  Solo es el ASPECTO de la pantalla de subir de nivel (GameScene.mostrarCartasPerro). Las reglas
//  (qué cartas salen, las teclas 1/2/3, el turno de J1/J2 y lo que hace cada una) siguen en
//  GameScene y src/coop.js.
//
//  Cada carta es una calle mojada de noche: su dibujo está parado bajo un farol del color de su
//  tipo (ataque, mejora, fusión, evolución). Los dibujos salen de src/iconos_cartas.js y los
//  números, de las funciones reales del juego. Una carta nueva del juego se ve bien sin tocar
//  este archivo: si no tiene dibujo o grito propio, usa los de respaldo (src/cartas_v2_datos.js).
//
//  PARTE A: datos de cada carta y tiempos (sin Phaser).
//  PARTE B: dibujo: texturas (una vez por sesión), carta, franja "Tu equipo", fondo y título.
//  PARTE C: sonidos, entrada y animación al elegir.
//  PARTE D: la mascota.
//
//  Números de diseño: CONFIG.CARTAS_V2 (src/config.js).
// ===============================================================

// ===============================================================
//  PARTE A — datos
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

// Grito, raza y dibujos de la carta. Lo que no tenga sale del respaldo de su tipo
function defCartaV2(op) {
  const tipo = tipoCartaV2(op);
  const id = idCartaV2(op);
  const d = Object.assign({}, CARTAS_V2_DEFECTO[tipo] || CARTAS_V2_DEFECTO.mejora, CARTAS_V2_DEF[id] || {}, { tipo, id });
  let instinto = id;
  let objeto = null;
  if (tipo === 'fusion') { instinto = op.fusion.instinto; objeto = op.fusion.objeto; }
  if (tipo === 'evolucion') {
    const c = (CONFIG.ATAQUES.EVOLUCIONES || {})[id] || {};
    instinto = c.INSTINTO || id;
    objeto = c.OBJETO || null;
    const raza = RAZAS.find((r) => r.id === c.RAZA);
    d.raza = raza ? raza.nombre : (c.RAZA || '');
  }
  d.iconoInstinto = { id: instinto, sprite: spriteInstintoV2(instinto) };
  d.iconoObjeto = objeto ? { id: objeto, sprite: SPRITES_OBJETOS[objeto] || CARTAS_V2_ICONO_GENERICO } : null;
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
      case 'perroMojado': filas = [uno('Latigazos', String(1 + E.OLAS_EXTRA)), uno('Los extra', pct(E.DANO) + ' del daño'), uno('Por derrota', '+' + E.ARRUGAS_POR_DERROTA + ' arrugas')]; break;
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
  // v0.67: textos que suben al elegir (con el perro que elige, antes de aplicar la carta)
  const mejora = !op.fusion && !op.evolucion && typeof textoMejoraInstinto === 'function' ? textoMejoraInstinto(escena, op.id) : '';
  const lineas = lineasSubenV2(mejora, filas);
  return { tipo: def.tipo, id: def.id, def, nombre, frase, filas, leds, textoJuego, lineas, nuevo: !op.fusion && !op.evolucion && leds.actual === 0 };
}

// Centro de cada carta (1, 2 o 3 cartas en fila)
function posicionesCartasV2(n, w) {
  const C = CONFIG.CARTAS_V2;
  return Array.from({ length: n }, (_, i) => ({ x: w / 2 + (i - (n - 1) / 2) * C.PASO, y: C.CENTRO_Y }));
}

// ---------------- Curvas y tiempos ----------------
// Las curvas valen 0 en 0 y 1 en 1.
function outBackV2(x, s) {
  const k = s === undefined ? 1.70158 : s;
  const y = x - 1;
  return 1 + y * y * ((k + 1) * y + k);
}
function inCubicV2(x) { return x * x * x; }
// 0..1 entre a y b
function triV2(t, a, b) {
  if (b <= a) return t >= b ? 1 : 0;
  return Math.max(0, Math.min(1, (t - a) / (b - a)));
}

// Tiempos de la entrada en ms (n cartas; encadenada = entrada corta)
function lineaTiempoIntroV2(n, encadenada) {
  const C = CONFIG.CARTAS_V2;
  const f = encadenada ? C.INTRO_ENCADENADA : 1;
  return {
    factor: f,
    titulo: C.INTRO_TITULO_MS * f,
    franja: [C.INTRO_FRANJA_INICIO_MS * f, C.INTRO_FRANJA_MS * f],
    cartas: Array.from({ length: n }, (_, i) => ({ inicio: (C.INTRO_CARTA_INICIO_MS + C.INTRO_CARTA_ENTRE_MS * i) * f, dura: C.INTRO_CARTA_CAIDA_MS * f }))
  };
}

// Tiempos de la elección en ms desde el clic (T0 = 0). encadena = quedan cartas por abrir.
function lineaTiempoElegirV2(encadena) {
  const C = CONFIG.CARTAS_V2;
  return {
    anticipacion: C.ANTICIPACION_MS,
    reanudar: C.REANUDAR_MS,
    siguiente: encadena ? Math.max(C.REANUDAR_MS, C.ENCADENADA_MS) : C.REANUDAR_MS, // cuándo corre el final de elegirCarta
    fin: C.ELEGIR_MS
  };
}

// Colores de los pedazos: los del tipo (c, c2, fondo, blanco) y hasta 4 del ícono
function coloresPiezasV2(tipo, sprite) {
  const T = CARTAS_V2_TIPOS[tipo] || CARTAS_V2_TIPOS.mejora;
  const cols = [colorV2(T.c), colorV2(T.c2), 0x1b2148, 0xf6ead2];
  const delIcono = sprite && sprite.colores ? Object.keys(sprite.colores).map((k) => sprite.colores[k]) : [];
  delIcono.filter((c) => typeof c === 'number' && cols.indexOf(c) < 0).slice(0, 4).forEach((c) => cols.push(c));
  return cols;
}

// Líneas cortas que suben de la franja al elegir ("+5 daño", "+20 px"): de textoMejoraInstinto
// (instintos) o de las filas de la carta (fusiones, evoluciones). Máximo TEXTOS_SUBEN.MAX.
function lineasSubenV2(textoJuego, filas) {
  const max = CONFIG.CARTAS_V2.TEXTOS_SUBEN.MAX;
  if (textoJuego) {
    return String(textoJuego).split(/,\s*|\s+y\s+/).map((s) => s.trim()).filter((s) => s.length).slice(0, max);
  }
  return (filas || []).slice(0, max).map((f) => f.etiqueta + ' ' + f.despues);
}

// ===============================================================
//  PARTE B — Phaser
// ===============================================================

// Medidas de la carta, desde su centro. El cuerpo mide CONFIG.CARTAS_V2.ANCHO x ALTO (236 x 340)
const CV2 = {
  HW: 118, HH: 170,                      // medio cuerpo
  VX: -114, VY: -166, VW: 228, VH: 132,  // escena de arriba: esquina, ancho y alto
  PISO: 112,                             // dónde pisa el dibujo dentro de la escena
  MARGEN: 14,                            // aire de la textura del cuerpo (sombra)
  TX: -106, TW: 212                      // textos: borde izquierdo y ancho
};

function colorV2(css) {
  return parseInt(String(css).replace('#', ''), 16);
}

function rgbaV2(css, a) {
  const c = colorV2(css);
  return 'rgba(' + ((c >> 16) & 255) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ',' + a + ')';
}

function mezclaV2(a, b, k) {
  const ca = colorV2(a), cb = colorV2(b);
  const c = (s) => Math.round(((ca >> s) & 255) + ((((cb >> s) & 255) - ((ca >> s) & 255)) * k));
  return 'rgb(' + c(16) + ',' + c(8) + ',' + c(0) + ')';
}

// Generador de números al azar con semilla (lluvia y manchas de luz; también lo usa src/luces.js)
function azarV2(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Textura de canvas nueva (o null si ya existe). lineal !== false: se agranda sin dentarse
function canvasV2(escena, clave, w, h, lineal) {
  if (escena.textures.exists(clave)) return null;
  const tex = escena.textures.createCanvas(clave, w, h);
  if (lineal !== false) tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  const ctx = tex.getContext();
  ctx.imageSmoothingEnabled = false;
  return { tex, ctx };
}

// Un dibujo { colores, cuadros } como cuadrícula de colores (null = transparente)
function cuadriculaV2(sprite) {
  return sprite.cuadros[0].map((fila) => Array.from(fila, (letra) => {
    if (letra === '.' || letra === ' ') return null;
    const c = sprite.colores[letra];
    return c !== undefined ? c : (typeof COLORES_COMUNES !== 'undefined' && COLORES_COMUNES[letra] !== undefined ? COLORES_COMUNES[letra] : null);
  }));
}

// Duplica el tamaño redondeando los escalones (Scale2x): los objetos de 16x16 no se ven a bloques
function suavizarV2(m) {
  const en = (x, y) => (m[y] === undefined || m[y][x] === undefined ? null : m[y][x]);
  const r = [];
  m.forEach((fila, y) => {
    const a = [], b = [];
    fila.forEach((p, x) => {
      const n = en(x, y - 1), s = en(x, y + 1), o = en(x - 1, y), e = en(x + 1, y);
      a.push(o === n && o !== s && n !== e ? n : p, n === e && n !== o && e !== s ? e : p);
      b.push(o === s && o !== n && s !== e ? s : p, s === e && s !== o && e !== n ? e : p);
    });
    r.push(a, b);
  });
  return r;
}

// Dibujo de un instinto (48x48, src/iconos_cartas.js) u objeto (16x16, suavizado).
// lado = tamaño aproximado en px; la escala siempre es entera, así no se deforma.
function texturaIconoV2(escena, icono, lado, objeto) {
  const clave = (objeto ? 'cv2_ob_' : 'cv2_ic_') + icono.id + '_' + lado;
  if (escena.textures.exists(clave)) return clave;
  let m = cuadriculaV2(icono.sprite);
  if (m.length <= 16 && lado > 16) m = suavizarV2(m);
  const k = Math.max(1, Math.round(lado / m.length));
  const c = canvasV2(escena, clave, m[0].length * k, m.length * k);
  m.forEach((fila, y) => fila.forEach((col, x) => {
    if (col === null) return;
    c.ctx.fillStyle = '#' + col.toString(16).padStart(6, '0');
    c.ctx.fillRect(x * k, y * k, k, k);
  }));
  c.tex.refresh();
  return clave;
}

function spriteInstintoV2(id) {
  return ICONOS_CARTAS[id] || SPRITES_INSTINTOS[id] || CARTAS_V2_ICONO_GENERICO;
}

// Dibujo chico (48 px) de un instinto: franja "Tu equipo" y menú de pausa
function claveInstintoV2(escena, id) {
  return texturaIconoV2(escena, { id, sprite: spriteInstintoV2(id) }, 48);
}

// Cuerpo de la carta: sombra, borde fino y panel oscuro que se aclara un poco hacia arriba
function texturaCuerpoV2(escena, tipo) {
  const W = CV2.HW * 2, H = CV2.HH * 2, M = CV2.MARGEN;
  const c = canvasV2(escena, 'cv2_cuerpo_' + tipo, W + M * 2, H + M * 2);
  if (!c) return;
  const ctx = c.ctx;
  const T = CARTAS_V2_TIPOS[tipo];
  ctx.fillStyle = 'rgba(4,5,16,0.55)';
  ctx.fillRect(M - 3, M + 4, W + 6, H + 8);
  ctx.fillStyle = '#0b0d20';
  ctx.fillRect(M - 3, M - 3, W + 6, H + 6);
  ctx.fillStyle = mezclaV2('#4a568f', T.c, 0.22);
  ctx.fillRect(M, M, W, H);
  for (let y = 0; y < H - 4; y += 4) {
    ctx.fillStyle = mezclaV2('#1b2148', '#10142c', Math.min(1, Math.max(0, (y - 120) / 150)));
    ctx.fillRect(M + 2, M + 2 + y, W - 4, 4);
  }
  // la luz de la escena se derrama sobre el panel
  for (let k = 0; k < 7; k++) {
    ctx.fillStyle = rgbaV2(T.c, 0.13 - k * 0.018);
    ctx.fillRect(M + 2, M + 2 + CV2.VH + 2 + k * 4, W - 4, 4);
  }
  ctx.fillStyle = T.c;
  ctx.fillRect(M + 2, M + 2 + CV2.VH, W - 4, 2);
  c.tex.refresh();
}

// Escena de arriba: una calle mojada de noche, con un farol del color del tipo. 8 cuadros de llovizna.
// Se dibuja en bloques de 2 px, como el resto del juego.
function texturaVentanaV2(escena, tipo) {
  const W = CV2.VW, H = CV2.VH, N = 8, B = 2;
  const c = canvasV2(escena, 'cv2_ventana_' + tipo, W * N, H, false);
  if (!c) return;
  const ctx = c.ctx;
  const T = CARTAS_V2_TIPOS[tipo];
  const hz = 88;
  const azar = azarV2(41 + tipo.length * 7);
  const base = document.createElement('canvas');
  base.width = W; base.height = H;
  const b = base.getContext('2d');
  const trama = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < H; y += B) {
    for (let x = 0; x < W; x += B) {
      const piso = y >= hz;
      // cono de luz: nace arriba al centro y se abre hasta el piso
      const abre = 16 + (piso ? hz + (y - hz) * 1.3 : y) * 0.72;
      const lejos = Math.abs(x + 1 - W / 2) / abre;
      let luz = Math.max(0, 1 - lejos * lejos) * (piso ? 0.8 - (y - hz) / 110 : 0.62 - y / 380);
      // charco de luz donde pisa el dibujo
      const dx = (x - W / 2) / 74, dy = (y - CV2.PISO) / 13;
      luz += Math.max(0, 1 - dx * dx - dy * dy) * 0.34;
      const pasos = 9;
      const v = Math.min(pasos, Math.floor(luz * pasos + (trama[((y / B) % 4) * 4 + (x / B) % 4] + 0.5) / 16));
      const fondo = piso ? '#0d1230' : (y > hz - 22 ? '#1a2150' : '#121738');
      b.fillStyle = mezclaV2(fondo, T.c, v / pasos * 0.72);
      b.fillRect(x, y, B, B);
    }
  }
  // edificios al fondo con alguna ventana prendida
  for (let x = 0; x < W;) {
    const w = 18 + Math.floor(azar() * 12) * 2, h = 26 + Math.floor(azar() * 20) * 2;
    b.fillStyle = 'rgba(9,11,30,0.5)';
    b.fillRect(x, hz - h, w - 4, h);
    for (let vy = hz - h + 6; vy < hz - 8; vy += 10) {
      for (let vx = x + 4; vx < x + w - 10; vx += 8) {
        if (azar() > 0.26) continue;
        b.fillStyle = azar() > 0.4 ? 'rgba(255,190,104,0.6)' : 'rgba(150,196,255,0.45)';
        b.fillRect(vx, vy, 4, 4);
      }
    }
    x += w;
  }
  b.fillStyle = rgbaV2(T.c, 0.5);
  b.fillRect(0, hz, W, 2);
  // reflejos en el piso mojado
  for (let k = 0; k < 26; k++) {
    const x = Math.floor(azar() * W / 2) * 2, y = hz + 4 + Math.floor(azar() * 18) * 2;
    b.fillStyle = azar() > 0.5 ? rgbaV2(T.c, 0.28) : 'rgba(190,206,255,0.12)';
    b.fillRect(x, y, 6 + Math.floor(azar() * 9) * 2, 2);
  }
  const gotas = [];
  for (let k = 0; k < 20; k++) gotas.push([Math.floor(azar() * W / 2) * 2, Math.floor(azar() * H), 6 + Math.floor(azar() * 3) * 2]);
  for (let f = 0; f < N; f++) {
    ctx.drawImage(base, f * W, 0);
    ctx.save();
    ctx.beginPath(); ctx.rect(f * W, 0, W, H); ctx.clip();
    ctx.fillStyle = 'rgba(205,220,255,0.3)';
    gotas.forEach(([x, y, l]) => ctx.fillRect(f * W + x, (y + f * H / N) % H - l, 2, l));
    ctx.restore();
    c.tex.add(f, 0, f * W, 0, W, H);
  }
  c.tex.refresh();
}

// Texturas que comparten todas las cartas
function texturasComunesV2(escena) {
  let c;
  // resplandor alrededor de la carta (blanco; se tiñe)
  const W = CV2.HW * 2, H = CV2.HH * 2;
  if ((c = canvasV2(escena, 'cv2_glow', W + 80, H + 80))) {
    c.ctx.shadowColor = 'rgba(255,255,255,0.85)';
    c.ctx.shadowBlur = 26;
    c.ctx.shadowOffsetX = 2000;
    c.ctx.fillStyle = '#ffffff';
    c.ctx.fillRect(40 - 2000, 40, W, H);
    c.tex.refresh();
  }
  // tecla con el número
  if ((c = canvasV2(escena, 'cv2_tecla', 24, 25))) {
    c.ctx.fillStyle = '#0b0d20'; c.ctx.fillRect(0, 0, 24, 25);
    c.ctx.fillStyle = '#8d7f9e'; c.ctx.fillRect(2, 2, 20, 21);
    c.ctx.fillStyle = '#f6ead2'; c.ctx.fillRect(2, 2, 20, 18);
    c.tex.refresh();
  }
  if ((c = canvasV2(escena, 'cv2_px1', 1, 1))) { c.ctx.fillStyle = '#ffffff'; c.ctx.fillRect(0, 0, 1, 1); c.tex.refresh(); }
  // estrellita (cruz con centro)
  if ((c = canvasV2(escena, 'cv2_fx_estrella', 9, 9))) {
    c.ctx.fillStyle = '#ffffff';
    c.ctx.fillRect(0, 4, 9, 1); c.ctx.fillRect(4, 0, 1, 9); c.ctx.fillRect(3, 3, 3, 3);
    c.tex.refresh();
  }
}

// Todas las texturas de las cartas, una vez por sesión (los dibujos se hacen cuando salen)
function crearTexturasCartasV2(escena) {
  if (escena.textures.exists('cv2_listo')) return;
  Object.keys(CARTAS_V2_TIPOS).forEach((tipo) => {
    texturaCuerpoV2(escena, tipo);
    texturaVentanaV2(escena, tipo);
  });
  texturasComunesV2(escena);
  escena.textures.createCanvas('cv2_listo', 1, 1);
}

// ---------------- Textos ----------------

// fuente: FUENTE (normal; se agranda sola x1,2, src/estilo.js) o FUENTE_TITULO
function textoV2(escena, x, y, texto, fuente, tam, color, extra) {
  return textoNitido(escena.add.text(x, y, texto, Object.assign({ fontFamily: fuente, fontSize: tam + 'px', color }, extra || {})));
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

// Etiqueta: texto corto sobre un cuadrito. lado = 0 crece a la derecha, 1 a la izquierda. (x, y) = esquina de arriba
function etiquetaV2(escena, x, y, texto, lado, color, fondo) {
  const t = textoV2(escena, 0, 0, texto, FUENTE_TITULO, 11, color);
  const w = Math.ceil(t.width) + 12, h = 20;
  const x0 = lado ? x - w : x;
  const g = escena.add.graphics();
  g.fillStyle(NOCHE_UI.tinta, 0.92).fillRect(x0, y, w, h);
  if (fondo !== undefined) g.fillStyle(fondo, 1).fillRect(x0 + 2, y + 2, w - 4, h - 4);
  t.setOrigin(0, 0.5).setPosition(x0 + 6, y + h / 2 - 1);
  return [g, t];
}

// ---------------- La carta ----------------

// Barritas de nivel. saltar = la que parpadea (la dibuja nivelGanaV2), o -1
function nivelesV2(g, x, y, total, tiene, w, h, paso, color, saltar) {
  for (let i = 0; i < total; i++) {
    if (i === saltar) continue;
    g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x + i * paso - 1, y - 1, w + 2, h + 2);
    g.fillStyle(i < tiene ? color : 0x303a70, 1).fillRect(x + i * paso, y, w, h);
    if (i < tiene) g.fillStyle(0xffffff, 0.35).fillRect(x + i * paso, y, w, 2);
  }
}

// La barrita del nivel que se gana: parpadea entre ámbar y crema
function nivelGanaV2(g, x, y, w, h, prendido) {
  g.clear();
  g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y - 2, w + 4, h + 4);
  g.fillStyle(prendido ? 0xfff1cf : NOCHE_UI.ambar, 1).fillRect(x - (prendido ? 1 : 0), y - (prendido ? 1 : 0), w + (prendido ? 2 : 0), h + (prendido ? 2 : 0));
}

function flechaV2(g, x, y, ancho, alto, color) {
  g.fillStyle(color, 1);
  g.fillRect(x, y - 1, ancho - 5, 2);
  g.fillTriangle(x + ancho - 6, y - alto / 2, x + ancho, y, x + ancho - 6, y + alto / 2);
}

// El dibujo parado en la calle mojada: sombra, reflejo e imagen. (x) = centro en la escena
function dibujoEnCalleV2(escena, carta, clave, x, escala) {
  const px = CV2.VX + x, py = CV2.VY + CV2.PISO - (carta.tipo === 'evolucion' ? 10 : 0); // deja sitio a "Solo <raza>"
  const img = escena.add.image(px, py + 4, clave).setOrigin(0.5, 1).setScale(escala);
  const reflejo = escena.add.image(px, py + 2, clave).setOrigin(0.5, 0).setScale(escala).setFlipY(true).setAlpha(0.2);
  reflejo.setCrop(0, reflejo.height - (CV2.VY + CV2.VH - py - 2) / escala, reflejo.width, (CV2.VY + CV2.VH - py - 2) / escala);
  // con setFlipY el recorte se mide desde abajo del dibujo original
  const sombra = escena.add.ellipse(px, py + 2, img.displayWidth * 0.78, 9, 0x05060f, 0.55);
  carta.raiz.add([reflejo, sombra, img]);
  carta.dibujos.push({ img, y: py + 4, escala });
}

// Crea una carta. op = opción del juego; datos = datosCartaV2 (calculado con el perro que elige).
// Todo en coordenadas desde el centro del cuerpo.
function crearCartaV2(escena, op, i, cx, cy, datos) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const tipo = datos.tipo;
  const T = CARTAS_V2_TIPOS[tipo];
  const def = datos.def;
  const col = colorV2(T.c);
  const especial = tipo === 'fusion' || tipo === 'evolucion';
  const raiz = escena.add.container(cx, cy);
  // estado: h = elegida, osc = apagada, ap = aparecer, iy = caída de la entrada, qx / qy = aplastarse al elegir.
  // lista = ya llegó a su lugar (se puede elegir)
  const carta = { raiz, i, op, tipo, datos, x: cx, y: cy, especial, estado: { h: 0, osc: 0, ap: 0, iy: 0, qx: 1, qy: 1 }, dibujos: [], chispas: [], lista: false, cae: false };

  // 1. resplandor, cuerpo y escena
  carta.glow = escena.add.image(0, 0, 'cv2_glow').setTint(especial ? col : NOCHE_UI.ambar).setAlpha(0);
  carta.ventana = escena.add.image(CV2.VX, CV2.VY, 'cv2_ventana_' + tipo, 0).setOrigin(0, 0);
  carta.cuadroVentana = 0;
  raiz.add([carta.glow, escena.add.image(0, 0, 'cv2_cuerpo_' + tipo), carta.ventana]);

  // 2. el dibujo: uno, o instinto + objeto en fusiones y evoluciones
  if (def.iconoObjeto) {
    dibujoEnCalleV2(escena, carta, texturaIconoV2(escena, def.iconoInstinto, 96), 64, 0.84);
    dibujoEnCalleV2(escena, carta, texturaIconoV2(escena, def.iconoObjeto, 96, true), 166, 0.76);
    const mas = escena.add.graphics();
    const mx = CV2.VX + 116, my = CV2.VY + 74;
    mas.fillStyle(NOCHE_UI.tinta, 1).fillRect(mx - 11, my - 5, 22, 10).fillRect(mx - 5, my - 11, 10, 22);
    mas.fillStyle(0xf6ead2, 1).fillRect(mx - 9, my - 3, 18, 6).fillRect(mx - 3, my - 9, 6, 18);
    raiz.add(mas);
  } else {
    dibujoEnCalleV2(escena, carta, texturaIconoV2(escena, def.iconoInstinto, 96), CV2.VW / 2, 1);
  }
  // fusiones y evoluciones: chispas que suben
  if (especial && !capa.limitado) {
    for (let k = 0; k < C.CHISPAS_ESPECIAL; k++) {
      const img = escena.add.image(0, 0, 'cv2_fx_estrella').setTint(k % 2 ? 0xffffff : col);
      raiz.add(img);
      carta.chispas.push({ img, x: CV2.VX + 16 + (k + 0.5) * (CV2.VW - 32) / C.CHISPAS_ESPECIAL, fase: k * 0.37 });
    }
  }

  // 3. tecla (solo en PC), etiquetas y grito
  const conTecla = !modoTactil();
  if (conTecla) {
    raiz.add([escena.add.image(CV2.VX + 6, CV2.VY + 6, 'cv2_tecla').setOrigin(0, 0),
      textoV2(escena, CV2.VX + 18, CV2.VY + 16, String(i + 1), FUENTE_TITULO, 13, '#1b1430').setOrigin(0.5)]);
  }
  raiz.add(etiquetaV2(escena, CV2.VX + CV2.VW - 6, CV2.VY + 6, T.etiqueta, 1, T.c));
  if (datos.nuevo) raiz.add(etiquetaV2(escena, CV2.VX + (conTecla ? 34 : 6), CV2.VY + 6, 'Nuevo', 0, NOCHE_UI.oscuro, NOCHE_UI.ambar));
  if (tipo === 'evolucion' && def.raza) raiz.add(etiquetaV2(escena, CV2.VX + 6, CV2.VY + CV2.VH - 21, 'Solo ' + def.raza, 0, NOCHE_UI.texto));
  carta.grito = textoV2(escena, 62, -58, def.onom, FUENTE_TITULO, 17, '#ffe6a8', { stroke: '#2a1208', strokeThickness: 6 }).setOrigin(0.5).setAngle(-7).setAlpha(0);
  if (carta.grito.width > 180) carta.grito.setFontSize(13);
  carta.grito.x = Math.min(62, CV2.HW - 6 - carta.grito.width / 2);
  raiz.add(carta.grito);

  // 4. nombre, frase completa y números
  const g = escena.add.graphics();
  raiz.add(g);
  const nombre = textoV2(escena, CV2.TX, -26, datos.nombre || '', FUENTE_TITULO, 17, NOCHE_UI.titulo);
  ajustarTextoV2(nombre, CV2.TW, 10);
  const filas = datos.filas;
  const L = datos.leds;
  const y0 = -26 + nombre.height + 1;
  const y1 = L.requisitos ? 122 : 138; // donde empieza la parte de abajo
  const frase = textoV2(escena, CV2.TX, y0, datos.frase || '', FUENTE, 14, '#ccd2f0', { wordWrap: { width: CV2.TW }, lineSpacing: -3 });
  // si no cabe junto a los números, la letra baja un poco: nunca se corta con "..."
  const pasoMin = 17;
  let tam = parseInt(frase.style.fontSize, 10);
  while (y0 + frase.height + 6 + filas.length * pasoMin > y1 && tam > 12) frase.setFontSize(--tam);
  raiz.add([nombre, frase]);
  const yy = y0 + frase.height + 5;
  if (filas.length) {
    const paso = Math.min(24, (y1 - yy) / filas.length);
    filas.forEach((f, k) => {
      const y = yy + k * paso;
      const my = y + paso / 2;
      const xr = CV2.TX + CV2.TW;
      g.fillStyle(0x36407a, 1).fillRect(CV2.TX, Math.round(y), CV2.TW, 1);
      const nueva = f.antes !== null && f.antes !== undefined;
      const d = textoV2(escena, xr, my, String(f.despues), FUENTE, 15, nueva ? '#8dffb0' : '#ffffff').setOrigin(1, 0.5);
      const e = textoV2(escena, CV2.TX, my, f.etiqueta, FUENTE, 13, NOCHE_UI.suave).setOrigin(0, 0.5);
      let ancho = d.width;
      raiz.add([e, d]);
      if (nueva) {
        const ax = xr - d.width - 6;
        flechaV2(g, ax - 14, my, 14, 9, NOCHE_UI.ambar);
        const a = textoV2(escena, ax - 19, my, String(f.antes), FUENTE, 13, '#8f98c6').setOrigin(1, 0.5);
        raiz.add(a);
        ancho += 25 + a.width;
      }
      ajustarTextoV2(e, CV2.TW - ancho - 8, 10);
    });
  } else if (datos.textoJuego) {
    raiz.add(textoV2(escena, CV2.TX, yy + 2, datos.textoJuego, FUENTE, 14, NOCHE_UI.titulo, { wordWrap: { width: CV2.TW }, lineSpacing: -3 }));
  }

  // 5. abajo: nivel (instintos) o lo que la desbloqueó (fusiones y evoluciones)
  g.fillStyle(0x0b0d20, 0.75).fillRect(-CV2.HW + 2, y1 + 2, CV2.HW * 2 - 4, CV2.HH - 4 - y1);
  if (L.requisitos) {
    L.requisitos.slice(0, 2).forEach((r, k) => {
      const y = y1 + 14 + k * 19;
      const n = textoV2(escena, CV2.TX, y, r.nombre, FUENTE, 13, NOCHE_UI.texto).setOrigin(0, 0.5);
      nivelesV2(g, CV2.TX + CV2.TW - r.max * 15 + 3, y - 3, r.max, r.tiene, 12, 7, 15, col, -1);
      raiz.add(ajustarTextoV2(n, CV2.TW - r.max * 15 - 8, 10));
    });
  } else {
    const y = y1 + 16;
    const sube = L.actual < L.max;
    raiz.add(textoV2(escena, CV2.TX, y, 'Nivel ' + Math.min(L.max, L.actual + 1), FUENTE, 14, NOCHE_UI.texto).setOrigin(0, 0.5));
    const x = CV2.TX + CV2.TW - L.max * 28 + 4;
    nivelesV2(g, x, y - 4, L.max, L.actual, 24, 9, 28, col, sube ? L.actual : -1);
    if (sube) {
      carta.led = escena.add.graphics();
      carta.ledX = x + L.actual * 28;
      carta.ledY = y - 4;
      carta.ledPrendido = null;
      raiz.add(carta.led);
    }
  }

  // 6. borde ámbar de la elegida, velo de las otras y destello
  const W = CV2.HW * 2, H = CV2.HH * 2;
  carta.borde = escena.add.graphics().lineStyle(4, especial ? col : NOCHE_UI.ambar, 1).strokeRect(-CV2.HW, -CV2.HH, W, H).setAlpha(0);
  carta.apagada = escena.add.rectangle(0, 0, W + 6, H + 6, NOCHE_UI.tinta).setAlpha(0);
  carta.flash = escena.add.rectangle(0, 0, W, H, 0xffe6b8).setAlpha(0);
  raiz.add([carta.borde, carta.apagada, carta.flash]);

  // zona del mouse (en celular el toque elige directo)
  carta.zona = escena.add.zone(0, 0, W, H).setInteractive({ useHandCursor: true });
  raiz.add(carta.zona);
  if (!modoTactil()) {
    carta.zona.on('pointerover', () => {
      if (!carta.lista || escena.animandoEleccionV2) return; // todavía entrando, o ya se eligió
      sonidoCartaV2(escena, 'hover');
      if (escena.coop) {
        if (escena.eligeJ2) return; // el mouse es de J1
        escena.cartaSeleccion = i;
        moverSeleccionCartasV2(escena, i);
        return;
      }
      enfocarCartaV2(escena, i);
    });
    carta.zona.on('pointerout', () => { if (!escena.coop && !escena.animandoEleccionV2) desenfocarCartaV2(escena); });
  }
  carta.zona.on('pointerdown', () => escena.tocarCarta(i));

  raiz.setAlpha(0); // cómo aparece lo decide introCartasV2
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
  carta.tweenHover = escena.tweens.add(Object.assign({ targets: carta.estado, duration: CONFIG.CARTAS_V2.HOVER_MS, ease: 'Quad.easeOut' }, valores));
  capa.tweens.push(carta.tweenHover);
}

function enfocarCartaV2(escena, i) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.cartas[i]) return;
  if (capa.foco === i) return;
  capa.foco = i;
  capa.cartas.forEach((c, j) => tweenEstadoV2(escena, c, { h: j === i ? 1 : 0, osc: j === i ? 0 : 1 }));
  capa.cartasCont.bringToTop(capa.cartas[i].raiz);
  marcarEquipoV2(escena, capa.cartas[i]);
  reaccionHoverMascotaV2(escena); // la mascota salta un poquito y a veces pregunta
}

function desenfocarCartaV2(escena) {
  const capa = escena.capaCartasV2;
  if (!capa || capa.foco < 0) return;
  capa.foco = -1;
  capa.cartas.forEach((c) => tweenEstadoV2(escena, c, { h: 0, osc: 0 }));
  marcarEquipoV2(escena, null);
}

// Cooperativo: el borde del jugador y el foco pasan a la carta i
function moverSeleccionCartasV2(escena, i) {
  const capa = escena.capaCartasV2;
  if (!capa) return;
  desenfocarCartaV2(escena);
  enfocarCartaV2(escena, i);
  if (capa.halo && capa.cartas[i]) capa.cartas[i].raiz.add(capa.halo);
}

// Borde grueso del color del jugador alrededor de la carta seleccionada (cooperativo)
function crearHaloCoopV2(escena, color) {
  const capa = escena.capaCartasV2;
  const g = escena.add.graphics();
  g.lineStyle(5, color, 1).strokeRect(-CV2.HW - 6, -CV2.HH - 6, CV2.HW * 2 + 12, CV2.HH * 2 + 12);
  g.setScrollFactor(0);
  capa.halo = g;
  return g;
}

// ---------------- Franja "Tu equipo" ----------------

const CASILLA_NIVEL_V2 = { X: 50, Y: 36, W: 10, H: 6, PASO: 13 }; // barritas de nivel de cada casillero

function dibujarCasilleroV2(c, marcado) {
  const g = c.g;
  const T = CARTAS_V2_TIPOS[c.e.tipo] || CARTAS_V2_TIPOS.mejora;
  const N = CASILLA_NIVEL_V2;
  g.clear();
  panelNoche(g, 0, 0, CONFIG.CARTAS_V2.EQUIPO_CASILLERO, 50, marcado);
  g.fillStyle(marcado ? NOCHE_UI.panelClaro : NOCHE_UI.panel, 1).fillRect(2, 2, 44, 46);
  if (c.flecha) c.flecha.setVisible(marcado);
  if (c.leds) {
    c.leds.clear();
    const conNivel = c.e.nivel !== null && c.e.nivel !== undefined;
    const max = CONFIG.INSTINTO_NIVEL_MAX;
    nivelesV2(c.leds, N.X, N.Y, max, conNivel ? c.e.nivel : max, N.W, N.H, N.PASO, colorV2(T.c), -1);
  }
  c.marcado = marcado;
}

function crearFranjaEquipoV2(escena, equipo) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const x0 = 138, y0 = 470, ancho = 784, alto = 62;
  const cont = escena.add.container(0, 0);
  const g = escena.add.graphics();
  panelNoche(g, x0, y0, ancho, alto, false, 0.94);
  cont.add([g].concat(etiquetaV2(escena, x0 + 8, y0 - 14, 'Tu equipo', 0, NOCHE_UI.titulo)));
  capa.casilleros = [];
  if (!equipo.length) {
    cont.add(textoV2(escena, x0 + ancho / 2, y0 + alto / 2 + 1, 'Aquí se juntan los ataques y las mejoras que elijas', FUENTE, 15, NOCHE_UI.suave).setOrigin(0.5));
  }
  const W = C.EQUIPO_CASILLERO;
  equipo.forEach((e, k) => {
    const sc = escena.add.container(146 + k * C.EQUIPO_PASO, y0 + 6);
    const c = { e, cont: sc, g: escena.add.graphics() };
    cont.add(sc);
    if (e.tipo === 'mas') {
      panelNoche(c.g, 0, 0, W, 50, false);
      sc.add([c.g, textoV2(escena, W / 2, 25, e.nombre + ' más', FUENTE, 16, NOCHE_UI.texto).setOrigin(0.5)]);
      return;
    }
    const T = CARTAS_V2_TIPOS[e.tipo] || CARTAS_V2_TIPOS.mejora;
    c.escala = 0.84;
    c.icono = escena.add.image(24, 25, claveInstintoV2(escena, e.instinto || e.id)).setScale(c.escala);
    const nombre = textoV2(escena, 50, 11, e.nombre, FUENTE, 13, NOCHE_UI.texto).setOrigin(0, 0.5);
    ajustarTextoV2(nombre, W - 56, 11);
    if (nombre.width > W - 56) nombre.setScale((W - 56) / nombre.width, 1);
    c.leds = escena.add.graphics();
    sc.add([c.g, c.icono, nombre, textoV2(escena, 50, 25, T.etiqueta, FUENTE, 11, T.c).setOrigin(0, 0.5), c.leds]);
    if (e.nivel !== null && e.nivel !== undefined) {
      c.flecha = textoV2(escena, W - 6, 25, '+1', FUENTE, 14, NOCHE_UI.titulo).setOrigin(1, 0.5).setVisible(false);
      c.ledGana = escena.add.graphics().setVisible(false);
      sc.add([c.flecha, c.ledGana]);
    }
    dibujarCasilleroV2(c, false);
    capa.casilleros.push(c);
  });

  // espacios de ataque, arriba a la derecha
  const max = CONFIG.ATAQUES.ESPACIOS_MAX || 0;
  if (max > 0) {
    const usados = escena.datosCartasV2 ? escena.datosCartasV2.espaciosUsados : espaciosAtaqueUsados(escena);
    const cg = escena.add.graphics();
    const w = 152, x = escena.scale.width - w - 14, y = 12;
    panelNoche(cg, x, y, w, 40, false, 0.94);
    nivelesV2(cg, x + 10, y + 26, max, usados, 18, 7, 23, colorV2(CARTAS_V2_TIPOS.ataque.c), -1);
    capa.espacios = escena.add.container(0, 0, [cg, textoV2(escena, x + 10, y + 13, 'Ataques', FUENTE, 13, NOCHE_UI.texto).setOrigin(0, 0.5),
      textoV2(escena, x + w - 10, y + 13, usados + ' de ' + max, FUENTE, 13, usados >= max ? NOCHE_UI.titulo : NOCHE_UI.suave).setOrigin(1, 0.5)]);
    capa.raiz.add(capa.espacios);
  }
  capa.raiz.add(cont);
  capa.franja = cont;
  return cont;
}

// La franja ilumina el casillero de la carta elegida (borde ámbar y "+1")
function marcarEquipoV2(escena, carta) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.casilleros) return;
  capa.casilleros.forEach((c) => {
    const si = !!carta && c.e.id === carta.datos.id;
    if (si !== !!c.marcado) dibujarCasilleroV2(c, si);
    if (c.ledGana) c.ledGana.setVisible(si && c.e.nivel < CONFIG.INSTINTO_NIVEL_MAX);
  });
}

// ---------------- Fondo y título ----------------

// El lugar donde juegas, a oscuras y con llovizna. Sin imagen (doble clic en index.html, o mapa
// nuevo sin foto y sin barrio) queda un velo oscuro sobre el juego detenido.
function crearFondoCartasV2(escena) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const w = escena.scale.width, h = escena.scale.height;
  const cont = escena.add.container(0, 0);
  const foto = claveImagenMenu(escena, escena.mapaId) || claveImagenMenu(escena, 'barrio');
  if (foto) {
    const v = Math.round(255 * C.FONDO_BRILLO);
    cont.add(escena.add.image(w / 2, h / 2, foto).setDisplaySize(w, h).setTint((Math.round(v * 0.86) << 16) | (Math.round(v * 0.9) << 8) | v));
  }
  const g = escena.add.graphics();
  const t = NOCHE_UI.tinta;
  if (!foto) g.fillStyle(t, C.VELO_ALPHA).fillRect(0, 0, w, h);
  g.fillGradientStyle(t, t, t, t, 0.85, 0.85, 0, 0).fillRect(0, 0, w, 130);
  g.fillGradientStyle(t, t, t, t, 0, 0, 0.8, 0.8).fillRect(0, h - 170, w, 170);
  cont.add(g);
  const F = { cont, gotas: [] };
  const n = capa.limitado ? C.GOTAS_LIMITADO : C.GOTAS;
  for (let i = 0; i < n; i++) {
    const img = escena.add.image(0, 0, 'cv2_px1').setOrigin(0.5, 0).setTint(0xb9c8ff).setAlpha(0.12 + Math.random() * 0.2).setDisplaySize(Math.random() > 0.7 ? 2 : 1, 12 + Math.random() * 16);
    cont.add(img);
    F.gotas.push({ img, x: Math.random() * (w + 60), y: Math.random() * (h + 40), v: 420 + Math.random() * 260 });
  }
  capa.raiz.add(cont);
  capa.fondo = F;
  return cont;
}

function animarFondoV2(capa, t) {
  const F = capa.fondo;
  if (!F) return;
  const h = F.cont.scene.scale.height + 40;
  F.gotas.forEach((q) => {
    const y = (q.y + q.v * t) % h;
    q.img.setPosition(q.x - y * 0.1, y - 30);
  });
}

function crearTituloCartasV2(escena, titulo, subtitulo) {
  const capa = escena.capaCartasV2;
  const cont = escena.add.container(escena.scale.width / 2, 44);
  const t = textoNitido(tituloNoche(escena, 0, -14, titulo, 32)).setOrigin(0.5);
  ajustarTextoV2(t, 580, 16); // que no choque con "Ataques" (arriba a la derecha)
  const s = textoV2(escena, 0, 16, subtitulo, FUENTE, 15, NOCHE_UI.texto).setOrigin(0.5);
  ajustarTextoV2(s, 580, 12);
  cont.add([t, s]);
  capa.raiz.add(cont);
  capa.titulo = { cont, t, s };
  return cont;
}

// Cooperativo: "Elige: jugador N" en el color del jugador
function tituloCoopCartasV2(escena, texto, colorCss, subtitulo) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.titulo) return;
  capa.titulo.t.setText(texto).setColor(colorCss);
  if (subtitulo) ajustarTextoV2(capa.titulo.s.setText(subtitulo), 580, 12);
}

// ---------------- Abrir, animar y cerrar ----------------

// Capa nueva (un solo Container raíz: depth 3000 y sin scroll)
function abrirCapaCartasV2(escena) {
  if (escena.capaCartasV2) cerrarCartasV2(escena);
  cerrarEfectosV2(escena); // si la animación anterior sigue (cartas encadenadas), se va de golpe
  const raiz = escena.add.container(0, 0).setDepth(3000).setScrollFactor(0);
  escena.capaCartasV2 = {
    raiz, cartas: [], cartasCont: null, tweens: [], t: 0, foco: -1,
    limitado: efectosLimitados(escena), halo: null, casilleros: [], fondo: null
  };
  return escena.capaCartasV2;
}

// Lo que no es tween: foco, respiración del dibujo, llovizna, chispas y parpadeos.
// Se llama al INICIO de GameScene.update (antes del if (this.eligiendo)). Sin cartas: no hace nada.
function actualizarCartasV2(escena, delta) {
  actualizarEfectosV2(escena, delta); // la animación de elegir sigue encima del juego después de reanudar
  const capa = escena.capaCartasV2;
  if (!capa) return;
  if (!capa.raiz || !capa.raiz.scene) { escena.capaCartasV2 = null; return; }
  const C = CONFIG.CARTAS_V2;
  capa.t += (delta || 16) / 1000;
  const t = capa.t;
  animarFondoV2(capa, t);
  const cuadro = Math.floor(t * C.CUADROS_POR_SEGUNDO) % 8;
  const prendido = Math.floor(t * 4) % 2 === 0;
  capa.cartas.forEach((carta) => {
    if (carta.cae) return; // ya se eligió otra; la mueve actualizarEfectosV2
    const e = carta.estado;
    const h = Phaser.Math.Clamp(e.h, 0, 1);
    carta.raiz.y = carta.y - C.HOVER_SUBE * h + e.iy;
    const esc = 1 + (C.HOVER_ESCALA - 1) * h;
    carta.raiz.setScale(esc * e.qx, esc * e.qy);
    carta.glow.setAlpha(carta.especial ? 0.55 + 0.2 * Math.sin(t * 3) + 0.25 * h : 0.75 * h);
    carta.borde.setAlpha(carta.especial ? Math.max(h, 0.55) : h);
    carta.grito.setAlpha(h).setScale(0.7 + 0.3 * h);
    if (!capa.eligio) carta.apagada.setAlpha(C.OTRAS_OSCURAS * Phaser.Math.Clamp(e.osc, 0, 1));
    if (cuadro !== carta.cuadroVentana) { carta.cuadroVentana = cuadro; carta.ventana.setFrame(cuadro); }
    // el dibujo respira; con la carta elegida da saltitos
    carta.dibujos.forEach((d, k) => {
      const r = 0.018 * Math.sin(t * 3.4 + carta.i + k * 1.6);
      d.img.setScale(d.escala * (1 - r), d.escala * (1 + r));
      d.img.y = d.y - Math.abs(Math.sin(t * 6 + k * 1.5)) * 6 * h;
    });
    carta.chispas.forEach((q) => {
      const p = (t * 0.45 + q.fase) % 1;
      q.img.setPosition(q.x + Math.sin(t * 2 + q.fase * 9) * 5, CV2.VY + CV2.VH - 8 - p * (CV2.VH - 40)).setAlpha(Math.sin(p * Math.PI)).setScale(0.8);
    });
    if (carta.led && prendido !== carta.ledPrendido) {
      carta.ledPrendido = prendido;
      nivelGanaV2(carta.led, carta.ledX, carta.ledY, 24, 9, prendido);
    }
  });
  // franja: la barrita del nivel que se gana parpadea en el casillero marcado
  const N = CASILLA_NIVEL_V2;
  capa.casilleros.forEach((c) => {
    if (c.ledGana && c.ledGana.visible && c.ledPrendido !== prendido) {
      c.ledPrendido = prendido;
      nivelGanaV2(c.ledGana, N.X + c.e.nivel * N.PASO, N.Y, N.W, N.H, prendido);
    }
  });
}

// Destruye todo lo creado (raíz, tweens y pools) y deja escena.capaCartasV2 = null
function cerrarCartasV2(escena) {
  const capa = escena.capaCartasV2;
  // los pools de una apertura que no llegó a usarse se van con ella
  if (escena.efectosV2 && !escena.efectosV2.activo) cerrarEfectosV2(escena);
  if (escena.mascotaV2 && !escena.mascotaV2.enEfectos) cerrarMascotaV2(escena, escena.mascotaV2);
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

// Abre la pantalla de cartas completa (la llama GameScene.mostrarCartasPerro).
// datos = this.datosCartasV2 (ya calculado con el perro que elige).
function mostrarCartasV2(escena, opciones, datos) {
  crearTexturasCartasV2(escena);
  const capa = abrirCapaCartasV2(escena);
  crearFondoCartasV2(escena);
  const pos = posicionesCartasV2(opciones.length, escena.scale.width);
  crearTituloCartasV2(escena, datos.titulo, datos.subtitulo);
  capa.cartasCont = escena.add.container(0, 0);
  capa.raiz.add(capa.cartasCont);
  opciones.forEach((op, i) => crearCartaV2(escena, op, i, pos[i].x, pos[i].y, datos.cartas[i]));
  crearFranjaEquipoV2(escena, datos.equipo);
  crearMascotaCartasV2(escena, datos); // el perro que elige, abajo a la izquierda (debajo de la franja)
  sinScrollV2(capa.raiz);
  crearPoolsCartasV2(escena); // pedazos, confeti y letreros de la elección (escondidos hasta elegir)
  return { raiz: capa.raiz, posiciones: pos };
}

// ===============================================================
//  PARTE C — sonidos, entrada y animación al elegir. Tiempos en CONFIG.CARTAS_V2.
//  Al elegir, los pedazos de la carta viven en una segunda raíz (escena.efectosV2, depth 3001) que
//  sigue animándose encima del juego después de reanudar (actualizarEfectosV2, desde
//  actualizarCartasV2) y se destruye sola a los ELEGIR_MS. Todo sale de listas de tamaño fijo.
// ===============================================================

// ---------------- Sonidos (WebAudio, mismo patrón que tocarBocina / tocarRugido) ----------------
const SONIDO_V2_ULTIMO = {};  // cuándo sonó cada uno (cooldown)
let RUIDO_V2 = null;          // buffer de ruido blanco (uno por contexto de audio)

// nombre: 'caida' | 'hover' | 'elegir' | 'nivel' (notas en CONFIG.CARTAS_V2.SONIDOS)
function sonidoCartaV2(escena, nombre) {
  const C = CONFIG.CARTAS_V2;
  const volumen = efectosActivados() ? C.SONIDO_VOLUMEN || 0 : 0; // v0.69: respeta el parlante
  const notas = C.SONIDOS && C.SONIDOS[nombre];
  const ctx = escena && escena.sound && escena.sound.context;
  if (volumen <= 0 || !notas || !ctx) return;
  if (nombre === 'hover' && (modoTactil() || efectosLimitados(escena))) return;
  try {
    if (ctx.state !== 'running') { // bloqueado: se pide permiso y no se crea nada
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return;
    }
    const ahora = ctx.currentTime;
    const antes = SONIDO_V2_ULTIMO[nombre];
    if (antes !== undefined && antes <= ahora && (ahora - antes) * 1000 < (C.SONIDO_ESPERA_MS || 0)) return;
    SONIDO_V2_ULTIMO[nombre] = ahora;
    notas.forEach((n) => {
      const t0 = ahora + (n.inicio || 0);
      const vol = volumen * (n.vol === undefined ? 1 : n.vol);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.005); // ataque rápido
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + n.dura);
      gain.connect(ctx.destination);
      let fuente;
      if (n.tipo === 'ruido') {
        if (!RUIDO_V2 || RUIDO_V2.ctx !== ctx) {
          const largo = Math.ceil(ctx.sampleRate * 0.3);
          const buf = ctx.createBuffer(1, largo, ctx.sampleRate);
          const d = buf.getChannelData(0);
          for (let i = 0; i < largo; i++) d[i] = Math.random() * 2 - 1;
          RUIDO_V2 = { ctx, buf };
        }
        fuente = ctx.createBufferSource();
        fuente.buffer = RUIDO_V2.buf;
      } else {
        fuente = ctx.createOscillator();
        fuente.type = n.tipo;
        fuente.frequency.setValueAtTime(n.de, t0);
        if (n.a !== n.de) fuente.frequency.exponentialRampToValueAtTime(n.a, t0 + n.dura);
      }
      fuente.connect(gain);
      fuente.start(t0);
      fuente.stop(t0 + n.dura + 0.02);
    });
  } catch (e) {
    // sin sonido: la animación igual se ve
  }
}

// ---------------- Intro ----------------

function sinScrollV2(o) {
  if (o.setScrollFactor) o.setScrollFactor(0);
  if (o.list) o.list.forEach(sinScrollV2);
}

// Fundido simple (celular con muchos enemigos, o INTRO_ACTIVA = false)
function aparecerSimpleV2(escena, cartas) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  cartas.forEach((carta, i) => {
    carta.lista = true;
    capa.tweens.push(escena.tweens.add({ targets: carta.raiz, alpha: 1, duration: C.APARECER_MS, delay: i * C.APARECER_ENTRE_MS, ease: 'Quad.easeOut' }));
  });
}

// El título se asienta, las cartas bajan una tras otra y su farol parpadea al prenderse.
// opciones.encadenada = entrada corta (tiempos × INTRO_ENCADENADA)
function introCartasV2(escena, cartas, opciones) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  if (!capa) return;
  if (!C.INTRO_ACTIVA || capa.limitado) { aparecerSimpleV2(escena, cartas); return; }
  const encadenada = !!(opciones && opciones.encadenada);
  const L = lineaTiempoIntroV2(cartas.length, encadenada);
  capa.intro = [];
  const tw = (cfg) => {
    const x = escena.tweens.add(cfg);
    capa.tweens.push(x);
    capa.intro.push(x);
    return x;
  };
  if (capa.fondo && !encadenada) {
    capa.fondo.cont.setAlpha(0);
    tw({ targets: capa.fondo.cont, alpha: 1, duration: L.titulo, ease: 'Linear' });
  }
  if (capa.titulo) {
    capa.titulo.cont.setScale(C.INTRO_TITULO_ESCALA).setAlpha(0);
    tw({ targets: capa.titulo.cont, scale: 1, alpha: 1, duration: L.titulo, ease: 'Back.easeOut' });
  }
  cartas.forEach((carta, i) => {
    const T = L.cartas[i];
    carta.estado.iy = C.INTRO_CARTA_DESDE_Y;
    carta.lista = false;
    tw({ targets: carta.estado, iy: 0, delay: T.inicio, duration: T.dura, ease: 'Back.easeOut', onComplete: () => { carta.lista = true; } });
    tw({ targets: carta.raiz, alpha: 1, delay: T.inicio, duration: T.dura * 0.6, ease: 'Quad.easeOut', onStart: () => sonidoCartaV2(escena, 'caida') });
    // el farol: la escena se prende con dos parpadeos
    const luz = { k: 0 };
    carta.ventana.setTint(0x30365c);
    tw({ targets: luz, k: 1, delay: T.inicio + T.dura * 0.5, duration: C.INTRO_FAROL_MS * L.factor, ease: 'Linear',
      onUpdate: () => { if (luz.k < 0.22 || (luz.k > 0.42 && luz.k < 0.66)) carta.ventana.setTint(0x30365c); else carta.ventana.clearTint(); },
      onComplete: () => carta.ventana.clearTint() });
  });
  entrarMascotaV2(escena, L.factor);
  if (capa.franja) {
    capa.franja.y = C.INTRO_FRANJA_SUBE;
    tw({ targets: capa.franja, y: 0, delay: L.franja[0], duration: L.franja[1], ease: 'Quad.easeOut' });
  }
}

// true si la carta i ya llegó a su lugar (sin cartas v2, siempre true: no cambia el dibujo viejo)
function cartaListaV2(escena, i) {
  const capa = escena.capaCartasV2;
  if (!capa || !capa.cartas[i]) return true;
  return !!capa.cartas[i].lista;
}

// ---------------- Pools de la elección ----------------

// Letrero grande sin globo: letras con borde oscuro, como el "¡ÑAM!" de la mordida
function letreroV2(escena, G) {
  return textoV2(escena, 0, 0, ' ', FUENTE_TITULO, G.TAM, G.COLOR, { stroke: '#2a1208', strokeThickness: G.BORDE }).setOrigin(0.5).setAngle(G.GIRO).setVisible(false);
}

// Una vez por apertura (sin crecer): PIEZAS, CONFETI, 2 letreros, 3 textos, rayos de impacto y la estrellita.
// Todo escondido hasta elegir; se destruye con escena.efectosV2.
function crearPoolsCartasV2(escena) {
  cerrarEfectosV2(escena);
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  const limitado = capa ? capa.limitado : efectosLimitados(escena);
  const claveHueso = texturaIconoV2(escena, { id: 'hueso_confeti', sprite: SPRITE_HUESO_CONFETI }, 12, true);
  const raiz = escena.add.container(0, 0).setDepth(3001).setScrollFactor(0);
  const ef = { raiz, activo: false, t: 0, piezas: [], confeti: [], textos: [], otras: [], casilleros: [], franja: null };
  ef.capaFranja = escena.add.container(0, 0); // aquí se pasa la franja al elegir (las otras cartas van debajo)
  ef.impacto = escena.add.graphics();
  raiz.add([ef.capaFranja, ef.impacto]);
  const nP = limitado ? C.PIEZAS_LIMITADO : C.PIEZAS;
  for (let i = 0; i < nP; i++) {
    const img = escena.add.image(0, 0, 'cv2_px1').setVisible(false);
    raiz.add(img);
    ef.piezas.push({ img });
  }
  const nC = limitado ? C.CONFETI_LIMITADO : C.CONFETI;
  const nH = Math.round(nC * C.HUESITOS_CONFETI);
  for (let i = 0; i < nC; i++) {
    const esHueso = i < nH;
    const img = escena.add.image(0, 0, esHueso ? claveHueso : 'cv2_px1').setVisible(false);
    raiz.add(img);
    ef.confeti.push({ img, hueso: esHueso });
  }
  ef.estrella = escena.add.image(0, 0, 'cv2_fx_estrella').setVisible(false);
  ef.onom = letreroV2(escena, C.ONOM);
  ef.nivel = letreroV2(escena, C.NIVEL_LETRERO);
  const TS = C.TEXTOS_SUBEN;
  for (let k = 0; k < TS.MAX; k++) {
    const t = textoV2(escena, 0, 0, ' ', FUENTE, TS.TAM, TS.COLOR, { stroke: '#0b0d20', strokeThickness: 4 }).setOrigin(0.5).setVisible(false);
    ef.textos.push(t);
  }
  raiz.add([ef.estrella, ef.onom, ef.nivel].concat(ef.textos));
  sinScrollV2(raiz);
  escena.efectosV2 = ef;
  return ef;
}

// Pasa la franja "Tu equipo" a la raíz de efectos (la raíz de las cartas se destruye al reanudar)
function separarEfectosV2(escena) {
  const capa = escena.capaCartasV2, ef = escena.efectosV2;
  if (!capa || !ef) return;
  ef.activo = true;
  if (capa.franja) {
    escena.tweens.killTweensOf(capa.franja);
    capa.franja.y = 0;
    ef.capaFranja.add(capa.franja);
    ef.franja = capa.franja;
    ef.casilleros = capa.casilleros;
    capa.franja = null;
    capa.casilleros = [];
  }
  separarMascotaV2(escena, ef); // v0.68: debajo de la franja, termina su salto encima del juego
}

// ---------------- Elegir ----------------

// Anima la carta elegida (el estado del juego YA cambió: aplicar() corrió antes) y llama a
// despues() a los REANUDAR_MS (o ENCADENADA_MS si quedan niveles pendientes).
function elegirAnimadoV2(escena, indice, despues) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  if (capa && !escena.efectosV2) crearPoolsCartasV2(escena);
  const ef = escena.efectosV2;
  const carta = capa && capa.cartas[indice];
  if (!carta || !ef) { despues(); return; }
  const L = lineaTiempoElegirV2(escena.nivelesPendientes > 1);
  const w = escena.scale.width;
  sonidoCartaV2(escena, 'elegir');
  capa.eligio = true;
  // la intro se corta donde esté (lo que no alcanzó a entrar no aparece)
  (capa.intro || []).forEach((tw) => { if (tw) tw.stop(); });
  capa.intro = [];
  if (capa.titulo) capa.titulo.cont.setScale(1).setAlpha(1);
  if (capa.fondo) capa.fondo.cont.setAlpha(1);
  capa.cartas.forEach((c) => { if (c.zona && c.zona.input) c.zona.disableInteractive(); });
  if (capa.halo) carta.raiz.add(capa.halo); // cooperativo: el halo acompaña a la carta elegida en la anticipación

  // anticipación: se aplasta y se ensancha bajo un destello blanco, y se apaga
  capa.tweens.push(escena.tweens.add({ targets: carta.estado, qx: C.ANTICIPACION_ESCALA[0], qy: C.ANTICIPACION_ESCALA[1], duration: L.anticipacion, ease: 'Quad.easeOut' }));
  carta.flash.setAlpha(0.85);
  capa.tweens.push(escena.tweens.add({ targets: carta.flash, alpha: 0, duration: L.anticipacion, ease: 'Linear' }));
  capa.tweens.push(escena.tweens.add({ targets: carta.raiz, alpha: 0, delay: L.anticipacion / 2, duration: L.anticipacion / 2, ease: 'Linear' }));

  saltoElegirMascotaV2(escena); // v0.68: salto alto y globo con una frase
  separarEfectosV2(escena);

  // las otras cartas caen fuera de pantalla (se pasan a la raíz de efectos, debajo de todo)
  ef.otras = [];
  capa.cartas.forEach((c, j) => {
    if (j === indice) return;
    c.cae = true;
    if (c.raiz.alpha < 0.05) { c.raiz.setVisible(false); return; } // no alcanzó a entrar
    c.flash.setAlpha(0);
    c.apagada.setAlpha(C.OTRAS_CAEN.APAGADA);
    c.caeDesde = { x: c.raiz.x, y: c.raiz.y, lado: c.x < carta.x ? -1 : 1 };
    if (c.tweenHover) c.tweenHover.stop();
    ef.raiz.addAt(c.raiz, 0);
    ef.otras.push(c);
  });

  // destino de los pedazos: el casillero del instinto (o del instinto de la fusión / evolución)
  const datos = carta.datos;
  const idBase = datos.def && datos.def.iconoInstinto ? datos.def.iconoInstinto.id : datos.id;
  const cas = ef.casilleros.find((c) => c.e.id === datos.id) || ef.casilleros.find((c) => c.e.id === idBase) || null;
  const cx = carta.x, cy = carta.y - C.HOVER_SUBE * carta.estado.h;
  Object.assign(ef, {
    t: 0, cx, cy, cas,
    // si es algo nuevo, va al primer lugar libre de la franja (o al último, si está llena)
    tx: cas ? cas.cont.x + 24 : 170 + Math.min(ef.casilleros.length, C.EQUIPO_MAX - 1) * C.EQUIPO_PASO, ty: cas ? cas.cont.y + 25 : 501,
    nuevoNivel: datos.leds && datos.leds.actual !== null && datos.leds.actual !== undefined ? datos.leds.actual + 1 : null,
    nivelHecho: false, impactoHecho: false
  });
  const clampX = (x, m) => Math.max(m, Math.min(w - m, x));
  ef.textoX = clampX(ef.tx, 90);

  // pedazos: colores de la carta, en abanico desde el centro
  const P = C.PIEZA;
  const cols = coloresPiezasV2(datos.tipo, datos.def && datos.def.iconoInstinto && datos.def.iconoInstinto.sprite);
  const azar = (a, b) => a + Math.random() * (b - a);
  ef.piezas.forEach((p, k) => {
    p.x0 = cx + azar(-C.ANCHO / 2 + 10, C.ANCHO / 2 - 10);
    p.y0 = cy + azar(-C.ALTO / 2 - 20, C.ALTO / 2 - 10);
    const a = Math.atan2(p.y0 - cy, p.x0 - cx) + azar(-P.ABANICO, P.ABANICO);
    const v = azar(P.VEL[0], P.VEL[1]);
    p.vx = Math.cos(a) * v;
    p.vy = Math.sin(a) * v - P.SUBE;
    p.sale = azar(0, P.SALIDA_S);
    p.demora = azar(0, P.DEMORA_S);
    p.tam = azar(P.TAM[0], P.TAM[1]);
    p.x1 = p.x0 + p.vx * P.CAE_S;
    p.y1 = p.y0 + p.vy * P.CAE_S + P.G * P.CAE_S * P.CAE_S;
    p.img.setTint(cols[k % cols.length]).setVisible(false);
  });
  // confeti y huesitos
  const F = C.CONFETI_FX;
  ef.confeti.forEach((q, k) => {
    q.vx = azar(-F.VX, F.VX);
    q.vy = azar(F.VY[0], F.VY[1]);
    q.s = F.TAM[0] + Math.floor(Math.random() * (F.TAM[1] - F.TAM[0] + 1));
    q.r = azar(-F.GIRO, F.GIRO);
    q.fase = Math.floor(Math.random() * 12);
    if (!q.hueso) q.img.setTint(F.COLORES[k % F.COLORES.length]);
    q.img.setVisible(false);
  });
  // letreros y textos
  ef.onom.setText((datos.def && datos.def.onom) || '¡PAM!').setPosition(clampX(cx, 160), C.ONOM.Y);
  ef.nivel.setText(ef.nuevoNivel && ef.nuevoNivel > 1 ? '¡Nivel ' + ef.nuevoNivel + '!' : '¡Nuevo!');
  ef.nivel.setPosition(clampX(ef.tx + C.NIVEL_LETRERO.DX, 110), ef.ty + C.NIVEL_LETRERO.DY);
  ef.textos.forEach((t, k) => t.setText((datos.lineas && datos.lineas[k]) || '').setVisible(false));

  // el fondo y el título se desvanecen para que el juego reaparezca
  const fuera = [capa.fondo && capa.fondo.cont, capa.titulo && capa.titulo.cont, capa.espacios].filter(Boolean);
  if (fuera.length) capa.tweens.push(escena.tweens.add({ targets: fuera, alpha: 0, duration: L.reanudar, ease: 'Quad.easeIn' }));

  escena.time.delayedCall(L.siguiente, despues);
}

// La explosión, encima del juego (con el juego en pausa o no). Sin efectos activos: no hace nada.
function actualizarEfectosV2(escena, delta) {
  const ef = escena.efectosV2;
  if (!ef || !ef.activo) return;
  if (!ef.raiz || !ef.raiz.scene) { escena.efectosV2 = null; return; }
  ef.raiz.setVisible(!escena.pausado); // con el menú de pausa abierto se congela y no se ve
  if (escena.pausado) return;
  const C = CONFIG.CARTAS_V2;
  ef.t += (delta || 16) / 1000;
  const t = ef.t;
  if (t * 1000 >= C.ELEGIR_MS) { cerrarEfectosV2(escena); return; }

  // las otras cartas caen; se destruyen al salir
  const O = C.OTRAS_CAEN;
  const g = Math.max(0, t - O.DESDE_MS / 1000);
  const alto = escena.scale.height;
  ef.otras = ef.otras.filter((c) => {
    if (!c.raiz || !c.raiz.scene) return false;
    const d = c.caeDesde;
    c.raiz.setPosition(d.x + d.lado * O.VX * g, d.y + O.VY * g + O.G * g * g);
    c.raiz.setAngle(-d.lado * O.GIRO * g);
    if (c.raiz.y - 260 > alto) { c.raiz.destroy(); return false; }
    return true;
  });

  // pedazos: salen en abanico, caen con gravedad y vuelan en arco al casillero achicándose
  const P = C.PIEZA;
  ef.piezas.forEach((p) => {
    const q = t - p.sale;
    if (q < 0) { p.img.setVisible(false); return; }
    if (q < P.CAE_S) {
      p.img.setVisible(true).setPosition(p.x0 + p.vx * q, p.y0 + p.vy * q + P.G * q * q).setDisplaySize(p.tam, p.tam);
      return;
    }
    const u = (q - P.CAE_S) / (P.VUELA_S + p.demora);
    if (u >= 1) { p.img.setVisible(false); return; }
    const e = inCubicV2(u);
    const s = P.TAM_VUELA + (P.TAM_FIN - P.TAM_VUELA) * u;
    p.img.setVisible(true)
      .setPosition(p.x1 + (ef.tx - p.x1) * e, p.y1 + (ef.ty - p.y1) * e - Math.sin(u * Math.PI) * P.ARCO)
      .setDisplaySize(s, s);
  });

  // confeti (parpadea de ancho) y huesitos (giran)
  const F = C.CONFETI_FX;
  ef.confeti.forEach((q) => {
    if (t > F.VIDA_S) { q.img.setVisible(false); return; }
    q.img.setVisible(true).setPosition(ef.cx + q.vx * t, ef.cy + q.vy * t + F.G * t * t);
    if (q.hueso) q.img.setAngle(q.r * t * 60);
    else q.img.setDisplaySize((Math.floor(t * 12) + q.fase) % 2 ? F.ANCHO[1] : F.ANCHO[0], q.s);
  });

  // onomatopeya gigante: entra con Back (s = 3), tiembla ±6% y se encoge fuera
  const OG = C.ONOM;
  let s = 0;
  if (t < OG.SALE_S[1]) {
    s = outBackV2(triV2(t, 0, OG.ENTRA_S), OG.BACK) * (1 + OG.TIEMBLA * Math.sin(t * 30));
    if (t > OG.SALE_S[0]) s *= 1 - triV2(t, OG.SALE_S[0], OG.SALE_S[1]);
  }
  ef.onom.setVisible(s > 0.05).setScale(Math.max(0.01, s));

  // rayos de impacto en el casillero y pulso (borde ámbar + dibujo más grande)
  const I = C.IMPACTO;
  ef.impacto.clear();
  if (t > I.DESDE_S && t < I.HASTA_S) {
    if (!ef.impactoHecho) {
      ef.impactoHecho = true;
      if (ef.cas) dibujarCasilleroV2(ef.cas, true);
    }
    const q = triV2(t, I.DESDE_S, I.HASTA_S);
    const r0 = I.R0[0] + (I.R0[1] - I.R0[0]) * q, r1 = I.R1[0] + (I.R1[1] - I.R1[0]) * q;
    for (let k = 0; k < I.RAYOS; k++) {
      const a = k / I.RAYOS * Math.PI * 2;
      ef.impacto.lineStyle(3, k % 2 ? 0xfff1cf : NOCHE_UI.ambar, 1);
      ef.impacto.lineBetween(ef.tx + Math.cos(a) * r0, ef.ty + Math.sin(a) * r0 * I.ACHATADO, ef.tx + Math.cos(a) * r1, ef.ty + Math.sin(a) * r1 * I.ACHATADO);
    }
  }
  if (ef.cas && ef.cas.icono) {
    const pulso = Math.max(0, 1 - Math.abs(t - I.PULSO_S) / I.PULSO_ANCHO_S);
    ef.cas.icono.setScale(ef.cas.escala * (1 + I.PULSO_ESCALA * pulso));
  }

  // ¡Nivel N!: las barritas pasan al valor nuevo, estrellita en la nueva y arpegio
  const NG = C.NIVEL_LETRERO;
  if (t >= NG.DESDE_S && !ef.nivelHecho) {
    ef.nivelHecho = true;
    sonidoCartaV2(escena, 'nivel');
    let ex = ef.tx, ey = ef.ty;
    if (ef.cas && ef.nuevoNivel !== null && ef.cas.e.nivel !== null && ef.cas.e.nivel !== undefined) {
      ef.cas.e.nivel = Math.min(CONFIG.INSTINTO_NIVEL_MAX, ef.nuevoNivel);
      if (ef.cas.ledGana) ef.cas.ledGana.setVisible(false);
      if (ef.cas.flecha) ef.cas.flecha.setVisible(false);
      dibujarCasilleroV2(ef.cas, true);
      const N = CASILLA_NIVEL_V2;
      ex = ef.cas.cont.x + N.X + (ef.cas.e.nivel - 1) * N.PASO + N.W / 2;
      ey = ef.cas.cont.y + N.Y + N.H / 2;
    }
    ef.estrella.setPosition(ex, ey).setVisible(true).setScale(0.5).setAlpha(1);
    escena.tweens.add({ targets: ef.estrella, scale: 3, alpha: 0, duration: 300, ease: 'Quad.easeOut' });
  }
  let sn = 0;
  if (t >= NG.DESDE_S && t < NG.HASTA_S + NG.SALE_S) {
    sn = outBackV2(triV2(t, NG.DESDE_S, NG.DESDE_S + NG.ENTRA_S), OG.BACK) * (1 + NG.TIEMBLA * Math.sin(t * 18));
    if (t > NG.HASTA_S) sn *= 1 - triV2(t, NG.HASTA_S, NG.HASTA_S + NG.SALE_S);
  }
  ef.nivel.setVisible(sn > 0.05).setScale(Math.max(0.01, sn));

  // textos que suben desde el casillero, escalonados
  const TS = C.TEXTOS_SUBEN;
  ef.textos.forEach((tx, k) => {
    const q = t - TS.DESDE_S - k * TS.ENTRE_S;
    if (!tx.text || q <= 0 || q > TS.DURA_S) { tx.setVisible(false); return; }
    tx.setVisible(true)
      .setPosition(ef.textoX, ef.ty + TS.DY + k * TS.PASO_Y - TS.SUBE * (q / TS.DURA_S))
      .setAlpha(1 - triV2(q, TS.APAGA_S, TS.DURA_S));
  });

  // la franja se va al final
  const sale = 1 - triV2(t, C.FRANJA_SALE_S[0], C.FRANJA_SALE_S[1]);
  if (ef.franja) ef.franja.setAlpha(sale);
  if (ef.mascota && ef.mascota.cont.scene) ef.mascota.cont.setAlpha(sale); // v0.68: la mascota se va con la franja
}

// Destruye la raíz de efectos (al terminar, al reabrir cartas, al morir o al salir de la escena)
function cerrarEfectosV2(escena) {
  const ef = escena && escena.efectosV2;
  if (!ef) return;
  escena.efectosV2 = null;
  cerrarMascotaV2(escena, ef.mascota); // v0.68: la mascota terminó su salto encima del juego
  ef.mascota = null;
  try {
    if (escena.tweens) {
      if (ef.estrella) escena.tweens.killTweensOf(ef.estrella);
      if (ef.franja) escena.tweens.killTweensOf(ef.franja);
    }
    if (ef.raiz && ef.raiz.scene) ef.raiz.destroy();
  } catch (e) {
    // la escena ya se estaba apagando
  }
  ef.otras = [];
  ef.casilleros = [];
}

// ===============================================================
//  PARTE D — mascota: el perro que elige, abajo a la izquierda. Números en CONFIG.CARTAS_V2.MASCOTA_*.
//  Se asoma por detrás de la franja "Tu equipo", mira a las cartas, salta un poquito al cambiar de
//  carta y salta alto al elegir. Todo con tweens y un temporizador (la animación 'idle' queda en
//  pausa con anims.pauseAll mientras se eligen cartas). Al elegir pasa a la raíz de efectos junto
//  con la franja y se va con ella.
// ===============================================================

// Crea la mascota. datos.razaId se capturó DENTRO de mostrarCartasPerro (en cooperativo, dentro de
// conJugador2: la raza de quien elige). Sin sprite o con error: sin mascota y sin error.
function crearMascotaCartasV2(escena, datos) {
  const C = CONFIG.CARTAS_V2;
  const capa = escena.capaCartasV2;
  cerrarMascotaV2(escena, escena.mascotaV2);
  if (!capa || !datos || !datos.razaId || typeof dibujarPerro !== 'function') return null;
  let M = null;
  let sprite = null;
  try {
    sprite = dibujarPerro(escena, 0, 0, datos.razaId);
    if (!sprite || !sprite.frame) { if (sprite && sprite.destroy) sprite.destroy(); return null; }
    if (sprite.anims) sprite.anims.stop(); // se mueve con tweens; el cuadro se cambia a mano
    const altoCuadro = sprite.frame.realHeight || sprite.height || 32;
    const escala = Math.min(RAZAS_SPRITE_ESCALA, C.MASCOTA_ALTO_MAX / altoCuadro);
    sprite.setOrigin(0.5, 1).setScale(escala).setPosition(0, 0);
    if ((C.MASCOTA_MIRA_IZQUIERDA || []).indexOf(datos.razaId) >= 0) sprite.setFlipX(true); // que mire a las cartas
    const ancho = (sprite.frame.realWidth || 32) * escala, alto = altoCuadro * escala;
    const x = C.MASCOTA_X + (escena.scale.width - 960) / 2;
    const cont = escena.add.container(x, C.MASCOTA_PIES_Y);
    const S = C.MASCOTA_SOMBRA;
    const sombra = escena.add.ellipse(0, 0, ancho * S[0], S[1], 0x000000, S[2]);
    const cuerpo = escena.add.container(0, 0);          // balanceo y ladeo (giran desde los pies)
    const salto = escena.add.container(0, 0, [sprite]); // saltos
    cuerpo.add(salto);
    // globo (uno solo, se reusa) sobre la cabeza
    const G = C.GLOBO_MASCOTA;
    const gg = escena.add.graphics();
    const gt = textoV2(escena, 0, -1, ' ', FUENTE_TITULO, G.TAM, G.LETRA).setOrigin(0.5);
    const globo = escena.add.container(G.DX, -alto + G.DY, [gg, gt]).setVisible(false);
    cont.add([sombra, cuerpo, globo]);
    M = {
      cont, cuerpo, salto, sprite, sombra, globo: { cont: globo, g: gg, t: gt }, ancho, alto, escala,
      razaId: datos.razaId, limitado: capa.limitado, tweens: [], timer: null, globoTimer: null,
      ultimoGlobo: -Infinity, eligio: false, enEfectos: false, entra: null
    };
    // debajo de la franja (si ya está), encima del fondo y de las cartas
    const i = capa.franja ? capa.raiz.getIndex(capa.franja) : -1;
    if (i >= 0) capa.raiz.addAt(cont, i);
    else capa.raiz.add(cont);
    escena.mascotaV2 = M;
    // balanceo vertical (seno de ~2 s) y ladeo de ±2°
    const B = C.MASCOTA_BALANCEO, L = C.MASCOTA_LADEO;
    cuerpo.y = B[0];
    cuerpo.angle = -L[0];
    M.tweens.push(escena.tweens.add({ targets: cuerpo, y: -B[0], duration: B[1] / 2, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
    M.tweens.push(escena.tweens.add({ targets: cuerpo, angle: L[0], duration: L[1] / 2, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
    // cuadros de 'idle' a mano (la animación global está en pausa)
    const anim = escena.anims.get(sprite.texture.key + '_idle');
    const cuadros = anim && anim.frames ? anim.frames.map((f) => f.frame && f.frame.name).filter((n) => n !== undefined && n !== null) : [];
    if (cuadros.length > 1) {
      let k = 0;
      sprite.setFrame(cuadros[0]);
      M.timer = escena.time.addEvent({ delay: C.MASCOTA_CUADRO_MS, loop: true, callback: () => {
        if (!sprite.scene) return;
        k = (k + 1) % cuadros.length;
        sprite.setFrame(cuadros[k]);
      } });
    }
    sinScrollV2(cont);
    return M;
  } catch (e) {
    if (M) cerrarMascotaV2(escena, M);
    else if (sprite && sprite.scene) sprite.destroy();
    return null;
  }
}

// Entrada de la intro: asoma desde abajo con Back.easeOut (f = factor de la intro: corta si vienen encadenadas)
function entrarMascotaV2(escena, f) {
  const C = CONFIG.CARTAS_V2;
  const M = escena.mascotaV2;
  if (!M || M.enEfectos) return;
  const base = C.MASCOTA_PIES_Y;
  M.cont.y = base + C.MASCOTA_ENTRA_SUBE;
  M.cont.setVisible(false);
  M.entra = escena.tweens.add({
    targets: M.cont, y: base, delay: C.MASCOTA_ENTRA_INICIO_MS * f, duration: C.MASCOTA_ENTRA_MS * f, ease: 'Back.easeOut',
    onStart: () => M.cont.setVisible(true), onComplete: () => { M.entra = null; }
  });
  M.tweens.push(M.entra);
}

// Si la entrada no terminó (se eligió antes), la mascota queda en su lugar de una vez
function terminarEntradaMascotaV2(M) {
  if (!M || !M.entra) return;
  M.entra.stop();
  M.entra = null;
  M.cont.setVisible(true);
  M.cont.y = CONFIG.CARTAS_V2.MASCOTA_PIES_Y;
}

function saltarMascotaV2(escena, M, alto, subeMs, bajaMs, easeBaja) {
  escena.tweens.killTweensOf(M.salto);
  M.salto.y = 0;
  M.tweens.push(escena.tweens.add({
    targets: M.salto, y: -alto, duration: subeMs, ease: 'Quad.easeOut',
    onComplete: () => {
      if (!M.salto.scene) return;
      M.tweens.push(escena.tweens.add({ targets: M.salto, y: 0, duration: bajaMs, ease: easeBaja }));
    }
  }));
  if (M.tweens.length > 24) M.tweens = M.tweens.filter((tw) => tw && tw.isPlaying && tw.isPlaying()); // sin crecer con el hover
}

function globoMascotaV2(escena, M, texto, ms) {
  const G = CONFIG.CARTAS_V2.GLOBO_MASCOTA;
  const b = M.globo;
  b.t.setText(texto);
  const w = Math.ceil(b.t.width) + G.PAD * 2, h = G.TAM + G.PAD * 2;
  const x = Math.round(-w / 2), y = Math.round(-h / 2);
  b.g.clear();
  b.g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y - 2, w + 4, h + 4).fillRect(-12, h / 2, 12, 9);
  b.g.fillStyle(G.FONDO, 1).fillRect(x, y, w, h).fillRect(-10, h / 2, 8, 4).fillRect(-10, h / 2 + 4, 4, 3);
  // que no se salga por la izquierda de la pantalla
  // ni tape la primera carta (empieza en x = 108)
  b.cont.x = Math.max(4 + w / 2, Math.min(104 - w / 2, M.cont.x + G.DX)) - M.cont.x;
  escena.tweens.killTweensOf(b.cont);
  b.cont.setVisible(true).setScale(0.3);
  M.tweens.push(escena.tweens.add({ targets: b.cont, scale: 1, duration: 160, ease: 'Back.easeOut' }));
  if (M.globoTimer) M.globoTimer.remove(false);
  M.globoTimer = escena.time.delayedCall(ms, () => { if (b.cont.scene) b.cont.setVisible(false); M.globoTimer = null; });
  M.ultimoGlobo = escena.time.now;
}

function fraseMascotaV2() {
  const F = CONFIG.CARTAS_V2.FRASES_MASCOTA || [];
  return F.length ? F[Math.floor(Math.random() * F.length)] : '¡Guau!';
}

// Hover (solo PC; en cooperativo también cuando J1/J2 mueven la selección): salto de emoción
// y a veces un globo ('¿Esa?' o una frase), máximo uno a la vez y con enfriamiento.
function reaccionHoverMascotaV2(escena) {
  const C = CONFIG.CARTAS_V2;
  const M = escena.mascotaV2;
  if (!M || M.eligio || M.enEfectos || M.limitado || modoTactil()) return;
  if (M.entra) return; // todavía asomándose
  saltarMascotaV2(escena, M, C.MASCOTA_SALTO_HOVER, C.MASCOTA_SALTO_HOVER_MS / 2, C.MASCOTA_SALTO_HOVER_MS / 2, 'Quad.easeIn');
  if (escena.time.now - M.ultimoGlobo < C.GLOBO_HOVER_ENFRIAMIENTO_MS) return;
  globoMascotaV2(escena, M, Math.random() < 0.5 ? '¿Esa?' : fraseMascotaV2(), C.GLOBO_MASCOTA_MS);
}

// Al elegir: salto alto (sube en 180 ms y cae con rebote en 350 ms) y un globo con una frase al azar
// (en celular, solo el salto)
function saltoElegirMascotaV2(escena) {
  const C = CONFIG.CARTAS_V2;
  const M = escena.mascotaV2;
  if (!M || M.eligio) return;
  M.eligio = true;
  terminarEntradaMascotaV2(M);
  const T = C.MASCOTA_SALTO_ELEGIR_MS;
  saltarMascotaV2(escena, M, C.MASCOTA_SALTO_ELEGIR, T[0], T[1], 'Bounce.easeOut');
  if (!M.limitado) globoMascotaV2(escena, M, fraseMascotaV2(), C.GLOBO_MASCOTA_MS);
  else M.globo.cont.setVisible(false);
}

// La mascota pasa a la raíz de efectos (debajo de la franja) para terminar el salto encima del juego
function separarMascotaV2(escena, ef) {
  const M = escena.mascotaV2;
  if (!M || !ef || !M.cont.scene) return;
  ef.capaFranja.addAt(M.cont, 0);
  M.enEfectos = true;
  ef.mascota = M;
}

// Destruye la mascota: tweens, temporizadores y objetos. Sin mascota: no hace nada.
function cerrarMascotaV2(escena, M) {
  if (!M) return;
  try {
    M.tweens.forEach((tw) => { if (tw) tw.stop(); });
    M.tweens = [];
    if (escena.tweens) [M.cont, M.cuerpo, M.salto, M.globo && M.globo.cont].forEach((o) => { if (o) escena.tweens.killTweensOf(o); });
    if (M.timer) M.timer.remove(false);
    if (M.globoTimer) M.globoTimer.remove(false);
    M.timer = null;
    M.globoTimer = null;
    if (M.cont && M.cont.scene) M.cont.destroy();
  } catch (e) {
    // la escena ya se estaba apagando
  }
  if (escena.mascotaV2 === M) escena.mascotaV2 = null;
}
