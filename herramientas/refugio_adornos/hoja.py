# Todos los adornos juntos a tamaño real (x2) sobre fondos parecidos a los del refugio. Uso: python3 hoja.py salida.png [cuadro]
import sys
from pix import *
from exportar_adornos import dibujos, LUGAR


def main(ruta, n=0):
    d, partes = dibujos(); W, H = 960, 540; c = C(W // 2, H // 2)
    def franja(y, alto, q, zoc, suelo):
        c.r(0, y, c.w, alto, q[2])
        for x in range(4, c.w, 12): c.r(x, y, 4, alto, q[3]); c.r(x - 1, y, 1, alto, q[1])
        if zoc: c.r(0, y + alto - 22, c.w, 22, zoc[2]); c.r(0, y + alto - 22, c.w, 1, zoc[4]); c.r(0, y + alto - 20, c.w, 1, zoc[0])
        c.r(0, y + alto - 6, c.w, 6, suelo[2]); c.r(0, y + alto - 6, c.w, 1, suelo[4])
        for x in range(9, c.w, 26): c.r(x, y + alto - 5, 1, 5, suelo[0])
    oscuro = lambda q, k: ['#%02x%02x%02x' % tuple(int(v * k * t) for v, t in zip(h(x)[:3], (.92, .94, 1.1))) for x in q]
    franja(0, 60, oscuro(Q['mostaza'], .8), Q['madera2'], Q['madera']); franja(60, 60, oscuro(Q['menta'], .8), oscuro(Q['crema'], .8), Q['madera'])
    c.r(0, 120, c.w, 58, '#2a2c52')                                                        # pared de noche
    for y in range(120, 178, 8): c.r(0, y, c.w, 1, '#222444'); [c.r(x + (y // 8 % 2) * 8, y, 1, 8, '#222444') for x in range(0, c.w, 16)]
    m = ['#32364a', '#4c5166', '#565c74', '#62687e', '#6c7288']; c.r(0, 178, c.w, 58, m[1])                        # patio: pandereta de noche y tierra
    for y in range(178, 232, 13):
        for x in range(0, c.w, 24): c.r(x, y, 24, 1, m[4]); c.r(x, y + 12, 24, 1, m[0]); c.r(x, y, 1, 13, m[0])
    c.r(0, 230, c.w, 40, '#30201e'); c.r(0, 230, c.w, 2, '#684832')
    f = lambda k: d[k][n % len(d[k])]
    def fila(ids, y, sep):
        x = 3
        for i in ids: im = f(i); c.pon(im, x, y - im.height); x += im.width + sep
    p = LUGAR['piso']; fila(p[:4] + ['alfombra', 'tele', 'sillon', 'radio', 'ropero', 'piano'], 58, 8); fila(['trono', 'victrola', 'lampara', 'gomero'] + ['victrola_p%d' % i for i in range(4)] + ['bicicleta_p%d' % i for i in range(4)], 118, 7)
    x = 3
    for i in LUGAR['pared']: im = f(i); c.pon(im, x, 136 - im.height // 2); x += im.width + 5
    x += 2
    for k in range(6): im = f('neon_p%d' % k); c.pon(im, x, 126); x += im.width + 1
    x = 3
    for i in LUGAR['techo']: im = f(i); c.pon(im, x, 151); x += im.width + 8
    x = 350
    for i in (0, 1, 2): im = f('estatua_p%d' % i); c.pon(im, x, 176 - im.height); x += im.width + 8
    fila(LUGAR['patio'], 234, 3); c.im.resize((W, H), 0).crop((0, 0, W, 476)).convert('RGB').save(ruta)


if __name__ == '__main__': main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0)
