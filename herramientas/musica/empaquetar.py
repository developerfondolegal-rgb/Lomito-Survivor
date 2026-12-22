#!/usr/bin/env python3
"""Deja los temas listos para el juego en assets/audio.

Uso (desde la carpeta del juego):
  python3 herramientas/musica/empaquetar.py                  copia .mp3 de cada .ogg que haya
  python3 herramientas/musica/empaquetar.py feria.wav feria  crea feria_tema.ogg y su .mp3

- .ogg: el que usa casi todo el mundo. Dura exactamente un bucle.
- .mp3: para iPhone, iPad y Safari, que hasta hace poco no leían .ogg. El mp3 siempre agrega un
  silencio al principio y al final, y cada navegador recorta (o no) una cantidad distinta: ahí
  nace el hueco al repetir. Para que dé lo mismo, el mp3 lleva HOLGURA segundos del final del
  tema pegados antes y otros tantos del principio pegados después. El juego repite un tramo que
  dura justo un bucle y empieza dentro de esa holgura (MUSICA_CFG.HOLGURA_MP3): caiga donde
  caiga el relleno, lo que suena al terminar es lo mismo que sonaba al empezar.

Al final imprime la duración exacta de cada bucle, que va en MUSICA_CFG.TEMAS (src/musica.js).
"""
import glob
import os
import subprocess
import sys

import numpy as np

FS = 44100
HOLGURA = 0.4      # segundos a cada lado (src/musica.js entra a la mitad)
CARPETA = 'assets/audio'


def leer(ruta):
    crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', ruta, '-f', 'f32le', '-ac', '2', '-ar', str(FS), '-'],
                           capture_output=True, check=True).stdout
    return np.frombuffer(crudo, dtype=np.float32).reshape(-1, 2)


def escribir(x, ruta, *opciones):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(FS), '-i', '-', '-map_metadata', '-1',
                    *opciones, ruta], input=x.astype('<f4').tobytes(), check=True)


def mp3(x, ruta):
    k = int(HOLGURA * FS)
    escribir(np.concatenate([x[-k:], x, x[:k]]), ruta, '-c:a', 'libmp3lame', '-b:a', '128k', '-compression_level', '0', '-id3v2_version', '0')


if __name__ == '__main__':
    if len(sys.argv) == 3:
        x = leer(sys.argv[1])
        base = '%s/%s_tema' % (CARPETA, sys.argv[2])
        escribir(x, base + '.ogg', '-c:a', 'libvorbis', '-q:a', '3')
        mp3(x, base + '.mp3')
    for r in sorted(glob.glob(CARPETA + '/*_tema.ogg')):
        x = leer(r)
        m = r[:-4] + '.mp3'
        if not os.path.exists(m):
            mp3(x, m)
        print('%s: %.6f s · ogg %.0f KB · mp3 %.0f KB' % (os.path.basename(r)[:-4], len(x) / FS, os.path.getsize(r) / 1024, os.path.getsize(m) / 1024))
