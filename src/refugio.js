// ===============================================================
//  EL REFUGIO (v0.77): la casona que se repara entre partidas
//  Aquí están las reglas: obras, adornos, tesoros por partes, requisitos y guardado.
//  Los precios están en src/config.js, sección REFUGIO. La pantalla: src/scenes/RefugioScene.js.
//
//  - Obras: cada pieza de la casa se arregla en 3 etapas. Cada etapa cuesta huesitos y pide una hazaña.
//  - Adornos: se compran una vez con huesitos; varios piden también una hazaña.
//  - Tesoros por partes: cada parte se gana con una hazaña distinta. Con todas, se arma con huesitos.
//  - No dan ventajas en la partida: así el ranking sigue siendo parejo.
//  - Las hazañas no se cobran ni se gastan: se miran en lo que ya hiciste (logros, noches y marcas).
//
//  Requisitos: { tipo, n, mapa, id }. Los tipos están en REQUISITOS_REFUGIO. Un requisito puede ser también
//  una lista: hay que cumplirlos todos. Los "id" de este archivo son el guardado: no se cambian nunca.
// ===============================================================

const PIEZAS_REFUGIO = [
  { id: 'trofeos', nombre: 'Sala de trofeos', obras: [
    { nombre: 'Sacar los escombros' },
    { nombre: 'Poner las repisas', pide: { tipo: 'tesoros', n: 1 } },
    { nombre: 'Vitrinas y luces', pide: { tipo: 'jefe', n: 1 } }
  ] },
  { id: 'patio', nombre: 'Patio', obras: [
    { nombre: 'Cortar la maleza', pide: { tipo: 'tiempo', mapa: 'plaza', n: 240 } },
    { nombre: 'Levantar el muro y el parrón', pide: { tipo: 'noches', mapa: 'plaza', n: 1 } },
    { nombre: 'Casa del perro y luces', pide: { tipo: 'rival', id: 'tripaseca', n: 2 } }
  ] },
  { id: 'cocina', nombre: 'Cocina', obras: [
    { nombre: 'Limpiar y tapar goteras', pide: { tipo: 'desafios', n: 8 } },
    { nombre: 'Cocina a leña y muebles', pide: { tipo: 'tiempo', mapa: 'terminal', n: 300 } },
    { nombre: 'Baldosas y olla grande', pide: { tipo: 'rival', id: 'jefeBorracho', n: 1 } }
  ] },
  { id: 'dormitorio', nombre: 'Dormitorio', obras: [
    { nombre: 'Arreglar el piso y la ventana', pide: { tipo: 'nivel', n: 15 } },
    { nombre: 'Camas para todos', pide: { tipo: 'razas', n: 3 } },
    { nombre: 'Papel mural y estufa', pide: { tipo: 'noches', mapa: 'terminal', n: 1 } }
  ] },
  { id: 'bano', nombre: 'Baño', obras: [
    { nombre: 'Cambiar las cañerías', pide: { tipo: 'enemigos', n: 3000 } },
    { nombre: 'Tina y azulejos', pide: { tipo: 'rival', id: 'gatoCapo', n: 2 } },
    { nombre: 'Agua caliente', pide: { tipo: 'tiempo', mapa: 'feria', n: 420 } }
  ] },
  { id: 'taller', nombre: 'Taller', obras: [
    { nombre: 'Apuntalar el techo', pide: { tipo: 'noches', mapa: 'terminal', n: 3 } },
    { nombre: 'Banco y herramientas', pide: { tipo: 'rival', id: 'careSapo', n: 2 } },
    { nombre: 'Techo nuevo', pide: [{ tipo: 'noches', mapa: 'feria', n: 1 }, { tipo: 'jefe', n: 10 }] }
  ] }
];

// Dónde va cada adorno: piso | pared | techo | patio. Los que tienen "partes" se arman en vez de comprarse
const ADORNOS_REFUGIO = [
  // Para empezar
  { id: 'plato', nombre: 'Plato con agua', lugar: 'piso' },
  { id: 'cojin', nombre: 'Cojín viejo', lugar: 'piso' },
  { id: 'cardenal', nombre: 'Maceta de cardenal', lugar: 'piso' },
  { id: 'ampolleta', nombre: 'Ampolleta colgando', lugar: 'techo' },
  { id: 'volantin', nombre: 'Volantín', lugar: 'pared' },
  { id: 'calendario', nombre: 'Calendario de almacén', lugar: 'pared' },
  { id: 'silla_playa', nombre: 'Silla de playa', lugar: 'patio' },
  { id: 'neumatico', nombre: 'Neumático columpio', lugar: 'patio' },
  // Con un poco de oficio
  { id: 'guirnalda', nombre: 'Guirnalda de banderines', lugar: 'techo', pide: { tipo: 'noches', n: 1 } },
  { id: 'cama_cajon', nombre: 'Cama de cajón', lugar: 'piso', pide: { tipo: 'enemigos', n: 500 } },
  { id: 'lampara', nombre: 'Lámpara de pie', lugar: 'piso' },
  { id: 'alfombra', nombre: 'Choapino', lugar: 'piso', pide: { tipo: 'nivel', n: 12 } },
  { id: 'gomero', nombre: 'Gomero', lugar: 'piso' },
  { id: 'retrato', nombre: 'Retrato de tu perro', lugar: 'pared', pide: { tipo: 'mejoras', n: 5 } },
  { id: 'reloj', nombre: 'Reloj de la terminal', lugar: 'pared', pide: { tipo: 'tiempo', mapa: 'terminal', n: 360 } },
  { id: 'cajones', nombre: 'Cajones de feria', lugar: 'patio', pide: { tipo: 'tiempo', mapa: 'feria', n: 240 } },
  { id: 'tendedero', nombre: 'Tendedero', lugar: 'patio' },
  // Para lucirse
  { id: 'tele', nombre: 'Tele a perillas', lugar: 'piso', pide: { tipo: 'desafios', n: 20 } },
  { id: 'sillon', nombre: 'Sillón floreado', lugar: 'piso', pide: { tipo: 'noches', n: 3 } },
  { id: 'radio', nombre: 'Radio a pilas', lugar: 'piso', pide: { tipo: 'racha', n: 3 } },
  { id: 'letrero_micro', nombre: 'Letrero de micro', lugar: 'pared', pide: { tipo: 'jefe', mapa: 'terminal', n: 2 } },
  { id: 'espejo', nombre: 'Espejo con marco', lugar: 'pared', pide: { tipo: 'intacto', n: 180 } },
  { id: 'lampara_lagrimas', nombre: 'Lámpara de lágrimas', lugar: 'techo', pide: { tipo: 'noches', n: 10 } },
  { id: 'parrilla', nombre: 'Parrilla de tambor', lugar: 'patio', pide: { tipo: 'noches', mapa: 'plaza', n: 5 } },
  { id: 'piscina', nombre: 'Piscina de plástico', lugar: 'patio', pide: { tipo: 'esquives', n: 300 } },
  // De dueño de la noche
  { id: 'ropero', nombre: 'Ropero de roble', lugar: 'piso', pide: { tipo: 'razas', n: 6 } },
  { id: 'piano', nombre: 'Piano desafinado', lugar: 'piso', pide: { tipo: 'noches', mapa: 'terminal', n: 5 } },
  { id: 'mural', nombre: 'Mural del barrio', lugar: 'pared', pide: { tipo: 'enemigos', n: 15000 } },
  { id: 'pileta', nombre: 'Pileta de piedra', lugar: 'patio', pide: { tipo: 'noches', mapa: 'feria', n: 3 } },
  { id: 'trono', nombre: 'Trono de cartón dorado', lugar: 'piso', pide: { tipo: 'jefe', n: 20 } },

  // Tesoros por partes
  { id: 'victrola', nombre: 'La victrola', lugar: 'piso', frase: 'Todavía suena, aunque salta en la misma parte.', partes: [
    { nombre: 'Caja de madera', pide: { tipo: 'tiempo', mapa: 'plaza', n: 480 } },
    { nombre: 'Manivela', pide: { tipo: 'rival', id: 'tripaseca', n: 3 } },
    { nombre: 'Disco rayado', pide: { tipo: 'rival', id: 'jefeBorracho', n: 2 } },
    { nombre: 'Bocina de bronce', pide: { tipo: 'jefe', mapa: 'terminal', n: 1 } }
  ] },
  { id: 'bicicleta', nombre: 'Bicicleta de reparto', lugar: 'patio', frase: 'Para llevar el pan. O a un perro.', partes: [
    { nombre: 'Marco oxidado', pide: { tipo: 'esquives', n: 100 } },
    { nombre: 'Dos ruedas', pide: { tipo: 'tiempo', mapa: 'terminal', n: 480 } },
    { nombre: 'Canasto', pide: { tipo: 'tiempo', mapa: 'feria', n: 360 } },
    { nombre: 'Campanilla', pide: { tipo: 'rival', id: 'gatoCapo', n: 3 } }
  ] },
  { id: 'neon', nombre: 'Letrero de neón LOMITO', lugar: 'pared', frase: 'Se ve desde la otra cuadra.', partes: [
    { nombre: 'La L', pide: { tipo: 'noches', mapa: 'plaza', n: 2 } },
    { nombre: 'La primera O', pide: { tipo: 'desafios', n: 40 } },
    { nombre: 'La M', pide: { tipo: 'nivel', n: 25 } },
    { nombre: 'La I', pide: { tipo: 'fusiones', n: 3 } },
    { nombre: 'La T', pide: { tipo: 'noches', mapa: 'terminal', n: 2 } },
    { nombre: 'La última O', pide: { tipo: 'racha', n: 7 } }
  ] },
  { id: 'estatua', nombre: 'Estatua de El Rey Completo', lugar: 'patio', frase: 'Derrotado en los tres lugares. Quedó igualito.', partes: [
    { nombre: 'Pedestal', pide: { tipo: 'jefe', mapa: 'plaza', n: 3 } },
    { nombre: 'Cuerpo', pide: { tipo: 'jefe', mapa: 'terminal', n: 3 } },
    { nombre: 'Corona', pide: { tipo: 'jefe', mapa: 'feria', n: 3 } }
  ] }
];

// ---------------- Requisitos ----------------
// valor(c, p): cuánto llevas. c = cuentasRefugio(), p = el requisito. segundos: se muestra como minutos

const enLugarRefugio = (p) => (p.mapa ? ' en ' + buscarMapa(p.mapa).lugar : '');
const vecesRefugio = (n) => (n === 1 ? '' : ' ' + n + ' veces');
const RIVALES_REFUGIO = { tripaseca: 'a El Tripa Seca', careSapo: 'a Care Sapo', jefeBorracho: 'al Jefe borracho', gatoCapo: 'al Gato capo' }; // como van después de "Derrota"

const REQUISITOS_REFUGIO = {
  noches: { valor: (c, p) => (p.mapa ? c.nochesEn[p.mapa] || 0 : c.noches), texto: (p) => 'Sobrevive ' + (p.n === 1 ? 'una noche' : p.n + ' noches') + enLugarRefugio(p) },
  tiempo: { valor: (c, p) => c.tiempoEn[p.mapa] || 0, texto: (p) => 'Aguanta ' + p.n / 60 + ' minutos' + enLugarRefugio(p), segundos: true },
  jefe: { valor: (c, p) => (p.mapa ? c.jefesEn[p.mapa] || 0 : c.jefes), texto: (p) => 'Derrota a El Rey Completo' + vecesRefugio(p.n) + enLugarRefugio(p) },
  rival: { valor: (c, p) => c.rivales[p.id] || 0, texto: (p) => 'Derrota ' + RIVALES_REFUGIO[p.id] + vecesRefugio(p.n) },
  enemigos: { valor: (c) => c.enemigos, texto: (p) => 'Derrota a ' + p.n.toLocaleString('es-CL') + ' enemigos' },
  nivel: { valor: (c) => c.nivelMax, texto: (p) => 'Llega al nivel ' + p.n + ' en una noche' },
  razas: { valor: (c) => Object.keys(c.razas).length, texto: (p) => 'Sobrevive una noche con ' + p.n + ' razas distintas' },
  desafios: { valor: (c) => c.desafios, texto: (p) => 'Cumple ' + p.n + ' mini desafíos' },
  esquives: { valor: (c) => c.esquives, texto: (p) => 'Esquiva ' + p.n + ' ataques' },
  intacto: { valor: (c) => c.intactoMax, texto: (p) => 'Pasa ' + p.n / 60 + ' minutos seguidos sin perder vida', segundos: true },
  fusiones: { valor: (c) => c.fusionesMax, texto: (p) => 'Logra ' + p.n + ' fusiones en una noche' },
  tesoros: { valor: (c) => c.tesoros, texto: (p) => (p.n === 1 ? 'Encuentra un tesoro ultra raro' : 'Encuentra ' + p.n + ' tesoros distintos') },
  mejoras: { valor: (c) => c.mejoras, texto: (p) => 'Compra ' + p.n + ' mejoras para tus perros' },
  racha: { valor: (c) => c.rachaMax, texto: (p) => 'Cumple el desafío del día ' + p.n + ' días seguidos' }
};

// Todo lo que se puede pedir: las cuentas de los logros más las marcas por lugar y por mini jefe
function cuentasRefugio() {
  const c = cuentasLogros(null);
  const m = datosRefugio().marcas;
  const noches = datosDesbloqueo().noches;
  c.nochesEn = {}; c.tiempoEn = {}; c.jefesEn = {};
  listaMapas().forEach(({ id }) => {
    const n = Number(noches[id]) || 0;
    c.nochesEn[id] = n;
    // Las noches de antes de v0.77 también valen: amanecer es aguantar todo y derrotar al jefe
    c.tiempoEn[id] = Math.max(m.tiempo[id] || 0, n > 0 ? Math.round(duracionNocheMs() / 1000) : 0);
    c.jefesEn[id] = Math.max(m.jefes[id] || 0, n);
  });
  c.rivales = m.rivales;
  return c;
}

const minutosRefugio = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

// Lista de { texto, avance, parte (0 a 1), listo }. Sin requisitos: lista vacía
function requisitosRefugio(pide, cuentas) {
  if (!pide) return [];
  const c = cuentas || cuentasRefugio();
  return (Array.isArray(pide) ? pide : [pide]).map((p) => {
    const r = REQUISITOS_REFUGIO[p.tipo];
    const lleva = Math.min(p.n, r.valor(c, p));
    const como = r.segundos ? minutosRefugio : (n) => n.toLocaleString('es-CL');
    return { texto: r.texto(p), avance: como(lleva) + ' de ' + como(p.n), parte: lleva / p.n, listo: lleva >= p.n };
  });
}
const cumpleRefugio = (pide, cuentas) => requisitosRefugio(pide, cuentas).every((r) => r.listo);

// ---------------- Guardado ----------------
// { version: 1, obras: { patio: 2 }, adornos: { tele: 1 }, puestos: { living_1: 'tele' }, puestosEn: 1766430000000,
//   vistos: { 'victrola.0': 1 }, marcas: { tiempo: { plaza: 312 }, jefes: { plaza: 1 }, rivales: { gatoCapo: 2 } } }
//  puestos: qué adorno hay en cada hueco. vistos: partes que ya se anunciaron. marcas: hazañas por lugar y mini jefe

let REFUGIO_EN_MEMORIA = null;

function numerosRefugio(o) {
  const salida = {};
  if (o && typeof o === 'object' && !Array.isArray(o)) {
    Object.keys(o).forEach((k) => { const n = Math.floor(Number(o[k])); if (n > 0 && Number.isFinite(n)) salida[k] = n; });
  }
  return salida;
}

// Deja solo lo que se entiende. Lo que no se conoce (de una versión más nueva) se conserva
function limpiarRefugio(d) {
  const o = d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  const m = o.marcas && typeof o.marcas === 'object' ? o.marcas : {};
  const puestos = {};
  if (o.puestos && typeof o.puestos === 'object') Object.keys(o.puestos).forEach((h) => { if (typeof o.puestos[h] === 'string') puestos[h] = o.puestos[h]; });
  return {
    ...o, version: 1, obras: numerosRefugio(o.obras), adornos: numerosRefugio(o.adornos), puestos, puestosEn: Number(o.puestosEn) || 0,
    vistos: numerosRefugio(o.vistos), marcas: { ...m, tiempo: numerosRefugio(m.tiempo), jefes: numerosRefugio(m.jefes), rivales: numerosRefugio(m.rivales) }
  };
}

function datosRefugio() {
  if (REFUGIO_EN_MEMORIA) return REFUGIO_EN_MEMORIA;
  let d = null;
  try { d = JSON.parse(window.localStorage.getItem(CONFIG.REFUGIO.GUARDADO)); } catch (e) { d = null; }
  REFUGIO_EN_MEMORIA = limpiarRefugio(d);
  return REFUGIO_EN_MEMORIA;
}

function guardarRefugio() {
  try { window.localStorage.setItem(CONFIG.REFUGIO.GUARDADO, JSON.stringify(datosRefugio())); } catch (e) { /* sin guardado */ }
}

// "Borrar progreso" del Álbum. Las marcas quedan, igual que los logros y las noches
function borrarRefugio() {
  REFUGIO_EN_MEMORIA = limpiarRefugio({ marcas: datosRefugio().marcas });
  guardarRefugio();
}

// Al terminar una partida que cuenta (src/logros.js, sumarPartidaALogros)
function sumarPartidaARefugio(g) {
  const m = datosRefugio().marcas;
  const mapa = g.mapaId;
  m.tiempo[mapa] = Math.max(m.tiempo[mapa] || 0, Math.floor(g.tiempoSobrevivido / 1000));
  if (g.jefesDerrotados > 0) m.jefes[mapa] = (m.jefes[mapa] || 0) + g.jefesDerrotados;
  Object.keys(RIVALES_REFUGIO).forEach((id) => {
    const n = g.derrotadosPorTipo[id] || 0;
    if (n > 0) m.rivales[id] = (m.rivales[id] || 0) + n;
  });
  guardarRefugio();
}

// ---------------- Obras ----------------

const buscarPiezaRefugio = (id) => PIEZAS_REFUGIO.find((p) => p.id === id);
const buscarAdorno = (id) => ADORNOS_REFUGIO.find((a) => a.id === id);

// Etapas hechas: 0 = en ruinas, 3 = terminada. El living está habitable desde el principio
function etapaPieza(id) {
  const p = buscarPiezaRefugio(id);
  return p ? Math.min(p.obras.length, datosRefugio().obras[id] || 0) : 3;
}

// La próxima obra de la pieza, o null si ya está terminada
// { nombre, numero, de, precio, requisitos, cumple, alcanza, lista }
function proximaObra(id, cuentas) {
  const p = buscarPiezaRefugio(id);
  const n = etapaPieza(id);
  if (!p || n >= p.obras.length) return null;
  const precio = CONFIG.REFUGIO.OBRAS[id][n];
  const requisitos = requisitosRefugio(p.obras[n].pide, cuentas);
  const cumple = requisitos.every((r) => r.listo);
  const alcanza = huesitosGuardados() >= precio;
  return { nombre: p.obras[n].nombre, numero: n + 1, de: p.obras.length, precio, requisitos, cumple, alcanza, lista: cumple && alcanza };
}

// Paga y hace la próxima obra. true si se pudo
function hacerObra(id) {
  const o = proximaObra(id);
  if (!o || !o.lista) return false;
  sumarHuesitos(-o.precio);
  datosRefugio().obras[id] = o.numero;
  guardarRefugio();
  return true;
}

// ---------------- Adornos ----------------

const tieneAdorno = (id) => !!datosRefugio().adornos[id];

// { id, nombre, lugar, frase, precio, tiene, puestoEn, requisitos, partes, cumple, alcanza, listo }
// partes (solo los tesoros): [{ nombre, requisitos, tiene }]
function estadoAdorno(id, cuentas) {
  const a = buscarAdorno(id);
  const c = cuentas || cuentasRefugio();
  const partes = a.partes ? a.partes.map((p) => {
    const requisitos = requisitosRefugio(p.pide, c);
    return { nombre: p.nombre, requisitos, tiene: requisitos.every((r) => r.listo) };
  }) : null;
  const requisitos = requisitosRefugio(a.pide, c);
  const cumple = partes ? partes.every((p) => p.tiene) : requisitos.every((r) => r.listo);
  const precio = CONFIG.REFUGIO.ADORNOS[id];
  const alcanza = huesitosGuardados() >= precio;
  const tiene = tieneAdorno(id);
  const puestos = datosRefugio().puestos;
  return {
    id, nombre: a.nombre, lugar: a.lugar, frase: a.frase || '', precio, tiene, puestoEn: Object.keys(puestos).find((h) => puestos[h] === id) || null,
    requisitos, partes, cumple, alcanza, listo: !tiene && cumple && alcanza
  };
}

// Compra (o arma, si es por partes). true si se pudo
function comprarAdorno(id) {
  const e = estadoAdorno(id);
  if (!e.listo) return false;
  sumarHuesitos(-e.precio);
  datosRefugio().adornos[id] = 1;
  guardarRefugio();
  return true;
}

// Hay uno solo de cada uno: si estaba en otro hueco, se mueve. id null: lo que había se guarda
function ponerAdorno(hueco, id) {
  const d = datosRefugio();
  if (id && !tieneAdorno(id)) return false;
  Object.keys(d.puestos).forEach((h) => { if (h === hueco || d.puestos[h] === id) delete d.puestos[h]; });
  if (id) d.puestos[hueco] = id;
  d.puestosEn = Date.now();
  guardarRefugio();
  return true;
}

// Partes de tesoros que se acaban de ganar y todavía no se anuncian. Las marca como vistas
// [{ adorno, nombre, tiene, de }], por ejemplo "Manivela (2 de 4) de La victrola"
function partesNuevasRefugio() {
  const d = datosRefugio();
  const c = cuentasRefugio();
  const nuevas = [];
  ADORNOS_REFUGIO.filter((a) => a.partes).forEach((a) => {
    const tiene = a.partes.map((p) => cumpleRefugio(p.pide, c));
    let van = a.partes.filter((p, i) => tiene[i] && d.vistos[a.id + '.' + i]).length; // si llegan dos juntas: 1 de 4 y 2 de 4
    a.partes.forEach((p, i) => {
      if (!tiene[i] || d.vistos[a.id + '.' + i]) return;
      d.vistos[a.id + '.' + i] = 1;
      nuevas.push({ adorno: a.nombre, nombre: p.nombre, tiene: ++van, de: a.partes.length });
    });
  });
  if (nuevas.length) guardarRefugio();
  return nuevas;
}

// ¿Hay algo que se pueda hacer ahora? (el punto de luz del botón del menú)
function refugioTieneAlgo() {
  const c = cuentasRefugio();
  return PIEZAS_REFUGIO.some((p) => { const o = proximaObra(p.id, c); return o && o.lista; }) ||
    ADORNOS_REFUGIO.some((a) => a.partes && estadoAdorno(a.id, c).listo);
}

// ---------------- Juntar con la nube (src/nube.js) ----------------

function juntarRefugio(nube, aqui, base) {
  if (!nube) return limpiarRefugio(aqui);
  if (!aqui) return limpiarRefugio(nube);
  const n = limpiarRefugio(nube);
  const a = limpiarRefugio(aqui);
  const b = base ? limpiarRefugio(base) : null;
  // Si cambió en un solo lado, manda ese (también al borrar el progreso). En los dos: lo más avanzado
  const elegir = (k) => {
    if (b && textoProgreso(a[k]) === textoProgreso(b[k])) return n[k];
    if (b && textoProgreso(n[k]) === textoProgreso(b[k])) return a[k];
    return juntarMapa(n[k], a[k], undefined, juntarMayor);
  };
  const suma = (k) => juntarMapa(n.marcas[k], a.marcas[k], b ? b.marcas[k] : undefined, juntarSuma);
  const adornos = elegir('adornos');
  const reciente = a.puestosEn > n.puestosEn ? a : n;
  const puestos = {};
  Object.keys(reciente.puestos).forEach((h) => { if (adornos[reciente.puestos[h]]) puestos[h] = reciente.puestos[h]; });
  return {
    ...n, obras: elegir('obras'), adornos, puestos, puestosEn: reciente.puestosEn, vistos: juntarMapa(n.vistos, a.vistos, undefined, juntarMayor),
    marcas: { ...n.marcas, tiempo: juntarMapa(n.marcas.tiempo, a.marcas.tiempo, undefined, juntarMayor), jefes: suma('jefes'), rivales: suma('rivales') }
  };
}
