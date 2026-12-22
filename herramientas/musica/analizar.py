# Mide un tema (o varios) para compararlo con los demás del juego.
#   python3 herramientas/musica/analizar.py assets/audio/*.ogg [--imagen carpeta]
# Imprime duración, sonoridad (LUFS), pico real, tempo aproximado, tonalidad
# probable, reparto de energía por bandas, ancho estéreo y el salto en la unión
# del bucle. Con --imagen deja un espectrograma PNG de cada uno (necesita Pillow).
# Usa ffmpeg y numpy.
import os
import re
import subprocess
import sys

import numpy as np

FS = 44100
NOTAS = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
BANDAS = [('sub <60', 20, 60), ('graves 60-250', 60, 250), ('medios bajos 250-800', 250, 800),
          ('medios 800-2,5k', 800, 2500), ('presencia 2,5-6k', 2500, 6000), ('brillo 6-16k', 6000, 16000)]


def leer(ruta):
    crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-f', 'f32le', '-ac', '2', '-ar', str(FS), '-'],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def sonoridad(ruta):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-i', ruta, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    s = s[s.rindex('Summary'):]
    toma = lambda p: float(re.search(p, s).group(1))
    return toma(r'I:\s+(-?[\d.]+)'), toma(r'LRA:\s+(-?[\d.]+)'), toma(r'Peak:\s+(-?[\d.]+)')


def espectro(mono, n=8192, paso=2048):
    v = np.hanning(n)
    return np.array([np.abs(np.fft.rfft(mono[i:i + n] * v)) for i in range(0, len(mono) - n, paso)])


def tempo(mono):
    e = espectro(mono, 1024, 256)
    flujo = np.maximum(0, np.diff(np.log1p(20 * e), axis=0)).sum(1)
    flujo -= flujo.mean()
    ac = np.correlate(flujo, flujo, 'full')[len(flujo) - 1:]
    bpms = np.arange(70, 181, 0.5)
    r = FS / 256
    puntos = [ac[int(round(60 / b * r))] + 0.5 * ac[int(round(120 / b * r))] for b in bpms]
    orden = np.argsort(puntos)[::-1]
    salida = []
    for i in orden:
        if all(abs(bpms[i] - b) > 5 for b in salida):
            salida.append(float(bpms[i]))
        if len(salida) == 3:
            break
    return salida


def tonalidad(mono):
    e = (espectro(mono, 16384, 8192) ** 2).mean(0)
    f = np.fft.rfftfreq(16384, 1 / FS)
    cromas = np.zeros(12)
    for k in np.where((f > 60) & (f < 2000))[0]:
        cromas[int(round(69 + 12 * np.log2(f[k] / 440))) % 12] += e[k] / f[k]
    mayor = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
    menor = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
    c = np.sqrt(cromas)
    notas = [(np.corrcoef(np.roll(p, t), c)[0, 1], NOTAS[t] + m) for t in range(12) for p, m in ((mayor, ' mayor'), (menor, ' menor'))]
    return sorted(notas, reverse=True)[:2]


def espectrograma(mono, ruta):
    from PIL import Image
    alto, ancho = 480, 1500
    n = 4096
    paso = max(1, (len(mono) - n) // ancho)
    e = 20 * np.log10(espectro(mono, n, paso)[:ancho] / n * 4 + 1e-9)
    f = np.geomspace(35, 18000, alto)
    g = np.array([np.interp(f, np.fft.rfftfreq(n, 1 / FS), x) for x in e]).T[::-1]
    v = np.clip((g + 85) / 75, 0, 1)
    im = np.stack([np.clip(v * 2.2 - 0.3, 0, 1), np.clip(v * 2 - 0.8, 0, 1), np.clip(0.15 + np.where(v < 0.5, v * 1.3, 1.3 - v), 0, 1)], -1)
    im = (im * 255).astype(np.uint8)
    for hz in (100, 1000, 10000):  # líneas guía
        im[alto - 1 - int(np.searchsorted(f, hz)), ::6] = 255
    Image.fromarray(im).save(ruta)


def medir(ruta, carpeta=None):
    x = leer(ruta)
    mono = x.mean(1)
    i, lra, pico = sonoridad(ruta)
    print('\n== %s' % ruta)
    print('  %.4f s · %.0f KB · %.1f LUFS · rango %.1f LU · pico %.1f dBFS · muestras en tope %d'
          % (len(x) / FS, os.path.getsize(ruta) / 1024, i, lra, pico, int((np.abs(x) > 0.999).sum())))
    print('  tempo probable: %s · tonalidad: %s' % (tempo(mono), ', '.join('%s (%.2f)' % (t, c) for c, t in tonalidad(mono))))
    e = (espectro(mono) ** 2).mean(0)
    f = np.fft.rfftfreq(8192, 1 / FS)
    total = e[(f > 20) & (f < 16000)].sum()
    print('  ' + ' · '.join('%s %.1f dB' % (n, 10 * np.log10(e[(f >= a) & (f < b)].sum() / total + 1e-12)) for n, a, b in BANDAS))
    lado = (x[:, 0] - x[:, 1]) / 2
    print('  estéreo (lado/centro): %.1f dB' % (10 * np.log10((lado ** 2).mean() / (mono ** 2).mean() + 1e-12)))
    salto = np.abs(x[0] - x[-1]).max()
    normal = np.percentile(np.abs(np.diff(x, axis=0)), 99)
    print('  unión del bucle: salto %.4f (salto normal entre muestras, p99: %.4f)' % (salto, normal))
    v = FS * 2
    rms = [20 * np.log10(np.sqrt((x[k:k + v] ** 2).mean()) + 1e-9) for k in range(0, len(x) - v + 1, v)]
    print('  volumen cada 2 s: ' + ' '.join('%.0f' % r for r in rms))
    if carpeta:
        espectrograma(mono, os.path.join(carpeta, os.path.basename(ruta) + '.png'))


if __name__ == '__main__':
    args = sys.argv[1:]
    carpeta = None
    if '--imagen' in args:
        k = args.index('--imagen')
        carpeta = args[k + 1]
        del args[k:k + 2]
    for r in args:
        medir(r, carpeta)
