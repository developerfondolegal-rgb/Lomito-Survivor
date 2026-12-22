# Dibuja la gente, los animales y las cosas de la Feria libre (src/sprites_feria_gente.js).
# Usa el lienzo con volumen y luz de herramientas/personajes/rig.py. Para cambiar algo: python3 gente.py
# Colores apagados a propósito: no son enemigos y no deben competir con ellos.
import sys, os, math, numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(AQUI, '..', 'personajes'))
import rig
from rig import Lienzo, hx
LIN = '#19141c'

def rampa(medio, frio=(34, 30, 58), calido=(255, 226, 170), k=(.62, .36, 0, .20, .42)):
    """5 tonos desde uno: sombra fría, luz cálida"""
    c = hx(medio); f = np.array(frio, float); l = np.array(calido, float)
    o = [c * (1 - k[0]) + f * k[0], c * (1 - k[1]) + f * k[1], c, c * (1 - k[3]) + l * k[3], c * (1 - k[4]) + l * k[4]]
    return ['#%02x%02x%02x' % tuple(int(round(v)) for v in x) for x in o]
PIEL = rampa('#b9805a'); PIEL2 = rampa('#9c6748'); PIEL3 = rampa('#cd9872')
MADERA = rampa('#8f6238'); MADERA2 = rampa('#6f4a2c')
METAL = rampa('#7d8494'); GOMA = rampa('#2c2b33')
P = {'tomate': '#c43a30', 'naranja': '#d9822b', 'verde': '#5f9440', 'papa': '#9b7548', 'limon': '#d3b23a', 'palta': '#47532c', 'morado': '#7a3f7c'}

def nuevo(n):
    rig.lienzo(n); return Lienzo(LIN)
def sombra(im, cx, rx, suelo, ry=1.6, alfa=85):
    a = im.copy(); n = im.shape[0]; y, x = np.mgrid[0:n, 0:n]
    e = (((x + .5 - cx) / rx) ** 2 + ((y + .5 - suelo) / ry) ** 2 < 1) & (im[..., 3] == 0)
    a[e] = (0, 0, 0, alfa); return a
def bola(L, x, y, r, c, luz=0):
    L.parte([(x, y, r)], rampa(c) if isinstance(c, str) else c, linea=LIN, luz=luz)

# ---------------- Feriantes: frente, espalda y perfil ----------------
def cabeza_frente(L, b, x, y, boca, atras, parp):
    piel = b['piel']; pelo = b['pelo']
    if b.get('melena'): L.parte([(x - 3.6, y + 1, 2.4), (x - 3.8, y + 4.6, 1.8)], pelo, linea=LIN); L.parte([(x + 3.6, y + 1, 2.4), (x + 3.8, y + 4.6, 1.8)], pelo, linea=LIN)
    if b.get('mono'): bola(L, x, y - 5.6, 2.2, pelo)
    L.parte([(x, y, 4.9), (x, y + 1.6, 4.4)], piel, linea=LIN, luz=.3)
    if atras:
        L.parte([(x, y - .4, 4.8), (x, y + 1.6, 4.3)], pelo, linea=LIN)
    else:
        L.px(x - 5, y + 1, piel[1]); L.px(x + 4, y + 1, piel[1])                          # orejas
        L.forma([(x - 4.9, y + .2), (x - 4.2, y - 4.4), (x, y - 5.4), (x + 4.2, y - 4.4), (x + 4.9, y + .2), (x + 3.2, y - 1.8), (x - 3, y - 2)], pelo, linea=None)
        for s in (-2.4, 1.6):
            if parp: L.px(x + s, y + .9, piel[0])
            else: L.px(x + s, y + .4, '#1a1420'); L.px(x + s, y + 1.3, '#1a1420'); L.px(x + s + (-1 if s < 0 else 1), y + .4, piel[4])
        L.px(x - .4, y + 2, piel[1])
        if b.get('barba'): L.forma([(x - 4.4, y + 1.6), (x - 2, y + 3), (x + 2, y + 3), (x + 4.4, y + 1.6), (x + 3, y + 6.4), (x, y + 7.6), (x - 3, y + 6.4)], pelo, linea=None)
        if b.get('bigote'): L.sello(x - 2.6, y + 2.6, ['bbbbb', 'b...b'], dict(b=pelo[1]))
        if boca == 2: L.sello(x - 1.6, y + 3.2, ['mmm', 'mrm'], dict(m='#3a1018', r='#c65a5a'))
        elif boca == 1: L.sello(x - 1.4, y + 3.4, ['mm'], dict(m='#4a1a1c'))
        elif not b.get('bigote') and not b.get('barba'): L.sello(x - 1.4, y + 3.4, ['mmm'], dict(m=piel[0]))
        if b.get('lentes'): L.sello(x - 3.6, y - .4, ['ggg.ggg', 'gwgggwg', 'ggg.ggg'], dict(g='#23222b', w='#6f7f93'))
    g = b.get('gorro')
    if g == 'chupalla':
        r = rampa('#c9a659'); L.parte([(x - 7, y - 3, 1.1), (x, y - 2.7, 1.3), (x + 7, y - 3, 1.1)], r, linea=LIN); L.parte([(x, y - 4.6, 3.6)], r, linea=None); L.sello(x - 3.6, y - 3.8, ['ccccccc'], dict(c='#8a3630'))
    if g == 'jockey':
        r = b['gc']; L.forma([(x - 4.9, y - 1.6), (x - 4.6, y - 4.6), (x - 2, y - 6.8), (x + 2, y - 6.8), (x + 4.6, y - 4.6), (x + 4.9, y - 1.6)], r, linea=LIN)
        if not atras: L.sello(x - 4.6, y - 1.8, ['vvvvvvvvv', '.vvvvvvv.'], dict(v=r[0])); L.sello(x - 1.6, y - 4.4, ['ww', 'ww'], dict(w=r[4]))
        else: L.sello(x - 1.4, y - .4, ['ppp'], dict(p=b['pelo'][1]))
    if g == 'cofia':
        r = rampa('#cfcfd2'); L.parte([(x - 2.4, y - 4, 2.8), (x + 2.4, y - 4, 2.8), (x, y - 5, 3.2)], r, linea=LIN); L.parte([(x - 4, y - 2.4, .9), (x + 4, y - 2.4, .9)], r, linea=LIN)
    if g == 'lana':
        r = b['gc']; L.forma([(x - 4.9, y - 2), (x - 4.4, y - 5), (x, y - 7.6), (x + 4.4, y - 5), (x + 4.9, y - 2)], r, linea=LIN); L.parte([(x - 4, y - 2.2, 1), (x + 4, y - 2.2, 1)], rampa('#b9a98a'), linea=None); bola(L, x, y - 8.4, 1.5, '#b9a98a')
    if g == 'pescador':
        r = b['gc']; L.parte([(x, y - 4.2, 3.8)], r, linea=LIN); L.parte([(x - 5.4, y - 1.8, 1.1), (x, y - 2.4, 1.2), (x + 5.4, y - 1.8, 1.1)], r, linea=LIN)
def cosa(L, k, x, y):
    if k == 'lechuga': bola(L, x, y, 2.4, '#6f9a45'); L.px(x - 1, y - 1, '#c3d98a')
    if k == 'naranja': bola(L, x, y, 2, P['naranja']); L.px(x, y - 2, '#4d7a35')
    if k == 'pescado': L.parte([(x - 2.4, y + 1, 1.5), (x + .6, y - .6, 1.9), (x + 3, y - 2, 1)], rampa('#8d9db4'), linea=LIN); L.forma([(x - 3, y + 1), (x - 6, y - .6), (x - 5, y + 3.6)], rampa('#7486a0'), linea=LIN); L.px(x + 2, y - 2, '#1a1420')
    if k == 'cuchara': L.parte([(x, y + 1, .7), (x + 1.4, y - 5, .7)], MADERA, linea=LIN); L.parte([(x + 1.6, y - 6, 1.6)], MADERA, linea=LIN)
    if k == 'cable': L.sello(x - 2, y - 4, ['kkkkk', 'kcckk', 'kckck', 'kkkkk', '..k..', '.k...'], dict(k='#33323c', c='#6f8f9a'))
    if k == 'queso': L.forma([(x - 3, y + 1), (x + 3, y - 3), (x + 3.4, y + 1.8)], rampa('#d8b45a'), linea=LIN); L.px(x + 1, y, '#a27c34')
    if k == 'flores':
        L.parte([(x, y + 2, 1), (x, y - 1, 1.6)], rampa('#5c8a48'), linea=LIN)
        for dx, dy, c in ((-2, -3, '#c65a6e'), (1, -4.4, '#d8c04a'), (2.8, -2, '#b06ab0'), (0, -2, '#d8d4dc')): bola(L, x + dx, y + dy, 1.3, c)
def feriante(b, vista, pose, f):
    L = nuevo(36); x = 18; suelo = 33.4; an = b.get('ancho', 1.); piel = b['piel']; ropa = b['ropa']; dl = b['delantal']
    dy = [0, .6][f % 2] if pose == 'idle' else [0, -.8, 0, -.8][f]
    y = 11.6 + dy; hom = 18 + dy; atras = vista == 'espalda'
    sx = 0
    for s in (-1, 1):                                           # piernas
        L.parte([(x + s * 2.3 * an, 27, 2.1), (x + s * 2.4 * an, suelo - 2.4, 1.7)], b['pantalon'], linea=LIN); L.parte([(x + s * 2.6 * an, suelo - 1.2, 1.6)], b['zapato'], linea=LIN)
    def brazo(s, codo, mano, lejos=False, trae=None):
        a = (x + s * 4.7 * an, hom + 1); m = (x + s * mano[0], y + mano[1]); c = (x + s * codo[0], y + codo[1])
        if trae: cosa(L, trae, m[0] + s * .4, m[1] - 2)
        L.parte([(a[0], a[1], 2), (c[0], c[1], 1.8), ((c[0] * .35 + m[0] * .65), (c[1] * .35 + m[1] * .65), 1.5)], ropa, linea=LIN); L.parte([(m[0], m[1], 1.5)], piel, linea=LIN)
    if pose == 'idle' or atras: 
        alza = pose == 'pregonar'
        if atras and alza: brazo(1, (7.6, 5), (8.6, [-1, -3, -1.6, -3.4][f]), trae=b['trae'])
        else: brazo(1, (6.2 * an, 11.6), (6 * an, 15.4))
        brazo(-1, (6.2 * an, 11.6), (6 * an, 15.4))
    L.parte([(x, hom + 2.4, 4.7 * an), (x, 24 + dy * .5, 5.1 * an)], ropa, b.get('marcas', []), linea=LIN)
    if atras: L.sello(x - 4, 22 + dy, ['ddddddddd'], dict(d=dl[1])); L.sello(x - 1.5, 23 + dy, ['ddd', 'd.d', 'd.d'], dict(d=dl[2]))
    else:
        L.forma([(x - 3.4 * an, hom + 2), (x + 3.4 * an, hom + 2), (x + 4.4 * an, 29.6), (x - 4.4 * an, 29.6)], dl, linea=dl[0]); L.sello(x - 3, hom - 1, ['d....d', 'd....d', 'd....d'], dict(d=dl[1]))
        if b.get('cuadros'):
            for i in range(-3, 4, 2):
                for j in range(int(hom + 4), 29, 2): L.px(x + i, j, dl[1])
        L.sello(x - 2.4, 24.4 + dy * .5, ['eeeee', 'e...e'], dict(e=dl[0]))
    if pose == 'pregonar' and not atras:
        brazo(1, (8, 5.4), (8.8, [-1, -3.4, -1.8, -3.8][f]), trae=b['trae'])
    cabeza_frente(L, b, x, y, 0 if pose == 'idle' else [2, 1, 2, 2][f], atras, pose == 'idle' and f == 3)
    if pose == 'pregonar' and not atras: brazo(-1, (7.8, 8), (5.4, 4.6))
    return sombra(L.listo(), x, 7.4, suelo)

# ---------------- Gente que camina (de perfil, mirando a la derecha) ----------------
def cabeza_perfil(L, b, x, y, boca=0):
    piel = b['piel']; pelo = b['pelo']
    if b.get('mono'): bola(L, x - 5, y - 1.6, 2.1, pelo)
    if b.get('melena'): L.parte([(x - 2.8, y, 3), (x - 3.4, y + 4.4, 2)], pelo, linea=LIN)
    L.parte([(x, y, 4.6), (x + .5, y + 1.8, 4)], piel, linea=LIN, luz=.3); L.px(x + 4.6, y + 1.2, piel[2]); L.px(x + 4.6, y + 2, piel[1])
    L.forma([(x - 5, y + 2.4), (x - 5, y - 2), (x - 2, y - 5.2), (x + 2.6, y - 4.8), (x + 4.4, y - 2), (x + 1, y - 2.2), (x - .8, y - .4), (x - 1.6, y + 2.6)], pelo, linea=None)
    L.px(x + 2.4, y + .2, '#1a1420'); L.px(x + 2.4, y + 1.1, '#1a1420')
    if boca: L.sello(x + 2, y + 3, ['mm', 'mm'], dict(m='#3a1018'))
    else: L.sello(x + 2.4, y + 3.6, ['mm'], dict(m=piel[0]))
    g = b.get('gorro')
    if g == 'jockey': r = b['gc']; L.forma([(x - 5, y - 1.4), (x - 4.6, y - 4.4), (x - 1.6, y - 6.8), (x + 2, y - 6.4), (x + 4.6, y - 3.6), (x + 4.8, y - 1.8)], r, linea=LIN); L.parte([(x + 4, y - 2.2, .9), (x + 7, y - 1.8, .7)], [r[0], r[0], r[1], r[1], r[2]], linea=LIN)
    if g == 'lana': r = b['gc']; L.forma([(x - 5, y - 1.8), (x - 4.4, y - 5), (x - .6, y - 7.4), (x + 3.4, y - 5.2), (x + 4.4, y - 2.2)], r, linea=LIN); L.parte([(x - 4.2, y - 1.8, 1), (x + 3.8, y - 2.2, 1)], rampa('#b9a98a'), linea=None)
    if g == 'panuelo': r = b['gc']; L.forma([(x + 2.6, y - 2.6), (x + 1, y - 5.6), (x - 2.4, y - 6.2), (x - 5.4, y - 3), (x - 5.6, y + 2.6), (x - 3, y + 5), (x - 1.4, y + 4.6), (x - 1.8, y + 1), (x - .4, y - 1.4)], r, linea=LIN)
    if b.get('bigote'): L.sello(x + 1.6, y + 2.6, ['bbbb'], dict(b=pelo[1]))
PASO = [(1, 0), (.2, 1), (-1, 0), (-.2, -1)]                                          # (abertura, cuál pierna va en el aire)
def piernas(L, b, x, cad, suelo, f, camina, zanc=3.4):
    ab, sube = PASO[f] if camina else (.25, 0)
    for s, lejos in ((-1, True), (1, False)):
        r = b['pantalon']; r = [r[0], r[0], r[0], r[1], r[2]] if lejos else r; z = b['zapato']; p = ab * s * zanc; lv = 2 if (sube == s) else 0
        L.parte([(x + s * .5, cad, 2.3), (x + p * .6 + .4 * lv, (cad + suelo) / 2 - lv * .3, 2), (x + p, suelo - 2.4 - lv, 1.6)], r, linea=LIN); L.parte([(x + p - .2, suelo - 1.2 - lv, 1.4), (x + p + 1.8, suelo - 1 - lv, 1.2)], z, linea=LIN)
def carrito(L, x, y, f, c1, c2):
    """Carro de feria con ruedas: bolsa a cuadros y verdura que asoma"""
    L.parte([(x + 3, y - 9, .6), (x + 6, y - 12.4, .6), (x + 9, y - 12.4, .6)], METAL, linea=LIN)
    for dx, dy, c in ((-3, -14, '#6f9a45'), (0, -15.4, '#5c8a48'), (2.4, -14, P['naranja'])): bola(L, x + dx, y + dy, 1.8, c)
    L.parte([(x - 1.6, y - 17.4, .7), (x - 3, y - 20.4, .7)], rampa('#7faa50'), linea=LIN)       # apio
    a, bb = rampa(c1), rampa(c2); yy, xx = rig.yy, rig.xx
    L.forma([(x - 5.4, y - 13.6), (x + 4.6, y - 13.6), (x + 3.8, y - 2.4), (x - 4.4, y - 2.4)], a, linea=LIN, marcas=[((((xx - x) // 2 + (yy - y) // 2) % 2) == 0, bb)])
    L.parte([(x - 2.6, y - .4, 2.3)], GOMA, linea=LIN); L.sello(x - 3, y - 1, ['mk', 'km'] if f % 2 else ['km', 'mk'], dict(m='#8b8f9b', k='#55565f'))
def casera(b, pose, f):
    L = nuevo(44); suelo = 40.4; camina = pose == 'caminar'; dy = ([0, -.8, 0, -.8][f] if camina else [0, .6][f % 2]); x = 27; an = b.get('ancho', 1.)
    y = 18.6 + dy; hom = 25 + dy
    carrito(L, 13, suelo - 1.4 + (.3 if f % 2 and camina else 0), f if camina else 0, *b['carro'])
    piernas(L, b, x, 34, suelo, f, camina, 2.6)
    L.parte([(x, hom + 2.4, 4.1 * an), (x, 31 + dy * .5, 4.6 * an)], b['ropa'], linea=LIN)
    if 'falda' in b: L.forma([(x - 4.4 * an, 30.6), (x + 4.4 * an, 30.6), (x + 5.4 * an, 36.4), (x - 5.2 * an, 36.4)], b['falda'], linea=LIN)
    if 'chal' in b: L.parte([(x - 2.6, hom + .6, 2.6), (x + 2.4, hom + 1.4, 2.4), (x + 2.8, hom + 4.6, 1.4)], b['chal'], linea=LIN)
    m = (22, 27); L.parte([(x - 1, hom + 1.4, 1.9), (x - 3, hom + 4, 1.6), (m[0] + 1.4, m[1] + .6, 1.3)], b['ropa'], linea=LIN); bola(L, m[0], m[1], 1.4, b['piel'])
    cabeza_perfil(L, b, x + .6, y)
    return sombra(sombra(L.listo(), x, 7, suelo), 13, 6.4, suelo)
def cajon(L, x, y, w, h, fruta, n=5):
    """Cajón de feria visto de frente (esquina de abajo a la izquierda en x, y) con fruta encima"""
    for i in range(n): bola(L, x + 1.8 + (w - 3.6) * i / max(1, n - 1), y - h - .4 - (i % 2) * .8, 1.9, fruta if isinstance(fruta, str) else fruta[i % len(fruta)])
    L.forma([(x, y - h), (x + w, y - h), (x + w, y), (x, y)], MADERA, linea=LIN)
    for j in range(2, int(h), 3):
        for i in range(1, int(w)): L.px(x + i, y - j, MADERA2[1])
    for i in (0, w - 1):
        for j in range(1, int(h) + 1): L.px(x + i, y - j, MADERA[1])
def cargador(b, pose, f):
    L = nuevo(40); suelo = 37.4; camina = pose == 'caminar'; dy = [0, -.8, 0, -.8][f] if camina else [0, .6][f % 2]; x = 19; y = 16.2 + dy; hom = 22.6 + dy
    piernas(L, b, x, 31, suelo, f, camina)
    L.parte([(x + .4, hom + 1.8, 4.3), (x, 28.6 + dy * .5, 4)], b['ropa'], b.get('marcas', []), linea=LIN); L.sello(x - 4, 29.4, ['ccccccccc'], dict(c='#2a2630'))
    cabeza_perfil(L, b, x + 1.4, y)
    cajon(L, x - 9, y - 4.4, 17, 6, b['fruta'])
    L.parte([(x - 1, hom + 1, 2), (x - 4.6, hom - 2.4, 1.7), (x - 5.4, y - 2.6, 1.4)], b['ropa'], linea=LIN); bola(L, x - 5.4, y - 3.6, 1.5, b['piel'])
    return sombra(L.listo(), x, 7, suelo)
def corredor(b, vista, f):
    """El dueño del carretón, corriendo detrás con las manos arriba"""
    L = nuevo(40); suelo = 37.4; x = 20; dy = [0, -1.6, 0, -1.6][f]; y = 16 + dy; hom = 22.4 + dy; br = [0, 1.6, .4, 2][f]
    if vista == 'perfil':
        piernas(L, b, x - 1, 30.4 + dy, suelo, f, True, 5.4)
        L.parte([(x + 2, hom + .4, 1.8), (x + 8, hom - 2, 1.6), (x + 11, y - 2 - br, 1.4)], b['ropa'], linea=LIN); bola(L, x + 11.4, y - 3.6 - br, 1.6, b['piel'])
        L.parte([(x + 1, hom + 1.6, 4.2), (x - 1, 28.6 + dy, 4)], b['ropa'], linea=LIN); cabeza_perfil(L, b, x + 2.6, y, 1)
        L.parte([(x - .6, hom + 1, 1.9), (x - 5.4, hom - 3 + br, 1.6), (x - 6, y - 5 + br, 1.4)], b['ropa'], linea=LIN); bola(L, x - 6, y - 6.6 + br, 1.6, b['piel'])
    else:
        at = vista == 'espalda'; ab, sube = PASO[f]
        for s in (-1, 1):
            lv = 3.4 if sube == s or (sube == 0 and (ab > 0) == (s > 0)) else 0
            L.parte([(x + s * 2.2, 30 + dy, 2.2), (x + s * 2.6, suelo - 2.4 - lv, 1.7)], b['pantalon'], linea=LIN); L.parte([(x + s * 2.7, suelo - 1.2 - lv, 1.6)], b['zapato'], linea=LIN)
            q = br if s > 0 else 2 - br
            L.parte([(x + s * 4.4, hom + 1, 1.9), (x + s * 8, hom - 3, 1.6), (x + s * 8.2, y - 4.6 - q, 1.4)], b['ropa'], linea=LIN); bola(L, x + s * 8.2, y - 6.2 - q, 1.6, b['piel'])
        L.parte([(x, hom + 2, 4.5), (x, 28.4 + dy, 4.2)], b['ropa'], linea=LIN); cabeza_frente(L, b, x, y, 2, at, False)
    return sombra(L.listo(), x, 7, suelo)

# ---------------- Animales ----------------
def gato(b, pose, f):
    L = nuevo(28); s = 25.4; q = b['pelo']; bl = rampa('#cfc9c4'); mk = b.get('marcas', [])
    def cara(x, y, ojos=1):
        for d in (-1, 1): L.forma([(x + d * 3.4 - 1.6, y - 1.6), (x + d * 3.2, y - 6), (x + d * 3.4 + 1.4, y - 1.4)], q, linea=LIN)
        L.parte([(x, y, 3.9)], q, linea=LIN); L.parte([(x + .6, y + 1.6, 2)], bl if b.get('bigotes') else q, linea=None)
        if ojos: L.px(x - 1.8, y - .4, '#c9d65a'); L.px(x + 1.8, y - .4, '#c9d65a'); L.px(x - 1.8, y + .5, '#1a1420'); L.px(x + 1.8, y + .5, '#1a1420')
        else: L.px(x - 2.2, y + .4, LIN); L.px(x - 1.2, y + .4, LIN); L.px(x + 1.4, y + .4, LIN); L.px(x + 2.4, y + .4, LIN)
        L.px(x, y + 1.4, '#b8707a')
    if pose == 'dormir':
        L.parte([(8, s - 4, 4.2), (14, s - 4.6 + f * .5, 5), (18, s - 3.6, 4)], q, mk, linea=LIN); L.parte([(5, s - 2, 1.5), (11, s - 1.4, 1.5), (16, s - 1.6, 1.4)], q, linea=LIN); cara(20, s - 4.4 + f * .4, 0)
    if pose == 'sentado':
        cx = [0, 1.6, 0, 0][f]; L.parte([(9, s - 2, 1.4), (5.4, s - 3.4 - cx, 1.3), (4.4, s - 7 - cx, 1.2)], q, linea=LIN)
        L.parte([(12, s - 4, 4.4), (15, s - 9, 3.2)], q, mk, linea=LIN); L.parte([(16, s - 6, 1.9)], bl, linea=None)
        for x in (14, 17): L.parte([(x, s - 5, 1.2), (x + .4, s - 1.2, 1.2)], bl if b.get('bigotes') else q, linea=LIN)
        if f == 2: L.parte([(17, s - 6, 1.2), (19, s - 9.6, 1.3)], bl if b.get('bigotes') else q, linea=LIN)
        cara(16.4, s - 13.4 + (.8 if f == 2 else 0), f != 2)
    if pose == 'correr':
        t = f / 4 * 2 * math.pi; a = math.sin(t) * 4.4; up = -abs(math.cos(t)) * 1.6
        L.parte([(6, s - 8 + up, 1.4), (2.6, s - 10 + up + math.cos(t), 1.2), (1.8, s - 13 + up, 1)], q, linea=LIN)
        for x, d in ((8, a), (17, -a)): L.parte([(x, s - 6 + up, 1.7), (x + d + 1, s - 1.4, 1.2)], [q[0], q[0], q[0], q[1], q[1]], linea=LIN)
        L.parte([(8, s - 7.4 + up, 3.4), (16.4, s - 7.6 + up, 3.3)], q, mk, linea=LIN)
        for x, d in ((7, a * .8), (16, -a * .8)): L.parte([(x, s - 6 + up, 1.8), (x + d, s - 1.4, 1.2)], bl if b.get('bigotes') else q, linea=LIN)
        cara(21, s - 10.6 + up)
    return sombra(L.listo(), 13, 8.4, s + .2, 1.4)
def paloma(pose, f, c):
    L = nuevo(18); s = 15.4; g = rampa(c); osc = rampa('#565b6c')
    if pose == 'picar':
        k = [0, 2.6, 4.4, 2.6][f]
        for x in (7.4, 9.4): L.px(x, s - 1, '#b0646c'); L.px(x, s - 2, '#b0646c')
        L.parte([(3.4, s - 4.6, 1.1), (7, s - 5, 2.6), (10, s - 5.4 + k * .2, 2.4)], g, linea=LIN); L.parte([(5, s - 4.8, 1.2), (8, s - 5, 1.4)], osc, linea=None)
        L.parte([(11.4, s - 7 + k * .6, 1.5)], rampa('#4f7a6c'), linea=None); L.parte([(12 + k * .3, s - 9 + k * 1.3, 1.7)], g, linea=LIN); L.px(12.4 + k * .3, s - 9.4 + k * 1.3, '#d8762c'); L.px(14 + k * .3, s - 8.8 + k * 1.4, '#c9a25a')
        return sombra(L.listo(), 8, 5, s, 1.1)
    y = 9; al = [-5, 0, 4][f]
    L.forma([(9.6, y - .6), (5 - abs(al) * .2, y + al), (3, y + al * .8 + .6), (7, y + 1)], osc, linea=LIN); L.parte([(4, y + 1.4, 1.1), (8, y, 2.3), (11.4, y - .8, 2)], g, linea=LIN)
    L.forma([(10.8, y - .8), (8.4, y + al * 1.15), (5.6, y + al * 1.1), (7.4, y + .4)], rampa('#c3c8d4'), linea=LIN); L.parte([(13.4, y - 2, 1.7)], g, linea=LIN); L.px(14, y - 2.4, '#d8762c'); L.px(15.4, y - 1.8, '#c9a25a')
    return L.listo()

# ---------------- Cosas ----------------
def rueda(L, x, y, r, f):
    L.parte([(x, y, r)], GOMA, linea=LIN); L.parte([(x, y, r - 1.7)], MADERA, linea=None)
    for k in range(4):
        a = k * math.pi / 2 + f * math.pi / 8
        for d in np.arange(0, r - 1, .8): L.px(x - .5 + math.cos(a) * d, y - .5 + math.sin(a) * d, MADERA2[0])
    L.sello(x - 1, y - 1, ['mm', 'mm'], dict(m=METAL[3]))
def carreton(vista, f):
    """Carretón de feria cargado hasta arriba. lado (mira a la derecha), frente (baja) y espalda (sube)"""
    L = nuevo(64); b = [0, -.8, 0, -.4][f]
    if vista == 'lado':
        s = 58.4; y = s - 9 + b
        L.parte([(50, y - 2, 1.1), (60, y + 3.6, 1.1)], MADERA, linea=LIN)                       # vara suelta
        rueda(L, 38, s - 6.8, 6.2, f + 1)
        cajon(L, 5, y - 27, 14, 8, P['tomate']); cajon(L, 21, y - 27, 14, 8, [P['limon'], P['verde']])
        cajon(L, 3, y - 15, 15, 9, P['naranja']); cajon(L, 19, y - 15, 15, 9, P['tomate'])
        L.parte([(41, y - 9, 4.6), (41.6, y - 17, 3.8), (41, y - 21.6, 1.8)], rampa('#a5895a'), linea=LIN); L.parte([(38, y - 21, 1), (44, y - 21, 1)], rampa('#6d5a3c'), linea=None)     # saco de papas
        cajon(L, 2, y - 3, 15, 9, [P['verde'], '#7fae55']); cajon(L, 18, y - 3, 16, 9, P['morado'])
        L.parte([(49, y - 6, 3), (49.4, y - 11, 2.4)], rampa('#8b6f94'), linea=LIN)
        L.forma([(1, y - 3), (54, y - 3), (54, y + 1.2), (1, y + 1.2)], MADERA, linea=LIN)
        for i in range(2, 54, 7): L.px(i, y - 1, MADERA2[0]); L.px(i, y, MADERA2[0])
        L.sello(20, y - 2, ['r' * 14], dict(r='#8a3630')); rueda(L, 18, s - 7, 7, f)
        for i in range(0, 12): L.px(4 + i * 4, y - 30 + abs(6 - i) * .5, '#c8b98f') if i < 9 else None   # cuerda
        return sombra(L.listo(), 28, 27, s, 2.4)
    s = 59.4; x = 32; y = s - 10 + b; fr = vista == 'frente'
    for d in (-1, 1): L.parte([(x + d * 14.6, s - 7, 2.2), (x + d * 14.6, s - 7 + 4.6 * (1 if True else 0), 2.2), (x + d * 14.6, s - 12, 2.2)], GOMA, linea=LIN); [L.px(x + d * 14.6 - .5, s - 13 + ((k * 3 + f) % 11), '#55565f') for k in range(4)]
    cajon(L, x - 11, y - 28, 11, 8, P['limon'], 4); cajon(L, x + 1, y - 27, 11, 8, P['tomate'], 4)
    cajon(L, x - 13, y - 16, 13, 9, P['naranja'], 4); cajon(L, x + 1, y - 16, 12, 9, [P['verde'], '#7fae55'], 4)
    cajon(L, x - 12, y - 3, 12, 10, P['tomate'], 4); L.parte([(x + 7, y - 7, 4.4), (x + 7, y - 13, 3.4)], rampa('#a5895a'), linea=LIN)
    L.forma([(x - 14, y - 3.4), (x + 14, y - 3.4), (x + 14, y + 2.4), (x - 14, y + 2.4)], MADERA, linea=LIN); L.sello(x - 9, y - 2, ['r' * 18], dict(r='#8a3630'))
    if fr:
        for d in (-1, 1): L.parte([(x + d * 8, y + 2, 1.1), (x + d * 6, s - 1, 1.1)], MADERA, linea=LIN)
        L.parte([(x - 6, s - 1, 1), (x + 6, s - 1, 1)], MADERA, linea=LIN)
    return sombra(L.listo(), x, 17, s, 2.4)
def torre(f):
    """Torre de cajones mal apilada: se vuelca si la empujas"""
    L = nuevo(40); s = 37.4
    cajon(L, 11, s, 18, 8, P['tomate'], 5); cajon(L, 12.6, s - 9.6, 17, 8, P['naranja'], 5); cajon(L, 10.4, s - 19.2, 17, 8, [P['limon'], P['verde']], 5)
    return sombra(L.listo(), 20, 11.4, s, 1.8)
def rotos(f):
    L = nuevo(40); s = 34
    L.forma([(6, s - 8), (20, s - 12), (22, s - 5), (8, s - 1)], MADERA, linea=LIN); L.forma([(22, s - 7), (34, s - 9), (35, s - 2), (23, s)], MADERA, linea=LIN)
    for a, b, c, d in ((8, s - 5, 21, s - 9), (9, s - 3, 21, s - 7), (23, s - 5, 34, s - 7), (23, s - 2.4, 34, s - 4.4)): 
        for t in np.linspace(0, 1, 26): L.px(a + (c - a) * t, b + (d - b) * t, MADERA2[1])
    L.parte([(3, s - 1, .9), (12, s + 2, .9)], MADERA, linea=LIN); L.parte([(27, s - 14, .9), (33, s - 10, .9)], MADERA, linea=LIN)
    for x, y, c in ((12, s - 9.6, 'tomate'), (17, s - 12, 'naranja'), (28, s - 9.6, 'tomate'), (20, s - 2, 'limon'), (15, s + 1, 'naranja')): bola(L, x, y, 2, P[c])
    return sombra(L.listo(), 20, 16, s, 2.6)
def fruta(k):
    L = nuevo(10); bola(L, 5, 5.2, 3.2, P[k]); L.px(4, 2, '#4d7a35'); return L.listo()
def comida(k):
    L = nuevo(20)
    if k == 'sopaipilla': L.parte([(10, 10.6, 7)], rampa('#c88a3c'), linea=LIN, aplana=.5); [L.px(a, b, '#8f5a24') for a, b in ((7, 9), (12, 8), (10, 13), (14, 12), (6, 12))]; L.parte([(9, 9.4, 2.6), (11.6, 11, 2)], rampa('#b8382c'), linea=None); [L.px(a, b, '#6aa048') for a, b in ((8, 9), (11, 11), (10, 8))]
    if k == 'empanada': L.forma([(2, 12), (4, 7), (10, 4), (16, 7), (18, 12), (14, 15), (6, 15)], rampa('#d3a055'), linea=LIN); [L.px(3 + i * 2, 13 + (1 if 1 < i < 6 else 0), '#8f5f2a') for i in range(8)]; L.sello(8, 8, ['.dd.', 'd..d'], dict(d='#a8743a'))
    if k == 'pescado': cosa(L, 'pescado', 11, 10.6); L.parte([(6, 12.4, 1.6), (12, 9, 2.8), (16, 6.6, 1.2)], rampa('#8fa2bc'), linea=LIN); L.px(14, 7, '#1a1420'); L.forma([(6, 12), (1.6, 10), (3, 16.6)], rampa('#7486a0'), linea=LIN)
    if k == 'longaniza': L.parte([(4, 13, 2.4), (9, 14, 2.6), (14, 11.6, 2.6), (16, 7, 2.3)], rampa('#a8452f'), linea=LIN); L.sello(8, 13, ['w.w.w'], dict(w='#d98a68'))
    if k == 'queso': L.forma([(2, 11), (16, 5), (18, 11), (18, 15), (2, 15)], rampa('#dcb858'), linea=LIN); [L.px(a, b, '#a27c34') for a, b in ((7, 13), (8, 13), (13, 12), (14, 12), (11, 9))]
    return L.listo()
def ampolleta(f):
    L = nuevo(10); L.parte([(5, 2, 1)], GOMA, linea=None); L.parte([(5, 5.4, 2.2)], ['#e09a3c', '#f2b95a', '#ffd98a', '#fff0c0', '#fffbe8'] if f == 0 else rampa('#6b6155'), linea=None); return L.listo()
def hoja(f):
    L = nuevo(8); c = rampa(['#6f9a45', '#5c8a48', '#8aa050', '#6f9a45'][f]); w = [3, 2, .9, 2][f]; L.forma([(4 - w, 4.4), (4, 1.6), (4 + w, 3.6), (4, 6.4)], c, linea=None); L.px(4, 4, '#c3d98a'); return L.listo()
def vapor(f):
    """Volutas que se abren y se van deshaciendo en pedazos (sin trama: la trama se veía como una mancha gris)"""
    rig.lienzo(16); im = np.zeros((16, 16, 4), np.uint8); X, Y = rig.xx, rig.yy
    B = [[(8, 10, 2.6), (6.5, 7.5, 1.8)], [(7, 10.5, 2.6), (10, 8.5, 2.8), (7, 6, 2)], [(5, 10.5, 2.2), (10.5, 9.5, 2.6), (7.5, 5.5, 2.4), (12, 5, 1.2)], [(4, 9, 1.5), (11.5, 9, 1.7), (7, 4.5, 1.6), (13, 4, .9), (8, 12, .9)]][f]
    d = np.min([np.hypot(X - x, Y - y) - r for x, y, r in B], 0); luz = np.min([np.hypot(X - x + .8, Y - y + .9) - r * .55 for x, y, r in B], 0)
    im[d < 0] = (176, 186, 206, [105, 95, 80, 62][f]); im[(luz < 0) & (d < 0)] = (232, 236, 244, [170, 150, 120, 90][f]); return im
def mancha(v):
    """Fruta reventada en el suelo: varios charcos de jugo de distinto color, salpicados, con rodajas y cáscaras"""
    n = 72; L = nuevo(n); xx, yy = rig.xx, rig.yy; azar = np.random.default_rng(5 + v); im = np.zeros((n, n, 4), np.uint8); ru = rig.ruido(3 + v, 4)
    R = [('#a03c22', '#d65a34', '#ee8450'), ('#b5601c', '#e08a2c', '#f5b04a'), ('#8f8a2a', '#c2bd42', '#e6e06e')]    # tomate, naranja, limón
    C = [(1, 34, 37, 17, 9), (0, 21, 33, 11, 7), (0, 47, 43, 12, 6.5), (1, 50, 31, 10, 6), (2, 30, 46, 11, 5), (2, 38, 27, 9, 4.5), (0, 33, 38, 8, 4)]
    gotas = [(int(azar.integers(0, 3)), 36 + math.cos(a) * q, 36 + math.sin(a) * q * .68, r, r * .8) for a, q, r in zip(azar.uniform(0, 6.28, 22), azar.uniform(24, 34, 22), azar.uniform(.8, 2.6, 22))]
    for c, x, y, rx, ry in C + gotas:
        x = x if not v else 72 - x; d = np.hypot((xx - x) / rx, (yy - y) / ry) + ru * (.16 if rx > 4 else 0); o, m, l = R[c]
        im[d < 1] = (*hx(m), 190); im[(d < 1) & (np.hypot((xx - x) / rx, (yy - y - 1) / ry) + ru * .16 > .93) & (yy > y)] = (*hx(o), 200)
        if rx > 4: im[np.hypot((xx - x + rx * .25) / rx, (yy - y + ry * .25) / ry) + ru * .3 < .45] = (*hx(l), 195)
    for x, y in azar.uniform(16, 56, (11, 2)):
        y = 36 + (y - 36) * .5; k = (np.abs(yy - y) < .6) & (np.abs(xx - x) < azar.uniform(1, 2.4)) & (im[..., 3] > 0); im[k] = (255, 244, 214, 235)
    for k, (x, y) in enumerate(((22, 34), (47, 41), (38, 27), (30, 44), (54, 33))):
        x += azar.uniform(-2, 2)
        if k in (0, 1): L.parte([(x, y, 3.8)], rampa('#e08a2c'), linea=LIN, aplana=.3); L.parte([(x, y, 2.4)], rampa('#f0b455'), linea=None, aplana=.2); [L.px(x + math.cos(g) * s, y + math.sin(g) * s, '#fbe3a8') for g in (0, 1.05, 2.1, 3.14, 4.2, 5.25) for s in (1, 2)]
        elif k == 2: L.parte([(x, y, 3.2)], rampa('#c43a30'), linea=LIN, aplana=.4); L.px(x - 1, y, '#f3cf8a'); L.px(x + 1, y + 1, '#f3cf8a'); L.px(x, y - 1, '#f3cf8a')
        else:
            for g in (2.6, .4, 1.5): L.parte([(x, y, 1.3), (x + math.cos(g) * 4.6, y + math.sin(g) * 2.8, 1)], rampa('#e3c23e'), linea=LIN)
            L.px(x, y - 1, '#5a4320')
    for x, y in ((28, 26), (45, 47), (17, 41)): L.sello(x, y, ['gG', 'Gg'], dict(g='#4f7a36', G='#86b04c'))
    o = L.listo(); q = o[..., 3] > 0; im[q] = o[q]; return im

# ---------------- Quiénes son ----------------
GRIS = rampa('#8d8a90'); NEGRO = rampa('#2b262d'); CAFE = rampa('#4a3328'); JEAN = rampa('#3c4a66'); GRISP = rampa('#4a4954'); BOTA = rampa('#33313b'); CUERO = rampa('#4a3529')
blanco = rampa('#b9bcc4')
xy = lambda f: (f(), )
def rayas(c, n=2):
    rig.lienzo(36); return [((rig.yy // n) % 2 == 0, rampa(c))]
FERIANTES = {
    'verdulera': dict(piel=PIEL2, pelo=GRIS, melena=1, gorro='chupalla', ropa=rampa('#7a3a4c'), delantal=rampa('#5d8a4c'), cuadros=1, pantalon=GRISP, zapato=BOTA, ancho=1.14, trae='lechuga'),
    'frutero': dict(piel=PIEL, pelo=NEGRO, gorro='jockey', gc=rampa('#355a86'), ropa=rampa('#a58a58'), marcas=rayas('#6d5a48'), delantal=rampa('#8c4a2e'), pantalon=JEAN, zapato=BOTA, trae='naranja', bigote=1),
    'pescadero': dict(piel=PIEL2, pelo=NEGRO, gorro='pescador', gc=rampa('#c0a03c'), ropa=rampa('#3f5c70'), delantal=rampa('#c0a03c'), pantalon=rampa('#5c5f4a'), zapato=rampa('#8c7a34'), barba=1, ancho=1.08, trae='pescado'),
    'cocinera': dict(piel=PIEL3, pelo=CAFE, melena=1, gorro='cofia', ropa=rampa('#9a4038'), delantal=blanco, pantalon=GRISP, zapato=BOTA, ancho=1.1, trae='cuchara'),
    'cachurero': dict(piel=PIEL, pelo=CAFE, gorro='lana', gc=rampa('#6a4a86'), ropa=rampa('#4c5a4a'), delantal=rampa('#5a5562'), pantalon=JEAN, zapato=BOTA, barba=1, lentes=1, trae='cable'),
    'quesero': dict(piel=PIEL3, pelo=GRIS, bigote=1, gorro='jockey', gc=rampa('#7a6a58'), ropa=rampa('#a2a6b0'), delantal=rampa('#6a7f94'), pantalon=GRISP, zapato=CUERO, trae='queso'),
    'florista': dict(piel=PIEL, pelo=NEGRO, melena=1, mono=1, ropa=rampa('#a8607a'), delantal=rampa('#4c6a7a'), cuadros=1, pantalon=GRISP, zapato=BOTA, trae='flores')
}
CASERAS = {
    'casera1': dict(piel=PIEL3, pelo=GRIS, mono=1, ropa=rampa('#6a5a8a'), falda=rampa('#4a4458'), pantalon=PIEL3, zapato=CUERO, chal=rampa('#a08a94'), ancho=1.1, carro=('#8a3a40', '#b9b4ac')),
    'casera2': dict(piel=PIEL2, pelo=CAFE, melena=1, gorro='panuelo', gc=rampa('#8a6a34'), ropa=rampa('#4a7470'), pantalon=rampa('#554a44'), zapato=BOTA, carro=('#36598a', '#b9b4ac')),
    'casera3': dict(piel=PIEL, pelo=NEGRO, gorro='jockey', gc=rampa('#5c5a60'), bigote=1, ropa=rampa('#7c6a4a'), pantalon=GRISP, zapato=CUERO, ancho=1.06, carro=('#3d6b48', '#b7a35a'))
}
CARGADORES = {
    'cargador1': dict(piel=PIEL2, pelo=NEGRO, gorro='jockey', gc=rampa('#8a3a34'), ropa=rampa('#a3a7ad'), pantalon=JEAN, zapato=BOTA, fruta=P['tomate']),
    'cargador2': dict(piel=PIEL, pelo=NEGRO, gorro='lana', gc=rampa('#3d5a50'), ropa=rampa('#56677c'), pantalon=GRISP, zapato=BOTA, fruta=[P['verde'], P['limon']])
}
CORREDOR = dict(piel=PIEL, pelo=NEGRO, gorro='jockey', gc=rampa('#8a3a34'), ropa=rampa('#b08c3c'), pantalon=JEAN, zapato=BOTA)
def atigrado(): rig.lienzo(28); return [((rig.xx // 1.6) % 3 == 0, rampa('#4c4850'))]
def frac(): rig.lienzo(28); return []
GATOS = {'gatoFrac': dict(pelo=rampa('#35313b'), bigotes=1), 'gatoGris': dict(pelo=rampa('#77727a'), marcas=atigrado())}

def todo():
    o = {}
    for k, b in FERIANTES.items():
        o['fer_' + k] = {v + '_' + p: [feriante(b, v, p, f) for f in range(n)] for v in ('frente', 'espalda') for p, n in (('idle', 2), ('pregonar', 4))}
    for k, b in CASERAS.items(): o['fer_' + k] = {'idle': [casera(b, 'idle', f) for f in (0, 1)], 'caminar': [casera(b, 'caminar', f) for f in range(4)]}
    for k, b in CARGADORES.items(): o['fer_' + k] = {'idle': [cargador(b, 'idle', f) for f in (0, 1)], 'caminar': [cargador(b, 'caminar', f) for f in range(4)]}
    o['fer_corredor'] = {v: [corredor(CORREDOR, v, f) for f in range(4)] for v in ('perfil', 'frente', 'espalda')}
    for k, b in GATOS.items(): o['fer_' + k] = {'dormir': [gato(b, 'dormir', f) for f in (0, 1)], 'sentado': [gato(b, 'sentado', f) for f in range(4)], 'correr': [gato(b, 'correr', f) for f in range(4)]}
    o['fer_paloma'] = {'picar': [paloma('picar', f, '#7f8798') for f in range(4)], 'volar': [paloma('volar', f, '#7f8798') for f in range(3)]}
    o['fer_carreton'] = {v: [carreton(v, f) for f in range(4)] for v in ('lado', 'frente', 'espalda')}
    o['fer_torre'] = {'todo': [torre(0), rotos(0)]}
    o['fer_fruta'] = {'todo': [fruta(k) for k in ('tomate', 'naranja', 'limon', 'verde')]}
    o['fer_yapa'] = {'todo': [comida(k) for k in ('sopaipilla', 'empanada', 'pescado', 'longaniza', 'queso')]}
    o['fer_mancha'] = {'todo': [mancha(v) for v in range(2)]}
    o['fer_ampolleta'] = {'todo': [ampolleta(0), ampolleta(1)]}
    o['fer_hoja'] = {'todo': [hoja(f) for f in range(4)]}
    o['fer_vapor'] = {'todo': [vapor(f) for f in range(4)]}
    return o

# ---------------- Exportar ----------------
LETRAS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-/:;<=>?@[]^_{|}~'
def compactar(im, maximo):
    """Junta colores muy parecidos para que la paleta quepa en LETRAS"""
    from collections import Counter
    c = Counter(tuple(int(v) for v in p) for i in im for p in i.reshape(-1, 4) if p[3]); usados = []; mapa = {}; tol = 5
    while True:
        usados = []; mapa = {}
        for k, _ in c.most_common():
            u = next((u for u in usados if u[3] == k[3] and max(abs(u[j] - k[j]) for j in range(3)) <= tol), None)
            if u is None: usados.append(k); u = k
            mapa[k] = u
        if len(usados) <= maximo: return usados, mapa
        tol += 1
def exportar():
    lineas = []; total = 0
    for clave, anims in todo().items():
        im = [i for v in anims.values() for i in v]; m = np.any([i[..., 3] > 0 for i in im], 0); ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        if clave not in ('fer_ampolleta', 'fer_hoja', 'fer_fruta', 'fer_yapa', 'fer_vapor', 'fer_mancha'):   # centrados en su eje para poder voltearlos
            n = im[0].shape[0]; r = max(n / 2 - x0, x1 - n / 2); x0, x1 = int(n / 2 - r), int(n / 2 + r)
        col, mapa = compactar(im, len(LETRAS)); pos = {c: LETRAS[k] for k, c in enumerate(col)}; cuadros = []; A = {}
        for nombre, v in anims.items():
            A[nombre] = [len(cuadros), len(v)]
            for i in v:
                s = ''.join('.' if not p[3] else pos[mapa[tuple(int(q) for q in p)]] for f in i[y0:y1, x0:x1] for p in f)
                out = ''; k = 0                                             # color + ' ' + una letra que dice cuántas veces se repite
                while k < len(s):
                    j = k
                    while j < len(s) and s[j] == s[k] and j - k < 94: j += 1
                    out += (s[k] + ' ' + chr(33 + j - k - 1)) if j - k > 3 else s[k] * (j - k); k = j
                cuadros.append(out.replace('\\', '\\\\').replace("'", "\\'"))
        pal = ''.join('%02x%02x%02x' % c[:3] + ('' if c[3] == 255 else '') for c in col); alfa = {pos[c]: c[3] for c in col if c[3] != 255}
        lineas.append("  %s: { w: %d, h: %d, anims: %s, paleta: '%s', alfa: %s, cuadros: [\n    '%s'\n  ] }" % (clave, x1 - x0, y1 - y0, str(A).replace("'", ''), pal, str(alfa).replace("'", '"'), "',\n    '".join(cuadros)))
        total += len(cuadros)
    return lineas, total
if __name__ == '__main__':
    lineas, total = exportar(); destino = os.path.join(AQUI, '..', '..', 'src', 'sprites_feria_gente.js'); base = open(os.path.join(AQUI, 'cargador.js'), encoding='utf8').read()
    open(destino, 'w', encoding='utf8').write(base.replace('/*DATOS*/', ',\n'.join(lineas)).replace('/*LETRAS*/', LETRAS)); print(total, 'cuadros ->', os.path.getsize(destino) // 1024, 'KB')
