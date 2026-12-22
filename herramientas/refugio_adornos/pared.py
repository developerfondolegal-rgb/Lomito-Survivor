# Adornos de pared y de techo
from pix import *


def volantin():
    def f(c):
        r, a, w = Q['rojo'], Q['tela'], Q['blanco']; m = 11
        for y in range(23):                                                    # rombo de papel en cuatro paños
            k = m - abs(y - m)
            for x in range(m - k, m + k + 1):
                q = (r if x > m else w) if y >= m else (w if x > m else a)
                d = (x - m) + (y - m); c.p(x, y, q[3] if d < -6 else q[2] if d < 6 else q[1])
        for x, y in ((7, 6), (7, 7), (6, 8), (7, 8), (8, 8), (5, 8), (9, 8), (7, 9), (6, 10), (8, 10)): c.p(x, y, '#ffffff')          # estrella
        c.l(m, 0, m, 22, Q['pino'][1]); c.p(m, 1, Q['pino'][4])                                                              # palillos de coligüe
        for x in range(1, 22): c.p(x, round(m + 3 - 5 * math.sin(x / 22 * math.pi)), Q['pino'][2 if x % 5 else 4])
    c = C(32, 28); P = [(12, 22), (13, 24), (16, 25), (20, 24), (23, 21), (26, 20), (28, 22)]                     # cola de trapitos al viento
    for (x0, y0), (x1, y1) in zip(P, P[1:]): c.l(x0, y0, x1, y1, '#f2e4c4')
    c.im = borde(c.im); c.d = ImageDraw.Draw(c.im); c.pon(obj(23, 23, f), 0, 0)
    for i, (x, y) in enumerate(((15, 23), (21, 21), (26, 18))):
        q = [Q['mostaza'], Q['rojo'], Q['tela']][i]; c.pon(borde(sello(['a.b', 'aab', 'a.b'], dict(a=q[4], b=q[2]))), x, y)
    return [c.im.crop((0, 0, 31, 28))]


def calendario():
    def f(c):
        c.r(1, 2, 19, 25, '#dcc8a8'); c.r(0, 1, 19, 25, '#fff6d8'); c.r(0, 1, 1, 25, '#ffffff'); c.r(0, 0, 19, 2, Q['rojo'][2]); c.r(0, 0, 19, 1, Q['rojo'][3]); c.r(9, -1, 1, 1, OSC)
        c.r(1, 3, 17, 10, '#8cd0f0'); c.r(1, 3, 17, 3, '#ffd8a0'); c.r(12, 4, 3, 2, '#fff6d8')                                # paisaje: volcán, bosque y lago
        c.pol([(2, 10), (7, 5), (8, 5), (13, 10)], '#6c84b0'); c.ps([(7, 5), (8, 5), (6, 6), (7, 6), (8, 6), (9, 6), (6, 7), (8, 7)], '#ffffff')
        for x in range(1, 18): c.r(x, 9 - (x % 3 == 0) - (x > 12), 1, 2 + (x % 3 == 0) + (x > 12), Q['hoja'][2 if x % 2 else 1])
        c.r(1, 11, 17, 2, Q['agua'][2]); c.r(4, 11, 5, 1, Q['agua'][4]); c.r(10, 12, 4, 1, Q['agua'][3])
        c.r(0, 13, 19, 3, Q['rojo'][2]); c.r(2, 14, 15, 1, '#ffd8a0'); c.ps([(5, 14), (9, 14), (13, 14)], Q['rojo'][2])
        for j, y in enumerate((17, 19, 21, 23)):
            for i, x in enumerate(range(2, 17, 2)):
                if (j, i) not in ((0, 0), (0, 1), (3, 6), (3, 7)): c.p(x, y, Q['rojo'][2] if i == 7 else '#3a4468')
        for x, y in ((9, 20), (10, 20), (11, 21), (10, 22), (9, 22), (8, 21)): c.p(x, y, Q['rojo'][3])                            # día marcado con un círculo
        c.pol([(14, 25), (18, 25), (18, 21)], '#dcc090'); c.l(14, 25, 18, 21, '#b8946c')
    return [quita(obj(20, 27, f), 14)]


def marco(w, hh, q):
    """Marco dorado tallado"""
    def f(c):
        c.b(0, 0, w, hh, q); c.r(1, 1, w - 2, hh - 2, q[2]); c.r(2, 2, w - 4, hh - 4, q[3]); c.r(3, 3, w - 6, hh - 6, q[0]); c.r(2, hh - 3, w - 4, 1, q[1]); c.r(w - 3, 2, 1, hh - 4, q[1])
        for x in range(4, w - 4, 3): c.p(x, 1, q[4]); c.p(x, hh - 2, q[1])
        for y in range(4, hh - 4, 3): c.p(1, y, q[4]); c.p(w - 2, y, q[1])
        for x, y in ((0, 0), (w - 4, 0), (0, hh - 4), (w - 4, hh - 4)): c.b(x, y, 4, 4, q); c.p(x + 1, y + 1, q[4]); c.p(x + 2, y + 2, q[0])
    return f


RETRATO = (5, 5, 22, 18)                                                             # hueco del marco: lo pinta el juego con tu perro


def retrato(perro=True):
    """perro=False: el cuadro sin nadie. En el juego se pinta encima el perro que estés usando"""
    import razas
    def f(c):
        marco(30, 26, Q['oro'])(c); v = Q['celeste']
        for y in range(4, 22):
            for x in range(4, 26):
                d = math.hypot((x - 13) * .8, y - 10); c.p(x, y, v[3 if d < 4.5 else 2 if d < 8 or (d < 9 and (x + y) % 2) else 1])
        if perro: RIG.lienzo(48); c.pon(Image.fromarray(RIG.perro(razas.B['quiltro'], 'idle', 0)).crop((24, 5, 46, 23)), 4, 4)
        c.r(10, 23, 10, 3, Q['oro'][1]); c.r(10, 23, 10, 1, Q['oro'][4]); c.r(11, 24, 8, 1, Q['oro'][0])
    return [obj(30, 26, f)]


def reloj():
    def f(c):
        q = Q['hierro']; v = Q['menta']
        c.e(0, 0, 25, 25, v[1]); c.e(0, 0, 24, 24, v[3]); c.e(1, 1, 25, 25, v[0]); c.e(1, 1, 24, 24, v[2]); c.e(3, 3, 22, 22, '#5c4a30'); c.e(3, 3, 22, 22, '#e8d8a8'); c.e(3, 4, 21, 22, '#fff0c4'); c.e(5, 5, 14, 14, '#fff8e0')
        for i in range(12):
            a = i * math.pi / 6; X = 12.5 + math.sin(a) * 8; Y = 12.5 - math.cos(a) * 8; k = 2 if i % 3 == 0 else 1
            c.r(int(X) + (0 if k == 1 else 0), int(Y), k, k, Q['rojo'][2] if i % 3 == 0 else '#3a4468')
        c.l(12, 12, 12, 6, OSC); c.l(13, 12, 13, 6, OSC); c.l(12, 13, 17, 15, OSC); c.l(12, 12, 17, 14, OSC); c.l(13, 13, 8, 17, Q['rojo'][3]); c.r(12, 12, 2, 2, Q['rojo'][2])
        c.ps([(6, 8), (7, 7), (8, 6), (7, 8)], '#ffffff'); c.ps([(3, 6), (4, 5), (5, 4), (6, 3)], v[4])
    a = obj(26, 26, f); return [a]


GRANDE = {k: v.split('/') for k, v in dict(F='#####/##.../##.../####./##.../##.../##...', E='#####/##.../##.../####./##.../##.../#####', R='####./##.##/##.##/####./##.##/##.##/##.##',
                                           I='##/##/##/##/##/##/##', A='.###./##.##/##.##/#####/##.##/##.##/##.##', u='.#/##/.#/.#/.#/.#/.#', s='####/...#/..#./..#./.#../.#../.#..').items()}
def grande(c, x, y, txt, q, sep=1):
    for ch in txt:
        for j, fila in enumerate(GRANDE[ch]):
            for i, v in enumerate(fila):
                if v == '#': c.p(x + i, y + j, q)
        x += len(GRANDE[ch][0]) + sep


def letrero_micro():
    def f(c):
        c.r(0, 0, 32, 24, '#f8c430'); c.r(0, 0, 32, 1, '#fff0a0'); c.r(0, 0, 1, 24, '#ffe070'); c.r(0, 23, 32, 1, '#a86a18'); c.r(31, 0, 1, 24, '#c88a20')
        grande(c, 4, 3, 'FERIA', '#d89018'); grande(c, 3, 2, 'FERIA', '#14205c')                                      # destino en grande, con su sombra
        c.r(1, 10, 30, 1, Q['rojo'][2])
        c.r(1, 12, 10, 11, Q['rojo'][2]); c.r(1, 12, 10, 1, Q['rojo'][3]); c.r(1, 22, 10, 1, Q['rojo'][1]); grande(c, 3, 14, 'us', '#ffffff')           # número de la línea
        c.t(12, 12, 'PLAZA', '#14205c'); c.t(14, 18, 'GUAU', Q['rojo'][2])
    return [mano(obj(32, 24, f), 7, 4, ('#c88a20', '#e0a428'))]


def espejo():
    def f(c):
        o = Q['oro']; e = Q['cielo']; cx, cy = 10.5, 13.2
        for y in range(27):
            for x in range(22):
                d = math.hypot((x - cx) / 10.6, (y - cy) / 11.4); a = math.atan2(y - cy, x - cx); k = 1 + .05 * math.cos(a * 12)
                if d < k:
                    luz = -(math.cos(a) * .6 + math.sin(a) * .8); c.p(x, y, o[4 if luz > .75 else 3 if luz > .1 else 2 if luz > -.6 else 1])
                if .74 < d < .82: c.p(x, y, o[0])
                if d <= .74: c.p(x, y, e[2] if x + y < 22 else e[1] if x + y < 30 else e[0])
        for i in range(12):
            for x, k in ((14 - i, 4), (15 - i, 4), (17 - i, 3)):
                if math.hypot((x - cx) / 10.6, (7 + i - cy) / 11.4) <= .72: c.p(x, 7 + i, e[k])
        c.pon(sello(['..y.y..', '.yoyoy.', 'yooroyy', '.yyyyo.'], dict(y=o[4], o=o[2], r=Q['rojo'][3])), 7, 0); c.pon(sello(['yoooy', '.yoy.', '..y..'], dict(y=o[3], o=o[1])), 8, 23)
        c.ps([(13, 19), (14, 20), (14, 21), (15, 22)], '#e0f8ff')                                                    # trizadura
    return [obj(22, 26, f)]


def mural():
    """Mural de brigada: contornos negros gruesos y colores planos vivos sobre la muralla"""
    def f(c):
        W_, H_ = 58, 26; k = '#1a1024'
        c.r(0, 0, W_, H_, '#f2a03c')
        for y in range(16):
            for x in range(W_):                                                # cielo de atardecer en franjas y sol con rayos
                a = math.degrees(math.atan2(14 - y, x - 13)); d = math.hypot(x - 13, y - 13); q = ['#ffc84c', '#f58a34'][int((a % 30) // 15)] if d > 7.5 else '#fff0a0' if d < 5.5 else '#ffd860'
                c.p(x, y, q)
        # cordillera
        c.pol([(24, 16), (32, 6), (35, 9), (41, 3), (47, 10), (50, 7), (58, 14), (58, 18), (24, 18)], '#4a5cb0'); c.l(24, 16, 32, 6, k); c.l(32, 6, 35, 9, k); c.l(35, 9, 41, 3, k); c.l(41, 3, 47, 10, k); c.l(47, 10, 50, 7, k); c.l(50, 7, 57, 14, k)
        c.pol([(30, 9), (32, 7), (34, 9), (33, 11), (32, 10), (31, 12)], '#ffffff'); c.pol([(38, 7), (41, 4), (44, 8), (43, 10), (41, 8), (40, 10)], '#ffffff'); c.pol([(48, 10), (50, 8), (52, 10), (50, 12)], '#ffffff')
        for x in (35, 45, 53): c.l(x, 12, x - 3, 16, '#7488d8')
        # casas de colores en la ladera
        for i, (x, y, w, q) in enumerate(((27, 15, 7, Q['rojo'][3]), (34, 13, 7, '#58c4b4'), (41, 15, 6, '#f8d048'), (47, 13, 6, '#e878a0'), (53, 15, 5, '#7cc060'))):
            c.r(x, y, w, 8, k); c.r(x + 1, y + 1, w - 1, 7, q); c.r(x, y, w, 1, k); c.r(x + 2, y + 3, 2, 2, '#fff6d8' if i % 2 else '#1c2c5c'); c.r(x + w - 2, y + 5, 1, 3, k)
        # manos y perro grande
        c.r(0, 22, W_, 4, '#2c8c50'); c.r(0, 22, W_, 1, k); c.r(0, 24, W_, 1, '#54b85c')
        P = [(4, 26), (3, 18), (1, 14), (2, 8), (6, 6), (9, 8), (16, 8), (19, 5), (23, 7), (24, 13), (22, 17), (24, 26)]
        c.pol(P, '#c8702c'); c.pol([(9, 9), (13, 8), (14, 14), (18, 17), (17, 21), (9, 21), (7, 17), (11, 14)], '#fff0d0')
        for a, b in zip(P, P[1:]): c.l(*a, *b, k)
        c.l(9, 8, 6, 14, k); c.l(16, 8, 20, 14, k); c.pol([(3, 9), (6, 7), (8, 9), (5, 14), (3, 13)], '#7c3c20'); c.pol([(19, 6), (22, 8), (23, 13), (20, 13), (17, 9)], '#7c3c20'); c.l(9, 8, 6, 14, k); c.l(16, 8, 20, 14, k)
        for x in (8, 16): c.r(x, 11, 2, 3, k); c.p(x, 11, '#ffffff')
        c.r(11, 15, 4, 2, k); c.p(11, 15, '#74809a'); c.r(12, 17, 1, 2, k); c.l(9, 19, 12, 19, k); c.l(13, 19, 16, 18, k); c.r(13, 20, 2, 2, Q['rojo'][3])
        c.r(5, 22, 18, 3, Q['rojo'][2]); c.r(5, 22, 18, 1, k); c.r(5, 25, 18, 1, k); c.r(7, 23, 8, 1, Q['rojo'][4]); c.ps([(13, 24), (14, 24)], Q['oro'][4])
        # paloma con ramita, estrellas y copihues
        c.pon(borde(sello(['ww......', '.www.ww.', '..wwwwwo', '.wwwww..', 'w.www...'], dict(w='#ffffff', o='#f8c848')), k), 22, 1)
        for x, y in ((47, 2), (54, 4)): c.pon(sello(['..y..', 'yyyyy', '.yyy.', '.y.y.'], dict(y='#fff0a0')), x, y - 1)
        for x in (28, 35, 43, 50, 55): c.pon(sello(['.r.', 'ryr', '.r.'], dict(y='#fff0a0', r='#ff5c78' if x % 2 else '#ffffff')), x, 22)
        # el estuco saltado de las orillas, con el ladrillo a la vista
        a = np.array(c.im); r = np.random.default_rng(3)
        for x0, y0, R in ((0, 0, 3.2), (57, 25, 4), (57, 0, 2.4), (0, 25, 2.4), (30, 0, 1.6), (46, 25, 2)):
            for y in range(H_):
                for x in range(W_):
                    d = math.hypot(x - x0, (y - y0) * 1.2) + r.random() * .8
                    if d < R: a[y, x] = h(Q['greda'][1 if (y % 4 == 3 or (x + (y // 4) * 3) % 7 == 0) else 2])
                    elif d < R + 1: a[y, x] = h('#f2ebdc')
        c.im.paste(Image.fromarray(a))
    return [obj(58, 26, f)]


# ---------- techo ----------
def ampolleta():
    def cuadro(n):
        def f(c):
            for y in range(0, 12): c.r(12 + (1 if y % 6 in (2, 3) else 0), y, 1, 1, Q['hierro'][3 if y % 2 else 1])        # cable trenzado
            c.r(10, 0, 5, 2, Q['blanco'][2]); c.r(10, 0, 5, 1, Q['blanco'][4])
            c.r(10, 10, 5, 5, Q['hierro'][2]); c.r(10, 10, 1, 5, Q['hierro'][4]); c.r(14, 10, 1, 5, Q['hierro'][0]); c.r(10, 13, 5, 1, Q['bronce'][3])
            L = ['#ffe28c', '#fff0a0', '#ffe28c', '#fbcc4c'][n]; w = ['#fffbe0', '#ffffff', '#fffbe0', '#fff0a0'][n]
            c.r(11, 15, 4, 3, L); c.e(7, 16, 17, 25, L); c.e(8, 17, 15, 23, w); c.ps([(17, 20), (17, 21), (16, 23), (15, 24), (10, 25), (11, 25), (12, 25), (13, 25), (14, 25)], '#e8a030'); c.p(14, 15, '#e8a030')
            c.ps([(10, 20), (11, 19), (12, 20), (13, 19), (14, 20), (11, 18), (13, 18)], '#f08c30'); c.ps([(9, 18), (8, 19)], '#ffffff')
        c = C(27, 26)
        r = 11; a = [46, 62, 46, 34][n]                                         # resplandor suave
        for y in range(8, 23):
            for x in range(27):
                d = math.hypot(x - 13, y - 21)
                if d < 6.5 or (d < 10 and (x + y) % 2 == 0): c.p(x, y, (255, 200, 90, a if d < 6.5 else a // 2))
        c.pon(obj(25, 26, f).crop((0, 1, 27, 27)), 0, 0)
        x, y = [(20, 12), (22, 17), (4, 14), (3, 20)][n]; c.pon(borde(sello(['w.w', 'wgw', '.g.'] if n % 2 else ['...', 'wgw', 'wgw'], dict(w='#e8dcc8', g='#8c7458'))), x - 2, y - 2)      # polilla
        return c.im
    return [cuadro(i) for i in range(4)]


def guirnalda():
    c = C(88, 16); W_ = 88; y_ = lambda x: 4 * 5 * (x / W_) * (1 - x / W_)
    cols = [Q['rojo'], Q['blanco'], Q['tela'], Q['mostaza'], Q['hoja'], Q['blanco']]; r = np.random.default_rng(2)
    for i, x in enumerate(range(3, 80, 10)):
        q = cols[i % 6]; b = C(8, 9)
        for j in range(8): b.r(j // 2 + (j % 2 and 0), j, 8 - (j // 2) * 2, 1, q[2]); b.p(j // 2, j, q[4 if q is not Q['hoja'] else 3]); b.p(7 - j // 2, j, q[1])
        b.r(0, 0, 8, 1, q[3])
        if i % 3 == 0: b.pon(sello(['.w.', 'www', '.w.'], dict(w='#ffffff')), 2, 2)
        if i % 3 == 1: b.ps([(2, 2), (5, 2), (3, 4)], Q['rojo'][3])
        if i % 3 == 2: b.r(2, 3, 4, 1, '#fff6d8')
        a = round((y_(x + 9) - y_(x)) / 2); im = b.im
        c.pon(borde(im), x - 1, round(y_(x + 4)))
    for x in range(W_): c.p(x, round(y_(x)), '#e0cca0'); c.p(x, round(y_(x)) + 1, OSC) if c.im.getpixel((x, round(y_(x)) + 1))[3] == 0 else None
    for x in (0, 86): c.r(x, 0, 2, 3, Q['hierro'][3])
    return [c.im.crop((0, 0, 88, c.im.getbbox()[3]))]


def lampara_lagrimas():
    def f(c):
        o = Q['oro']; g = ['#5c7cb0', '#94b8e0', '#cce8f8', '#ffffff']
        for y in range(0, 5): c.p(23 + (y % 2), y, o[3 if y % 2 else 1])
        c.r(20, 0, 8, 1, o[3]); c.r(21, 1, 6, 1, o[1])
        c.r(22, 5, 4, 3, o[2]); c.r(22, 5, 2, 3, o[4]); c.r(21, 8, 6, 2, o[3]); c.r(21, 9, 6, 1, o[1]); c.r(23, 10, 2, 6, o[2]); c.r(23, 10, 1, 6, o[4])
        def lagrima(x, y, k=3):
            for j in range(k): c.p(x, y + j, g[2 if j % 2 else 3])
            c.r(x, y + k - 1, 1, 1, g[1])
        for s in (-1, 1):
            X = lambda d: 23 + d if s > 0 else 24 - d
            for d in range(2, 19): y = 14 + round(2.6 * math.sin(d / 18 * math.pi * 1.15)); c.p(X(d), y, o[4 if s < 0 else 3]); c.p(X(d), y + 1, o[1])          # brazo
            for d in range(2, 11): y = 12 + round(2 * math.sin(d / 10 * math.pi)); c.p(X(d), y, o[3])
            for d, yb in ((10, 13), (18, 13)):                                                                                           # platillo, vela y llama
                x = X(d); c.r(x - 2, yb, 5, 1, o[4]); c.r(x - 1, yb + 1, 3, 1, o[1]); c.r(x - 1, yb - 4, 2, 4, '#fff6d8'); c.p(x, yb - 4, '#dcc090'); c.r(x - 1, yb - 7, 2, 3, '#ffd460'); c.p(x - 1, yb - 6, '#ffffff'); c.p(x, yb - 8, '#ffac30')
                lagrima(x - 2, yb + 3, 3); lagrima(x, yb + 3, 4); lagrima(x + 2, yb + 3, 3)
            for d in (4, 6): lagrima(X(d), 18, 3)
            for d in range(2, 11): c.p(X(d), 9 + round(.045 * d * d), g[2 if d % 2 else 1]) if d % 2 or 1 else None                                       # guirnalda de cristales
        c.r(21, 16, 6, 2, o[2]); c.r(21, 16, 3, 1, o[4]); c.pol([(22, 18), (25, 18), (24, 22), (23, 22)], g[2]); c.r(22, 18, 1, 2, g[3]); c.r(25, 18, 1, 2, g[1]); c.p(23, 22, g[1])
    return [obj(48, 24, f)]
