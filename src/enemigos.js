// ===============================================================
//  NOMBRES DE LOS ENEMIGOS
//  Los números de cada enemigo están en src/config.js (sección ENEMIGOS).
//
//  Para agregar un enemigo nuevo:
//   1. Copia un bloque de aquí y cambia "id" por un nombre nuevo
//      sin espacios ni tildes (por ejemplo: 'gato').
//   2. En src/config.js, dentro de ENEMIGOS, copia el bloque de otro
//      enemigo con ese mismo id y cambia sus números.
//   3. (Opcional) En src/sprites.js agrega su dibujo con ese mismo id.
//      Si no tiene dibujo, se ve como un perro rival de su COLOR.
//   4. En COMPORTAMIENTO puedes reutilizar uno de los existentes:
//      'perseguir', 'zigzag' o 'embestida'.
//  El orden de esta lista es el orden en que salen en el Game Over.
// ===============================================================
const ENEMIGOS = [
  { id: 'rival',      nombre: 'Perro rival', descripcion: 'Perro rojizo. Te persigue.' },
  { id: 'manada',     nombre: 'Manada',      descripcion: 'Perritos rojizos chicos. Llegan en grupo, rápidos y débiles.' },
  { id: 'borracho',   nombre: 'Borracho',    descripcion: 'Persona con botella. Lento, zigzaguea, aguanta mucho y pega fuerte.' },
  { id: 'drogadicto', nombre: 'Drogadicto',  descripcion: 'Persona encorvada verde pálido. Se detiene, avisa con una línea y embiste.' },
  // Propios de cada mapa (v0.19; en qué mapa salen: MAPAS en src/config.js)
  { id: 'paloma',     nombre: 'Palomas',     descripcion: 'Bandada de palomas de la plaza. Revolotean en zigzag y picotean.' },
  { id: 'auxiliar',   nombre: 'Cuidador de autos', descripcion: 'Chaleco reflectante y jockey. Grita "¡viene, viene!" y embiste lejos y fuerte.' },
  { id: 'bravo',      nombre: 'Quiltro bravo', descripcion: 'Perro café oscuro con collar de púas. Más grande, rápido y fuerte que el rival.' },
  // Con dibujo nuevo (v0.29)
  { id: 'monaEnemiga', nombre: 'Perrita del moño', descripcion: 'Perrita chica y rápida. Se frena, abre la boca y se lanza un tramo corto.' },
  // v0.30
  { id: 'limpiavidrios', nombre: 'Limpiavidrios', descripcion: 'Con balde y escobilla. De lejos tira agua jabonosa que te deja lento; de cerca, escobillazo.' },
  { id: 'perroJabon', nombre: 'Perro del limpiavidrios', descripcion: 'Perro crema que acompaña al limpiavidrios. Si el agua te moja, te embiste. Sin su dueño se enoja.' },
  // v0.31
  { id: 'malandra', nombre: 'El Malandra', descripcion: 'Peligroso. Se acerca, le brilla el filo y corta en arco. Aléjate o hazte a un lado.' },
  { id: 'perroMalandra', nombre: 'Perro del Malandra', descripcion: 'Perro agresivo del Malandra. Embiste cuando su dueño corta. Sin su dueño se enoja.' },
  // v0.32
  { id: 'personalPerrera', nombre: 'Personal de la Perrera', descripcion: 'Uniforme y red. Te atrapa con la red y llama a la manada con el silbato.' },
  // v0.33: mini jefe de la noche (evento, src/tripaseca.js)
  { id: 'tripaseca', nombre: 'El Tripa Seca', descripcion: 'Flaco y larguísimo. Te agarra con el brazo y te tira hacia él, o se estira y cruza de golpe.' },
  // v0.41
  { id: 'pitbullPandilla', nombre: 'Pitbull de pandilla', descripcion: 'Pitbulls con pañuelo rojo. Llegan de a 3 a 5 por el mismo lado y te rodean antes de morder.' },
  // v0.43
  { id: 'gatoCallejero', nombre: 'Gato callejero', descripcion: 'Gato naranjo con pañuelo. Rápido y frágil: araña de cerca y a veces se agacha y salta hacia ti.' },
  // v0.59: mini jefe de la Feria, evento en src/minijefes.js
  { id: 'careSapo', nombre: 'Care Sapo', descripcion: 'Mini jefe de la Feria. Bofetea, patea y pega con la porra; su silbato asusta a los perros (no pueden morder ni ladrar) y su eructo deja una nube verde.' },
  // v0.60: mini jefe de la Terminal, evento en src/minijefes.js
  { id: 'jefeBorracho', nombre: 'Jefe borracho', descripcion: 'Mini jefe de la Terminal. Botellazo de cerca, botellas de lejos y un eructo que deja una nube verde. Se enfurece a la mitad de su vida.' },
  // v0.61: mini jefe de las últimas horas (los 3 mapas), evento en src/minijefes.js
  { id: 'gatoCapo', nombre: 'Gato capo', descripcion: 'Mini jefe de las últimas horas. Zarpazo de cerca, llama a su pandilla de gatos y da un panzazo con onda de choque: sal del círculo rojo.' },
  // v0.57
  { id: 'senora', nombre: 'Señora', descripcion: 'Va con su perrito. Se acerca y te da un carterazo en arco: aléjate o hazte a un lado. Solo en la Plaza.' },
  { id: 'perroSenora', nombre: 'Perrito de la señora', descripcion: 'Perrito negro que acompaña a la señora. Te embiste cuando ella pega. Sin su dueña se enoja.' }
];
