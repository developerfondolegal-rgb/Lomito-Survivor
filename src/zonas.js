// ===============================================================
//  ZONAS ESPECIALES
//  Círculos que aparecen en la plaza por un rato, con un borde de
//  color y un ícono al centro. Mientras el perro está dentro:
//   - Zona de miedo (morada): no puede atacar.
//   - Zona peligrosa (roja): recibe el doble de daño.
//   - Barro (naranja): se mueve más lento. Los enemigos también.
//   - Zona segura (celeste, rara): no recibe daño, pero no gana experiencia.
//   - Zona de curación (verde, rara, solo en La Plaza): recupera vida de a poco.
//  El dibujo (suelo, borde, cartel) está en src/zonas_arte.js y es igual en todos los mapas.
//  Los números (tamaño, duración, qué tan seguido) están en src/config.js
//  (sección ZONAS). Lo usa src/scenes/GameScene.js.
//
//  Para agregar una zona nueva:
//   1. Agrega sus números en CONFIG.ZONAS (src/config.js) con RADIO y PESO.
//   2. Agrégala en la lista ZONAS de abajo (mismo id), con su nombre,
//      color y frase, y dibújala en src/zonas_arte.js.
//   3. Lo que HACE la zona hay que programarlo: revisa cómo se usan
//      escena.efectoZona.miedo, .peligro, .barro y .segura en GameScene.js
// ===============================================================

const ZONAS = [
  { id: 'miedo',   nombre: 'Zona de miedo',   color: 0xb388ff, colorTexto: '#d1b3ff', frase: 'No puedes atacar' },
  { id: 'peligro', nombre: 'Zona peligrosa',  color: 0xff5252, colorTexto: '#ff8a80', frase: 'Recibes el doble de daño' },
  { id: 'barro',   nombre: 'Barro',           color: 0xff9a1f, colorTexto: '#ffc680', frase: 'Todos se mueven más lento' },
  { id: 'segura',  nombre: 'Zona segura',     color: 0x4fc3f7, colorTexto: '#a6e3fb', frase: 'No recibes daño, pero no ganas experiencia' },
  { id: 'curacion', nombre: 'Zona de curación', color: 0x5fe36a, colorTexto: '#a8f5ae', frase: 'Recuperas vida de a poco' } // FASE 4 (nueva)
];

function buscarZona(id) {
  return ZONAS.find((z) => z.id === id) || { id, nombre: id, color: 0xffffff, colorTexto: '#ffffff', frase: '' };
}

// Zonas que tienen números en config.js
function tiposDeZona() {
  return Object.keys(CONFIG.ZONAS || {});
}

// Estado inicial (al empezar la partida)
function iniciarZonas(escena) {
  crearTexturasZonasArte(escena); // src/zonas_arte.js
  escena.zonas = [];
  escena.avisosZona = [];        // FASE 4: anillos de aviso (zona por aparecer)
  escena.proximaCuraZona = 0;    // FASE 4: curación
  escena.proximaZona = CONFIG.ZONAS_PRIMERA_MS;
  escena.efectoZona = { miedo: false, peligro: false, barro: false, segura: false, curacion: false };
}

// Solo en La Plaza: la zona de curación y el anillo que avisa antes de que aparezca una zona
function zonasNuevas(escena) {
  return escena.mapaId === 'plaza';
}

// ¿Se puede poner una zona de radio r con centro en (x, y)?
// No encima de la pileta, no encima del perro, dentro del mapa y sin tapar otra zona.
function lugarZonaValido(escena, x, y, r) {
  const margen = CONFIG.ZONA_MARGEN;
  if (x - r < 0 || y - r < 0 || x + r > CONFIG.MAPA_ANCHO || y + r > CONFIG.MAPA_ALTO) return false;
  const c = escena.plaza.centro;
  if (Phaser.Math.Distance.Between(x, y, c.x, c.y) < r + CONFIG.PILETA_RADIO + margen) return false;
  if (Phaser.Math.Distance.Between(x, y, escena.perro.x, escena.perro.y) < r + escena.base.RADIO + margen) return false;
  return escena.zonas.every((z) => Phaser.Math.Distance.Between(x, y, z.x, z.y) > r + z.radio + 20);
}

// Elige un tipo al azar según su PESO
function sortearTipoZona(escena) {
  const tipos = tiposDeZona().filter((id) => (CONFIG.ZONAS[id].PESO || 0) > 0)
    .filter((id) => id !== 'curacion' || (escena && zonasNuevas(escena))); // FASE 4: curación solo en la plaza
  if (tipos.length === 0) return null;
  const total = tipos.reduce((s, id) => s + CONFIG.ZONAS[id].PESO, 0);
  let sorteo = Math.random() * total;
  for (const id of tipos) {
    sorteo -= CONFIG.ZONAS[id].PESO;
    if (sorteo < 0) return id;
  }
  return tipos[tipos.length - 1];
}

// Intenta poner una zona al azar cerca del perro. Devuelve la zona o null.
function aparecerZonaAlAzar(escena, tipo) {
  tipo = tipo || sortearTipoZona(escena);
  if (!tipo) return null;
  const r = CONFIG.ZONAS[tipo].RADIO;
  for (let intento = 0; intento < 25; intento++) {
    const ang = Math.random() * Math.PI * 2;
    const d = Phaser.Math.Between(CONFIG.ZONA_DISTANCIA_MIN, CONFIG.ZONA_DISTANCIA_MAX);
    const x = escena.perro.x + Math.cos(ang) * d;
    const y = escena.perro.y + Math.sin(ang) * d;
    if (lugarZonaValido(escena, x, y, r)) {
      if (zonasNuevas(escena)) {   // FASE 4: primero un anillo de aviso; la zona sale en actualizarZonas
        const clave = texturaAvisoZona(escena, tipo, Math.round(r / ZONAS_ARTE.ESCALA));
        const aviso = escena.add.image(x, y, clave).setScale(ZONAS_ARTE.ESCALA).setDepth(801);
        escena.avisosZona.push({ tipo, x, y, aviso, cuando: escena.tiempoSobrevivido + ZONAS_ARTE.AVISO_MS });
        return null;
      }
      return crearZona(escena, tipo, x, y);
    }
  }
  return null;
}

// Pone la zona en el mapa (el dibujo: src/zonas_arte.js)
function crearZona(escena, tipo, x, y) {
  const r = CONFIG.ZONAS[tipo].RADIO;
  const zona = { tipo, x, y, radio: r, arte: crearArteZona(escena, tipo, x, y, r), hasta: escena.tiempoSobrevivido + CONFIG.ZONA_DURACION_MS, dentro: false };
  escena.zonas.push(zona);
  return zona;
}

function borrarZona(escena, zona) {
  borrarArteZona(escena, zona.arte);
}

// ¿El punto (x, y) está dentro de alguna zona de este tipo?
function dentroDeZona(escena, tipo, x, y) {
  return escena.zonas.some((z) => z.tipo === tipo && Phaser.Math.Distance.Between(x, y, z.x, z.y) <= z.radio);
}

// Se llama en cada cuadro: aparecen y desaparecen zonas, y se calcula
// en qué zonas está el perro (escena.efectoZona)
function actualizarZonas(escena) {
  const ahora = escena.tiempoSobrevivido;

  // Aparecer una nueva cada cierto tiempo (al amanecer ya no)
  if (ahora >= escena.proximaZona) {
    escena.proximaZona = ahora + CONFIG.ZONAS_CADA_MS;
    if (!escena.amaneciendo && escena.zonas.length + (escena.avisosZona || []).length < CONFIG.ZONAS_MAXIMAS) aparecerZonaAlAzar(escena);
  }

  // FASE 4: los avisos parpadean y, cuando les toca, se vuelven zona
  escena.avisosZona = (escena.avisosZona || []).filter((a) => {
    if (ahora < a.cuando) { a.aviso.setAlpha(Math.floor(ahora / 150) % 2 ? 0.95 : 0.55); return true; }
    a.aviso.destroy();
    if (!escena.amaneciendo) crearZona(escena, a.tipo, a.x, a.y);
    return false;
  });

  // Quitar las que se acabaron; a las que les queda poco se les vacía el borde como un reloj
  escena.zonas = escena.zonas.filter((z) => {
    if (ahora >= z.hasta) { borrarZona(escena, z); return false; }
    moverArteZona(z.arte, ahora, z.hasta - ahora, z.dentro);
    return true;
  });

  // Efectos sobre el perro + aviso al entrar
  const efecto = { miedo: false, peligro: false, barro: false, segura: false, curacion: false };
  const px = escena.perro.x;
  const py = escena.perro.y;
  escena.zonas.forEach((z) => {
    const dentro = Phaser.Math.Distance.Between(px, py, z.x, z.y) <= z.radio;
    if (dentro && !z.dentro) {
      const datos = buscarZona(z.tipo);
      escena.textoFlotante(datos.nombre + ': ' + datos.frase.toLowerCase(), datos.colorTexto);
    }
    z.dentro = dentro;
    if (dentro) efecto[z.tipo] = true;
  });
  escena.efectoZona = efecto;

  // FASE 4: zona de curación (cura de a poco mientras estás adentro)
  const cura = CONFIG.ZONAS.curacion;
  if (efecto.curacion && cura && ahora >= escena.proximaCuraZona) {
    escena.proximaCuraZona = ahora + cura.CURA_CADA_MS;
    escena.curar(cura.CURA, '#a8f5ae');
  }
}

// Cuánto se multiplica la velocidad dentro del barro (1 = normal)
function factorBarro() {
  const b = CONFIG.ZONAS.barro;
  return b ? Math.max(0, 1 - (b.LENTITUD || 0)) : 1;
}

// Barro para los enemigos: se llama después de moverlos en cada cuadro
// (no se frena a los que van volando por un ladrido)
function frenarEnemigosEnBarro(escena) {
  if (!CONFIG.ZONAS.barro || !escena.zonas.some((z) => z.tipo === 'barro')) return;
  const f = factorBarro();
  const ahora = escena.tiempoSobrevivido;
  escena.enemigos.getChildren().forEach((e) => {
    if (ahora < e.empujadoHasta) return;
    if (dentroDeZona(escena, 'barro', e.x, e.y)) e.body.velocity.scale(f);
  });
}

// Modo de prueba (tecla Z): una zona de cada tipo alrededor del perro
// (nunca encima de él ni de la pileta)
function pruebaZonas(escena) {
  const tipos = tiposDeZona().filter((id) => id !== 'curacion' || zonasNuevas(escena)); // v0.50: curación solo en la plaza
  let puestas = 0;
  tipos.forEach((tipo, i) => {
    const r = CONFIG.ZONAS[tipo].RADIO;
    const d = r + escena.base.RADIO + CONFIG.ZONA_MARGEN + 30;
    // Prueba primero su lado preferido y luego da la vuelta completa, cada vez más lejos
    let lista = false;
    for (let paso = 0; paso < 6 && !lista; paso++) {
      for (let k = 0; k < 24 && !lista; k++) {
        const ang = (i / tipos.length) * Math.PI * 2 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 12);
        const dist = d + paso * 70;
        const x = escena.perro.x + Math.cos(ang) * dist;
        const y = escena.perro.y + Math.sin(ang) * dist;
        if (lugarZonaValido(escena, x, y, r)) { crearZona(escena, tipo, x, y); puestas++; lista = true; }
      }
    }
  });
  escena.textoFlotante(puestas + ' zonas (prueba)', '#b3e5fc');
}

// Al terminar la partida
function limpiarZonas(escena) {
  (escena.zonas || []).forEach((z) => borrarZona(escena, z));
  escena.zonas = [];
  (escena.avisosZona || []).forEach((a) => a.aviso.destroy()); // FASE 4
  escena.avisosZona = [];
  escena.efectoZona = { miedo: false, peligro: false, barro: false, segura: false, curacion: false };
}
