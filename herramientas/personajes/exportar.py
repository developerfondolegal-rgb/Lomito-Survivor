# Crea src/personajes_hd.js (todos los personajes nuevos) y src/personajes_grandes.js (las razas jugables en grande,
# para los menús). Uso: python3 exportar.py
import base64, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rig import cuadros, cuadros_grandes, cuadros_paloma, cuadros_persona
from razas import B, P
# dibujo del juego -> (raza de razas.py, nombre que usa el juego para correr, animaciones que lleva)
R = ['idle', 'correr', 'dano', 'ataque']
E = ['idle', 'correr', 'ataque', 'dano', 'muerte']
H = ['idle', 'caminar', 'ataque', 'dano', 'muerte']
DEST = {
    'raza_quiltro': ('quiltro', 'correr', R), 'raza_pitbull': ('pitbull', 'correr', R), 'raza_galgo': ('galgo', 'correr', R),
    'raza_beagle': ('beagle', 'correr', R), 'raza_chowchow': ('chowchow', 'correr', R), 'raza_gran_danes': ('grandanes', 'correr', R),
    'raza_sharpei': ('sharpei', 'correr', R + ['sacudida']),
    'nuevo_limpiavidrios_perro': ('perroJabon', 'correr', E), 'nuevo_cuchilla_perro': ('perroMalandra', 'correr', E),
    'nuevo_perroSenora': ('perroSenora', 'caminar', E), 'nuevo_jefePlaza': ('jefe', 'caminar', E + ['aullido']),
    'nuevo_rival': ('rival', 'caminar', E), 'nuevo_manada': ('manada', 'caminar', E), 'nuevo_quiltroBravo': ('bravo', 'caminar', E),
    'nuevo_pitbullPandilla': ('pitbullPandilla', 'caminar', E), 'nuevo_tipoR': ('borracho', 'caminar', H), 'nuevo_drogadicto': ('drogadicto', 'caminar', H),
    'nuevo_auxiliar': ('auxiliar', 'caminar', H), 'nuevo_senora': ('senora', 'caminar', H),
    'nuevo_paloma': (None, 'caminar', ['idle', 'caminar', 'dano', 'muerte'])}
def codificar(anims):
    fr = [f for v in anims.values() for f in v]; n = fr[0].shape[0]; todo = np.concatenate([f.reshape(-1, 4) for f in fr])
    todo[todo[:, 3] == 0] = 0
    pal, idx = np.unique(todo, axis=0, return_inverse=True); idx = idx.reshape(-1)
    assert len(pal) < 256 and pal[0][3] == 0, len(pal)
    b = bytearray(); i = 0
    while i < len(idx):
        k = 1
        while i + k < len(idx) and idx[i + k] == idx[i] and k < 255: k += 1
        b += bytes([k, idx[i]]); i += k
    a = {}; c = 0
    for k, v in anims.items(): a[k] = [c, len(v)]; c += len(v)
    return dict(lado=n, cuadros=c, anims=a, paleta=''.join('%02x%02x%02x%02x' % tuple(p) for p in pal), datos=base64.b64encode(bytes(b)).decode())
sal = {}
for clave, (raza, corre, lista) in DEST.items():
    c = cuadros_paloma() if raza is None else cuadros_persona(P[raza]) if raza in P else cuadros(B[raza])
    sal[clave] = codificar({(corre if k == 'correr' else k): c[k] for k in lista})
ruta = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'personajes_hd.js')
with open(ruta, 'w', encoding='utf-8') as f:
    f.write('''// v0.70: personajes rehechos en pixel art de 48x48 (jefe 72x72, paloma 32x32).
// Generado por herramientas/personajes/exportar.py: no se edita a mano.
// Reemplazan a los dibujos viejos con la misma clave. CONFIG.PERSONAJES_HD = false vuelve a los viejos.
// Cada uno: lado (px), cuadros, anims { nombre: [primer cuadro, cuántos] }, paleta (rrggbbaa seguidos)
// y datos (base64 de pares [cuántos, color], cuadro por cuadro).
''')
    f.write('const PERSONAJES_HD = {\n' + ',\n'.join("  %s: %s" % (k, json.dumps(v)) for k, v in sal.items()) + '\n};\n')
    f.write('''
// Datos del personaje nuevo con esa clave, o null (no existe o está apagado en config.js)
function personajeHD(clave) {
  return CONFIG.PERSONAJES_HD !== false && PERSONAJES_HD[clave] ? PERSONAJES_HD[clave] : null;
}

// Pinta (solo la primera vez) la textura con todos sus cuadros, uno al lado del otro
function crearTexturaHD(escena, clave, d) {
  if (escena.textures.exists(clave)) return;
  const L = d.lado;
  const textura = escena.textures.createCanvas(clave, L * d.cuadros, L);
  const ctx = textura.getContext();
  const imagen = ctx.createImageData(L * d.cuadros, L);
  const pal = [];
  for (let i = 0; i < d.paleta.length; i += 2) pal.push(parseInt(d.paleta.substr(i, 2), 16));
  const b = atob(d.datos);
  let p = 0;
  for (let i = 0; i < b.length; i += 2) {
    const c = b.charCodeAt(i + 1) * 4;
    for (let k = b.charCodeAt(i); k > 0; k--, p++) {
      const cuadro = Math.floor(p / (L * L));
      const r = p - cuadro * L * L;
      const q = (Math.floor(r / L) * L * d.cuadros + cuadro * L + (r % L)) * 4;
      for (let j = 0; j < 4; j++) imagen.data[q + j] = pal[c + j];
    }
  }
  ctx.putImageData(imagen, 0, 0);
  for (let n = 0; n < d.cuadros; n++) textura.add(n, 0, n * L, 0, L, L);
  textura.refresh();
}

// Números de los cuadros de una animación, por ejemplo [4, 5, 6, 7, 8, 9]
function cuadrosHD(d, nombre) {
  const a = d.anims[nombre];
  return a ? Array.from({ length: a[1] }, (_, i) => a[0] + i) : [];
}
''')
print(os.path.getsize(ruta) // 1024, 'KB')

# Versión grande: el reposo de cada raza jugable (toda clave raza_*) al doble de detalle. Va aparte porque la partida no la usa
grandes = {clave: codificar(cuadros_grandes(B[raza])) for clave, (raza, _, _) in DEST.items() if clave.startswith('raza_')}
ruta = os.path.join(os.path.dirname(ruta), 'personajes_grandes.js')
with open(ruta, 'w', encoding='utf-8') as f:
    f.write('''// Perros jugables en 96x96, solo en reposo: los usa perroGrande (src/estilo.js) en los menús.
// Generado por herramientas/personajes/exportar.py: no se edita a mano. Mismo formato que src/personajes_hd.js.
''')
    f.write('const PERSONAJES_GRANDES = {\n' + ',\n'.join("  %s: %s" % (k, json.dumps(v)) for k, v in grandes.items()) + '\n};\n')
    f.write('''
// Prepara el reposo en grande de una raza ('raza_quiltro') y devuelve su clave ('raza_quiltro_grande'),
// o null si no existe o los personajes nuevos están apagados en config.js
function crearPersonajeGrande(escena, clave) {
  const d = CONFIG.PERSONAJES_HD !== false && PERSONAJES_GRANDES[clave];
  if (!d) return null;
  const grande = clave + '_grande';
  crearTexturaHD(escena, grande, d);
  // El reposo va a la misma velocidad que el chico. Las demás animaciones siguen en 48, pero también se encuentran
  // con la clave grande, así quien arma el nombre desde la textura (Apuestas) no necesita saber cuál está puesta
  RAZAS_SPRITE_ANIMS.forEach(([nombre, fps, repetir]) => {
    if (!escena.anims.exists(clave + '_' + nombre) || escena.anims.exists(grande + '_' + nombre)) return;
    const chica = escena.anims.get(clave + '_' + nombre);
    const lista = cuadrosHD(d, nombre);
    const frames = lista.length ? lista.map((i) => ({ key: grande, frame: i })) : chica.frames.map((c) => ({ key: clave, frame: c.textureFrame }));
    escena.anims.create({ key: grande + '_' + nombre, frames, frameRate: fps, repeat: repetir });
  });
  return grande;
}
''')
print(os.path.getsize(ruta) // 1024, 'KB (grandes)')
