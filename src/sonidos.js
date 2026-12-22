// v0.69: efectos de sonido de la partida (mordida, golpes, huesos, muertes, etc.).
//
// - No usa archivos: cada sonido se dibuja una sola vez con notas (CONFIG.SONIDOS.EFECTOS)
//   y queda guardado. Después solo se reproduce, así casi no le cuesta al celular.
// - sonido(escena, 'mordida') lo toca. Nunca falla: si el navegador no deja sonar, no pasa nada.
// - Para que no se vuelva ruido con muchos enemigos: cada efecto tiene su espera mínima
//   (ESPERA) y nunca suenan más de VOCES_MAXIMAS a la vez.
// - El parlante (src/musica.js) cambia entre: todo · solo efectos · silencio.

const SONIDOS = {
  ctx: null,           // contexto de audio con el que se crearon los sonidos
  salida: null,        // volumen general de los efectos
  listos: {},          // nombre -> AudioBuffer
  ultimo: {},          // nombre -> cuándo sonó por última vez (segundos del contexto)
  voces: 0,            // cuántos suenan ahora
  racha: 0,            // huesos seguidos: el tono va subiendo
  ultimoHueso: -99,
  CLAVE_GUARDADO: 'lomito_efectos_on',
  activados: true
};

// Si alguien ya tenía la música apagada antes de v0.69, sigue en silencio total
SONIDOS.activados = (function leerEfectosActivados() {
  try {
    const v = localStorage.getItem(SONIDOS.CLAVE_GUARDADO);
    return v === null ? localStorage.getItem('lomito_musica_on') !== '0' : v === '1';
  } catch (e) { return true; }
})();

function efectosActivados() { return SONIDOS.activados; }

function activarEfectos(si) {
  SONIDOS.activados = !!si;
  try { localStorage.setItem(SONIDOS.CLAVE_GUARDADO, si ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
}

// Convierte las notas en muestras de audio (sin Phaser ni navegador).
// Nota: { tipo, de, a, dura, inicio, vol, filtro }
//   tipo: 'cuadrada' | 'triangulo' | 'sierra' | 'seno' | 'ruido' · de → a: tono en Hz
//   dura / inicio en segundos · filtro: 0 a 1, qué tan apagado suena (0 = nada)
function dibujarSonido(notas, muestrasPorSegundo) {
  const largo = Math.max(...notas.map((n) => (n.inicio || 0) + n.dura));
  const datos = new Float32Array(Math.ceil(largo * muestrasPorSegundo) + 1);
  notas.forEach((n) => {
    const desde = Math.floor((n.inicio || 0) * muestrasPorSegundo);
    const total = Math.floor(n.dura * muestrasPorSegundo);
    const vol = n.vol === undefined ? 1 : n.vol;
    const suave = 1 - (n.filtro || 0);
    let fase = 0;
    let anterior = 0;
    for (let i = 0; i < total; i++) {
      const t = i / total;
      let m;
      if (n.tipo === 'ruido') {
        m = Math.random() * 2 - 1;
      } else {
        fase += (n.de * Math.pow((n.a || n.de) / n.de, t)) / muestrasPorSegundo;
        const f = fase % 1;
        if (n.tipo === 'cuadrada') m = f < 0.5 ? 1 : -1;
        else if (n.tipo === 'triangulo') m = 4 * Math.abs(f - 0.5) - 1;
        else if (n.tipo === 'sierra') m = 2 * f - 1;
        else m = Math.sin(f * Math.PI * 2);
      }
      anterior += (m - anterior) * suave;
      const entrada = Math.min(1, i / (0.003 * muestrasPorSegundo)); // sin "clic" al empezar
      datos[desde + i] += anterior * vol * entrada * (1 - t) * (1 - t);
    }
  });
  for (let i = 0; i < datos.length; i++) datos[i] = Math.max(-1, Math.min(1, datos[i]));
  return datos;
}

function prepararSonidos(ctx) {
  SONIDOS.ctx = ctx;
  SONIDOS.listos = {};
  SONIDOS.ultimo = {};
  SONIDOS.voces = 0;
  SONIDOS.ultimoHueso = -99;
  SONIDOS.salida = ctx.createGain();
  SONIDOS.salida.gain.value = CONFIG.SONIDOS.VOLUMEN;
  const freno = ctx.createDynamicsCompressor(); // si suenan muchos juntos, no satura
  SONIDOS.salida.connect(freno);
  freno.connect(ctx.destination);
}

// Toca un efecto. op (opcional): { tono: 1.2 = más agudo, vol: 0.5 = más bajo }
function sonido(escena, nombre, op) {
  const C = CONFIG.SONIDOS;
  const cfg = C.EFECTOS[nombre];
  const ctx = escena && escena.sound && escena.sound.context;
  if (!cfg || !ctx || !SONIDOS.activados || !(C.VOLUMEN > 0)) return;
  try {
    if (ctx.state !== 'running') return; // bloqueado hasta el primer toque (lo destraba Phaser)
    if (SONIDOS.ctx !== ctx) prepararSonidos(ctx);
    const ahora = ctx.currentTime;
    if (ahora - (SONIDOS.ultimo[nombre] === undefined ? -99 : SONIDOS.ultimo[nombre]) < (cfg.ESPERA || 0) / 1000) return;
    if (SONIDOS.voces >= C.VOCES_MAXIMAS && !cfg.IMPORTANTE) return;
    SONIDOS.ultimo[nombre] = ahora;

    let buffer = SONIDOS.listos[nombre];
    if (!buffer) {
      const datos = dibujarSonido(cfg.NOTAS, ctx.sampleRate);
      buffer = ctx.createBuffer(1, datos.length, ctx.sampleRate);
      buffer.getChannelData(0).set(datos);
      SONIDOS.listos[nombre] = buffer;
    }
    const fuente = ctx.createBufferSource();
    fuente.buffer = buffer;
    const variacion = cfg.VARIACION ? 1 + (Math.random() * 2 - 1) * cfg.VARIACION : 1; // que no suene siempre igual
    fuente.playbackRate.value = ((op && op.tono) || 1) * variacion;
    const volumen = ctx.createGain();
    volumen.gain.value = (cfg.VOL === undefined ? 1 : cfg.VOL) * ((op && op.vol) || 1);
    fuente.connect(volumen);
    volumen.connect(SONIDOS.salida);
    SONIDOS.voces++;
    fuente.onended = () => { SONIDOS.voces = Math.max(0, SONIDOS.voces - 1); volumen.disconnect(); };
    fuente.start();
  } catch (e) {
    // sin sonido: el juego sigue igual
  }
}

// Hueso recogido: si juntas varios seguidos, cada uno suena un poco más agudo
function sonidoHueso(escena) {
  const ctx = escena.sound && escena.sound.context;
  if (!ctx) return;
  const C = CONFIG.SONIDOS;
  const ahora = ctx.currentTime;
  SONIDOS.racha = ahora - SONIDOS.ultimoHueso < C.RACHA_HUESOS_MS / 1000 ? Math.min(SONIDOS.racha + 1, C.RACHA_HUESOS_MAX) : 0;
  SONIDOS.ultimoHueso = ahora;
  sonido(escena, 'hueso', { tono: Math.pow(2, SONIDOS.racha / 12) }); // un semitono por hueso
}
