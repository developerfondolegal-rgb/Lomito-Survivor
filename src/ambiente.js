// v0.70: ambiente de la noche. Solo es dibujo: no cambia la velocidad, el daño ni lo que ven los enemigos.
//  - Halo de color en cada farol (cálido en la plaza y la feria, frío en la terminal)
//  - Clima: algunas noches llueve o hay niebla un rato (CONFIG.AMBIENTE)
// Los halos salen de una lista fija que se reparte entre los faroles que se ven.

function iniciarAmbiente(escena) {
  const C = CONFIG.AMBIENTE;
  const movil = modoTactil();
  const am = { halos: [], capas: [], gotas: [], clima: null, desde: 0, hasta: 0, fuerza: 0 };
  escena.ambiente = am;
  escena.events.once('shutdown', () => { escena.ambiente = null; });

  if (C.HALOS_ACTIVOS) {
    const clave = texturaHalo(escena);
    const color = C.HALO_COLOR[escena.mapaId] || C.HALO_COLOR.plaza;
    for (let i = 0; i < C.HALOS_MAX; i++) {
      // encima de la oscuridad (800) y debajo de los avisos (801)
      am.halos.push(escena.add.image(0, 0, clave).setScale(ESCALA_PIXEL * 2).setTint(color)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(800.5).setVisible(false));
    }
  }

  // Sorteo del clima de esta noche
  const pesos = C.CLIMAS[escena.mapaId] || C.CLIMAS.plaza;
  let n = Math.random() * Object.values(pesos).reduce((a, b) => a + b, 0);
  const clima = Object.keys(pesos).find((k) => (n -= pesos[k]) < 0) || 'despejado';
  const inicio = Phaser.Math.Between(C.EMPIEZA_MS[0], C.EMPIEZA_MS[1]);
  ponerClima(escena, clima, inicio, inicio + Phaser.Math.Between(C.DURA_MS[0], C.DURA_MS[1]), movil);
}

function ponerClima(escena, clima, desde, hasta, movil) {
  const am = escena.ambiente;
  const w = escena.scale.width;
  const h = escena.scale.height;
  am.capas.concat(am.gotas).forEach((c) => c.img.destroy());
  am.capas = [];
  am.gotas = [];
  Object.assign(am, { clima, desde, hasta, fuerza: 0 });
  const capa = (clave, escala, profundidad, datos) => {
    const img = escena.add.tileSprite(0, 0, w, h, clave).setOrigin(0).setScrollFactor(0)
      .setTileScale(escala).setDepth(profundidad).setAlpha(0).setVisible(false);
    am.capas.push(Object.assign({ img, escala, x: 0, y: 0 }, datos));
  };
  if (clima === 'lluvia') {
    const clave = texturaLluvia(escena);
    capa(clave, 2, 803, { vx: -170, vy: 760, alfa: 0.5 });
    if (!movil) capa(clave, 1, 802.5, { vx: -110, vy: 520, alfa: 0.35 });
    // salpicaduras en el suelo
    for (let i = 0; i < (movil ? 8 : 26); i++) {
      am.gotas.push({ img: escena.add.ellipse(0, 0, 10, 4).setStrokeStyle(2, 0xbfe6ff, 1).setDepth(2.5).setVisible(false), ms: Math.random() * 400 });
    }
  } else if (clima === 'niebla') {
    const clave = texturaNiebla(escena);
    // debajo de la oscuridad: la luz de los faroles la ilumina
    capa(clave, 6, 799, { vx: 14, vy: 3, alfa: 0.3 });
    if (!movil) capa(clave, 4, 799.1, { vx: -22, vy: 5, alfa: 0.2 });
  }
}

// ---------------- Texturas ----------------

function texturaHalo(escena) {
  const clave = 'halo_farol';
  if (escena.textures.exists(clave)) return clave;
  const r = 40;
  const t = escena.textures.createCanvas(clave, r * 2, r * 2);
  const ctx = t.getContext();
  for (let y = 0; y < r * 2; y++) {
    for (let x = 0; x < r * 2; x++) {
      const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r;
      if (d >= 1) continue;
      const paso = Math.ceil((1 - d) * 7) / 7; // escalones, estilo 8 bits
      ctx.fillStyle = 'rgba(255,255,255,' + (paso * paso).toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
  return clave;
}

function texturaLluvia(escena) {
  const clave = 'lluvia';
  if (escena.textures.exists(clave)) return clave;
  const L = 256;
  const t = escena.textures.createCanvas(clave, L, L);
  const ctx = t.getContext();
  const azar = azarV2(7);
  for (let i = 0; i < 44; i++) {
    const x = Math.floor(azar() * L);
    const y = Math.floor(azar() * L);
    const largo = 6 + Math.floor(azar() * 8);
    ctx.fillStyle = 'rgba(190,225,255,' + (0.4 + azar() * 0.6).toFixed(2) + ')';
    for (let k = 0; k < largo; k++) ctx.fillRect((x - Math.floor(k / 4) + L) % L, (y + k) % L, 1, 1);
  }
  t.refresh();
  return clave;
}

// Manchas suaves que calzan en los bordes (se repiten sin que se note el corte)
function texturaNiebla(escena) {
  const clave = 'niebla';
  if (escena.textures.exists(clave)) return clave;
  const L = 128;
  const t = escena.textures.createCanvas(clave, L, L);
  const ctx = t.getContext();
  const azar = azarV2(21);
  const manchas = [];
  for (let i = 0; i < 15; i++) manchas.push([azar() * L, azar() * L, 14 + azar() * 20]);
  for (let y = 0; y < L; y++) {
    for (let x = 0; x < L; x++) {
      let v = 0;
      manchas.forEach(([mx, my, r]) => {
        const dx = Math.min(Math.abs(x - mx), L - Math.abs(x - mx));
        const dy = Math.min(Math.abs(y - my), L - Math.abs(y - my)) * 1.8; // más anchas que altas
        const d = Math.hypot(dx, dy) / r;
        if (d < 1) v += (1 - d) * 0.7;
      });
      const paso = Math.round(Math.min(1, v) * 6) / 6;
      if (paso <= 0) continue;
      ctx.fillStyle = 'rgba(205,215,240,' + paso.toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
  return clave;
}

// ---------------- Cada cuadro ----------------

function actualizarAmbiente(escena, delta) {
  const am = escena.ambiente;
  if (!am) return;
  const C = CONFIG.AMBIENTE;
  const v = escena.cameras.main.worldView;
  const ahora = escena.tiempoSobrevivido;

  // Halos: los faroles que se ven y están prendidos. Al aclarar la noche se apagan de a poco.
  const luz = CONFIG.OSCURIDAD > 0 ? Phaser.Math.Clamp(escena.nivelOscuridad() / CONFIG.OSCURIDAD, 0, 1) : 0;
  let n = 0;
  const M = 160;
  if (am.halos.length > 0) {
    const faroles = escena.plaza.faroles;
    for (let i = 0; i < faroles.length && n < am.halos.length; i++) {
      const f = faroles[i];
      if (f.bajo || f.x < v.x - M || f.y < v.y - M || f.x > v.right + M || f.y > v.bottom + M) continue;
      const titila = 1 + Math.sin(ahora / 420 + i * 2.1) * 0.06;
      am.halos[n++].setPosition(f.x, f.y).setAlpha(C.HALO_ALFA * luz * titila).setVisible(true);
    }
    for (let i = n; i < am.halos.length; i++) am.halos[i].setVisible(false);
  }

  if (am.capas.length === 0) return;
  // Entra y se va de a poco
  const entra = Phaser.Math.Clamp((ahora - am.desde) / C.TRANSICION_MS, 0, 1);
  const sale = Phaser.Math.Clamp((am.hasta - ahora) / C.TRANSICION_MS, 0, 1);
  am.fuerza = escena.amaneciendo ? Math.max(0, am.fuerza - delta / 2000) : Math.min(entra, sale);
  const cam = escena.cameras.main;
  const s = delta / 1000;
  am.capas.forEach((c) => {
    c.img.setVisible(am.fuerza > 0);
    if (am.fuerza <= 0) return;
    c.x += c.vx * s;
    c.y += c.vy * s;
    // se mueve con el mapa, no pegada a la pantalla
    c.img.setTilePosition(Math.round((cam.scrollX - c.x) / c.escala), Math.round((cam.scrollY - c.y) / c.escala));
    c.img.setAlpha(c.alfa * am.fuerza);
  });
  am.gotas.forEach((g) => {
    g.ms -= delta;
    if (g.ms <= 0) {
      g.ms = 260 + Math.random() * 240;
      g.total = g.ms;
      g.img.setPosition(v.x + Math.random() * v.width, v.y + Math.random() * v.height).setVisible(am.fuerza > 0.3);
    }
    const t = 1 - g.ms / (g.total || 400);
    g.img.setScale(0.4 + t).setAlpha((1 - t) * 0.5 * am.fuerza);
  });
}
