// v0.75: progreso en la nube. Con la sesión de Google iniciada, los huesitos, tesoros, mejoras,
// noches, mejores puntajes, logros y el desafío del día te siguen a cualquier equipo.
//  - El juego sigue leyendo y escribiendo en el navegador, como siempre. Este archivo copia eso a la
//    tabla progresos (supabase/migraciones/004_progreso.sql) y trae lo que se guardó en otro equipo.
//  - Sin sesión, sin internet o sin la tabla, no hace nada y no se pierde nada.
//
// Cómo sabe qué cambió: guarda una copia de lo último que quedó igual en los dos lados (la "base").
//  - Solo cambió aquí: se sube. Solo cambió en la nube: se baja.
//  - Cambió en los dos: se juntan. Lo que se suma (huesitos, copias) se suma: nube + (aquí − base).
//  - Primera vez con esta cuenta en este navegador (sin base): queda lo mayor de cada lado.
//  - Cada guardado sube la "revision". Si otro equipo guardó antes, no se pisa: se baja y se junta.

const NUBE = {
  estado: '',          // '' | 'guardando' | 'lista' | 'error' | 'sinTabla' (lo muestra MenuScene)
  ocupada: false,
  revisada: null,      // id de la cuenta que ya se comparó con la nube en esta visita
  revisadaEn: 0,
  esperarHasta: 0      // después de un error, no insiste hasta este momento
};
const NUBE_GUARDADO = 'lomitoSurvivor_nube';           // { usuario, revision, base }
const NUBE_RESPALDO = 'lomitoSurvivor_nube_respaldo_'; // + id: progreso de otra cuenta usada en este navegador

// ---------------- Juntar y aplicar el progreso ----------------

function recolectarProgreso() {
  const a = datosArbol();
  const razas = {};
  Object.keys(a.razas).forEach((id) => { razas[id] = { ramas: { ...a.razas[id] }, gastado: a.gastado[id] || 0 }; });
  const copias = {};
  Object.keys(datosColeccion().copias).forEach((id) => { if (copiasColeccionable(id) > 0) copias[id] = copiasColeccionable(id); });
  const l = datosLogros();
  return {
    version: 1,
    huesitos: huesitosGuardados(),
    copias,
    arbol: { razas, general: { ramas: { ...a.general }, gastado: a.gastadoGeneral } },
    noches: { ...datosDesbloqueo().noches },
    mejores: leerGuardadoNube(GUARDADO_MEJOR) || {},
    logros: { cuentas: { ...l.cuentas }, razas: { ...l.razas }, logrados: { ...l.logrados } },
    diario: { ...datosDiario() },
    refugio: JSON.parse(JSON.stringify(datosRefugio())) // v0.77 (src/refugio.js)
  };
}

function aplicarProgreso(p) {
  const razas = {};
  const gastado = {};
  const deArbol = p.arbol || {};
  Object.keys(deArbol.razas || {}).forEach((id) => { razas[id] = deArbol.razas[id].ramas; gastado[id] = deArbol.razas[id].gastado; });
  const general = deArbol.general || {};
  guardarEnNavegadorNube(CONFIG.HUESITOS.GUARDADO, { version: 1, total: p.huesitos || 0 });
  guardarEnNavegadorNube(CONFIG.COLECCION_GUARDADO, { version: 1, copias: p.copias || {} });
  guardarEnNavegadorNube(CONFIG.ARBOL.GUARDADO, { version: 1, razas, gastado, general: general.ramas || {}, gastadoGeneral: general.gastado || 0 });
  guardarEnNavegadorNube(CONFIG.MAPAS.GUARDADO_DESBLOQUEO, { noches: p.noches || {}, todos: datosDesbloqueo().todos });
  guardarEnNavegadorNube(GUARDADO_MEJOR, p.mejores || {});
  guardarEnNavegadorNube(CONFIG.LOGROS.GUARDADO, p.logros || {});
  guardarEnNavegadorNube(CONFIG.DIARIO.GUARDADO, p.diario || {});
  guardarEnNavegadorNube(CONFIG.REFUGIO.GUARDADO, limpiarRefugio(p.refugio));
  // Que cada archivo lo vuelva a leer (y a revisar) del navegador
  HUESITOS_EN_MEMORIA = null;
  COLECCION_EN_MEMORIA = null;
  ARBOL_EN_MEMORIA = null;
  LOGROS_EN_MEMORIA = null;
  DIARIO_EN_MEMORIA = null;
  REFUGIO_EN_MEMORIA = null;
}

function leerGuardadoNube(clave) {
  try {
    const d = JSON.parse(window.localStorage.getItem(clave));
    return d && typeof d === 'object' ? d : null;
  } catch (e) { return null; }
}
function guardarEnNavegadorNube(clave, datos) {
  window.localStorage.setItem(clave, JSON.stringify(datos));
}

// Texto con las claves en orden: dos progresos iguales dan el mismo texto
function textoProgreso(v) {
  if (!v || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v);
  if (Array.isArray(v)) return '[' + v.map(textoProgreso).join() + ']';
  return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + textoProgreso(v[k])).join() + '}';
}

// ---------------- Juntar dos progresos ----------------

const mapaNube = (m) => (m && typeof m === 'object' && !Array.isArray(m) ? m : {});
const numeroNube = (n) => (Number.isFinite(Number(n)) ? Number(n) : 0);

// Algo que se suma y se gasta. Sin base, lo mayor
function juntarSuma(nube, aqui, base) {
  if (base === undefined) return Math.max(numeroNube(nube), numeroNube(aqui));
  return Math.max(0, numeroNube(nube) + numeroNube(aqui) - numeroNube(base));
}
// Lo mismo con cada clave de una lista { id: cantidad }
function juntarMapa(nube, aqui, base, fn) {
  const n = mapaNube(nube);
  const a = mapaNube(aqui);
  const salida = {};
  new Set(Object.keys(n).concat(Object.keys(a))).forEach((k) => {
    const v = fn(n[k], a[k], base === undefined ? undefined : mapaNube(base)[k] || 0);
    if (v) salida[k] = v;
  });
  return salida;
}
const juntarMayor = (nube, aqui) => Math.max(numeroNube(nube), numeroNube(aqui));

// Mejoras de un perro: si cambiaron en un solo lado, manda ese (también al reiniciar el árbol)
function juntarMejoras(nube, aqui, base) {
  if (!nube) return aqui;
  if (!aqui) return nube;
  if (base) {
    if (textoProgreso(aqui) === textoProgreso(base)) return nube;
    if (textoProgreso(nube) === textoProgreso(base)) return aqui;
  }
  return { ramas: juntarMapa(nube.ramas, aqui.ramas, undefined, juntarMayor), gastado: juntarSuma(nube.gastado, aqui.gastado, base ? base.gastado : undefined) };
}

function juntarProgreso(nube, aqui, base) {
  const b = base || null;
  const de = (o, k) => (o ? mapaNube(o)[k] : undefined);
  const an = mapaNube(nube.arbol);
  const aa = mapaNube(aqui.arbol);
  const ab = b ? mapaNube(b.arbol) : {};
  const razas = {};
  new Set(Object.keys(mapaNube(an.razas)).concat(Object.keys(mapaNube(aa.razas)))).forEach((id) => {
    razas[id] = juntarMejoras(mapaNube(an.razas)[id], mapaNube(aa.razas)[id], mapaNube(ab.razas)[id]);
  });
  const ln = mapaNube(nube.logros);
  const la = mapaNube(aqui.logros);
  const cuentas = {};
  CUENTAS_SUMA.forEach((k) => { cuentas[k] = juntarSuma(de(ln.cuentas, k), de(la.cuentas, k), b ? numeroNube(de(mapaNube(b.logros).cuentas, k)) : undefined); });
  CUENTAS_MAXIMO.forEach((k) => { cuentas[k] = juntarMayor(de(ln.cuentas, k), de(la.cuentas, k)); });
  const dn = mapaNube(nube.diario);
  const da = mapaNube(aqui.diario);
  const nuevo = String(dn.ultimo || '') > String(da.ultimo || '') ? dn : da;
  return {
    ...nube, // si una versión más nueva guardó algo más, no se pierde
    version: 1,
    huesitos: juntarSuma(nube.huesitos, aqui.huesitos, b ? b.huesitos : undefined),
    copias: juntarMapa(nube.copias, aqui.copias, b ? mapaNube(b.copias) : undefined, juntarSuma),
    arbol: { razas, general: juntarMejoras(an.general, aa.general, ab.general) },
    noches: juntarMapa(nube.noches, aqui.noches, b ? mapaNube(b.noches) : undefined, juntarSuma),
    mejores: juntarMapa(nube.mejores, aqui.mejores, undefined, juntarMayor),
    logros: { cuentas, razas: { ...mapaNube(ln.razas), ...mapaNube(la.razas) }, logrados: { ...mapaNube(la.logrados), ...mapaNube(ln.logrados) } },
    diario: { ultimo: nuevo.ultimo || '', racha: numeroNube(nuevo.racha), mejorRacha: juntarMayor(dn.mejorRacha, da.mejorRacha), total: juntarMayor(dn.total, da.total) },
    refugio: juntarRefugio(nube.refugio, aqui.refugio, b ? b.refugio : undefined)
  };
}

// ---------------- Ir y venir de la nube ----------------

function ponerEstadoNube(estado) {
  if (NUBE.estado === estado) return;
  NUBE.estado = estado;
  avisarCambioOnline();
}

// No se cambia el progreso en medio de una partida, una compra o una apuesta
function momentoParaNube() {
  if (typeof game === 'undefined' || !game || !game.scene) return false;
  const g = game.scene.getScene('GameScene');
  if (g && (g.scene.isActive() || g.scene.isPaused()) && !g.gameOver) return false;
  return !['ArbolScene', 'AlbumScene', 'ApuestasScene', 'RefugioScene'].some((n) => game.scene.isActive(n));
}

function sincronizarNube() {
  const id = ONLINE.usuario && ONLINE.usuario.id;
  if (!CONFIG.ONLINE.NUBE || !onlineDisponible() || !id || NUBE.ocupada || NUBE.estado === 'sinTabla' ||
      Date.now() < NUBE.esperarHasta || !momentoParaNube()) return Promise.resolve();
  NUBE.ocupada = true;
  ponerEstadoNube('guardando');
  return pasoNube(id, 3)
    .then(() => {
      NUBE.revisada = id;
      NUBE.revisadaEn = Date.now();
      ponerEstadoNube('lista');
    })
    .catch((e) => {
      if (e && e.aplazado) { ponerEstadoNube(''); return; }
      if (e && (e.code === 'PGRST205' || e.code === '42P01')) { // falta 004_progreso.sql
        console.warn('Progreso en la nube apagado: falta la tabla progresos en Supabase.');
        ponerEstadoNube('sinTabla');
        return;
      }
      console.warn('No se pudo guardar en la nube:', e);
      NUBE.esperarHasta = Date.now() + CONFIG.ONLINE.NUBE_REINTENTO_MS;
      ponerEstadoNube('error');
    })
    .then(() => { NUBE.ocupada = false; });
}

// Baja, junta y sube. Si otro equipo guardó en el medio, vuelve a empezar (hasta "intentos" veces).
// Cada subida lleva una "marca" que se anota antes de enviarla: si la conexión se corta justo después y no
// llega la respuesta, la próxima vez se reconoce como propia y no se suma dos veces.
function pasoNube(id, intentos) {
  const tabla = () => ONLINE.cliente.from('progresos');
  const seguir = () => { // no sigue si se cambió de cuenta o si empezó una partida
    if (!ONLINE.usuario || ONLINE.usuario.id !== id || !momentoParaNube()) throw { aplazado: true };
  };
  const otraVez = () => {
    if (intentos <= 1) throw new Error('otro equipo está guardando a la vez');
    return pasoNube(id, intentos - 1);
  };
  const anotar = (revision, base, enviando) => guardarEnNavegadorNube(NUBE_GUARDADO, { usuario: id, revision, base, enviando });

  return tabla().select('datos, revision').eq('jugador_id', id).maybeSingle().then(({ data: fila, error }) => {
    if (error) throw error;
    seguir();
    let meta = leerGuardadoNube(NUBE_GUARDADO);
    if (meta && meta.usuario !== id) meta = cambiarProgresoDeCuenta(meta, id);
    meta = meta || { revision: 0, base: null };
    const marcas = fila && Array.isArray(fila.datos.marcas) ? fila.datos.marcas : [];
    if (meta.enviando && marcas.includes(meta.enviando.marca)) { // la subida anterior sí había llegado
      meta = { revision: marcas[0] === meta.enviando.marca ? fila.revision : 0, base: meta.enviando.datos };
      anotar(meta.revision, meta.base);
    }
    const base = meta.base || null;
    const marca = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
    let aqui = recolectarProgreso();

    if (!fila) { // primera vez con esta cuenta
      anotar(0, base, { marca, datos: aqui });
      return tabla().insert({ jugador_id: id, datos: { ...aqui, marcas: [marca] }, revision: 1 }).then(({ error: e }) => {
        if (e && e.code === '23505') return otraVez();
        if (e) throw e;
        return anotar(1, aqui);
      });
    }

    const cambioAqui = !base || textoProgreso(aqui) !== textoProgreso(base);
    if (!base || fila.revision !== meta.revision) {
      aplicarProgreso(cambioAqui ? juntarProgreso(fila.datos, aqui, base) : fila.datos);
      aqui = recolectarProgreso();         // ya revisado por cada archivo
      anotar(fila.revision, cambioAqui ? fila.datos : aqui); // lo de la nube ya está dentro
      avisarCambioOnline();
    }
    if (!cambioAqui) return undefined;
    const enviar = conLoDeLaNube(aqui, fila.datos);
    if (textoProgreso(enviar) === textoProgreso(fila.datos)) return anotar(fila.revision, aqui);
    const antes = leerGuardadoNube(NUBE_GUARDADO);
    anotar(antes.revision, antes.base, { marca, datos: aqui });
    return tabla().update({ datos: { ...enviar, marcas: [marca, ...marcas].slice(0, 8) }, revision: fila.revision + 1 })
      .eq('jugador_id', id).eq('revision', fila.revision).select('revision')
      .then(({ data, error: e }) => {
        if (e) throw e;
        return data && data.length ? anotar(fila.revision + 1, aqui) : otraVez();
      });
  });
}

// Lo que se sube: lo de aquí, más lo que la nube tenga y esta versión del juego no conozca
function conLoDeLaNube(aqui, nube) {
  const an = mapaNube(nube.arbol);
  return { ...nube, ...aqui, arbol: { ...aqui.arbol, razas: { ...mapaNube(an.razas), ...aqui.arbol.razas } } };
}

// En este navegador se usaba otra cuenta: su progreso se aparta y aparece el de esta
function cambiarProgresoDeCuenta(meta, id) {
  guardarEnNavegadorNube(NUBE_RESPALDO + meta.usuario, { meta, progreso: recolectarProgreso() });
  const mio = leerGuardadoNube(NUBE_RESPALDO + id);
  aplicarProgreso(mio ? mio.progreso : {});
  const nueva = mio ? mio.meta : { usuario: id, revision: 0, base: null };
  guardarEnNavegadorNube(NUBE_GUARDADO, nueva);
  return nueva;
}

// ¿Hay algo aquí que la nube todavía no tiene?
function hayCambiosParaNube(id) {
  const meta = leerGuardadoNube(NUBE_GUARDADO);
  return !meta || meta.usuario !== id || !meta.base || textoProgreso(recolectarProgreso()) !== textoProgreso(meta.base);
}

// Revisa cada pocos segundos: al entrar baja lo de la nube y después sube lo que cambie
function vigilarNube() {
  const id = ONLINE.usuario && ONLINE.usuario.id;
  if (!id) { NUBE.revisada = null; if (NUBE.estado !== 'sinTabla') NUBE.estado = ''; return; }
  if (NUBE.ocupada || !momentoParaNube()) return;
  if (NUBE.revisada !== id || hayCambiosParaNube(id)) sincronizarNube();
}

function iniciarNube() {
  if (!CONFIG.ONLINE.NUBE || !onlineDisponible()) return;
  try { window.localStorage.getItem(NUBE_GUARDADO); } catch (e) { return; } // sin guardado en el navegador
  setInterval(vigilarNube, CONFIG.ONLINE.NUBE_CADA_MS);
  alCambiarOnline(() => { if (ONLINE.usuario && NUBE.revisada !== ONLINE.usuario.id) setTimeout(vigilarNube, 0); });
  document.addEventListener('visibilitychange', () => {
    // Al volver al juego después de un rato: quizás jugaste en otro equipo
    if (document.hidden) vigilarNube();
    else if (Date.now() - NUBE.revisadaEn > CONFIG.ONLINE.NUBE_REVISAR_MS) { NUBE.revisada = null; vigilarNube(); }
  });
}
iniciarNube();
