// borrador: cajas de color mientras se dibuja el arte
function feCrearImagenes(escena, mapa) {
  Object.keys(mapa.imagenes).forEach((k) => {
    if (escena.textures.exists(k)) return;
    const d = mapa.imagenes[k], t = escena.textures.createCanvas(k, d.w, d.h), c = t.getContext();
    if (d.tipo !== 'cable') { c.fillStyle = '#a8743a'; c.fillRect(0, 0, d.w, d.h); }
    if (d.alto) { t.add('alto', 0, 0, 0, d.w, d.alto); t.add('bajo', 0, 0, d.alto, d.w, d.h - d.alto); }
    t.refresh();
  });
}
