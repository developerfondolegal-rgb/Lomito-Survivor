// v0.75: logros con recompensa en huesitos.
//  - Se logran solos: en la partida sale un aviso y los huesitos se suman enseguida.
//  - Cuentan todas las partidas (también las de dos y el desafío del día), menos las de prueba.
//  - Lo que ya tenías antes de v0.75 (noches, tesoros, mejoras) cuenta desde el principio.
// La pantalla: src/scenes/LogrosScene.js. El guardado viaja con la cuenta (src/nube.js).
//
// Para agregar uno: copia una línea. id: no se cambia nunca (es el guardado). valor(c): cuánto llevas;
// c es lo que devuelve cuentasLogros(). icono: 'raza:<id>', una textura o 'instinto:<id>'.

const LOGROS = [
  { id: 'mordidas1', nombre: 'Primeros dientes', texto: 'Derrota a 100 enemigos', meta: 100, premio: 20, icono: 'nuevo_rival', valor: (c) => c.enemigos },
  { id: 'mordidas2', nombre: 'Barrio tranquilo', texto: 'Derrota a 1.000 enemigos', meta: 1000, premio: 60, icono: 'nuevo_manada', valor: (c) => c.enemigos },
  { id: 'mordidas3', nombre: 'Leyenda del barrio', texto: 'Derrota a 10.000 enemigos', meta: 10000, premio: 250, icono: 'nuevo_pitbullPandilla', valor: (c) => c.enemigos },
  { id: 'rey1', nombre: 'Rey sin corona', texto: 'Derrota a El Rey Completo', meta: 1, premio: 40, icono: 'nuevo_jefePlaza', valor: (c) => c.jefes },
  { id: 'rey2', nombre: 'Cazador de reyes', texto: 'Derrota a El Rey Completo 10 veces', meta: 10, premio: 200, icono: 'nuevo_jefePlaza', valor: (c) => c.jefes },
  { id: 'mini1', nombre: 'Los pesados', texto: 'Derrota a 5 mini jefes', meta: 5, premio: 80, icono: 'nuevo_gatoCapo', valor: (c) => c.minijefes },
  { id: 'noche1', nombre: 'Primer amanecer', texto: 'Sobrevive una noche', meta: 1, premio: 50, icono: 'raza:quiltro', valor: (c) => c.noches },
  { id: 'noche2', nombre: 'Trasnochador', texto: 'Sobrevive 5 noches', meta: 5, premio: 120, icono: 'raza:beagle', valor: (c) => c.noches },
  { id: 'noche3', nombre: 'Dueño de la noche', texto: 'Sobrevive 20 noches', meta: 20, premio: 300, icono: 'raza:pitbull', valor: (c) => c.noches },
  { id: 'lugares', nombre: 'Conoce el barrio', texto: 'Sobrevive una noche en cada lugar', meta: 3, premio: 200, icono: 'nuevo_perrera', valor: (c) => c.lugares },
  { id: 'razas', nombre: 'Toda la jauría', texto: 'Sobrevive una noche con cada raza', meta: RAZAS.length, premio: 400, icono: 'raza:chowchow', valor: (c) => Object.keys(c.razas).length },
  { id: 'nivel1', nombre: 'Buen alumno', texto: 'Llega al nivel 15 en una noche', meta: 15, premio: 40, icono: 'hueso', valor: (c) => c.nivelMax },
  { id: 'nivel2', nombre: 'Perro viejo', texto: 'Llega al nivel 25 en una noche', meta: 25, premio: 120, icono: 'hueso', valor: (c) => c.nivelMax },
  { id: 'esquive1', nombre: 'Por un pelo', texto: 'Esquiva 50 ataques', meta: 50, premio: 40, icono: 'raza:galgo', valor: (c) => c.esquives },
  { id: 'esquive2', nombre: 'Como el agua', texto: 'Esquiva 500 ataques', meta: 500, premio: 150, icono: 'nuevo_limpiavidrios', valor: (c) => c.esquives },
  { id: 'intacto', nombre: 'Ni un rasguño', texto: 'Pasa 3 minutos seguidos sin perder vida', meta: 180, premio: 100, icono: 'raza:grandanes', valor: (c) => c.intactoMax, segundos: true },
  { id: 'desafio1', nombre: 'Cumplidor', texto: 'Cumple 10 mini desafíos', meta: 10, premio: 40, icono: 'huella', valor: (c) => c.desafios },
  { id: 'desafio2', nombre: 'Siempre dispuesto', texto: 'Cumple 50 mini desafíos', meta: 50, premio: 150, icono: 'huella', valor: (c) => c.desafios },
  { id: 'fusiones', nombre: 'Buena mezcla', texto: 'Logra 3 fusiones en una noche', meta: 3, premio: 80, icono: 'collar', valor: (c) => c.fusionesMax },
  { id: 'tesoro1', nombre: 'Buen olfato', texto: 'Encuentra un tesoro ultra raro', meta: 1, premio: 30, icono: 'col_sweater', valor: (c) => c.tesoros },
  { id: 'tesoro2', nombre: 'Coleccionista', texto: 'Encuentra 10 tesoros distintos', meta: 10, premio: 150, icono: 'col_antifaz', valor: (c) => c.tesoros },
  { id: 'arbol', nombre: 'Perro entrenado', texto: 'Compra 5 mejoras para tus perros', meta: 5, premio: 50, icono: 'pelota', valor: (c) => c.mejoras },
  { id: 'diario1', nombre: 'El del día', texto: 'Cumple un desafío del día', meta: 1, premio: 20, icono: 'nuevo_paloma', valor: (c) => c.diarios },
  { id: 'diario2', nombre: 'Constante', texto: 'Cumple el desafío del día 7 días seguidos', meta: 7, premio: 200, icono: 'placa', valor: (c) => c.rachaMax }
];

// Lo que se guarda: sumas de todas las partidas y mejores marcas de una sola
const CUENTAS_SUMA = ['enemigos', 'jefes', 'minijefes', 'esquives', 'desafios'];
const CUENTAS_MAXIMO = ['nivelMax', 'intactoMax', 'fusionesMax'];

// ---------------- Guardado en el navegador ----------------
// { cuentas: { enemigos: 143, nivelMax: 9, ... }, razas: { quiltro: 1 }, logrados: { noche1: '2026-12-22' } }

let LOGROS_EN_MEMORIA = null;

function datosLogros() {
  if (LOGROS_EN_MEMORIA) return LOGROS_EN_MEMORIA;
  let d = null;
  try { d = JSON.parse(window.localStorage.getItem(CONFIG.LOGROS.GUARDADO)); } catch (e) { d = null; }
  const objeto = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  d = objeto(d);
  const cuentas = {};
  CUENTAS_SUMA.concat(CUENTAS_MAXIMO).forEach((k) => {
    const n = Number(objeto(d.cuentas)[k]);
    cuentas[k] = n > 0 && Number.isFinite(n) ? Math.floor(n) : 0;
  });
  LOGROS_EN_MEMORIA = { cuentas, razas: { ...objeto(d.razas) }, logrados: { ...objeto(d.logrados) } };
  return LOGROS_EN_MEMORIA;
}

function guardarLogros() {
  try { window.localStorage.setItem(CONFIG.LOGROS.GUARDADO, JSON.stringify(datosLogros())); } catch (e) { /* sin guardado */ }
}

// ---------------- Cuentas ----------------

// Lo que lleva esta partida
function cuentasDePartida(g) {
  const T = g.derrotadosPorTipo;
  const mini = Object.keys(T).reduce((t, id) => t + (id === 'tripaseca' || (CONFIG.ENEMIGOS[id] || {}).MINIJEFE ? T[id] : 0), 0);
  return {
    enemigos: g.derrotados, jefes: g.jefesDerrotados, minijefes: mini, esquives: g.esquivesLogrados,
    desafios: g.desafiosCompletados.length, nivelMax: g.nivel, intactoMax: Math.floor(g.intactoMejorMs / 1000),
    fusionesMax: Object.keys(g.fusiones).length
  };
}

function partidaCuenta(g) {
  return !!g && !g.partidaDePrueba && !g.logrosSumados;
}

// Todo lo que llevas, con la partida en curso (g) si la hay
function cuentasLogros(g) {
  const d = datosLogros();
  const c = { ...d.cuentas, razas: d.razas };
  if (partidaCuenta(g)) {
    const p = cuentasDePartida(g);
    CUENTAS_SUMA.forEach((k) => { c[k] += p[k]; });
    CUENTAS_MAXIMO.forEach((k) => { c[k] = Math.max(c[k], p[k]); });
  }
  const noches = datosDesbloqueo().noches;
  const enLugar = (m) => Number(noches[m.id]) || 0;
  c.noches = listaMapas().reduce((t, m) => t + enLugar(m), 0);
  c.lugares = listaMapas().filter((m) => enLugar(m) > 0).length;
  c.tesoros = coleccionablesQueTienes().length;
  c.mejoras = RAZAS.reduce((t, r) => t + mejorasCompradas(r.id), 0) + nivelColmillos();
  c.diarios = datosDiario().total;
  c.rachaMax = datosDiario().mejorRacha;
  return c;
}

// Marca los logros recién cumplidos, suma sus huesitos y los devuelve
function revisarLogros(g) {
  const d = datosLogros();
  const c = cuentasLogros(g);
  const nuevos = LOGROS.filter((l) => !d.logrados[l.id] && l.valor(c) >= l.meta);
  if (!nuevos.length) return nuevos;
  nuevos.forEach((l) => { d.logrados[l.id] = hoyDiario(); });
  guardarLogros();
  sumarHuesitos(nuevos.reduce((t, l) => t + l.premio, 0));
  return nuevos;
}

function textoLogrosNuevos(lista) {
  const premio = lista.reduce((t, l) => t + l.premio, 0);
  return (lista.length === 1 ? 'Logro: ' + lista[0].nombre : lista.length + ' logros nuevos') + ' +' + premio;
}

// ---------------- En la partida ----------------

function iniciarLogros(g) {
  g.logrosSumados = false;
  g.logrosPartida = [];      // los que se lograron en esta partida (pantalla final)
  g.intactoMs = 0;           // tiempo seguido sin perder vida (J1)
  g.intactoMejorMs = 0;
  g.vidaLogros = g.vida;
  g.esperaLogros = 0;
  // Si se sale o se reinicia a mitad de partida, lo hecho hasta ahí también cuenta
  g.events.once('shutdown', () => sumarPartidaALogros(g));
}

function actualizarLogros(g, delta) {
  g.intactoMs = g.vida < g.vidaLogros ? 0 : g.intactoMs + delta;
  g.vidaLogros = g.vida;
  g.intactoMejorMs = Math.max(g.intactoMejorMs, g.intactoMs);
  g.esperaLogros += delta;
  if (g.esperaLogros < 1000 || g.partidaDePrueba) return;
  g.esperaLogros = 0;
  const nuevos = revisarLogros(g);
  if (!nuevos.length) return;
  g.logrosPartida.push(...nuevos);
  sonido(g, 'logro');
  g.mostrarAviso(textoLogrosNuevos(nuevos) + ' huesitos', '#ffc46e');
}

// Pasa lo de la partida a las cuentas guardadas (una sola vez)
function sumarPartidaALogros(g) {
  if (!partidaCuenta(g)) return;
  const c = datosLogros().cuentas;
  const p = cuentasDePartida(g);
  CUENTAS_SUMA.forEach((k) => { c[k] += p[k]; });
  CUENTAS_MAXIMO.forEach((k) => { c[k] = Math.max(c[k], p[k]); });
  g.logrosSumados = true;
  guardarLogros();
  sumarPartidaARefugio(g); // v0.77: marcas por lugar y mini jefe (src/refugio.js)
}

// Al terminar la partida (src/fin_partida.js, después de registrar la noche)
function cerrarLogros(g, victoria) {
  if (g.partidaDePrueba) return [];
  if (victoria) {
    datosLogros().razas[g.razaId] = 1;
    if (g.coop && g.jugador2) datosLogros().razas[g.jugador2.razaId] = 1;
  }
  sumarPartidaALogros(g);
  g.logrosPartida.push(...revisarLogros(null));
  return g.logrosPartida;
}
