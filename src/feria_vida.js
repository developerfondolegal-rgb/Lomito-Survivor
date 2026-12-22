// ===============================================================
//  LA FERIA VIVA: gente y mecánicas propias de la Feria libre
//  (script clásico; el modelo son src/terminal_vida.js, terminal_gente.js y terminal_buses.js)
//
//  Trabaja solo con los datos que trae el mapa en plaza.feria (sin eso no hace nada):
//    pasillos: [{ x1, y1, x2, y2, ancho }]   líneas centrales por donde se camina sin chocar
//    puestos:  [{ x, y, w, h, rubro, cara }] cara = hacia dónde atiende ('arriba', 'abajo', 'izq', 'der')
//              opcional: feriante: { x, y, profundidad } si el mapa quiere decir dónde se para (los pies)
//    puntos:   { cocineria, carga, escenario } cada uno { x, y }
//
//  Adorno (no choca, no daña y los enemigos no lo ven): feriantes que gritan ofertas en globos,
//  caseras con carrito, cargadores, gatos y palomas; vapor, hojas y las ampolletas de los puestos.
//
//  Mecánicas:
//   a) EL CARRETÓN: se arranca cargado por el pasillo donde estás. Avisa con la franja, texto, campana y
//      flecha. Atropella a perros y enemigos, vuelca las torres que toca y se estrella al final del pasillo.
//   b) LAS TORRES DE CAJONES: si el perro las pasa a llevar se tambalean y caen hacia el pasillo (la sombra
//      ámbar dice dónde). La fruta reventada bota a los enemigos; al perro solo lo hace resbalar.
//   c) LA YAPA: un feriante tira comida a un punto marcado. Hay que llegar antes que el gato.
//
//  Rendimiento: todo sale de grupos fijos creados al empezar. Solo se anima lo que está en pantalla.
//  Los números y las frases están en src/config.js, FERIA_VIDA. Dibujos: src/sprites_feria_gente.js.
// ===============================================================

const FERIA_RUBROS = {              // quién atiende cada puesto (se turnan, para que no haya dos iguales al lado)
  verduras: ['fer_verdulera', 'fer_frutero', 'fer_quesero'], frutas: ['fer_frutero', 'fer_verdulera', 'fer_cachurero'], pescado: ['fer_pescadero', 'fer_cocinera'],
  huevos: ['fer_quesero', 'fer_verdulera'], flores: ['fer_florista', 'fer_verdulera'], ropa: ['fer_florista', 'fer_cachurero', 'fer_verdulera', 'fer_frutero'],
  cachureos: ['fer_cachurero', 'fer_frutero', 'fer_florista'], comida: ['fer_cocinera', 'fer_quesero'], quesos: ['fer_quesero', 'fer_cocinera'], abarrotes: ['fer_frutero', 'fer_florista', 'fer_cachurero']
};
const FERIA_HACIA = { arriba: [0, -1], abajo: [0, 1], izq: [-1, 0], der: [1, 0] };
const FERIA_YAPAS = { verduras: 0, frutas: 0, pescado: 2, huevos: 1, flores: 0, ropa: 1, cachureos: 1, comida: 3, quesos: 4, abarrotes: 3 }; // cuadro de fer_yapa

const fvEntre = (r) => r[0] + Math.random() * (r[1] - r[0]);
const fvAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];

// ---------------- Pasillos (sin escena) ----------------

// Cada pasillo con su dirección, su largo y sus cruces con los otros.
// "ancho" viene como el punto más angosto de toda la línea; "medio" guarda lo que de verdad queda libre
// a cada lado, medido cada FV_TRAMO px: así la gente usa la calle completa sin meterse en los puestos.
const FV_TRAMO = 50;
function fvPasillos(lista, plaza) {
  const P = lista.map((p) => {
    const len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1) || 1;
    return { x: p.x1, y: p.y1, ux: (p.x2 - p.x1) / len, uy: (p.y2 - p.y1) / len, len, ancho: p.ancho || 160, cruces: [] };
  });
  P.forEach((p) => {
    const n = Math.floor(p.len / FV_TRAMO) + 1;
    p.medio = Array.from({ length: n }, (q, i) => {
      const x = p.x + p.ux * i * FV_TRAMO, y = p.y + p.uy * i * FV_TRAMO;
      let d = Math.max(16, Math.min(p.ancho / 2, 60));
      while (d < 170 && plaza.libre(x, y, d + 12)) d += 12;
      return d;
    });
  });
  P.forEach((a, i) => P.forEach((b, j) => {
    const det = a.ux * b.uy - a.uy * b.ux;
    if (i === j || Math.abs(det) < 0.5) return;           // paralelos
    const dx = b.x - a.x, dy = b.y - a.y;
    const s = (dx * b.uy - dy * b.ux) / det, t = (dx * a.uy - dy * a.ux) / det;
    if (s >= -b.ancho / 2 && s <= a.len + b.ancho / 2 && t >= -a.ancho / 2 && t <= b.len + a.ancho / 2) a.cruces.push({ s: Phaser.Math.Clamp(s, 0, a.len), otro: j, t: Phaser.Math.Clamp(t, 0, b.len) });
  }));
  return P;
}
// Lo libre a cada lado cerca de s (el menor de este tramo y los vecinos)
function fvMedio(p, s) {
  const i = Phaser.Math.Clamp(Math.round(s / FV_TRAMO), 0, p.medio.length - 1);
  return Math.min(p.medio[i], p.medio[Math.max(0, i - 1)], p.medio[Math.min(p.medio.length - 1, i + 1)]);
}
// Dónde está un punto respecto de un pasillo: s = a lo largo, lat = hacia el lado
function fvEnPasillo(p, x, y, out) {
  const dx = x - p.x, dy = y - p.y;
  out.s = dx * p.ux + dy * p.uy;
  out.lat = -dx * p.uy + dy * p.ux;
  return out;
}
function fvPuntoPasillo(p, s, lat, out) {
  out.x = p.x + p.ux * s - p.uy * lat;
  out.y = p.y + p.uy * s + p.ux * lat;
  return out;
}

// ---------------- Empezar ----------------

// Se llama una vez después de crearPlaza
function iniciarVidaFeria(escena, plaza) {
  escena.vidaFeria = null;
  const F = CONFIG.FERIA_VIDA;
  const datos = plaza && plaza.feria;
  if (!F || F.ACTIVO === false || !datos || !datos.pasillos || !datos.pasillos.length || typeof crearSpritesFeria === 'undefined') return;
  crearSpritesFeria(escena);
  Object.keys(F.SONIDOS).forEach((k) => { CONFIG.SONIDOS.EFECTOS[k] = F.SONIDOS[k]; });
  const G = F.GENTE;
  const movil = modoTactil();
  const rnd = new Phaser.Math.RandomDataGenerator([String(CONFIG.MAPA_SEMILLA) + F.SEMILLA]);
  const imagen = (clave, prof) => escena.add.image(0, 0, clave, 0).setScale(2).setDepth(prof).setVisible(false);
  const lista = (n, crear) => Array.from({ length: n }, (q, i) => crear(i));
  // Todos se ubican por los pies (origen abajo), así se paran bien aunque midan distinto
  const persona = (clave, prof) => {
    const s = escena.add.sprite(0, 0, clave, 0).setScale(2).setOrigin(0.5, 0.95).setDepth(prof).setVisible(false);
    s.fuera = true; s.anima = ''; s.anims.pause();
    return s;
  };
  const v = {
    t: 0, pasillos: fvPasillos(datos.pasillos, plaza), puestos: [], libres: [], revisar: 0,
    caminantes: [], quietos: [], palomas: [], globos: [], proxGlobo: 1200,
    carreton: null, proxCarreton: null, numero: 0, torres: [], manchas: [], caidos: [], frutas: [], turnoFruta: 0, vuelan: [],
    yapa: null, proxYapa: null, vapores: [], anclasVapor: [], hojas: [], ampolletas: [], faroles: [], farol: null, prueba: 0,
    mundo: escena.add.graphics().setDepth(801),                         // avisos en el suelo, encima de la oscuridad
    pantalla: escena.add.graphics().setScrollFactor(0).setDepth(1549),  // flecha del borde
    p: { x: 0, y: 0 }, q: { s: 0, lat: 0 }
  };

  // ---------- Feriantes: cada puesto sabe dónde se para el suyo; el dibujo se presta al entrar en pantalla ----------
  (datos.puestos || []).forEach((p, i) => {
    const [hx, hy] = FERIA_HACIA[p.cara] || FERIA_HACIA.abajo;
    const o = { x: p.x, y: p.y, w: p.w, h: p.h, rubro: p.rubro, hx, hy, s: null, luz: null, falla: rnd.frac() < F.AMBIENTE.PROB_PARPADEA, fase: rnd.between(0, 19), fx: 0, fy: 0,
      vista: hy < 0 ? 'espalda' : 'frente', prof: G.PROFUNDIDAD, flip: rnd.frac() < 0.5, atiende: rnd.frac() < G.PROB_ATENDIDO, clave: '' };
    const quienes = FERIA_RUBROS[p.rubro] || FERIA_RUBROS.abarrotes;
    o.clave = quienes[i % quienes.length];
    if (v.puestos.length && v.puestos[v.puestos.length - 1].clave === o.clave) o.clave = quienes[(i + 1) % quienes.length];
    let corre = rnd.between(-p.w / 5, p.w / 5);
    if (p.cartel && !p.feriante) { // no tapa el cartel: se para al lado y, si no cabe, ese puesto queda solo
      const lado = p.cartel / 2 + G.CARTEL_AIRE;
      if (lado > p.w / 2 - G.CARTEL_BORDE) o.atiende = false;
      else corre = corre < 0 ? -lado : lado;
    }
    if (p.feriante) { o.fx = p.feriante.x; o.fy = p.feriante.y; if (p.feriante.profundidad !== undefined) o.prof = p.feriante.profundidad; }
    else if (hx) { o.fx = p.x + hx * (p.w / 2 - G.MESON_LADO); o.fy = p.y + p.h * 0.3; o.busto = true; o.flip = hx < 0; }
    else if (hy > 0 && plaza.libre(p.x, p.y - p.h / 2 - 14, 4)) { o.fx = p.x + corre / 2; o.fy = p.y - p.h / 2 + G.PIES_DETRAS; o.prof = G.PROFUNDIDAD_DETRAS; } // puesto suelto: de cuerpo entero, detrás
    else { o.fx = p.x + corre; o.fy = hy > 0 ? p.y + p.h / 2 - G.MESON_ABAJO : p.y - p.h / 2 + G.MESON_ARRIBA; o.busto = true; } // pegado a otros: asoma sobre el mesón
    v.puestos.push(o);
  });
  v.libres = lista(movil ? G.FERIANTES_POOL_MOVIL : G.FERIANTES_POOL, () => persona('fer_frutero', G.PROFUNDIDAD));

  // ---------- Caseras y cargadores ----------
  const caminante = (clave, vel) => {
    const c = { s: persona(clave, G.PROFUNDIDAD), clave, k: 0, d: 0, dir: 1, lat: 0, latFin: 0, vel: fvEntre(vel), meta: 0, pausa: 0, esq: 0, fuera: 0, casera: clave.indexOf('casera') > 0 };
    fvUbicarCaminante(v, c, rnd.pick(v.pasillos), rnd.frac());
    v.caminantes.push(c);
  };
  for (let i = 0; i < (movil ? G.CASERAS_MOVIL : G.CASERAS); i++) caminante('fer_casera' + (i % 3 + 1), G.VELOCIDAD);
  for (let i = 0; i < (movil ? G.CARGADORES_MOVIL : G.CARGADORES); i++) caminante('fer_cargador' + (i % 2 + 1), G.VELOCIDAD_CARGADOR);
  // Público en los tres puntos del mapa
  const quieto = (clave, x, y, anim, flip) => {
    if (!plaza.libre(x, y, 10)) return;
    const s = persona(clave, G.PROFUNDIDAD).setPosition(x, y).setFlipX(flip);
    s.anima = clave + '_' + anim;
    v.quietos.push(s);
    return s;
  };
  const puntos = datos.puntos || {};
  const alrededor = (p, claves, r) => claves.forEach((c, i) => {
    const a = (i + 0.5) / claves.length * Math.PI;
    const s = quieto(c, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7, 'idle', Math.cos(a) > 0);
    if (s) s.publico = true;
  });
  if (puntos.escenario) alrededor(puntos.escenario, ['fer_casera1', 'fer_cargador2', 'fer_casera3', 'fer_casera2'], 105);
  if (puntos.cocineria) alrededor(puntos.cocineria, ['fer_casera2', 'fer_cargador1'], 80);
  if (puntos.carga) alrededor(puntos.carga, ['fer_cargador1', 'fer_cargador2'], 70);
  v.puestos.forEach((p) => { if (p.rubro === 'comida') v.anclasVapor.push({ x: p.x + p.hx * p.w * 0.3, y: p.y + p.hy * p.h * 0.15 }); });

  // ---------- Gatos (cerca del pescado y los quesos) y palomas ----------
  let gatos = 0;
  const conOlor = rnd.shuffle(v.puestos.filter((p) => /pescado|quesos|comida/.test(p.rubro))).concat(rnd.shuffle(v.puestos.slice()));
  conOlor.forEach((p) => {
    if (gatos >= G.GATOS) return;
    const lado = rnd.frac() < 0.5 ? -1 : 1;
    const x = p.hy ? p.x + lado * p.w / 3 : p.x + p.hx * (p.w / 2 + 26), y = p.hy ? p.y + p.hy * p.h / 2 + (p.hy > 0 ? 30 : -8) : p.y + lado * p.h / 3 + 14;
    if (v.quietos.some((s) => Math.hypot(s.x - x, s.y - y) < 260)) return;
    const g = quieto(gatos % 2 ? 'fer_gatoGris' : 'fer_gatoFrac', x, y, rnd.frac() < 0.5 ? 'dormir' : 'sentado', lado > 0);
    if (g) { gatos++; g.gato = g.anima; }
  });
  v.palomas = lista(movil ? Math.ceil(G.PALOMAS_GRUPOS / 2) : G.PALOMAS_GRUPOS, () => ({
    x: -9999, y: 0, vuela: -1, fuera: 99999, aves: lista(G.PALOMAS_POR_GRUPO, () => ({ s: persona('fer_paloma', 4.8), dx: rnd.between(-46, 46), dy: rnd.between(-26, 26), a: 0 }))
  }));

  // ---------- Torres de cajones: a la orilla de los pasillos ----------
  const T = F.TORRES;
  if (T.ACTIVO) {
    const inicio = plaza.inicio || { x: 0, y: 0 };
    for (let i = 0; i < T.CANTIDAD * 30 && v.torres.length < T.CANTIDAD; i++) {
      const p = rnd.pick(v.pasillos);
      const lado = rnd.frac() < 0.5 ? -1 : 1;
      if (p.len < 300) continue;
      // pegada a lo que haya al costado del pasillo (un puesto, un camión): se busca desde la orilla hacia afuera
      const s0 = rnd.between(90, p.len - 90);
      const q = { x: 0, y: 0 };
      let lat = fvMedio(p, s0) - 24, topa = false;
      const tope = lat + T.BUSCA_PARED;
      for (; lat < tope && !topa; lat += 6) { fvPuntoPasillo(p, s0, lado * (lat + 6), q); topa = !plaza.libre(q.x, q.y, 18); }
      if (!topa) continue;
      fvPuntoPasillo(p, s0, lado * (lat - 6), q);
      if (!plaza.libre(q.x, q.y, 14) || Math.hypot(q.x - inicio.x, q.y - inicio.y) < T.LEJOS_INICIO) continue;
      if (v.torres.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < T.SEPARACION) || plaza.faroles.some((f) => Math.hypot(f.x - q.x, f.y - q.y) < 60)) continue;
      const nx = p.uy * lado, ny = -p.ux * lado;           // hacia el centro del pasillo
      const cx = q.x + nx * T.CAE_A, cy = q.y + ny * T.CAE_A;
      if (!plaza.libre(cx, cy, 12)) continue;
      const img = imagen('fer_torre', 5.5).setOrigin(0.5, 0.93).setPosition(q.x, q.y + 14);
      v.torres.push({ x: q.x, y: q.y, nx, ny, cx, cy, img, estado: 'parada', t0: 0, fase: rnd.between(0, 3000) });
    }
    v.manchas = lista(6, (i) => ({ img: imagen('fer_mancha', 2.4).setFrame(i % 2), rotos: imagen('fer_torre', 4.6).setFrame(1), activa: false, id: 0, x: 0, y: 0, t0: 0 }));
  }
  v.frutas = lista(movil ? 10 : 18, (i) => ({ img: imagen('fer_fruta', 7).setFrame(i % 4), ms: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 }));

  // ---------- Carretón y yapa ----------
  v.carro = persona('fer_carreton', 11);
  v.corredor = persona('fer_corredor', 10.9);
  v.vuelan = lista(5, () => ({ img: imagen('fer_fruta', 12), activo: false, t0: 0, x0: 0, y0: 0, x1: 0, y1: 0, giro: 0 }));
  v.yapaImg = imagen('fer_yapa', 803.2);
  v.yapaSombra = escena.add.ellipse(0, 0, 26, 10, 0x000000, 0.45).setDepth(4).setVisible(false);
  v.ladron = persona('fer_gatoGris', 803);                         // el gris: el negro se confunde con los gatos enemigos

  // ---------- Ambiente ----------
  const A = F.AMBIENTE;
  const mitad = (n) => (movil ? Math.ceil(n / 2) : n);
  v.vapores = lista(mitad(A.VAPOR), (i) => ({ img: imagen('fer_vapor', 12), t0: -i * A.VAPOR_MS / A.VAPOR, a: null, dx: 0 }));
  v.hojas = lista(mitad(A.HOJAS), (i) => ({ img: imagen('fer_hoja', 5.2).setFrame(i % 4), vivo: false, y0: 0, fase: i * 1.9 }));
  const halo = typeof texturaHalo === 'function' ? texturaHalo(escena) : null;
  if (halo) {
    v.ampolletas = lista(movil ? A.AMPOLLETAS_MOVIL : A.AMPOLLETAS, () => ({ de: null, luz: escena.add.image(0, 0, halo).setBlendMode(Phaser.BlendModes.ADD).setTint(A.AMPOLLETA_COLOR)
      .setScale(A.AMPOLLETA_ESCALA, A.AMPOLLETA_ESCALA * 0.75).setDepth(800.3).setVisible(false) }));
  }
  v.faroles = rnd.shuffle(plaza.faroles.slice()).slice(0, A.FAROLES_QUE_PARPADEAN);

  // ---------- Globos ----------
  const B = F.GLOBOS;
  v.globos = lista(movil ? B.MAXIMO_MOVIL : B.MAXIMO, () => ({
    g: escena.add.graphics().setDepth(804).setVisible(false),
    t: escena.add.text(0, 0, '', { fontFamily: FUENTE, fontSize: (movil ? B.LETRA_MOVIL : B.LETRA) + 'px', color: NOCHE_UI.oscuro }).setOrigin(0.5).setDepth(804.1).setVisible(false),
    quien: null, alto: 0, hasta: 0, w: 0
  }));
  escena.vidaFeria = v;
}

// ---------------- Cada cuadro ----------------

function actualizarVidaFeria(escena, delta) {
  const v = escena.vidaFeria;
  if (!v) return;
  const F = CONFIG.FERIA_VIDA;
  const ms = Math.min(delta, 100);
  v.t += ms;
  const vista = escena.cameras.main.worldView;
  const M = F.MARGEN;
  const z = v.zona || (v.zona = {});
  z.x0 = vista.x - M; z.y0 = vista.y - M; z.x1 = vista.right + M; z.y1 = vista.bottom + M;
  v.mundo.clear();
  v.pantalla.clear();

  fvPuestosEnVista(escena, v, F);
  fvMoverGente(escena, v, F, ms);
  fvPalomas(escena, v, F, ms);
  fvAmbiente(escena, v, F, ms, vista);

  fvMoverTorres(escena, v, F, ms);
  fvYapa(escena, v, F, ms);
  fvCarreton(escena, v, F, ms);              // puede terminar la partida
  if (escena.gameOver) return;
  fvFrutas(v, ms);
  fvGlobos(escena, v, F);
}

const fvSeVe = (v, x, y) => x > v.zona.x0 && x < v.zona.x1 && y > v.zona.y0 && y < v.zona.y1;

// Muestra o esconde un personaje y cambia su animación solo si es otra
function fvAnimar(s, anima, ver) {
  if (!ver) {
    if (!s.fuera) { s.fuera = true; s.setVisible(false); s.anims.pause(); }
    return;
  }
  if (s.fuera) {
    s.fuera = false;
    s.setVisible(true);
    if (s.anims.currentAnim) s.anims.resume();
  }
  if (!s.anims.currentAnim || s.anims.currentAnim.key !== anima) s.anims.play({ key: anima, startFrame: Math.random() < 0.5 ? 0 : 1 }, true);
}

// ---------------- Feriantes y ampolletas ----------------

// Presta un dibujo y una luz a los puestos que entran en pantalla y los recupera cuando salen
function fvPuestosEnVista(escena, v, F) {
  const A = F.AMBIENTE, G = F.GENTE;
  if (v.t >= v.revisar) {
    v.revisar = v.t + F.REVISAR_MS;
    for (let i = 0; i < v.puestos.length; i++) {
      const p = v.puestos[i];
      const ver = fvSeVe(v, p.x, p.y);
      if (!ver) {
        if (p.s) { fvAnimar(p.s, '', false); v.libres.push(p.s); p.s = null; }
        if (p.luz) { p.luz.luz.setVisible(false); p.luz.de = null; p.luz = null; }
        continue;
      }
      if (!p.s && p.atiende && v.libres.length) {
        p.s = v.libres.pop();
        p.s.setTexture(p.clave, 0).setPosition(p.fx, p.fy).setDepth(p.prof).setFlipX(p.flip);
        // busto: solo de la cintura para arriba, con el corte justo sobre el mesón
        const cuadro = p.s.frame;
        if (p.busto) p.s.setOrigin(0.5, G.BUSTO).setCrop(0, 0, cuadro.width, Math.round(cuadro.height * G.BUSTO)); else p.s.setOrigin(0.5, 0.95).setCrop();
        p.s.anims.stop();
        p.s.anims.currentAnim = null;
        p.grita = 0;
        fvAnimar(p.s, p.clave + '_' + p.vista + '_idle', true);
      }
      if (!p.luz) {
        const l = v.ampolletas.find((q) => !q.de);
        if (l) { l.de = p; p.luz = l; l.luz.setPosition(p.x, p.y - p.h * 0.2).setVisible(true); }
      }
    }
  }
  const noche = escena.luces && escena.luces.noche !== undefined ? escena.luces.noche : 1;
  const paso = Math.floor(v.t / A.PARPADEO_MS);
  for (let i = 0; i < v.ampolletas.length; i++) {
    const l = v.ampolletas[i];
    if (!l.de) continue;
    const prende = !l.de.falla || A.PARPADEO[(paso + l.de.fase) % A.PARPADEO.length];
    l.luz.setAlpha(prende ? A.AMPOLLETA_ALFA * noche * (0.94 + Math.sin(v.t / 380 + l.de.fase) * 0.06) : 0.04);
  }
  for (let i = 0; i < v.faroles.length; i++) v.faroles[i].bajo = (v.t + i * 5000) % A.FAROL_CADA_MS < A.PARPADEO.length * A.PARPADEO_MS && !A.PARPADEO[paso % A.PARPADEO.length];
}

// ---------------- Caseras y cargadores ----------------

// Un lugar al azar a lo ancho del pasillo
function fvLateral(p, s) {
  return (Math.random() * 2 - 1) * Math.max(0, fvMedio(p, s) - 24);
}
function fvUbicarCaminante(v, c, p, f) {
  c.k = v.pasillos.indexOf(p);
  c.d = p.len * f;
  c.dir = Math.random() < 0.5 ? -1 : 1;
  c.lat = c.latFin = fvLateral(p, c.d);
  c.meta = c.d + c.dir * fvEntre(CONFIG.FERIA_VIDA.GENTE.TRAMO_PX);
  c.esq = 0;
}

function fvMoverGente(escena, v, F, ms) {
  const G = F.GENTE;
  const seg = ms / 1000;
  const ca = v.carreton;
  for (let i = 0; i < v.quietos.length; i++) {
    const s = v.quietos[i];
    const ver = fvSeVe(v, s.x, s.y);
    if (ver && s.gato) {                       // el gato te mira si pasas al lado
      const p = perroMasCercano(escena, s.x, s.y);
      const cerca = Math.abs(p.x - s.x) < 90 && Math.abs(p.y - s.y) < 80;
      s.anima = cerca ? s.texture.key + '_sentado' : s.gato;
      if (cerca) s.setFlipX(p.x < s.x);
    }
    fvAnimar(s, s.anima, ver);
  }
  for (let i = 0; i < v.caminantes.length; i++) {
    const c = v.caminantes[i];
    let p = v.pasillos[c.k];
    const e = fvPuntoPasillo(p, c.d, c.lat + c.esq, v.p);
    if (!fvSeVe(v, e.x, e.y)) {
      fvAnimar(c.s, '', false);
      c.fuera += ms;
      if (c.fuera > G.REUBICAR_MS) {           // vuelve a salir justo fuera de la pantalla, para que la feria no se vacíe
        c.fuera = G.REUBICAR_MS - 300;
        const R = G.REUBICAR_PX;
        for (let k = 0; k < 10 && c.fuera; k++) {
          const o = fvAzar(v.pasillos), f = Math.random();
          fvPuntoPasillo(o, o.len * f, 0, v.p);
          const x = v.p.x, y = v.p.y;
          if (x < v.zona.x0 - R || x > v.zona.x1 + R || y < v.zona.y0 - R || y > v.zona.y1 + R || fvSeVe(v, x, y)) continue;
          fvUbicarCaminante(v, c, o, f);
          // parte caminando hacia la pantalla
          c.dir = (escena.perro.x - x) * o.ux + (escena.perro.y - y) * o.uy > 0 ? 1 : -1;
          c.meta = c.d + c.dir * G.TRAMO_PX[1];
          c.fuera = 0;
        }
      }
      continue;
    }
    c.fuera = 0;
    // Se corre si viene el perro... o el carretón
    const perro = perroMasCercano(escena, e.x, e.y);
    let lado = 0;
    const dx = perro.x - e.x, dy = perro.y - e.y;
    if (!perro.caido && dx * dx + dy * dy < G.ESQUIVAR_DIST * G.ESQUIVAR_DIST) lado = (-dx * p.uy + dy * p.ux) > 0 ? -1 : 1;
    let tope = G.ESQUIVAR_PX, apuro = 1;
    const orilla = Math.max(0, fvMedio(p, c.d) - 16);
    c.latFin = Phaser.Math.Clamp(c.latFin, -orilla, orilla);          // la calle se angosta: se acerca al centro
    // Viene el carretón por aquí: al lado donde sí cabe (o apura el paso, si va cruzando)
    let huye = false;
    if (ca) {
      const q = fvEnPasillo(ca.p, e.x, e.y, v.q);
      huye = Math.abs(q.lat - ca.lat) < F.CARRETON.ANCHO / 2 + 40 && (q.s - ca.d) * ca.dir > -60 && (ca.fin - q.s) * ca.dir > -40;
      if (huye && ca.p === p) {
        const L = F.CARRETON.ANCHO / 2 + 36;
        const a = c.lat >= ca.lat ? ca.lat + L : ca.lat - L, b = 2 * ca.lat - a;
        const falta = (Math.abs(a) <= orilla || Math.abs(a) <= Math.abs(b) ? a : b) - c.lat - c.esq;
        lado = Math.abs(falta) < 4 ? 0 : Math.sign(falta);
        tope = 260; apuro = 1.6;
      }
    }
    if (lado) c.esq = Phaser.Math.Clamp(c.esq + lado * G.ESQUIVAR_VEL * apuro * seg, -tope, tope);
    else if (c.esq && !huye) c.esq = Math.abs(c.esq) < 1 ? 0 : c.esq - Math.sign(c.esq) * G.ESQUIVAR_VEL * 0.4 * seg;
    const total = c.lat + c.esq, corrige = G.ESQUIVAR_VEL * 1.7 * seg;    // de a poco: que no salte de lugar
    c.esq += Phaser.Math.Clamp(Phaser.Math.Clamp(total, -orilla, orilla) - total, -corrige, corrige);

    let camina = false;
    if (v.t >= c.pausa || (huye && ca.p !== p)) {
      camina = true;
      const antes = c.d;
      c.d += c.dir * c.vel * (huye && ca.p !== p ? 2.6 : 1) * seg;
      // cruces: a veces dobla
      for (let k = 0; k < p.cruces.length; k++) {
        const x = p.cruces[k];
        if ((antes - x.s) * (c.d - x.s) > 0 || Math.random() >= G.PROB_DOBLAR) continue;
        const nuevo = v.pasillos[x.otro];
        const donde = fvEnPasillo(nuevo, e.x, e.y, v.q);
        c.k = x.otro; c.d = donde.s; c.lat = donde.lat; c.esq = 0;
        c.dir = donde.s < nuevo.len * 0.15 ? 1 : donde.s > nuevo.len * 0.85 ? -1 : Math.random() < 0.5 ? -1 : 1;
        c.latFin = fvLateral(nuevo, c.d);
        c.meta = c.d + c.dir * fvEntre(G.TRAMO_PX);
        p = nuevo;
        break;
      }
      if (c.d < 20) { c.d = 20; c.dir = 1; c.meta = c.d + fvEntre(G.TRAMO_PX); }
      if (c.d > p.len - 20) { c.d = Math.max(20, p.len - 20); c.dir = -1; c.meta = c.d - fvEntre(G.TRAMO_PX); }
      const paso = c.vel * 0.5 * seg;
      c.lat += Phaser.Math.Clamp(c.latFin - c.lat, -paso, paso);
      if ((c.meta - c.d) * c.dir <= 0) {       // llegó: mira un puesto, o sigue (a veces de vuelta)
        if (Math.random() < G.PROB_PAUSA) c.pausa = v.t + fvEntre(G.PAUSA_MS);
        if (Math.random() < 0.25) c.dir = -c.dir;
        c.latFin = fvLateral(p, c.d);
        c.meta = c.d + c.dir * fvEntre(G.TRAMO_PX);
      }
      const vx = p.ux * c.dir;
      if (vx < -0.1) c.s.setFlipX(true); else if (vx > 0.1) c.s.setFlipX(false);
    }
    fvPuntoPasillo(p, c.d, c.lat + c.esq, v.p);
    c.s.setPosition(v.p.x, v.p.y + 24);        // los pies quedan un poco más abajo que el centro
    fvAnimar(c.s, c.clave + (camina || lado ? '_caminar' : '_idle'), true);
  }
}

// ---------------- Palomas ----------------

function fvPalomas(escena, v, F, ms) {
  const G = F.GENTE;
  const ca = v.carreton;
  for (let i = 0; i < v.palomas.length; i++) {
    const b = v.palomas[i];
    if (b.vuela < 0 && !fvSeVe(v, b.x, b.y)) {
      for (let k = 0; k < b.aves.length; k++) fvAnimar(b.aves[k].s, '', false);
      b.fuera += ms;
      if (b.fuera > 1500) {                    // otra bandada baja cerca, fuera de la pantalla
        b.fuera = 1100;
        const p = fvAzar(v.pasillos);
        fvPuntoPasillo(p, Math.random() * p.len, (Math.random() - 0.5) * p.ancho * 0.6, v.p);
        if (!fvSeVe(v, v.p.x, v.p.y) && Math.abs(v.p.x - escena.perro.x) < 1300 && Math.abs(v.p.y - escena.perro.y) < 950) { b.x = v.p.x; b.y = v.p.y; b.fuera = 0; }
      }
      continue;
    }
    if (b.vuela < 0) {
      const p = perroMasCercano(escena, b.x, b.y);
      const R = G.PALOMA_ASUSTA;
      const susto = (Math.abs(p.x - b.x) < R && Math.abs(p.y - b.y) < R) ||
        (ca && ca.estado === 'rodar' && Math.abs(v.carro.x - b.x) < R * 1.6 && Math.abs(v.carro.y - b.y) < R * 1.6);
      if (susto) {
        b.vuela = 0;
        for (let k = 0; k < b.aves.length; k++) {
          b.aves[k].a = Math.atan2(b.y - p.y, b.x - p.x) + (Math.random() - 0.5) * 1.5;
          b.aves[k].s.setDepth(12);
        }
      }
      for (let k = 0; k < b.aves.length; k++) {
        const q = b.aves[k];
        q.s.setPosition(b.x + q.dx, b.y + q.dy).setAlpha(1).setFlipX(q.dx > 0);
        fvAnimar(q.s, 'fer_paloma_picar', true);
      }
      continue;
    }
    b.vuela += ms;
    const f = b.vuela / G.PALOMA_VUELA_MS;
    for (let k = 0; k < b.aves.length; k++) {
      const q = b.aves[k];
      const r = f * (300 + k * 26);
      const x = b.x + q.dx + Math.cos(q.a) * r, y = b.y + q.dy + Math.sin(q.a) * r * 0.7 - f * 150;
      q.s.setPosition(x, y).setFlipX(Math.cos(q.a) < 0).setAlpha(Math.min(1, (1 - f) * 3));
      fvAnimar(q.s, 'fer_paloma_volar', f < 1);
      if (f >= 1) q.s.setDepth(4.8);
    }
    if (f >= 1) { b.vuela = -1; b.x = -9999; b.fuera = 0; }
  }
}

// ---------------- Vapor y hojas ----------------

function fvAmbiente(escena, v, F, ms, vista) {
  const A = F.AMBIENTE;
  for (let i = 0; i < v.vapores.length; i++) {
    const q = v.vapores[i];
    const e = v.t - q.t0;
    if (e < 0) continue;
    if (!q.a || e >= A.VAPOR_MS) {
      q.t0 = v.t;
      q.a = null;
      const k0 = Math.floor(Math.random() * v.anclasVapor.length);
      for (let k = 0; k < v.anclasVapor.length && !q.a; k++) {
        const a = v.anclasVapor[(k0 + k) % v.anclasVapor.length];
        if (fvSeVe(v, a.x, a.y)) q.a = a;
      }
      q.dx = (Math.random() - 0.5) * 56;
      if (!q.a) { q.img.setVisible(false); q.t0 = v.t + 500; }
      continue;
    }
    const f = e / A.VAPOR_MS;
    q.img.setPosition(q.a.x + q.dx + Math.sin(f * 4 + i) * 6, q.a.y - f * A.VAPOR_SUBE).setFrame(Math.min(3, Math.floor(f * 4))).setAlpha(0.95 - f * 0.55).setVisible(true);
  }
  for (let i = 0; i < v.hojas.length; i++) {
    const h = v.hojas[i];
    if (!h.vivo || h.img.x > vista.right + 30 || h.y0 < vista.y - 60 || h.y0 > vista.bottom + 60) {
      h.img.x = vista.x - 20 - Math.random() * (h.vivo ? 260 : -vista.width);
      h.y0 = vista.y + Math.random() * vista.height;
      h.vivo = true;
      h.img.setVisible(true);
    }
    const s = v.t / 1000 + h.fase;
    h.img.x += A.VIENTO * ms / 1000 * Math.max(0, 0.35 + Math.sin(s * 0.8)); // rachas: se paran y siguen
    h.img.y = h.y0 + Math.sin(s * 1.7) * 7;
    h.img.setFrame(Math.floor(s * 3) % 4);
  }
}

// ---------------- Globos ----------------

// Un globo corto sobre alguien. quien: sprite parado por los pies. Devuelve false si no quedó lugar.
function fvGlobo(escena, v, quien, texto, urgente) {
  let g = v.globos.find((q) => !q.quien);
  if (!g && urgente) g = v.globos[0];
  if (!g) return false;
  const y = quien.y - quien.displayHeight - 16;
  if (!urgente && fvTecho(escena, quien.x) > y - 6) return false;      // quedaría debajo del marcador
  if (!urgente && v.globos.some((q) => q.quien && Math.abs(q.quien.x - quien.x) < 210 && Math.abs(q.t.y - y) < 46)) return false;
  if (!urgente && v.globos.some((q) => q.quien && q.t.text === texto)) return false; // no dos iguales a la vez
  g.quien = quien;
  g.urgente = !!urgente;
  g.hasta = v.t + CONFIG.FERIA_VIDA.GLOBOS.DURA_MS;
  g.t.setText(texto).setVisible(true);
  const w = Math.ceil(g.t.width / 2) * 2 + 18, h = Math.ceil(g.t.height / 2) * 2 + 4;
  g.w = w;
  g.g.clear().setVisible(true);
  const caja = (m, color) => { // esquinas en escalón, como los cuadros de src/estilo.js
    g.g.fillStyle(color, 1);
    g.g.fillRect(-w / 2 + 2 + m, -h / 2 + m, w - 4 - m * 2, h - m * 2);
    g.g.fillRect(-w / 2 + m, -h / 2 + 2 + m, w - m * 2, h - 4 - m * 2);
  };
  caja(-2, NOCHE_UI.tinta);
  g.g.fillRect(-7, h / 2, 14, 4); g.g.fillRect(-5, h / 2 + 4, 10, 3); g.g.fillRect(-3, h / 2 + 7, 6, 3);
  caja(0, 0xf6ead2);
  g.g.fillRect(-5, h / 2 - 2, 10, 5); g.g.fillRect(-3, h / 2 + 3, 6, 3);
  return true;
}

// Hasta dónde llega el marcador en esta parte de la pantalla (px de mundo): los globos van más abajo
function fvTecho(escena, x) {
  const vista = escena.cameras.main.worldView;
  const margen = typeof margenExtra === 'function' ? margenExtra() : 0;
  return vista.y + (x < vista.x + 300 + margen || x > vista.right - 270 - margen ? 138 : 66);
}

function fvGlobos(escena, v, F) {
  const B = F.GLOBOS;
  const vista = escena.cameras.main.worldView;
  for (let i = 0; i < v.globos.length; i++) {
    const g = v.globos[i];
    if (!g.quien) continue;
    const falta = g.hasta - v.t;
    if (falta <= 0 || g.quien.fuera) { g.quien = null; g.g.setVisible(false); g.t.setVisible(false); continue; }
    const sube = Math.min(1, (B.DURA_MS - falta) / 120);
    // que no se corte en el borde de la pantalla
    const x = Math.round(Phaser.Math.Clamp(g.quien.x, vista.x + g.w / 2 + 6, vista.right - g.w / 2 - 6));
    const alto = g.quien.y - g.quien.displayHeight - 10 - 6 * sube, techo = fvTecho(escena, x);
    if (alto < techo - 20 && !g.urgente) g.hasta = Math.min(g.hasta, v.t + 150); // quedó bajo el marcador: se cierra
    const y = Math.round(Math.max(alto, Math.min(techo, alto + 60)));
    const alfa = Math.min(1, falta / 220) * sube;
    g.g.setPosition(x, y).setAlpha(alfa);
    g.t.setPosition(x, y).setAlpha(alfa);
  }
  // El feriante gesticula mientras se ve su globo
  for (let i = 0; i < v.puestos.length; i++) {
    const p = v.puestos[i];
    if (p.s) fvAnimar(p.s, p.clave + '_' + p.vista + (v.t < p.grita ? '_pregonar' : '_idle'), true);
  }
  if (v.t < v.proxGlobo) return;
  v.proxGlobo = v.t + fvEntre(B.CADA_MS);
  const R = F.FRASES;
  const ve = (s) => s.x > vista.x + 30 && s.x < vista.right - 30 && s.y > vista.y + 110 && s.y < vista.bottom - 70;
  const lejos = (s) => { const p = perroMasCercano(escena, s.x, s.y); return Math.hypot(p.x - s.x, p.y - s.y); };
  if (Math.random() < B.PROB_CASERA) {
    const c = v.caminantes.filter((q) => q.casera && !q.s.fuera && ve(q.s) && lejos(q.s) > B.DISTANCIA[0]);
    if (c.length && fvGlobo(escena, v, fvAzar(c).s, fvAzar(R.casera))) return;
  }
  const publico = v.quietos.filter((s) => s.publico && !s.fuera && ve(s));
  if (publico.length && Math.random() < 0.2 && fvGlobo(escena, v, fvAzar(publico), fvAzar(R.escenario))) return;
  const c = v.puestos.filter((p) => { if (!p.s || !ve(p.s)) return false; p.lejos = lejos(p.s); return p.lejos < B.DISTANCIA[1]; });
  if (!c.length) return;
  const p = fvAzar(c);
  const frases = p.lejos < B.DISTANCIA[0] ? R.perroCerca : R[p.rubro] || R.frutas;
  if (fvGlobo(escena, v, p.s, fvAzar(frases))) p.grita = v.t + B.DURA_MS;
  else if (v.globos.some((g) => !g.quien)) v.proxGlobo = v.t + 200;            // no se iba a ver: prueba luego con otro
}

// ---------------- Torres de cajones y fruta reventada ----------------

function fvMoverTorres(escena, v, F, ms) {
  const T = F.TORRES;
  if (!T.ACTIVO) return;
  const ahora = v.t;
  const perros = escena.perrosEnJuego();
  for (let i = 0; i < v.torres.length; i++) {
    const o = v.torres[i];
    const ver = fvSeVe(v, o.x, o.y);
    if (o.estado === 'botada') {
      if (ahora - o.t0 > T.REPONE_MS && !ver) { o.estado = 'parada'; o.img.setAlpha(1).setScale(2).setAngle(0).setPosition(o.x, o.y + 14); }
      continue;
    }
    if (o.estado === 'parada') {
      if (o.img.visible !== ver) o.img.setVisible(ver);
      if (!ver) continue;
      const f = (ahora + o.fase) % 2600;       // de vez en cuando se mece: se nota que está mal puesta
      o.img.setAngle(f < 500 ? Math.sin(f / 500 * Math.PI * 4) * 2 : 0);
      for (let k = 0; k < perros.length; k++) {
        const p = perros[k];
        if (!p.caido && Math.abs(p.x - o.x) < T.TOCAR_PX && Math.abs(p.y - o.y) < T.TOCAR_PX) fvTambalear(escena, v, o);
      }
      continue;
    }
    const e = ahora - o.t0;
    if (o.estado === 'tambalea') {
      const f = e / T.TAMBALEA_MS;
      o.img.setAngle(Math.sin(e / 32) * (3 + f * 5) + (o.nx || 0.4) * f * 12);
      const g = v.mundo;                       // aviso: dónde va a caer
      g.fillStyle(0xffb300, 0.12 + f * 0.2).fillEllipse(o.cx, o.cy, T.RADIO_X * 2, T.RADIO_Y * 2);
      g.lineStyle(2, 0xffd97a, 0.8).strokeEllipse(o.cx, o.cy, T.RADIO_X * 2 * f, T.RADIO_Y * 2 * f);
      if (f >= 1) { o.estado = 'cae'; o.t0 = ahora; }
    } else {
      const f = Math.min(1, e / T.CAE_MS);
      o.img.setAngle(o.nx * 85 * f * f + (o.nx ? 0 : 20 * f)).setPosition(o.x + o.nx * 30 * f, o.y + 14 + o.ny * 44 * f).setScale(2, o.nx ? 2 : 2 - f);
      if (f >= 1) {
        o.estado = 'botada'; o.t0 = ahora;
        o.img.setVisible(false);
        fvReventar(escena, v, o.cx, o.cy);
      }
    }
  }

  // Manchas: resbala el que pisa
  for (let i = 0; i < v.manchas.length; i++) {
    const m = v.manchas[i];
    if (!m.activa) continue;
    const e = ahora - m.t0;
    if (e >= T.DURA_MS) { m.activa = false; m.img.setVisible(false); m.rotos.setVisible(false); continue; }
    const a = Math.min(1, (T.DURA_MS - e) / 900);
    const crece = Math.min(1, e / 140);
    m.img.setAlpha(a).setScale(2 * (0.5 + 0.5 * crece));
    m.rotos.setAlpha(a);
    const lista = escena.enemigos.getChildren();
    for (let k = lista.length - 1; k >= 0; k--) {
      const en = lista[k];
      if (!en.active || en.feriaMancha === m.id) continue;
      if (fvPisa(m, en.x, en.y + (en.radio || 14) * 0.6, T)) fvBotarEnemigo(escena, v, en, m, T);
    }
  }
  // Los que se cayeron se deslizan un poco y se levantan
  for (let i = v.caidos.length - 1; i >= 0; i--) {
    const c = v.caidos[i], en = c.en;
    const e = ahora - c.t0;
    if (!en.active || e >= c.dura) { if (en.active && c.gira) en.setAngle(0); v.caidos.splice(i, 1); continue; }
    const f = Math.max(0, 1 - e / 420);
    en.body.setVelocity(c.vx * f, c.vy * f);
    if (c.gira) en.setAngle(c.lado * 82 * Math.min(1, e / 110, (c.dura - e) / 160));
  }
  const resbalar = () => fvResbalar(escena, v, T, ms);
  resbalar();
  if (escena.jugador2) {
    const j2 = escena.jugador2.perro;
    if (j2 && (j2.feriaResbala || v.manchas.some((m) => m.activa && fvPisa(m, j2.x, j2.y + 12, T)))) conJugador2(escena, resbalar);
  }
}

function fvPisa(m, x, y, T) {
  const dx = (x - m.x) / T.RADIO_X, dy = (y - m.y) / T.RADIO_Y;
  return dx * dx + dy * dy < 1;
}

function fvTambalear(escena, v, o) {
  if (o.estado !== 'parada') return;
  o.estado = 'tambalea';
  o.t0 = v.t;
  sonido(escena, 'feriaCruje');
}

// Cajones al suelo: mancha, tablas y fruta saltando
function fvReventar(escena, v, x, y) {
  let m = v.manchas.find((q) => !q.activa);
  if (!m) m = v.manchas.reduce((a, b) => (a.t0 < b.t0 ? a : b));
  m.activa = true;
  m.id = ++v.numero;
  m.x = x; m.y = y; m.t0 = v.t;
  m.img.setPosition(x, y).setScale(1).setAlpha(1).setVisible(true);
  m.rotos.setPosition(x, y - 18).setFlipX(Math.random() < 0.5).setAlpha(1).setVisible(true);
  fvSaltarFruta(v, x, y, 7);
  if (!seVeEnPantalla(escena, x, y)) return;
  sonido(escena, 'feriaVuelco');
  escena.cameras.main.shake(120, 0.004);
  const p = v.puestos.filter((q) => q.s && Math.hypot(q.x - x, q.y - y) < 330)[0];
  if (p && Math.random() < 0.6 && fvGlobo(escena, v, p.s, fvAzar(CONFIG.FERIA_VIDA.FRASES.vuelco))) p.grita = v.t + 1600;
  if (!v.dichoTorre) { v.dichoTorre = true; escena.textoFlotante('¡La fruta resbala! Atrae a los enemigos', '#ffd97a'); }
}

function fvBotarEnemigo(escena, v, en, m, T) {
  en.feriaMancha = m.id;
  const grande = en.esJefe || (en.cfg && en.cfg.MINIJEFE) || en.tipo === 'tripaseca';
  if (!grande) {                               // el jefe y los mini jefes pisan firme
    const dura = T.CAIDO_MS * (en.elite ? 0.5 : 1);
    en.aturdidoHasta = Math.max(en.aturdidoHasta || 0, escena.tiempoSobrevivido + dura);
    if (!v.caidos.some((c) => c.en === en)) v.caidos.push({ en, t0: v.t, dura, vx: en.body.velocity.x * 1.2, vy: en.body.velocity.y * 1.2, lado: en.body.velocity.x < 0 ? -1 : 1, gira: !en.elite });
    if (seVeEnPantalla(escena, en.x, en.y)) sonido(escena, 'feriaResbala');
  }
  escena.danarEnemigo(en, T.DANO_ENEMIGOS, true); // true: daño de la fruta, no del perro
}

// El perro del turno sobre la fruta: conserva el impulso y le cuesta doblar. No recibe daño.
function fvResbalar(escena, v, T, ms) {
  const p = escena.perro;
  const m = v.manchas.find((q) => q.activa && fvPisa(q, p.x, p.y + 12, T));
  const suelto = !p.caido && !escena.estaAtrapado() && !escena.empujePerro && !enEsquive(escena) && !escena.enSprint();
  if (!m || !suelto) { p.feriaResbala = null; return; }
  const b = p.body.velocity;
  let r = p.feriaResbala;
  if (!r) {
    r = p.feriaResbala = { x: b.x, y: b.y };
    if (p.feriaMancha !== m.id && b.x * b.x + b.y * b.y > 900) { sonido(escena, 'feriaResbala'); if (v.dichoTorre !== 2) { v.dichoTorre = 2; escena.textoFlotante('¡Resbaloso!', '#ffd97a'); } }
    p.feriaMancha = m.id;
  }
  const k = 1 - Math.exp(-ms / T.INERCIA_MS);
  r.x += (b.x * T.IMPULSO - r.x) * k;
  r.y += (b.y * T.IMPULSO - r.y) * k;
  p.body.setVelocity(r.x, r.y);
}

function fvSaltarFruta(v, x, y, n) {
  for (let i = 0; i < n; i++) {
    const f = v.frutas[v.turnoFruta];
    v.turnoFruta = (v.turnoFruta + 1) % v.frutas.length;
    const a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 110;
    f.x = x; f.y = y; f.z = 14; f.vx = Math.cos(a) * r; f.vy = Math.sin(a) * r * 0.6; f.vz = 120 + Math.random() * 110; f.ms = 1100;
    f.img.setVisible(true).setAlpha(1);
  }
}
function fvFrutas(v, ms) {
  const s = ms / 1000;
  for (let i = 0; i < v.frutas.length; i++) {
    const f = v.frutas[i];
    if (f.ms <= 0) continue;
    f.ms -= ms;
    if (f.ms <= 0) { f.img.setVisible(false); continue; }
    f.vz -= 620 * s; f.z += f.vz * s;
    if (f.z < 0) { f.z = 0; f.vz = Math.abs(f.vz) * 0.4; f.vx *= 0.6; f.vy *= 0.6; }
    f.x += f.vx * s; f.y += f.vy * s;
    f.img.setPosition(f.x, f.y - f.z).setAngle(f.x * 3).setAlpha(Math.min(1, f.ms / 250));
  }
}

// ---------------- El carretón ----------------

function carretonEnCamino(escena) {
  return !!(escena.vidaFeria && escena.vidaFeria.carreton);
}

function fvCarreton(escena, v, F, ms) {
  const C = F.CARRETON;
  fvVuelan(v);
  if (v.carreton) { fvRodar(escena, v, F, C, ms); return; }
  if (!C.ACTIVO || escena.amaneciendo) return;
  const ahora = escena.tiempoSobrevivido;
  if (v.proxCarreton === null) v.proxCarreton = programarEvento(escena, C);
  if (v.proxCarreton === null || ahora < v.proxCarreton) return;
  if (curaoEnCamino(escena) || jauriaEnCamino(escena) || !fvLanzarCarreton(escena, v, C)) { v.proxCarreton = ahora + C.REINTENTO_MS; return; }
  v.proxCarreton = null;
}

// Elige el pasillo donde está el perro (o el más cercano) y empieza el aviso
function fvLanzarCarreton(escena, v, C) {
  const perros = escena.perrosEnJuego().filter((p) => !p.caido);
  if (!perros.length) return false;
  const perro = fvAzar(perros);
  // Los pasillos más cercanos primero; en cada uno, el carril que pase más cerca del perro y tenga espacio
  const cerca = v.pasillos.map((p) => {
    const q = fvEnPasillo(p, perro.x, perro.y, { s: 0, lat: 0 });
    return { p, s: Phaser.Math.Clamp(q.s, 0, p.len), lat: q.lat, d: Math.abs(q.lat) + Math.max(0, -q.s, q.s - p.len) + Math.random() * 40 };
  }).filter((q) => q.p.len >= 500 && q.d < C.BUSCAR_PX).sort((a, b) => a.d - b.d).slice(0, 5);
  let c = null;
  for (let i = 0; i < cerca.length && !c; i++) c = fvCarril(escena, v, C, cerca[i]);
  if (!c) return false;
  const p = c.p, dir = c.dir;
  v.carreton = {
    id: ++v.numero, p, dir, lat: c.lat, ini: c.s - dir * c.atras, fin: c.s + dir * c.adelante, d: c.s - dir * c.atras, estado: 'aviso',
    hasta: escena.tiempoSobrevivido + C.AVISO_MS, t0: 0, ruido: 0, atropellados: 0, golpeo: false, golpeo2: false, choca: c.adelante < C.SIGUE - 20, dx: p.ux * dir, dy: p.uy * dir
  };
  mostrarTextoEvento(escena, 'textoCarreton', '¡Se arrancó un carretón!', C.TEXTO_Y, '#ffca28');
  sonido(escena, 'feriaCampana');
  if (escena.poder === 'sprint') escena.poderCarga = escena.poderEsperaTotal; // como con el curao: el Galgo alcanza a esquivar
  return true;
}

// Un carril derecho y despejado cerca del perro, con lugar para hacerse a un lado. null si no hay.
function fvCarril(escena, v, C, q) {
  const p = q.p, radio = C.ANCHO / 2 - 2;
  const libre = (s, lat, r) => { fvPuntoPasillo(p, s, lat, v.p); return escena.plaza.libre(v.p.x, v.p.y, r); };
  const recorre = (s, lat, dir, max) => {
    let d = 0;
    while (d < max) { const k = s + dir * (d + 20); if (k < 0 || k > p.len || !libre(k, lat, radio)) break; d += 20; }
    return Math.min(d, max);
  };
  const azar = Phaser.Math.Between(-24, 24);
  const primero = Math.random() < 0.5 ? 1 : -1;
  let mejor = null;
  [azar, 0, 30, -30, 60, -60, 100, -100, -q.lat].forEach((corre, i) => {
    const lat = q.lat + corre;
    if (!libre(q.s, lat, radio)) return;
    if (!libre(q.s, lat - C.ANCHO, 18) && !libre(q.s, lat + C.ANCHO, 18)) return; // sin escape no se vale
    [primero, -primero].forEach((dir) => {
      const atras = recorre(q.s, lat, -dir, C.SALE_A), adelante = recorre(q.s, lat, dir, C.SIGUE);
      if (atras < C.SALE_MIN || adelante < 200) return;
      const nota = Math.min(atras, 560) + adelante * 0.5 - i * 25;
      if (!mejor || nota > mejor.nota) mejor = { p, dir, lat, s: q.s, atras, adelante, nota };
    });
  });
  return mejor;
}

function fvRodar(escena, v, F, C, ms) {
  const c = v.carreton;
  const ahora = escena.tiempoSobrevivido;
  const vista = escena.cameras.main.worldView;
  if (c.estado === 'aviso') {
    fvFranja(v, c, C, vista, ahora);
    fvPuntoPasillo(c.p, c.ini, c.lat, v.p);
    if (!vista.contains(v.p.x, v.p.y)) flechaEvento(v.pantalla, escena, v.p, { x: c.dx, y: c.dy }, Math.floor(ahora / 170) % 2 ? 0xffe082 : C.COLOR);
    if (ahora < c.hasta) return;
    c.estado = 'rodar';
    quitarTextoEvento(escena, 'textoCarreton');
    if (!v.farol) { v.farol = { x: 0, y: 0, bajo: true }; escena.plaza.faroles.push(v.farol); } // lleva un farol: su luz abre la oscuridad (src/mapa.js y luces.js)
    v.carro.setAlpha(1);
    v.corredor.setAlpha(1);
  }
  fvFranja(v, c, C, vista, ahora, true);
  c.t0 += ms;
  const vel = C.VELOCIDAD * Math.min(1, 0.35 + 0.65 * c.t0 / C.ARRANQUE_MS);
  const total = vel * ms / 1000;
  const pasos = Math.max(1, Math.ceil(total / 18));       // en pasos cortos, para no saltarse a nadie
  let listo = false;
  for (let i = 0; i < pasos && !listo; i++) {
    c.d += c.dir * total / pasos;
    fvPuntoPasillo(c.p, c.d, c.lat, v.p);
    c.x = v.p.x; c.y = v.p.y;
    fvAtropellar(escena, v, c, C);
    if (escena.gameOver) return;
    listo = (c.fin - c.d) * c.dir <= 0;
  }
  const lado = Math.abs(c.dx) > 0.5;
  const vista3 = lado ? 'lado' : c.dy > 0 ? 'frente' : 'espalda';
  const salto = Math.abs(Math.sin(c.t0 / 70)) * 3;
  v.carro.setPosition(c.x, c.y + (lado ? 26 : 34) - salto).setFlipX(lado && c.dx < 0);
  v.carro.setAngle(lado ? Math.sin(c.t0 / 90) * 1.6 : Math.sin(c.t0 / 80) * 2.4);
  fvAnimar(v.carro, 'fer_carreton_' + vista3, true);
  // El dueño, detrás
  const atras = C.CORREDOR_ATRAS + Math.sin(c.t0 / 300) * 10;
  v.corredor.setPosition(c.x - c.dx * atras, c.y - c.dy * atras + 24).setFlipX(lado && c.dx < 0);
  v.corredor.setDepth(lado || c.dy > 0 ? 10.9 : 11.1);
  fvAnimar(v.corredor, 'fer_corredor_' + (lado ? 'perfil' : vista3), (c.d - c.ini) * c.dir > atras * 0.6);
  if (!c.grito && !v.corredor.fuera && seVeEnPantalla(escena, v.corredor.x, v.corredor.y)) c.grito = fvGlobo(escena, v, v.corredor, fvAzar(F.FRASES.corredor), true);
  v.farol.bajo = false;
  v.farol.x = c.x + c.dx * 30; v.farol.y = c.y;
  if (c.t0 >= c.ruido) {
    c.ruido = c.t0 + 130;
    if (vista.contains(c.x, c.y)) { sonido(escena, 'feriaRuedas'); soltarPedazos(escena, c.x - c.dx * 40, c.y + 22, 2, 0x8d8a92, 60); }
  }
  // Las torres que pasa a llevar también caen
  for (let i = 0; i < v.torres.length; i++) {
    const o = v.torres[i];
    if (o.estado === 'parada' && Math.abs(o.x - c.x) < 76 && Math.abs(o.y - c.y) < 76) fvTambalear(escena, v, o);
  }
  if (!listo) return;
  if (c.atropellados >= C.AVISO_ATROPELLADOS) escena.mostrarAviso('¡El carretón se llevó a ' + c.atropellados + ' enemigos!', '#ffab40');
  if (c.choca) {                                // se acabó el pasillo: se desarma
    if (F.TORRES.ACTIVO) fvReventar(escena, v, c.x, c.y);
    fvSaltarFruta(v, c.x, c.y, 8);
    soltarPedazos(escena, c.x, c.y, 12, 0x8f6238, 210);
  }
  fvQuitarCarreton(escena, v);
}

function fvQuitarCarreton(escena, v) {
  fvAnimar(v.carro, '', false);
  fvAnimar(v.corredor, '', false);
  if (v.farol) v.farol.bajo = true;
  v.carreton = null;
  quitarTextoEvento(escena, 'textoCarreton');
}

// Franja del suelo con flechas que corren hacia donde va (solo la parte en pantalla)
function fvFranja(v, c, C, vista, ahora, suave) {
  const g = v.mundo;
  const a = c.p.ux ? vista.x - 40 : vista.y - 40, b = c.p.ux ? vista.right + 40 : vista.bottom + 40; // tramo visible, en mundo
  const signo = c.p.ux ? c.p.ux : c.p.uy, base = c.p.ux ? c.p.x : c.p.y;
  let s0 = (a - base) / signo, s1 = (b - base) / signo;
  if (s0 > s1) { const t = s0; s0 = s1; s1 = t; }
  s0 = Math.max(s0, Math.min(suave ? c.d : c.ini, c.fin)); s1 = Math.min(s1, Math.max(suave ? c.d : c.ini, c.fin));
  if (s1 <= s0) return;
  const prende = Math.floor(ahora / 170) % 2 === 0;
  const m = C.ANCHO / 2 + 4;
  const p = v.p;
  const esquina = (s, l) => { fvPuntoPasillo(c.p, s, c.lat + l, p); return { x: p.x, y: p.y }; };
  const franja = (l0, l1, alfa) => {
    const q = esquina(s0, l0), r = esquina(s1, l1);
    g.fillStyle(C.COLOR, alfa).fillRect(Math.min(q.x, r.x), Math.min(q.y, r.y), Math.abs(r.x - q.x), Math.abs(r.y - q.y));
  };
  franja(-m, m, suave ? 0.1 : prende ? 0.26 : 0.16);
  if (suave) return;
  franja(-m, -m + 3, 0.75); franja(m - 3, m, 0.75);
  g.fillStyle(0xffe082, prende ? 0.85 : 0.55);
  const PASO = 92;
  const corre = (ahora / 3.2) % PASO * c.dir;
  for (let s = Math.floor(s0 / PASO) * PASO + corre; s < s1; s += PASO) {
    if (s < s0 + 20 || s > s1 - 20) continue;
    const punta = esquina(s + 12 * c.dir, 0), u = esquina(s - 8 * c.dir, -14), w = esquina(s - 8 * c.dir, 14), n = esquina(s - 1 * c.dir, 0);
    g.fillTriangle(punta.x, punta.y, u.x, u.y, n.x, n.y);
    g.fillTriangle(punta.x, punta.y, w.x, w.y, n.x, n.y);
  }
}

// Choque con los perros (cada uno una vez) y con los enemigos
function fvAtropellar(escena, v, c, C) {
  const toca = (x, y, r) => {
    const dx = x - c.x, dy = y - c.y;
    return Math.abs(dx * c.dx + dy * c.dy) <= C.LARGO / 2 + r && Math.abs(-dx * c.dy + dy * c.dx) <= C.ANCHO / 2 + r;
  };
  const revisarPerro = () => {
    const p = escena.perro;
    const clave = claveGolpeCoop(escena, 'golpeo');
    if (c[clave] || p.caido || !toca(p.x, p.y, Math.max(4, escena.base.RADIO - 4))) return;
    if (!escapando(escena) && escena.tiempoSobrevivido < escena.invulnerableHasta) return; // sigue pudiendo pegarle después
    c[clave] = true;
    const lado = -(p.x - c.x) * c.dy + (p.y - c.y) * c.dx >= 0 ? 1 : -1;
    const ex = c.dx * 0.6 - c.dy * lado, ey = c.dy * 0.6 + c.dx * lado, l = Math.hypot(ex, ey) || 1;
    golpearPerroEvento(escena, {
      dano: C.DANO * factorDificultad(escena.mapaId, 'DANO') * reglaDiario(escena, 'DANO'),
      invulnerableMs: C.INVULNERABLE_MS,
      empuje: { x: ex / l * C.EMPUJE, y: ey / l * C.EMPUJE, ms: C.EMPUJE_MS },
      texto: '¡Te atropelló el carretón!'
    });
  };
  revisarPerro();
  if (escena.gameOver) return;
  if (escena.coop) {
    conJugador2(escena, revisarPerro);
    if (escena.gameOver) return;
  }
  const lista = escena.enemigos.getChildren();
  for (let i = lista.length - 1; i >= 0; i--) {
    const en = lista[i];
    if (!en || !en.active || en.feriaCarreton === c.id || !toca(en.x, en.y, en.radio || 16)) continue;
    en.feriaCarreton = c.id;
    if (en.esJefe || (en.cfg && en.cfg.MINIJEFE) || en.tipo === 'tripaseca') {
      escena.danarEnemigo(en, C.DANO_GRANDES, true);
      escena.cameras.main.shake(150, 0.006);
      continue;
    }
    if (!efectosLimitados(escena)) fvVolar(v, en, c);
    if (!en.dePrueba) c.atropellados++;
    escena.danarEnemigo(en, Math.min(C.DANO_ENEMIGOS, Math.ceil(en.vida)), true); // justo lo que le queda: el número se lee
  }
}

// El enemigo sale volando (como con los buses)
function fvVolar(v, en, c) {
  const q = v.vuelan.find((k) => !k.activo);
  if (!q || !en.texture) return;
  const lado = -(en.x - c.x) * c.dy + (en.y - c.y) * c.dx >= 0 ? 1 : -1;
  Object.assign(q, { activo: true, t0: v.t, x0: en.x, y0: en.y, x1: en.x + c.dx * 150 - c.dy * lado * 90, y1: en.y + c.dy * 150 + c.dx * lado * 90, giro: 640 * lado });
  q.img.setTexture(en.texture.key, en.frame.name).setScale(en.scaleX).setFlipX(en.flipX).setVisible(true);
}
function fvVuelan(v) {
  for (let i = 0; i < v.vuelan.length; i++) {
    const q = v.vuelan[i];
    if (!q.activo) continue;
    const f = (v.t - q.t0) / 550;
    if (f >= 1) { q.activo = false; q.img.setVisible(false); continue; }
    const e = 1 - (1 - f) * (1 - f);
    q.img.setPosition(q.x0 + (q.x1 - q.x0) * e, q.y0 + (q.y1 - q.y0) * e - Math.sin(f * Math.PI) * 40).setAngle(q.giro * f).setAlpha(1 - f);
  }
}

// ---------------- ¡La yapa! ----------------

function fvYapa(escena, v, F, ms) {
  const Y = F.YAPA;
  const ahora = escena.tiempoSobrevivido;
  let y = v.yapa;
  if (!y) {
    if (!Y.ACTIVO || escena.amaneciendo) return;
    if (v.proxYapa === null) v.proxYapa = Math.max(Y.DESDE_SEGUNDOS * 1000, ahora + fvEntre(Y.ESPERA_MS));
    if (ahora < v.proxYapa) return;
    v.proxYapa = fvLanzarYapa(escena, v, F) ? null : ahora + 2500;
    return;
  }
  y.ms += ms;
  const g = v.mundo;
  const verde = 0x9be564;
  if (y.estado === 'grito' || y.estado === 'vuela') {        // la marca se cierra hasta que cae
    const f = y.estado === 'grito' ? y.ms / Y.GRITO_MS * 0.55 : 0.55 + y.ms / Y.VUELO_MS * 0.45;
    const r = Y.RADIO + (1 - f) * 34;
    g.fillStyle(verde, 0.16).fillEllipse(y.x, y.y, Y.RADIO * 2, Y.RADIO * 1.3);
    g.lineStyle(3, verde, 0.9).strokeEllipse(y.x, y.y, r * 2, r * 1.3);
    if (y.estado === 'grito') {
      if (y.ms >= Y.GRITO_MS) { y.estado = 'vuela'; y.ms = 0; v.yapaImg.setFrame(y.cuadro).setVisible(true).setScale(2).setAlpha(1); }
      return;
    }
    const k = Math.min(1, y.ms / Y.VUELO_MS);
    v.yapaImg.setPosition(y.x0 + (y.x - y.x0) * k, y.y0 + (y.y - y.y0) * k - Math.sin(k * Math.PI) * 120).setAngle(k * 540);
    v.yapaSombra.setPosition(y.x0 + (y.x - y.x0) * k, y.y0 + (y.y - y.y0) * k + 8).setVisible(true);
    if (k >= 1) {
      y.estado = 'suelo'; y.ms = 0; y.limite = Y.TIEMPO_MS;
      v.yapaImg.setAngle(0);
      soltarPedazos(escena, y.x, y.y, 6, 0xd8c7a0, 90);
      if (typeof destelloDeLuz === 'function') destelloDeLuz(escena, y.x, y.y, 0.8, 0xffd98a);
    }
    return;
  }
  if (y.estado === 'suelo') {
    const queda = Math.max(0, 1 - y.ms / y.limite);
    const apuro = queda < 0.35 && Math.floor(y.ms / 130) % 2;
    v.yapaImg.setPosition(y.x, y.y - 8 - Math.abs(Math.sin(y.ms / 260)) * 7);
    g.fillStyle(verde, 0.12).fillEllipse(y.x, y.y, Y.RADIO * 2, Y.RADIO * 1.3);
    g.fillStyle(NOCHE_UI.tinta, 0.8).fillRect(y.x - 26, y.y + 27, 52, 8);          // cuánto queda
    g.fillStyle(apuro ? 0xffffff : queda < 0.35 ? 0xff8a65 : verde, 1).fillRect(y.x - 24, y.y + 29, Math.round(48 * queda), 4);
    fvGatoLadron(escena, v, y, Y, ms, queda);
    // ¿Quién la agarra?
    const agarrar = () => {
      const p = escena.perro;
      if (y.estado !== 'suelo' || p.caido || Math.hypot(p.x - y.x, p.y - y.y) > Y.RADIO + 8) return;
      fvPremioYapa(escena, v, F, y);
    };
    agarrar();
    if (escena.jugador2 && y.estado === 'suelo') { const j = escena.jugador2.perro; if (j && Math.hypot(j.x - y.x, j.y - y.y) <= Y.RADIO + 8) conJugador2(escena, agarrar); }
    if (y.estado === 'suelo' && y.ms >= y.limite) {
      y.estado = 'robada'; y.ms = 0;
      const conGato = !y.gatoHuye;
      sonido(escena, conGato ? 'feriaMiau' : 'golpe');
      if (conGato) escena.textoFlotante(F.FRASES.gatoGana[0], '#ffab91');
      else v.yapaImg.setVisible(false);
      v.yapaSombra.setVisible(false);
    }
    return;
  }
  // El gato se va: con la yapa en el hocico si ganó, o con las patas si lo asustaste
  const f = y.ms / 1500;
  if (!v.ladron.fuera) {
    v.ladron.x -= y.gx * 260 * ms / 1000;
    v.ladron.y -= y.gy * 260 * ms / 1000;
    v.ladron.setFlipX(y.gx > 0).setAlpha(Math.min(1, (1 - f) * 3));
    if (y.estado === 'robada' && !y.gatoHuye) v.yapaImg.setPosition(v.ladron.x + (y.gx > 0 ? -26 : 26), v.ladron.y - 20).setScale(1.5).setAlpha(v.ladron.alpha);
  }
  if (f >= 1) fvQuitarYapa(v);
}

function fvQuitarYapa(v) {
  v.yapa = null;
  v.yapaImg.setVisible(false);
  v.yapaSombra.setVisible(false);
  fvAnimar(v.ladron, '', false);
}

// Un feriante en pantalla la tira a un punto libre, no tan cerca del perro
function fvLanzarYapa(escena, v, F) {
  const Y = F.YAPA;
  const vista = escena.cameras.main.worldView;
  const perro = escena.perrosEnJuego().find((p) => !p.caido);
  if (!perro) return false;
  const c = v.puestos.filter((p) => p.s && p.s.x > vista.x + 20 && p.s.x < vista.right - 20 && p.s.y > vista.y + 45 && p.s.y < vista.bottom + 20);
  if (!c.length) return false;
  let lugar = null;
  for (let i = 0; i < 40 && !lugar; i++) {
    const a = Math.random() * Math.PI * 2, d = fvEntre(Y.DISTANCIA);
    const x = perro.x + Math.cos(a) * d, y = perro.y + Math.sin(a) * d;
    if (x < vista.x + 90 || x > vista.right - 90 || y < vista.y + 130 || y > vista.bottom - (Math.abs(x - vista.centerX) < 190 ? 125 : 70)) continue; // ni bajo el marcador ni detrás de los objetos
    if (!escena.plaza.libre(x, y, 26)) continue;
    if (i < 28 && !v.pasillos.some((p) => { const q = fvEnPasillo(p, x, y, v.q); return Math.abs(q.lat) < p.ancho / 2 && q.s > 0 && q.s < p.len; })) continue;
    lugar = { x, y };
  }
  if (!lugar) return false;
  c.sort((a, b) => Math.hypot(a.x - lugar.x, a.y - lugar.y) - Math.hypot(b.x - lugar.x, b.y - lugar.y));
  const p = c[0];
  fvGlobo(escena, v, p.s, fvAzar(F.FRASES.yapa), true);
  p.grita = v.t + Y.GRITO_MS + 500;
  // El gato viene por el lado con más camino libre (no por encima de los puestos)
  let a = 0, mejor = -1;
  const giro = Math.random() * Math.PI * 2;
  for (let i = 0; i < 12; i++) {
    const b = giro + i * Math.PI / 6;
    let d = 30;
    while (d < 520 && escena.plaza.libre(lugar.x + Math.cos(b) * d, lugar.y + Math.sin(b) * d * 0.7, 8)) d += 30;
    if (d > mejor + 60) { mejor = d; a = b; }
  }
  v.yapa = { estado: 'grito', ms: 0, x: lugar.x, y: lugar.y, x0: p.s.x, y0: p.s.y - 50, cuadro: FERIA_YAPAS[p.rubro] || 0, limite: Y.TIEMPO_MS, gx: -Math.cos(a), gy: -Math.sin(a) * 0.7, gatoHuye: false };
  sonido(escena, 'feriaYapa');
  if (!v.dichoYapa) { v.dichoYapa = true; escena.mostrarAviso('¡La yapa! Llega antes que el gato', '#c5e1a5'); }
  return true;
}

// Corre derecho a la yapa y llega justo cuando se acaba el tiempo. Si un perro se le cruza, arranca
function fvGatoLadron(escena, v, y, Y, ms, queda) {
  const s = v.ladron;
  if (y.gatoHuye) {
    if (s.fuera) return;
    y.huye += ms;
    s.x -= y.gx * 300 * ms / 1000; s.y -= y.gy * 300 * ms / 1000;
    s.setFlipX(y.gx > 0).setAlpha(Math.min(1, (900 - y.huye) / 300));
    if (y.huye >= 900) fvAnimar(s, '', false);
    return;
  }
  const falta = (y.limite - y.ms) / 1000 * Y.GATO_VELOCIDAD;
  if (falta > 560) return;
  s.setPosition(y.x - y.gx * (falta + 16), y.y - y.gy * (falta + 16) + 14).setFlipX(y.gx < 0).setAlpha(1);
  fvAnimar(s, 'fer_gatoGris_correr', true);
  const p = perroMasCercano(escena, s.x, s.y);
  if (p.caido || Math.hypot(p.x - s.x, p.y - s.y + 14) > Y.GATO_ASUSTA) return;
  y.gatoHuye = true;
  y.huye = 0;
  y.limite += Y.EXTRA_MS;
  sonido(escena, 'feriaMiau');
  escena.textoFlotante('¡Espantaste al gato!', '#c5e1a5');
}

// Para el perro del turno: vida, huesos y, a veces, un objeto
function fvPremioYapa(escena, v, F, y) {
  const Y = F.YAPA;
  const come = reglaDiario(escena, 'COMIDA');
  sonido(escena, 'comer');
  sonido(escena, 'feriaYapa', { tono: 1.25 });
  if (come > 0) escena.curar(Math.round(Y.CURA * come), '#9ccc65');
  for (let i = 0; i < Y.HUESOS; i++) {
    const a = i / Y.HUESOS * Math.PI * 2;
    const x = y.x + Math.cos(a) * 30, z = y.y + Math.sin(a) * 22;
    const ok = escena.plaza.libre(x, z, 4);
    escena.soltarHueso(ok ? x : y.x, ok ? z : y.y);
  }
  const grande = Math.random() < Y.PROB_GRANDE;
  if (grande) escena.soltarObjeto(y.x, y.y - 40, null, escena.sortearRareza());
  escena.textoFlotante(grande ? '¡La yapa grande!' : '¡La yapa!', '#c5e1a5');
  soltarPedazos(escena, y.x, y.y, 9, 0x9be564, 130);
  v.yapaImg.setVisible(false);
  v.yapaSombra.setVisible(false);
  y.estado = 'comida';
  y.ms = 0;
}

// ---------------- Prueba y final ----------------

// Tecla F: por turnos, un carretón, una yapa y la torre más cercana
function pruebaFeria(escena) {
  const v = escena.vidaFeria;
  const F = CONFIG.FERIA_VIDA;
  if (!v) return;
  const turno = v.prueba++ % 3;
  if (turno === 0) { if (v.carreton || !fvLanzarCarreton(escena, v, F.CARRETON)) escena.textoFlotante('Aquí no cabe un carretón', '#b3e5fc'); }
  else if (turno === 1) { if (v.yapa || !fvLanzarYapa(escena, v, F)) escena.textoFlotante('No hay quien tire la yapa', '#b3e5fc'); }
  else {
    const p = escena.perro;
    const o = v.torres.filter((q) => q.estado === 'parada').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    if (o) fvTambalear(escena, v, o);
  }
}

// Fin de la partida: avisos, globos y lo que esté a medias
function terminarVidaFeria(escena) {
  const v = escena.vidaFeria;
  if (!v) return;
  v.mundo.clear();
  v.pantalla.clear();
  fvQuitarCarreton(escena, v);
  fvQuitarYapa(v);
  v.globos.forEach((g) => { g.quien = null; g.g.setVisible(false); g.t.setVisible(false); });
}

// Al salir de la escena (Phaser destruye los dibujos solo)
function limpiarVidaFeria(escena) {
  if (escena.vidaFeria) quitarTextoEvento(escena, 'textoCarreton');
  escena.vidaFeria = null;
}
