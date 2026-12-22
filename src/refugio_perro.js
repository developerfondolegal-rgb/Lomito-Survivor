// El perro en el refugio (v0.77): camina hacia donde se toca, sube la escalera, se echa y se deja acariciar.
// No entra a las piezas en ruinas: si le piden ir a una, llega hasta la puerta.
// Usa el dibujo de la partida (48 x 48): a esta escala sus píxeles calzan con los de la casa.
// El plano (PLANO_REFUGIO, SUELO_REFUGIO, ESCALERA_REFUGIO) está en src/refugio_arte.js, en píxeles de dibujo.

const PERRO_REFUGIO = {
  ALTO: 96,            // tamaño del cuadro del perro en pantalla (px): el doble de su dibujo, igual que la casa
  VELOCIDAD: 92,       // píxeles de dibujo por segundo
  SE_ECHA_MS: 9000,    // quieto este rato, se echa
  PASEA_MS: 26000      // echado este rato, se levanta y va a dar una vuelta solo
};

class PerroRefugio {
  constructor(escena, capa, razaId) {
    this.escena = escena;
    this.x = 262;
    this.piso = 1;
    this.camino = [];
    this.quietoMs = 0;
    this.felizMs = 0;
    this.echado = false;
    this.alLlegar = null;
    const s = this.sprite = dibujarPerro(escena, 0, 0, razaId);
    this.clave = s.texture.key;
    this.escala = PERRO_REFUGIO.ALTO / s.height;
    this.claveEchado = escena.textures.exists('rf_echado_' + this.clave) && s.height === 48 ? 'rf_echado_' + this.clave : null;
    s.setOrigin(0.5, 46 / 48).setScale(this.escala);
    s.setInteractive({ useHandCursor: true });
    s.on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); this.acariciar(); });
    capa.add(s);
    this.poner();
  }

  // Desde y hasta dónde se puede caminar en un piso, o null si no se puede llegar
  tramo(piso) {
    if (piso === 1) {
      let a = 212, b = 318;
      if (etapaPieza('cocina') > 0) { a = 120; if (etapaPieza('bano') > 0) a = 28; }
      if (etapaPieza('patio') > 0) b = 462;
      return [a, b];
    }
    if (etapaPieza('trofeos') === 0) return null;
    let a = 214;
    if (etapaPieza('dormitorio') > 0) { a = 121; if (etapaPieza('taller') > 0) a = 29; }
    return [a, ESCALERA_REFUGIO.arriba];
  }

  // Va hacia (x, piso) o lo más cerca que pueda. alLlegar se llama al detenerse
  ir(x, piso, alLlegar) {
    const t = this.tramo(piso);
    const destino = t ? { x: Phaser.Math.Clamp(x, t[0], t[1]), piso } : { x: 304, piso: 1 }; // arriba está cerrado: mira la escalera
    this.camino = [];
    const E = ESCALERA_REFUGIO;
    if (this.enEscalera) { // iba a medio camino: termina de subir o de bajar
      this.camino.push(destino.piso === 2 ? { x: E.arriba, piso: 2, escalera: true } : { x: E.abajo, piso: 1, escalera: true });
    } else if (destino.piso !== this.piso) {
      if (destino.piso === 2) this.camino.push({ x: E.abajo, piso: 1 }, { x: E.arriba, piso: 2, escalera: true });
      else this.camino.push({ x: E.arriba, piso: 2 }, { x: E.abajo, piso: 1, escalera: true });
    }
    this.camino.push(destino);
    this.alLlegar = alLlegar || null;
    this.quietoMs = 0;
    this.levantar();
  }

  levantar() {
    if (!this.echado) return;
    this.echado = false;
    this.quitarZetas();
  }

  echarse() {
    this.echado = true;
    this.quietoMs = 0;
    if (!this.claveEchado) return;
    this.sprite.play(this.claveEchado);
    this.zetas = this.escena.time.addEvent({ delay: 2600, loop: true, callback: () => {
      const z = this.escena.add.image(this.sprite.x + (this.sprite.flipX ? -26 : 26), this.sprite.y - 40, 'rf_zeta').setScale(1.5);
      this.sprite.parentContainer.add(z);
      this.escena.tweens.add({ targets: z, x: z.x + 12, y: z.y - 30, alpha: 0, duration: 2000, onComplete: () => z.destroy() });
    } });
  }

  quitarZetas() {
    if (this.zetas) this.zetas.remove();
    this.zetas = null;
  }

  acariciar() {
    const e = this.escena;
    const s = this.sprite;
    if (this.felizMs > 500) return;
    this.levantar();
    this.camino = [];
    this.quietoMs = 0;
    this.felizMs = 1100;
    sonido(e, 'ladrido', { vol: 0.7 });
    for (let i = 0; i < 4; i++) {
      const c = e.add.image(s.x + Phaser.Math.Between(-24, 24), s.y - 58, 'rf_corazon').setScale(2).setAlpha(0);
      s.parentContainer.add(c);
      e.tweens.add({ targets: c, y: c.y - Phaser.Math.Between(26, 46), alpha: { from: 1, to: 0 }, delay: i * 110, duration: 900, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
    this.saltar(2);
  }

  // Saltitos de contento
  saltar(veces) {
    const s = this.sprite;
    this.escena.tweens.killTweensOf(this);
    this.alza = 0;
    this.escena.tweens.add({ targets: this, alza: 12, duration: 120, yoyo: true, repeat: veces - 1, ease: 'Quad.easeOut' });
    this.escena.tweens.add({ targets: s, scaleY: this.escala * 0.93, duration: 120, yoyo: true, repeat: veces - 1, onComplete: () => s.setScale(this.escala) });
  }

  animar(nombre) {
    const s = this.sprite;
    const anim = this.clave + '_' + nombre;
    if (s.anims.currentAnim && s.anims.currentAnim.key === anim) return;
    if (this.escena.anims.exists(anim)) s.play(anim);
    s.setScale(this.escala);
  }

  update(delta) {
    this.felizMs = Math.max(0, this.felizMs - delta);
    const paso = this.camino[0];
    if (paso) {
      this.quietoMs = 0;
      const v = PERRO_REFUGIO.VELOCIDAD * (paso.escalera ? 0.42 : 1) * Math.min(delta, 60) / 1000;
      const dx = paso.x - this.x;
      if (Math.abs(dx) > 1) this.sprite.setFlipX(dx < 0);
      this.enEscalera = !!paso.escalera;
      if (Math.abs(dx) <= v) {
        this.x = paso.x;
        this.piso = paso.piso;
        this.enEscalera = false;
        this.camino.shift();
        if (!this.camino.length && this.alLlegar) { const f = this.alLlegar; this.alLlegar = null; f(); }
      } else this.x += Math.sign(dx) * v;
      if (this.camino.length) this.animar('correr');
    }
    if (!this.camino.length) {
      this.quietoMs += delta;
      if (!this.echado) {
        this.animar('idle');
        if (this.quietoMs > PERRO_REFUGIO.SE_ECHA_MS) this.echarse();
      } else if (this.quietoMs > PERRO_REFUGIO.PASEA_MS) this.pasear();
    }
    this.poner();
  }

  // Una vuelta por la casa cuando nadie le habla
  pasear() {
    const pisos = [1, 2].filter((p) => this.tramo(p));
    const piso = Phaser.Utils.Array.GetRandom(pisos);
    const t = this.tramo(piso);
    this.ir(Phaser.Math.Between(t[0], t[1]), piso);
  }

  poner() {
    const E = ESCALERA_REFUGIO;
    let y = SUELO_REFUGIO[this.piso];
    if (this.enEscalera) {
      const t = Phaser.Math.Clamp((E.abajo - this.x) / (E.abajo - E.arriba), 0, 1);
      y = SUELO_REFUGIO[1] + (SUELO_REFUGIO[2] - SUELO_REFUGIO[1]) * t;
    }
    this.sprite.setPosition(Math.round(this.x * REFUGIO_ESCALA), Math.round(y * REFUGIO_ESCALA - (this.alza || 0)));
    this.sprite.setTint(this.piso === 1 && this.x > 336 ? 0xc4ccf0 : 0xffffff); // afuera es de noche
  }
}
