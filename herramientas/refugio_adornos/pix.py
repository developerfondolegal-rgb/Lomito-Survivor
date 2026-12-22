# Pinceles para los adornos del refugio: cajas con luz arriba a la izquierda, volúmenes suaves, contorno y letras chicas.
# Los volúmenes (Lienzo) y los perros salen de las herramientas de personajes, para que todo sea del mismo estilo.
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as N
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'personajes'))
import rig as RIG

OSC = '#14101c'                                                          # contorno de todo
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
col = lambda c: h(c) if isinstance(c, str) else c
# Cinco tonos por material, de la sombra (fría) a la luz (cálida)
Q = dict(
    madera=['#2e1a18', '#52301f', '#7e4c2a', '#a86c38', '#d49a54'], madera2=['#24161a', '#40261f', '#5e3a28', '#7e5234', '#a47244'],
    pino=['#5a3a24', '#86592e', '#b5823f', '#d9a95a', '#f4d088'], roble=['#3a1a14', '#66321f', '#96562c', '#c17e40', '#ecb76a'],
    caoba=['#1e0c14', '#40161c', '#6a2626', '#944034', '#ca7450'], carton=['#5c3c22', '#8a6034', '#b8884c', '#d8ac6c', '#f0d09a'],
    hierro=['#0e0f18', '#1c1f2c', '#2e3344', '#465064', '#74809a'], goma=['#0c0d16', '#1b1d2a', '#2d313f', '#474d5f', '#77809a'],
    lata=['#3a4458', '#5c6a80', '#8896a8', '#b4c2ce', '#e8f2f6'], cobre=['#5a2418', '#8c3e20', '#c4662c', '#ec9848', '#ffd490'],
    oro=['#5e3010', '#a06018', '#dc9824', '#fbcc4c', '#fff4b4'], bronce=['#4a2a12', '#7e4c1a', '#b87c2c', '#e4b048', '#fff0a8'],
    oxido=['#3a1a18', '#66301f', '#944a28', '#bc6a38', '#e09a5c'], celeste=['#1c4a5c', '#2c7084', '#4a9cac', '#7cc8cc', '#bcece4'],
    menta=['#1e463f', '#2f6c60', '#4e9a86', '#80c4a8', '#c0ecd0'], mostaza=['#6a4214', '#96641c', '#c89030', '#ecbc50', '#ffe28c'],
    greda=['#4c2020', '#7c3626', '#b05434', '#d87c4a', '#f8b07c'], piedra=['#2a2e44', '#454b62', '#686f86', '#929bb0', '#c4ccd8'],
    hoja=['#0e2c20', '#18492c', '#2a7038', '#4c9a48', '#8cc860'], gomero=['#08231f', '#103c2c', '#1c5c3a', '#34844a', '#84c078'],
    morado=['#2e1a44', '#4c2c6c', '#7446a0', '#a06ccc', '#d0a4f0'], crema=['#8c6c54', '#b8946c', '#dcc090', '#f2deb0', '#fff6d8'],
    vino=['#3a1024', '#601c34', '#902e44', '#bc4c58', '#e88484'], rojo=['#5c1026', '#94182e', '#cc2a36', '#f0503e', '#ff9468'],
    tela=['#1c2c5c', '#2c4888', '#4470b8', '#74a0dc', '#b4d4f8'], blanco=['#6c7494', '#a0a8c0', '#d0d6e0', '#eef0f0', '#ffffff'],
    agua=['#163a6c', '#1f5c9c', '#3488c8', '#64bce8', '#c4f0ff'], cielo=['#3a6aa0', '#5490c0', '#7cb8dc', '#a8dcf0', '#e0f8ff'],
    brasa=['#6a1410', '#b02c10', '#f06418', '#ffac30', '#fff0a0'])


class C:
    """Lienzo de píxeles con luz arriba a la izquierda"""
    def __init__(s, w, hh): s.im = Image.new('RGBA', (w, hh)); s.d = ImageDraw.Draw(s.im); s.w = w; s.h = hh
    def r(s, x, y, w, hh, c):
        if w > 0 and hh > 0: s.d.rectangle((x, y, x + w - 1, y + hh - 1), fill=col(c))
    def l(s, x0, y0, x1, y1, c, w=1): s.d.line((x0, y0, x1, y1), fill=col(c), width=w)
    def p(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.im.putpixel((int(x), int(y)), col(c))
    def ps(s, pts, c):
        for x, y in pts: s.p(x, y, c)
    def e(s, x0, y0, x1, y1, c): s.d.ellipse((x0, y0, x1, y1), fill=col(c))
    def pol(s, pts, c): s.d.polygon(pts, fill=col(c))
    def b(s, x, y, w, hh, q):
        """Caja en relieve"""
        s.r(x, y, w, hh, q[2]); s.r(x, y + hh - 1, w, 1, q[0]); s.r(x + w - 1, y, 1, hh, q[1]); s.r(x, y, 1, hh - 1, q[3]); s.r(x, y, w - 1, 1, q[4])
    def hun(s, x, y, w, hh, q, fondo=None):
        """Panel hundido: sombra arriba a la izquierda, luz abajo"""
        s.r(x, y, w, hh, fondo or q[2]); s.r(x, y, w, 1, q[0]); s.r(x, y, 1, hh, q[1]); s.r(x, y + hh - 1, w, 1, q[3]); s.r(x + w - 1, y, 1, hh, q[3])
    def veta(s, x, y, w, hh, q, n=6, sem=1, vert=False):
        """Vetas de madera: rayitas más oscuras y más claras"""
        r = np.random.default_rng(sem)
        for i in range(n):
            t = q[1] if i % 3 else q[3]; k = int(r.integers(2, 6)); X = x + int(r.integers(0, max(1, w - (1 if vert else k)))); Y = y + int(r.integers(0, max(1, hh - (k if vert else 1))))
            s.r(X, Y, 1 if vert else k, k if vert else 1, t)
    def pon(s, im, x, y):
        x, y = int(x), int(y)
        if x < 0 or y < 0: im = im.crop((max(0, -x), max(0, -y), im.width, im.height)); x, y = max(0, x), max(0, y)
        if im.width and im.height: s.im.alpha_composite(im, (x, y))
    def pie(s, im, x, y): s.pon(im, x - im.width // 2, y - im.height)
    def t(s, x, y, txt, c, sep=1):
        """Letras de 3x5"""
        for ch in txt:
            f = LETRA.get(ch)
            if f is None: x += 2; continue
            for j, fila in enumerate(f):
                for i, v in enumerate(fila):
                    if v == '#': s.p(x + i, y + j, c)
            x += len(f[0]) + sep
        return x


LETRA = {k: v.split('/') for k, v in dict(
    A='.#./#.#/###/#.#/#.#', B='##./#.#/##./#.#/##.', C='.##/#../#../#../.##', D='##./#.#/#.#/#.#/##.', E='###/#../##./#../###', F='###/#../##./#../#..',
    G='.##/#../#.#/#.#/.##', I='#/#/#/#/#', L='#../#../#../#../###', M='#...#/##.##/#.#.#/#...#/#...#', N='#..#/##.#/#.##/#..#/#..#', O='###/#.#/#.#/#.#/###', P='##./#.#/##./#../#..',
    R='##./#.#/##./#.#/#.#', S='.##/#../.#./..#/##.', T='###/.#./.#./.#./.#.', U='#.#/#.#/#.#/#.#/###', V='#.#/#.#/#.#/#.#/.#.', X='#.#/#.#/.#./#.#/#.#', Y='#.#/#.#/.#./.#./.#.', Z='###/..#/.#./#../###').items()}
LETRA.update({'0': '###/#.#/#.#/#.#/###'.split('/'), '1': '.#./##./.#./.#./###'.split('/'), '2': '##./..#/.#./#../###'.split('/'), '3': '###/..#/.##/..#/###'.split('/'), '5': '###/#../##./..#/##.'.split('/'),
              '7': '###/..#/.#./.#./.#.'.split('/'), '$': '.##/##./.#./.##/##.'.split('/')})


def borde(im, c=OSC):
    """Contorno oscuro de 1 píxel (el dibujo crece 1 por lado)"""
    a = np.array(im); p = np.pad(a, ((1, 1), (1, 1), (0, 0))); m = p[..., 3] > 0; b = N.binary_dilation(m, RIG.CRUZ) & ~m; p[b] = h(c); return Image.fromarray(p)
def obj(w, hh, f, c=OSC): q = C(w, hh); f(q); return borde(q.im, c)
def recorta(im): return im.crop(im.getbbox())
def vol(n, f, c=OSC):
    """Dibujo con volumen: f recibe un Lienzo de n x n. Sale recortado y con contorno"""
    RIG.lienzo(n); L = RIG.Lienzo(c); f(L); a = np.array(Image.fromarray(L.listo())); return recorta(Image.fromarray(a))
def vol_en(n, f, c=OSC):
    """Igual, pero sin recortar: para armar por capas en las mismas coordenadas"""
    RIG.lienzo(n); L = RIG.Lienzo(c); f(L); return Image.fromarray(L.listo())
def sello(filas, pal):
    q = C(max(map(len, filas)), len(filas))
    for j, f in enumerate(filas):
        for i, ch in enumerate(f):
            if ch != '.': q.p(i, j, pal[ch])
    return q.im
def mascara(im): return np.array(im)[..., 3] > 0
def tinta(im, f):
    """Cambia cada color con f(r, g, b) -> color"""
    a = np.array(im); m = a[..., 3] > 0
    for y, x in zip(*np.where(m)): a[y, x] = col(f(*[int(v) for v in a[y, x, :3]]))
    return Image.fromarray(a)
def rampa(im, q, cortes=(45, 85, 130, 180)):
    """Pasa un dibujo a un solo material según su claridad"""
    return tinta(im, lambda r, g, b: q[int(np.digitize(.3 * r + .59 * g + .11 * b, cortes))])
def quita(im, y):
    """Saca una fila (para calzar en el alto permitido)"""
    q = Image.new('RGBA', (im.width, im.height - 1)); q.paste(im.crop((0, 0, im.width, y)), (0, 0)); q.paste(im.crop((0, y + 1, im.width, im.height)), (0, y)); return q
def corre(im, f):
    """Mueve cada fila f(y) píxeles: para ropa y telas al viento"""
    q = Image.new('RGBA', (im.width + 6, im.height))
    for y in range(im.height): q.alpha_composite(im.crop((0, y, im.width, y + 1)), (3 + int(round(f(y))), y))
    return q
def hoja_ovalada(L, x, y, a, largo, ancho, q, luz=0):
    """Hoja con nervio: nace en (x, y) y apunta al ángulo a"""
    ca, sa = math.cos(a), math.sin(a); P = []
    for t, k in ((0, .12), (.2, .72), (.45, 1), (.7, .8), (.9, .35), (1, 0)): P.append((t * largo, k * ancho / 2))
    pts = [(x + u * ca - v * sa, y + u * sa + v * ca) for u, v in P] + [(x + u * ca + v * sa, y + u * sa - v * ca) for u, v in P[::-1]]
    L.forma(pts, q, luz=luz, linea=q[0])
    for i in range(1, int(largo) - 1): L.px(x + i * ca - .5, y + i * sa - .5, q[3] if luz >= 0 else q[2])
def flor(c, x, y, a='#ff8a9a', b='#fff0a0'):
    c.ps([(x, y - 1), (x - 1, y), (x + 1, y), (x, y + 1)], a); c.p(x, y, b)
def mano(im, n=5, sem=1, q=('#8a4a2c',)):
    """Manchitas de óxido o de uso sobre lo ya dibujado"""
    a = np.array(im); r = np.random.default_rng(sem); ys, xs = np.where(a[..., 3] > 0)
    for i in r.integers(0, len(ys), n):
        if a[ys[i], xs[i], :3].sum() > 160: a[ys[i], xs[i]] = h(q[i % len(q)])
    return Image.fromarray(a)
