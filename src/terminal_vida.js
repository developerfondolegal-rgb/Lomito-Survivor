// ===============================================================
//  LA TERMINAL RENOVADA - FASE 2: VIDA (v0.63)
//  (archivo nuevo, script clásico; el modelo es src/plaza_vida.js)
//
//  Qué trae (todo es DECORADO: no choca, no hace daño y los enemigos no lo ven):
//   a) Gente (src/sprites_pasajeros.js): sentados en las filas de asientos, las
//      mesas del comedor y las bancas; esperando en el andén frente a los buses;
//      caminando por los pasillos (CORREDORES del plano) y algunos corriendo a
//      alcanzar su bus; vendedores pregonando frente a los negocios; y 2 durmiendo
//      en las bancas de la sombra.
//      Los caminantes solo andan por un "grafo" de puntos de los pasillos: van en
//      línea recta de punto a punto, y solo entre puntos con el tramo libre de
//      sólidos (revisado al empezar, con su desvío y su esquive incluidos).
//      Si el perro pasa muy cerca, se corren un poco a un lado (esquivar).
//   b) Partículas (TM_VIDA_SPRITES de src/terminal_arte.js), en pool fijo: moscas
//      en la basura, papeles volando en el andén, humo de escape de algunos buses,
//      goteras y vapor del comedor.
//   c) Ambiente: fluorescentes que parpadean (bajan su luz con f.bajo, como los
//      faroles de la plaza en actualizarOscuridad), escaleras mecánicas que se
//      mueven, pantallas de horarios y la luz de las garitas.
//   d) Altavoz: un texto chico abajo al centro de la pantalla, cada tanto.
//   e) Fumones: el Drogadicto entra por las entradas del plano (escaleras, acceso
//      poniente y oriente) echando humo. GameScene.aparecerEnemigos pregunta a
//      posicionEntradaFumon y marca a los que entraron con marcarFumones.
//
//  Rendimiento: todo se crea una vez en iniciarVidaTerminal (pool fijo; nada
//  nuevo por cuadro). Solo se anima y se mueve lo que está en pantalla + MARGEN.
//  Con efectosLimitados(escena) (src/tactil.js) se usa la mitad de las partículas.
//  Los números están en src/config.js, MAPAS.terminal.VIDA y MAPAS.terminal.FUMONES.
//  Solo hace algo en la Terminal (plaza.id === 'terminal').
// ===============================================================

// Quién puede salir (el vendedor va aparte: solo pregona frente a los negocios)
const TM_VIDA_GENTE = ['nuevo_pasajeroMaleta', 'nuevo_pasajeraBolsas', 'nuevo_estudiante', 'nuevo_abuelo'];

// Número entre 0 y 1 que siempre sale igual para los mismos a, b, c (como pzHash de la plaza)
function tmVidaHash(a, b, c) {
  let h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// Se llama una vez después de crearPlaza (necesita a.imagen de cada adorno)
function iniciarVidaTerminal(escena, plaza) {
  escena.vidaTerminal = null;
  if (!plaza || plaza.id !== 'terminal' || typeof TM_PLANO === 'undefined') return;
  const V = CONFIG.MAPAS.terminal.VIDA;
  const F = CONFIG.MAPAS.terminal.FUMONES;
  if (!V) return;
  const P = TM_PLANO;
  const rnd = new Phaser.Math.RandomDataGenerator([String(CONFIG.MAPA_SEMILLA) + V.SEMILLA]);
  const solidos = plaza.solidos;
  const sol = (tipo) => solidos.filter((s) => s.tipo === tipo);
  const v = {
    t: 0, quietos: [], poses: [], caminantes: [], nodos: [], vecinos: [], siguiente: null, destinos: [], tramos: [],
    moscas: [], anclas: [], papeles: [], humos: [], buses: [], gotas: [], vapores: [],
    fluor: [], escaleras: [], pantallas: [], garitas: [], cigarros: [],
    altavoz: null, altavozDesde: -1, proxAltavoz: 0
  };

  // ---------- a) Gente ----------
  const tipos = TM_VIDA_GENTE.filter((k) => escena.textures.exists(k));
  const hayVendedor = escena.textures.exists('nuevo_vendedor');
  const persona = (clave, x, y, anim, flip) => {
    const s = escena.add.sprite(x, y, clave, 0).setScale(escalaSpriteNuevo(escena, clave)).setDepth(V.PROFUNDIDAD).setFlipX(!!flip);
    const k = clave + '_' + anim;
    if (escena.anims.exists(k)) s.anims.play({ key: k, startFrame: rnd.between(0, 1) }, true);
    s.clave = clave;
    s.fuera = false;
    return s;
  };
  const ponerQuieto = (clave, x, y, anim, flip) => {
    const s = persona(clave, x, y, anim, flip);
    v.quietos.push(s);
    return s;
  };

  if (tipos.length) {
    // Sentados: asientos (mirando al pasillo vertical más cercano), mesas (mirando la mesa) y bancas del andén
    const C = P.CORREDORES;
    const pasillosX = [C.v1, C.v2, C.v3];
    const lugares = [];
    sol('asientos').forEach((r) => {
      for (let x = r.x - r.w / 2 + V.ASIENTO_CADA / 2; x < r.x + r.w / 2; x += V.ASIENTO_CADA) {
        let cerca = pasillosX[0];
        pasillosX.forEach((px) => { if (Math.abs(px - x) < Math.abs(cerca - x)) cerca = px; });
        [-r.h / 4, r.h / 4].forEach((dy) => lugares.push({ x, y: r.y + dy + V.CADERA_DY, flip: cerca < x }));
      }
    });
    sol('mesa').forEach((r) => [-1, 1].forEach((l) => V.MESA_SILLA_DY.forEach((dy) =>
      lugares.push({ x: r.x + l * V.MESA_SILLA_DX, y: r.y + dy + V.CADERA_DY, flip: l > 0 }))));   // en las 4 sillas, mirando la mesa
    const bancasSombra = [];
    sol('banca').forEach((r) => {
      if (tmDentro(P.ZONAS.sombra, r.x, r.y)) { bancasSombra.push(r); return; }
      for (let x = r.x - r.w / 2 + V.BANCA_CADA / 2; x < r.x + r.w / 2; x += V.BANCA_CADA) lugares.push({ x, y: r.y + V.CADERA_DY, flip: rnd.frac() < 0.5 });
    });
    rnd.shuffle(lugares).slice(0, V.SENTADOS).forEach((l) => {
      const s = ponerQuieto(rnd.pick(tipos), l.x, l.y, 'sentado', l.flip);
      if (rnd.frac() < V.PROB_CAMBIA_POSE) v.poses.push({ s, anim: 'sentado', prox: rnd.between(V.POSE_CADA_MS[0], V.POSE_CADA_MS[1]) });
    });
    // Durmiendo: en las bancas de la sombra
    rnd.shuffle(bancasSombra).slice(0, V.DURMIENDO).forEach((r) => {
      ponerQuieto(rnd.pick(tipos), r.x + rnd.between(-r.w / 4, r.w / 4), r.y + V.CADERA_DY, 'dormir', rnd.frac() < 0.5);
    });
    // Esperando: de pie en el andén, frente a los andenes con bus
    const conBus = (plaza.andenesBus || []).filter((a) => a.ocupado);
    for (let i = 0; i < V.ESPERANDO && conBus.length; i++) {
      const a = conBus[i % conBus.length];
      for (let k = 0; k < 12; k++) {
        const x = a.x + rnd.between(-V.ESPERA_DX, V.ESPERA_DX), y = rnd.between(V.ESPERA_Y[0], V.ESPERA_Y[1]);
        if (!puntoLibre(solidos, x, y, V.HOLGURA, true)) continue;
        ponerQuieto(rnd.pick(tipos), x, y, 'idle', rnd.frac() < 0.5);
        break;
      }
    }
  }
  // Vendedores: en el pasillo, frente a las fachadas de los negocios
  if (hayVendedor) {
    const frentes = [];
    sol('negocio').forEach((r) => {
      for (let t = 0.15; t < 0.9; t += 0.14) {
        frentes.push({ x: r.x - r.w / 2 + r.w * t, y: r.y + r.h / 2 + V.VENDEDOR_DY, flip: rnd.frac() < 0.5 });
        frentes.push({ x: r.x - r.w / 2 + r.w * t, y: r.y - r.h / 2 - V.VENDEDOR_DY, flip: rnd.frac() < 0.5 });
        frentes.push({ x: r.x - r.w / 2 - V.VENDEDOR_DY, y: r.y - r.h / 2 + r.h * t, flip: true });
        frentes.push({ x: r.x + r.w / 2 + V.VENDEDOR_DY, y: r.y - r.h / 2 + r.h * t, flip: false });
      }
    });
    const puestos = [];
    rnd.shuffle(frentes).forEach((f) => {
      if (puestos.length >= V.VENDEDORES) return;
      if (!tmDentro(P.ZONAS.hall, f.x, f.y, 30) || !puntoLibre(solidos, f.x, f.y, V.HOLGURA)) return;
      if (puestos.some((q) => Math.hypot(q.x - f.x, q.y - f.y) < 300)) return;
      puestos.push(f);
    });
    puestos.forEach((f) => ponerQuieto('nuevo_vendedor', f.x, f.y, 'pregonar', f.flip));
  }

  // Caminantes: grafo de puntos de los pasillos
  if (tipos.length) tmVidaArmarCaminos(v, plaza, V);
  if (tipos.length && v.tramos.length) {
    for (let i = 0; i < V.CAMINANTES; i++) {
      const s = persona(rnd.pick(tipos), 0, 0, 'caminar', false);
      const L = V.DESVIO * 0.7;
      const c = { s, a: 0, b: 0, d: 0, len: 1, ux: 1, uy: 0, ox: rnd.between(-L, L), oy: rnd.between(-L, L),
        vel: rnd.between(V.VELOCIDAD_CAMINAR[0], V.VELOCIDAD_CAMINAR[1]), corre: false, destino: -1,
        pausaHasta: 0, esq: 0, esqHasta: 0, esqLado: 1, fuera: 0, anim: '' };
      tmVidaPonerEnTramo(v, c, rnd.pick(v.tramos), rnd.frac());
      if (Math.random() < V.PROB_APURADO) tmVidaApurar(v, c);
      v.caminantes.push(c);
    }
  }

  // ---------- b) Partículas (pool fijo) ----------
  const pool = (n, clave) => {
    const lista = [];
    if (!escena.textures.exists(clave)) return lista;
    const def = TM_VIDA_SPRITES[clave];
    for (let i = 0; i < n; i++) lista.push(escena.add.image(0, 0, clave, 0).setScale(ESCALA_PIXEL).setDepth(def && def.profundidad !== undefined ? def.profundidad : 12).setVisible(false));
    return lista;
  };
  // moscas: contenedores, bolsas y basureros
  sol('contenedor').forEach((s) => v.anclas.push({ x: s.x, y: s.y }));
  plaza.adornos.forEach((a) => { if (a.tipo === 'bolsa' && rnd.frac() < 0.5) v.anclas.push({ x: a.x, y: a.y }); });
  plaza.basureros.forEach((b) => { if (!b.rapido) v.anclas.push({ x: b.x, y: b.y }); });
  v.moscas = pool(V.MOSCAS, 'tm_mosca').map((img, i) => ({ img, ancla: -1, fase: i * 1.37, r: rnd.between(V.MOSCA_RADIO[0], V.MOSCA_RADIO[1]), w: 2 + rnd.frac() * 2 }));
  v.papeles = pool(V.PAPELES, 'tm_papel').map((img, i) => ({ img, vivo: false, y0: 0, fase: i * 2.1 }));
  v.humos = pool(V.HUMO_POOL, 'tm_humo').map((img) => ({ img, t0: 0, activo: false, x: 0, y: 0 }));
  (plaza.andenesBus || []).forEach((a) => {
    if (a.ocupado && tmVidaHash(a.n, 31, 7) < V.HUMO_BUSES) v.buses.push({ n: a.n, x: a.x + V.HUMO_DX, y: a.y + V.HUMO_DY, prox: rnd.between(0, V.HUMO_CADA_MS[1]) }); // v0.64: n = andén (src/terminal_buses.js)
  });
  if (!v.buses.length) {
    const a = (plaza.andenesBus || []).find((q) => q.ocupado);
    if (a) v.buses.push({ n: a.n, x: a.x + V.HUMO_DX, y: a.y + V.HUMO_DY, prox: 0 });
  }
  const anden = P.ZONAS.anden;
  v.gotas = pool(V.GOTERAS, 'tm_gota').map((img) => {
    let x = anden.x + anden.w / 2, y = anden.y + anden.h / 2;
    for (let k = 0; k < 30; k++) {
      x = rnd.between(anden.x + 80, anden.x + anden.w - 80); y = rnd.between(anden.y + 60, anden.y + anden.h - 30);
      if (puntoLibre(solidos, x, y, 20, true)) break;
    }
    return { img, x, y, t0: rnd.between(0, 1500) };
  });
  const meson = sol('meson')[0];
  if (meson) v.vapores = pool(V.VAPOR, 'tm_vapor').map((img, i) => ({ img, x: meson.x, y: 0, y0: meson.y - meson.h / 2, y1: meson.y + meson.h / 2, t0: i * V.VAPOR_MS / V.VAPOR, activo: false }));
  v.cigarros = F ? pool(F.HUMO_POOL, 'tm_humo_cigarro').map((img) => ({ img, t0: 0, activo: false, x: 0, y: 0 })) : [];

  // ---------- c) Ambiente ----------
  const cuadros = (clave) => { const t = escena.textures.get(clave); return t ? t.frameTotal - 1 : 1; };
  const luces = [];
  plaza.adornos.forEach((a, i) => {
    if (!a.imagen) return;
    if (a.clave === 'tm_fluorescente') luces.push(a);
    else if (a.clave === 'tm_escalera') v.escaleras.push({ img: a.imagen, n: cuadros(a.clave), actual: 0 });
    else if (a.clave === 'tm_pantalla') v.pantallas.push({ img: a.imagen, n: cuadros(a.clave), actual: 0, fase: i * 700 });
    else if (a.clave === 'tm_garita') v.garitas.push({ img: a.imagen, actual: 0, fase: v.garitas.length * 7 + 3 });
  });
  luces.sort((a, b) => tmVidaHash(a.x, a.y, 9) - tmVidaHash(b.x, b.y, 9));
  luces.slice(0, V.FLUORESCENTES_QUE_PARPADEAN).forEach((a) => {
    let luz = null, d = 12;
    plaza.faroles.forEach((f) => { const q = Math.hypot(f.x - a.x, f.y - a.y); if (q < d) { d = q; luz = f; } });
    v.fluor.push({ img: a.imagen, luz, actual: 0 });
  });

  // ---------- d) Altavoz ----------
  v.altavoz = escena.add.text(0, 0, '', {
    fontFamily: typeof FUENTE !== 'undefined' ? FUENTE : 'Arial, sans-serif', fontSize: '15px', color: '#f3e9c6',
    stroke: '#000000', strokeThickness: 3
  }).setOrigin(0.5).setScrollFactor(0).setDepth(V.ALTAVOZ_PROFUNDIDAD).setVisible(false);
  v.proxAltavoz = (escena.tiempoSobrevivido || 0) + Phaser.Math.Between(V.ALTAVOZ_CADA_MIN_MS, V.ALTAVOZ_CADA_MAX_MS);

  escena.vidaTerminal = v;
}

// Arma los puntos de los pasillos y los tramos libres entre ellos (una vez, al empezar)
function tmVidaArmarCaminos(v, plaza, V) {
  const P = TM_PLANO, C = P.CORREDORES, E = P.ENTRADAS;
  const AY = V.CARRIL_ANDEN_Y;
  const nodos = [];
  const nodo = (x, y) => {
    let i = nodos.findIndex((n) => Math.abs(n.x - x) < 1 && Math.abs(n.y - y) < 1);
    if (i < 0) { i = nodos.length; nodos.push({ x, y }); }
    return i;
  };
  const verticales = [C.v1, C.v2, C.v3];
  // andén: de punta a punta, con un punto frente a cada pasillo y a cada andén con bus
  nodo(V.CARRIL_ANDEN_X[0], AY); nodo(V.CARRIL_ANDEN_X[1], AY);
  verticales.forEach((x) => { nodo(x, AY); nodo(x, C.h2); nodo(x, C.h3); });
  // hall: las 2 calles horizontales, el acceso oriente y las escaleras
  [C.h2, C.h3].forEach((y) => { nodo(E.poniente.x + 40, y); nodo(C.orienteX, y); nodo(E.escaleras.x, y); });
  nodo(E.poniente.x + 40, E.poniente.y);
  nodo(C.orienteX, E.oriente.y); nodo(E.oriente.x - 40, E.oriente.y);
  nodo(E.escaleras.x, E.escaleras.y);
  // los andenes con bus: frente al bus (destino de los apurados) y en el pasillo del andén
  (plaza.andenesBus || []).forEach((a) => { if (a.ocupado) { nodo(a.x, AY); v.destinos.push(nodo(a.x, Math.round((V.ESPERA_Y[0] + V.ESPERA_Y[1]) / 2))); } });

  // Tramos: entre 2 puntos en la misma línea (vertical u horizontal) con el camino libre,
  // contando el desvío de cada caminante y su esquive (3 líneas paralelas)
  const L = V.DESVIO + V.ESQUIVAR_PX;
  const libre = (a, b) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 1) return false;
    const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len;
    for (const lado of [-L, 0, L]) {
      for (let d = -L; d <= len + L; d += V.PASO_REVISION) {
        const x = a.x + ux * d - uy * lado, y = a.y + uy * d + ux * lado;
        if (!puntoLibre(plaza.solidos, x, y, V.HOLGURA, true)) return false;
      }
    }
    return true;
  };
  const vecinos = nodos.map(() => []);
  for (let i = 0; i < nodos.length; i++) {
    for (let j = i + 1; j < nodos.length; j++) {
      const a = nodos[i], b = nodos[j];
      if (Math.abs(a.x - b.x) >= 1 && Math.abs(a.y - b.y) >= 1) continue;
      // solo al vecino más cercano en esa dirección (si hay un punto al medio, se pasa por él)
      const entre = nodos.some((n, k) => k !== i && k !== j &&
        ((Math.abs(a.x - b.x) < 1 && Math.abs(n.x - a.x) < 1 && n.y > Math.min(a.y, b.y) && n.y < Math.max(a.y, b.y)) ||
         (Math.abs(a.y - b.y) < 1 && Math.abs(n.y - a.y) < 1 && n.x > Math.min(a.x, b.x) && n.x < Math.max(a.x, b.x))));
      if (entre || !libre(a, b)) continue;
      vecinos[i].push(j); vecinos[j].push(i);
      v.tramos.push([i, j]);
    }
  }
  v.nodos = nodos;
  v.vecinos = vecinos;
  v.destinos = v.destinos.filter((d) => vecinos[d].length > 0);
  // siguiente[destino * N + desde] = a qué punto ir para llegar al destino (BFS, una vez)
  const N = nodos.length;
  v.siguiente = new Int16Array(N * N).fill(-1);
  for (let t = 0; t < N; t++) {
    const cola = [t];
    v.siguiente[t * N + t] = t;
    for (let q = 0; q < cola.length; q++) {
      const n = cola[q];
      vecinos[n].forEach((m) => {
        if (v.siguiente[t * N + m] >= 0) return;
        v.siguiente[t * N + m] = n;
        cola.push(m);
      });
    }
  }
}

// Pone al caminante en el tramo [a, b] (f = qué parte ya recorrió)
function tmVidaPonerEnTramo(v, c, tramo, f) {
  const ida = Math.random() < 0.5;
  c.a = ida ? tramo[0] : tramo[1];
  c.b = ida ? tramo[1] : tramo[0];
  tmVidaEmpezarTramo(v, c);
  c.d = c.len * (f || 0);
}
function tmVidaEmpezarTramo(v, c) {
  const a = v.nodos[c.a], b = v.nodos[c.b];
  c.len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  c.ux = (b.x - a.x) / c.len; c.uy = (b.y - a.y) / c.len;
  c.d = 0;
}
// El caminante sale corriendo a un andén con bus
function tmVidaApurar(v, c) {
  if (!v.destinos.length) return;
  const N = v.nodos.length;
  const destino = v.destinos[Math.floor(Math.random() * v.destinos.length)];
  if (destino === c.b || v.siguiente[destino * N + c.b] < 0) return;
  c.corre = true;
  c.destino = destino;
}
// Llegó al punto c.b: elige el siguiente
function tmVidaSiguiente(v, c, V) {
  const N = v.nodos.length;
  const aqui = c.b;
  let prox = -1;
  if (c.corre) {
    if (aqui === c.destino) {            // llegó a su andén: respira y vuelve a caminar
      c.corre = false; c.destino = -1;
      c.pausaHasta = v.t + Phaser.Math.Between(V.PAUSA_MS[0], V.PAUSA_MS[1]) * 2;
    } else prox = v.siguiente[c.destino * N + aqui];
  } else if (Math.random() < V.PROB_APURADO) {
    tmVidaApurar(v, c);
    if (c.corre) prox = v.siguiente[c.destino * N + aqui];
  }
  if (prox < 0) {
    const vec = v.vecinos[aqui];
    if (!vec.length) { prox = c.a; } else {
      prox = vec[Math.floor(Math.random() * vec.length)];
      if (prox === c.a && vec.length > 1) prox = vec[(vec.indexOf(prox) + 1) % vec.length];  // no se devuelve si puede
    }
    if (!c.pausaHasta || c.pausaHasta < v.t) {
      if (Math.random() < 0.35 || v.vecinos[aqui].length === 1) c.pausaHasta = v.t + Phaser.Math.Between(V.PAUSA_MS[0], V.PAUSA_MS[1]);
    }
  }
  c.a = aqui; c.b = prox;
  tmVidaEmpezarTramo(v, c);
}

// Bocanada de humo de cigarro (de un pool fijo). Devuelve false si no quedaba ninguna libre.
function tmVidaCigarro(v, x, y, limitado) {
  const n = limitado ? Math.ceil(v.cigarros.length / 2) : v.cigarros.length;
  for (let i = 0; i < n; i++) {
    const h = v.cigarros[i];
    if (h.activo) continue;
    h.activo = true; h.t0 = v.t; h.x = x; h.y = y;
    h.img.setPosition(x, y).setFrame(0).setAlpha(1).setVisible(true);
    return true;
  }
  return false;
}

// Se llama en cada cuadro (update), con delta en ms
function actualizarVidaTerminal(escena, delta) {
  const v = escena.vidaTerminal;
  if (!v) return;
  const V = CONFIG.MAPAS.terminal.VIDA;
  const F = CONFIG.MAPAS.terminal.FUMONES;
  v.t += delta;
  const t = v.t;
  const seg = delta / 1000;
  const vista = escena.cameras.main.worldView;
  const M = V.MARGEN;
  const x0 = vista.x - M, y0 = vista.y - M, x1 = vista.right + M, y1 = vista.bottom + M;
  const enVista = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;
  const limitado = typeof efectosLimitados === 'function' && efectosLimitados(escena);
  const mitad = (n) => (limitado ? Math.ceil(n / 2) : n);
  const mostrar = (s, si) => {         // esconde lo que está lejos y pausa su animación
    if (si === !s.fuera) return;
    s.fuera = !si;
    s.setVisible(si);
    if (si) s.anims.resume(); else s.anims.pause();
  };

  // ---------- a) Gente ----------
  for (let i = 0; i < v.quietos.length; i++) mostrar(v.quietos[i], enVista(v.quietos[i].x, v.quietos[i].y));
  for (let i = 0; i < v.poses.length; i++) {
    const p = v.poses[i];
    if (p.s.fuera || t < p.prox) continue;
    p.anim = p.anim === 'sentado' ? 'dormir' : 'sentado';
    p.s.anims.play(p.s.clave + '_' + p.anim, true);
    p.prox = t + Phaser.Math.Between(V.POSE_CADA_MS[0], V.POSE_CADA_MS[1]);
  }
  for (let i = 0; i < v.caminantes.length; i++) {
    const c = v.caminantes[i];
    const s = c.s;
    const a = v.nodos[c.a];
    let x = a.x + c.ux * c.d + c.ox - c.uy * c.esq, y = a.y + c.uy * c.d + c.oy + c.ux * c.esq;
    if (!enVista(x, y)) {
      mostrar(s, false);
      c.fuera += delta;
      // lleva rato fuera: se salta a otro punto de su camino, justo fuera de la vista (así la terminal no se vacía)
      if (c.fuera > V.REUBICAR_MS && v.tramos.length) {
        const tr = v.tramos[Math.floor(Math.random() * v.tramos.length)];
        const p = v.nodos[tr[0]], q = v.nodos[tr[1]];
        const f = Math.random();
        const nx = p.x + (q.x - p.x) * f, ny = p.y + (q.y - p.y) * f;
        const cerca = nx > x0 - 600 && nx < x1 + 600 && ny > y0 - 600 && ny < y1 + 600;
        if (cerca && !enVista(nx, ny)) {
          tmVidaPonerEnTramo(v, c, tr, f);
          c.esq = 0; c.corre = false; c.destino = -1; c.pausaHasta = 0; c.fuera = 0;
        }
      }
      continue;
    }
    c.fuera = 0;
    mostrar(s, true);
    // esquivar al perro más cercano
    const perro = typeof perroMasCercano === 'function' ? perroMasCercano(escena, x, y) : escena.perro;
    if (perro && !perro.caido) {
      const dx = perro.x - x, dy = perro.y - y;
      if (dx * dx + dy * dy < V.ESQUIVAR_DIST * V.ESQUIVAR_DIST && t >= c.esqHasta) {
        c.esqHasta = t + V.ESQUIVAR_MS;
        c.esqLado = (-c.uy * dx + c.ux * dy) > 0 ? -1 : 1;     // al lado contrario del perro
      }
    }
    const velEsq = V.ESQUIVAR_PX * 1000 / V.ESQUIVAR_MS;
    if (t < c.esqHasta) c.esq = Phaser.Math.Clamp(c.esq + c.esqLado * velEsq * seg, -V.ESQUIVAR_PX, V.ESQUIVAR_PX);
    else if (c.esq !== 0) c.esq = Math.abs(c.esq) < velEsq * seg * 0.5 ? 0 : c.esq - Math.sign(c.esq) * velEsq * seg * 0.5;
    // avanzar
    let anim = 'idle';
    if (t >= c.pausaHasta) {
      c.d += (c.corre ? V.VELOCIDAD_CORRER : c.vel) * seg;
      if (c.d >= c.len) tmVidaSiguiente(v, c, V);
      anim = c.corre ? 'correr' : 'caminar';
      if (c.ux < -0.1) s.setFlipX(true); else if (c.ux > 0.1) s.setFlipX(false);
    }
    const n = v.nodos[c.a];
    x = n.x + c.ux * Math.min(c.d, c.len) + c.ox - c.uy * c.esq;
    y = n.y + c.uy * Math.min(c.d, c.len) + c.oy + c.ux * c.esq;
    s.setPosition(x, y);
    if (anim !== c.anim) { c.anim = anim; s.anims.play(s.clave + '_' + anim, true); }
  }

  // ---------- b) Partículas ----------
  // moscas
  const nm = mitad(v.moscas.length);
  for (let i = 0; i < v.moscas.length; i++) {
    const m = v.moscas[i];
    if (i >= nm) { if (m.img.visible) m.img.setVisible(false); continue; }
    let an = m.ancla >= 0 ? v.anclas[m.ancla] : null;
    if (!an || !enVista(an.x, an.y)) {
      m.ancla = -1;
      const k0 = Math.floor(Math.random() * Math.max(1, v.anclas.length));
      for (let k = 0; k < v.anclas.length; k++) {
        const j = (k0 + k) % v.anclas.length;
        if (enVista(v.anclas[j].x, v.anclas[j].y)) { m.ancla = j; break; }
      }
      an = m.ancla >= 0 ? v.anclas[m.ancla] : null;
      if (!an) { if (m.img.visible) m.img.setVisible(false); continue; }
    }
    const sm = t / 1000 * m.w + m.fase;
    m.img.setPosition(Math.round(an.x + Math.cos(sm) * m.r), Math.round(an.y - 10 + Math.sin(sm * 1.7) * m.r * 0.6))
      .setFrame(Math.floor(t / V.MOSCA_ALAS_MS + i) % 2).setVisible(true);
  }
  // papeles: cruzan el andén con el viento (solo si el andén se ve)
  const andenY0 = Math.max(TM_PLANO.ZONAS.anden.y + 10, vista.y), andenY1 = Math.min(TM_PLANO.ZONAS.anden.y + TM_PLANO.ZONAS.anden.h - 10, vista.bottom);
  const np = mitad(v.papeles.length);
  for (let i = 0; i < v.papeles.length; i++) {
    const h = v.papeles[i];
    if (i >= np || andenY1 <= andenY0) { if (h.img.visible) h.img.setVisible(false); h.vivo = false; continue; }
    if (!h.vivo || h.img.x > vista.right + 20 || h.y0 < andenY0 - 40 || h.y0 > andenY1 + 40) {
      h.img.x = vista.x - 10 - Math.random() * 300;
      h.y0 = andenY0 + Math.random() * (andenY1 - andenY0);
      h.vivo = true;
    }
    const sp = t / 1000 + h.fase;
    h.img.x += V.VIENTO * seg * (0.6 + 0.4 * Math.sin(sp));
    h.img.y = h.y0 + Math.sin(sp * 1.9) * 10;
    h.img.setFrame(Math.floor(t / V.PAPEL_MS + i) % 4).setVisible(true);
  }
  // humo de escape: un golpe cada tanto en los buses con el motor encendido
  const nh = mitad(v.humos.length);
  for (let i = 0; i < v.buses.length; i++) {
    const b = v.buses[i];
    if (b.apagado || t < b.prox) continue; // v0.64: apagado = su bus se fue (src/terminal_buses.js); si se mueve, x, y lo siguen
    b.prox = t + Phaser.Math.Between(V.HUMO_CADA_MS[0], V.HUMO_CADA_MS[1]);
    if (!enVista(b.x, b.y)) continue;
    let puestas = 0;
    for (let k = 0; k < nh && puestas < mitad(V.HUMO_POR_GOLPE); k++) {
      const h = v.humos[k];
      if (h.activo) continue;
      h.activo = true; h.t0 = t + puestas * 140; h.x = b.x + (puestas - 1) * 7; h.y = b.y - puestas * 4;
      puestas++;
    }
  }
  for (let i = 0; i < v.humos.length; i++) {
    const h = v.humos[i];
    if (!h.activo) continue;
    const e = t - h.t0;
    if (e < 0) continue;
    if (e >= V.HUMO_MS) { h.activo = false; h.img.setVisible(false); continue; }
    const f = e / V.HUMO_MS;
    h.img.setPosition(h.x + f * 10, h.y - f * V.HUMO_SUBE).setFrame(Math.min(3, Math.floor(f * 4))).setAlpha(1 - f * 0.7).setVisible(true);
  }
  // goteras
  const ng = mitad(v.gotas.length);
  for (let i = 0; i < v.gotas.length; i++) {
    const g = v.gotas[i];
    if (i >= ng || !enVista(g.x, g.y)) { if (g.img.visible) g.img.setVisible(false); continue; }
    let e = t - g.t0;
    if (e < 0) { if (g.img.visible) g.img.setVisible(false); continue; }
    if (e < V.GOTA_MS[0]) {
      const f = e / V.GOTA_MS[0];
      g.img.setPosition(g.x, g.y - V.GOTA_CAE * (1 - f)).setFrame(f < 0.25 ? 0 : 1).setVisible(true);
    } else if ((e -= V.GOTA_MS[0]) < V.GOTA_MS[1]) {
      g.img.setPosition(g.x, g.y).setFrame(2).setVisible(true);
    } else {
      g.img.setVisible(false);
      g.t0 = t + Phaser.Math.Between(V.GOTA_CADA_MS[0], V.GOTA_CADA_MS[1]);
    }
  }
  // vapor del comedor
  const nv = mitad(v.vapores.length);
  for (let i = 0; i < v.vapores.length; i++) {
    const q = v.vapores[i];
    if (i >= nv) { if (q.img.visible) q.img.setVisible(false); continue; }
    let e = t - q.t0;
    if (e >= V.VAPOR_MS || !q.activo) {
      q.t0 = t; e = 0; q.activo = true;
      q.y = q.y0 + 30 + Math.random() * (q.y1 - q.y0 - 60);
    }
    if (!enVista(q.x, q.y)) { if (q.img.visible) q.img.setVisible(false); continue; }
    const f = e / V.VAPOR_MS;
    q.img.setPosition(q.x, q.y - f * V.VAPOR_SUBE).setFrame(Math.min(3, Math.floor(f * 4))).setAlpha(1 - f * 0.6).setVisible(true);
  }
  // humo de los fumones (Drogadicto que entró por una entrada: marcarFumones)
  if (F && escena.enemigos) {
    const lista = escena.enemigos.getChildren();
    for (let i = 0; i < lista.length; i++) {
      const e = lista[i];
      if (!e.active || e.fumonProx === undefined || t < e.fumonProx) continue;
      const cada = t < e.fumonHumoHasta ? F.HUMO_CADA_MS : F.HUMO_LUEGO_CADA_MS * (limitado ? 2 : 1);
      e.fumonProx = t + cada * (0.8 + Math.random() * 0.4);
      if (!enVista(e.x, e.y)) continue;
      tmVidaCigarro(v, e.x + (e.flipX ? -F.HUMO_DX : F.HUMO_DX), e.y + F.HUMO_DY, limitado);
    }
    for (let i = 0; i < v.cigarros.length; i++) {
      const h = v.cigarros[i];
      if (!h.activo) continue;
      const f = (t - h.t0) / F.HUMO_DURA_MS;
      if (f >= 1) { h.activo = false; h.img.setVisible(false); continue; }
      h.img.setPosition(h.x + Math.sin(f * 5) * 3, h.y - f * F.HUMO_SUBE).setFrame(Math.min(2, Math.floor(f * 3))).setAlpha(1 - f * 0.5);
    }
  }

  // ---------- c) Ambiente ----------
  const paso = Math.floor(t / V.PARPADEO_MS);
  for (let i = 0; i < v.fluor.length; i++) {
    const f = v.fluor[i];
    const prendido = V.PARPADEO[(paso + i * 5) % V.PARPADEO.length];
    const c = prendido ? 0 : 1;
    if (c !== f.actual) { f.actual = c; f.img.setFrame(c); }
    if (f.luz) f.luz.bajo = !prendido;        // actualizarOscuridad (src/mapa.js) se salta esa luz
  }
  for (let i = 0; i < v.garitas.length; i++) {
    const g = v.garitas[i];
    if (!enVista(g.img.x, g.img.y)) continue;
    const c = V.PARPADEO[(paso + g.fase) % V.PARPADEO.length] ? 0 : 1;
    if (c !== g.actual) { g.actual = c; g.img.setFrame(c); }
  }
  for (let i = 0; i < v.escaleras.length; i++) {
    const q = v.escaleras[i];
    if (q.n < 2 || !enVista(q.img.x, q.img.y)) continue;
    const c = Math.floor(t / V.MS_ESCALERA) % q.n;
    if (c !== q.actual) { q.actual = c; q.img.setFrame(c); }
  }
  for (let i = 0; i < v.pantallas.length; i++) {
    const q = v.pantallas[i];
    if (q.n < 2 || !enVista(q.img.x, q.img.y)) continue;
    const c = Math.floor((t + q.fase) / V.MS_PANTALLA) % q.n;
    if (c !== q.actual) { q.actual = c; q.img.setFrame(c); }
  }

  // ---------- d) Altavoz (con el reloj de la partida: la tecla K lo adelanta) ----------
  const reloj = escena.tiempoSobrevivido || 0;
  if (v.altavoz) {
    if (reloj >= v.proxAltavoz) {
      const frases = V.ALTAVOZ_FRASES;
      v.altavoz.setText(frases[Math.floor(Math.random() * frases.length)])
        .setPosition(escena.scale.width / 2, escena.scale.height - V.ALTAVOZ_ABAJO).setAlpha(0).setVisible(true);
      v.altavozDesde = reloj;
      v.proxAltavoz = reloj + Phaser.Math.Between(V.ALTAVOZ_CADA_MIN_MS, V.ALTAVOZ_CADA_MAX_MS);
    }
    if (v.altavozDesde >= 0) {
      const e = reloj - v.altavozDesde;
      if (e >= V.ALTAVOZ_MS || e < 0) { v.altavoz.setVisible(false); v.altavozDesde = -1; }
      else v.altavoz.setAlpha(Math.min(1, e / V.ALTAVOZ_FADE_MS, (V.ALTAVOZ_MS - e) / V.ALTAVOZ_FADE_MS));
    }
  }
}

// ---------- e) Fumones ----------
// Si el enemigo es un fumón de la Terminal, devuelve dónde entra ({ x, y, entrada: true }):
// la entrada más cercana a un perro que esté fuera de la vista (+ FUERA_VISTA) y a menos de DISTANCIA_MAX.
// null = aparece como siempre (posicionFueraDePantalla).
function posicionEntradaFumon(escena, tipo) {
  if (escena.mapaId !== 'terminal' || !escena.plaza || !escena.plaza.entradas) return null;
  const F = CONFIG.MAPAS.terminal.FUMONES;
  if (!F || F.TIPOS.indexOf(tipo) < 0 || Math.random() >= F.PROB_ENTRADA) return null;
  const vista = escena.cameras.main.worldView, m = F.FUERA_VISTA;
  const entradas = escena.plaza.entradas;
  let mejor = null, dMejor = F.DISTANCIA_MAX;
  Object.keys(entradas).forEach((k) => {
    const p = entradas[k];
    if (p.x > vista.x - m && p.x < vista.right + m && p.y > vista.y - m && p.y < vista.bottom + m) return;   // se ve: no
    const perro = typeof perroMasCercano === 'function' ? perroMasCercano(escena, p.x, p.y) : escena.perro;
    if (!perro) return;
    const d = Math.hypot(perro.x - p.x, perro.y - p.y);
    if (d < dMejor) { dMejor = d; mejor = p; }
  });
  return mejor ? { x: mejor.x, y: mejor.y, entrada: true } : null;
}

// Marca a los fumones que entraron por una entrada: echan humo de cigarro HUMO_MS seguido
// (cada HUMO_CADA_MS) y después, mientras vivan, cada HUMO_LUEGO_CADA_MS
function marcarFumones(escena, enemigos) {
  const v = escena.vidaTerminal;
  const F = CONFIG.MAPAS.terminal.FUMONES;
  if (!v || !F) return;
  (enemigos || []).forEach((e) => {
    if (F.TIPOS.indexOf(e.tipo) < 0) return;
    e.fumonHumoHasta = v.t + F.HUMO_MS;
    e.fumonProx = v.t;
  });
}

// Al terminar la partida (si la escena se reinicia, Phaser destruye las imágenes solo)
function limpiarVidaTerminal(escena) {
  escena.vidaTerminal = null;
}
