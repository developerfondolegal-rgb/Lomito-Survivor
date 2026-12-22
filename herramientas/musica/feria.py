#!/usr/bin/env python3
"""Compone y sintetiza el tema de la Feria libre. Todo es original y sale de este archivo:
no usa grabaciones ni muestras de nadie.

Uso (desde la carpeta del juego):  python3 herramientas/musica/feria.py salida.wav [--revisar]

Cumbia en Re menor, 112,5 de tempo, 56 compases = 119,467 s:
  entrada 4 · A 8 · A' 8 · B 8 · puente 8 · intensa 8 · A completa 8 · cierre con cortes 4
Cada compás son 16 casillas (semicorcheas) de 5880 muestras exactas.

Bucle perfecto: se dibuja sobre una cinta circular. La cola de una nota (o su eco) que pasa del
final cae al principio, así que el último instante sigue naturalmente en el primero.

Para cambiar la melodía basta con editar MELODIAS: "nota:casillas", con "-" de silencio.
Con --revisar imprime las notas largas de la melodía que no son del acorde y los choques de
semitono entre voces.
"""
import subprocess
import sys

import numpy as np

FS = 44100
CASILLA = 5880                 # una semicorchea a 112,5 de tempo
COMPAS = 16 * CASILLA
N = 56 * COMPAS
SONORIDAD = -13.2              # LUFS: entre la Plaza (-13,5) y la Terminal (-12,9)
PICO = 0.86                    # techo antes de codificar (deja aire para el ogg y el mp3)

LETRAS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(n):
    """'C#5' -> 73, 'Bb4' -> 70"""
    alt = n.count('#') - n[1:].count('b')
    return LETRAS[n[0]] + alt + 12 * (int(n[-1]) + 1)


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------------- Partitura ----------------

ACORDES = {  # notas del teclado (registro medio) · fundamental, tercera y quinta del bajo
    'Dm': ('A3 D4 F4', 'D3 F3 A2'),
    'Gm': ('Bb3 D4 G4', 'G2 Bb2 D3'),
    'A7': ('G3 C#4 E4', 'A2 C#3 E3'),
    'Bb': ('Bb3 D4 F4', 'Bb2 D3 F2'),
    'F': ('A3 C4 F4', 'F2 A2 C3'),
    'C': ('G3 C4 E4', 'C3 E3 G2'),
    'Eb': ('G3 Bb3 Eb4', 'Eb3 G2 Bb2'),
}

SECCIONES = [  # nombre, acordes por compás
    ('entrada', 'Dm Dm Bb A7'),
    ('A', 'Dm Dm A7 Dm Gm Dm A7 Dm'),
    ('A2', 'Dm Dm A7 Dm Gm Dm A7 Dm'),
    ('B', 'Bb F C Dm Bb F A7 A7'),
    ('puente', 'Dm Bb Gm A7 Dm Eb A7 A7'),
    ('intensa', 'Dm C Bb A7 Dm C Bb A7'),
    ('A3', 'Dm Dm A7 Dm Gm Dm A7 Dm'),
    ('cierre', 'Gm Dm A7 A7'),
]

MELODIAS = {
    # El gancho: sube desde la quinta con un tropezón (La-Sib-La) y salta a la tercera
    'A': """
      -:2 A4:2 A4:1 Bb4:1 A4:2 F5:3 E5:1 D5:2 A4:2
      D5:3 E5:1 F5:2 D5:2 A4:4 -:4
      -:2 A4:2 A4:1 Bb4:1 A4:2 G5:3 F5:1 E5:2 C#5:2
      D5:3 C#5:1 D5:2 E5:2 F5:4 -:4
      -:2 Bb4:2 Bb4:1 C5:1 D5:2 Bb5:3 A5:1 G5:2 D5:2
      A5:3 G5:1 F5:2 D5:2 F5:4 -:2 D5:1 E5:1
      F5:2 E5:2 -:1 C#5:1 E5:2 G5:2 E5:2 C#5:2 A4:2
      D5:2 -:1 D5:1 D5:4 -:8""",
    'A2': """
      -:2 A4:1 A4:1 A4:1 Bb4:1 A4:2 F5:2 E5:1 F5:1 D5:2 A4:2
      D5:3 E5:1 F5:2 D5:2 A4:2 -:2 D5:1 E5:1 F5:1 G5:1
      A5:3 G5:1 E5:2 C#5:2 G5:3 F5:1 E5:2 C#5:2
      D5:3 C#5:1 D5:2 E5:2 F5:4 -:4
      -:2 Bb4:1 Bb4:1 Bb4:1 C5:1 D5:2 Bb5:3 A5:1 G5:2 D5:2
      A5:3 G5:1 F5:2 D5:2 A5:2 F5:2 D5:2 F5:2
      F5:2 E5:2 -:1 C#5:1 E5:2 Bb5:2 A5:2 G5:2 E5:2
      D5:2 -:1 D5:1 D5:2 -:4 A4:2 C5:2 D5:2""",
    'B': """
      D5:6 C5:2 Bb4:4 D5:2 F5:2
      A5:6 G5:2 F5:4 C5:4
      E5:6 F5:2 G5:4 E5:2 C5:2
      F5:3 E5:1 D5:4 -:2 A4:2 D5:2 E5:2
      F5:6 Eb5:2 D5:4 F5:2 Bb5:2
      C6:4 A5:4 F5:4 A5:4
      G5:3 F5:1 E5:2 C#5:2 E5:4 G5:4
      Bb5:2 A5:2 G5:2 E5:2 C#5:2 E5:2 A4:4""",
    'puente': """
      D4:6 F4:2 A4:8
      Bb4:6 A4:2 F4:8
      G4:6 Bb4:2 D5:8
      C#5:6 Bb4:2 A4:8
      D5:6 F5:2 A5:8
      G5:4 Bb5:4 G5:4 Eb5:4
      E5:4 G5:4 E5:4 C#5:4
      A4:2 C#5:2 E5:2 G5:2 A5:6 -:2""",
    'intensa': """
      D5:1 D5:1 F5:1 A5:1 D6:2 A5:2 F5:1 F5:1 A5:1 F5:1 D5:2 A4:2
      C5:1 C5:1 E5:1 G5:1 C6:2 G5:2 E5:1 E5:1 G5:1 E5:1 C5:2 G4:2
      Bb4:1 Bb4:1 D5:1 F5:1 Bb5:2 F5:2 D5:1 D5:1 F5:1 D5:1 Bb4:2 D5:2
      C#5:2 E5:2 G5:2 Bb5:2 A5:2 G5:1 E5:1 C#5:2 A4:2
      F5:2 -:1 F5:1 F5:2 E5:2 D5:2 -:1 A5:1 A5:2 F5:2
      E5:2 -:1 E5:1 E5:2 D5:2 C5:2 -:1 G5:1 G5:2 E5:2
      D5:2 -:1 D5:1 D5:2 F5:2 Bb5:3 A5:1 F5:2 D5:2
      E5:1 F5:1 G5:1 E5:1 A5:2 G5:1 E5:1 Bb5:2 A5:2 C#5:2 E5:2""",
    'cierre': """
      Bb5:3 A5:1 G5:2 D5:2 G5:4 -:4
      A5:3 G5:1 F5:2 D5:2 F5:4 -:4
      G5:3 F5:1 E5:2 C#5:2 E5:4 -:4
      A4:2 -:2 A4:1 Bb4:1 A4:2 -:2 C#5:2 E5:2 -:2""",
}
MELODIAS['A3'] = MELODIAS['A']

# Respuestas del otro instrumento en los huecos de la melodía
RESPUESTAS = {
    'entrada': """
      -:16
      -:8 A5:1 -:1 A5:1 F5:1 D5:2 -:2
      -:8 Bb5:1 -:1 Bb5:1 F5:1 D5:2 -:2
      -:8 A5:1 -:1 G5:1 E5:1 C#5:2 -:2""",
    'A': """
      -:16
      -:12 F5:1 F5:1 A5:1 -:1
      -:16
      -:12 A5:1 A5:1 F5:1 -:1
      -:16
      -:16
      -:16
      -:8 A5:1 F5:1 D5:1 F5:1 A5:2 -:2""",
    'A2': """
      -:16
      -:16
      -:16
      -:12 A5:1 A5:1 F5:1 -:1
      -:16 -:16 -:16 -:16""",
    'B': """
      -:8 -:2 F4:2 -:2 F4:2
      -:8 -:2 A4:2 -:2 A4:2
      -:8 -:2 G4:2 -:2 G4:2
      -:8 A5:1 -:1 F5:1 -:1 D5:1 -:3
      -:8 -:2 F4:2 -:2 F4:2
      -:8 -:2 A4:2 -:2 C5:2
      -:8 -:2 G4:2 -:2 A4:2
      -:16""",
    'A3': """
      -:16
      -:12 F5:1 F5:1 A5:1 -:1
      -:16
      -:12 A5:1 A5:1 F5:1 -:1
      -:16
      -:14 D5:1 E5:1
      -:16
      -:8 A5:1 F5:1 D5:1 F5:1 A5:2 -:2""",
    'cierre': """
      -:12 D5:1 G5:1 Bb5:1 -:1
      -:12 D5:1 F5:1 A5:1 -:1
      -:12 C#5:1 E5:1 G5:1 -:1
      -:16""",
}


def leer(texto):
    """'A4:2 -:1' -> [(casilla, duración, midi)]"""
    salida, t = [], 0
    for ficha in texto.split():
        n, d = ficha.rsplit(':', 1)
        if n != '-':
            salida.append((t, int(d), midi(n)))
        t += int(d)
    return salida, t


# ---------------- Sonidos ----------------

azar = np.random.default_rng(1973)


class Pista:
    """Cinta circular estéreo: lo que pasa del final sigue en el principio."""

    def __init__(self):
        self.x = np.zeros((2, N))

    def poner(self, onda, casilla, vol=1.0, lado=0.0, retraso=0):
        i = (np.arange(len(onda)) + int(round(casilla * CASILLA)) + retraso) % N
        for c, g in ((0, 1 - max(0, lado)), (1, 1 + min(0, lado))):
            np.add.at(self.x[c], i, onda * vol * g)

    def eco(self, casillas, vol):
        """Dos repeticiones a tiempo, cruzadas de lado"""
        k = casillas * CASILLA
        self.x = self.x + vol * np.roll(self.x[::-1], k, 1) + vol * vol * np.roll(self.x, 2 * k, 1)


def ciclo(f, forma, brillo):
    """Un ciclo de onda sin aliasing: suma solo los armónicos que caben bajo 15 kHz"""
    k = np.arange(1, max(2, int(15000 / f)) + 1)
    if forma == 'triangulo':
        a = np.where(k % 2 == 1, (-1.0) ** ((k - 1) // 2) / k ** 2, 0) * 0.81
    else:  # pulso: forma es el ancho (0,5 = cuadrada)
        a = 2 / (k * np.pi) * np.sin(np.pi * k * forma)
    a = a / (1 + (k * f / brillo) ** 2)
    fase = np.arange(2048) / 2048 * 2 * np.pi
    if forma == 'triangulo':
        return (a[:, None] * np.sin(np.outer(k, fase))).sum(0)
    return (a[:, None] * np.cos(np.outer(k, fase))).sum(0)


def tono(m, casillas, forma=0.5, brillo=6000, ataque=0.004, cae=0.0, sosten=1.0, suelta=0.03,
         vibrato=0.0, desafina=0.0, corte=0.92):
    """Una nota. cae = segundos en bajar de 1 a `sosten`; vibrato y desafina en centésimos de semitono"""
    largo = casillas * CASILLA / FS * corte
    n = int((largo + suelta) * FS)
    t = np.arange(n) / FS
    f = hz(m)
    cents = desafina + vibrato * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.16) / 0.15, 0, 1)
    fase = np.cumsum(f * 2 ** (cents / 1200)) / FS
    onda = np.interp((fase % 1) * 2048, np.arange(2049), np.append(c := ciclo(f, forma, brillo), c[0]))
    env = np.minimum(1, t / ataque)
    if cae:
        env = env * (sosten + (1 - sosten) * np.exp(-t / cae))
    env = env * np.clip((largo + suelta - t) / suelta, 0, 1)
    return onda * env


def ruido(seg, grave, agudo, cae):
    n = int(seg * FS)
    e = np.fft.rfft(azar.standard_normal(n))
    f = np.fft.rfftfreq(n, 1 / FS)
    e *= 1 / (1 + (grave / np.maximum(f, 1)) ** 4) / (1 + (f / agudo) ** 4)
    x = np.fft.irfft(e, n)
    x /= np.abs(x).max()
    t = np.arange(n) / FS
    return x * np.exp(-t / cae) * np.minimum(1, t / 0.0008) * np.clip((seg - t) / 0.004, 0, 1)


def parche(desde, hasta, cae, baja=0.03, seg=None):
    """Golpe de parche: un tono que cae"""
    seg = seg or cae * 5
    t = np.arange(int(seg * FS)) / FS
    f = hasta + (desde - hasta) * np.exp(-t / baja)
    return np.sin(2 * np.pi * np.cumsum(f) / FS) * np.exp(-t / cae) * np.minimum(1, t / 0.001) * np.clip((seg - t) / 0.01, 0, 1)


def raspa(casillas, fuerte):
    """Güiro: ruido brillante cortado en dientes, como el palito que pasa por las ranuras"""
    seg = casillas * CASILLA / FS * 0.72
    x = ruido(seg, 2600, 8200, 9)
    t = np.arange(len(x)) / FS
    ritmo = np.cumsum(np.linspace(95, 150, len(x))) / FS  # la mano acelera
    dientes = np.exp(-((ritmo % 1) * 3.2))
    return x * dientes * np.sin(np.pi * np.clip(t / seg, 0, 1)) ** 0.5 * fuerte


def campana(aguda=False):
    """Cencerro: dos cuadradas en Re y La, para que no pelee con la tonalidad"""
    t = np.arange(int(0.22 * FS)) / FS
    x = 0
    for m, v in ((74, 0.6), (81, 1.0)):
        x = x + v * np.interp((hz(m) * t % 1) * 2048, np.arange(2049), np.append(c := ciclo(hz(m), 0.5, 7000), c[0]))
    return x * (0.75 * np.exp(-t / 0.018) + 0.25 * np.exp(-t / (0.075 if aguda else 0.04))) * np.minimum(1, t / 0.0006)


BOMBO = parche(180, 62, 0.065, 0.022, 0.34) + 0.12 * np.pad(ruido(0.012, 1500, 6000, 0.004), (0, int(0.34 * FS) - int(0.012 * FS)))
CAJA = 0.55 * np.pad(parche(250, 190, 0.045, 0.015, 0.2), (0, int(0.02 * FS)))[:int(0.2 * FS)] + 0.6 * ruido(0.2, 1400, 9000, 0.045)
CONGA_ABIERTA = parche(330, 294, 0.075, 0.01, 0.35)      # Re
CONGA_GRAVE = parche(245, 220, 0.085, 0.01, 0.38)        # La
CONGA_SECA = 0.5 * parche(420, 380, 0.018, 0.01, 0.1) + 0.45 * ruido(0.1, 1200, 5000, 0.012)
PAILAS = [parche(m * 1.12, m, 0.09, 0.012, 0.4) + 0.12 * np.pad(ruido(0.05, 2000, 9000, 0.015), (0, int(0.4 * FS) - int(0.05 * FS)))
          for m in (hz(69), hz(65), hz(62), hz(57))]      # La, Fa, Re, La: el redoble baja por el acorde
PLATILLO = ruido(1.6, 3500, 12000, 0.42)
MARACA = ruido(0.05, 5500, 12000, 0.014)


# ---------------- Arreglo ----------------

def bajo_de(ac, prox, estilo):
    """Bajo que camina: la última nota del compás se acerca por grado a la fundamental que viene"""
    f, t, q = (midi(x) for x in ACORDES[ac][1].split())
    sig = midi(ACORDES[prox][1].split()[0])
    escala = [2, 4, 5, 7, 9, 10, 0 if ac in ('C', 'F', 'Bb', 'Gm') else 1]
    if sig == f:
        paso = t
    else:
        cerca = [m for m in (sig - 1, sig + 1, sig - 2, sig + 2) if m % 12 in escala]
        paso = min(cerca, key=lambda m: abs(m - q))
    if estilo == 'cumbia':
        return [(0, 6, f), (8, 4, q), (12, 4, paso)]
    if estilo == 'camina':
        return [(0, 4, f), (4, 2, t), (6, 2, f), (8, 4, q), (12, 2, paso), (14, 2, paso)]
    if estilo == 'corre':
        return [(0, 2, f), (2, 1, f), (3, 1, f), (4, 2, q), (6, 2, f), (8, 2, f), (10, 1, f), (11, 1, f), (12, 2, q), (14, 2, paso)]
    if estilo == 'larga':
        return [(0, 14, f)]
    return []


def segunda(m, ac, previa):
    """Segunda voz por debajo de la melodía: la nota del acorde a 3-9 semitonos"""
    clases = {midi(x) % 12 for x in ACORDES[ac][0].split()} | ({9} if ac == 'A7' else set())
    ops = [m - d for d in range(3, 10) if (m - d) % 12 in clases]
    return min(ops, key=lambda x: (abs(m - 4 - x) + 0.3 * abs((previa or x) - x)))


def arreglar():
    p = {k: Pista() for k in ('bombo', 'percusion', 'guiro', 'campana', 'bajo', 'teclado', 'melodia', 'segunda', 'respuesta', 'arpegio')}
    notas = []  # (voz, inicio, duración, midi, acorde) para --revisar
    acordes = [(s, i, a) for s, linea in SECCIONES for i, a in enumerate(linea.split())]
    assert len(acordes) == 56

    c0 = 0
    for seccion, linea in SECCIONES:
        ac = linea.split()
        total = len(ac)
        base = c0 * 16
        en = lambda *s: seccion in s

        # Melodía (acordeón o teclado cuadrado), segunda voz y respuestas
        if seccion in MELODIAS:
            mel, largo = leer(MELODIAS[seccion])
            assert largo == total * 16, (seccion, largo)
            previa = None
            for t, d, m in mel:
                a = ac[t // 16]
                notas.append(('melodia', base + t, d, m, a))
                if en('B'):       # teclado cuadrado, cantado
                    p['melodia'].poner(tono(m, d, 0.5, 5200, 0.008, 0.25, 0.72, 0.05, 14), base + t, 0.50)
                    p['melodia'].poner(tono(m, d, 0.25, 4200, 0.008, 0.25, 0.6, 0.05, 14, 7), base + t, 0.24)
                elif en('puente'):  # acordeón solo, lejos
                    p['melodia'].poner(tono(m, d, 0.25, 3000, 0.03, 0.5, 0.7, 0.12, 16, -4), base + t, 0.42, -0.12)
                    p['melodia'].poner(tono(m, d, 0.25, 3000, 0.03, 0.5, 0.7, 0.12, 16, 6), base + t, 0.36, 0.12)
                else:             # acordeón: dos lengüetas casi iguales que baten
                    v = 0.4 if en('intensa') else 0.38
                    p['melodia'].poner(tono(m, d, 0.25, 6000, 0.007, 0.18, 0.75, 0.03, 9, -5), base + t, v, -0.1)
                    p['melodia'].poner(tono(m, d, 0.5, 5000, 0.007, 0.18, 0.75, 0.03, 9, 5), base + t, v * 0.85, 0.1)
                if en('A3', 'intensa') or (en('B') and t >= 64) or en('cierre'):
                    previa = segunda(m, a, previa)
                    notas.append(('segunda', base + t, d, previa, a))
                    p['segunda'].poner(tono(previa, d, 0.25, 4500, 0.008, 0.18, 0.7, 0.03, 9, 3), base + t, 0.34, 0.25)
        if seccion in RESPUESTAS:
            res, largo = leer(RESPUESTAS[seccion])
            assert largo == total * 16, ('respuesta', seccion, largo)
            for t, d, m in res:
                notas.append(('respuesta', base + t, d, m, ac[t // 16]))
                p['respuesta'].poner(tono(m, d, 0.125, 7000, 0.003, 0.09, 0.35, 0.04), base + t, 0.5, -0.28)

        for i, a in enumerate(ac):
            b = base + i * 16
            ultimo = i == total - 1
            prox = acordes[(c0 + i + 1) % 56][2]
            corte = en('cierre') and ultimo          # cortes: todos callan salvo los golpes a la vez
            triada = [midi(x) for x in ACORDES[a][0].split()]

            # Bajo
            if corte:
                linea_bajo = [(0, 2, midi('A2')), (4, 1, midi('A2')), (5, 1, midi('Bb2')), (6, 2, midi('A2')), (10, 2, midi('C#3')), (12, 2, midi('E3'))]
            else:
                estilo = 'larga' if en('puente') and i < 6 else 'corre' if en('intensa', 'puente') else 'camina' if en('A2', 'B', 'A3') else 'cumbia'
                linea_bajo = bajo_de(a, prox, estilo)
            for t, d, m in linea_bajo:
                notas.append(('bajo', b + t, d, m, a))
                largo_nota = d if d > 1 else 0.9
                p['bajo'].poner(tono(m, largo_nota, 'triangulo', 9000, 0.004, 0.22, 0.62, 0.025, corte=0.85), b + t, 1.0)
                p['bajo'].poner(tono(m, largo_nota, 0.5, 750, 0.004, 0.1, 0.35, 0.025, corte=0.85), b + t, 0.42)

            # Teclado: el "chu" a contratiempo, marca de la casa de la cumbia
            if corte:
                golpes = [(0, 1.6), (6, 1.6), (12, 1.6)]
            elif en('puente'):
                golpes = [] if i < 4 else [(6, 1.2), (14, 1.2)]
            elif en('entrada') and i < 1:
                golpes = []
            elif en('intensa'):
                golpes = [(2, 1), (3, 0.8), (6, 1), (10, 1), (11, 0.8), (14, 1)]
            else:
                golpes = [(2, 1.1), (6, 1.1), (10, 1.1), (14, 1.1)]
            for t, d in golpes:
                for k, m in enumerate(triada):
                    notas.append(('teclado', b + t, d, m, a))
                    p['teclado'].poner(tono(m, d, 0.25, 3800, 0.003, 0.06, 0.45, 0.035), b + t, 0.2, (k - 1) * 0.3)
            if en('puente'):  # colchón largo, casi un órgano a lo lejos
                for k, m in enumerate(triada):
                    notas.append(('teclado', b, 15, m, a))
                    p['teclado'].poner(tono(m, 15, 0.5, 1300, 0.12, 0, 1, 0.25, 8, (k - 1) * 4), b, 0.085, (k - 1) * 0.3)

            # Arpegio de consola antigua
            if en('intensa', 'A3', 'puente'):
                arp = [triada[0] + 12, triada[1] + 12, triada[2] + 12, triada[1] + 12]
                for t in range(0, 16, 2 if en('puente') else 1):
                    m = arp[(t // (2 if en('puente') else 1)) % 4]
                    v = {'intensa': 0.12, 'A3': 0.085, 'puente': 0.15}[seccion]
                    notas.append(('arpegio', b + t, 1, m, a))
                    p['arpegio'].poner(tono(m, 1, 0.125, 5000, 0.002, 0.05, 0.3, 0.02), b + t, v * (1.25 if t % 4 == 0 else 1), 0.35 if t % 4 < 2 else -0.35)

            # ---- Percusión ----
            if corte:
                for t in (0, 6, 12):
                    p['bombo'].poner(BOMBO, b + t, 0.95)
                    p['percusion'].poner(CAJA, b + t, 0.42)
                for k, t in enumerate((8, 9, 14, 15)):
                    p['percusion'].poner(PAILAS[k], b + t, 0.5, -0.2 + 0.13 * k)
                p['guiro'].poner(raspa(3.6, 1), b + 2, 0.5, 0.3)
                continue

            # Güiro: chu, chu-cu
            for q in range(4):
                fuerza = 0.62 if en('puente') else 1
                p['guiro'].poner(raspa(2, 1.0 if q % 2 == 0 else 0.85), b + q * 4, 0.52 * fuerza, 0.3)
                p['guiro'].poner(raspa(1, 0.7), b + q * 4 + 2, 0.46 * fuerza, 0.3)
                p['guiro'].poner(raspa(1, 0.6), b + q * 4 + 3, 0.46 * fuerza, 0.3, int(0.006 * FS))

            if en('puente'):  # corazón: dos golpes graves, y un redoble que crece al final
                p['bombo'].poner(BOMBO, b, 0.75)
                p['bombo'].poner(BOMBO, b + 3, 0.45)
                if i >= 4:
                    p['bombo'].poner(BOMBO, b + 8, 0.7)
                    p['percusion'].poner(CONGA_GRAVE, b + 10, 0.4, -0.25)
                    p['percusion'].poner(CONGA_ABIERTA, b + 12, 0.42, -0.25)
                    p['percusion'].poner(CONGA_ABIERTA, b + 14, 0.42, -0.25)
                if i >= 6:
                    for t in range(0, 16, 2 if i == 6 else 1):
                        p['percusion'].poner(CAJA, b + t, 0.1 + 0.32 * ((i - 6) * 16 + t) / 32, 0.1)
                continue

            # Bombo
            for t in ((0, 4, 8, 12) if en('intensa') else (0, 8)):
                p['bombo'].poner(BOMBO, b + t, 1.0 if t % 8 == 0 else 0.85)
            if en('A3') or (en('B') and i % 2):
                p['bombo'].poner(BOMBO, b + 14, 0.6)
            # Aro y caja en los tiempos débiles
            for t in (4, 12):
                p['percusion'].poner(CAJA, b + t, 0.42 if en('intensa', 'A3', 'B') else 0.26, 0.05)
            # Congas (tumbao)
            if not (en('entrada') and i < 2):
                for t, g, v in ((2, CONGA_SECA, 0.24), (4, CONGA_SECA, 0.42), (6, CONGA_GRAVE, 0.3), (10, CONGA_SECA, 0.24), (12, CONGA_ABIERTA, 0.46), (14, CONGA_ABIERTA, 0.46)):
                    p['percusion'].poner(g, b + t, v, -0.25)
                if i % 2:
                    p['percusion'].poner(CONGA_GRAVE, b + 7, 0.4, -0.25)
            # Campana
            if en('intensa', 'A3'):
                for t in (0, 4, 8, 12):
                    p['campana'].poner(campana(t == 0), b + t, 0.3, -0.15)
                for t in (6, 14):
                    p['campana'].poner(campana(), b + t, 0.15, -0.15)
            elif en('entrada', 'B'):
                for t in (0, 6, 8, 14) if en('B') else (0, 4, 8, 12):
                    p['campana'].poner(campana(t == 0), b + t, 0.2 if t % 8 == 0 else 0.14, -0.15)
            if en('B', 'intensa', 'A3'):
                for t in range(2, 16, 4):
                    p['percusion'].poner(MARACA, b + t, 0.3, -0.4)
            # Redoble de pailas al cerrar cada frase
            if ultimo or (i == 3 and not en('entrada')):
                figura = ((8, 0), (9, 0), (10, 1), (11, 1), (12, 2), (13, 2), (14, 3)) if ultimo else ((13, 0), (14, 1), (15, 2))
                for t, k in figura:
                    p['percusion'].poner(PAILAS[k], b + t, 0.44, -0.3 + 0.2 * k)
        if en('A', 'B', 'intensa', 'A3', 'puente'):
            p['percusion'].poner(PLATILLO, base, 0.2 if en('A', 'puente') else 0.3, 0.2)
        c0 += total
    return p, notas


VOLUMENES = {'bombo': 0.78, 'percusion': 1.35, 'guiro': 2.20, 'campana': 2.90, 'bajo': 0.36, 'teclado': 1.95,
             'melodia': 0.86, 'segunda': 0.92, 'respuesta': 1.70, 'arpegio': 2.80}


def mezclar(p):
    p['melodia'].eco(3, 0.20)
    p['respuesta'].eco(3, 0.28)
    p['arpegio'].eco(3, 0.25)
    # El bajo se agacha un poco con cada bombo: así ambos se entienden
    env = np.abs(p['bombo'].x[0])
    k = int(0.03 * FS)
    env = np.convolve(np.concatenate([env[-k:], env]), np.ones(k) / k, 'valid')[:N]
    p['bajo'].x = p['bajo'].x * (1 - 0.35 * np.minimum(1, env / 0.45))
    return sum(VOLUMENES[k] * v.x for k, v in p.items())


def pasaaltos(x, f0):
    """Filtro circular (por FFT): no rompe el bucle"""
    e = np.fft.rfft(x, axis=1)
    f = np.fft.rfftfreq(N, 1 / FS)
    return np.fft.irfft(e * (f ** 4 / (f ** 4 + f0 ** 4)), N, axis=1)


def freno(x, techo):
    """Limitador circular con anticipación: nunca pasa del techo y no deja chasquidos"""
    from scipy.ndimage import minimum_filter1d
    pico = np.abs(x).max(0)
    g = np.minimum(1, techo / np.maximum(pico, 1e-9))
    v = int(0.004 * FS) | 1
    g = minimum_filter1d(g, 2 * v + 1, mode='wrap')
    largo = int(0.02 * FS)  # suavizado de la ganancia, también circular
    nucleo = np.hanning(v)
    nucleo /= nucleo.sum()
    g2 = np.convolve(np.concatenate([g[-largo:], g, g[:largo]]), nucleo, 'same')[largo:largo + N]
    return x * g2, g2


def guardar(x, ruta):
    datos = np.clip(x.T, -1, 1).astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(FS), '-i', '-',
                    '-c:a', 'pcm_s24le', ruta], input=datos, check=True)


def lufs(ruta):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-i', ruta, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(s[s.rindex('I:') + 2:].split()[0])


def revisar(notas):
    clases = {a: {midi(x) % 12 for x in v[0].split() + v[1].split()} for a, v in ACORDES.items()}
    nombre = lambda m: ['Do', 'Do#', 'Re', 'Mib', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'Sib', 'Si'][m % 12] + str(m // 12 - 1)
    print('Notas de la melodía de 3 o más casillas fuera del acorde:')
    for v, t, d, m, a in notas:
        if v in ('melodia', 'segunda', 'respuesta') and d >= 3 and m % 12 not in clases[a]:
            print('  compás %d, casilla %d: %s %s sobre %s, dura %d' % (t // 16 + 1, t % 16 + 1, v, nombre(m), a, d))
    print('Semitonos que suenan juntos (incluye novenas menores) por 2 o más casillas:')
    for i, (v, t, d, m, a) in enumerate(notas):
        if v != 'melodia':
            continue
        for v2, t2, d2, m2, _ in notas:
            junto = min(t + d, t2 + d2) - max(t, t2)
            if v2 != 'melodia' and junto >= 2 and abs(m - m2) % 12 in (1, 11):
                print('  compás %d, casilla %d: %s contra %s %s por %.1f' % (t // 16 + 1, t % 16 + 1, nombre(m), v2, nombre(m2), junto))


if __name__ == '__main__':
    pistas, notas = arreglar()
    if '--revisar' in sys.argv:
        revisar(notas)
    ruta = [a for a in sys.argv[1:] if not a.startswith('--')][0]
    x = pasaaltos(mezclar(pistas), 38)
    x /= np.sqrt((x ** 2).mean()) / 0.14
    ganancia = 1.0
    for _ in range(5):  # busca la sonoridad pedida pasando siempre por el limitador
        y, g = freno(np.tanh(x * ganancia * 0.9) / 0.9, PICO)
        guardar(y, ruta)
        dif = SONORIDAD - lufs(ruta)
        if abs(dif) < 0.1:
            break
        ganancia *= 10 ** (dif / 20)
    print('Limitador: baja como máximo %.1f dB, trabaja el %.1f %% del tiempo' % (20 * np.log10(g.min()), 100 * (g < 0.89).mean()))
    print('Pistas (RMS dB): ' + ' · '.join('%s %.1f' % (k, 20 * np.log10(np.sqrt(((v.x * VOLUMENES[k]) ** 2).mean()))) for k, v in pistas.items()))
