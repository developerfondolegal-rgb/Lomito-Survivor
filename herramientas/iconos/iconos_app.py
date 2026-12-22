# Crea los íconos de la app (icons/) y los dibujos de "Gira el celular" (assets/img/gira_celular.png y gira_barrio.png).
# Uso: python3 herramientas/iconos/iconos_app.py   (necesita Python con pillow)
# El perro sale del mismo dibujo del juego (raza_quiltro en src/personajes_hd.js): si cambia, basta volver a correrlo.
import base64, json, math, os, random, re
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
TINTA = (11, 13, 32)
AMBAR = (255, 179, 86)
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def cuadro_perro(clave, n):
    texto = open(os.path.join(RAIZ, 'src', 'personajes_hd.js'), encoding='utf-8').read()
    d = json.loads(re.search(clave + r': (\{.*?\})(,\n|\n)', texto).group(1))
    pal = [tuple(bytes.fromhex(d['paleta'][i:i + 8])) for i in range(0, len(d['paleta']), 8)]
    b = base64.b64decode(d['datos'])
    px = []
    for i in range(0, len(b), 2):
        px += [pal[b[i + 1]]] * b[i]
    L = d['lado']
    im = Image.new('RGBA', (L, L))
    im.putdata([p if p[3] > 200 else (0, 0, 0, 0) for p in px[n * L * L:(n + 1) * L * L]])
    return im


# Duplica el dibujo redondeando las esquinas (regla Scale2x): más detalle sin perder el pixel art
def doble(im):
    w, h = im.size
    p = im.load()
    g = lambda x, y: p[min(w - 1, max(0, x)), min(h - 1, max(0, y))]
    o = Image.new('RGBA', (w * 2, h * 2))
    q = o.load()
    for y in range(h):
        for x in range(w):
            e, b, d, f, k = g(x, y), g(x, y - 1), g(x - 1, y), g(x + 1, y), g(x, y + 1)
            c = [e, e, e, e]
            if b != k and d != f:
                c = [d if d == b else e, f if b == f else e, d if d == k else e, f if k == f else e]
            for i in range(4):
                q[x * 2 + i % 2, y * 2 + i // 2] = c[i]
    return o


def mezcla(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


# Color por escalones con tramado (sin degradado liso)
def escalon(colores, t, x, y):
    t = max(0, min(0.9999, t)) * (len(colores) - 1)
    i = int(t)
    return colores[min(len(colores) - 1, i + (1 if t - i > (BAYER[y % 4][x % 4] + 0.5) / 16 else 0))]


# Noche con luna llena y edificios. (cx, cy, r): la luna
def fondo(lado, cx, cy, r, horizonte):
    im = Image.new('RGB', (lado, lado))
    p = im.load()
    cielo = [(17, 18, 48), (27, 27, 72), (45, 37, 98), (74, 48, 116), (112, 62, 118)]
    luna = [(255, 246, 214), (255, 230, 170), (255, 206, 120), (246, 170, 84)]
    for y in range(lado):
        for x in range(lado):
            c = escalon(cielo, y / lado, x, y)
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d <= r:
                # luz desde arriba a la izquierda
                s = (math.hypot(x - cx + r * 0.35, y - cy + r * 0.4)) / (r * 1.45)
                c = escalon(luna, s, x, y)
                for mx, my, mr in ((-0.55, -0.35, 0.17), (-0.2, -0.72, 0.1), (-0.72, 0.12, 0.1), (0.45, -0.62, 0.13), (0.72, -0.15, 0.09)):
                    if math.hypot(x + 0.5 - cx - mx * r, y + 0.5 - cy - my * r) < mr * r:
                        c = mezcla(c, (232, 146, 78), 0.55)
            elif d < r + 9:
                t = 1 - (d - r) / 9
                if t * 0.8 > (BAYER[y % 4][x % 4] + 0.5) / 16:
                    c = mezcla(c, AMBAR, 0.34)
            p[x, y] = c
    az = random.Random(7)
    for _ in range(int(lado * lado / 170)):
        x, y = az.randrange(lado), az.randrange(int(lado * 0.6))
        if math.hypot(x - cx, y - cy) > r + 8:
            p[x, y] = az.choice([(255, 246, 214), (169, 178, 220), (120, 128, 190)])
    # edificios: una fila lejana y una cercana, con ventanas prendidas
    for fila, (col, alto, sep) in enumerate((((38, 32, 82), 0.17, 9), ((20, 20, 52), 0.08, 11))):
        x = -az.randrange(4)
        while x < lado:
            w = az.randrange(sep - 3, sep + 4)
            top = int(horizonte - lado * alto * az.uniform(0.35, 1.3))
            for xx in range(max(0, x), min(lado, x + w)):
                for y in range(max(0, top), lado):
                    p[xx, y] = mezcla(col, (90, 70, 140), 0.35) if y == top else col
                    if xx - x in (2, 3, 5, 6) and (y - top) % 4 in (2, 3) and y > top + 1:
                        s = random.Random(x * 977 + (xx - x) // 3 * 131 + (y - top) // 4 * 17 + fila).random()
                        if s < 0.3:
                            p[xx, y] = AMBAR if s < 0.2 else (255, 226, 150)
            x += w + 1
    return im


def poner_perro(im, perro, x0, y0):
    p = im.load()
    q = perro.load()
    w, h = perro.size
    lado = im.size[0]
    lleno = lambda x, y: 0 <= x < w and 0 <= y < h and q[x, y][3] > 0
    # contorno oscuro extra: separa al perro de la luna en tamaños chicos
    for y in range(-2, h + 2):
        for x in range(-2, w + 2):
            X, Y = x + x0, y + y0
            if lleno(x, y) or not (0 <= X < lado and 0 <= Y < lado):
                continue
            if any(lleno(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1))):
                p[X, Y] = TINTA
    for y in range(h):
        for x in range(w):
            X, Y = x + x0, y + y0
            if not lleno(x, y) or not (0 <= X < lado and 0 <= Y < lado):
                continue
            c = q[x, y][:3]
            claro = sum(c) > 170
            # borde iluminado por la luna (arriba a la izquierda) y sombra fría abajo
            if claro and (not lleno(x - 3, y - 2) or not lleno(x - 1, y - 3)):
                c = mezcla(c, (255, 236, 170), 0.5)
            elif y > h * 0.55 and claro:
                c = mezcla(c, (38, 30, 86), min(0.5, (y / h - 0.55) * 1.7))
            p[X, Y] = c


def icono(lado):
    c = lado / 2
    im = fondo(lado, c - 1, c - 3, 23.5, c + 24)
    perro = cuadro_perro('raza_quiltro', 0)
    perro.paste((0, 0, 0, 0), (0, 0, 13, 22))  # sin la punta de la cola: en el ícono recortable se asomaba sola
    perro = doble(perro.crop((0, 5, 48, 48)))
    # el lomo se sale por la izquierda y las patas por abajo: manda la cara, con el pañuelo
    poner_perro(im, perro, int(c) - 65, int(c) - 27)
    return im


def guardar(im, k, nombre):
    im = im.resize((im.size[0] * k, im.size[1] * k), Image.NEAREST)
    ruta = os.path.join(RAIZ, nombre)
    im.save(ruta, optimize=True)
    print(nombre, im.size, os.path.getsize(ruta), 'bytes')


# El celular acostado con el juego adentro. index.html lo muestra parado y lo va girando
def celular():
    W, H = 92, 50
    im = Image.new('RGBA', (W, H))
    p = im.load()
    def caja(x0, y0, x1, y1, col, corte):
        for y in range(y0, y1):
            for x in range(x0, x1):
                dx = min(x - x0, x1 - 1 - x)
                dy = min(y - y0, y1 - 1 - y)
                if dx + dy >= corte:
                    p[x, y] = col + (255,)
    caja(0, 0, W, H, TINTA, 5)
    caja(1, 1, W - 1, H - 1, (92, 104, 168), 5)
    caja(2, 2, W - 1, H - 1, (48, 56, 110), 5)
    caja(3, 3, W - 3, H - 3, (27, 33, 72), 4)
    esc = fondo(74, 57, 18, 11, 37).crop((0, 0, 74, 40))
    e = esc.load()
    for y in range(33, 40):  # calle mojada con el reflejo de la luna
        for x in range(74):
            e[x, y] = mezcla((24, 24, 58), (255, 206, 120), 0.4 if abs(x - 57) < 11 - (y - 33) and y % 2 and (x // 3 + y) % 3 else 0)
    perro = cuadro_perro('raza_quiltro', 0).crop((0, 6, 48, 47))
    poner_perro(esc, perro, -4, -2)
    # marcador en miniatura
    for x0, y0, x1, y1, col in ((1, 1, 19, 7, TINTA), (2, 2, 15, 4, (61, 220, 132)), (2, 5, 10, 6, AMBAR), (61, 1, 73, 6, TINTA), (63, 2, 71, 5, AMBAR)):
        for y in range(y0, y1):
            for x in range(x0, x1):
                e[x, y] = col
    im.paste(esc, (9, 5))
    for y in range(20, 30):  # botón del costado
        p[W - 6, y] = (92, 104, 168, 255)
        p[W - 5, y] = (120, 132, 200, 255)
    p[5, 24] = p[5, 25] = (120, 132, 200, 255)
    return im


# Barrio de noche para el pie de la pantalla (se repite hacia los lados)
def barrio():
    im = fondo(128, 200, -80, 1, 128 * 0.5).crop((0, 34, 128, 128)).convert('RGBA')
    p = im.load()
    base = [(38, 32, 82), (20, 20, 52), (90, 70, 140)]
    for x in range(128):  # el cielo queda transparente: lo pinta el CSS
        for y in range(94):
            c = p[x, y][:3]
            if c in ((38, 32, 82), (20, 20, 52)) or c == mezcla((38, 32, 82), (90, 70, 140), 0.35) or c == mezcla((20, 20, 52), (90, 70, 140), 0.35):
                break
            p[x, y] = (0, 0, 0, 0)
    return im


base = icono(64)
guardar(base, 8, 'icons/icono-512.png')
guardar(base, 3, 'icons/icono-192.png')
guardar(base.crop((2, 2, 62, 62)), 3, 'icons/icono-180.png')
# Android recorta el ícono en círculo u otras formas: este trae más fondo alrededor (zona segura del 80 %)
guardar(icono(80), 7, 'icons/icono-recortable.png')
guardar(celular(), 3, 'assets/img/gira_celular.png')
guardar(barrio(), 2, 'assets/img/gira_barrio.png')
