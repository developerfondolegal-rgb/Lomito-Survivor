# Personajes nuevos (v0.70)

- `rig.py`: dibuja los perros en pixel art desde un esqueleto (volumen, luz en 5 tonos, contorno y sombra).
- `razas.py`: los datos de cada perro (proporciones, colores, orejas, collar).
- `exportar.py`: crea `src/personajes_hd.js` (partida y miniaturas) y `src/personajes_grandes.js` (menús). Después de cambiar algo: `python3 exportar.py`.

Necesita Python con numpy, scipy y pillow. El juego no necesita Python.

Cuerpo de los perros: lomo, cuello, cola y patas de este lado comparten un solo relieve (`perro()` en `rig.py`), para que la luz siga sin corte de una parte a otra. La línea interior sale solo en el ijar y la axila. Datos opcionales de cada raza: `angulo` (cuánto doblan las patas, 1 = normal), `union` (qué tan arriba sube esa línea) y `colan` (a qué distancia de la grupa cambia el color de la cola).

Versión grande (96x96): `cuadros_grandes()` dibuja el reposo de la misma raza al doble de detalle, y `exportar.py` lo hace solo para toda clave `raza_*`. Las medidas de `razas.py` siempre van en unidades de 48, no en píxeles: los dibujos a mano de una raza (`extra`, `pliegues`) escriben en `L.c[y,x]` como siempre y salen al doble sin cambiar nada. En los datos, usar `rig.xx` y `rig.yy`, no `xx` y `yy` sueltos.

`contraluz` (opcional): color del filo de luz que separa una pata de lo que tiene detrás. Es para razas muy oscuras, como el chow chow.
