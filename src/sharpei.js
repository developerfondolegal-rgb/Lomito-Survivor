// ===============================================================
//  SHAR PEI: poder "Arrugas" y las mejoras de su árbol.
//  - Pasivo: un tercio de cada golpe se queda en sus arrugas y no le quita vida,
//    hasta que se llenan. Llenas ya no guardan nada: hay que sacudirse.
//  - Activo "Sacudida": misma tecla / botón que el Sprint del Galgo (J1 Espacio,
//    J2 Enter o botón A del control, celular botón SACUDIR). Suelta todo lo
//    guardado, multiplicado, en un círculo que crece con lo que tenía.
//    No se recarga con el tiempo: su carga es el daño recibido.
//  - Números en CONFIG.RAZAS.sharpei y ARBOL.RAZAS.sharpei; textos en src/arbol.js.
//  - Evolución "Perro mojado": ATAQUES.EVOLUCIONES.perroMojado (src/ataques.js).
//  Lo guardado vive en poderCarga y lo que cabe en poderEsperaTotal: así la barra
//  del marcador, la de J2 y el botón del celular lo muestran sin código aparte.
//  Cooperativo: lo de cada perro está en SHARPEI_CLAVES (src/coop.js las intercambia).
// ===============================================================

const SHARPEI_CLAVES = ['sacudidaHasta', 'sacudidaListaEn', 'sacudidaOlas', 'arrugasLlenasEn', 'ultimoGolpeArrugas',
  'esperaRumiar', 'niAhiListoEn', 'graficoArrugas'];

// Lo que guarda cada perro (J2 tiene lo suyo)
function estadoSharpei() {
  return {
    sacudidaHasta: 0,        // mientras dura la animación
    sacudidaListaEn: 0,      // espera mínima entre dos sacudidas
    sacudidaOlas: [],        // evolución: las olas que faltan { en, dano, radio }
    arrugasLlenasEn: null,   // cuándo se llenaron (Con intereses; se borra al sacudirse)
    ultimoGolpeArrugas: 0,   // para Rumiar
    esperaRumiar: 0,
    niAhiListoEn: 0,         // Ni ahí: lista otra vez en este momento
    graficoArrugas: null     // anillo bajo el perro (uno por perro)
  };
}

// Se llama al empezar la partida (después de iniciarArbol) y, en cooperativo, en el turno de J2
function iniciarSharpei(escena) {
  Object.assign(escena, estadoSharpei());
  if (escena.poder !== 'arrugas') return;
  escena.poderEsperaTotal = capacidadArrugas(escena);
  escena.poderCarga = 0;     // empieza sin nada guardado
}

function capacidadArrugas(escena) {
  return (escena.base.ARRUGAS_MAX || 0) + bonusArbol(escena, 'ARRUGAS_MAX');
}

function arrugasLlenas(escena) {
  return escena.poderCarga >= escena.poderEsperaTotal;
}

// Suma arrugas (sin pasarse) y avisa cuando se llenan
function sumarArrugas(escena, cuantas) {
  if (cuantas <= 0 || arrugasLlenas(escena)) return;
  escena.poderCarga = Math.min(escena.poderEsperaTotal, escena.poderCarga + cuantas);
  if (!arrugasLlenas(escena)) return;
  if (escena.arrugasLlenasEn === null) escena.arrugasLlenasEn = escena.tiempoSobrevivido; // (Rumiar no borra los intereses)
  escena.textoFlotante('¡Arrugas llenas!', '#ffc46e');
  sonido(escena, 'arrugasLlenas');
}

// ---------------- Al recibir un golpe ----------------

// Pellejo tenso: con las arrugas a la mitad o más, recibe menos daño (0.12 = 12%)
function reduccionPellejo(escena) {
  if (escena.poder !== 'arrugas' || escena.poderCarga < escena.poderEsperaTotal / 2) return 0;
  return bonusArbol(escena, 'TENSO_MENOS_DANO');
}

// Las arrugas se quedan con su parte del golpe. Devuelve el daño que queda para la vida.
function guardarEnArrugas(escena, dano) {
  if (escena.poder !== 'arrugas' || dano <= 0) return dano;
  const B = escena.base;
  const ahora = escena.tiempoSobrevivido;
  escena.ultimoGolpeArrugas = ahora;
  escena.esperaRumiar = 0;
  const cabe = escena.poderEsperaTotal - escena.poderCarga;
  const guarda = Math.min(cabe, Math.ceil(dano * B.ARRUGAS_PARTE));
  let queda = dano - guarda;

  // Ni ahí: el golpe que lo iba a derrotar se queda entero en las arrugas (si quedaba lugar)
  const recarga = bonusArbol(escena, 'NI_AHI_RECARGA_MS');
  if (recarga > 0 && cabe > 0 && queda >= escena.vida && ahora >= (escena.niAhiListoEn || 0)) {
    escena.niAhiListoEn = ahora + recarga;
    queda = Math.max(0, escena.vida - 1);
    sumarArrugas(escena, cabe);
    escena.textoFlotante('¡Ni ahí!', '#ffe0a8');
    return queda;
  }
  if (guarda > 0) {
    sumarArrugas(escena, guarda);
    sonido(escena, 'pliegue', { tono: 0.85 + 0.5 * escena.poderCarga / escena.poderEsperaTotal }); // más lleno, más agudo
  }
  return queda;
}

// Mascar rabia: cada mordida suma arrugas, hasta la mitad (lo llama GameScene.morder)
function mascarRabia(escena) {
  const suma = bonusArbol(escena, 'MASCAR_ARRUGAS');
  if (escena.poder !== 'arrugas' || suma <= 0) return;
  sumarArrugas(escena, Math.min(suma, escena.poderEsperaTotal / 2 - escena.poderCarga));
}

// ---------------- Sacudida ----------------

// Cuánto suma "Con intereses" ahora (0.3 = +30% de daño)
function interesArrugas(escena) {
  const porSegundo = bonusArbol(escena, 'INTERES_DANO');
  if (porSegundo <= 0 || escena.arrugasLlenasEn === null) return 0;
  return Math.min(bonusArbol(escena, 'INTERES_TOPE'), porSegundo * (escena.tiempoSobrevivido - escena.arrugasLlenasEn) / 1000);
}

function puedeSacudirse(escena) {
  return escena.poderCarga >= escena.base.ARRUGAS_MINIMO && escena.tiempoSobrevivido >= escena.sacudidaListaEn;
}

function sacudirSharpei(escena) {
  const B = escena.base;
  const A = (k) => bonusArbol(escena, k);
  const ahora = escena.tiempoSobrevivido;
  if (!puedeSacudirse(escena)) {
    if (escena.poderCarga < B.ARRUGAS_MINIMO && ahora >= escena.sacudidaListaEn) {
      escena.sacudidaListaEn = ahora + 700; // que no llene la pantalla si se aprieta muchas veces
      escena.textoFlotante('Faltan arrugas', '#cfcaf5');
    }
    return;
  }
  const guardado = escena.poderCarga;
  const dano = guardado * B.SACUDIDA_DANO * (1 + interesArrugas(escena));
  const radio = (B.SACUDIDA_RADIO + guardado * B.SACUDIDA_RADIO_EXTRA) * (1 + A('ONDA_RADIO'));
  escena.poderCarga = 0;
  escena.arrugasLlenasEn = null;
  escena.sacudidaHasta = ahora + B.SACUDIDA_MS;
  escena.sacudidaListaEn = ahora + B.SACUDIDA_ESPERA_MS;
  escena.invulnerableHasta = Math.max(escena.invulnerableHasta, ahora + B.SACUDIDA_MS);
  escena.perro.sacudiendo = true;

  if (A('ONDA_CURA') > 0) escena.vida = Math.min(escena.vidaMax, escena.vida + guardado * A('ONDA_CURA'));
  if (A('ONDA_LIMPIA') > 0) { // Quita todo: red de la Perrera y agua jabonosa
    escena.atrapadoHasta = 0;
    escena.perro.mojadoHasta = 0;
  }

  olaSacudida(escena, radio, dano, true);
  const evo = tieneEvolucion(escena, 'perroMojado') ? cfgEvolucion('perroMojado') : null;
  for (let i = 1; evo && i <= evo.OLAS_EXTRA; i++) {
    escena.sacudidaOlas.push({ en: ahora + i * evo.CADA_MS, dano: dano * evo.DANO, radio });
    escena.sacudidaHasta = ahora + i * evo.CADA_MS + 200;
  }
  sonido(escena, 'sacudida', { tono: 1.15 - 0.3 * guardado / escena.poderEsperaTotal }); // más cargada, más grave
  if (guardado >= escena.poderEsperaTotal * 0.6) escena.cameras.main.shake(160, 0.006);
}

// Una ola: daña y empuja a todos los del círculo
function olaSacudida(escena, radio, dano, primera) {
  const B = escena.base;
  const p = escena.perro;
  const ahora = escena.tiempoSobrevivido;
  const babaMs = bonusArbol(escena, 'BABA_MS');
  const evo = tieneEvolucion(escena, 'perroMojado') ? cfgEvolucion('perroMojado') : null;

  dibujarSacudon(escena, radio, primera ? 0xffb45a : 0x8fd3f5);
  if (!efectosLimitados(escena)) {
    soltarPedazos(escena, p.x, p.y - 6, 10, 0xdc923e, radio * 2.2); // pelos
  }

  escena.enemigos.getChildren().slice().forEach((en) => {
    if (!en.active || Phaser.Math.Distance.Between(p.x, p.y, en.x, en.y) > radio + (en.radio || 0)) return;
    const grande = en.esJefe || (en.cfg && (en.cfg.COMPORTAMIENTO === 'tripaseca' || en.cfg.MINIJEFE));
    if (!grande && en.body) {
      const ang = Phaser.Math.Angle.Between(p.x, p.y, en.x, en.y);
      en.body.setVelocity(Math.cos(ang) * B.SACUDIDA_EMPUJE, Math.sin(ang) * B.SACUDIDA_EMPUJE);
      en.empujadoHasta = ahora + 200;
    }
    if (babaMs > 0 && !en.esJefe) en.lentoHasta = Math.max(en.lentoHasta || 0, ahora + babaMs); // Baba pegajosa
    escena.danarEnemigo(en, dano);
    if (evo && !en.active) sumarArrugas(escena, evo.ARRUGAS_POR_DERROTA);
  });
}

// Anillo grueso que se abre y gotas de baba que salen girando: se entiende que es una
// sacudida de perro y no un ladrido. Se dibuja a mano, cuadrado, para que calce con el pixel art.
function dibujarSacudon(escena, radio, color) {
  const g = escena.add.graphics({ x: escena.perro.x, y: escena.perro.y }).setDepth(940);
  const poco = efectosLimitados(escena);
  const gotas = poco ? 10 : 22;
  const cuadro = (x, y, lado) => g.fillRect(Math.round(x - lado / 2), Math.round(y - lado / 2), lado, lado);
  const paso = { t: 0 };
  escena.tweens.add({
    targets: paso, t: 1, duration: 420, ease: 'Cubic.easeOut', onComplete: () => g.destroy(),
    onUpdate: () => {
      const t = paso.t;
      const alfa = t < 0.6 ? 1 : (1 - t) / 0.4;
      const r = radio * (0.25 + 0.75 * t);
      g.clear();
      g.fillStyle(color, 0.16 * alfa).fillCircle(0, 0, r);
      g.lineStyle(Math.max(2, 12 * (1 - t)), color, 0.85 * alfa).strokeCircle(0, 0, r);
      g.lineStyle(2, 0xfff6e0, alfa).strokeCircle(0, 0, r);
      for (let i = 0; i < gotas; i++) {
        const lejos = radio * (i % 3 === 0 ? 1.08 : i % 3 === 1 ? 0.86 : 0.64);
        for (let k = 3; k >= 0; k--) { // cola de la gota: cada cuadro más atrás en la espiral
          const u = Math.max(0, t - k * 0.06);
          const a = (i / gotas) * Math.PI * 2 + u * 1.5;
          const d = 14 + lejos * u;
          const lado = (i % 3 === 0 ? 10 : 7) - k * 2;
          g.fillStyle(0x24476b, alfa * 0.8);
          if (k === 0) cuadro(Math.cos(a) * d, Math.sin(a) * d, lado + 4);
          g.fillStyle(k === 0 ? 0xe8fbff : 0x8fd3f5, alfa * (1 - k * 0.2));
          if (lado > 0) cuadro(Math.cos(a) * d, Math.sin(a) * d, lado);
        }
      }
    }
  });
}

// ---------------- Cada cuadro, por perro (lo llama actualizarArbol) ----------------

function actualizarSharpei(escena, delta) {
  if (escena.poder !== 'arrugas') return;
  const A = (k) => bonusArbol(escena, k);
  const p = escena.perro;
  const ahora = escena.tiempoSobrevivido;
  p.sacudiendo = ahora < escena.sacudidaHasta && !p.caido;

  // Perro mojado (evolución): las olas que faltan salen desde donde vaya el perro
  if (escena.sacudidaOlas.length > 0) {
    const listas = escena.sacudidaOlas.filter((o) => ahora >= o.en);
    escena.sacudidaOlas = p.caido ? [] : escena.sacudidaOlas.filter((o) => ahora < o.en);
    if (!p.caido) listas.forEach((o) => { olaSacudida(escena, o.radio, o.dano, false); sonido(escena, 'sacudida', { tono: 1.3, vol: 0.7 }); });
  }

  // Rumiar: un rato sin golpes y lo guardado se vuelve vida, de a poco
  if (A('RUMIAR_CADA_MS') > 0 && !p.caido && escena.poderCarga >= 1 && escena.vida < escena.vidaMax &&
      ahora - escena.ultimoGolpeArrugas >= A('RUMIAR_ESPERA_MS')) {
    escena.esperaRumiar += delta;
    if (escena.esperaRumiar >= A('RUMIAR_CADA_MS')) {
      escena.esperaRumiar = 0;
      escena.poderCarga -= 1;
      escena.vida = Math.min(escena.vidaMax, escena.vida + 1);
    }
  }
  dibujarArrugas(escena);
}

// Anillo bajo el perro: un tramo por cada parte llena. Lleno, late.
function dibujarArrugas(escena) {
  if (!escena.graficoArrugas) escena.graficoArrugas = escena.add.graphics().setDepth(4);
  const g = escena.graficoArrugas;
  g.clear();
  const p = escena.perro;
  if (p.caido || escena.poderCarga <= 0) return;
  const parte = escena.poderCarga / escena.poderEsperaTotal;
  const llenas = arrugasLlenas(escena);
  const late = llenas ? 0.5 + 0.5 * Math.sin(escena.tiempoSobrevivido / 90) : 0;
  const tramos = 10;
  const rx = escena.base.RADIO + 20 + late * 3;
  const ry = rx * 0.5;
  const y = p.y + 26;
  const color = llenas ? 0xff8a3c : 0xffc46e;
  if (llenas) g.fillStyle(0xff8a3c, 0.12 + 0.14 * late).fillEllipse(p.x, y, rx * 2.3, ry * 2.3);
  for (let i = 0; i < tramos; i++) {
    const lleno = i < Math.ceil(parte * tramos);
    const a = -Math.PI / 2 + (i + 0.5) / tramos * Math.PI * 2;
    const x = Math.round(p.x + Math.cos(a) * rx);
    const ty = Math.round(y + Math.sin(a) * ry);
    g.fillStyle(0x0b0d20, 0.75).fillRect(x - 6, ty - 4, 12, 8);
    g.fillStyle(lleno ? color : 0x4a4668, lleno ? 1 : 0.7).fillRect(x - 4, ty - 2, 8, 4);
  }
}

// ---------------- Textos ----------------

// Marcador (J1 y J2): cuánto tiene guardado y la tecla cuando ya puede sacudirse
function textoArrugas(perro, tecla) {
  if (perro.poderCarga >= perro.poderEsperaTotal) return '¡Sacúdete!'; // (con la tecla no cabe; ya sale en el nombre del poder)
  return Math.floor(perro.poderCarga) + '/' + perro.poderEsperaTotal + (perro.poderCarga >= perro.base.ARRUGAS_MINIMO ? tecla : ' arrugas');
}

// Pestaña Stats de la pausa
function detalleArrugas(escena) {
  const B = escena.base;
  return 'Guarda un tercio de cada golpe, hasta ' + escena.poderEsperaTotal + '. Al sacudirte hace ' + numeroPausa(B.SACUDIDA_DANO) +
    ' de daño por arruga (hasta ' + Math.round(escena.poderEsperaTotal * B.SACUDIDA_DANO) + ')';
}
