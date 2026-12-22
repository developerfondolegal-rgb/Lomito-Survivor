# Adornos de patio
from pix import *


def silla_playa():
    """De tres cuartos: se ve la lona a rayas a lo largo, colgada entre dos marcos cruzados"""
    A = [(2, 7), (5, 13), (8, 19), (12, 23), (17, 24.4), (22, 23), (26, 20)]; ox, oy = 11, -5
    def f(c):
        m = Q['pino']; r, w, t = Q['rojo'], Q['blanco'], Q['tela']
        c.l(3 + ox, 7 + oy, 22 + ox, 33 + oy, m[0], 2); c.l(26 + ox, 19 + oy, 9 + ox, 33 + oy, m[0], 2); c.l(3 + ox, 7 + oy, 22 + ox, 32 + oy, m[1]); c.l(26 + ox, 19 + oy, 9 + ox, 32 + oy, m[1])      # marco de atrás
        for n in range(0, 221):
            u = 1 - n / 220; q = [r, w, t, w, r][min(4, int(u * 5))]
            for i, ((x0, y0), (x1, y1)) in enumerate(zip(A, A[1:])):
                for k in range(14):
                    v = k / 14; luz = [3, 3, 2, 1, 2, 3][i] + (1 if i == 0 and k < 3 else 0); c.p(round(x0 + (x1 - x0) * v + u * ox), round(y0 + (y1 - y0) * v + u * oy), q[luz])
        for x0, y0, x1, y1 in ((1, 6, 21, 33), (27, 19, 9, 33)): c.l(x0, y0, x1, y1, m[2], 2); c.l(x0, y0, x1 - (0 if x1 > x0 else 0), y1, m[4])                                                  # marco de adelante
        for x, y in ((1, 5), (26, 19)): c.l(x, y, x + ox, y + oy, m[3], 2); c.l(x, y, x + ox, y + oy, m[4])                                                                                     # travesaños
        c.l(9, 34, 9 + ox, 34 + oy, m[1]); c.l(21, 34, 21 + ox, 34 + oy, m[1]); c.p(15, 25, Q['hierro'][4])
    return [obj(39, 35, f)]


def neumatico():
    def f(c):
        m = Q['madera']; g = Q['goma']
        c.b(3, 2, 5, 44, m); c.veta(4, 3, 3, 42, m, 16, 3, True); c.r(3, 2, 1, 44, m[4])                                # poste
        c.b(0, 3, 38, 4, m); c.veta(1, 4, 35, 2, m, 9, 4); c.l(7, 18, 17, 7, m[1], 3); c.l(7, 17, 16, 7, m[3])                # viga y puntal
        c.r(1, 46, 9, 1, Q['hoja'][1]); c.ps([(1, 45), (2, 44), (9, 45), (10, 44), (11, 46)], Q['hoja'][3])
        for x in (24, 30): c.r(x, 2, 3, 6, '#d8b878'); c.r(x, 4, 3, 1, '#8c6c44'); c.r(x + 2, 2, 1, 6, '#a08050')
        for x0, x1 in ((25, 23), (31, 33)):
            for y in range(8, 24): X = round(x0 + (x1 - x0) * (y - 8) / 16); c.r(X, y, 2, 1, '#e8cc90' if y % 3 else '#a08050')
        for y in range(18, 42):                                                                                # neumático de frente, con banda y flanco
            for x in range(15, 42):
                d = math.hypot(x - 28.5, y - 30); a = math.atan2(y - 30, x - 28.5); luz = -(math.cos(a) * .6 + math.sin(a) * .8)
                if 4.6 < d < 12:
                    k = 2 + (luz > .35) + (luz > .85) - (luz < -.5)
                    if d > 10: k = 3 + (luz > .4) if int(a * 6.4) % 2 else 0
                    elif d > 9.2 or d < 5.6: k = 0 if d > 9.2 else (1 if luz > 0 else 3)
                    elif 7 < d < 7.9: k = max(0, k - 1)
                    c.p(x, y, g[max(0, min(4, k))])
        for x in (22, 33): c.r(x, 19, 3, 4, '#e8cc90'); c.r(x, 21, 3, 1, '#a08050'); c.r(x + 2, 19, 1, 4, '#a08050')
        c.ps([(24, 35), (26, 37), (31, 37), (34, 35)], '#fff6d8')
    return [obj(42, 47, f)]


def cajones():
    def fruta(c, x, y, w, tipo, sem):
        r = np.random.default_rng(sem)
        q = dict(tomate=Q['rojo'], papa=['#4a3018', '#75522c', '#a87c44', '#cca468', '#ecd09c'], limon=['#7a6410', '#b89c1c', '#e8cc30', '#fcec70', '#fffcc8'])[tipo]
        for j in range(2):
            for i in range(w // 5 + (0 if j else 0)):
                X = x + i * 5 + j * 2 + int(r.integers(0, 2)); Y = y + 3 - j * 3
                c.e(X, Y, X + 4, Y + 4, q[1]); c.e(X, Y, X + 3, Y + 3, q[2]); c.r(X + 1, Y, 2, 2, q[3]); c.p(X + 1, Y + 1, q[4])
                if tipo == 'tomate': c.p(X + 2, Y, Q['hoja'][3]); c.p(X + 3, Y, Q['hoja'][2])
    def caja(c, x, y, w, hh, n, txt=None):
        m = Q['pino']; c.r(x, y, w, hh, '#20131a'); k = (hh - 1) // n
        for i in range(n): c.r(x, y + i * k + i, w, k, m[2]); c.r(x, y + i * k + i, w, 1, m[4]); c.r(x, y + i * k + i + k - 1, w, 1, m[1]); c.veta(x + 1, y + i * k + i + 1, w - 3, max(1, k - 2), m, 4, x + i)
        for X in (x, x + w - 3): c.r(X, y - 1, 3, hh + 1, m[3 if X == x else 2]); c.r(X, y - 1, 1, hh + 1, m[4 if X == x else 3]); c.r(X + 2, y - 1, 1, hh + 1, m[1]); c.p(X + 1, y + 2, '#2e3344'); c.p(X + 1, y + hh - 3, '#2e3344')
        if txt: t = sum(len(LETRA[a][0]) + 1 for a in txt) - 1; c.t(x + (w - t) // 2, y + 5, txt, Q['rojo'][1])
    def f(c):
        fruta(c, 13, 4, 21, 'limon', 2); caja(c, 11, 10, 24, 12, 2)
        fruta(c, 2, 18, 20, 'tomate', 1); fruta(c, 26, 18, 19, 'papa', 4)
        caja(c, 0, 24, 23, 14, 2, None); caja(c, 24, 24, 23, 14, 2, None)
        c.r(4, 28, 15, 7, '#fff6d8'); c.r(4, 34, 15, 1, '#dcc090'); c.t(6, 29, 'S', Q['rojo'][2]); c.ps([(7, 28), (7, 34)], Q['rojo'][2]); c.t(11, 29, '50', '#14205c')                                                 # cartel de precio
        g = Q['hoja']                                                                                                                                          # acelga que se arranca del cajón
        c.pol([(35, 12), (37, 5), (41, 3), (44, 6), (42, 11), (39, 17), (36, 18)], g[2]); c.pol([(37, 12), (38, 6), (41, 4), (42, 7)], g[3]); c.l(37, 17, 41, 6, '#fff6d8'); c.p(43, 5, g[4]); c.p(38, 6, g[4])
        c.pol([(33, 12), (32, 4), (35, 1), (38, 4), (36, 11)], g[2]); c.pol([(33, 9), (33, 4), (35, 2), (35, 9)], g[3]); c.l(35, 11, 35, 4, '#fff6d8'); c.r(33, 13, 5, 6, '#e8f0d8'); c.r(36, 13, 2, 6, '#b8cc98')
    return [obj(47, 38, f)]


def tendedero():
    def polera(q):
        def f(c): c.pol([(3, 0), (11, 0), (14, 3), (12, 6), (11, 5), (11, 14), (3, 14), (3, 5), (2, 6), (0, 3)], q[2]); c.r(3, 5, 2, 9, q[3]); c.r(10, 5, 2, 9, q[1]); c.ps([(5, 0), (6, 1), (7, 1), (8, 1), (9, 0)], q[0]); c.pon(sello(['w...w', 'wwwww', 'w...w'], dict(w='#fff6d8')), 5, 6); c.r(3, 14, 9, 1, q[1])
        c = C(15, 15); f(c); return c.im
    def calzon():
        c = C(11, 9); w = Q['blanco']; c.r(0, 0, 11, 6, w[3]); c.r(0, 0, 11, 1, Q['rojo'][3]); c.r(0, 6, 5, 3, w[3]); c.r(6, 6, 5, 3, w[2]); c.r(9, 1, 2, 7, w[2])
        for x, y in ((2, 2), (5, 3), (8, 2), (1, 5), (4, 6), (7, 6), (9, 5)): c.p(x, y, Q['rojo'][3])
        return c.im
    def calcetin(q):
        c = C(6, 10); c.r(0, 0, 4, 7, q[2]); c.r(0, 6, 6, 3, q[2]); c.r(0, 0, 4, 2, '#fff6d8'); c.r(0, 3, 4, 1, q[4]); c.r(0, 5, 4, 1, q[4]); c.r(1, 9, 4, 1, q[1]); c.r(5, 6, 1, 3, '#fff6d8'); return c.im
    def cuadro(n):
        t = n / 4 * 2 * math.pi; c = C(52, 42); m = Q['madera2']; W_ = 52
        ly = lambda x: 4 + round(2.6 * math.sin((x - 3) / 45 * math.pi))
        cosas = [(polera(Q['celeste']), 6, 0), (calcetin(Q['mostaza']), 22, 1.2), (calcetin(Q['mostaza']), 28, 1.7), (calzon(), 35, 2.4)]
        for im, x, f in cosas:
            a = 2.6; b = borde(corre(im, lambda y: a * (y / 14) ** 1.3 * (.35 + math.sin(t + f - y * .16)))); c.pon(b, x - 4, ly(x + im.width // 2) - 0)
        def g(c):
            for x in (0, 46): c.b(x, 0, 3, 39, m); c.r(x, 0, 1, 39, m[4]); c.b(x - (1 if x else 0), 3, 4, 2, m); c.veta(x + 1, 6, 1, 30, m, 5, x + 1, True)
            for x in (0, 45): c.ps([(x, 38), (x + 1, 37), (x + 4, 38)], Q['hoja'][3]); c.r(x, 39, 5, 1, Q['hoja'][1])
        p = obj(50, 40, g); 
        for x in range(3, 49): c.p(x, ly(x), '#e8dcc0')
        for im, x, f in cosas:
            for X in (x + 1, x + im.width - 2): c.r(X, ly(X) - 1, 1, 3, Q['pino'][3]); c.p(X, ly(X) - 1, Q['pino'][4])
        c.pon(p, 0, 0); return c.im
    return [cuadro(i) for i in range(4)]


def parrilla():
    def cuadro(n):
        c = C(50, 49); a = Q['tela']; ox = Q['oxido']; k = Q['hierro']; b = Q['brasa']
        def f(c):
            for x0, x1 in ((8, 5), (36, 39)): c.l(x0, 30, x1, 44, k[1], 3); c.l(x0, 30, x1 - 0, 44, k[3])                        # patas de fierro
            c.l(7, 39, 38, 39, k[1], 2); c.l(7, 39, 38, 39, k[3])
            c.b(12, 34, 18, 5, Q['pino']) if 0 else None
            for i, x in enumerate((13, 19, 25)): c.e(x, 34, x + 5, 38, Q['madera'][1]); c.r(x + 1, 35, 4, 2, Q['pino'][3]); c.p(x + 2, 36, Q['pino'][1])           # leña guardada abajo
            c.e(1, 0, 6, 0, k[2]) if 0 else None
            for y in range(18, 32):                                                                                       # medio tambor
                t = (y - 18) / 13; d = round(3.2 * t * t); q = a[[4, 3, 3, 2, 2, 2, 2, 2, 1, 1, 1, 0, 0, 0][y - 18]]; c.r(1 + d, y, 43 - 2 * d, 1, q)
            for x in (12, 32): c.r(x, 18, 2, 13, a[1]); c.r(x, 18, 1, 13, a[3])
            c.r(0, 17, 45, 2, k[2]); c.r(0, 17, 45, 1, k[4])
            for x, y, w, z in ((5, 22, 4, 3), (17, 26, 5, 2), (36, 20, 3, 4), (24, 20, 3, 1), (38, 26, 2, 2)): c.r(x, y, w, z, ox[2]); c.r(x, y, w - 1, 1, ox[3]); c.p(x + w, y + z - 1, ox[1])
            c.r(16, 21, 13, 4, '#1c1014')                                                                                    # tiraje con brasas
            r = np.random.default_rng(n + 3)
            for x in range(17, 28): c.p(x, 23, b[int(r.integers(1, 4))]); c.p(x, 22, b[int(r.integers(0, 3))]); 
            for x in range(1, 44): c.p(x, 16, b[[2, 3, 1, 2, 4, 1, 3, 2][(x * 3 + n * 2 + x // 5) % 8]])                               # brasa bajo la rejilla
            c.r(0, 14, 45, 1, k[4]); c.r(0, 15, 45, 1, k[1])
            for x in range(1, 45, 3): c.p(x, 15, k[3])
            c.r(-1, 13, 1, 3, k[3])
            # longanizas, choripán, carne y choclo
            L = ['#5c1a18', '#943024', '#c85034', '#f08858']
            for x, w in ((2, 9), (12, 8)): c.r(x + 1, 11, w - 2, 3, L[1]); c.r(x, 12, w, 1, L[1]); c.r(x + 1, 11, w - 3, 1, L[3]); c.r(x + 1, 12, w - 3, 1, L[2]); c.r(x + w // 2, 11, 1, 3, L[0])
            c.pol([(22, 11), (25, 9), (31, 9), (32, 12), (30, 13), (22, 13)], '#6c3020'); c.r(24, 10, 6, 2, '#a85838'); c.r(24, 10, 3, 1, '#d88c60'); c.r(30, 10, 1, 3, '#f8d8b0'); c.l(25, 12, 27, 10, '#4a1c18')
            c.r(34, 11, 8, 3, '#d8981c'); c.r(34, 11, 8, 1, '#fce070'); c.ps([(35, 12), (37, 12), (39, 12), (41, 12)], '#fce070'); c.r(42, 11, 2, 2, Q['hoja'][3])
            c.r(43, 20, 1, 12, k[4]); c.r(42, 19, 3, 2, k[3]); c.r(44, 22, 1, 11, k[2])                                             # tenaza colgada
        c.pon(obj(45, 45, f), 2, 2)
        for i, x in enumerate((9, 21, 33)):                                                                                            # humito
            t = (n / 4 + i * .37) % 1; y = 11 - t * 11; X = x + round(1.6 * math.sin(t * 6 + i)); al = int(150 * (1 - t) + 30)
            for dx, dy in ((0, 0), (1, -1), (0, -2), (0, 1), (1, 0), (1, -3)):
                if 0 <= int(y) + dy < 49 and c.im.getpixel((X + dx, max(0, int(y) + dy)))[3] < 60: c.p(X + dx, int(y) + dy, (214, 220, 238, al))
        return c.im
    return [cuadro(i) for i in range(4)]


def piscina():
    def f(c):
        w = Q['agua']; W_ = 50
        c.e(2, 0, 47, 15, OSC)
        for i, q in enumerate((Q['tela'], Q['mostaza'], Q['rojo'])):                         # tres anillos inflados
            y = 19 - i * 5
            for j in range(-1, 6):
                for x in range(W_):
                    u = (x - 24.5) / (24.6 - (2 if i == 0 else 0)); 
                    if abs(u) >= 1: continue
                    yy = y + j + 4.4 * math.sqrt(1 - u * u) - 2; t = [4, 3, 3, 2, 2, 1, 0][j + 1]; t = max(0, t - (1 if u > .72 else 0)); c.p(x, round(yy), q[t])
            for x in (6, 15, 27, 38, 45) if i == 1 else (): 
                yy = y + 4.4 * math.sqrt(1 - ((x - 24.5) / 24.6) ** 2) - 1; c.pon(sello(['.w.', 'www', 'w.w'], dict(w='#fff6d8')), x - 1, round(yy))
            for x in (8, 17, 26, 35, 43) if i == 0 else (): yy = y + 4.4 * math.sqrt(1 - ((x - 24.5) / 24.6) ** 2); c.r(x, round(yy), 2, 2, Q['tela'][4])
        r = Q['rojo']; c.e(1, 0, 48, 14, r[3]); c.e(1, 0, 46, 11, r[4]); c.e(3, 1, 47, 13, r[2]); c.e(5, 2, 44, 11, w[0]); c.e(5, 3, 44, 12, w[2])
        for x, y, k in ((9, 6, 7), (19, 9, 9), (31, 5, 6), (35, 8, 5), (12, 10, 4)): c.r(x, y, k, 1, w[4]); c.r(x + 1, y + 1, k - 1, 1, w[3])
        for x, y in ((28, 7), (8, 8), (40, 7)): c.p(x, y, '#ffffff')
        c.r(18, 13, 6, 1, '#ffd8c4')
    a = obj(50, 28, f); c = C(52, 31); c.pon(a, 0, 3)
    def pato(L): q = Q['mostaza']; L.parte([(6.5, 11, 3.4), (10, 11, 3.8), (13.4, 9, 1.4)], [q[1], q[2], q[3], q[4], '#fff8c8']); L.parte([(6, 5.4, 3.1)], [q[1], q[2], q[3], q[4], '#fff8c8'], linea=q[1]); L.sello(1, 5, ['oo', 'oo'], dict(o='#f07028')); L.px(5, 4, OSC); L.sello(9, 10, ['dddd', '.dd.'], dict(d=q[2]))
    c.pon(vol(18, pato), 25, 0); c.r(27, 13, 14, 1, Q['agua'][4]); c.r(26, 14, 14, 1, Q['agua'][2]); return [recorta(c.im)]


def pileta():
    def cuadro(n):
        p = Q['piedra']; w = Q['agua']; mu = Q['hoja']
        def f(c):
            # taza de abajo
            for y in range(34, 47):
                d = 0 if y < 36 else 2 + round((y - 36) * .25); 
                for x in range(d, 50 - d): u = (x - 25) / 25; k = 3 if u < -.55 else 2 if u < .45 else 1; k = k + (y < 36) - (y > 44); c.p(x, y, p[max(0, min(4, k))])
            for x in (3, 12, 24, 36, 45): c.r(x, 37, 1, 9, p[0]); c.r(x + 1, 37, 1, 9, p[3 if x < 30 else 2])
            for x0, x1 in ((4, 12), (13, 24), (25, 36), (37, 45)): c.r(x0 + 2, 39, x1 - x0 - 3, 1, p[0]); c.r(x0 + 2, 43, x1 - x0 - 3, 1, p[4 if x0 < 25 else 3]); c.r((x0 + x1) // 2, 40, 2, 2, p[4]); c.p((x0 + x1) // 2 + 1, 41, p[1])
            c.r(0, 47, 50, 2, p[1]); c.r(0, 47, 30, 1, p[3]); c.r(30, 47, 20, 1, p[2])
            c.e(0, 28, 49, 38, p[4]); c.e(1, 29, 49, 38, p[2]); c.e(1, 28, 47, 36, p[3]); c.e(3, 30, 46, 36, p[0]); c.e(4, 31, 45, 37, w[2]); c.r(8, 32, 34, 1, w[1])
            for i, (x, y, k) in enumerate(((8, 34, 6), (17, 36, 7), (33, 35, 6), (38, 33, 4), (28, 36, 4), (11, 33, 3))): c.r(x + (n + i) % 3 - 1, y, k - (n + i) % 2, 1, w[4 if (n + i) % 2 else 3])
            # columna
            c.r(21, 19, 9, 14, p[2]); c.r(21, 19, 3, 14, p[3]); c.r(27, 19, 3, 14, p[1]); c.r(20, 30, 11, 3, p[2]); c.r(20, 30, 11, 1, p[4]); c.r(20, 24, 11, 2, p[3]); c.r(20, 25, 11, 1, p[1]); c.r(25, 19, 1, 11, p[1])
            # taza de arriba
            for y in range(15, 22): d = round(((y - 15) / 6) ** 2 * 9); c.r(10 + d, y, 31 - 2 * d, 1, p[2]); c.r(10 + d, y, 8, 1, p[3]); c.r(33 - d, y, 8, 1, p[1])
            c.e(9, 11, 41, 17, p[4]); c.e(10, 12, 41, 17, p[2]); c.e(11, 12, 39, 16, w[1]); c.e(12, 13, 38, 16, w[2]); c.r(15, 14, 6, 1, w[4]); c.r(30, 15, 5, 1, w[3])
            for x in range(14, 38, 4): c.p(x, 18, p[4]); c.p(x + 1, 19, p[0])
            # paloma de piedra arriba, con el chorro
            c.r(23, 9, 5, 5, p[2]); c.r(23, 9, 2, 5, p[4]); c.r(27, 9, 1, 5, p[1]); c.r(22, 9, 7, 1, p[4])
            c.pon(sello(['.lll...', 'olkl...', '.lmm..d', '.lmmmmd', '..mmmd.', '...md..'], dict(l=p[4], m=p[3], d=p[1], k=OSC, o=Q['oro'][3])), 22, 3)
            for x, y in ((2, 45), (3, 46), (5, 46), (4, 44), (43, 46), (44, 45), (46, 46), (45, 44), (13, 20), (22, 31), (23, 32), (36, 37), (37, 38), (36, 39), (12, 17)): c.p(x, y, mu[3 if x < 25 else 2]); c.p(x + 1, y, mu[1])
        c = C(52, 51); im = obj(50, 49, f); c.pon(im, 0, 0)
        def gota(x, y, q): c.p(x, y, q)
        for x, y0, y1 in ((11, 16, 34), (12, 16, 35), (13, 17, 35), (38, 17, 35), (39, 16, 35), (40, 16, 34), (18, 18, 36), (33, 18, 36)):                 # cortinas de agua
            for y in range(y0, y1):
                k = (y - n * 2 + x * 3) % 8
                if x in (18, 33) and k in (4, 5): continue
                c.p(x, y, w[4] if k < 3 else w[3] if k < 6 else w[2])
        for x in (12, 39):                                                                                                                         # espuma donde cae
            for i in range(-3, 4):
                if (i + n) % 2 == 0: c.p(x + i, 35 - (abs(i) < 2 and n % 2), '#ffffff')
                else: c.p(x + i, 35, w[4])
        for s in (-1, 1):                                                                                                                          # chorritos del pico
            for i in range(9):
                if (i - n) % 4 != 3: x = 25 + s * (2 + i); y = 10 - round(4.2 * math.sin(i / 8 * 2.5)) + round(i * i * .05); c.p(x, y, w[4] if (i - n) % 4 else '#ffffff')
        return c.im.crop((0, 0, 52, 50))
    return [cuadro(i) for i in range(4)]
