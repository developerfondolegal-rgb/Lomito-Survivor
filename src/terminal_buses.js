// ===============================================================
//  LA TERMINAL: BUSES EN MOVIMIENTO (v0.64)
//  (archivo nuevo, script clásico; el modelo es el curao al volante de src/ataques.js)
//
//  Los buses entran, se estacionan, salen en reversa y se van. Son grandes,
//  rápidos y no respetan nada, pero SOLO andan por la zona de vehículos
//  (TM_PLANO.ZONAS.vehiculos: arriba del andén, y < 1560). Si te pillan te
//  hacen mucho daño y te empujan; a los enemigos también los atropellan
//  (el patio de buses es una trampa que puedes usar a tu favor).
//
//  Recorridos (polilíneas con los puntos de TM_PLANO, src/terminal_generar.js):
//   - LLEGAR: entra por ENTRADA_BUS_NORTE o ENTRADA_BUS_PONIENTE, avanza por el
//     carril (CARRIL_Y) hasta su andén y baja de frente hasta BUS_Y. Freno y quieto.
//   - SALIR: intermitentes y REVERSA. Al oeste de VIA_SALIDA_X: retrocede al carril,
//     avanza al este hasta la vía, sube a SALIDA_Y y se va al este. Al este: retrocede
//     de una hasta SALIDA_Y y se va al este. Desaparece pasado el borde derecho.
//   - LOCO: no para: cruza todo el carril de punta a punta, zigzagueando.
//  La posición sigue la polilínea; el ángulo gira hacia el tramo siguiente a
//  GIRO_GRADOS_S y en las curvas cerradas el bus frena (GIRO_VELOCIDAD_MIN).
//  Las funciones tmBus* de movimiento no usan la escena (las prueba Node).
//
//  Física: cada andén tiene su zona de 90 x 240 (el bus estacionado). Las de los
//  andenes libres se crean al iniciar, apagadas. Durante la partida nunca se crean
//  ni se destruyen cuerpos: solo se prenden (bus estacionado = pared) y se apagan.
//  Las imágenes de los buses son un pool fijo (las de v0.62 + unas pocas más).
//
//  Aviso (sin cartel grande, los buses son constantes): faros que abren la
//  oscuridad (lucesBusesTerminal), bocina, "pi pi pi" en reversa con las
//  intermitentes y una flecha en el borde si estás en la zona de vehículos.
//
//  Los números están en src/config.js, TERMINAL_BUSES. Solo hace algo en la Terminal.
// ===============================================================

// ---------------- Recorridos (sin escena) ----------------

// Arma los tramos de una polilínea. puntos: [[x, y, reversa?], ...]; "reversa" vale
// para el tramo que TERMINA en ese punto (el bus va de cola).
function tmBusTramos(puntos) {
  const tramos = [];
  for (let i = 1; i < puntos.length; i++) {
    const [x0, y0] = puntos[i - 1];
    const [x1, y1, rev] = puntos[i];
    const len = Math.hypot(x1 - x0, y1 - y0);
    if (len < 0.5) continue;
    tramos.push({ x0, y0, x1, y1, len, ux: (x1 - x0) / len, uy: (y1 - y0) / len, rev: !!rev });
  }
  return tramos;
}

// Dónde desaparece (pasado el borde derecho)
function tmBusFinX() {
  return CONFIG.MAPA_ANCHO + CONFIG.TERMINAL_BUSES.SALIDA_FUERA;
}

// LLEGAR al andén de centro X ax
function tmBusRutaLlegar(ax, porNorte) {
  const P = TM_PLANO;
  const entrada = porNorte ? P.ENTRADA_BUS_NORTE : P.ENTRADA_BUS_PONIENTE;
  const pts = entrada.map((p) => [p[0], p[1]]);
  pts.push([ax, P.CARRIL_Y], [ax, P.BUS_Y]);
  return tmBusTramos(pts);
}

// SALIR del andén de centro X ax (empieza en reversa)
function tmBusRutaSalir(ax) {
  const P = TM_PLANO;
  const fin = tmBusFinX();
  if (ax < P.VIA_SALIDA_X) {
    return tmBusTramos([[ax, P.BUS_Y], [ax, P.CARRIL_Y, true], [P.VIA_SALIDA_X, P.CARRIL_Y], [P.VIA_SALIDA_X, P.SALIDA_Y], [fin, P.SALIDA_Y]]);
  }
  return tmBusTramos([[ax, P.BUS_Y], [ax, P.SALIDA_Y, true], [fin, P.SALIDA_Y]]); // larguísima reversa, sin mirar
}

// LOCO: entra y cruza todo el carril de punta a punta
function tmBusRutaLoco(porNorte) {
  const P = TM_PLANO;
  const entrada = porNorte ? P.ENTRADA_BUS_NORTE : P.ENTRADA_BUS_PONIENTE;
  const pts = entrada.map((p) => [p[0], p[1]]);
  pts.push([tmBusFinX(), P.CARRIL_Y]);
  return tmBusTramos(pts);
}

// Tecla B: derecho por un carril (y), desde x0 hasta salir por la derecha
function tmBusRutaRecta(y, x0) {
  return tmBusTramos([[x0, y], [tmBusFinX(), y]]);
}

// Ángulo hacia donde mira la trompa en un tramo (en reversa, al revés de por donde va)
function tmBusAnguloTramo(tr) {
  return Math.atan2(tr.uy, tr.ux) + (tr.rev ? Math.PI : 0);
}

// Estado de movimiento de un bus que empieza un recorrido (k = objeto que se reusa)
function tmBusEmpezar(k, ruta, zigzag, fase) {
  k.ruta = ruta;
  k.i = 0;
  k.d = 0;
  k.s = 0;
  k.zigzag = !!zigzag;
  k.fase = fase || 0;
  k.ang = tmBusAnguloTramo(ruta[0]);
  k.giro = 0;          // cuánto le falta girar (para las intermitentes)
  k.listo = false;
  tmBusPosicion(k);
  return k;
}

// Velocidad base de un bus en su tramo actual
function tmBusVelocidad(k, loco) {
  const T = CONFIG.TERMINAL_BUSES;
  if (k.ruta[k.i].rev) return T.VELOCIDAD_REVERSA;
  return loco ? T.VELOCIDAD_LOCO : T.VELOCIDAD;
}

// Posición (x, y) y ángulo visible (angVis) según el tramo, con el zigzag del loco
function tmBusPosicion(k) {
  const T = CONFIG.TERMINAL_BUSES;
  const tr = k.ruta[k.i];
  let lateral = 0;
  let pendiente = 0;
  if (k.zigzag) { // como posicionCurao (src/ataques.js)
    const onda = Math.max(50, T.VELOCIDAD_LOCO * T.ZIGZAG_CADA_MS / 1000);
    const q = (Math.PI * 2) / onda;
    lateral = T.ZIGZAG_AMPLITUD * Math.sin(k.s * q + k.fase);
    pendiente = T.ZIGZAG_AMPLITUD * q * Math.cos(k.s * q + k.fase);
  }
  k.x = tr.x0 + tr.ux * k.d - tr.uy * lateral;
  k.y = tr.y0 + tr.uy * k.d + tr.ux * lateral;
  k.angVis = k.ang + Math.atan(pendiente);
  k.mx = tr.ux;  // hacia dónde se mueve (en reversa es al revés de la trompa)
  k.my = tr.uy;
}

// Avanza "dt" segundos a velocidad base "vel" (0 = esperando). Devuelve los px recorridos.
function tmBusAvanzar(k, dt, vel) {
  const T = CONFIG.TERMINAL_BUSES;
  if (k.listo) return 0;
  const objetivo = tmBusAnguloTramo(k.ruta[k.i]);
  let err = Math.atan2(Math.sin(objetivo - k.ang), Math.cos(objetivo - k.ang));
  const maxGiro = T.GIRO_GRADOS_S * Math.PI / 180 * dt;
  const g = Math.max(-maxGiro, Math.min(maxGiro, err));
  if (vel > 0) k.ang += g;
  err -= vel > 0 ? g : 0;
  k.giro = err;
  const paso = vel * Math.max(T.GIRO_VELOCIDAD_MIN, Math.cos(err)) * dt;
  k.d += paso;
  k.s += paso;
  while (k.d >= k.ruta[k.i].len) {
    if (k.i >= k.ruta.length - 1) {
      k.d = k.ruta[k.i].len;
      k.listo = true;
      break;
    }
    k.d -= k.ruta[k.i].len;
    k.i++;
  }
  tmBusPosicion(k);
  return paso;
}

// ¿El rectángulo girado del bus (centro x, y; ángulo a) toca el círculo (px, py, r)?
// (el mismo método que atropellar() del curao)
function tmBusToca(x, y, a, px, py, r) {
  const T = CONFIG.TERMINAL_BUSES;
  const hx = Math.cos(a);
  const hy = Math.sin(a);
  const dx = px - x;
  const dy = py - y;
  return Math.abs(dx * hx + dy * hy) <= T.BUS_LARGO / 2 + r && Math.abs(-dx * hy + dy * hx) <= T.BUS_ANCHO / 2 + r;
}

// ¿El bus k viene hacia (px, py)? (va hacia allá y pasa a menos de VIENE_ANCHO de su línea)
function tmBusVieneHacia(k, px, py, distancia) {
  const dx = px - k.x;
  const dy = py - k.y;
  const delante = dx * k.mx + dy * k.my;
  if (delante <= 0 || delante > distancia) return false;
  return Math.abs(-dx * k.my + dy * k.mx) <= CONFIG.TERMINAL_BUSES.VIENE_ANCHO;
}

// ---------------- En la partida ----------------

const TM_BUS_EN_MOVIMIENTO = { llegando: true, saliendo: true, loco: true };

// Se llama una vez después de iniciarVidaTerminal (necesita las zonas de física de crearPlaza)
function iniciarBusesTerminal(escena) {
  escena.busesTerminal = null;
  const T = CONFIG.TERMINAL_BUSES;
  const plaza = escena.plaza;
  if (!T || T.ACTIVO === false || !plaza || typeof TM_PLANO === 'undefined' || !plaza.andenesBus) return;
  if (T.MAPAS && !T.MAPAS.includes(escena.mapaId)) return;
  if (!escena.textures.exists('tm_bus_0')) return;
  const P = TM_PLANO;
  const E = ESCALA_PIXEL;
  const claves = Object.keys(typeof TM_BUSES !== 'undefined' ? TM_BUSES : { tm_bus_0: 1 }).filter((c) => escena.textures.exists(c));
  const zonas = plaza.obstaculos.getChildren();
  const tam = tmTamanoDibujo('tm_bus_0') || { w: T.BUS_ANCHO / E, h: T.BUS_LARGO / E };

  const bt = {
    t: 0, pasada: 0, andenes: [], buses: [], libres: [], luces: [], lucesPuntos: [],
    proxLlegada: T.PRIMERA_LLEGADA_MS, capa: null, dibujoCapa: false, pipis: [], vuelan: []
  };

  // Andenes: zona de física de cada uno (la de crearPlaza, o una nueva apagada)
  const iniciales = [];
  plaza.andenesBus.forEach((a) => {
    let zona = null;
    let solido = null;
    if (a.ocupado && a.bus) {
      solido = a.bus.solido;
      zona = zonas.find((z) => z.solido === solido) || null;
    }
    if (!zona) {
      solido = { forma: 'rect', x: a.x, y: P.BUS_Y, w: tam.w * E, h: tam.h * E, tipo: 'bus', sinCampo: true };
      zona = escena.add.zone(solido.x, solido.y, solido.w, solido.h);
      plaza.obstaculos.add(zona);
      zona.solido = solido;
      plaza.solidos.push(solido);
      zona.body.enable = false;
    }
    const centro = tmCentroAjustado(a.x, P.BUS_Y, tam.w, tam.h);
    const an = { a, zona, solido, cx: centro.x, cy: centro.y, bus: null, reservado: null };
    bt.andenes.push(an);
    if (a.ocupado && a.bus && a.bus.adorno && a.bus.adorno.imagen) iniciales.push(an);
  });

  // Pool de imágenes: las de los buses estacionados de v0.62 + las que faltan para llenar todo
  const total = bt.andenes.length + T.MAX_EN_MOVIMIENTO + 2;
  for (let i = iniciales.length; i < total; i++) {
    const img = escena.add.image(0, 0, claves[i % claves.length], 0).setScale(E).setDepth(2).setVisible(false);
    bt.libres.push(img);
  }
  Phaser.Utils.Array.Shuffle(bt.libres);

  // Los que ya estaban: salen escalonados (no todos juntos)
  Phaser.Utils.Array.Shuffle(iniciales).forEach((an, k) => {
    const bus = tmBusNuevo(bt, an.a.bus.adorno.imagen, false);
    bus.estado = 'parado';
    bus.anden = an;
    bus.hasta = Phaser.Math.Between(T.PARADO_MIN_MS, T.PARADO_MAX_MS) + k * T.SALIDA_INICIAL_CADA_MS;
    an.bus = bus;
    bt.buses.push(bus);
    tmBusPonerEstacionado(bus, an);
  });

  // Aviso en pantalla (flechas), "pi pi pi" y enemigos volando: pool fijo
  bt.capa = escena.add.graphics().setScrollFactor(0).setDepth(1550);
  for (let i = 0; i < T.PIPIPI_POOL; i++) {
    const txt = escena.add.text(0, 0, 'pi pi pi', {
      fontFamily: FUENTE, fontSize: '14px', color: '#ffeb3b', fontStyle: 'bold', stroke: '#000000', strokeThickness: 3
    }).setOrigin(0.5).setDepth(12).setVisible(false);
    bt.pipis.push({ txt, t0: 0, activo: false, x: 0, y: 0 });
  }
  for (let i = 0; i < T.VUELAN_POOL; i++) {
    bt.vuelan.push({ img: escena.add.image(0, 0, claves[0]).setDepth(12).setVisible(false), t0: 0, activo: false, x0: 0, y0: 0, x1: 0, y1: 0, giro: 0 });
  }
  const maxLuces = (bt.andenes.length + T.MAX_EN_MOVIMIENTO + 2) * 2;
  for (let i = 0; i < maxLuces; i++) bt.lucesPuntos.push({ x: 0, y: 0 });

  escena.busesTerminal = bt;
}

function tmBusNuevo(bt, img, loco) {
  return {
    id: 0, img, estado: '', anden: null, hasta: 0, loco, k: { x: 0, y: 0, ang: 0, angVis: 0, mx: 0, my: 1 },
    golpeoPerro: false, golpeoPerro2: false, atropellados: 0, proxBocina: 0, proxPipi: 0, espera: 0,
    cuadro: -1, humo: null, enVista: false
  };
}

// Deja la imagen del bus estacionada en su andén (pixel perfect, profundidad 2, trompa al andén)
function tmBusPonerEstacionado(bus, an) {
  bus.k.x = an.a.x;
  bus.k.y = TM_PLANO.BUS_Y;
  bus.k.ang = Math.PI / 2;
  bus.k.angVis = Math.PI / 2;
  bus.img.setPosition(an.cx, an.cy).setAngle(180).setDepth(2).setVisible(true);
  an.zona.body.enable = true;
}

// Empieza una pasada (llegar, salir o loco): pasada nueva = cada perro y enemigo puede recibir un golpe más
function tmBusPasada(bt, bus, ruta, zigzag) {
  bt.pasada++;
  bus.id = bt.pasada;
  bus.golpeoPerro = false;
  bus.golpeoPerro2 = false;
  bus.atropellados = 0;
  bus.espera = 0;
  tmBusEmpezar(bus.k, ruta, zigzag, Math.random() * Math.PI * 2);
  bus.img.setDepth(11).setVisible(true); // pasa por encima del perro (10)
}

function tmBusEnMovimiento(bt) {
  let n = 0;
  for (const b of bt.buses) if ((TM_BUS_EN_MOVIMIENTO[b.estado] || b.estado === 'intermitente') && !b.prueba) n++; // el que prende las intermitentes ya cuenta
  return n;
}

// Llega un bus (o un loco)
function tmBusLlegar(escena, bt) {
  const T = CONFIG.TERMINAL_BUSES;
  if (!bt.libres.length) return false;
  const loco = Math.random() < T.PROB_LOCO;
  const libres = bt.andenes.filter((an) => !an.bus && !an.reservado);
  if (!loco && !libres.length) return false;
  const img = bt.libres.pop();
  const bus = tmBusNuevo(bt, img, loco);
  const porNorte = Math.random() < 0.5;
  if (loco) {
    bus.estado = 'loco';
    tmBusPasada(bt, bus, tmBusRutaLoco(porNorte), true);
  } else {
    const an = Phaser.Utils.Array.GetRandom(libres);
    an.reservado = bus;
    bus.anden = an;
    bus.estado = 'llegando';
    tmBusPasada(bt, bus, tmBusRutaLlegar(an.a.x, porNorte), false);
  }
  bt.buses.push(bus);
  return true;
}

// Tecla B: un bus LOCO por el carril más cercano al perro, con 1,5 s de flecha de aviso
function pruebaBusTerminal(escena) {
  const bt = escena.busesTerminal;
  if (!bt) return false;
  const T = CONFIG.TERMINAL_BUSES;
  const P = TM_PLANO;
  if (!bt.libres.length) return true;
  const perro = escena.perro;
  const y = Math.abs(perro.y - P.CARRIL_Y) <= Math.abs(perro.y - P.SALIDA_Y) ? P.CARRIL_Y : P.SALIDA_Y;
  const vista = escena.cameras.main.worldView;
  const x0 = Math.min(perro.x - 300, Math.max(P.ENTRADA_BUS_PONIENTE[0][0], vista.x - T.BUS_LARGO));
  const bus = tmBusNuevo(bt, bt.libres.pop(), true);
  bus.prueba = true;
  bus.estado = 'aviso';
  bus.hasta = bt.t + T.AVISO_PRUEBA_MS;
  bus.rutaAviso = tmBusRutaRecta(y, x0);
  tmBusEmpezar(bus.k, bus.rutaAviso, true, 0);
  bt.buses.push(bus);
  tocarBocina(escena, 2);
  escena.textoFlotante('¡Bus loco! (prueba)', '#b3e5fc');
  return true;
}

// Faros de los buses en movimiento: 2 puntos delante de cada uno (para actualizarOscuridad)
function lucesBusesTerminal(escena) {
  const bt = escena.busesTerminal;
  return bt ? bt.luces : TM_BUS_SIN_LUCES;
}
const TM_BUS_SIN_LUCES = [];

// Lo llama GameScene.update en cada cuadro (justo después de actualizarJauria)
function actualizarBusesTerminal(escena, delta) {
  const bt = escena.busesTerminal;
  if (!bt) return;
  const T = CONFIG.TERMINAL_BUSES;
  const ms = Math.min(delta, 100);
  bt.t += ms;
  const t = bt.t;
  const dt = ms / 1000;
  const limitado = efectosLimitados(escena);
  const vista = escena.cameras.main.worldView;
  const M = T.MARGEN_ANIMAR;
  const enVista = (x, y, m) => x > vista.x - m && x < vista.right + m && y > vista.y - m && y < vista.bottom + m;

  // Llegadas
  if (t >= bt.proxLlegada) {
    const puede = tmBusEnMovimiento(bt) < T.MAX_EN_MOVIMIENTO && tmBusLlegar(escena, bt);
    bt.proxLlegada = t + (puede ? Phaser.Math.Between(T.LLEGADA_MIN_MS, T.LLEGADA_MAX_MS) : 1000);
  }

  if (bt.dibujoCapa) { bt.capa.clear(); bt.dibujoCapa = false; }
  const perros = escena.perrosEnJuego();
  const Z = TM_PLANO.ZONAS.vehiculos;
  let perroEnPatio = false;
  for (const p of perros) if (!p.caido && tmDentro(Z, p.x, p.y)) perroEnPatio = true;
  let nLuces = 0;

  for (let i = bt.buses.length - 1; i >= 0; i--) {
    const bus = bt.buses[i];
    const k = bus.k;
    bus.enVista = enVista(k.x, k.y, T.BUS_LARGO / 2 + M);

    if (bus.estado === 'aviso') { // tecla B: flecha antes de entrar
      flechaEvento(bt.capa, escena, { x: k.x, y: k.y }, { x: k.mx, y: k.my }, Math.floor(t / 200) % 2 ? 0xffeb3b : 0xff5252);
      bt.dibujoCapa = true;
      if (t >= bus.hasta) {
        bus.estado = 'loco';
        tmBusPasada(bt, bus, bus.rutaAviso, true);
      }
      continue;
    }
    if (bus.estado === 'freno') {
      tmBusCuadro(bus, 1);
      if (t >= bus.hasta) {
        bus.estado = 'parado';
        bus.hasta = t + Phaser.Math.Between(T.PARADO_MIN_MS, T.PARADO_MAX_MS);
        tmBusCuadro(bus, 0);
      }
      continue;
    }
    if (bus.estado === 'parado') {
      if (t >= bus.hasta) {
        if (tmBusEnMovimiento(bt) < T.MAX_EN_MOVIMIENTO) {
          bus.estado = 'intermitente';
          bus.hasta = t + T.INTERMITENTE_ANTES_MS;
        } else {
          bus.hasta = t + 1000;
        }
      }
      continue;
    }
    if (bus.estado === 'intermitente') { // todavía es pared y no daña
      if (bus.enVista) tmBusCuadro(bus, Math.floor(t / T.INTERMITENTE_CADA_MS) % 2 ? 3 : 2);
      if (t >= bus.hasta) tmBusArrancar(escena, bt, bus);
      continue;
    }

    // En movimiento: ¿hay otro bus delante? espera un poco (después pasa igual)
    let vel = tmBusVelocidad(k, bus.loco);
    if (!bus.loco && bus.espera < T.ESPERA_MAX_MS && tmBusHayOtroDelante(bt, bus)) {
      bus.espera += ms;
      vel = 0;
    } else if (vel > 0) {
      bus.espera = 0;
    }

    // Avanza en pasos cortos para no "saltarse" a nadie (como el curao)
    const total = vel * dt;
    const pasos = Math.max(1, Math.ceil(total / 18));
    for (let p = 0; p < pasos; p++) {
      tmBusAvanzar(k, dt / pasos, vel);
      if (vel > 0) {
        tmBusAtropellar(escena, bt, bus);
        if (escena.gameOver) return;
      }
      if (k.listo) break;
    }
    bus.img.setPosition(k.x, k.y).setRotation(k.angVis + Math.PI / 2); // el dibujo mira hacia arriba
    if (bus.humo) { // el humo de escape se va con él (src/terminal_vida.js)
      const V = CONFIG.MAPAS.terminal.VIDA;
      const hx = Math.cos(k.ang), hy = Math.sin(k.ang);
      const atras = T.BUS_LARGO / 2 + 8;
      bus.humo.x = k.x - hx * atras + hy * V.HUMO_DX;
      bus.humo.y = k.y - hy * atras - hx * V.HUMO_DX;
    }

    // Luces del bus y "pi pi pi" (solo lo que está en pantalla + margen)
    const rev = k.ruta[k.i].rev;
    if (bus.enVista) {
      const fase = Math.floor(t / T.INTERMITENTE_CADA_MS);
      let cuadro = 0;
      if (rev) cuadro = [4, 2, 4, 3][fase % 4];
      else if (vel === 0) cuadro = 1;
      else if (!bus.loco && Math.abs(k.giro) > 0.17) cuadro = fase % 2 ? (k.giro > 0 ? 3 : 2) : 0;
      tmBusCuadro(bus, cuadro);
      if (rev && t >= bus.proxPipi) {
        bus.proxPipi = t + T.PIPIPI_CADA_MS;
        tmBusPipipi(bt, k.x, k.y, t);
      }
      // faros: 2 puntos delante de la trompa
      const hx = Math.cos(k.angVis), hy = Math.sin(k.angVis);
      const n = limitado ? 1 : T.FAROS_DELANTE.length;
      for (let f = 0; f < n && nLuces < bt.lucesPuntos.length; f++) {
        const L = bt.lucesPuntos[nLuces++];
        L.x = k.x + hx * (T.BUS_LARGO / 2 + T.FAROS_DELANTE[f]);
        L.y = k.y + hy * (T.BUS_LARGO / 2 + T.FAROS_DELANTE[f]);
      }
    }

    // Bocina y flecha: si viene hacia un perro
    let bocina = false;
    let flecha = false;
    for (const p of perros) {
      if (p.caido) continue;
      if (t >= bus.proxBocina && tmBusVieneHacia(k, p.x, p.y, T.BOCINA_DISTANCIA)) bocina = true;
      if (perroEnPatio && !enVista(k.x, k.y, T.BUS_LARGO / 2) && tmDentro(Z, p.x, p.y) &&
        tmBusVieneHacia(k, p.x, p.y, T.FLECHA_DISTANCIA)) flecha = true;
    }
    if (bocina) {
      bus.proxBocina = t + T.BOCINA_CADA_MS;
      tocarBocina(escena, 1);
    }
    if (flecha) {
      flechaEvento(bt.capa, escena, { x: k.x, y: k.y }, { x: k.mx, y: k.my }, 0xffab40);
      bt.dibujoCapa = true;
    }

    // Fin del recorrido
    if (k.listo) {
      if (bus.atropellados >= T.AVISO_ATROPELLADOS) escena.mostrarAviso('¡El bus se llevó a ' + bus.atropellados + ' enemigos!', '#ffab40');
      if (bus.estado === 'llegando') tmBusEstacionar(escena, bt, bus);
      else tmBusQuitar(bt, bus, i);
    } else if (bus.estado === 'saliendo' && bus.anden && k.i > 0) {
      if (bus.anden.reservado === bus) bus.anden.reservado = null; // ya salió del andén: queda libre
      bus.anden = null;
    }
  }
  bt.luces.length = nLuces;
  for (let i = 0; i < nLuces; i++) bt.luces[i] = bt.lucesPuntos[i];

  tmBusAnimarPools(bt, t, ms);
}

// Cambia el cuadro solo si es otro (0 quieto, 1 freno, 2 int. izq, 3 int. der, 4 reversa)
function tmBusCuadro(bus, c) {
  if (bus.cuadro === c) return;
  bus.cuadro = c;
  bus.img.setFrame(c);
}

// ¿Hay otro bus en movimiento justo delante (por donde va)?
function tmBusHayOtroDelante(bt, bus) {
  const T = CONFIG.TERMINAL_BUSES;
  const k = bus.k;
  for (const o of bt.buses) {
    if (o === bus || !TM_BUS_EN_MOVIMIENTO[o.estado]) continue;
    const dx = o.k.x - k.x;
    const dy = o.k.y - k.y;
    const delante = dx * k.mx + dy * k.my;
    if (delante > 0 && delante < T.ESPERA_DISTANCIA && Math.abs(-dx * k.my + dy * k.mx) < T.BUS_ANCHO + 20) return true;
  }
  return false;
}

// Sale del andén: apaga su pared, intermitentes y reversa
function tmBusArrancar(escena, bt, bus) {
  const an = bus.anden;
  an.zona.body.enable = false;
  an.bus = null;
  an.reservado = bus; // hasta que salga del andén nadie más entra
  bus.estado = 'saliendo';
  tmBusPasada(bt, bus, tmBusRutaSalir(an.a.x), false);
  bus.proxPipi = 0;
  // su humo de escape se va con él
  const v = escena.vidaTerminal;
  if (v && v.buses) bus.humo = v.buses.find((h) => h.n === an.a.n && !h.bus && !h.apagado) || null;
  if (bus.humo) bus.humo.bus = bus;
}

// Llegó a su andén: freno 600 ms y después quieto (vuelve a ser pared)
function tmBusEstacionar(escena, bt, bus) {
  const T = CONFIG.TERMINAL_BUSES;
  const an = bus.anden;
  an.reservado = null;
  an.bus = bus;
  bus.estado = 'freno';
  bus.hasta = bt.t + T.FRENO_MS;
  tmBusPonerEstacionado(bus, an);
  tmBusCuadro(bus, 1);
  // si este andén tenía el motor encendido (humo), vuelve a echar humo
  const v = escena.vidaTerminal;
  const h = v && v.buses ? v.buses.find((q) => q.n === an.a.n && q.apagado) : null;
  if (h) {
    const V = CONFIG.MAPAS.terminal.VIDA;
    h.apagado = false;
    h.x = an.a.x + V.HUMO_DX;
    h.y = an.a.y + V.HUMO_DY;
  }
  // v0.65: si toca una multitud, se baja la gente de este andén (src/terminal_gente.js)
  if (typeof avisarBusEstacionadoGente === 'function') avisarBusEstacionadoGente(escena, an.a);
}

// Se fue por el borde: la imagen vuelve al pool
function tmBusQuitar(bt, bus, i) {
  if (bus.anden && bus.anden.reservado === bus) bus.anden.reservado = null;
  if (bus.humo) { bus.humo.apagado = true; bus.humo.bus = null; bus.humo = null; }
  bus.img.setVisible(false).setDepth(2);
  bus.cuadro = -1;
  bt.libres.push(bus.img);
  bt.buses.splice(i, 1);
}

// Choque del bus en movimiento con los perros y los enemigos (como atropellar() del curao)
function tmBusAtropellar(escena, bt, bus) {
  const T = CONFIG.TERMINAL_BUSES;
  const k = bus.k;
  const alcance = T.BUS_LARGO / 2 + 60;

  // El perro (cooperativo: cada perro una vez por pasada, src/coop.js)
  const revisarPerro = () => {
    const p = escena.perro;
    if (bus[claveGolpeCoop(escena, 'golpeoPerro')] || p.caido) return;
    if (Math.abs(p.x - k.x) > alcance || Math.abs(p.y - k.y) > alcance) return;
    if (!tmBusToca(k.x, k.y, k.angVis, p.x, p.y, Math.max(4, escena.base.RADIO))) return;
    if (!escena.enSprint() && escena.tiempoSobrevivido < escena.invulnerableHasta) return; // sigue pudiendo pegarle después
    bus[claveGolpeCoop(escena, 'golpeoPerro')] = true;
    // empujón: hacia donde va el bus y hacia el lado donde estaba el perro (hacia afuera)
    const lado = -(p.x - k.x) * k.my + (p.y - k.y) * k.mx >= 0 ? 1 : -1;
    const ex = k.mx * 0.6 - k.my * lado;
    const ey = k.my * 0.6 + k.mx * lado;
    const largo = Math.hypot(ex, ey) || 1;
    golpearPerroEvento(escena, {
      dano: T.DANO * multiplicadorGlobal(),
      invulnerableMs: T.INVULNERABLE_MS,
      empuje: { x: (ex / largo) * T.EMPUJE, y: (ey / largo) * T.EMPUJE, ms: T.EMPUJE_MS },
      texto: '¡Te pasó a llevar el bus!'
    });
  };
  revisarPerro();
  if (escena.gameOver) return;
  if (escena.coop) {
    conJugador2(escena, revisarPerro);
    if (escena.gameOver) return;
  }

  // Los enemigos: cada uno una vez por bus (por pasada)
  const lista = escena.enemigos.getChildren();
  for (let i = lista.length - 1; i >= 0; i--) {
    const en = lista[i];
    if (!en || !en.active || en.atropelladoBus === bus.id) continue;
    const r = en.radio || 16;
    if (Math.abs(en.x - k.x) > alcance + r || Math.abs(en.y - k.y) > alcance + r) continue;
    if (!tmBusToca(k.x, k.y, k.angVis, en.x, en.y, r)) continue;
    en.atropelladoBus = bus.id;
    const grande = en.esJefe || (en.cfg && en.cfg.MINIJEFE) || en.tipo === 'tripaseca';
    if (grande) {
      escena.danarEnemigo(en, T.DANO_GRANDES, true); // true: daño del bus, no del perro
      escena.cameras.main.shake(150, 0.006);
      continue;
    }
    if (!efectosLimitados(escena)) tmBusVuela(escena, bt, en, k);
    if (!en.dePrueba) bus.atropellados++;
    escena.danarEnemigo(en, T.DANO_ENEMIGOS, true);
  }
}

// El enemigo sale volando (el mismo vuelo del curao, con una imagen del pool)
function tmBusVuela(escena, bt, en, k) {
  const v = bt.vuelan.find((q) => !q.activo);
  if (!v || !en.texture) return;
  const lado = -(en.x - k.x) * k.my + (en.y - k.y) * k.mx >= 0 ? 1 : -1;
  v.activo = true;
  v.t0 = bt.t;
  v.x0 = en.x; v.y0 = en.y;
  v.x1 = en.x + k.mx * 160 - k.my * lado * 90;
  v.y1 = en.y + k.my * 160 + k.mx * lado * 90;
  v.giro = 720 * lado;
  v.img.setTexture(en.texture.key, en.frame.name).setScale(en.scaleX).setFlipX(en.flipX)
    .setPosition(en.x, en.y).setAngle(0).setAlpha(1).setVisible(true);
}

function tmBusPipipi(bt, x, y, t) {
  const q = bt.pipis.find((p) => !p.activo);
  if (!q) return;
  q.activo = true;
  q.t0 = t;
  q.x = x;
  q.y = y - 30;
  q.txt.setPosition(q.x, q.y).setAlpha(1).setVisible(true);
}

// "pi pi pi" y enemigos volando (pool fijo, sin tweens)
function tmBusAnimarPools(bt, t) {
  const T = CONFIG.TERMINAL_BUSES;
  for (const q of bt.pipis) {
    if (!q.activo) continue;
    const f = (t - q.t0) / T.PIPIPI_MS;
    if (f >= 1) { q.activo = false; q.txt.setVisible(false); continue; }
    q.txt.setPosition(q.x, q.y - f * 24).setAlpha(1 - f * 0.8);
  }
  for (const v of bt.vuelan) {
    if (!v.activo) continue;
    const f = (t - v.t0) / 550; // como el vuelo del curao (550 ms)
    if (f >= 1) { v.activo = false; v.img.setVisible(false); continue; }
    const e = 1 - (1 - f) * (1 - f);
    v.img.setPosition(v.x0 + (v.x1 - v.x0) * e, v.y0 + (v.y1 - v.y0) * e).setAngle(v.giro * f).setAlpha(1 - f);
  }
}
