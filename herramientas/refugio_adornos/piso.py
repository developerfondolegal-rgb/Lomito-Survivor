# Adornos de piso. Cada función devuelve la lista de cuadros (uno solo si está quieto)
from pix import *


def plato():
    def f(c):
        q = Q['rojo']
        for y in range(5, 15):
            m = int((y - 5) * .5); c.r(m, y, 26 - 2 * m, 1, q[2]); c.r(m, y, 4, 1, q[3]); c.r(21 - m, y, 5, 1, q[1])
        c.r(4, 14, 18, 1, q[0]); c.r(1, 6, 1, 4, q[4]); c.e(0, 0, 25, 8, q[4]); c.e(1, 1, 24, 7, q[1]); c.e(2, 2, 23, 7, Q['agua'][2])
        c.r(5, 3, 8, 1, Q['agua'][3]); c.r(4, 4, 3, 1, Q['agua'][3]); c.r(6, 4, 5, 1, Q['agua'][4]); c.r(15, 5, 5, 1, Q['agua'][3]); c.r(5, 6, 14, 1, Q['agua'][1]); c.p(18, 3, '#ffffff')
        c.pon(sello(['ww.....ww', 'wwwwwwwww', '.wwwwwww.', 'ww.....ss'], dict(w='#fff6d8', s='#dcc090')), 8, 9); c.p(22, 10, '#40202c'); c.p(22, 9, '#8896a8')   # huesito pintado y un saltado del esmalte
    return [obj(26, 15, f)]


def cojin():
    def f(L):
        q = Q['crema']; t = Q['tela']
        ray = lambda x, y: (np.floor((x + (y - 9) * (x - 18) * .012) / 3.0) % 2 == 0)
        L.forma([(1, 4), (3, 2.4), (9, 4), (18, 2), (27, 3.6), (34, 2), (36.4, 4), (34.6, 10), (36.6, 16), (34, 18), (27, 16.6), (18, 18.4), (9, 17), (3, 18.4), (.8, 16), (2.6, 10)], q, marcas=[(ray(RIG.xx, RIG.yy), t)])
        for x, y in ((18, 9), (17, 8), (19, 8), (16, 7), (20, 7), (17, 10), (19, 10), (18, 11)): L.px(x, y, t[0])
        L.px(18, 9, Q['rojo'][2]); L.px(17, 9, Q['rojo'][3])                                              # botón hundido
        for x, y in ((4, 5), (5, 6), (6, 7), (33, 5), (32, 6), (31, 7), (33, 15), (32, 14), (4, 15), (5, 14)): L.px(x, y, q[0])
        L.sello(24, 7, ['ywywywy', 'wrrrrrw', 'yrRRrry', 'wrRrrrw', 'yrrrrry', 'wywywyw'], dict(y=Q['rojo'][0], r=Q['rojo'][2], R=Q['rojo'][3], w='#fff6d8'))   # parche cosido
        L.sello(1, 13, ['.www', 'wWWw', 'WWw.', '.w..'], dict(w='#c4ccd8', W='#ffffff'))                       # se le sale el relleno
    return [vol(42, f)]


def maceta(L, x, y, w, alto, q, dib=None):
    """Macetero de greda: borde grueso, cuerpo que se angosta y platillo. (x, y): centro de la base"""
    a = w / 2
    L.forma([(x - a + 1, y - alto + 4), (x + a - 1, y - alto + 4), (x + a - 3, y), (x - a + 3, y)], q, linea=q[0])
    L.forma([(x - a, y - alto), (x + a, y - alto), (x + a, y - alto + 4), (x - a, y - alto + 4)], q, linea=q[0])
    L.forma([(x - a + 1, y - 1), (x + a - 1, y - 1), (x + a - 2, y + 2), (x - a + 2, y + 2)], q, linea=q[0], luz=-.15)


def ramo(L, x, y, r, sem, q):
    """Flor de cardenal: muchas florcitas de cuatro pétalos en un pompón"""
    L.parte([(x, y, r)], [q[0], q[1], q[1], q[2], q[2]], sem=sem, linea=q[0]); g = np.random.default_rng(sem)
    for i in range(9):
        a = i * 2.4 + sem; k = r * .82 * math.sqrt(i / 9); X = int(x + math.cos(a) * k); Y = int(y + math.sin(a) * k * .9); luz = (X - x) + (Y - y) < 0
        L.sello(X - 1, Y - 1, ['.a.', 'aba', '.a.'] if i % 2 else ['a.', 'ba'], dict(a=q[3] if luz else q[2], b='#ffc8b4' if luz else q[4]))


def cardenal():
    def f(L):
        v = Q['hoja']
        maceta(L, 15, 37, 16, 12, Q['greda'])
        L.sello(9, 31, ['w.w.w.w.w.w', '.w.w.w.w.w.'], dict(w='#fff6d8'))
        L.parte([(7.6, 23, 3.8), (15, 23, 4.6), (22.4, 23, 3.8)], v, pelo=1.4)
        L.parte([(10, 18.6, 4.4), (19.6, 18.6, 4.4)], v, pelo=1.4, sem=3, linea=v[0])
        for x, y in ((6, 22), (11, 23), (17, 21), (22, 24), (13, 18), (20, 18), (8, 18), (24, 20), (16, 25)):  # hojas redondas con su anillo
            L.sello(x - 1, y - 1, ['.l.', 'lod', '.d.'], dict(l=v[4], o=v[1], d=v[3]))
        for x, y, k in ((15, 9, 6), (6, 13, 4), (23, 12, 4)):
            for j in range(k): L.px(x, y + j, v[3]); L.px(x + 1, y + j, v[1])
        for x, y, r, s in ((6, 11, 4, 1), (24, 10, 4, 5), (15, 5.4, 4.6, 3)): ramo(L, x, y, r, s, Q['rojo'])
        for x, y in ((10, 14), (19, 13)): L.sello(x, y, ['r', 'g'], dict(r=Q['rojo'][3], g=v[3]))               # botones por abrir
    return [vol(44, f)]


def lampara():
    def f(c):
        q = Q['mostaza']
        for y in range(13):                                            # pantalla plisada, encendida
            a = 5 + y * .42; x0 = round(10 - a); w = round(2 * a)
            for x in range(x0, x0 + w):
                u = (x - 10) / a; k = 3 if u < .15 else 2 if u < .7 else 1
                if (x - x0) % 3 == 0: k -= 1
                if y > 7 and -.6 < u < .4: k += 1
                c.p(x, y, q[max(0, min(4, k))])
        c.r(5, 0, 10, 1, q[4]); c.r(0, 13, 20, 1, Q['vino'][2]); c.r(0, 13, 8, 1, Q['vino'][3])
        for x in range(0, 20, 2): c.r(x, 14, 1, 2, Q['vino'][3 if x < 10 else 2])                          # flecos
        b = Q['bronce']; c.r(9, 14, 3, 25, b[2]); c.r(9, 14, 1, 25, b[4]); c.r(11, 14, 1, 25, b[0])
        for y in (18, 27, 34): c.r(8, y, 5, 3, b[2]); c.r(8, y, 3, 1, b[4]); c.r(8, y + 2, 5, 1, b[0])
        c.r(6, 39, 9, 2, b[2]); c.r(6, 39, 5, 1, b[4]); c.b(3, 41, 15, 3, b); c.r(15, 15, 1, 6, '#c8b08c'); c.r(15, 21, 1, 2, b[4])
    return [obj(20, 44, f)]


def alfombra():
    def f(c):
        n, r, m, v, w = '#1c1626', Q['rojo'][2], Q['morado'][2], Q['hoja'][3], '#fff0c8'
        for j in range(12):
            a = 14.8 + j * .4; x0 = round(21 - a); W = round(2 * a)
            for x in range(x0, x0 + W):
                u = (x + .5 - 21) / a * 20; i = (u + 20) % 10 - 5; d = abs(i) + abs(j - 5.5) * 1.15; k = int((u + 20) // 10)
                k = w if d < 1.3 else (r if k % 2 else v) if d < 3 else n if d < 4.4 else (m if k % 2 else Q['cobre'][2]) if d < 5.8 else n
                if j in (0, 11) or abs(u) > 18.8: k = r
                if j in (1, 10) or 17.6 < abs(u) <= 18.8: k = w if (x + j) % 2 else n
                c.p(x, j, k)
            if j % 2 == 0 or 1:                                           # flecos de lana a los lados
                t = '#fff6d8' if j % 2 else '#b8946c'; c.r(x0 - 2 + (j % 2), j, 2 - (j % 2), 1, t); c.r(x0 + W, j, 2 - (j % 2), 1, t)
        for x in range(3, 40, 3): c.p(x + 1, 0, Q['rojo'][4])
        c.r(3, 12, 37, 1, Q['rojo'][0])
    im = C(44, 13); f(im); return [borde(im.im.crop(im.im.getbbox()))]


def gomero():
    def f(L):
        q = Q['gomero']; maceta(L, 16, 43, 15, 12, Q['celeste'])
        L.sello(10, 37, ['c.c.c.c.c.c.'], dict(c=Q['celeste'][4]))
        for x, y in ((16, 31), (16, 30), (16, 29), (16, 28), (17, 27), (17, 26), (17, 25), (17, 24), (16, 23), (16, 22), (16, 21), (15, 20), (15, 19), (15, 18), (15, 17), (15, 16), (15, 15), (15, 14), (15, 13), (15, 12)):
            L.px(x, y, Q['madera'][3]); L.px(x + 1, y, Q['madera'][1])
        for x, y, a, l, w, z in ((17, 29, -.35, 12, 7, -.15), (16, 28, 3.5, 13, 7.6, 0), (17, 23, -.75, 14, 7.6, 0), (16, 21, 3.75, 14, 7.6, .1), (15, 17, -.55, 14, 7.6, .05), (15, 14, 3.95, 12, 7.0, .2), (16, 14, -1.25, 13, 7, .2)):
            hoja_ovalada(L, x, y, a, l, w, q, z)
        for i in range(7): L.px(14 - i * .3, 12 - i, '#d4484c'); L.px(15 - i * .3, 12 - i, '#8c2436')      # brote nuevo, rojo
        for x, y in ((7, 24), (8, 23), (24, 14), (25, 13), (8, 13), (7, 12), (21, 5), (25, 20)): L.px(x, y, '#c8ecb0')
    return [vol(48, f)]


PERRITO = [['.....b..', 'b...www.', 'bwwwwwk.', '.wwwww..', '.w..w.w.'], ['.....b..', '....www.', 'bwwwwwk.', 'bwwwww..', '..ww.w..'], ['.....b..', 'b...www.', 'bwwwwwk.', '.wwwww..', '.w.w..w.']]
def tele():
    def cuadro(n):
        def f(c):
            q = Q['madera']; a = Q['lata']
            for x0, y0, x1, y1 in ((12, 8, 4, 1), (15, 8, 23, 0)): c.l(x0, y0, x1, y1, a[3]); c.p(x1, y1, a[4])
            c.r(2, 0, 3, 3, a[4]); c.p(4, 2, a[1]); c.p(2, 0, a[3])                                     # virutilla en la antena
            c.r(11, 7, 6, 2, Q['hierro'][2]); c.r(11, 7, 6, 1, Q['hierro'][4])
            c.b(0, 9, 29, 20, q); c.veta(1, 10, 27, 1, q, 5, 2); c.veta(1, 27, 27, 1, q, 5, 4)
            c.r(2, 11, 18, 16, '#0c0e18'); c.r(3, 11, 16, 1, '#2e3344')
            if n == 3:                                                                               # se va la señal
                r = np.random.default_rng(5)
                for y in range(13, 26):
                    for x in range(3, 19): c.p(x, y, ['#2c3a54', '#5c7a94', '#a8c8d8', '#e8f8ff'][int(r.integers(4))])
                c.r(3, 18, 16, 2, '#e8f8ff')
            else:
                c.r(3, 13, 16, 13, '#54a8dc'); c.r(4, 12, 14, 14, '#54a8dc'); c.r(4, 13, 14, 3, '#8cd4f4'); c.pol([(3, 20), (7, 15), (10, 18), (13, 16), (18, 20)], '#7c9cc8'); c.ps([(7, 15), (6, 16), (7, 16), (13, 16), (12, 17), (13, 17)], '#ffffff'); c.r(3, 20, 16, 6, '#5cb84c'); c.r(4, 23, 14, 2, '#3c9444'); c.r(16, 14, 2, 2, '#ffe88c')
                c.pon(sello(PERRITO[n], dict(w='#fff6e8', b='#a85a28', k='#14101c')), 4 + n * 2, 19)
            for x, y in ((3, 12), (18, 12), (3, 26), (18, 26)): c.p(x, y, '#0c0e18')
            c.l(4, 17, 7, 13, '#a8e0f8'); c.l(5, 17, 8, 13, '#a8e0f8')
            c.r(21, 11, 6, 16, q[1])
            for y, k in ((12, 0), (17, 1)): c.r(22, y, 4, 4, Q['oro'][2]); c.r(22, y, 3, 1, Q['oro'][4]); c.r(22, y, 1, 3, Q['oro'][3]); c.p(25, y + 3, Q['oro'][0]); c.p(23 + k, y + 1, q[0]); c.p(23 + k, y + 2, q[0])
            for y in (22, 24, 26): c.r(22, y, 4, 1, q[0])
            c.pol([(3, 29), (6, 29), (4, 34), (2, 34)], q[1]); c.pol([(23, 29), (26, 29), (27, 34), (25, 34)], q[1]); c.r(3, 29, 1, 4, q[3]); c.r(24, 29, 1, 4, q[3])
        return obj(29, 35, f)
    a = [cuadro(i) for i in range(4)]; return [a[0], a[1], a[2], a[1], a[0], a[1], a[2], a[3]]


def flores(L, zonas):
    for x, y, k in zonas:
        a, b = (('#f27c8c', '#c8405c'), ('#fff0c0', '#e0a848'), ('#f8a050', '#c86030'))[k]
        L.sello(x - 1, y - 1, ['.a.', 'aba', '.a.'], dict(a=a, b='#fff6d8' if k != 1 else '#e8803c')); L.px(x + 2, y + 1, Q['hoja'][1]); L.px(x - 2, y + 1, Q['hoja'][1]); L.px(x + 1, y + 2, Q['hoja'][1])


def sillon():
    q = Q['menta']
    def f(L):
        for x in (6, 34): L.forma([(x, 30), (x + 4, 30), (x + 3, 34), (x + 1, 34)], Q['madera'])
        L.forma([(7, 6), (9, 3), (15, 1.4), (22, .8), (29, 1.4), (35, 3), (37, 6), (37, 22), (7, 22)], q)
        flores(L, [(12, 7, 0), (20, 6, 1), (30, 6, 0), (34, 11, 2), (10, 13, 2), (17, 13, 0), (25, 13, 2), (31, 15, 1)])
        L.forma([(8, 24), (36, 24), (36, 31), (8, 31)], q, linea=q[0]); flores(L, [(14, 28, 2), (22, 28, 0), (30, 28, 1)])
        L.forma([(9, 18), (11, 17), (33, 17), (35, 18), (35, 24), (9, 24)], [q[1], q[2], q[3], q[3], q[4]], linea=q[0]); flores(L, [(15, 20.6, 0), (24, 20.6, 1), (31, 20.6, 0)])
        for x in (1, 34): L.forma([(x, 15), (x + 2, 12), (x + 6, 12), (x + 8.4, 15), (x + 8.4, 18), (x + 7.4, 32), (x + .8, 32), (x, 18)], q, linea=q[0])
        for x in (5, 38):                                                                             # brazo enrollado
            for i, j in ((0, -1), (-1, 0), (1, 0), (0, 1)): L.px(x + i, 16 + j, q[1])
            L.px(x, 16, q[4])
        flores(L, [(5, 23, 1), (5, 29, 0), (38.4, 22, 0), (38, 28, 2)])
        k = '#fff6d8'                                                                                 # pañito a crochet
        for i in range(15):
            for j in range(9 - abs(i - 7) // 2 - (i % 2)):
                if (i + j) % 2 == 0 or j < 2 or j == 7 - abs(i - 7) // 2: L.px(15 + i, 1 + j, k if i < 9 else '#dcc8a8')
    return [vol(46, f)]


def cama_cajon():
    def f(c):
        m = Q['pino']; r = Q['vino']; t = Q['tela']; n = '#1c1014'
        c.b(0, 2, 4, 20, m); c.b(38, 2, 4, 20, m)
        for y in (9, 15): c.r(4, y, 34, 5, m[2]); c.r(4, y, 34, 1, m[4]); c.r(4, y + 4, 34, 1, m[1]); c.veta(5, y + 1, 32, 3, m, 9, y)
        c.r(4, 14, 34, 1, n); c.r(4, 20, 34, 1, n)
        for x in (1, 39): c.ps([(x, 11), (x, 17)], '#b4c2ce'); c.ps([(x + 1, 11), (x + 1, 17)], '#2e3344')
        for x in range(4, 38):                                                                       # frazada de lana a cuadros: hinchada, y cuelga por delante
            u = (x - 4) / 34; y0 = round(4 - 3.2 * math.sin(min(1, u * 1.15 + .12) * math.pi)); y1 = 9 + round(1.2 * math.sin(x * .55)) + (4 if 17 < x < 34 else 0)
            for y in range(y0, y1 + 1):
                a = (x // 5) % 2; b = (y // 3) % 2; q = r if a and b else t if not a and not b else Q['morado']
                k = 4 if y == y0 else 3 if y < 4 else 1 if y >= y1 - 1 else 2; c.p(x, y, q[k])
                if x % 5 == 2 or y % 6 == 4: c.p(x, y, Q['crema'][3 if y < 8 else 2])
            c.p(x, y1 + 1, '#fff6d8' if x % 2 else m[1])
        c.pol([(4, 8), (3, 3), (6, 0), (14, 0), (17, 3), (16, 8)], '#f2deb0'); c.r(6, 0, 8, 1, '#ffffff'); c.r(4, 2, 1, 4, '#ffffff'); c.r(5, 8, 11, 1, '#b8946c'); c.r(15, 3, 2, 5, '#dcc090'); c.ps([(9, 4), (10, 4), (11, 3), (8, 5)], '#dcc090')
        c.r(1, 22, 4, 1, m[0]); c.r(37, 22, 4, 1, m[0])
    return [obj(42, 23, f)]


def radio():
    def cuadro(n):
        def f(c):
            m = Q['pino']; q = Q['rojo']; a = Q['lata']
            for x, d in ((4, -1), (22, 1)): c.pol([(x, 23), (x + 3, 23), (x + 3 + d, 36), (x + d, 36)], m[1]); c.l(x, 23, x + d, 35, m[3])      # piso de totora
            c.r(5, 31, 19, 2, m[2]); c.r(5, 31, 19, 1, m[3]); c.b(2, 20, 25, 4, m)
            for x in range(3, 26, 2): c.r(x, 21, 1, 2, m[1])
            c.l(23, 5, 28, -4, a[3]); c.l(23, 5, 26, 0, a[4])
            c.r(7, 2, 14, 1, a[3]); c.r(6, 3, 2, 3, a[2]); c.r(20, 3, 2, 3, a[1])                              # manilla
            c.b(1, 5, 27, 15, q); c.r(2, 6, 25, 1, q[4])
            for cx in (7,):                                                                                # parlante
                R = 5 if n % 2 == 0 else 5.6
                for y in range(5, 20):
                    for x in range(1, 16):
                        d = math.hypot(x - cx, y - 12.5)
                        if d < 5.8: c.p(x, y, a[3] if d > 4.8 else '#14101c' if d > R - 1.6 or d < 1.2 else '#3a4058' if (x + y) % 2 else '#20243a')
                c.p(4, 9, a[4]); c.p(5, 8, a[4])
            c.r(14, 7, 12, 5, '#fff0b8'); c.r(14, 7, 12, 1, '#c89030'); c.r(14, 11, 12, 1, '#dc9824')           # dial encendido
            for x in range(15, 26, 2): c.p(x, 9, '#6a4214')
            c.r(17 + [0, 0, 1, 0][n], 8, 1, 3, '#e8323c')
            for i, x in enumerate((14, 18)): c.r(x, 14, 3, 3, a[3]); c.p(x, 14, a[4]); c.p(x + 2, 16, a[0]); c.p(x + 1, 15, a[0])
            for i in range(4): c.r(22 + i, 17 - [1, 3, 2, 3, 2, 1, 3][(i + n * 2) % 7], 1, [1, 3, 2, 3, 2, 1, 3][(i + n * 2) % 7], '#8cf08c')
            c.r(2, 18, 24, 1, q[1])
        im = obj(30, 37, lambda c: f(Mueve(c, 0, 0)))
        return im
    out = []
    nota = sello(['.yy', '.y.', '.y.', 'yy.', 'yy.'], dict(y='#ffe28c'))
    for n in range(4):
        c = C(34, 46); c.pon(cuadro(n), 0, 7)
        x, y = [(3, 4), (2, 2), (3, 0), (99, 0)][n]; c.pon(borde(nota), x, y)
        x, y = [(99, 0), (12, 4), (13, 2), (12, 0)][n]; c.pon(borde(sello(['.yyy', '.y.y', '.y.y', 'yy.y', '..yy'], dict(y='#bce8f4'))), x, y); out.append(c.im)
    return out


class Mueve:
    """El mismo pincel, corrido unos píxeles"""
    def __init__(s, c, dx, dy): s.c = c; s.dx = dx; s.dy = dy; s.im = c.im
    def __getattr__(s, k):
        g = getattr(s.c, k); dx, dy = s.dx, s.dy
        if k in ('r', 'p', 'b', 'hun', 'veta', 't'): return lambda x, y, *a, **o: g(x + dx, y + dy, *a, **o)
        if k in ('l', 'e'): return lambda x0, y0, x1, y1, *a: g(x0 + dx, y0 + dy, x1 + dx, y1 + dy, *a)
        if k in ('pol', 'ps'): return lambda P, c: g([(x + dx, y + dy) for x, y in P], c)
        if k in ('pon', 'pie'): return lambda im, x, y: g(im, x + dx, y + dy)
        return g


def ropero():
    def f(c):
        q = Q['roble']
        c.r(3, 0, 30, 1, q[3]); c.r(12, 0, 12, 1, q[4]); c.b(1, 1, 34, 3, q); c.r(2, 4, 32, 1, q[0]); c.r(3, 1, 8, 1, '#fff0b8')            # cornisa
        c.pon(sello(['..y..', '.yoy.', 'yo.oy'], dict(y=q[4], o=q[1])), 15, 1)
        c.b(2, 5, 32, 38, q); c.r(2, 5, 1, 38, q[4])
        for x in (4, 19):
            c.b(x, 7, 13, 26, q); c.r(x + 13, 7, 1, 26, q[0])
        c.hun(6, 9, 9, 10, q, q[1]); c.hun(6, 21, 9, 10, q, q[1]); c.r(8, 11, 5, 6, q[2]); c.r(8, 23, 5, 6, q[2]); c.r(8, 11, 5, 1, q[4]); c.r(8, 23, 5, 1, q[4])
        c.pon(sello(['.y.', 'yoy', '.y.'], dict(y=q[4], o=q[3])), 9, 13); c.pon(sello(['.y.', 'yoy', '.y.'], dict(y=q[4], o=q[3])), 9, 25)            # tallado
        e = Q['cielo']; o = Q['oro']                                                                            # puerta con espejo biselado
        c.r(21, 9, 9, 22, o[1]); c.r(22, 8, 7, 1, o[3]); c.r(21, 9, 9, 1, o[3]); c.r(22, 10, 7, 20, e[0]); c.r(22, 10, 7, 12, e[1]); c.r(23, 10, 5, 5, e[2])
        c.l(22, 19, 28, 13, e[4]); c.l(22, 20, 28, 14, e[3]); c.l(22, 26, 28, 20, e[2]); c.r(28, 10, 1, 20, '#24406c')
        for x in (16, 19): c.r(x, 20, 1, 3, o[3]); c.p(x, 20, o[4])
        c.p(17, 24, OSC)
        c.b(4, 34, 28, 7, q); c.hun(6, 36, 24, 4, q); c.r(11, 37, 3, 1, o[4]); c.r(22, 37, 3, 1, o[4]); c.r(11, 38, 3, 1, o[1]); c.r(22, 38, 3, 1, o[1])
        c.r(3, 43, 5, 2, q[1]); c.r(28, 43, 5, 2, q[1]); c.r(3, 43, 2, 1, q[3]); c.r(28, 43, 2, 1, q[3]); c.r(8, 43, 20, 1, q[0])
        c.veta(3, 7, 1, 26, q, 4, 3, True); c.veta(32, 7, 2, 26, q, 4, 5, True); c.r(17, 29, 2, 5, Q['vino'][3]); c.r(17, 33, 2, 1, Q['vino'][4])      # asoma una manga
    return [quita(obj(36, 45, f), 21)]


def piano():
    def f(c):
        q = Q['caoba']; o = Q['oro']
        c.r(5, 5, 1, 0, q[0])
        # arriba: partitura, vela y metrónomo
        c.pol([(16, 2), (27, 2), (28, 10), (15, 10)], '#fff6d8'); c.r(21, 2, 1, 8, '#b8946c')
        for y in (4, 6, 8): c.r(17, y, 3, 1, '#6c7494'); c.r(23, y, 3, 1, '#6c7494')
        c.ps([(18, 3), (24, 5), (19, 7), (25, 7)], OSC)
        c.r(6, 5, 2, 4, '#fff6d8'); c.r(6, 4, 1, 1, '#fff0a0'); c.r(6, 2, 2, 2, '#ffac30'); c.p(6, 1, '#fff0a0'); c.r(4, 9, 6, 1, o[3])
        c.r(33, 6, 5, 4, Q['tela'][2]); c.r(33, 6, 1, 4, Q['tela'][3]); c.r(34, 5, 3, 1, Q['tela'][1]); c.r(35, 2, 1, 3, Q['hoja'][3])       # florero
        flor(c, 33, 3, Q['rojo'][3]); flor(c, 35, 1, '#fff6d8', '#fbcc4c'); flor(c, 38, 3, Q['rojo'][3])
        c.b(0, 10, 42, 3, q); c.r(1, 10, 20, 1, '#ffd0a0')
        c.b(1, 13, 40, 10, q)
        for x in (3, 23): c.hun(x, 15, 16, 6, q, q[1]); c.l(x + 2, 19, x + 6, 16, q[3])
        for x in (11, 31): c.pon(sello(['.o.', 'oyo', '.o.'], dict(o=o[2], y=o[4])), x - 1, 16)
        c.r(19, 14, 4, 2, o[2]); c.r(19, 14, 4, 1, o[4])
        c.r(0, 23, 42, 2, q[0]); c.r(0, 25, 42, 4, '#fff6d8'); c.r(0, 28, 42, 1, '#dcc8a8')                       # teclas
        for x in range(2, 42, 3): c.r(x, 25, 1, 4, '#a08868')
        for i, x in enumerate(range(2, 40, 3)):
            if i % 7 in (0, 1, 3, 4, 5): c.r(x, 25, 2, 2, OSC)
        c.r(12, 25, 2, 4, '#40161c'); c.r(33, 26, 2, 2, '#dcc090'); c.r(33, 28, 2, 2, '#fff6d8')                   # falta una y otra está caída
        c.b(0, 29, 42, 3, q); c.r(33, 29, 2, 1, '#fff6d8')
        for x in (1, 37): c.b(x, 32, 4, 11, q); c.r(x, 35, 4, 1, q[3])
        c.r(5, 32, 32, 9, q[1]); c.r(5, 32, 32, 2, q[0]); c.hun(9, 35, 24, 5, q, q[1]); c.r(5, 41, 32, 1, q[0]); c.b(0, 42, 42, 2, q)
        for x in (18, 22): c.r(x, 40, 2, 3, o[3]); c.p(x, 40, o[4])
        c.ps([(39, 15), (39, 14), (39, 17), (2, 38)], q[4])
    return [obj(42, 44, f)]


def trono():
    def f(c):
        o = Q['oro']; k = Q['carton']; r = Q['rojo']
        # respaldo con corona de puntas
        c.pol([(6, 11), (5, 3), (10, 7), (15, 0), (16, 0), (21, 7), (26, 3), (25, 11)], o[2]); c.pol([(6, 11), (5, 3), (10, 7), (15, 0), (15, 11)], o[3])
        for x, y in ((5, 2), (15, 0), (26, 2)): c.r(x - 1, y - 1, 3, 3, r[2]); c.p(x - 1, y - 1, r[4])
        c.b(5, 10, 21, 22, o); c.r(5, 10, 2, 22, o[4]); c.r(24, 10, 2, 22, o[1])
        c.r(8, 13, 15, 14, r[1]); c.r(8, 13, 15, 1, r[0]); c.r(9, 14, 13, 12, r[2]); c.r(9, 14, 6, 6, r[3])
        for x in range(9, 22):
            for y in range(14, 26):
                if (x + y) % 6 == 0 or (x - y) % 6 == 0: c.p(x, y, r[1])
        c.pon(borde(sello(['y..y..y', 'yy.y.yy', 'yyyyyyy', 'yyyyyyy'], dict(y=o[4])), r[0]), 11, 16)
        # asiento y brazos
        c.b(3, 33, 25, 11, o); c.r(6, 29, 19, 4, r[2]); c.r(6, 29, 19, 1, r[4]); c.r(6, 32, 19, 1, r[0]); c.r(20, 30, 4, 2, r[1])
        for x in (0, 25):
            c.b(x, 23, 6, 4, o); c.r(x + 1, 24, 2, 2, o[4]); c.b(x + 1, 27, 4, 17, o); c.r(x + 1, 27, 1, 17, o[4])
        # abajo se nota que es de cartón: sin pintar, ondas, cinta y letrero de caja
        for x in range(6, 25): c.r(x, 38 + (x * 7 % 3 == 0) - (x % 5 == 0), 1, 7, k[2])
        c.r(6, 44, 19, 1, k[0]); c.r(6, 40, 1, 4, k[4])
        for x in range(7, 25, 2): c.p(x, 43, k[1])
        c.t(8, 38, '', k[0]); c.pon(sello(['..k..', '.kkk.', 'kkkkk', '..k..', '..k..'], dict(k=k[0])), 9, 38); c.r(18, 38, 5, 5, '#f2deb0'); c.r(18, 38, 5, 1, '#ffffff'); c.r(19, 40, 3, 1, '#a08868')
        c.r(5, 28, 1, 0, k[2]); c.r(20, 10, 5, 2, '#f2deb0'); c.r(20, 11, 5, 1, '#c8a878'); c.r(2, 35, 3, 2, k[3]); c.r(2, 36, 2, 1, k[1]); c.p(27, 41, k[3]); c.p(27, 42, k[1]); c.p(28, 42, k[3])
    return [quita(obj(31, 45, f), 37)]
