# Personajes nuevos (v0.70)

- `rig.py`: dibuja los perros en pixel art desde un esqueleto (volumen, luz en 5 tonos, contorno y sombra).
- `razas.py`: los datos de cada perro (proporciones, colores, orejas, collar).
- `exportar.py`: crea `src/personajes_hd.js`, que es lo que usa el juego. Después de cambiar algo: `python3 exportar.py`.

Necesita Python con numpy, scipy y pillow. El juego no necesita Python.

Cuerpo de los perros: lomo, cuello, cola y patas de este lado comparten un solo relieve (`perro()` en `rig.py`), para que la luz siga sin corte de una parte a otra. La línea interior sale solo en el ijar y la axila. Datos opcionales de cada raza: `angulo` (cuánto doblan las patas, 1 = normal), `union` (qué tan arriba sube esa línea) y `colan` (a qué distancia de la grupa cambia el color de la cola).
