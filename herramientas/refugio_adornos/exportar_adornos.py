# Crea src/refugio_adornos_arte.js con todos los adornos del refugio y las partes de los tesoros.
# Uso: python3 exportar_adornos.py          (y python3 hoja.py para mirarlos todos juntos)
import base64, json, os
from pix import *
import piso, pared, patio, tesoros

LUGAR = dict(piso=['plato', 'cojin', 'cardenal', 'cama_cajon', 'lampara', 'alfombra', 'gomero', 'tele', 'sillon', 'radio', 'ropero', 'piano', 'trono', 'victrola'],
             techo=['ampolleta', 'guirnalda', 'lampara_lagrimas'], pared=['volantin', 'calendario', 'retrato', 'reloj', 'letrero_micro', 'espejo', 'mural', 'neon'],
             patio=['silla_playa', 'neumatico', 'cajones', 'tendedero', 'parrilla', 'piscina', 'pileta', 'bicicleta', 'estatua'])
MAX = dict(piso=(44, 46), patio=(52, 50), techo=(90, 26), pared=(34, 28))
MS = dict(ampolleta=260, tele=320, radio=240, tendedero=260, parrilla=190, pileta=130, victrola=200, neon=170)
# Luz que da cada uno: x, y desde el ancla, radio y color, en píxeles de dibujo
LUZ = dict(lampara=(0, -36, 34, 0xffc46a), ampolleta=(0, 21, 36, 0xffc46a), lampara_lagrimas=(0, 10, 48, 0xffdc9c), tele=(-4, -17, 20, 0x8cd0ff), radio=(6, -29, 10, 0xffd890),
           neon=(0, 0, 44, 0xff5a5a), parrilla=(0, -30, 26, 0xff8a3c), piano=(-14, -41, 12, 0xffb850))


def dibujos():
    """{ clave: [cuadros] } y { id: cuántas partes }"""
    d = {}; partes = {}
    for lugar, ids in LUGAR.items():
        for i in ids:
            if hasattr(tesoros, i):
                d[i], p = getattr(tesoros, i)(); partes[i] = len(p)
                for k, im in enumerate(p): d['%s_p%d' % (i, k)] = [im]
            else: d[i] = next(getattr(m, i) for m in (piso, pared, patio) if hasattr(m, i))()
            w, hh = d[i][0].size; W, H = MAX[lugar]
            if i in ('neon', 'mural'): W, H = 60, 28
            assert w <= W and hh <= H, (i, w, hh); assert min(w, hh) >= 12, (i, w, hh); assert all(c.size == (w, hh) for c in d[i]), i
    return d, partes


def codificar(cuadros):
    """Pares [cuántos, color]. Color 255: igual que en el cuadro anterior"""
    A = [np.array(c).reshape(-1, 4) for c in cuadros]; todo = np.concatenate(A); todo[todo[:, 3] == 0] = 0
    pal, idx = np.unique(todo, axis=0, return_inverse=True); idx = idx.reshape(len(A), -1).astype(int)
    if pal[0][3] != 0: pal = np.vstack([[0, 0, 0, 0], pal]); idx = idx + 1
    assert len(pal) < 255, len(pal); f = idx.copy()
    for i in range(1, len(A)): f[i][idx[i] == idx[i - 1]] = 255
    f = f.reshape(-1); b = bytearray(); i = 0
    while i < len(f):
        k = 1
        while i + k < len(f) and f[i + k] == f[i] and k < 255: k += 1
        b += bytes([k, f[i]]); i += k
    o = all(p[3] == 255 for p in pal[1:]); return ''.join(('%02x%02x%02x' % tuple(p[:3])) + ('' if o else '%02x' % p[3]) for p in pal[1:]), base64.b64encode(bytes(b)).decode(), o


CABEZA = '''// ===============================================================
//  DIBUJOS DE LOS ADORNOS DEL REFUGIO (v0.76)
//  Generado por herramientas/refugio_adornos/exportar_adornos.py: no se edita a mano.
//
//  crearTexturasAdornos(escena) crea (una sola vez) la textura ref_<id> de cada adorno y ref_<id>_p<i> de cada
//  parte de los 4 tesoros. Se muestran a escala 2. Ancla: piso y patio abajo al centro, techo arriba al centro, pared al centro.
//  ADORNOS_ARTE[id] = { w, h, luz: { x, y, r, color }, anim: { cuadros, ms }, partes: [{ w, h }] }, en píxeles de dibujo.
//  Con anim, los cuadros van uno al lado del otro, numerados desde 0. El neón y la tele repiten cuadros a propósito:
//  así parpadean muy de vez en cuando con un paso parejo.
//  Los datos: w, h, cuadros, paleta (rrggbb, u rrggbbaa si trae alfa) y pares [cuántos, color] en base64.
//  Color 0: transparente. Color 255: igual que en el cuadro anterior.
//  El retrato viene sin perro: retratarPerro() pinta la cara de la raza que estés usando.
// ===============================================================

'''
PIE = '''
// Pinta un adorno en un arreglo de rgba de (w * cuadros) x h
function pintarAdorno(d, salida) {
  const [w, h, cuadros, paleta, datos, alfa] = d;
  const paso = alfa ? 8 : 6;
  const pal = [0];
  for (let i = 0; i < paleta.length; i += paso) {
    const c = parseInt(paleta.substr(i, 6), 16);
    const a = alfa ? parseInt(paleta.substr(i + 6, 2), 16) : 255;
    pal.push(((a << 24) | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0); // abgr, como lo guarda el canvas
  }
  const pixeles = new Uint32Array(salida.buffer);
  const ancho = w * cuadros;
  const b = atob(datos);
  let p = 0;
  for (let i = 0; i < b.length; i += 2) {
    const c = b.charCodeAt(i + 1);
    for (let k = b.charCodeAt(i); k > 0; k--, p++) {
      const cuadro = Math.floor(p / (w * h));
      const r = p - cuadro * w * h;
      const q = Math.floor(r / w) * ancho + cuadro * w + (r % w);
      pixeles[q] = c === 255 ? pixeles[q - w] : pal[c];
    }
  }
}

function crearTexturasAdornos(escena) {
  Object.keys(ADORNOS_DATOS).forEach((id) => {
    const clave = 'ref_' + id;
    if (escena.textures.exists(clave)) return; // ya creada al entrar antes
    const [w, h, cuadros] = ADORNOS_DATOS[id];
    const textura = escena.textures.createCanvas(clave, w * cuadros, h);
    const ctx = textura.getContext();
    const imagen = ctx.createImageData(w * cuadros, h);
    pintarAdorno(ADORNOS_DATOS[id], imagen.data);
    ctx.putImageData(imagen, 0, 0);
    if (cuadros > 1) for (let n = 0; n < cuadros; n++) textura.add(n, 0, n * w, 0, w, h);
    textura.refresh();
    textura.setFilter(Phaser.Textures.FilterMode.NEAREST);
  });
  retratarPerro(escena);
}

// El retrato es del perro que usas: se vuelve a pintar solo si cambiaste de raza
function retratarPerro(escena) {
  const clave = claveSpriteRaza(razaGuardada());
  const d = PERSONAJES_HD[clave] || PERSONAJES_HD.raza_quiltro;
  const textura = escena.textures.get('ref_retrato');
  if (textura.perroRetratado === d) return;
  textura.perroRetratado = d;
  const [w, h] = ADORNOS_DATOS.retrato;
  const hueco = { x: %d, y: %d, w: %d, h: %d }; // dentro del marco
  const ctx = textura.getContext();
  const imagen = ctx.createImageData(w, h);
  pintarAdorno(ADORNOS_DATOS.retrato, imagen.data);

  // Primer cuadro del perro: qué color va en cada píxel
  const L = d.lado;
  const b = atob(d.datos);
  const cuadro = [];
  for (let i = 0; cuadro.length < L * L; i += 2) for (let k = b.charCodeAt(i); k > 0; k--) cuadro.push(b.charCodeAt(i + 1));
  const solido = (x, y) => parseInt(d.paleta.substr(cuadro[y * L + x] * 8 + 6, 2), 16) === 255; // la sombra del suelo no cuenta

  // La cabeza: desde las orejas (mitad derecha, arriba) hasta la nariz (lo que más sale a la derecha)
  let arriba = 0;
  while (arriba < L - 1 && ![...Array(L / 2).keys()].some((i) => solido(L / 2 + i, arriba))) arriba++;
  let nariz = L - 1;
  while (nariz > 0 && ![...Array(hueco.h - 1).keys()].some((i) => arriba + i < L && solido(nariz, arriba + i))) nariz--;
  for (let y = 0; y < hueco.h; y++) {
    for (let x = 0; x < hueco.w; x++) {
      const px = nariz + 1 - hueco.w + x;
      const py = arriba - 1 + y;
      if (px < 0 || py < 0 || px >= L || py >= L || !solido(px, py)) continue;
      const c = cuadro[py * L + px] * 8;
      const q = ((hueco.y + y) * w + hueco.x + x) * 4;
      for (let j = 0; j < 4; j++) imagen.data[q + j] = parseInt(d.paleta.substr(c + j * 2, 2), 16);
    }
  }
  ctx.putImageData(imagen, 0, 0);
  textura.refresh();
}
'''


def main():
    d, partes = dibujos(); arte = []; datos = []
    for lugar, ids in LUGAR.items():
        for i in ids:
            w, hh = d[i][0].size; t = '  %s: { w: %d, h: %d' % (i, w, hh)
            if i in LUZ: t += ', luz: { x: %d, y: %d, r: %d, color: 0x%06x }' % LUZ[i]
            if len(d[i]) > 1: t += ', anim: { cuadros: %d, ms: %d }' % (len(d[i]), MS[i])
            if i in partes: t += ', partes: [' + ', '.join('{ w: %d, h: %d }' % d['%s_p%d' % (i, k)][0].size for k in range(partes[i])) + ']'
            arte.append(t + ' }')
    d['retrato'] = pared.retrato(False)                                      # sin perro: lo pinta el juego
    for k, c in d.items(): p, b, o = codificar(c); datos.append("  %s: [%d, %d, %d, '%s', '%s'%s]" % (k, *c[0].size, len(c), p, b, '' if o else ', 1'))
    ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'refugio_adornos_arte.js')
    s = CABEZA + 'const ADORNOS_ARTE = {\n' + ',\n'.join(arte) + '\n};\n\nconst ADORNOS_DATOS = {\n' + ',\n'.join(datos) + '\n};\n' + PIE.replace('hueco = { x: %d, y: %d, w: %d, h: %d }', 'hueco = { x: %d, y: %d, w: %d, h: %d }' % pared.RETRATO)
    open(ruta, 'w', encoding='utf-8').write(s); print(len(d), 'dibujos,', len(s) // 1024, 'KB')


if __name__ == '__main__': main()
