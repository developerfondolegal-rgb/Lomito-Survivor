#!/usr/bin/env python3
"""Dibuja los iconos de las cartas de nivel (48x48) y escribe src/iconos_cartas.js.

Uso (desde la carpeta del juego):  python3 herramientas/cartas/iconos.py [hoja.png]

Cada icono es una lista de piezas. Una pieza es una forma (en coordenadas de 0 a 48), un color
base y cuanto se "infla": de ahi salen solos el volumen, la luz del farol (arriba a la derecha)
y la sombra azulada. Para cambiar un icono basta con mover sus formas.
"""
import json
import math
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

N, SS = 48, 6
G = N * SS
LUZ = np.array([0.52, -0.62, 0.59])
TINTA = (18, 14, 34)


def lienzo():
    im = Image.new('L', (G, G), 0)
    return im, ImageDraw.Draw(im)


def esc(pts):
    return [(x * SS, y * SS) for x, y in pts]


def poli(*pts, suave=0.0):
    im, d = lienzo()
    d.polygon(esc(pts), fill=255)
    return suavizar(im, suave)


def suavizar(im, r):
    if r:
        im = im.filter(ImageFilter.GaussianBlur(r * SS))
    return np.asarray(im) > 127


def elipse(cx, cy, rx, ry, giro=0):
    y, x = np.mgrid[0:G, 0:G] / SS
    a = math.radians(giro)
    u = (x - cx) * math.cos(a) + (y - cy) * math.sin(a)
    v = -(x - cx) * math.sin(a) + (y - cy) * math.cos(a)
    return (u / rx) ** 2 + (v / ry) ** 2 <= 1


def trazo(pts, g0, g1=None):
    """Linea curva (pasa por los puntos) de grosor g0 al inicio y g1 al final."""
    g1 = g0 if g1 is None else g1
    im, d = lienzo()
    P = [pts[0]] + list(pts) + [pts[-1]]
    n = 24
    tramos = len(pts) - 1
    for i in range(tramos):
        p0, p1, p2, p3 = P[i:i + 4]
        for k in range(n + 1):
            t = k / n
            f = lambda a, b, c, e: 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3)
            x, y = f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])
            r = (g0 + (g1 - g0) * (i + t) / tramos) / 2 * SS
            d.ellipse([x * SS - r, y * SS - r, x * SS + r, y * SS + r], fill=255)
    return np.asarray(im) > 127


def arco(cx, cy, r, a0, a1, g):
    return trazo([(cx + math.cos(math.radians(a0 + (a1 - a0) * k / 8)) * r,
                   cy + math.sin(math.radians(a0 + (a1 - a0) * k / 8)) * r) for k in range(9)], g)


def distancia(m):
    """Distancia al borde (por erosiones, suficiente para dar volumen)."""
    d = np.zeros(m.shape)
    im = Image.fromarray((m * 255).astype('uint8'))
    k = 0
    while np.asarray(im).max() and k < 40:
        d += np.asarray(im) > 127
        im = im.filter(ImageFilter.MinFilter(3 if k % 2 else 5))
        # con 3 y 5 alternados avanza 1,5 px por paso
        k += 1
    b = Image.fromarray(np.clip(d * 6, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(SS * 0.55))
    return np.asarray(b) / 6 * 1.5


def mezcla(a, b, k):
    return tuple(a[i] + (b[i] - a[i]) * k for i in range(3))


def hexa(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def rampa(base):
    b = hexa(base)
    return [mezcla(b, (22, 16, 62), 0.62), mezcla(b, (40, 24, 84), 0.36), b,
            mezcla(b, (255, 214, 150), 0.34), mezcla(b, (255, 244, 214), 0.72)]


class Icono:
    def __init__(self):
        self.rgb = np.zeros((N, N, 3))
        self.a = np.zeros((N, N), bool)

    def p(self, m, color, infla=7, borde=True, luz=None, plano=False):
        """Agrega una pieza. infla = redondez en px; luz = marca de brillo; plano = sin volumen (luces)."""
        cob = m.reshape(N, SS, N, SS).mean((1, 3))
        dentro = cob > 0.45
        if borde:
            g = np.zeros((N + 2, N + 2), bool)
            g[1:-1, 1:-1] = dentro
            v = g[:-2, 1:-1] | g[2:, 1:-1] | g[1:-1, :-2] | g[1:-1, 2:]
            r = v & ~dentro
            self.rgb[r] = TINTA
            self.a |= r
        R = rampa(color)
        if plano:
            self.rgb[dentro] = R[2]
        else:
            d = np.minimum(distancia(m) / SS / infla, 1)
            h = np.sqrt(np.maximum(0, 1 - (1 - d) ** 2)) * infla * SS
            gy, gx = np.gradient(h)
            nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
            lam = (-gx * nz) * LUZ[0] + (-gy * nz) * LUZ[1] + nz * LUZ[2]
            w = m.reshape(N, SS, N, SS).sum((1, 3)) + 1e-6
            lam = (lam * m).reshape(N, SS, N, SS).sum((1, 3)) / w
            niveles = np.digitize(lam, [0.06, 0.40, 0.74, 0.93])
            for k in range(5):
                self.rgb[dentro & (niveles == k)] = R[k]
        self.a |= dentro
        return self

    def px(self, color, *puntos):
        for x, y in puntos:
            self.rgb[int(y), int(x)] = hexa(color)
            self.a[int(y), int(x)] = True
        return self


HUESO, ENCIA, SANGRE = '#efe2c4', '#c23a56', '#d8433f'
CAFE, NEGRO, PELO = '#9a6238', '#3a3654', '#8b5e3c'
LUZF, CELESTE, AMAR = '#ffd277', '#7fd4ff', '#ffc93c'
I = {}


def icono(f):
    I[f.__name__] = f()
    return f


def diente(x, y, w, h):
    return poli((x - w / 2, y), (x + w / 2, y), (x + w * .28, y + h * .6), (x, y + h), (x - w * .28, y + h * .6), suave=.35)


@icono
def mordidaRapida():
    i = Icono()
    for y, x0 in ((13, 1), (24, 0), (35, 1)):
        i.p(trazo([(x0 + 1, y), (x0 + 9, y)], .9, 2.2), LUZF, borde=False, plano=True)
    i.p(poli((12, 7), (40, 4), (46, 11), (45, 18), (14, 18), (11, 13), suave=1.6), ENCIA, 6)
    i.p(poli((12, 41), (40, 44), (46, 37), (45, 30), (14, 30), (11, 35), suave=1.6), ENCIA, 6)
    for x, w, h in ((21, 5, 5), (26.5, 5, 5), (32, 5, 5), (42.5, 4, 5)):
        i.p(diente(x, 16, w, h), HUESO, 3)
        i.p(np.flipud(diente(x, 16, w, h)), HUESO, 3)
    for x in (15.5, 37.5):
        i.p(diente(x, 15, 7, 13), HUESO, 4)
        i.p(np.flipud(diente(x, 15, 7, 13)), HUESO, 4)
    return i


@icono
def colmillos():
    i = Icono()
    i.p(poli((9, 6), (38, 5), (41, 13), (36, 17), (13, 18), (7, 13), suave=2), ENCIA, 6)
    i.p(poli((12, 14), (35, 13), (35, 24), (31, 34), (23, 45), (20, 45), (18, 34), (13, 24), suave=1.6), HUESO, 11)
    i.p(poli((9, 5), (38, 4), (40, 10), (34, 14.5), (28, 12), (23, 15), (17, 12), (12, 15), (7, 11), suave=1.2), ENCIA, 5)
    i.p(poli((20.5, 38), (25.5, 37), (23, 45.5), (21, 45.5), suave=.6), SANGRE, 3, borde=False)
    i.p(elipse(34.5, 42, 2, 2.6), SANGRE, 3)
    return i


def huella(i, cx, cy, e, col, giro=0):
    a = math.radians(giro)
    def g(x, y):
        return cx + (x * math.cos(a) - y * math.sin(a)) * e, cy + (x * math.sin(a) + y * math.cos(a)) * e
    i.p(poli(*[g(x, y) for x, y in ((-9, 12), (-10, 6), (-5, 0), (0, -2), (5, 0), (10, 6), (9, 12), (4, 12), (0, 10.5), (-4, 12))], suave=1.3 * e), col, 7 * e)
    for x, y, r in ((-12.5, -3, -22), (-5, -10, -8), (5, -10, 8), (12.5, -3, 22)):
        i.p(elipse(*g(x, y), 3.9 * e, 5.4 * e, r + giro), col, 4.5 * e)


@icono
def patasLigeras():
    i = Icono()
    for y, x0, l in ((12, 1, 9), (23, 0, 8), (33, 2, 9), (41, 5, 9)):
        i.p(trazo([(x0 + 1, y), (x0 + l, y)], .9, 2.2), CELESTE, borde=False, plano=True)
    huella(i, 29, 25, 1.08, '#f0943a', 14)
    return i


@icono
def pellejoDuro():
    i = Icono()
    i.p(poli((24, 3), (30, 7), (42, 8), (43, 22), (38, 34), (24, 45.5), (10, 34), (5, 22), (6, 8), (18, 7), suave=1.4), '#7a4726', 6)
    i.p(poli((24, 9), (29, 12), (37, 13), (37.5, 22), (33.5, 31), (24, 39), (14.5, 31), (10.5, 22), (11, 13), (19, 12), suave=1), '#b0713c', 9, borde=False)
    for (x, y) in ((10, 11), (17, 9.6), (31, 9.6), (38, 11), (39.6, 18), (38.4, 25), (35, 31.6), (29.6, 37.4), (18.4, 37.4), (13, 31.6), (9.6, 25), (8.4, 18)):
        i.p(elipse(x, y, 1.15, 1.15), '#f3dcab', borde=False, plano=True)
    i.p(trazo([(17, 27), (22, 22), (31, 17)], 1.7), '#5a3018', borde=False, plano=True)
    for x, y in ((19, 24.6), (23, 21.4), (27.6, 19)):
        i.p(trazo([(x - 1.4, y - 2.6), (x + 1.6, y + 2.6)], 1.2), '#f3dcab', borde=False, plano=True)
    return i


@icono
def olfato():
    i = Icono()
    for x, y in ((6, 9), (24, 6), (42, 9)):
        i.p(trazo([(x, y + 5), (x - 2.2, y + 2), (x + 2, y - 1.4), (x, y - 5)], 2), CELESTE, borde=False, plano=True)
    i.p(poli((14, 16), (34, 16), (40, 25), (46, 33), (43, 42), (34, 45), (14, 45), (5, 42), (2, 33), (8, 25), suave=2.4), '#a9743f', 9)
    i.p(elipse(15.4, 35.6, 10.4, 8), '#dcaa70', 8, borde=False)
    i.p(elipse(32.6, 35.6, 10.4, 8), '#dcaa70', 8, borde=False)
    i.p(trazo([(24, 30), (24, 37), (17, 42), (10, 41)], 1.7) | trazo([(24, 37), (31, 42), (38, 41)], 1.7), '#4a2a1a', borde=False, plano=True)
    for x, y in ((11, 35), (15, 38), (11, 39), (37, 35), (33, 38), (37, 39)):
        i.p(elipse(x, y, .8, .8), '#7b4b2b', borde=False, plano=True)
    i.p(poli((11, 19), (16, 15), (32, 15), (37, 19), (35, 26), (27, 32), (21, 32), (13, 26), suave=1.7), NEGRO, 7)
    i.p(elipse(18, 24.4, 2.9, 2.4, 30), '#100c20', borde=False, plano=True)
    i.p(elipse(30, 24.4, 2.9, 2.4, -30), '#100c20', borde=False, plano=True)
    i.p(elipse(26.4, 18, 5.4, 1.4), '#e9f1ff', borde=False, plano=True)
    return i


def cabeza(i, dx=0, dy=0, col='#8d5a34', claro='#d9a56c'):
    """Perro de perfil ladrando hacia la derecha."""
    m = lambda *p, s=1: poli(*[(x + dx, y + dy) for x, y in p], suave=s)
    i.p(m((1, 45), (3, 28), (9, 19), (20, 20), (22, 34), (17, 46), (2, 47)), col, 9)
    i.p(m((8, 31), (17, 29), (29, 34), (30, 39), (24, 41), (12, 39), s=1.1), claro, 4)
    i.p(m((13, 28), (27, 33), (27, 36), (14, 34), s=.8), '#e0566c', 3)
    i.p(m((6, 21), (9, 12), (18, 9), (24, 12), (35, 14), (37, 19), (34, 23), (23, 25), (14, 30), (6, 30), s=1.5), col, 8)
    i.p(m((22, 18.5), (35, 17), (35, 22), (24, 25), (16, 28), (15, 24), s=1), claro, 4, borde=False)
    i.p(m((27, 21.5), (31.2, 21), (30, 27.4), (28.6, 27.4), s=.3), HUESO, 2)
    i.p(m((26, 35), (29, 35.4), (28, 30), (27, 30), s=.2), HUESO, 2)
    i.p(m((4, 24), (3, 13), (8, 6), (13, 11), (12, 21), (8, 28), s=1.2), '#5f3a22', 5)
    i.p(elipse(35 + dx, 15 + dy, 3, 2.7), NEGRO, 3)
    i.p(elipse(20.5 + dx, 14.8 + dy, 1.7, 1.9), '#120d22', plano=True, borde=False)
    i.px('#ffffff', (21 + dx, 14 + dy))


@icono
def ladrido():
    i = Icono()
    for r, g in ((9, 2.2), (15, 2.6)):
        i.p(arco(29, 26, r, -42, 42, g), '#ffe6a8', borde=True, plano=True)
    cabeza(i, -1, 0)
    return i


@icono
def ladridoFuerte():
    i = Icono()
    for r, g, c in ((8, 2.6, '#ffd277'), (13.5, 3, '#ff9a3c'), (19.4, 3.4, '#ff5b4a')):
        i.p(arco(26, 26, r, -52, 52, g), c, borde=True, plano=True)
    cabeza(i, -4, 0, '#6a4a6a', '#b98fa0')
    return i


@icono
def rasguno():
    i = Icono()
    for k, (x, y) in enumerate(((3, 13), (13, 6), (24, 4))):
        q = [(x + 18, y), (x + 14, y + 13), (x + 6, y + 25), (x - 1, y + 33)]
        a = trazo(q[:2] + [q[2]], 5.6, 4.2) | trazo(q[1:], 4.6, .6)
        i.p(a, '#c22b3c', 3)
        b = trazo([(px + .3, py) for px, py in q[:3]], 2.4, 1.8) | trazo(q[1:], 1.9, .4)
        i.p(b, '#ffe3c2', borde=False, plano=True)
    for x, y in ((41, 34), (36, 41), (44, 24)):
        i.p(elipse(x, y, 1.5, 1.5), '#ff7a5c', borde=True, plano=True)
    return i


@icono
def escarbar():
    i = Icono()
    for x, y, r in ((11, 9, 3), (21, 5, 2.4), (8, 19, 2), (36, 7, 2.8), (41, 16, 2)):
        i.p(elipse(x, y, r, r * .85, 20), '#8a5a3c', 3)
    # hueso a medio enterrar
    h = trazo([(22, 34), (31, 15)], 5) | elipse(28.6, 12.8, 3.6, 3.6) | elipse(34, 15.4, 3.6, 3.6)
    i.p(h, HUESO, 4)
    i.p(poli((2, 44), (6, 35), (13, 31), (18, 27), (25, 29), (32, 27), (39, 32), (44, 37), (46, 44), suave=1.8), '#7c4f35', 9)
    for x, y in ((12, 37), (20, 34), (29, 38), (37, 36), (24, 41)):
        i.p(elipse(x, y, 1.7, 1.1), '#b98058', borde=False, plano=True)
    return i


@icono
def patada():
    i = Icono()
    i.p(poli((37, 16), (39, 25), (47, 25), (41, 31), (45, 39), (37, 36), (31, 43), (30, 34), (22, 33), (29, 27), (27, 19), (34, 23)), AMAR, 6)
    i.p(poli((36, 23), (37, 27.6), (41, 28), (38, 31), (39.6, 35), (36, 33.6), (32.6, 37), (32.4, 32), (29, 31), (32, 28.4), (31.4, 24.6), (34.6, 26.4)), '#fff4cf', borde=False, plano=True)
    i.p(poli((1, 3), (15, 2), (21, 10), (20, 18), (14, 23), (6, 21), (1, 15), suave=1.6), PELO, 9)
    i.p(trazo([(14, 17), (20, 21), (17, 27)], 9.5, 6.4) | trazo([(17, 27), (24, 30), (31, 31)], 6.6, 7.4), PELO, 5)
    i.p(elipse(33, 31.4, 5.6, 4.7, 6), '#d9a56c', 4)
    for y in (29.4, 33):
        i.p(trazo([(35, y), (38, y + .3)], 1), '#5f3a22', borde=False, plano=True)
    return i


@icono
def caca():
    i = Icono()
    c = '#80502f'
    i.p(elipse(24, 39, 19, 6.6), c, 7)
    i.p(elipse(24.6, 29.6, 14.4, 6.6, -4), c, 7)
    i.p(elipse(23.6, 20.4, 9.8, 5.8, 4), c, 6)
    i.p(poli((16, 17), (19, 11), (27, 8), (26, 3.4), (33, 8), (32, 16), (25, 20), suave=1.5), c, 5)
    for x, y, s in ((7, 12, 1), (41, 17, -1)):
        i.p(trazo([(x, y + 8), (x - 2 * s, y + 5), (x + 2 * s, y + 1), (x, y - 3)], 1.9), '#a7d85a', borde=True, plano=True)
    return i


def gota(x, y, r):
    return poli((x, y - r * 2.1), (x + r * .78, y - r * .5), (x - r * .78, y - r * .5)) | elipse(x, y, r, r)


@icono
def meada():
    i = Icono()
    c = '#f2c230'
    i.p(elipse(24, 39.4, 21, 6.4), '#c98f1c', 5)
    i.p(elipse(24, 38.6, 15, 3.9), c, 4, borde=False)
    i.p(elipse(25, 38.4, 7.4, 1.6), '#fff0a6', borde=False, plano=True)
    i.p(gota(24, 22.5, 8.4), c, 8)
    i.p(gota(9.5, 25, 3.7), c, 4)
    i.p(gota(39, 17, 4.3), c, 4)
    i.p(elipse(27.4, 21, 1.6, 2.6, 24), '#fffbe0', borde=False, plano=True)
    return i


@icono
def hedor():
    i = Icono()
    c = '#7fb843'
    i.p(elipse(15, 29, 11.5, 9.6), c, 8)
    i.p(elipse(34, 30, 11.4, 9.2), c, 8)
    i.p(elipse(25, 20, 13, 11.4), c, 9)
    i.p(elipse(24, 34, 12, 8.4), c, 8, borde=False)
    i.p(trazo([(18, 29), (22, 32.4), (27, 32.4), (31, 29)], 1.7), '#33571f', borde=False, plano=True)
    for x in (19, 30):
        i.p(trazo([(x - 2.4, 21), (x + 2.4, 24.6)], 1.7), '#24401a', borde=False, plano=True)
        i.p(trazo([(x + 2.4, 21), (x - 2.4, 24.6)], 1.7), '#24401a', borde=False, plano=True)
    for x, y in ((6, 9), (42, 8), (42, 43)):
        i.p(elipse(x - 2.6, y - 1.8, 2.4, 1.5, 35) | elipse(x + 2.6, y - 1.8, 2.4, 1.5, -35), '#cfe6ff', plano=True)
        i.p(elipse(x, y + .8, 1.7, 2.5), '#5b4d7d', 3)
    return i


@icono
def enfriamiento():
    i = Icono()
    vid = poli((12, 9), (36, 9), (35, 16), (27, 24), (35, 32), (36, 39), (12, 39), (13, 32), (21, 24), (13, 16), suave=1)
    i.p(vid, '#9fd6f2', 6)
    i.p(poli((15.6, 14), (32.4, 14), (31, 17), (24.6, 23), (23.4, 23), (17, 17), suave=.5), AMAR, 4, borde=False)
    i.p(poli((14.8, 37), (16, 33), (24, 28), (32, 33), (33.2, 37), suave=.7), AMAR, 4, borde=False)
    i.p(trazo([(24, 23), (24, 30)], 1.3), '#ffe48a', borde=False, plano=True)
    for y in (6.4, 41.6):
        i.p(poli((8, y - 3.4), (40, y - 3.4), (40, y + 3.4), (8, y + 3.4), suave=.9), '#a8632f', 4)
    i.p(trazo([(31, 12), (30, 16)], 1.4), '#ffffff', borde=False, plano=True)
    for y in (14, 24, 34):
        i.p(trazo([(1.4, y), (6, y)], .8, 1.8), CELESTE, borde=False, plano=True)
        i.p(trazo([(46.6, y), (42, y)], .8, 1.8), CELESTE, borde=False, plano=True)
    return i


def corazon(x, y, r):
    return elipse(x - r * .5, y, r * .62, r * .62) | elipse(x + r * .5, y, r * .62, r * .62) | poli((x - r * 1.05, y + r * .24), (x + r * 1.05, y + r * .24), (x, y + r * 1.4))


@icono
def regeneracion():
    i = Icono()
    i.p(poli((1, 7), (25, 4), (30, 9), (28, 17), (16, 20), (1, 20), suave=1.8), PELO, 7)
    i.p(poli((1, 17), (17, 16), (27, 13), (25, 20), (14, 23), (1, 24), suave=1), '#6b1f33', 4)
    i.p(poli((8, 17), (20, 16), (25, 22), (27, 31), (25, 40), (18, 43), (12, 39), (13, 30), (9, 24), suave=1.8), '#ee6d86', 7)
    i.p(trazo([(16, 21), (19, 29), (19, 37)], 1.5), '#b63c5a', borde=False, plano=True)
    i.p(elipse(27, 7.6, 3.6, 3.1), NEGRO, 3)
    i.p(corazon(37, 26, 7.6), '#f0454f', 6)
    i.p(corazon(39.4, 11, 4.2), '#f0454f', 4)
    i.p(elipse(40.4, 24.4, 1.7, 1.2, -30), '#ffe2dc', borde=False, plano=True)
    return i


@icono
def armadura():
    i = Icono()
    def mechon(x, y, w, h, c, giro=0):
        a = math.radians(giro)
        q = [(-w, -h * .5), (0, -h * .72), (w, -h * .5), (w * .9, h * .1), (w * .3, h), (0, h * .42), (-w * .5, h * .8), (-w * .9, h * .1)]
        i.p(poli(*[(x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a)) for u, v in q], suave=.5), c, 5)
    for k in range(11):
        a = 180 + 180 * (k + .5) / 11
        r = math.radians(a)
        mechon(24 + math.cos(r) * 15.5, 22 + math.sin(r) * 12.5, 5.4, 8, '#7a6a72', a - 90)
    for y, n, w, c in ((37, 2, 9, '#7a6a72'), (32, 4, 9, '#93838a'), (25, 5, 8.2, '#a99aa0'), (18, 4, 8.4, '#c2b6b8'), (12, 2, 9, '#ddd3d0')):
        for k in range(n):
            x = 24 + (k - (n - 1) / 2) * w
            mechon(x, y, w * .64, 7.6, c, (x - 24) * -.9)
    return i


@icono
def suerte():
    i = Icono()
    i.p(trazo([(24, 25), (27, 36), (33, 45)], 3, 3.8), '#3a8a3f', 3)
    for a in (0, 90, 180, 270):
        r = math.radians(a - 90)
        cx, cy = 24 + math.cos(r) * 11, 22 + math.sin(r) * 11
        ux, uy = math.cos(r), math.sin(r)
        vx, vy = -uy, ux
        h = elipse(cx + vx * 4.6 + ux * 1.6, cy + vy * 4.6 + uy * 1.6, 5.9, 5.9) | elipse(cx - vx * 4.6 + ux * 1.6, cy - vy * 4.6 + uy * 1.6, 5.9, 5.9)
        h |= poli((24, 22), (cx + vx * 9.6, cy + vy * 9.6), (cx - vx * 9.6, cy - vy * 9.6))
        i.p(h, '#4fb552', 6)
        i.p(trazo([(24 + ux * 2, 22 + uy * 2), (cx + ux * 3, cy + uy * 3)], 1.3), '#a9e88f', borde=False, plano=True)
    return i


LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'


def datos(ic):
    colores, filas = {}, []
    for y in range(N):
        fila = ''
        for x in range(N):
            if not ic.a[y, x]:
                fila += '.'
                continue
            c = tuple(int(round(v)) for v in ic.rgb[y, x])
            if c not in colores:
                colores[c] = LETRAS[len(colores)]
            fila += colores[c]
        filas.append(fila)
    return {'colores': {l: (c[0] << 16) | (c[1] << 8) | c[2] for c, l in colores.items()}, 'cuadros': [filas]}


if __name__ == '__main__':
    sal = ['// Iconos de las cartas de nivel (48x48). GENERADO por herramientas/cartas/iconos.py: no se edita a mano.',
           '// Mismo formato de los demas dibujos del juego ({ colores, cuadros }).', 'const ICONOS_CARTAS = {']
    for k, ic in I.items():
        sal.append('  ' + k + ': ' + json.dumps(datos(ic), separators=(',', ':')) + ',')
    sal[-1] = sal[-1].rstrip(',')
    sal.append('};')
    open('src/iconos_cartas.js', 'w').write('\n'.join(sal) + '\n')
    if len(sys.argv) > 1:
        Z, C = 4, 6
        n = len(I)
        hoja = Image.new('RGB', (C * (N * Z + 12), math.ceil(n / C) * (N * Z + 12)), (27, 33, 72))
        for k, ic in enumerate(I.values()):
            im = Image.fromarray(np.dstack([ic.rgb, ic.a * 255.]).round().astype('uint8'), 'RGBA').resize((N * Z, N * Z), 0)
            hoja.paste(im, (6 + k % C * (N * Z + 12), 6 + k // C * (N * Z + 12)), im)
        hoja.save(sys.argv[1])
    print(len(I), 'iconos')
