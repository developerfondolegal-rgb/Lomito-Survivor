// v0.72: Noche mojada. La luz, las sombras, los charcos y la lluvia de la partida.
//  - Faroles altos con luz de color (cálida en la plaza y la feria, fría en la terminal; f.color = otro tono para esa luz)
//  - Cada personaje proyecta su sombra lejos del farol más cercano y se le ilumina ese lado
//  - Charcos que reflejan a los personajes y a los faroles (plaza y feria)
//  - Lluvia o niebla, y destellos de luz en los golpes
// Solo es dibujo: no cambia la velocidad, el daño ni lo que ven los enemigos.
// Todo sale de listas fijas que se reparten entre lo que se ve en pantalla. En celular hay menos
// sombras y no hay reflejos. Los números están en src/config.js, sección LUCES.

function iniciarLuces(escena) {
  const C = CONFIG.LUCES;
  escena.luces = null;
  if (!C.ACTIVO) return;
  const movil = modoTactil();
  const mapa = escena.mapaId;
  const lu = {
    color: C.COLOR[mapa] || C.COLOR.plaza, sombras: [], brillos: [], halos: [], focos: [], destellos: [], turnoDestello: 0,
    charcos: [], reflejos: [], rayas: [], capas: [], gotas: [], clima: 'despejado', desde: 0, hasta: 0, fuerza: 0
  };
  escena.luces = lu;
  // Sombras, brillos y reflejos van después de la física: nunca quedan un cuadro atrás del personaje
  const seguir = () => iluminarPersonajes(escena);
  escena.events.on('postupdate', seguir);
  escena.events.once('shutdown', () => { escena.events.off('postupdate', seguir); escena.luces = null; });
  const ADD = Phaser.BlendModes.ADD;
  const halo = texturaHalo(escena);
  const lista = (n, crear) => Array.from({ length: n }, crear);

  const nPersonajes = movil ? C.PERSONAJES_MAX_MOVIL : C.PERSONAJES_MAX;
  const vacio = 'pixel_luz';
  if (!escena.textures.exists(vacio)) { const t = escena.textures.createCanvas(vacio, 2, 2); t.refresh(); }
  lu.sombras = lista(nPersonajes, () => escena.add.image(0, 0, vacio).setDepth(2.6).setVisible(false));
  lu.brillos = lista(nPersonajes, () => escena.add.image(0, 0, vacio).setDepth(6.05).setVisible(false)); // v0.76: color normal, no suma de luz: se dibujan todos juntos y el montón no se quema
  // encima de la oscuridad (800) y debajo de los avisos (801)
  lu.halos = lista(movil ? C.HALOS_MAX_MOVIL : C.HALOS_MAX, () => escena.add.image(0, 0, halo).setBlendMode(ADD).setTint(lu.color).setDepth(800.4).setVisible(false));
  lu.focos = lista(movil ? C.HALOS_MAX_MOVIL : C.HALOS_MAX, () => escena.add.image(0, 0, halo).setBlendMode(ADD).setTint(lu.color).setDepth(800.6).setVisible(false));
  lu.destellos = lista(movil ? 4 : 10, () => ({ img: escena.add.image(0, 0, halo).setBlendMode(ADD).setDepth(800.7).setVisible(false), ms: 0 }));

  // Postes: el farol visto desde arriba se cambia por uno de pie, como los personajes
  lu.conPostes = C.POSTES.includes(mapa);
  if (lu.conPostes) {
    const poste = texturaPoste(escena);
    escena.plaza.adornos.forEach((a) => { if (/farol/.test(a.clave) && a.imagen) a.imagen.setVisible(false); });
    escena.plaza.faroles.forEach((f) => { f.poste = escena.add.image(f.x, f.y + 6, poste, 0).setOrigin(0.5, 1).setScale(ESCALA_PIXEL).setDepth(11.2); });
  }
  if (C.CHARCOS[mapa]) crearCharcos(escena, C.CHARCOS[mapa], movil);

  // Clima de esta noche
  const A = C.CLIMA;
  const pesos = A.PROBABILIDAD[mapa] || A.PROBABILIDAD.plaza;
  let n = Math.random() * Object.values(pesos).reduce((a, b) => a + b, 0);
  const clima = Object.keys(pesos).find((k) => (n -= pesos[k]) < 0) || 'despejado';
  const inicio = Phaser.Math.Between(A.EMPIEZA_MS[0], A.EMPIEZA_MS[1]);
  ponerClima(escena, clima, inicio, inicio + Phaser.Math.Between(A.DURA_MS[0], A.DURA_MS[1]), movil);

  // Bordes de la pantalla un poco más oscuros
  escena.add.image(0, 0, texturaVineta(escena)).setOrigin(0).setScrollFactor(0).setDepth(804.5)
    .setDisplaySize(escena.scale.width, escena.scale.height);
}

function ponerClima(escena, clima, desde, hasta, movil) {
  const am = escena.luces;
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
    capa(clave, 2, 803, { vx: -170, vy: 760, alfa: 0.62 });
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


// Farol de pie. Cuadro 0 = prendido, 1 = apagado
function texturaPoste(escena) {
  const clave = 'poste_luz';
  if (escena.textures.exists(clave)) return clave;
  const w = 15;
  const h = 38;
  const t = escena.textures.createCanvas(clave, w * 2, h);
  const ctx = t.getContext();
  const p = (n, c, x, y, a, b) => { ctx.fillStyle = c; ctx.fillRect(n * w + x, y, a, b); };
  [0, 1].forEach((n) => {
    const on = n === 0;
    p(n, '#12101e', 5, 12, 5, 26); p(n, '#12101e', 3, 34, 9, 4);       // borde del palo y la base
    p(n, '#4b4a68', 6, 12, 3, 24); p(n, '#7d7ba0', 6, 12, 1, 24); p(n, '#4b4a68', 4, 35, 7, 2);
    p(n, '#12101e', 2, 2, 11, 11); p(n, '#12101e', 4, 0, 7, 3);        // farol
    p(n, on ? '#ffd98a' : '#3a3850', 3, 4, 9, 8); p(n, on ? '#fff6d8' : '#4b4a68', 5, 5, 5, 6);
    p(n, on ? '#c98a3c' : '#2c2a40', 7, 4, 1, 8); p(n, '#4b4a68', 4, 1, 7, 2);
    t.add(n, 0, n * w, 0, w, h);
  });
  t.refresh();
  return clave;
}

function texturaVineta(escena) {
  const clave = 'vineta';
  if (escena.textures.exists(clave)) return clave;
  const w = 96;
  const h = 54;
  const t = escena.textures.createCanvas(clave, w, h);
  const ctx = t.getContext();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)) - 0.72;
      if (d <= 0) continue;
      ctx.fillStyle = 'rgba(4,5,18,' + Math.min(0.55, d * 0.85).toFixed(3) + ')';
      ctx.fillRect(x, y, 1, 1);
    }
  }
  t.refresh();
  t.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return clave;
}

// Borde iluminado de un personaje, un cuadro por cada cuadro del dibujo. lado: 'izq' o 'der'
function texturaBrillo(escena, clave, lado) {
  const nueva = 'brillo_' + lado + '_' + clave;
  if (escena.textures.exists(nueva)) return nueva;
  const original = escena.textures.get(clave);
  const fuente = original.getSourceImage();
  if (!fuente.getContext) return null;
  const W = fuente.width;
  const H = fuente.height;
  const d = fuente.getContext('2d').getImageData(0, 0, W, H).data;
  const t = escena.textures.createCanvas(nueva, W, H);
  const ctx = t.getContext();
  const imagen = ctx.createImageData(W, H);
  const s = lado === 'izq' ? -1 : 1;
  original.getFrameNames().forEach((n) => {
    const f = original.get(n);
    const lleno = (x, y) => x >= 0 && y >= 0 && x < f.cutWidth && y < f.cutHeight && d[((f.cutY + y) * W + f.cutX + x) * 4 + 3] > 200;
    for (let y = 0; y < f.cutHeight; y++) {
      for (let x = 0; x < f.cutWidth; x++) {
        if (!lleno(x, y)) continue;
        // el primer píxel es el contorno oscuro: el brillo va en los dos siguientes
        let a = 0;
        if (!lleno(x + s, y) || !lleno(x, y - 1) || (f.cutWidth >= 96 && !lleno(x, y + 1))) a = 0; // en los perros grandes, tampoco puntos sueltos bajo las patas
        else if (!lleno(x + s * 2, y) || !lleno(x + s, y - 1)) a = 235;
        else if (!lleno(x + s * 3, y) || !lleno(x + s * 2, y - 2)) a = 120;
        else if (!lleno(x + s * 5, y - 1)) a = 45;
        if (!a) continue;
        const k = ((f.cutY + y) * W + f.cutX + x) * 4;
        imagen.data[k] = imagen.data[k + 1] = imagen.data[k + 2] = 255;
        imagen.data[k + 3] = a;
      }
    }
    t.add(n, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
  });
  ctx.putImageData(imagen, 0, 0);
  t.refresh();
  return nueva;
}

// ---------------- Charcos ----------------

const CHARCO_FORMAS = [];
function formasDeCharco() {
  if (CHARCO_FORMAS.length) return CHARCO_FORMAS;
  const azar = azarV2(5);
  for (let k = 0; k < 5; k++) {
    const w = 28 + Math.floor(azar() * 28);
    const h = Math.round(w * (0.36 + azar() * 0.12));
    const f = [azar() * 6, azar() * 6, azar() * 6];
    const filas = []; // de cada fila: [desde, cuántos]
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5 - h / 2) / (h / 2);
      const medio = Math.sqrt(Math.max(0, 1 - v * v)) * w / 2;
      const a = Math.round(w / 2 - medio * (0.82 + 0.18 * Math.sin(v * 3 + f[0]) + 0.05 * Math.sin(v * 9 + f[1])));
      const b = Math.round(w / 2 + medio * (0.82 + 0.18 * Math.sin(v * 2.4 + f[2])));
      filas.push([Math.max(0, a), Math.max(0, b - Math.max(0, a))]);
    }
    CHARCO_FORMAS.push({ w, h, filas });
  }
  return CHARCO_FORMAS;
}

function crearCharcos(escena, cuantos, movil) {
  const lu = escena.luces;
  const formas = formasDeCharco();
  formas.forEach((f, i) => {
    const clave = 'charco_' + i;
    if (escena.textures.exists(clave)) return;
    const t = escena.textures.createCanvas(clave, f.w + 2, f.h + 2);
    const ctx = t.getContext();
    f.filas.forEach(([x, n], y) => {
      if (n <= 0) return;
      ctx.fillStyle = 'rgba(170,200,250,0.2)';
      ctx.fillRect(x, y, n + 2, 3);                                  // orilla que brilla
    });
    f.filas.forEach(([x, n], y) => {
      if (n <= 0) return;
      ctx.clearRect(x + 1, y + 1, n, 1);
      ctx.fillStyle = y < f.h * 0.3 ? 'rgba(26,36,78,0.82)' : 'rgba(16,24,58,0.82)';
      ctx.fillRect(x + 1, y + 1, n, 1);
    });
    t.refresh();
  });
  // Siempre en los mismos lugares para cada mapa
  const azar = azarV2(77 + escena.mapaId.length);
  const c = escena.plaza.pileta;
  const p0 = escena.plaza.inicio;
  for (let i = 0, intentos = 0; i < cuantos && intentos < cuantos * 6; intentos++) {
    const k = Math.floor(azar() * formas.length);
    // los primeros, cerca de donde se empieza
    const x = i < 6 ? p0.x + (azar() - 0.5) * 900 : 120 + azar() * (CONFIG.MAPA_ANCHO - 240);
    const y = i < 6 ? p0.y + (azar() - 0.5) * 560 : 120 + azar() * (CONFIG.MAPA_ALTO - 240);
    if (lu.charcos.some((q) => Math.abs(q.x - x) < 150 && Math.abs(q.y - y) < 70)) continue; // no se enciman
    if (!escena.plaza.libre(x, y, 46)) continue;
    if (c && Math.hypot(x - c.x, y - c.y) < CONFIG.PILETA_RADIO + 110) continue;
    const f = formas[k];
    const E = escena.plaza.escala || ESCALA_PIXEL;
    escena.add.image(x, y, 'charco_' + k).setScale(E).setDepth(1.6);
    lu.charcos.push({ x, y, k, mw: f.w * E / 2, mh: f.h * E / 2 });
    i++;
  }
  if (movil || lu.charcos.length === 0) return;
  // Los reflejos se dibujan solo dentro de los charcos (plantilla)
  lu.plantilla = escena.make.graphics({ add: false });
  lu.contReflejos = escena.add.container(0, 0).setDepth(1.7).setMask(lu.plantilla.createGeometryMask());
  for (let i = 0; i < CONFIG.LUCES.REFLEJOS_MAX; i++) {
    const r = escena.add.image(0, 0, 'pixel_luz').setVisible(false);
    lu.reflejos.push(r);
    lu.contReflejos.add(r);
  }
  for (let i = 0; i < 6; i++) {
    const r = escena.add.image(0, 0, 'halo_farol').setBlendMode(Phaser.BlendModes.ADD).setTint(lu.color).setVisible(false);
    lu.rayas.push(r);
    lu.contReflejos.add(r);
  }
  lu.vistos = '';
}

// ---------------- Golpes que iluminan ----------------

function destelloDeLuz(escena, x, y, fuerza, color) {
  const lu = escena.luces;
  if (!lu) return;
  const d = lu.destellos[lu.turnoDestello];
  lu.turnoDestello = (lu.turnoDestello + 1) % lu.destellos.length;
  d.ms = 170;
  d.fuerza = fuerza;
  d.img.setPosition(x, y).setTint(color).setVisible(true);
}

// ---------------- Cada cuadro ----------------

// v0.76: los bordes iluminados de cada enemigo se dibujan de a uno al empezar la partida.
// Antes se hacían cuando aparecía el primero de cada tipo, y el juego se trababa un instante.
function prepararBrillos(escena, lu, delta) {
  if (lu.pendientes && lu.pendientes.length === 0) return;
  if (!lu.pendientes) {
    lu.pendientes = [];
    lu.esperaBrillo = 0;
    new Set(Object.values(CONFIG.ENEMIGOS).map((c) => c.SPRITE)).forEach((clave) => {
      if (!clave || !escena.textures.exists(clave)) return;
      ['izq', 'der'].forEach((lado) => { if (!escena.textures.exists('brillo_' + lado + '_' + clave)) lu.pendientes.push([clave, lado]); });
    });
  }
  lu.esperaBrillo -= delta;
  if (lu.esperaBrillo > 0 || lu.pendientes.length === 0) return;
  lu.esperaBrillo = 250;
  const [clave, lado] = lu.pendientes.shift();
  texturaBrillo(escena, clave, lado);
}

function actualizarLuces(escena, delta) {
  const lu = escena.luces;
  if (!lu) return;
  prepararBrillos(escena, lu, delta);
  const C = CONFIG.LUCES;
  const v = escena.cameras.main.worldView;
  const ahora = escena.tiempoSobrevivido;
  const noche = CONFIG.OSCURIDAD > 0 ? Phaser.Math.Clamp(escena.nivelOscuridad() / CONFIG.OSCURIDAD, 0, 1) : 0;

  // Faroles que se ven y están prendidos
  const M = C.ALCANCE;
  const cerca = [];
  escena.plaza.faroles.forEach((f, i) => {
    if (f.poste) f.poste.setFrame(f.bajo || noche < 0.05 ? 1 : 0);
    if (f.bajo || f.x < v.x - M || f.y < v.y - M || f.x > v.right + M || f.y > v.bottom + M) return;
    cerca.push(f);
    f.titila = 1 + Math.sin(ahora / 420 + i * 2.1) * 0.05;
  });
  // v0.76: ampolletas y letreros prendidos (Feria): se apagan al amanecer
  if (escena.plaza.brillos && lu.nocheBrillos !== noche) { lu.nocheBrillos = noche; escena.plaza.brillos.forEach((b) => b.setAlpha(noche)); }
  for (let i = 0; i < lu.halos.length; i++) {
    const f = cerca[i];
    lu.halos[i].setVisible(!!f);
    lu.focos[i].setVisible(!!f && lu.conPostes);
    if (!f) continue;
    lu.halos[i].setTint(f.color || lu.color).setPosition(f.x, f.y).setScale(C.HALO_ESCALA, C.HALO_ESCALA * 0.8).setAlpha(C.HALO_ALFA * noche * f.titila);
    if (lu.conPostes) lu.focos[i].setPosition(f.x, f.y - 92).setScale(2.1).setAlpha(0.75 * noche * f.titila);
  }

  lu.cerca = cerca;
  lu.noche = noche;
  if (lu.plantilla) {
    // La plantilla se redibuja solo cuando cambian los charcos que se ven
    const vis = lu.charcos.filter((c) => c.x + c.mw > v.x && c.x - c.mw < v.right && c.y + c.mh > v.y && c.y - c.mh < v.bottom);
    const id = vis.map((c) => c.x | 0).join();
    if (id !== lu.vistos) {
      lu.vistos = id;
      const g = lu.plantilla;
      const E = escena.plaza.escala || ESCALA_PIXEL;
      g.clear();
      g.fillStyle(0xffffff, 1);
      vis.forEach((c) => CHARCO_FORMAS[c.k].filas.forEach(([x, w], y) => { if (w > 0) g.fillRect(c.x - c.mw + x * E, c.y - c.mh + y * E, w * E, E); }));
    }
    lu.charcosVisibles = vis;
    // Los faroles se alargan en el agua
    lu.rayas.forEach((q, i) => {
      const f = cerca[i];
      q.setVisible(!!f && vis.length > 0);
      if (f) q.setPosition(f.x + Math.sin(ahora / 300 + i) * 2, f.y + 120).setScale(0.55, 4.2).setAlpha(0.65 * noche);
    });
  }

  lu.destellos.forEach((d) => {
    if (d.ms <= 0) return;
    d.ms -= delta;
    if (d.ms <= 0) { d.img.setVisible(false); return; }
    const t = d.ms / 170;
    d.img.setScale((2.2 + (1 - t) * 1.6) * d.fuerza).setAlpha(t * 0.6 * Math.min(1, d.fuerza));
  });
  actualizarClima(escena, delta, v, ahora);
}

// Lo llama la escena después de mover todo (postupdate)
function iluminarPersonajes(escena) {
  const lu = escena.luces;
  if (!lu || !lu.cerca) return;
  const C = CONFIG.LUCES;
  const M = C.ALCANCE;
  const v = escena.cameras.main.worldView;
  const cerca = lu.cerca;
  const noche = lu.noche;
  // Sombra y borde iluminado de cada personaje que se ve
  let n = 0;
  let r = 0;
  const calma = 1 - 0.55 * ruidoVisual(escena); // v0.76: con la pantalla llena, menos bordes iluminados (src/claridad.js)
  const personaje = (p) => {
    if (n >= lu.sombras.length || !p.active || !p.visible) return;
    if (p.x < v.x - 60 || p.y < v.y - 60 || p.x > v.right + 60 || p.y > v.bottom + 60) return;
    const alto = p.displayHeight;
    const pies = p.y + alto * 0.44;
    let mejor = null;
    let dm = M;
    for (let i = 0; i < cerca.length; i++) {
      const d = Math.hypot(cerca[i].x - p.x, cerca[i].y - pies);
      if (d < dm) { dm = d; mejor = cerca[i]; }
    }
    const fuerza = mejor ? (1 - dm / M) * noche : 0;
    const s = lu.sombras[n];
    const b = lu.brillos[n];
    n++;
    if (fuerza > 0.03) {
      const dx = p.x - mejor.x;
      const dy = (pies - mejor.y) * 1.25;
      const largo = Phaser.Math.Clamp(0.45 + dm / 260, 0.45, 1.25);
      s.setTexture(p.texture.key, p.frame.name).setTintFill(0x04040e).setOrigin(0.5, 0.94).setFlipX(p.flipX)
        .setPosition(p.x, pies).setRotation(Math.atan2(dy, dx) + Math.PI / 2)
        .setScale(p.scaleX * 0.92, p.scaleY * largo).setAlpha(Math.min(C.SOMBRA_ALFA, fuerza * 0.9)).setVisible(true);
      const derecha = mejor.x > p.x;
      const clave = texturaBrillo(escena, p.texture.key, derecha !== p.flipX ? 'der' : 'izq');
      b.setVisible(!!clave);
      if (clave) {
        b.setTexture(clave, p.frame.name).setFlipX(p.flipX).setPosition(p.x, p.y).setScale(p.scaleX, p.scaleY).setRotation(p.rotation)
          .setTint(lu.color).setDepth(p.depth + 0.000001).setAlpha(Math.min(1, fuerza * C.BRILLO_ALFA) * p.alpha * (p.apagado ? 0.25 : p.cfg ? calma : 1));
      }
    } else {
      s.setVisible(false);
      b.setVisible(false);
    }
    if (r < lu.reflejos.length && enCharco(lu, p.x, pies)) {
      lu.reflejos[r++].setTexture(p.texture.key, p.frame.name).setOrigin(0.5, 0.06).setFlipX(p.flipX).setFlipY(true)
        .setPosition(p.x, pies - 2).setScale(p.scaleX, p.scaleY * 0.85).setTint(0xaebcff).setAlpha(0.5).setVisible(true);
    }
  };
  escena.perrosEnJuego().forEach(personaje);
  escena.enemigos.getChildren().forEach(personaje);
  for (let i = n; i < lu.sombras.length; i++) { lu.sombras[i].setVisible(false); lu.brillos[i].setVisible(false); }
  for (let i = r; i < lu.reflejos.length; i++) lu.reflejos[i].setVisible(false);
}

function enCharco(lu, x, y) {
  const L = lu.charcosVisibles;
  if (!L) return false;
  for (let i = 0; i < L.length; i++) if (Math.abs(L[i].x - x) < L[i].mw + 30 && Math.abs(L[i].y - y) < L[i].mh + 60) return true;
  return false;
}

function actualizarClima(escena, delta, v, ahora) {
  const am = escena.luces;
  if (am.capas.length === 0) return;
  const C = CONFIG.LUCES.CLIMA;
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
