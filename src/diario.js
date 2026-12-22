// v0.75: el desafío del día. Una noche especial distinta cada día, igual para todos:
// un perro, un lugar, dos reglas que cambian el juego y un objetivo con premio en huesitos.
//  - Sale de la fecha (sorteoDelDia), así que no necesita internet.
//  - El premio se cobra una vez al día y crece con la racha de días seguidos.
//  - No se mezcla con el ranking normal, porque las reglas cambian: tiene su propia tabla de cada día
//    (src/online.js). Las noches y los tesoros sí cuentan.
// Los números están en src/config.js, sección DIARIO. La pantalla: src/scenes/DiarioScene.js

// Cada regla cambia algo de la partida (reglaDiario): 1.5 = 50% más. Sin la clave, no cambia.
// VIDA, DANO, CANTIDAD: de los enemigos. VIDA_PERRO, MORDIDA, VELOCIDAD, XP, ESQUIVE, COMIDA: del perro.
const REGLAS_DIARIO = [
  { id: 'enjambre', nombre: 'Barrio lleno', texto: 'Llegan 50% más enemigos, pero aguantan 25% menos.', CANTIDAD: 1.5, VIDA: 0.75 },
  { id: 'duros', nombre: 'Cuero duro', texto: 'Los enemigos aguantan 40% más. Los huesos dan 30% más experiencia.', VIDA: 1.4, XP: 1.3 },
  { id: 'cristal', nombre: 'Perro de cristal', texto: 'Tienes la mitad de la vida, pero tu mordida hace el doble de daño.', VIDA_PERRO: 0.5, MORDIDA: 2 },
  { id: 'ligeras', nombre: 'Patas con alas', texto: 'Corres 25% más rápido, pero los enemigos pegan 30% más.', VELOCIDAD: 1.25, DANO: 1.3 },
  { id: 'reflejo', nombre: 'Puro reflejo', texto: 'El esquive se recarga tres veces más rápido, pero los enemigos pegan 50% más.', ESQUIVE: 3, DANO: 1.5 },
  { id: 'ayuno', nombre: 'Estómago vacío', texto: 'No hay comida en el suelo. Los huesos dan 50% más experiencia.', COMIDA: 0, XP: 1.5 }
];
// Parejas que no salen juntas (serían demasiado difíciles)
const REGLAS_SEPARADAS = [['cristal', 'ligeras'], ['cristal', 'reflejo'], ['ligeras', 'reflejo']];

// Objetivos. valor(g): cuánto lleva la partida
const OBJETIVOS_DIARIO = [
  { id: 'tiempo', texto: (n) => 'Aguanta ' + n + ' minutos', valor: (g) => Math.floor(g.tiempoSobrevivido / 60000), unidad: 'minutos' },
  { id: 'enemigos', texto: (n) => 'Derrota a ' + n + ' enemigos', valor: (g) => g.derrotados, unidad: 'enemigos' },
  { id: 'nivel', texto: (n) => 'Llega al nivel ' + n, valor: (g) => g.nivel, unidad: 'nivel' },
  { id: 'esquives', texto: (n) => 'Esquiva ' + n + ' ataques', valor: (g) => g.esquivesLogrados, unidad: 'esquives' },
  { id: 'desafios', texto: (n) => 'Cumple ' + n + ' mini desafíos', valor: (g) => g.desafiosCompletados.length, unidad: 'desafíos' }
];

// ---------------- Fechas (hora del equipo del jugador): '2026-12-22' ----------------

function textoDia(fecha) {
  const dos = (n) => String(n).padStart(2, '0');
  return fecha.getFullYear() + '-' + dos(fecha.getMonth() + 1) + '-' + dos(fecha.getDate());
}
function hoyDiario() {
  return textoDia(new Date());
}
function diaAnterior(dia) {
  const [a, m, d] = dia.split('-').map(Number);
  return textoDia(new Date(a, m - 1, d - 1, 12));
}
function msHastaManana() {
  const a = new Date();
  return new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1).getTime() - a.getTime();
}

// ---------------- El desafío de un día ----------------

// Números al azar que siempre salen iguales para la misma fecha
function sorteoDelDia(dia) {
  let s = 2166136261;
  for (let i = 0; i < dia.length; i++) s = Math.imul(s ^ dia.charCodeAt(i), 16777619);
  const siguiente = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return (lista) => lista[Math.floor(siguiente() * lista.length)];
}

// { dia, raza, mapa, mapaDelDia, reglas: [r1, r2], objetivo, meta }
function desafioDelDia(dia) {
  const d = dia || hoyDiario();
  const elegir = sorteoDelDia(d);
  const raza = elegir(RAZAS.filter((r) => CONFIG.RAZAS[r.id] && !CONFIG.RAZAS[r.id].BLOQUEADA)).id;
  const mapa = elegir(listaMapas()).id;
  const r1 = elegir(REGLAS_DIARIO);
  const r2 = elegir(REGLAS_DIARIO.filter((r) => r !== r1 && !REGLAS_SEPARADAS.some((p) => p.includes(r.id) && p.includes(r1.id))));
  const objetivo = elegir(OBJETIVOS_DIARIO);
  // Si todavía no abriste ese lugar, se juega en el primero: da el mismo premio, pero no entra a la tabla
  // del día (en la plaza es más fácil). mapaDelDia es el que tocó para todos.
  return { dia: d, raza, mapa: desbloqueadoJugando(mapa) ? mapa : CONFIG.MAPAS.INICIAL, mapaDelDia: mapa, reglas: [r1, r2], objetivo, meta: CONFIG.DIARIO.METAS[objetivo.id] };
}

// ¿Es el desafío de verdad, el mismo para todos? (si no, no entra a la tabla del día)
function desafioReal(d) {
  return d.mapa === d.mapaDelDia;
}

// La tabla de ese día (para cargarRanking, src/online.js). El perro y el lugar van en el filtro: si alguien
// envía otra cosa, o si con una versión nueva cambia el sorteo, no se mezcla.
function filtroDiario(d) {
  return { dia: d.dia, mapa: d.mapaDelDia, raza: d.raza };
}

// Cuánto cambia algo por las reglas del día (1 = nada; las partidas normales, siempre 1)
function reglaDiario(escena, clave) {
  if (!escena.diario) return 1;
  return escena.diario.reglas.reduce((t, r) => t * (r[clave] === undefined ? 1 : r[clave]), 1);
}

// ---------------- Guardado en el navegador ----------------
// { ultimo: '2026-12-22', racha: 3, mejorRacha: 5, total: 12 }  (ultimo = último día cumplido)

let DIARIO_EN_MEMORIA = null;

function datosDiario() {
  if (DIARIO_EN_MEMORIA) return DIARIO_EN_MEMORIA;
  let d = null;
  try { d = JSON.parse(window.localStorage.getItem(CONFIG.DIARIO.GUARDADO)); } catch (e) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  const num = (n) => (Number(n) > 0 ? Math.floor(Number(n)) : 0);
  DIARIO_EN_MEMORIA = {
    ultimo: /^\d{4}-\d{2}-\d{2}$/.test(d.ultimo) ? d.ultimo : '', racha: num(d.racha), mejorRacha: num(d.mejorRacha), total: num(d.total)
  };
  return DIARIO_EN_MEMORIA;
}

function guardarDiario() {
  try { window.localStorage.setItem(CONFIG.DIARIO.GUARDADO, JSON.stringify(datosDiario())); } catch (e) { /* sin guardado */ }
}

function diarioCumplidoHoy() {
  return datosDiario().ultimo === hoyDiario();
}

// Días seguidos (0 si ayer no lo cumpliste)
function rachaDiario() {
  const d = datosDiario();
  return d.ultimo === hoyDiario() || d.ultimo === diaAnterior(hoyDiario()) ? d.racha : 0;
}

// Premio si llevas esa cantidad de días seguidos contando este
function premioDiario(racha) {
  const C = CONFIG.DIARIO;
  return C.PREMIO + Math.min(C.RACHA_TOPE, Math.max(1, racha)) * C.PREMIO_POR_RACHA - C.PREMIO_POR_RACHA;
}

// Marca el día como cumplido y paga. Devuelve los huesitos ganados (0 si ya estaba cobrado)
function cobrarDiario(dia) {
  const d = datosDiario();
  if (d.ultimo >= dia) return 0;
  d.racha = d.ultimo === diaAnterior(dia) ? d.racha + 1 : 1;
  d.ultimo = dia;
  d.mejorRacha = Math.max(d.mejorRacha, d.racha);
  d.total++;
  guardarDiario();
  const premio = premioDiario(d.racha);
  sumarHuesitos(premio);
  return premio;
}

// ---------------- En la partida ----------------

function iniciarDiario(escena) {
  escena.diarioListo = false;   // true cuando la partida llega al objetivo
  escena.diarioPreguntado = false; // src/fin_partida.js: ya se preguntó si hay tabla del día
  escena.premioDiario = 0;
  escena.esperaDiario = 0;
  if (!escena.diario) return;
  const { reglas, objetivo, meta } = escena.diario;
  escena.time.delayedCall(3200, () => { // después del aviso de la primera fase
    if (escena.gameOver) return;
    escena.mostrarAviso(reglas.map((r) => r.nombre).join(' y '), '#ffc46e');
    escena.mostrarAviso('Objetivo: ' + objetivo.texto(meta), '#ffffff');
  });
}

function textoProgresoDiario(escena) {
  const { objetivo, meta } = escena.diario;
  return Math.min(meta, objetivo.valor(escena)) + ' de ' + meta + (objetivo.id === 'nivel' ? '' : ' ' + objetivo.unidad);
}

function actualizarDiario(escena, delta) {
  if (!escena.diario || escena.diarioListo) return;
  escena.esperaDiario += delta;
  if (escena.esperaDiario < 300) return;
  escena.esperaDiario = 0;
  if (!revisarDiario(escena)) return;
  sonido(escena, 'logro');
  escena.mostrarAviso('¡Desafío del día cumplido!', '#8dffb0');
  if (escena.premioDiario) escena.mostrarAviso('+' + escena.premioDiario + ' huesitos', '#ffc46e');
}

// true si la partida acaba de llegar al objetivo (paga aquí mismo)
function revisarDiario(escena) {
  if (!escena.diario || escena.diarioListo) return false;
  if (escena.diario.objetivo.valor(escena) < escena.diario.meta) return false;
  escena.diarioListo = true;
  if (!escena.partidaDePrueba) escena.premioDiario = cobrarDiario(escena.diario.dia);
  return true;
}
