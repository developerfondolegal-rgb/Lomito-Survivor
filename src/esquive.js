// v0.75: el esquive, para todas las razas.
//  Una carrera corta hacia donde te mueves: mientras dura no te pegan, no te mojan ni te atrapan.
//  El Galgo no lo usa: su Sprint ya es un esquive, más largo y más seguido.
//  Teclas: Q siempre, y Espacio si la raza no lo ocupa en su poder (el Chow chow ruge y el Shar pei se sacude con Espacio).
//  Cooperativo: J2 usa Enter o Retroceso (control: A o B). En celular, el botón ESQUIVAR.
// Los números están en src/config.js, sección ESQUIVE.

// Poderes que se usan con la tecla 1 (Espacio / Enter / A), con lo que dice su botón en el celular
const PODERES_CON_TECLA = { sprint: 'SPRINT', melena: 'RUGIR', arrugas: 'SACUDIR' };

function tieneEsquive(escena) {
  return CONFIG.ESQUIVE.ACTIVO && escena.poder !== 'sprint';
}

// Lo que guarda cada perro (J2 tiene lo suyo: COOP_CLAVES, src/coop.js)
function estadoEsquive() {
  return { esquiveHasta: 0, esquiveCarga: CONFIG.ESQUIVE.ESPERA_MS, direccionEsquive: null, esquiveContado: true };
}

// Tecla que se le muestra al jugador
function teclaEsquive(escena, jugador) {
  const ocupada = !!PODERES_CON_TECLA[escena.poder]; // (el Sprint no llega aquí: no tiene esquive)
  if (jugador === 2) return ocupada ? 'Retroceso' : 'Enter';
  return ocupada ? 'Q' : 'Espacio';
}

// boton1: la tecla del poder (Espacio / Enter / A). boton2: la del esquive (Q / Retroceso / B)
function usarBotonesPerro(escena, boton1, boton2) {
  if ((!boton1 && !boton2) || escena.perro.caido) return;
  if (escena.poder === 'sprint') {
    if (escena.poderListo() && !escena.estaAtrapado()) escena.iniciarSprint();
    return;
  }
  if (escena.poder === 'melena' && boton1) { // v0.35: Rugido del Chow chow
    if (escena.poderListo()) rugirChow(escena);
    if (!boton2) return;
  }
  if (escena.poder === 'arrugas' && boton1) { // Sacudida del Shar pei (src/sharpei.js)
    sacudirSharpei(escena);
    if (!boton2) return;
  }
  esquivar(escena);
}

function esquivar(escena) {
  const C = CONFIG.ESQUIVE;
  if (!tieneEsquive(escena) || escena.esquiveCarga < C.ESPERA_MS || escena.estaAtrapado()) return;
  escena.direccionEsquive = escena.ultimaDireccion.clone();
  escena.esquiveHasta = escena.tiempoSobrevivido + C.DURACION_MS;
  escena.esquiveCarga = 0;
  escena.esquiveContado = false;
  sonido(escena, 'esquive');
  soltarPedazos(escena, escena.perro.x, escena.perro.y + 14, 5, 0xb9c2e8, 90); // polvo al salir (src/impacto.js)
}

function cargarEsquive(escena, delta) {
  if (!tieneEsquive(escena) || enEsquive(escena)) return;
  escena.esquiveCarga = Math.min(CONFIG.ESQUIVE.ESPERA_MS, escena.esquiveCarga + delta * reglaDiario(escena, 'ESQUIVE'));
}

function enEsquive(escena) {
  return escena.tiempoSobrevivido < escena.esquiveHasta;
}

// true si ahora mismo no le pueden pegar: Sprint del Galgo o esquive (con un respiro al terminar)
function escapando(escena) {
  return escena.enSprint() || (escena.esquiveHasta > 0 && escena.tiempoSobrevivido < escena.esquiveHasta + CONFIG.ESQUIVE.RESPIRO_MS);
}

// Un ataque pasó de largo. Se cuenta y se avisa una vez por carrera (logros y desafío del día)
function contarEsquive(escena, texto) {
  if (escena.esquiveContado) return;
  escena.esquiveContado = true;
  escena.esquivesLogrados++;
  escena.textoFlotante(texto || '¡Esquivado!', '#a8e6ff');
}
