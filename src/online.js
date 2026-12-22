// ===============================================================
//  ONLINE: inicio de sesión con Google y ranking (Supabase)
//  - La URL y la llave anon están en src/config.js, sección ONLINE.
//  - La base de datos se crea con supabase/migraciones (001 en adelante)
//  - El ranking por lugar y el del desafío del día necesitan 005_ranking_mapas.sql.
//    Sin ella el juego se da cuenta solo (faltaEnLaBase) y usa el ranking de siempre.
//  - Si se abre con doble clic (file://), sin internet o si Supabase no
//    carga, todo esto se apaga solo y el juego funciona igual que antes.
//  Lo usan MenuScene (botón de Google y apodo), GameScene (enviar el
//  puntaje al terminar) y RankingScene (el ranking).
// ===============================================================

const TEXTO_SOLO_ONLINE = 'Ranking disponible en la versión online';

// Estado de la conexión (lo leen las pantallas)
const ONLINE = {
  cliente: null,        // cliente de Supabase (null = sin online)
  cargando: true,       // true mientras se revisa si había sesión guardada
  usuario: null,        // usuario de Google con sesión iniciada (null = sin sesión)
  apodo: null,          // apodo elegido (null = todavía no elige)
  apodoCargado: false,  // true cuando ya se preguntó a la base de datos por el apodo
  avisos: [],           // funciones a llamar cuando algo cambia (ver alCambiarOnline)
  porLugar: null,       // ¿está 005_ranking_mapas.sql? true, false o null (no se sabe todavía)
  enviandoPendientes: false
};

// true si el login y el ranking pueden funcionar en esta página
function onlineDisponible() {
  return !!ONLINE.cliente;
}

// Avisar a las pantallas que algo cambió (sesión, apodo)
function avisarCambioOnline() {
  ONLINE.avisos.slice().forEach((fn) => { try { fn(); } catch (e) { console.warn(e); } });
}

// Una pantalla se suscribe a los cambios. Devuelve una función para desuscribirse.
function alCambiarOnline(fn) {
  ONLINE.avisos.push(fn);
  return () => { ONLINE.avisos = ONLINE.avisos.filter((f) => f !== fn); };
}

// Se llama una vez al cargar la página (al final de este archivo)
function iniciarOnline() {
  const cfg = CONFIG.ONLINE;
  const enWeb = /^https?:$/.test(window.location.protocol); // file:// = doble clic
  const conInternet = navigator.onLine !== false;
  const hayLibreria = !!(window.supabase && window.supabase.createClient);
  if (!cfg || !cfg.ACTIVO || !enWeb || !conInternet || !hayLibreria) {
    ONLINE.cargando = false;
    return;
  }
  try {
    ONLINE.cliente = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_LLAVE_ANON, {
      auth: {
        persistSession: true,      // la sesión queda guardada al recargar
        autoRefreshToken: true,
        detectSessionInUrl: true   // lee la sesión al volver de Google
      }
    });
  } catch (e) {
    console.warn('Online apagado:', e);
    ONLINE.cliente = null;
    ONLINE.cargando = false;
    return;
  }

  // Cambios de sesión: al volver de Google, al salir, al renovar la sesión
  ONLINE.cliente.auth.onAuthStateChange((evento, sesion) => {
    cambiarUsuario(sesion ? sesion.user : null);
  });

  ONLINE.cliente.auth.getSession()
    .then(({ data }) => {
      limpiarDireccion();
      cambiarUsuario(data && data.session ? data.session.user : null);
    })
    .catch((e) => {
      console.warn('No se pudo leer la sesión:', e);
      ONLINE.cargando = false;
      avisarCambioOnline();
    });
}

// Al volver de Google la dirección queda con un "#" al final (o con la sesión
// en el #). Supabase ya la leyó, así que se quita sin recargar la página.
function limpiarDireccion() {
  const l = window.location;
  if (!l.href.endsWith('#') && !/access_token=/.test(l.hash)) return;
  try {
    window.history.replaceState(null, '', l.pathname + l.search);
  } catch (e) { /* no importa si no se puede */ }
}

// v0.70: prende las teclas de prueba solo para las cuentas de CUENTAS_DE_PRUEBA (src/config.js)
// y las apaga al salir. Es una comodidad para probar, no una medida de seguridad.
function revisarModoPrueba(usuario) {
  MODO_PRUEBA = PRUEBA_LOCAL;
  const conGoogle = usuario && usuario.app_metadata && (usuario.app_metadata.providers || [usuario.app_metadata.provider]).includes('google');
  if (!conGoogle || !usuario.email || !window.crypto || !window.crypto.subtle) return;
  const [nombre, dominio] = usuario.email.trim().toLowerCase().split('@');
  const correo = (dominio === 'gmail.com' ? nombre.replace(/\./g, '') : nombre) + '@' + dominio;
  window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(correo)).then((datos) => {
    const huella = Array.from(new Uint8Array(datos)).map((b) => b.toString(16).padStart(2, '0')).join('');
    if (ONLINE.usuario && ONLINE.usuario.id === usuario.id && CUENTAS_DE_PRUEBA.includes(huella)) MODO_PRUEBA = true;
  }).catch(() => {});
}

// Guarda el usuario y busca su apodo (solo si cambió de verdad)
function cambiarUsuario(usuario) {
  const antes = ONLINE.usuario ? ONLINE.usuario.id : null;
  const ahora = usuario ? usuario.id : null;
  ONLINE.usuario = usuario;
  if (antes === ahora && !ONLINE.cargando) return;
  revisarModoPrueba(usuario);
  ONLINE.cargando = false;
  ONLINE.apodo = null;
  ONLINE.apodoCargado = false;
  avisarCambioOnline();
  if (!usuario) return;

  // El supabase-js no deja llamar a la base de datos dentro de onAuthStateChange: va después
  setTimeout(() => {
    ONLINE.cliente.from('jugadores').select('apodo').eq('id', usuario.id).maybeSingle()
      .then(({ data, error }) => {
        if (!ONLINE.usuario || ONLINE.usuario.id !== usuario.id) return; // salió mientras tanto
        if (error) console.warn('No se pudo leer el apodo:', error);
        ONLINE.apodo = data ? data.apodo : null;
        ONLINE.apodoCargado = !error;
        avisarCambioOnline();
        enviarPendientes();
      });
  }, 0);
}

// true si hay sesión pero todavía no elige apodo (hay que pedírselo)
function faltaApodo() {
  return onlineDisponible() && !!ONLINE.usuario && ONLINE.apodoCargado && !ONLINE.apodo;
}

// Ir a Google para iniciar sesión. Vuelve a esta misma página, sin parámetros.
function entrarConGoogle() {
  if (!onlineDisponible()) return Promise.resolve();
  const volverA = window.location.origin + window.location.pathname;
  return ONLINE.cliente.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: volverA } })
    .then(({ error }) => { if (error) throw error; });
}

// Cerrar sesión
function salirOnline() {
  if (!onlineDisponible()) return Promise.resolve();
  return ONLINE.cliente.auth.signOut()
    .catch((e) => console.warn('Error al salir:', e))
    .then(() => cambiarUsuario(null));
}

// Revisa un apodo. Devuelve el texto del error, o '' si está bien.
function errorApodo(apodo) {
  const cfg = CONFIG.ONLINE;
  if (apodo.length < cfg.APODO_MIN || apodo.length > cfg.APODO_MAX) {
    return 'El apodo debe tener entre ' + cfg.APODO_MIN + ' y ' + cfg.APODO_MAX + ' letras.';
  }
  if (!/^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ _.-]+$/.test(apodo)) {
    return 'Usa solo letras, números, espacios, _ . o -';
  }
  return '';
}

// Guarda el apodo del jugador: lo crea la primera vez y después lo cambia
// (la base de datos deja editar solo el apodo propio). Devuelve una promesa.
function guardarApodo(apodo) {
  apodo = String(apodo || '').trim().replace(/\s+/g, ' ');
  const malo = errorApodo(apodo);
  if (malo) return Promise.reject(new Error(malo));
  if (!onlineDisponible() || !ONLINE.usuario) return Promise.reject(new Error('No has iniciado sesión.'));
  if (ONLINE.apodo === apodo) return Promise.resolve(); // no cambió nada
  const tabla = ONLINE.cliente.from('jugadores');
  const pedido = ONLINE.apodo
    ? tabla.update({ apodo }).eq('id', ONLINE.usuario.id).select('apodo')
    : tabla.insert({ id: ONLINE.usuario.id, apodo });
  return pedido
    .then(({ data, error }) => {
      if (error) throw new Error(mensajeError(error));
      if (ONLINE.apodo && (!data || data.length === 0)) throw new Error('No se pudo cambiar el apodo (revisa que la sesión siga iniciada).');
      ONLINE.apodo = apodo;
      ONLINE.apodoCargado = true;
      avisarCambioOnline();
    });
}

// Traduce los errores de Supabase a algo entendible
function mensajeError(error) {
  if (!error) return 'Error desconocido';
  if (error.code === '23505') return 'Ese apodo ya está ocupado.';
  if (error.code === '23514') return 'Datos no válidos (no pasaron las reglas del ranking).';
  if (error.code === 'LS001' || error.code === 'LS002') return error.message; // avisos de 005_ranking_mapas.sql
  if (error.code === '42501') return 'Sin permiso (revisa que la sesión siga iniciada).';
  if (error.code === '42P01' || error.code === 'PGRST205') return 'Falta crear las tablas del ranking en Supabase.';
  const texto = error.message || String(error);
  if (/fetch|network|Failed/i.test(texto)) return 'Sin conexión con el servidor.';
  return texto;
}

// ---------------- Puntaje ----------------

// Datos de la partida que van al ranking (sale de GameScene al terminar)
function datosPartida(escena, victoria) {
  const segundos = Math.min(CONFIG.ONLINE.SEGUNDOS_MAXIMOS, Math.floor(escena.tiempoSobrevivido / 1000));
  const datos = {
    raza: escena.razaId,
    mapa: escena.mapaId,
    segundos_sobrevividos: Math.max(0, segundos),
    nivel: Math.max(1, escena.nivel),
    enemigos: Math.max(0, escena.derrotados),
    jefe_derrotado: !!escena.jefeDerrotado,
    amanecer: !!victoria
  };
  if (escena.diario) datos.dia = escena.diario.dia; // desafío del día: va en su propia tabla
  datos.puntaje = calcularPuntaje(datos);
  return datos;
}

// La fórmula del puntaje (números en CONFIG.ONLINE.PUNTAJE)
function calcularPuntaje(d) {
  const p = CONFIG.ONLINE.PUNTAJE;
  return Math.floor(
    d.segundos_sobrevividos * p.POR_SEGUNDO +
    d.nivel * p.POR_NIVEL +
    d.enemigos * p.POR_ENEMIGO +
    (d.jefe_derrotado ? p.JEFE : 0) +
    (d.amanecer ? p.AMANECER : 0)
  );
}

// true si el error dice que a la base de datos le falta una tabla, vista o columna (migración sin correr)
function faltaEnLaBase(error) {
  return !!error && ['PGRST204', 'PGRST205', '42P01', '42703'].includes(error.code);
}

// Pregunta una vez si la base ya tiene el ranking por lugar (005_ranking_mapas.sql).
// "No" se vuelve a preguntar cada vez que se abre una pantalla: puede llegar en cualquier momento.
function revisarRankingPorLugar() {
  if (!onlineDisponible()) return Promise.resolve(false);
  if (ONLINE.porLugar) return Promise.resolve(true);
  return conLimite(ONLINE.cliente.from('ranking_diario').select('jugador_id').limit(1)).then(({ error }) => {
    if (!error) ONLINE.porLugar = true;
    else if (faltaEnLaBase(error)) ONLINE.porLugar = false;
    return ONLINE.porLugar === true;
  }).catch(() => ONLINE.porLugar === true);
}

// Que una conexión mala no deje la pantalla esperando para siempre
function conLimite(pedido) {
  return new Promise((listo, fallo) => {
    const reloj = setTimeout(() => fallo(new Error('El servidor no responde.')), CONFIG.ONLINE.ESPERA_MAXIMA_MS);
    Promise.resolve(pedido).then((r) => { clearTimeout(reloj); listo(r); }, (e) => { clearTimeout(reloj); fallo(e); });
  });
}

// Guarda una fila en partidas. Si la base no tiene 005, la manda como antes (sin lugar).
function insertarPartida(datos) {
  const insertar = (f) => conLimite(ONLINE.cliente.from('partidas').insert(f).select('puntaje').single());
  const fila = Object.assign({}, datos, { jugador_id: ONLINE.usuario.id, version_juego: VERSION_JUEGO });
  return insertar(fila).then((r) => {
    if (!faltaEnLaBase(r.error)) return r;
    ONLINE.porLugar = false;
    if (fila.dia) return r; // el desafío del día no se mezcla con el ranking normal
    delete fila.mapa;
    return insertar(fila);
  });
}

// Envía la partida al ranking. Devuelve una promesa con el puntaje que guardó el servidor.
// Si no se puede ahora pero sí más tarde (sin conexión, o la base todavía no conoce a ese perro),
// queda guardada en el navegador, se manda sola después y el error trae pendiente = true.
function enviarPartida(datos) {
  if (!onlineDisponible()) return Promise.reject(new Error(TEXTO_SOLO_ONLINE));
  if (!ONLINE.usuario) return Promise.reject(new Error('Entra con Google en el menú para aparecer en el ranking.'));
  if (!ONLINE.apodo) return Promise.reject(new Error('Elige tu apodo en el menú para aparecer en el ranking.'));
  const id = ONLINE.usuario.id;
  return insertarPartida(datos)
    .catch((e) => ({ error: e, data: null }))
    .then(({ data, error }) => {
      if (!error) { enviarPendientes(); return data ? data.puntaje : datos.puntaje; }
      const e = new Error(mensajeError(error));
      if (sePuedeDespues(error, datos)) e.pendiente = guardarPendiente(id, datos);
      throw e;
    });
}

// ---------------- Partidas que no se pudieron enviar ----------------
// Quedan en este navegador y se mandan al entrar con la misma cuenta. Solo la mejor por perro, lugar
// y día, que es la única que cambia el ranking.

const GUARDADO_PENDIENTES = 'lomitoSurvivor_pendientes'; // [{ jugador_id, datos }]

// ¿Vale la pena guardarla? No, si la base la rechazó por sus reglas y ya está al día
function sePuedeDespues(error, datos) {
  if (faltaEnLaBase(error)) return !datos.dia;
  if (error.code === '23514') return ONLINE.porLugar === false && !datos.dia; // falta 005: perro nuevo
  if (error.code === 'LS002') return true;
  return !/^(LS|22|23)/.test(error.code || ''); // sin código = no hubo conexión
}

function leerPendientes() {
  try {
    const l = JSON.parse(window.localStorage.getItem(GUARDADO_PENDIENTES));
    return Array.isArray(l) ? l.filter((p) => p && p.jugador_id && p.datos) : [];
  } catch (e) { return []; }
}
function escribirPendientes(lista) {
  try {
    if (lista.length) window.localStorage.setItem(GUARDADO_PENDIENTES, JSON.stringify(lista));
    else window.localStorage.removeItem(GUARDADO_PENDIENTES);
    return true;
  } catch (e) { return false; }
}
const mismaPendiente = (a, b) => a.jugador_id === b.jugador_id && ['raza', 'mapa', 'dia'].every((k) => a.datos[k] === b.datos[k]);

function guardarPendiente(id, datos) {
  const nueva = { jugador_id: id, datos: { ...datos } };
  const lista = leerPendientes();
  const i = lista.findIndex((p) => mismaPendiente(p, nueva));
  if (i < 0) lista.push(nueva);
  else if (lista[i].datos.puntaje < datos.puntaje) lista[i] = nueva;
  return escribirPendientes(lista.slice(-CONFIG.ONLINE.PENDIENTES_MAXIMO));
}

function enviarPendientes() {
  const id = ONLINE.usuario && ONLINE.usuario.id;
  if (ONLINE.enviandoPendientes || !id || !ONLINE.apodo) return Promise.resolve();
  const mias = leerPendientes().filter((p) => p.jugador_id === id);
  if (!mias.length) return Promise.resolve();
  ONLINE.enviandoPendientes = true;
  const quitar = (p) => escribirPendientes(leerPendientes().filter((x) => !(mismaPendiente(x, p) && x.datos.puntaje === p.datos.puntaje)));
  const seguir = () => {
    const p = mias.shift();
    if (!p || !ONLINE.usuario || ONLINE.usuario.id !== id) return undefined;
    return insertarPartida(p.datos).then(({ error }) => {
      if (!error || !sePuedeDespues(error, p.datos)) quitar(p);
      return seguir();
    });
  };
  return revisarRankingPorLugar().then(seguir)
    .catch(() => {}) // sigue sin conexión: quedan para la próxima
    .then(() => { ONLINE.enviandoPendientes = false; });
}

// ---------------- Ranking ----------------
// Un filtro dice qué tabla se quiere ver: { raza, mapa, dia }. Todo es opcional:
//   {} = general · { raza } · { mapa } · { mapa, raza } · { dia, mapa, raza } = desafío de ese día
// Siempre es la mejor partida de cada cuenta. mapa y dia necesitan 005_ranking_mapas.sql.

function vistaRanking(f) {
  if (f.dia) return 'ranking_diario';
  if (f.mapa) return f.raza ? 'ranking_mapas_razas' : 'ranking_mapas';
  return f.raza ? 'ranking_top' : 'ranking_general';
}
function consultaRanking(f, columnas, opciones) {
  let q = ONLINE.cliente.from(vistaRanking(f)).select(columnas, opciones);
  ['dia', 'mapa', 'raza'].forEach((k) => { if (f[k]) q = q.eq(k, f[k]); });
  return q;
}
const datosDe = ({ data, error, count }) => {
  if (error) throw new Error(mensajeError(error));
  return { data, count };
};

// Los primeros RANKING_CANTIDAD. Devuelve { filas, total, mia, posicion, siguiente }
//   total: cuántos jugadores hay · mia, posicion: tu mejor partida y tu puesto (null si no tienes)
//   siguiente: { apodo, puntaje } de quien va justo antes que tú (null si vas primero)
function cargarRanking(filtro) {
  if (!onlineDisponible()) return Promise.reject(new Error(TEXTO_SOLO_ONLINE));
  const f = filtro || {};
  return conLimite(consultaRanking(f, '*', { count: 'exact' })
    .order('puntaje', { ascending: false }).order('creado', { ascending: true })
    .limit(CONFIG.ONLINE.RANKING_CANTIDAD)).then(datosDe).then(({ data, count }) => {
    const filas = data || [];
    const r = { filas, total: Math.max(count || 0, filas.length), mia: null, posicion: null, siguiente: null };
    const yo = ONLINE.usuario && ONLINE.apodo ? ONLINE.usuario.id : null;
    if (!yo) return r;
    const i = filas.findIndex((x) => x.jugador_id === yo);
    if (i >= 0) return { ...r, mia: filas[i], posicion: i + 1, siguiente: filas[i - 1] || null };
    if (filas.length >= r.total) return r; // están todos y no estás
    return miPuesto(f).then((p) => ({ ...r, ...p }));
  });
}

// Tu mejor partida en esa tabla y tu puesto, aunque no estés entre los primeros
function miPuesto(f) {
  const yo = ONLINE.usuario && ONLINE.usuario.id;
  const nada = { mia: null, posicion: null, siguiente: null };
  if (!yo) return Promise.resolve(nada);
  return conLimite(consultaRanking(f, '*').eq('jugador_id', yo).limit(1)).then(datosDe).then(({ data }) => {
    const mia = data && data[0];
    if (!mia) return nada;
    // Los que te ganan: más puntos, o los mismos pero antes. El menor de ellos es el que sigue.
    const teGanan = 'puntaje.gt.' + mia.puntaje + ',and(puntaje.eq.' + mia.puntaje + ',creado.lt."' + mia.creado + '")';
    return conLimite(consultaRanking(f, 'apodo, puntaje', { count: 'exact' }).or(teGanan)
      .order('puntaje', { ascending: true }).order('creado', { ascending: false }).limit(1)).then(datosDe)
      .then(({ data: d, count }) => ({ mia, posicion: (count || 0) + 1, siguiente: (d && d[0]) || null }));
  });
}

// ---------------- Ventana para elegir (o cambiar) el apodo ----------------
// Es HTML encima del juego, para que funcione el teclado del celular.
// Las teclas no llegan a Phaser mientras está abierta.
// pedirApodo() = primera vez (solo si falta) · pedirApodo(true) = cambiar el apodo actual

let ventanaApodo = null;

// true si hay sesión y apodo (se puede cambiar)
function puedeCambiarApodo() {
  return onlineDisponible() && !!ONLINE.usuario && !!ONLINE.apodo;
}

function pedirApodo(cambiar) {
  if (ventanaApodo) return;
  if (cambiar ? !puedeCambiarApodo() : !faltaApodo()) return;
  const cfg = CONFIG.ONLINE;
  const titulo = cambiar ? 'Cambiar apodo' : 'Elige tu apodo';
  const ayuda = cambiar
    ? 'Tu apodo actual es <b style="color:#ffe082"></b>. El nuevo se verá en todo el ranking.'
    : 'Así aparecerás en el ranking. Después lo puedes cambiar desde el menú.';
  const fondo = document.createElement('div');
  fondo.style.cssText = 'position:fixed;inset:0;z-index:20;background:rgba(0,0,0,0.8);display:flex;' +
    'align-items:flex-start;justify-content:center;padding-top:6vh;font-family:Arial,sans-serif;';
  fondo.innerHTML =
    '<div style="background:#2a1f3a;border:4px solid #ffe082;padding:18px 22px;max-width:92vw;width:420px;box-sizing:border-box;color:#fff;text-align:center">' +
      '<div style="font-size:22px;font-weight:bold;color:#ffe082;margin-bottom:6px">' + titulo + '</div>' +
      '<div style="font-size:14px;color:#cfd8dc;margin-bottom:12px">' + ayuda + '</div>' +
      '<input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="' + cfg.APODO_MAX + '" ' +
        'style="font-size:20px;width:100%;box-sizing:border-box;padding:8px;border:2px solid #888;background:#111;color:#fff;' +
        'user-select:text;-webkit-user-select:text;touch-action:auto">' +
      '<div class="error" style="min-height:20px;font-size:14px;color:#ef9a9a;margin:8px 0"></div>' +
      '<div style="display:flex;gap:12px;justify-content:center">' +
        '<button class="ok" style="font-size:17px;font-weight:bold;padding:8px 18px;background:#9ccc65;border:0;cursor:pointer">Guardar</button>' +
        '<button class="no" style="font-size:17px;padding:8px 18px;background:#ffd54f;border:0;cursor:pointer">' + (cambiar ? 'Cancelar' : 'Ahora no') + '</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(fondo);
  ventanaApodo = fondo;

  const input = fondo.querySelector('input');
  input.placeholder = cfg.APODO_MIN + ' a ' + cfg.APODO_MAX + ' caracteres';
  if (cambiar) {
    fondo.querySelector('b').textContent = ONLINE.apodo; // textContent: el apodo no se lee como HTML
    input.value = ONLINE.apodo;
  }
  const textoError = fondo.querySelector('.error');
  const botonOk = fondo.querySelector('.ok');
  const cerrar = () => { if (fondo.parentNode) fondo.parentNode.removeChild(fondo); ventanaApodo = null; };
  const guardar = () => {
    botonOk.disabled = true;
    textoError.textContent = 'Guardando...';
    guardarApodo(input.value)
      .then(cerrar)
      .catch((e) => { textoError.textContent = e.message; botonOk.disabled = false; });
  };
  botonOk.addEventListener('click', guardar);
  fondo.querySelector('.no').addEventListener('click', cerrar);
  // Que Phaser no se entere de las teclas (si no, no se podría escribir A, B, G, H...)
  ['keydown', 'keyup', 'keypress'].forEach((tipo) => fondo.addEventListener(tipo, (ev) => {
    ev.stopPropagation();
    if (tipo === 'keydown' && ev.key === 'Enter') guardar();
    if (tipo === 'keydown' && ev.key === 'Escape') cerrar();
  }));
  ['pointerdown', 'touchstart', 'mousedown'].forEach((tipo) => fondo.addEventListener(tipo, (ev) => ev.stopPropagation()));
  setTimeout(() => { input.focus(); input.select(); }, 50);
}

iniciarOnline();
