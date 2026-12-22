# Los 4 tesoros por partes. Cada función devuelve (cuadros, [dibujo de cada parte])
from pix import *
from piso import Mueve
import razas


# ---------------- La victrola ----------------
def bocina(c, cx, cy, R, q, gx=.45, gy=.5):
    """Boca de flor de bronce vista de frente: por dentro la luz pega abajo a la derecha"""
    for y in range(int(cy - R * 1.2), int(cy + R * 1.2) + 1):
        for x in range(int(cx - R * 1.2), int(cx + R * 1.2) + 1):
            dx, dy = x - cx, y - cy; d = math.hypot(dx, dy); a = math.atan2(dy, dx); o = 1 + .07 * math.cos(a * 8)
            if d > R * o: continue
            u = d / (R * o); dt = math.hypot(dx - gx * R * .5, dy - gy * R * .5) / R; luz = (math.cos(a) * .6 + math.sin(a) * .75) * u
            k = 2 + (luz > .25) - (luz < -.35)
            if math.cos(a * 8) < -.72: k -= 1                                       # nervios de los pétalos
            if u > .86: k = 4 if math.cos(a) * .6 + math.sin(a) * .8 < .35 else 3
            if dt < .30: k = 0
            elif dt < .40: k = 1
            c.p(x, y, '#2a140c' if dt < .22 else q[max(0, min(4, k))])


def disco_plano(c, x, y, w, n=0):
    c.e(x, y, x + w, y + 6, '#0c0d16'); c.e(x + 1, y, x + w - 1, y + 5, '#1b1d2a'); c.e(x + 4, y + 1, x + w - 4, y + 4, '#2d313f'); c.e(x + 6, y + 1, x + w - 6, y + 4, '#14101c')
    m = x + w // 2; c.r(m - 3, y + 2, 7, 2, Q['rojo'][2]); c.r(m - 3, y + 2, 4, 1, Q['rojo'][3]); c.p(m, y + 2, '#fff6d8')
    P = [(m - 9, y + 2), (m - 5, y + 4), (m + 7, y + 4), (m + 6, y + 1)]; X, Y = P[n]; c.r(X, Y, 3, 1, '#77809a'); X, Y = P[(n + 2) % 4]; c.r(X, Y, 2, 1, '#474d5f')


def mueble_victrola(c, x, y, w, alto):
    q = Q['roble']; o = Q['oro']
    c.b(x, y, w, 3, q); c.r(x, y + 3, w, 1, q[0]); c.b(x + 1, y + 4, w - 2, alto - 7, q); c.veta(x + 2, y + 5, w - 4, alto - 9, q, 10, 5)
    c.hun(x + 4, y + 6, w - 8, alto - 11, q, '#40161c')                                          # rejilla de tela con lira tallada
    for i in range(x + 5, x + w - 5):
        for j in range(y + 7, y + alto - 6):
            if (i + j) % 2: c.p(i, j, '#7c3434')
    m = x + w // 2; c.pon(sello(['y.....y', '.y...y.', '.y.y.y.', '.y.y.y.', '..yyy..', '...y...'], dict(y=o[3])), m - 4, y + 7 + (alto - 18) // 2)
    c.b(x - 1, y + alto - 3, w + 2, 2, q); c.r(x, y + alto - 1, 4, 2, q[1]); c.r(x + w - 4, y + alto - 1, 4, 2, q[1])


def victrola():
    b = Q['bronce']
    def cuadro(n):
        def f(c):
            c.l(33, 27, 33, 20, b[1], 3); c.l(32, 27, 32, 20, b[3]); c.l(33, 20, 26, 14, b[1], 4); c.l(32, 19, 26, 13, b[3], 2)             # cuello de la bocina, por detrás
            mueble_victrola(c, 5, 26, 27, 18)
            disco_plano(c, 6, 21, 24, n)
            c.r(28, 21, 7, 3, b[2]); c.r(28, 21, 7, 1, b[4]); c.l(28, 22, 23, 23, Q['lata'][3]); c.r(22, 23, 2, 2, Q['lata'][4])              # brazo y aguja
            c.r(32, 33, 4, 2, Q['lata'][2]); c.r(32, 33, 4, 1, Q['lata'][4]); y = [36, 34, 31, 34][n]; c.l(36, 33, 36, y, Q['lata'][2]); c.r(36, min(y, 33), 1, abs(y - 33) + 1, Q['lata'][3]); c.r(36, y, 3, 2, Q['rojo'][2]); c.p(36, y, Q['rojo'][4])     # manivela
            bocina(c, 15, 11, 10.6, b)
        im = obj(39, 45, f); return im
    nota = [sello(['.yy', '.y.', '.y.', 'yy.', 'yy.'], dict(y='#ffe28c')), sello(['.yyy', '.y.y', '.y.y', 'yy.y', '..yy'], dict(y='#bce8f4'))]; out = []
    for n in range(4):
        c = C(42, 46); c.pon(cuadro(n).crop((0, 0, 41, 46)), 0, 0)
        for i in (0, 1):
            k = (n + i * 2) % 4
            if k < 3: c.pon(borde(nota[i]), 29 + i * 5 + (k % 2), 11 - k * 4 + i * 3)
        out.append(c.im)
    def caja(c): mueble_victrola(c, 1, 2, 27, 22); c.r(3, 0, 23, 2, Q['roble'][1]); c.r(4, 0, 21, 1, Q['vino'][2]); c.r(13, -1, 3, 2, Q['lata'][3])
    def manivela(c):
        a = Q['lata']; r = Q['rojo']
        c.b(0, 11, 11, 4, a); c.r(1, 12, 1, 2, a[0]); c.r(3, 12, 1, 2, a[0]); c.b(9, 2, 4, 13, a); c.r(10, 12, 2, 2, a[0]); c.p(10, 12, a[4])
        c.b(12, 2, 3, 3, a); c.b(14, 0, 10, 7, r); c.r(14, 1, 9, 2, r[3]); c.r(15, 1, 5, 1, r[4]); c.r(16, 0, 1, 7, r[1]); c.r(22, 0, 1, 7, r[1])
    def disco(c):
        for y in range(23):
            for x in range(23):
                d = math.hypot(x - 11, y - 11); a = math.degrees(math.atan2(y - 11, x - 11)) % 180
                if d < 11.5:
                    k = '#1b1d2a' if int(d) % 2 else '#0c0d16'
                    if 32 < a < 58 and d > 4.6: k = ('#474d5f' if 38 < a < 52 else '#2d313f') if int(d) % 2 else '#2d313f'
                    if d < 4.4: k = Q['rojo'][3 if x + y < 20 else 2]
                    if d < 1: k = '#fff6d8'
                    c.p(x, y, k)
        c.ps([(9, 9), (10, 8), (11, 8), (12, 8), (13, 9)], '#fff0c8'); c.r(9, 13, 5, 1, '#fff0c8')
        c.l(3, 15, 9, 20, '#c4ccd8'); c.l(4, 14, 7, 17, '#77809a'); c.l(16, 2, 19, 7, '#8896a8')                             # rayones
    def boca(c):
        c.l(17, 17, 24, 23, b[1], 5); c.l(16, 16, 24, 22, b[3], 2); c.r(22, 21, 6, 7, b[2]); c.r(22, 21, 2, 7, b[4]); c.r(27, 21, 1, 7, b[0]); c.r(21, 26, 8, 2, b[3]); c.r(21, 27, 8, 1, b[1]); bocina(c, 11, 11, 10.6, b)
    return out, [obj(29, 26, caja), obj(24, 15, manivela), obj(23, 23, disco), recorta(obj(30, 29, boca))]


# ---------------- La bicicleta de reparto ----------------
def rueda(c, cx, cy, R):
    g = Q['goma']; a = Q['lata']
    for i in range(8):
        t = i * math.pi / 8 + .2; c.l(round(cx + math.cos(t) * (R - 2)), round(cy + math.sin(t) * (R - 2)), round(cx - math.cos(t) * (R - 2)), round(cy - math.sin(t) * (R - 2)), '#5c6a80')
    for y in range(int(cy - R - 1), int(cy + R + 2)):
        for x in range(int(cx - R - 1), int(cx + R + 2)):
            d = math.hypot(x - cx, y - cy); t = math.atan2(y - cy, x - cx); luz = -(math.cos(t) * .6 + math.sin(t) * .8)
            if R - 1.5 < d <= R + .4: c.p(x, y, g[3 if luz > .4 else 2 if luz > -.3 else 1])
            elif R - 2.6 < d <= R - 1.5: c.p(x, y, a[4 if luz < -.4 else 3 if luz < .3 else 2])
    c.r(int(cx) - 1, int(cy) - 1, 3, 3, a[3]); c.p(int(cx), int(cy), a[0]); c.p(int(cx) - 1, int(cy) - 1, a[4])


def tubo(c, P, q):
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        plano = abs(x1 - x0) >= abs(y1 - y0); c.l(x0, y0, x1, y1, q[3])
        if plano: c.l(x0, y0 + 1, x1, y1 + 1, q[1])
        else: c.l(x0 + 1, y0, x1 + 1, y1, q[1])


def marco_bici(c, dx=0, dy=0):
    m = Mueve(c, dx, dy); q = Q['menta']; a = Q['lata']
    tubo(m, [(11, 30), (17, 17), (33, 16), (23, 30), (11, 30)], q); tubo(m, [(16, 14), (23, 30)], q); tubo(m, [(32, 11), (39, 30)], q)
    m.l(12, 29, 17, 18, q[4]); m.l(18, 16, 32, 15, q[4])
    for x, y in ((26, 16), (30, 21), (14, 24), (19, 23), (36, 22), (17, 30)): m.r(x, y, 2, 1, Q['oxido'][3]); m.p(x, y + 1, Q['oxido'][1])
    m.r(11, 11, 11, 2, Q['madera'][1]); m.r(11, 11, 8, 1, Q['madera'][3]); m.r(12, 13, 6, 1, Q['madera'][0]); m.r(15, 13, 2, 3, a[2])                       # asiento
    m.r(29, 8, 6, 1, a[3]); m.r(27, 8, 4, 2, Q['goma'][2]); m.r(27, 8, 4, 1, Q['goma'][4]); m.r(32, 8, 2, 4, a[3])                                        # manubrio
    m.e(20, 27, 26, 33, a[1]); m.e(20, 27, 25, 32, a[3]); m.r(22, 29, 3, 3, a[1]); m.l(23, 30, 26, 35, a[2]); m.r(25, 35, 4, 1, Q['goma'][3]); m.l(12, 29, 21, 28, a[0]); m.l(12, 32, 21, 32, a[0])


def canasto(c, x, y, w, hh, pan=True):
    q = Q['pino']
    if pan:                                                                                      # marraquetas
        p = ['#7a4418', '#b8742c', '#e0a04c', '#f4c878', '#ffecb8']
        for i, X in enumerate(range(x + 1, x + w - 4, 5)):
            Y = y - 3 - (i % 2); c.e(X - 1, Y, X + 5, Y + 5, p[1]); c.e(X - 1, Y, X + 4, Y + 4, p[2]); c.r(X, Y + 1, 3, 1, p[4]); c.r(X + 2, Y, 1, 4, p[1]); c.p(X + 4, Y + 2, p[3])
    for j in range(hh):
        d = j * 2 // hh
        for i in range(x + d, x + w - d):
            k = ((i + (j // 2) * 2) // 2) % 2; t = 3 if k else 1
            if i < x + d + 2: t += 1
            if i > x + w - d - 3: t = max(0, t - 1)
            if j % 2: t = max(0, t - 1)
            c.p(i, y + j, q[min(4, t)])
    c.r(x - 1, y, w + 2, 2, q[3]); c.r(x - 1, y, w + 1, 1, q[4]); c.r(x + 1, y + hh - 1, w - 2, 1, q[0])


def campanilla(c, x, y, k=1):
    o = Q['oro']; c.e(x, y, x + 4, y + 4, o[2]); c.r(x + 1, y, 2, 2, o[4]); c.r(x - 0, y + 3, 5, 1, o[1])


def bicicleta():
    def f(c):
        rueda(c, 10, 30, 9.6); rueda(c, 39, 30, 9.6)
        q = Q['menta']
        for cx in (10, 39):                                                                    # tapabarros
            for t in range(-150, -20, 3): x = cx + math.cos(math.radians(t)) * 11; y = 30 + math.sin(math.radians(t)) * 11; c.p(round(x), round(y), q[4 if t < -80 else 2])
        marco_bici(c); canasto(c, 35, 7, 14, 9); c.l(36, 16, 38, 28, Q['lata'][1]); campanilla(c, 26, 3)
        c.r(4, 15, 9, 2, Q['lata'][2]); c.r(4, 15, 9, 1, Q['lata'][4]); c.l(5, 17, 10, 28, Q['lata'][1]); c.r(1, 18, 2, 3, Q['rojo'][3]); c.p(1, 18, Q['rojo'][4])      # parrilla trasera y ojo de gato
    def marco_(c): marco_bici(c, -9, -7)
    def ruedas(c): rueda(c, 18, 10, 9.4); rueda(c, 10, 13, 9.6)
    def can(c): canasto(c, 1, 7, 24, 14); c.r(7, 13, 11, 6, '#f2deb0'); c.r(7, 13, 11, 1, '#ffffff'); c.t(9, 14, 'PAN', Q['rojo'][2], 0)
    def camp(c):
        o = Q['oro']; a = Q['lata']
        for y in range(11):
            m = round(9 - math.sqrt(max(0, 1 - ((10 - y) / 10.5) ** 2)) * 9)
            for x in range(1 + m, 20 - m): u = (x - 10) / 9.5; k = 3 if u < 0 else 2 if u < .55 else 1; c.p(x, y + 2, o[k])
        c.ps([(6, 5), (5, 6), (5, 7), (4, 8), (7, 4), (6, 6), (6, 5)], o[4]); c.r(5, 6, 2, 3, o[4]); c.r(9, 0, 3, 2, o[3]); c.p(9, 0, o[4])
        c.r(0, 12, 21, 2, o[3]); c.r(0, 12, 14, 1, o[4]); c.r(0, 14, 21, 1, o[0]); c.b(18, 9, 6, 3, a); c.r(23, 8, 2, 4, a[4]); c.b(7, 15, 7, 4, a); c.r(9, 16, 1, 2, a[0]); c.r(11, 16, 1, 2, a[0])
    return [obj(50, 41, f)], [recorta(obj(34, 30, marco_)), recorta(obj(29, 24, ruedas)), obj(26, 22, can), obj(25, 19, camp)]


# ---------------- El neón LOMITO ----------------
TUBOS = {                                                                                     # cada letra: alto 14, trazos de 2
    'L': ['##....'] * 12 + ['######'] * 2,
    'O': ['.######.', '########'] + ['##....##'] * 10 + ['########', '.######.'],
    'M': ['##.....##', '###...###', '####.####', '#########', '##.###.##', '##..#..##'] + ['##.....##'] * 8,
    'I': ['##'] * 14,
    'T': ['########', '########'] + ['...##...'] * 12}


def letra_neon(ch, estado=1, halo=True):
    """estado: 0 apagada, 1 encendida, 2 a media luz"""
    f = TUBOS[ch]; w = len(f[0]); p = 3; c = C(w + 2 * p, 14 + 2 * p)
    m = np.zeros((14 + 2 * p, w + 2 * p), bool)
    for j, r in enumerate(f):
        for i, v in enumerate(r): m[j + p, i + p] = v == '#'
    d = N.distance_transform_edt(~m); lit = [('#5a3a50', '#8a6478', '#6e4a60'), ('#ff5a48', '#fff4d8', '#ff9a58'), ('#a83c40', '#e88868', '#c4584c')][estado]
    for y in range(m.shape[0]):
        for x in range(m.shape[1]):
            if m[y, x]:
                arr = y == 0 or not m[y - 1, x]; izq = not m[y, x - 1]
                c.p(x, y, lit[1] if izq or (arr and m[y, max(0, x - 1)]) else lit[2])
            elif halo and estado and d[y, x] < 1.5: c.p(x, y, (214, 40, 60, 190 if estado == 1 else 80))
            elif halo and estado == 1 and d[y, x] < 2.3: c.p(x, y, (200, 40, 80, 70))
    return c.im


def neon():
    palabra = 'LOMITO'; dib = {0: [1] * 6, 1: [1, 1, 2, 1, 1, 1], 2: [1, 1, 1, 1, 0, 1]}
    def cuadro(est):
        def fondo(c):
            a = Q['hierro']; c.r(0, 0, 58, 26, '#141630'); c.r(0, 0, 58, 1, a[4]); c.r(0, 0, 1, 26, a[3]); c.r(0, 25, 58, 1, a[1]); c.r(57, 0, 1, 26, a[1]); c.r(1, 1, 56, 1, '#0c0d1c')
            for x in range(4, 55, 5): c.p(x, 0, a[1])
            for x, y in ((2, 2), (55, 2), (2, 23), (55, 23)): c.p(x, y, '#b4c2ce')
        c = C(60, 28); c.pon(obj(58, 26, fondo), 0, 0)
        for x in (12, 47): c.r(x, 0, 2, 2, Q['hierro'][4])
        x = 4
        for ch, e in zip(palabra, est): im = letra_neon(ch, e); c.im.alpha_composite(im, (x - 3, 0)); x += len(TUBOS[ch][0]) + 2
        s = sello(['.cc' + '.' * 45 + 'cc.', 'cwwc' + '.' * 43 + 'cwwc', 'cwww' + 'c' * 43 + 'wwwc', 'cwww' + 'w' * 43 + 'wwwc', 'cwwc' + 'c' * 43 + 'cwwc', '.cc' + '.' * 45 + 'cc.'], dict(c='#38b4e8', w='#e0fbff'))     # hueso celeste por debajo
        for k in range(-1, 52): c.im.alpha_composite(Image.new('RGBA', (1, 1), (60, 170, 255, 70)), (4 + k, 20)); c.im.alpha_composite(Image.new('RGBA', (1, 1), (60, 170, 255, 70)), (4 + k, 24))
        c.im.alpha_composite(s, (4, 19)); return c.im
    a, b, d = cuadro(dib[0]), cuadro(dib[1]), cuadro(dib[2])
    def parte(ch, x0):
        im = letra_neon(ch, 1, False); w = im.width; c = C(w + 4, 24)
        c.im.alpha_composite(borde(im, '#b4283c').crop((1, 1, w + 1, im.height + 1)), (2, 0)); xs = [i for i, v in enumerate(TUBOS[ch][-1]) if v == '#']; xx = [xs[0], xs[-1] - 1] if len(xs) > 3 else [xs[0]]
        for x in xx: X = x + 5; c.r(X, 17, 2, 2, Q['hierro'][3]); c.p(X, 17, Q['hierro'][4]); c.p(X, 19, '#0c0d16'); c.p(X + (1 if x == xx[0] else -1), 20, '#0c0d16')         # portalámparas y cable
        for y in (6, 13): 
            if TUBOS[ch][y - 3][:2] == '##' and 0: c.r(4, y, 1, 2, Q['lata'][2])
        return recorta(borde(c.im))
    return [a, a, a, a, a, b, a, d], [parte(ch, 0) for ch in palabra]


# ---------------- La estatua de El Rey Completo ----------------
def rey(k):
    """El jefe del juego, dibujado de nuevo en chico con el mismo esqueleto (sin corona: va aparte)"""
    b = dict(razas.B['jefe']); b['boca'] = 3; b['pelo'] = .4; b['ojo'] = (2.8, -1.2); b['collar'] = None; e = dict(b); p = lambda t: tuple(v * k for v in t); b.pop('collar'); e.pop('collar')
    for c in ('rc', 'rp', 'rh', 'sep', 'sepd', 'atrasd', 'calcetin'):
        if c in b: e[c] = b[c] * k
    e['sep'] = b.get('sep', 2.6) * k; e['atrasd'] = b.get('atrasd', 1.6) * k
    for c in ('cad', 'pecho', 'cab', 'pata', 'ojo', 'cuello'): e[c] = p(b[c])
    e['cola'] = [p(t) for t in b['cola']]; e['lomo'] = [(t, o * k, r * k) for t, o, r in b['lomo']]; e['craneo'] = [p(t) for t in b['craneo']]; e['panza'] = (b['panza'][0], [(t, o * k, r * k) for t, o, r in b['panza'][1]])
    f2 = lambda f: (lambda x, y: f(x / k, y / k))
    for c in ('marcas', 'cabm', 'hocm'): e[c] = [(f2(f), r) for f, r in b[c]]
    e['oreja'] = {a: (v * k if a in ('x', 'y', 'l', 'r') else v) for a, v in b['oreja'].items()}
    e['hocico'] = {a: (v * k if a in ('l', 'r0', 'r1', 'y') else v) for a, v in b['hocico'].items()}; e['n'] = int(round(b['n'] * k)) + 1
    def extra(L, hx, hy, px, py, b_):                                                        # nariz, dientes, crin y medalla, a su tamaño
        L.sello(hx + 9.6, hy + .6, ['.wkk', 'kkkk', '.kkk'], dict(k='#3a2418', w='#c89a50'))
        for i, x in enumerate((5, 7, 9, 11)): L.px(hx + x, hy + 5, '#ffffff'); L.px(hx + x, hy + 6, '#ffffff') if i % 2 else None
        for i in range(5): t = i / 4; X = hx - 7 - t * 12; Y = hy + 4 + t * 4.6; L.forma([(X - 1, Y + 2), (X - 3, Y - 3), (X + 2, Y + 1)], razas.Q['choco'], luz=.2)
        L.sello(px + 3, py + 2, ['y.....y', '.y...y.', '..yyy..', '.yyoyy.', '.yooyo.', '..yoo..'], dict(y='#fffe01', o='#fffe02'))
    e['extra'] = extra; RIG.lienzo(e['n']); return recorta(Image.fromarray(RIG.perro(e, 'idle', 0)))


MARMOL = ['#262a40', '#4a5170', '#7a849e', '#aeb8ca', '#e6ecf2']                              # piedra clara, para que se lea como estatua


def corona_rey(k=1):
    o = Q['oro']; f = ['..y.....y.....y..', '..y....yyy....y..', '.yyy...yOo...yyo.', '.yyyy.yyOoo.yyoo.', '.yyyyyyyOoooyooo.', '.yyyOyyyyoooooo..', '..yyyyyyyooooo...', '..rryyggyyooww...', '..ryyoggoooowo...', '..ddddddddddd....']
    p = ['y...y...o', 'yy.yyy.oo', 'yyyyyyooo', 'yryygoowo', 'yyyyoooood'[:9]] if k == 1 else f
    return sello(p, dict(y=o[3], o=o[2], O=o[4], d=o[1], r=Q['rojo'][3], g='#7ed04a', w='#fff6e0'))


def estatua():
    p = Q['piedra']; o = Q['oro']; im = rey(.6); a = np.array(im)
    lum = (a[..., :3] * [.3, .59, .11]).sum(-1); t = np.digitize(lum, (44, 84, 122, 172)); m = a[..., 3] > 0
    t[-7:] = np.minimum(t[-7:], 3)
    for i in range(5): a[m & (t == i) & (lum >= 24)] = h(MARMOL[i])
    a[m & (lum < 24)] = h(OSC); A = np.array(im)[..., :3]; a[(A == [255, 254, 1]).all(-1)] = h(o[4]); a[(A == [255, 254, 2]).all(-1)] = h(o[2]); cuerpo = Image.fromarray(a)
    def ped(c, w=36, al=15):
        c.b(3, 0, w - 6, 3, p); c.r(5, 3, w - 10, al - 6, p[2]); c.r(5, 3, 3, al - 6, p[3]); c.r(w - 8, 3, 3, al - 6, p[1]); c.r(5, 3, w - 10, 1, p[0]); c.b(2, al - 4, w - 4, 2, p); c.b(0, al - 2, w, 3, p)
        c.b(9, 5, w - 18, 6, o); c.r(10, 6, w - 20, 4, o[1]); c.ps([(x, 7 + (x % 3 == 0)) for x in range(11, w - 11)], o[4]); c.ps([(x, 8) for x in range(12, w - 11, 2)], o[4])
        c.ps([(6, 9), (5, 10), (6, 10), (7, 10), (w - 5, al - 4), (w - 6, al - 5), (1, al - 1), (2, al - 2), (w - 3, al - 2)], Q['hoja'][3]); c.ps([(7, 9), (w - 4, al - 3), (3, al - 1)], Q['hoja'][2]); c.l(w - 9, 3, w - 7, 7, p[0])
    c = C(52, 50); base = obj(38, 12, lambda c: ped(c, 38, 12)); c.pon(base, 6, 50 - base.height); c.pon(cuerpo, 5, 38 - cuerpo.height); c.pon(borde(corona_rey()), 26, 0)
    return [recorta(c.im)], [obj(38, 16, lambda c: ped(c, 38)), cuerpo, borde(corona_rey(2))]
