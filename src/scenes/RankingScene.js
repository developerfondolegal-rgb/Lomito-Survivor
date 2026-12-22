// Ranking online (botón "Ranking" o tecla L del menú): los tres primeros en el podio de cajones de feria,
// el resto en la lista y tu puesto siempre a la vista. Los datos vienen de Supabase (src/online.js).
//  - Arriba se elige el lugar (o el desafío del día) y sobre la lista, el perro.
//  - Lugares y desafío necesitan supabase/migraciones/005_ranking_mapas.sql. Sin ella no se muestran
//    y queda el ranking general y por perro, como siempre.
//  - Sin internet o con doble clic: tus mejores noches guardadas en este equipo.
//
// Teclado: ← → lugar · Q E (o 1 a 9) perro · ↑ ↓ lista · Enter botón principal · R actualizar · Esc o L volver
// Mouse y táctil: todo se toca; la lista se mueve con la rueda o arrastrando.

const RK = {
  FILA: 29, VISIBLES: 8,        // alto de cada fila y cuántas caben
  CAJON: 38,                    // alto de cada cajón del podio (19 px de dibujo x 2)
  PISO: 398                     // donde se apoyan los cajones
};
// Lo último que se miró (al volver del menú sigue ahí)
const RANKING_VISTO = { lugar: 0, raza: 0, ayer: false };

class RankingScene extends Phaser.Scene {
  constructor() {
    super('RankingScene');
  }

  // dia: true = abre en la tabla del desafío de hoy (viene de DiarioScene)
  init(datos) {
    this.pedirDia = !!(datos && datos.dia);
  }

  create() {
    musicaMenu(this);
    const w = this.scale.width;
    const h = this.scale.height;
    const e = this.e = margenExtra();
    crearSprites(this);
    crearSpritesRazas(this);
    crearIconosRanking(this);
    this.anims.resumeAll();

    this.razas = [null].concat(razasJugables().map((r) => r.id));
    this.guardado = {};   // respuestas ya vistas: { clave del filtro: { cuando, r } }
    this.pedido = 0;      // para ignorar respuestas viejas si cambias de filtro rápido
    this.desde = 0;       // primera fila que se ve en la lista
    this.fondoActual = null;
    this.arrastre = null;
    this.principal = null;
    this.r = null;
    this.capaFondo = [];
    this.capaLeyenda = [];
    this.capaFiltros = [];
    this.capaPodio = [];
    this.capaLista = [];
    this.capaBotones = [];
    this.perros = [];

    this.x0 = 30 + e;
    this.ancho = 422 - (e ? 16 : 0);
    this.px = w - 30 - e - this.ancho;
    this.py = 74 + e / 2;
    this.anchoPodio = this.px - 16 - this.x0;
    this.yBotones = h - 48 - e / 2;

    tituloNoche(this, this.x0, 18 + e / 2, 'Ranking', 30);

    const teclado = this.input.keyboard;
    const en = (teclas, f) => teclas.forEach((k) => teclado.on('keydown-' + k, f));
    en(['ESC', 'L'], (ev) => { if (!ev.repeat) this.scene.start('MenuScene'); });
    en(['ENTER', 'SPACE'], (ev) => { if (!ev.repeat && this.principal) this.principal(); });
    if (!onlineDisponible()) {
      this.lugares = [{ id: null }];
      leyendaTeclas(this, [['Enter', 'Jugar'], ['Esc', 'Volver']]);
      this.dibujarSinConexion();
      return;
    }

    en(['LEFT', 'A'], () => (this.lugares.length > 1 ? this.cambiarLugar(this.lugar - 1) : this.cambiarRaza(this.raza - 1)));
    en(['RIGHT', 'D'], () => (this.lugares.length > 1 ? this.cambiarLugar(this.lugar + 1) : this.cambiarRaza(this.raza + 1)));
    en(['Q'], () => this.cambiarRaza(this.raza - 1));
    en(['E'], () => this.cambiarRaza(this.raza + 1));
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'].forEach((k, i) => en([k], () => this.cambiarRaza(i, true)));
    en(['UP', 'W'], () => this.moverLista(-1));
    en(['DOWN', 'S'], () => this.moverLista(1));
    en(['PAGE_UP'], () => this.moverLista(-RK.VISIBLES));
    en(['PAGE_DOWN'], () => this.moverLista(RK.VISIBLES));
    en(['R'], (ev) => { if (!ev.repeat) this.cargar(true); });
    this.input.on('wheel', (p, o, dx, dy) => { if (Math.abs(dy) > 1) this.moverLista(dy > 0 ? 2 : -2); });
    this.input.on('pointerdown', (p) => { this.arrastre = this.enLista(p) ? { y: p.y, desde: this.desde } : null; });
    this.input.on('pointermove', (p) => {
      if (this.arrastre && p.isDown) this.moverLista(this.arrastre.desde + Math.round((this.arrastre.y - p.y) / RK.FILA) - this.desde);
    });

    // Lugares: general, uno por mapa y el desafío del día (solo si la base de datos los tiene)
    this.armarLugares(ONLINE.porLugar === true);
    this.dibujarFiltros();
    this.cargar();
    this.buscarLugares();
    // Si cambia la sesión o el apodo, se vuelve a pedir (para tu puesto)
    let antes = this.quienSoy();
    const desuscribir = alCambiarOnline(() => {
      if (antes === this.quienSoy()) return;
      antes = this.quienSoy();
      this.cargar(true);
    });
    this.events.once('shutdown', desuscribir);
  }

  quienSoy() {
    return (ONLINE.usuario ? ONLINE.usuario.id : '') + '/' + (ONLINE.apodo || '') + '/' + ONLINE.apodoCargado;
  }

  // ---------------- Filtros ----------------

  // ¿La base de datos ya tiene las tablas por lugar? Si aparecen, se muestran
  buscarLugares() {
    if (this.lugares.length > 1) return;
    revisarRankingPorLugar().then((hay) => {
      if (!hay || !this.sys.isActive() || this.lugares.length > 1) return;
      this.armarLugares(true);
      this.dibujarFiltros();
      if (this.lugar) this.cargar(); // si es el general, ya se está pidiendo
    });
  }

  armarLugares(completo) {
    this.lugares = [{ id: null, nombre: 'General' }];
    if (completo) {
      listaMapas().forEach((m) => this.lugares.push({ id: m.id, nombre: nombreCortoMapa(m.id) }));
      this.lugares.push({ id: 'dia', nombre: 'Desafío del día' });
    }
    this.lugar = this.pedirDia && completo ? this.lugares.length - 1 : Math.min(RANKING_VISTO.lugar, this.lugares.length - 1);
    this.raza = Math.min(RANKING_VISTO.raza, this.razas.length - 1);
    this.ayer = !this.pedirDia && RANKING_VISTO.ayer;
  }

  get esDia() {
    return this.lugares[this.lugar].id === 'dia';
  }

  // El desafío que se está mirando (hoy o ayer)
  get desafio() {
    return desafioDelDia(this.ayer ? diaAnterior(hoyDiario()) : hoyDiario());
  }

  get filtro() {
    if (this.esDia) return filtroDiario(this.desafio);
    return { mapa: this.lugares[this.lugar].id, raza: this.razas[this.raza] };
  }

  cambiarLugar(i) {
    const n = this.lugares.length;
    const nuevo = ((i % n) + n) % n;
    if (nuevo === this.lugar) return;
    this.lugar = nuevo;
    this.alFiltrar();
  }

  // En el desafío del día no se elige perro (es el mismo para todos): cambia entre hoy y ayer
  cambiarRaza(i, directo) {
    const n = this.esDia ? 2 : this.razas.length;
    if (directo && i >= n) return;
    const nuevo = ((i % n) + n) % n;
    if (this.esDia) {
      const ayer = directo ? i === 1 : !this.ayer;
      if (ayer === this.ayer) return;
      this.ayer = ayer;
    } else {
      if (nuevo === this.raza) return;
      this.raza = nuevo;
    }
    this.alFiltrar();
  }

  alFiltrar() {
    Object.assign(RANKING_VISTO, { lugar: this.lugar, raza: this.raza, ayer: this.ayer });
    sonidoCartaV2(this, 'hover');
    this.dibujarFiltros();
    this.cargar();
  }

  vaciar(nombre) {
    this[nombre].forEach((o) => o.destroy());
    this[nombre] = [];
    return (o) => { this[nombre].push(o); return o; };
  }

  // Texto en una capa. anchoMax: si no cabe, se angosta
  escribir(poner, x, y, t, tam, color, ox, anchoMax, extra) {
    const o = poner(this.add.text(x, y, t, { fontFamily: FUENTE, fontSize: tam + 'px', color, lineSpacing: -3, ...extra })).setOrigin(ox || 0, 0.5);
    if (anchoMax && o.width > anchoMax) o.setScale(anchoMax / o.width, 1);
    return o;
  }

  // Botón de filtro. El elegido lleva borde y letra ámbar; el relleno ámbar queda solo para el botón principal
  fichaFiltro(poner, x, y, ancho, alto, elegido, alTocar) {
    const g = poner(this.add.graphics());
    const pintar = (encima) => {
      g.clear();
      g.fillStyle(NOCHE_UI.tinta, 1).fillRect(x - 2, y - 2, ancho + 4, alto + 4);
      g.fillStyle(elegido || encima ? NOCHE_UI.ambar : NOCHE_UI.borde, 1).fillRect(x, y, ancho, alto);
      g.fillStyle(elegido ? 0x3a2412 : encima ? NOCHE_UI.panelClaro : NOCHE_UI.panel, 1).fillRect(x + (elegido ? 3 : 2), y + (elegido ? 3 : 2), ancho - (elegido ? 6 : 4), alto - (elegido ? 6 : 4));
    };
    pintar(false);
    const zona = poner(this.add.zone(x + ancho / 2, y + alto / 2, ancho + 6, alto + 6)).setInteractive({ useHandCursor: true });
    zona.on('pointerdown', alTocar);
    if (!modoTactil()) zona.on('pointerover', () => pintar(true)).on('pointerout', () => pintar(false));
  }

  dibujarFiltros() {
    this.dibujarFondo();
    const poner = this.vaciar('capaFiltros');
    const g = poner(this.add.graphics());
    const e = this.e;
    const conLugares = this.lugares.length > 1;
    this.vaciar('capaLeyenda');
    this.capaLeyenda = leyendaTeclas(this, [conLugares && ['← →', 'Lugar'], ['Q E', this.esDia ? 'Hoy o ayer' : 'Perro'], ['↑ ↓', 'Lista'], ['Esc', 'Volver']].filter(Boolean));

    // Arriba: lugares
    if (conLugares) {
      const xf = this.scale.width - 30 - e;
      const textos = this.lugares.map((l, i) => poner(this.add.text(0, 36 + e / 2, l.nombre, {
        fontFamily: FUENTE_TITULO, fontSize: '14px', color: i === this.lugar ? NOCHE_UI.titulo : NOCHE_UI.texto
      })).setOrigin(0.5).setDepth(1));
      let x = xf - textos.reduce((s, t) => s + t.width + 24, 0) - (textos.length - 1) * 8;
      textos.forEach((t, i) => {
        const ancho = t.width + 24;
        t.setX(x + ancho / 2);
        this.fichaFiltro(poner, Math.round(x), 18 + e / 2, ancho, 38, i === this.lugar, () => this.cambiarLugar(i));
        x += ancho + 8;
      });
    } else {
      this.escribir(poner, this.scale.width - 30 - e, 38 + e / 2, 'Las mejores noches de todo el barrio', 16, NOCHE_UI.suave, 1);
    }

    // Qué significan el sol y la corona
    const yl = this.yBotones - 2;
    let xl = this.x0 + 8;
    [['rk_sol', 'Vio el amanecer'], ['rk_corona', 'Derrotó al jefe']].forEach(([icono, t]) => {
      poner(this.add.image(xl + 6, yl, icono).setScale(2));
      const o = this.escribir(poner, xl + 22, yl, t, 13, NOCHE_UI.suave);
      xl += o.width + 46;
    });

    // Panel de la derecha
    const { px, py, ancho } = this;
    panelNoche(g, px, py, ancho, 448 + e / 2 - py, false, 0.94);
    const xi = px + 12;
    const ai = ancho - 24;
    if (this.esDia) {
      ['Hoy', 'Ayer'].forEach((n, i) => {
        const elegido = this.ayer === (i === 1);
        this.fichaFiltro(poner, xi + i * 74, py + 11, 66, 40, elegido, () => this.cambiarRaza(i, true));
        poner(this.add.text(xi + i * 74 + 33, py + 30, n, { fontFamily: FUENTE_TITULO, fontSize: '14px', color: elegido ? NOCHE_UI.titulo : NOCHE_UI.texto })).setOrigin(0.5);
      });
      const d = this.desafio;
      const xt = xi + 160;
      this.escribir(poner, xt, py + 21, nombreRazaRanking(d.raza) + ' en ' + buscarMapa(d.mapaDelDia).lugar, 17, NOCHE_UI.titulo, 0, ai - 160);
      this.escribir(poner, xt, py + 42, d.reglas.map((r) => r.nombre).join(' y '), 14, NOCHE_UI.suave, 0, ai - 160);
    } else {
      const lado = Math.min(44, Math.floor((ai - 66 - (this.razas.length - 1) * 6) / (this.razas.length - 1)));
      this.razas.forEach((id, i) => {
        const elegido = i === this.raza;
        const x = i === 0 ? xi : xi + 66 + 6 + (i - 1) * (lado + 6);
        this.fichaFiltro(poner, x, py + 11, i === 0 ? 66 : lado, 40, elegido, () => this.cambiarRaza(i, true));
        if (!id) {
          poner(this.add.text(x + 33, py + 30, 'Todos', { fontFamily: FUENTE_TITULO, fontSize: '13px', color: elegido ? NOCHE_UI.titulo : NOCHE_UI.texto })).setOrigin(0.5);
          return;
        }
        this.caraPerro(poner, x + lado / 2, py + 31, id, 38);
      });
    }
  }

  // Perro chico y quieto (sin animación, para no gastar)
  caraPerro(poner, x, y, id, alto) {
    const clave = claveSpriteRaza(id) || claveSpriteRaza('quiltro');
    const s = poner(this.add.image(x, y, clave, 0));
    return s.setScale(alto / s.height);
  }

  // ---------------- Fondo y podio ----------------

  dibujarFondo() {
    const lugar = this.lugares[this.lugar].id;
    const nombre = !lugar ? 'barrio' : lugar === 'dia' ? this.desafio.mapaDelDia : lugar;
    if (nombre === this.fondoActual) return;
    this.fondoActual = nombre;
    const poner = this.vaciar('capaFondo');
    const w = this.scale.width;
    const f = fondoNoche(this, nombre, 0.42);
    if (f) {
      poner(f);
      this.tweens.add({ targets: f.setAlpha(0.2), alpha: 1, duration: 260 });
    }
    // Farol sobre el primer lugar
    const cx = this.xPodio(0);
    const luz = poner(this.add.graphics().setDepth(-12));
    const c = NOCHE_UI.tinta;
    luz.fillGradientStyle(c, c, c, c, 0.85, 0.85, 0, 0).fillRect(0, 0, w, 120);
    luz.fillGradientStyle(c, c, c, c, 0, 0, 0.9, 0.9).fillRect(0, 330, w, this.scale.height - 330);
    [[150, 0.06], [104, 0.08], [60, 0.09]].forEach(([r, a]) => luz.fillStyle(0xffcf8a, a).fillTriangle(cx, -40, cx - r, RK.PISO, cx + r, RK.PISO));
    this.dibujarGuirnalda(poner);
  }

  // Luces de fonda colgadas sobre el podio
  dibujarGuirnalda(poner) {
    const g = poner(this.add.graphics().setDepth(-11));
    const y0 = 84 + this.e / 2;
    const tramos = 3;
    const largo = this.anchoPodio / tramos;
    const yCuerda = (x) => { const t = (x % largo) / largo; return y0 + 22 * 4 * t * (1 - t); };
    for (let x = 0; x <= this.anchoPodio; x += 2) g.fillStyle(0x05060f, 1).fillRect(this.x0 + x, Math.round(yCuerda(x) / 2) * 2, 2, 2);
    const colores = [0xffd27a, 0xff8f5a, 0xffd27a, 0x8fd6ff];
    for (let i = 0; i < 15; i++) {
      const x = (i + 0.5) * this.anchoPodio / 15;
      const xx = Math.round((this.x0 + x) / 2) * 2;
      const y = Math.round(yCuerda(x) / 2) * 2 + 2;
      const color = colores[i % colores.length];
      g.fillStyle(0x05060f, 1).fillRect(xx - 2, y, 4, 4);
      g.fillStyle(color, 1).fillRect(xx - 4, y + 4, 8, 6).fillRect(xx - 2, y + 10, 4, 2);
      g.fillStyle(0xffffff, 0.7).fillRect(xx - 2, y + 4, 2, 2);
      const halo = poner(this.add.image(xx, y + 6, texturaHalo(this)).setTint(color).setBlendMode(Phaser.BlendModes.ADD).setDepth(-11));
      halo.setScale(70 / halo.width).setAlpha(0.32);
      if (i % 5 === 2) this.tweens.add({ targets: halo, alpha: 0.14, duration: 1100 + i * 90, yoyo: true, repeat: -1 });
    }
  }

  // Centro de cada puesto (0 = primero): segundo, primero, tercero
  xPodio(i) {
    return Math.round(this.x0 + this.anchoPodio * [0.5, 0.167, 0.833][i]);
  }

  // filas = null: todavía cargando
  dibujarPodio(filas, sinNombres) {
    this.perros.forEach((p) => p.destruir());
    this.perros = [];
    const poner = this.vaciar('capaPodio');
    const g = poner(this.add.graphics());
    const general = !this.esDia && !this.lugares[this.lugar].id;
    const yo = ONLINE.usuario && ONLINE.usuario.id;
    [1, 2, 0].forEach((i) => {
      const x = this.xPodio(i);
      const cajones = 3 - i;
      const arriba = RK.PISO - cajones * RK.CAJON;
      g.fillStyle(0x05060f, 0.55).fillEllipse(x, RK.PISO + 2, 158, 16);
      for (let k = 0; k < cajones; k++) {
        poner(this.add.image(x + (k % 2 ? 2 : -2) * (cajones > 1 ? 1 : 0), RK.PISO - k * RK.CAJON, 'rk_cajon', (i + k) % 3).setOrigin(0.5, 1).setScale(2));
      }
      poner(this.add.image(x, RK.PISO - (cajones - 1) * RK.CAJON - RK.CAJON / 2 + 3, 'rk_cartel').setScale(2));
      poner(this.add.text(x, RK.PISO - (cajones - 1) * RK.CAJON - RK.CAJON / 2 + 1, String(i + 1), {
        fontFamily: FUENTE_TITULO, fontSize: '20px', color: ['#8a3a08', '#39456b', '#6b3417'][i]
      })).setOrigin(0.5);

      const f = filas && filas[i];
      const escala = i ? 3.3 : 4.1;
      if (!f) { // puesto libre
        const s = poner(dibujarPerro(this, x, arriba + 5, 'quiltro'));
        s.setOrigin(0.5, 0.95).setScale(escala * 48 / s.height).setTintFill(0x141938).setAlpha(filas ? 0.96 : 0.8);
        s.setFlipX(i === 2).anims.pause();
        if (filas && !sinNombres) {
          const a = this.anchoPodio / 3 - 6;
          panelNoche(g, x - a / 2, 406, a, 60, false, 0.95);
          this.escribir(poner, x, 435, 'Puesto libre', 15, NOCHE_UI.suave, 0.5);
        }
        return;
      }
      const p = perroGrande(this, x, arriba + 5, claveSpriteRaza(f.raza) ? f.raza : 'quiltro', escala);
      if (i === 2) p.sprite.setFlipX(true); // el tercero mira hacia el ganador
      this.perros.push(p);
      const y = p.sprite.y;
      p.sprite.y = y - 22;
      this.tweens.add({ targets: p.sprite, y, duration: 200 + i * 60, ease: 'Bounce.easeOut' });

      // Placa con el nombre y el puntaje
      const ancho = this.anchoPodio / 3 - 6;
      const mia = f.jugador_id === yo;
      panelNoche(g, x - ancho / 2, 406, ancho, 60, i === 0, 0.95);
      this.escribir(poner, x, 418, f.apodo, 15, mia ? '#8dffb0' : i ? NOCHE_UI.texto : NOCHE_UI.titulo, 0.5, ancho - 14);
      const icono = f.amanecer ? 'rk_sol' : f.jefe_derrotado ? 'rk_corona' : null;
      const cifra = this.escribir(poner, x - (icono ? 12 : 0), 436, Number(f.puntaje).toLocaleString('es-CL'), 18, '#ffffff', 0.5);
      if (icono) poner(this.add.image(cifra.x + cifra.width / 2 + 15, 435, icono).setScale(2));
      const lugar = general && 'mapa' in f ? ', ' + (f.mapa ? nombreCortoMapa(f.mapa).toLowerCase() : 'sin lugar') : '';
      this.escribir(poner, x, 455, f.detalle || formatoTiempo(f.segundos_sobrevividos) + lugar, 13, NOCHE_UI.suave, 0.5, ancho - 14);
    });
  }

  // ---------------- Cargar ----------------

  cargar(denuevo) {
    const f = this.filtro;
    const clave = this.quienSoy() + JSON.stringify(f);
    const visto = this.guardado[clave];
    const pedido = ++this.pedido;
    this.desde = 0;
    if (visto && !denuevo && Date.now() - visto.cuando < CONFIG.ONLINE.RANKING_MEMORIA_MS) { this.mostrar(visto.r); return; }
    if (denuevo) this.buscarLugares();
    this.r = null;
    this.dibujarPodio(null);
    this.dibujarLista('cargando');
    this.dibujarBotones();
    cargarRanking(f).then((r) => {
      this.guardado[clave] = { cuando: Date.now(), r };
      if (pedido === this.pedido && this.sys.isActive()) this.mostrar(r);
    }).catch((err) => {
      if (pedido !== this.pedido || !this.sys.isActive()) return;
      console.warn('Ranking:', err);
      this.dibujarPodio(null);
      this.dibujarLista('error', err.message);
      this.dibujarBotones('error');
    });
  }

  mostrar(r) {
    this.r = r;
    this.dibujarPodio(r.filas);
    this.dibujarLista();
    this.dibujarBotones();
  }

  // ---------------- Lista (del cuarto en adelante) ----------------

  enLista(p) {
    return p.x > this.px && p.x < this.px + this.ancho && p.y > this.py + 60 && p.y < this.py + 80 + RK.VISIBLES * RK.FILA;
  }

  moverLista(pasos) {
    if (!this.r) return;
    const tope = Math.max(0, this.r.filas.length - 3 - RK.VISIBLES);
    const nuevo = Phaser.Math.Clamp(this.desde + pasos, 0, tope);
    if (nuevo === this.desde) return;
    this.desde = nuevo;
    this.dibujarLista();
  }

  dibujarLista(estado, detalle) {
    const poner = this.vaciar('capaLista');
    const g = poner(this.add.graphics());
    const { px, ancho } = this;
    const xi = px + 12;
    const xf = px + ancho - 12;
    const yTitulo = this.py + 65;
    const y0 = this.py + 78;
    const texto = (...a) => this.escribir(poner, ...a);
    const general = !this.esDia && !this.lugares[this.lugar].id;

    if (estado === 'cargando') {
      texto(xi, yTitulo, 'Buscando en el barrio...', 14, NOCHE_UI.suave);
      for (let i = 0; i < RK.VISIBLES; i++) {
        const y = y0 + i * RK.FILA;
        g.fillStyle(0x1b2148, 1).fillRect(xi, y + 1, xf - xi, RK.FILA - 3);
        g.fillStyle(0x2a3162, 1).fillRect(xi + 10, y + 10, 18, 8).fillRect(xi + 76, y + 10, 70 + (i * 37) % 60, 8).fillRect(xf - 66, y + 10, 56, 8);
      }
      this.tweens.add({ targets: g, alpha: 0.45, duration: 520, yoyo: true, repeat: -1 });
      this.dibujarMiFila(poner, true);
      return;
    }
    if (estado === 'error') {
      this.mensajeLista(poner, 'No se pudo cargar', (detalle || 'Algo falló.') + '\nTus puntajes no se pierden: siguen guardados.');
      return;
    }

    const r = this.r;
    const que = this.esDia ? (this.ayer ? 'Ayer' : 'Hoy') + ', ' + textoFechaRanking(this.desafio.dia)
      : (general ? 'Cualquier lugar' : buscarMapa(this.lugares[this.lugar].id).nombre) + (this.razas[this.raza] ? ', solo ' + nombreRazaRanking(this.razas[this.raza]) : '');
    texto(xi, yTitulo, que, 14, NOCHE_UI.suave);
    if (r.total) texto(xf, yTitulo, r.total.toLocaleString('es-CL') + (r.total === 1 ? ' jugador' : ' jugadores'), 14, NOCHE_UI.suave, 1);

    const resto = r.filas.slice(3);
    if (!r.filas.length) {
      const perro = this.razas[this.raza];
      this.mensajeLista(poner, this.esDia ? (this.ayer ? 'Nadie lo jugó' : 'Nadie lo ha jugado todavía') : 'Aquí no ha pasado nadie',
        this.esDia && this.ayer ? 'Ayer el podio quedó vacío.'
          : 'El primer lugar está libre.\n' + (this.esDia ? 'Juega el desafío de hoy y es tuyo.' : 'Sobrevive una noche' + (general ? '' : ' en ' + buscarMapa(this.lugares[this.lugar].id).lugar) +
            (perro ? ' con ' + nombreRazaRanking(perro) : '') + ' y es tuyo.'));
    } else { // puestos que faltan por llenar
      for (let i = resto.length; i < RK.VISIBLES; i++) {
        const y = y0 + i * RK.FILA;
        g.fillStyle(i % 2 ? 0x10142c : 0x141833, 1).fillRect(xi, y + 1, xf - xi, RK.FILA - 3);
        texto(xi + 34, y + RK.FILA / 2 - 1, String(i + 4), 15, '#5a66a0', 1);
        texto(xi + 74, y + RK.FILA / 2 - 1, 'Libre', 14, '#5a66a0');
      }
    }

    const yo = ONLINE.usuario && ONLINE.usuario.id;
    const conBarra = resto.length > RK.VISIBLES;
    const xd = conBarra ? xf - 12 : xf;
    resto.slice(this.desde, this.desde + RK.VISIBLES).forEach((f, i) => {
      const y = y0 + i * RK.FILA;
      const cy = y + RK.FILA / 2 - 1;
      const mia = f.jugador_id === yo;
      g.fillStyle(mia ? 0x5a3a16 : (this.desde + i) % 2 ? 0x141935 : 0x1b2148, 1).fillRect(xi, y + 1, xd - xi, RK.FILA - 3);
      if (mia) g.fillStyle(NOCHE_UI.ambar, 1).fillRect(xi, y + 1, 4, RK.FILA - 3);
      const color = mia ? NOCHE_UI.titulo : NOCHE_UI.texto;
      texto(xi + 34, cy, String(this.desde + i + 4), 15, mia ? color : NOCHE_UI.suave, 1);
      this.caraPerro(poner, xi + 54, cy, f.raza, 28);
      const puntaje = texto(xd - 8, cy, Number(f.puntaje).toLocaleString('es-CL'), 16, mia ? color : '#ffffff', 1);
      const xIcono = xd - 78;
      if (f.amanecer || f.jefe_derrotado) poner(this.add.image(Math.min(xIcono, puntaje.x - puntaje.width - 14), cy, f.amanecer ? 'rk_sol' : 'rk_corona').setScale(2));
      texto(xIcono - 16, cy, formatoTiempo(f.segundos_sobrevividos), 14, NOCHE_UI.suave, 1);
      const conLugar = general && 'mapa' in f;
      const xl = xIcono - 62;
      if (conLugar) texto(xl, cy, f.mapa ? nombreCortoMapa(f.mapa) : 'Sin lugar', 13, f.mapa ? NOCHE_UI.suave : '#7f88b8', 1, 66);
      texto(xi + 74, cy, f.apodo, 16, color, 0, (conLugar ? xl - 70 : xl + 6) - (xi + 74));
    });
    if (conBarra) {
      const alto = RK.VISIBLES * RK.FILA - 3;
      const parte = RK.VISIBLES / resto.length;
      g.fillStyle(0x1b2148, 1).fillRect(xf - 6, y0 + 1, 6, alto);
      g.fillStyle(NOCHE_UI.borde, 1).fillRect(xf - 6, y0 + 1 + (alto * (1 - parte)) * (this.desde / (resto.length - RK.VISIBLES)), 6, Math.max(18, alto * parte));
    }
    this.dibujarMiFila(poner);
  }

  mensajeLista(poner, titulo, t) {
    const x = this.px + this.ancho / 2;
    const y = this.py + 78 + RK.VISIBLES * RK.FILA / 2;
    if (titulo) poner(tituloNoche(this, x, y - 38, titulo, 18)).setOrigin(0.5);
    this.escribir(poner, x, y + (titulo ? 14 : 0), t, 17, NOCHE_UI.texto, 0.5, 0, { align: 'center', wordWrap: { width: this.ancho - 50 } });
  }

  // Tu puesto: siempre abajo del panel, estés donde estés
  dibujarMiFila(poner, cargando) {
    const x = this.px + 12;
    const y = this.py + 78 + RK.VISIBLES * RK.FILA + 5;
    const ancho = this.ancho - 24;
    const alto = 442 + this.e / 2 - y - 4;
    const cy = y + alto / 2;
    const g = poner(this.add.graphics());
    const texto = (...a) => this.escribir(poner, ...a);
    const caja = (borde) => {
      g.fillStyle(borde, 1).fillRect(x, y, ancho, alto);
      g.fillStyle(0x2a1a10, 1).fillRect(x + 2, y + 2, ancho - 4, alto - 4);
    };
    const aviso = (t, borde) => { caja(borde || NOCHE_UI.borde); texto(x + ancho / 2, cy, t, 16, NOCHE_UI.texto, 0.5, ancho - 20); };

    if (!ONLINE.usuario) { aviso(ONLINE.cargando ? 'Revisando tu cuenta...' : 'Entra con Google y tus noches aparecen aquí'); return; }
    if (!ONLINE.apodo) { aviso(ONLINE.apodoCargado ? 'Elige tu apodo y tus noches aparecen aquí' : 'Revisando tu cuenta...'); return; }
    if (cargando) { aviso('Buscando tu puesto...'); return; }
    const r = this.r;
    if (!r.mia) {
      const d = this.esDia && this.desafio;
      if (d && !this.ayer && !desafioReal(d)) aviso('Hoy toca ' + buscarMapa(d.mapaDelDia).lugar + ' y todavía no la abres: juegas por el premio');
      else aviso(d ? (this.ayer ? 'Ayer no jugaste el desafío' : 'Hoy todavía no juegas el desafío') : 'Todavía no tienes una noche en esta tabla');
      return;
    }
    caja(NOCHE_UI.ambar);
    const puesto = poner(this.add.text(x + 12, cy - 1, r.posicion.toLocaleString('es-CL'), { fontFamily: FUENTE_TITULO, fontSize: '20px', color: NOCHE_UI.titulo })).setOrigin(0, 0.5);
    const xp = x + 12 + Math.max(44, puesto.width) + 22;
    this.caraPerro(poner, xp, cy - 1, r.mia.raza, 36);
    const puntaje = texto(x + ancho - 12, cy - 1, Number(r.mia.puntaje).toLocaleString('es-CL'), 20, '#ffffff', 1);
    const xt = xp + 26;
    const cabe = puntaje.x - puntaje.width - 12 - xt;
    texto(xt, cy - 10, ONLINE.apodo, 16, NOCHE_UI.titulo, 0, cabe);
    const falta = r.siguiente ? Math.max(1, r.siguiente.puntaje - r.mia.puntaje + 1) : 0;
    texto(xt, cy + 9, r.posicion === 1 ? 'Nadie te gana. Todavía' : r.siguiente ? 'A ' + falta.toLocaleString('es-CL') + ' de pasar a ' + r.siguiente.apodo : 'Tu mejor noche', 13, NOCHE_UI.texto, 0, cabe);
  }

  // ---------------- Botones ----------------

  dibujarBotones(estado) {
    const poner = this.vaciar('capaBotones');
    const xf = this.scale.width - 30 - this.e;
    const y = this.yBotones - 2;
    const jugar = () => this.scene.start(this.esDia ? 'DiarioScene' : 'PerroScene');
    // El principal: lo que más sirve ahora
    let [t, f] = [this.esDia ? 'Ir al desafío' : 'Jugar', jugar];
    if (estado === 'error') [t, f] = ['Reintentar', () => this.cargar(true)];
    else if (onlineDisponible() && !ONLINE.usuario && !ONLINE.cargando) {
      [t, f] = ['Entrar con Google', () => {
        entrarConGoogle().catch((err) => avisoBreve(this, this.scale.width / 2, this.yBotones - 50, 'No se pudo entrar: ' + mensajeError(err)));
      }];
    } else if (faltaApodo()) [t, f] = ['Elegir apodo', () => pedirApodo()];
    this.principal = f;
    const conActualizar = onlineDisponible() && estado !== 'error';
    const botones = [[t, this.ancho - 100 - (conActualizar ? 128 : 0), true, f]];
    if (conActualizar) botones.push(['Actualizar', 116, false, () => this.cargar(true)]);
    botones.push(['Volver', 88, false, () => this.scene.start('MenuScene')]);
    let x = xf;
    botones.reverse().forEach(([n, ancho, principal, fn]) => {
      botonNoche(this, x - ancho / 2, y, ancho, 42, n, principal, fn, principal ? 17 : 13).objetos.forEach(poner);
      x -= ancho + 12;
    });
  }

  // ---------------- Sin internet o con doble clic ----------------

  dibujarSinConexion() {
    this.lugar = 0;
    this.raza = 0;
    this.dibujarFondo();
    const poner = this.vaciar('capaLista');
    const g = poner(this.add.graphics());
    const { px, py, ancho } = this;
    const doble = window.location.protocol === 'file:';
    const mejores = mejoresNoches();
    const lista = listaMapas().map((m) => ({ m, n: Number(mejores[m.id]) || 0 }));
    const total = Math.max(...lista.map((l) => l.n));

    // En el podio, tu perro con tu mejor noche
    this.dibujarPodio(total ? [{ raza: razaGuardada(), apodo: 'Tu mejor noche', puntaje: total, detalle: lista.find((l) => l.n === total).m.nombre }] : [], true);

    panelNoche(g, px, py, ancho, 448 + this.e / 2 - py, false, 0.94);
    const x = px + 22;
    poner(tituloNoche(this, x, py + 18, 'Sin conexión', 20));
    const t = poner(this.add.text(x, py + 50, doble
      ? 'El ranking vive en internet. Para competir con el resto del barrio, abre el juego en:'
      : 'No se pudo llegar al ranking. Revisa tu internet y vuelve a cargar la página. Puedes jugar igual.', {
      fontFamily: FUENTE, fontSize: '16px', color: NOCHE_UI.texto, wordWrap: { width: ancho - 44 }, lineSpacing: -2
    }));
    let y = t.y + t.height + 10;
    if (doble) {
      this.escribir(poner, x, y + 10, CONFIG.ONLINE.PAGINA, 19, NOCHE_UI.titulo);
      y += 34;
    }
    y += 12;
    g.fillStyle(0x36407a, 1).fillRect(x, y, ancho - 44, 1);
    this.escribir(poner, x, y + 22, 'Tus mejores noches en este equipo', 15, NOCHE_UI.suave);
    y += 42;
    lista.forEach(({ m, n }, i) => {
      g.fillStyle(i % 2 ? 0x141935 : 0x1b2148, 1).fillRect(x, y + i * 38, ancho - 44, 34);
      this.escribir(poner, x + 12, y + i * 38 + 16, m.nombre, 16, NOCHE_UI.texto);
      this.escribir(poner, px + ancho - 34, y + i * 38 + 16, n ? n.toLocaleString('es-CL') : 'Sin jugar', n ? 18 : 15, n ? '#ffffff' : NOCHE_UI.suave, 1);
    });
    this.dibujarBotones();
  }
}

// ---------------- Ayudas ----------------

// 125 -> "02:05"
function formatoTiempo(segundos) {
  const s = Math.max(0, Math.floor(segundos || 0));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

function nombreRazaRanking(id) {
  const r = RAZAS.find((x) => x.id === id);
  return r ? r.nombre : id;
}

// 'La plaza' -> 'Plaza', 'Terminal de buses' -> 'Terminal', 'Feria libre' -> 'Feria'
function nombreCortoMapa(id) {
  const m = MAPAS.find((x) => x.id === id);
  const n = (m ? m.nombre : id).replace(/^(La|El|Los|Las) /, '').split(' ')[0];
  return n.charAt(0).toUpperCase() + n.slice(1);
}

// '2026-12-22' -> '22 de diciembre' (MESES: DiarioScene.js)
function textoFechaRanking(dia) {
  const [, m, d] = dia.split('-').map(Number);
  return d + ' de ' + MESES[m - 1];
}

// Dibujos de esta pantalla: cajón de feria (3 maderas distintas), cartel del número, sol y corona
function crearIconosRanking(escena) {
  if (escena.textures.exists('rk_cajon')) return;
  const lienzo = (clave, w, h, pintar) => {
    const t = escena.textures.createCanvas(clave, w, h);
    pintar(t.context, t);
    t.refresh();
  };
  const W = 66;
  const H = 19;
  // [contorno, sombra, base, luz, brillo] de cada madera
  const maderas = [
    ['#1d0f0a', '#5d3518', '#8a5426', '#b0763a', '#d9a25a'],
    ['#1a100c', '#4f3420', '#775135', '#9b704a', '#c29a6b'],
    ['#1c0e0b', '#5a2d1b', '#84472a', '#a86540', '#cf8f5f']
  ];
  lienzo('rk_cajon', W * 3, H, (c, t) => {
    maderas.forEach(([borde, sombra, base, luz, brillo], n) => {
      const r = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(n * W + x, y, w, h); };
      r(0, 0, W, H, borde);
      [1, 7, 13].forEach((y, k) => { // tres tablas con rendijas
        r(1, y, W - 2, 5, base);
        r(1, y, W - 2, 1, luz);
        r(1, y + 4, W - 2, 1, sombra);
        r(W * 0.32 | 0, y, W * 0.4 | 0, 1, brillo); // la luz del farol cae al centro
        for (let i = 0; i < 6; i++) r(6 + ((i * 23 + k * 17 + n * 11) % (W - 14)), y + 2 + (i % 2), 3 + (i + k) % 4, 1, i % 3 ? sombra : luz); // veta
      });
      [2, W - 9].forEach((x) => { // parantes con clavos
        r(x - 1, 0, 9, H, borde);
        r(x, 1, 7, H - 2, base);
        r(x, 1, 1, H - 2, luz);
        r(x + 6, 1, 1, H - 2, sombra);
        [3, 9, 15].forEach((y) => { r(x + 3, y, 1, 1, borde); r(x + 3, y - 1, 1, 1, brillo); });
      });
      t.add(n, 0, n * W, 0, W, H);
    });
  });
  // Cartón de precio, como los de los puestos
  lienzo('rk_cartel', 21, 15, (c) => {
    const r = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    r(0, 0, 21, 15, '#1d0f0a'); r(1, 1, 19, 13, '#f2dfae'); r(1, 1, 19, 1, '#fff6d8'); r(1, 13, 19, 1, '#c9a86a'); r(19, 1, 1, 13, '#c9a86a');
    r(2, 2, 1, 1, '#8a5426'); r(18, 2, 1, 1, '#8a5426');
  });
  const mapa = (clave, filas, colores) => lienzo(clave, filas[0].length, filas.length, (c) => {
    filas.forEach((f, y) => f.split('').forEach((k, x) => { if (colores[k]) { c.fillStyle = colores[k]; c.fillRect(x, y, 1, 1); } }));
  });
  const oro = { o: '#5a2a0c', a: '#ffb356', b: '#ffe08a', r: '#ff5b4a' };
  mapa('rk_sol', ['....a....', '.a..a..a.', '..ooooo..', '..obbao..', 'aaobaaoaa', '..oaaao..', '..ooooo..', '.a..a..a.', '....a....'], oro);
  mapa('rk_corona', ['o...o...o', 'ao.oao.oa', 'aaoabaoaa', 'abaabaaba', 'abbbbbbba', 'arabraara', 'ooooooooo'], oro);
}
