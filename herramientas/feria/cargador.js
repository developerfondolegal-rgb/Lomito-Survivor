// ===============================================================
//  LA GENTE DE LA FERIA LIBRE (dibujos). GENERADO por herramientas/feria/gente.py: no editar a mano.
//  Feriantes, caseras con carrito, cargadores, gatos, palomas, el carretón, la torre de cajones,
//  la fruta reventada y la yapa. NO son enemigos. Los usa src/feria_vida.js.
//
//  Cada dibujo: { w, h, anims: { nombre: [primer cuadro, cuántos] }, paleta, alfa, cuadros }.
//   - paleta: colores de 6 letras seguidos; el primero es la letra 'a' de FERIA_LETRAS, el segundo la 'b'...
//   - cuadros: los píxeles en fila. '.' = transparente. Una letra, un espacio y un signo = esa letra repetida
//     (código del signo - 32 veces), así el archivo pesa mucho menos.
//  Las texturas y animaciones se crean solo al jugar en la Feria (crearSpritesFeria).
// ===============================================================

const FERIA_LETRAS = '/*LETRAS*/';

// Cuadros por segundo (todas se repiten)
const FERIA_VELOCIDAD = {
  frente_idle: 2, espalda_idle: 2, frente_pregonar: 6, espalda_pregonar: 6, idle: 2, caminar: 7,
  perfil: 12, frente: 12, espalda: 12, lado: 14, dormir: 1.2, sentado: 2.2, correr: 12, picar: 5, volar: 14
};

const FERIA_SPRITES = {
/*DATOS*/
};

// Crea (solo la primera vez) las texturas y animaciones. "clave" y "clave_anim".
function crearSpritesFeria(escena) {
  Object.keys(FERIA_SPRITES).forEach((clave) => {
    const d = FERIA_SPRITES[clave];
    const n = d.cuadros.length;
    if (!escena.textures.exists(clave)) {
      const textura = escena.textures.createCanvas(clave, d.w * n, d.h);
      const ctx = textura.getContext();
      const imagen = ctx.createImageData(d.w * n, d.h);
      const colores = {};
      for (let i = 0; i * 6 < d.paleta.length; i++) {
        const v = parseInt(d.paleta.substr(i * 6, 6), 16);
        const letra = FERIA_LETRAS[i];
        colores[letra] = [v >> 16, (v >> 8) & 255, v & 255, d.alfa[letra] === undefined ? 255 : d.alfa[letra]];
      }
      d.cuadros.forEach((texto, c) => {
        let p = 0;                                   // píxel del cuadro
        for (let i = 0; i < texto.length; i++) {
          const color = colores[texto[i]];
          let veces = 1;
          if (texto[i + 1] === ' ') { veces = texto.charCodeAt(i + 2) - 32; i += 2; }
          for (; veces > 0; veces--, p++) {
            if (!color) continue;                    // '.' = transparente
            const k = (Math.floor(p / d.w) * d.w * n + c * d.w + p % d.w) * 4;
            imagen.data[k] = color[0]; imagen.data[k + 1] = color[1]; imagen.data[k + 2] = color[2]; imagen.data[k + 3] = color[3];
          }
        }
        textura.add(c, 0, c * d.w, 0, d.w, d.h);
      });
      ctx.putImageData(imagen, 0, 0);
      textura.refresh();
    }
    Object.keys(d.anims).forEach((nombre) => {
      const llave = clave + '_' + nombre;
      if (nombre === 'todo' || escena.anims.exists(llave)) return;
      const frames = Array.from({ length: d.anims[nombre][1] }, (q, i) => ({ key: clave, frame: d.anims[nombre][0] + i }));
      escena.anims.create({ key: llave, frames, frameRate: FERIA_VELOCIDAD[nombre] || 6, repeat: -1 });
    });
  });
}
