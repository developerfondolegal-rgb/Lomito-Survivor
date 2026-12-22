// ===============================================================
//  AJUSTES DEL JUEGO
//  Cambia estos números para hacer el juego más fácil o difícil.
//  Guarda el archivo y recarga el navegador (F5) para ver el cambio.
//  (ms = milisegundos; 1000 ms = 1 segundo)
//  Cuidado: no borres las comas ni los dos puntos.
// ===============================================================

// Versión del juego (se ve en pantalla y se guarda con cada partida del ranking)
const VERSION_JUEGO = '0.76';

// Teclas de prueba (T, Y, U, J, K, Z, X, C, V, E, B y H): solo funcionan
//  - con la sesión de Google de una cuenta de CUENTAS_DE_PRUEBA (revisarModoPrueba, src/online.js), o
//  - al abrir el juego en el propio computador con ?prueba=1 al final de la dirección.
const PRUEBA_LOCAL = /[?&]prueba=1(&|$)/.test(window.location.search) &&
  (window.location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname));
let MODO_PRUEBA = PRUEBA_LOCAL;
// Copias que Vercel publica de cada rama antes de la oficial (lomito-survivor-git-...): todos los lugares abiertos,
// para probarlos sin tener que ganarlos. Los que no se ganaron jugando cuentan como partida de prueba (sin ranking)
const VISTA_PREVIA = /^lomito-survivor-git-(?!main-)[a-z0-9-]+\.vercel\.app$/.test(window.location.hostname);
// Huella SHA-256 del correo, no el correo (este archivo es público). Para sacar la de otra cuenta:
// correo en minúsculas y, si es de Gmail, sin los puntos de antes de la @.
const CUENTAS_DE_PRUEBA = ['f07275d0aad7021ebfd4f1812e6dee06fd35bd698d3efe5671de82cf215a9645'];

const CONFIG = {
  // Tamaño del mapa que se está jugando (en píxeles).
  // NO lo cambies aquí: el juego lo pone solo al empezar la partida con el
  // ANCHO y ALTO del mapa elegido (sección MAPAS, justo aquí abajo).
  MAPA_ANCHO: 6000,
  MAPA_ALTO: 6000,

  // ---------------------------------------------------------------
  //  MAPAS: se elige uno antes de cada partida (después de la raza).
  //  Los nombres, colores, dibujos y la lista de ultra raros de cada
  //  mapa están en src/mapas.js. Aquí van los números.
  //  En todos los mapas: si no caben todas las cosas, se ponen las que quepan.
  // ---------------------------------------------------------------
  // ---------------------------------------------------------------
  //  DIFICULTAD (v0.19): un solo número para afinar todo el juego.
  //  Multiplica la vida, el daño y la cantidad de enemigos (también la
  //  del jefe), el daño de los eventos peligrosos (curao al volante y
  //  jauría) y qué tan seguido llegan, en TODOS los mapas.
  //  1 = normal · 1.2 = 20% más difícil · 0.8 = 20% más fácil
  //  La dificultad de cada mapa está en MAPAS (más abajo), en DIFICULTAD.
  // ---------------------------------------------------------------
  DIFICULTAD: {
    MULTIPLICADOR_GLOBAL: 1.0,
    // v0.21: daño de los enemigos comunes (perro rival, manada, borracho, los de cada mapa, sus
    // élites y los que llama el jefe). NO cuenta al jefe ni a los eventos (curao al volante y jauría).
    // 1.3 = pegan 30% más · 1 = como antes de v0.21
    DANIO_MOBS_COMUNES_MULT: 1.3,
    // v0.76: para quien recién empieza. Los golpes de los enemigos hacen DANO veces lo normal hasta HASTA_MS
    // y vuelven de a poco a lo normal en FIN_MS. En pruebas con un jugador automático novato (Plaza, Quiltro sin
    // mejoras), los que mueren antes del minuto bajan de 80 a 5 de cada 100. DANO: 1 = sin alivio
    COMIENZO: { MAPAS: ['plaza'], DANO: 0.75, HASTA_MS: 60000, FIN_MS: 90000 }
  },

  // ---------------------------------------------------------------
  //  HUESOS (v0.21 / v0.22): cuándo sueltan huesos (la experiencia de la
  //  partida) los enemigos al morir y cuánta experiencia dan.
  // ---------------------------------------------------------------
  HUESOS: {
    PROBABILIDAD_DROP: 1.0,     // probabilidad de que un enemigo común suelte sus huesos (1 = siempre, como antes de v0.21;
                                // en v0.21 era 0.35). Después se aplica la de la raza (HUESO_PROBABILIDAD) a cada hueso.
                                // Los jefes, los élites y los TIPOS_SIEMPRE sueltan siempre.
    TIPOS_SIEMPRE: ['personalPerrera', 'tripaseca', 'careSapo', 'jefeBorracho', 'gatoCapo'], // v0.33: + El Tripa Seca; v0.54: la perrera ahora es personalPerrera; v0.59: + Care Sapo; v0.60: + Jefe borracho; v0.61: + Gato capo // enemigos especiales que siempre sueltan sus huesos
    XP_MULT: 0.65               // v0.22: la experiencia de cada hueso se multiplica por esto (HUESO_XP × XP_MULT).
                                // 0.65 = cada hueso da 35% menos experiencia que en v0.20. 1 = como antes
  },

  // ---------------------------------------------------------------
  //  JUGADOR (v0.22): daño del perro
  // ---------------------------------------------------------------
  JUGADOR: {
    DANIO_BASE_MULT: 1.15       // todo el daño que hace el perro (mordida, ladrido, ataques, poderes, fusiones,
                                // árbol y compañeros) se multiplica por esto. 1.15 = 15% más. No cambia la vida.
                                // No cuenta el curao al volante (no es del perro)
  },

  // ---------------------------------------------------------------
  //  RECOMPENSAS (v0.21): nunca se ofrece algo que ya está al máximo.
  //  Si el objeto que caería (o el de un desafío) ya no sirve, o si al
  //  subir de nivel ya no queda ningún instinto por mejorar, se ganan
  //  huesitos de la partida en su lugar.
  // ---------------------------------------------------------------
  RECOMPENSAS: {
    HUESOS_SI_MAXEADO: 25       // huesitos que se ganan en vez de una recompensa ya al máximo
  },

  // ---------------------------------------------------------------
  //  COOP (v0.26): cooperativo local, dos perros en el mismo computador.
  //  J1: WASD (+ Espacio para el Sprint). J2: flechas (+ Enter para el Sprint),
  //  o un control (gamepad) si hay uno conectado.
  //  Se activa en el menú con la tecla TECLA_MENU, o con ?coop=1 en la dirección.
  //  En celular / tablet no se puede (salvo que haya un control conectado).
  //  El código está en src/coop.js.
  // ---------------------------------------------------------------
  COOP: {
    ACTIVO: false,              // true = el juego empieza en cooperativo (si el dispositivo lo permite)
    TECLA_MENU: '2',            // tecla del menú que activa / desactiva el cooperativo (v0.26.1: la raza se elige solo con clic)
    ZOOM_MIN: 0.7,              // lo más lejos que se aleja la cámara cuando los perros se separan (1 = sin zoom)
    ZOOM_SUAVIDAD: 0.06,        // qué tan rápido cambia el zoom (0.06 = suave; 1 = de golpe)
    CAMARA_SUAVIDAD: 0.1,       // qué tan rápido sigue la cámara al punto medio (igual que en 1 jugador)
    MARGEN_PANTALLA: 70,        // espacio que se deja entre cada perro y el borde de la pantalla (px)
    DISTANCIA_MAX: 600,         // correa invisible: los perros no se separan más que esto (px).
                                // Con ZOOM_MIN 0.7 se ven 771 px de alto: 600 + 2 × 70 de margen = 740, así
                                // los dos quedan siempre en pantalla aunque se separen hacia arriba y abajo
    SEPARACION_INICIO: 60,      // a qué distancia aparece J2 al lado de J1 al empezar
    ZONA_MUERTA_CONTROL: 0.25,  // el palito del control no mueve al perro si se inclina menos que esto
    COLOR_J1: 0xffe082,         // color del indicador "P1" (amarillo)
    COLOR_J2: 0x4fc3f7,         // color del indicador "P2" y de su barra de vida (celeste)

    // v0.27 (parte 2): cartas por turno, revivir y dificultad
    // Cartas: al subir de nivel elige un jugador y al siguiente nivel el otro (empieza J1).
    // La carta solo mejora al perro que la eligió. El nivel y la experiencia son de los dos.
    REVIVIR_RADIO: 60,          // qué tan cerca (px) tiene que estar el compañero para revivir al perro caído
    REVIVIR_SEGUNDOS: 3,        // cuántos segundos tiene que quedarse cerca para revivirlo
    REVIVIR_BAJA_MULT: 1,       // si el que revive se aleja, el progreso baja a esta rapidez (1 = igual de rápido que sube)
    REVIVIR_VIDA_PCT: 0.4,      // con qué parte de su vida máxima vuelve el perro (0.4 = 40%)
    REVIVIR_INVULN_S: 2,        // segundos sin recibir daño después de revivir
    // v0.32: la red del Personal de la Perrera (misma idea que revivir, más corto)
    LIBERAR_RED_RADIO: 60,      // qué tan cerca (px) tiene que estar el compañero para sacarle la red al atrapado
    LIBERAR_RED_SEGUNDOS: 1.2,  // cuántos segundos tiene que quedarse cerca (si los dos están atrapados, se sueltan solos)
    VIDA_ENEMIGOS_MULT: 1.5,    // con 2 jugadores, los enemigos (y el jefe) tienen esta vida multiplicada (1.5 = 50% más)
    SPAWN_MULT: 1.3             // con 2 jugadores aparecen esta cantidad de enemigos multiplicada (1.3 = 30% más seguido)
  },

  MAPA_SEMILLA: 'lomito',       // cambia este texto para que las cosas salgan en otros lugares (todos los mapas)
  MAPAS: {
    INICIAL: 'plaza',           // mapa marcado la primera vez que se abre la pantalla de mapas
    GUARDADO: 'lomitoSurvivor_mapa', // nombre del guardado en el navegador del último mapa elegido
    // Mapas desbloqueados y noches sobrevividas en cada mapa (v0.19). No lo cambies o se "pierde" el progreso
    GUARDADO_DESBLOQUEO: 'lomitoSurvivor_mapas',

    // En cada mapa (v0.19):
    //  DIFICULTAD: multiplicadores del mapa. VIDA, DANO y CANTIDAD de enemigos,
    //              y EVENTOS = qué tan seguido llegan el curao y la jauría (1.35 = 35% más).
    //              Se multiplican con DIFICULTAD.MULTIPLICADOR_GLOBAL (arriba).
    //  DESBLOQUEO: qué hay que hacer para poder elegirlo (sin DESBLOQUEO = siempre disponible).
    //              MAPA: en qué mapa hay que sobrevivir · NOCHES: cuántas noches

    // La plaza (el mapa de siempre, ahora el doble de ancho y de alto)
    plaza: {
      ANCHO: 6000,              // tamaño del mapa en píxeles (antes 3000 x 3000)
      ALTO: 6000,
      ARBOLES: 150,             // en los 4 prados
      BANCAS: 56,               // a la orilla de los caminos en cruz
      BASUREROS: 28,            // van al lado de las bancas (y sueltan comida)
      FAROLES: 70,              // 4 alrededor de la pileta y el resto en caminos y senderos
      FAROL_CADA: 350,          // distancia entre faroles a lo largo de los caminos
      AUTOS: 40,                // estacionados en la calle de los bordes
      SENDEROS_POR_PRADO: 2,    // senderos de tierra en cada uno de los 4 prados
      ULTRA_MULTIPLICADOR: 1,   // probabilidad de ultra raros en este mapa (1 = normal, 2 = el doble)
      DIFICULTAD: { VIDA: 1.0, DANO: 1.0, CANTIDAD: 1.0, EVENTOS: 1.0 } // el mapa base
    },

    // Terminal de buses (v0.62: plano nuevo de src/terminal_generar.js, TM_PLANO): arriba el patio de
    // buses (sala de basura, gas, descargas y garitas), al medio 16 andenes y abajo el hall
    terminal: {
      ANCHO: 5400,
      ALTO: 4200,
      VEREDA: 140,              // ANTIGUO: se borra en la limpieza final (solo lo usaba generarTerminal). Ancho de la vereda en los 4 bordes
      ANDENES: 6,               // ANTIGUO: se borra en la limpieza final. Cuántos andenes (filas largas de cemento)
      ANDEN_ALTO: 120,          // ANTIGUO: se borra en la limpieza final. Grosor de cada andén
      ANDEN_SEPARACION: 560,    // ANTIGUO: se borra en la limpieza final. Distancia entre un andén y el siguiente
      ANDEN_MARGEN: 480,        // ANTIGUO: se borra en la limpieza final. Espacio libre entre los extremos del andén y el borde
      BUSES: 30,                // ANTIGUO: se borra en la limpieza final. Buses estacionados (con la trompa hacia el andén)
      BUS_SEPARACION: 110,      // ANTIGUO: se borra en la limpieza final. Distancia entre un estacionamiento de bus y el siguiente
      BANCAS: 34,               // ANTIGUO: se borra en la limpieza final. Bancas sobre los andenes (ahora están en el plano)
      FAROLES: 48,              // ANTIGUO: se borra en la limpieza final. Faroles sobre los andenes
      FAROL_CADA: 380,          // ANTIGUO: se borra en la limpieza final. Distancia entre faroles en un andén
      // --- v0.62: Terminal renovada (FASE 1, plano y texturas) ---
      BUSES_ESTACIONADOS: 10,   // de los 16 andenes, cuántos tienen bus (antes BUSES 30 en 6 andenes cortos; ahora 1 bus por andén)
      BASUREROS: 18,            // al lado de las bancas del andén, las filas de asientos y los negocios (igual que antes, 18)
      BASURERO_PEGADO: 22,      // distancia del borde de su mueble al centro del basurero (CHOQUE_BASURERO 12 + 10: no deja rendija)
      BASURERO_HOLGURA: 70,     // espacio libre entre el basurero y cualquier otro sólido (así no cierra pasillos; 26 de margen x 2 + 18)
      BASURERO_LEJOS: 150,      // distancia mínima a otro basurero, a las entradas, puertas y al inicio (la plaza usa 130 para las bancas)
      BASURA_COMIDA_CADA_MS: 3000, // los contenedores de la sala de basura sueltan comida cada esto (la mitad de BASURERO_COMIDA_CADA_MS 6000)
      FLUORESCENTE_CADA: 360,   // distancia entre tubos fluorescentes (antes FAROL_CADA 380)
      LUZ_ANDEN_Y: 1700,        // fila de fluorescentes a lo largo del andén (el andén va de y 1560 a 1860)
      LUZ_HALL_Y: 1920,         // fila de fluorescentes sobre las filas de asientos, al entrar al hall (el hall parte en y 1860)
      FOCO_CADA: 600,           // distancia entre focos altos en el patio de buses
      FOCO_FILAS_Y: [300, 1000], // las 2 filas de focos del patio (arriba, por la sala de basura, y sobre el carril de salida)
      PANTALLA_CADA: 4,         // una pantalla de horarios cada 4 andenes (sobre los andenes 2, 6, 10 y 14)
      PANTALLA_Y: 1760,         // donde cuelga la pantalla (sobre el andén, entre los fluorescentes de y 1700 y los pilares de y 1800; en y 1625 tapaba las bancas)
      NUMERO_Y: 1590,           // donde va pintado el número de cada andén (justo bajo la franja amarilla de y 1560)
      FLECHA_CADA: 600,         // una flecha pintada en el carril cada esto (igual que FOCO_CADA)
      FLECHA_DY: -45,           // las flechas van en la pista de arriba de la línea blanca del carril (CARRIL_Y 1150)
      FACHADA_HUECO_MIN: 100,   // un lado de negocio lleva fachadas si hay al menos esto de pasillo hasta el borde del mapa
                                // (el negocio del poniente queda a 80 del borde: ese lado va sin fachadas)
      MUGRE: {                  // mugre del suelo (calcos de src/terminal_arte.js)
        ORIN_ANDEN: 70,         // orín seco en el andén y la vereda (al pie de pilares, divisores, esquinas)
        ORIN_HALL: 25,          // orín seco en los rincones del hall
        BASURA_LIQUIDO: 25,     // líquido de basura dentro de la sala de basura
        BASURA_CHORREO: 8,      // manchas que salen por la puerta de la sala hacia el carril
        BOLSAS_DENTRO: 30,      // bolsas de basura dentro de la sala (sin choque)
        BOLSAS_FUERA: 6,        // bolsas afuera, junto a la puerta
        ACEITE_DESCARGAS: 25,   // aceite en la zona de descargas
        ACEITE_CARRIL: 35,      // aceite en el carril de maniobra (CARRIL_Y ± 60) y frente a cada andén (1 por andén)
        COLILLAS: 160,          // colillas y chicles en el andén y el hall (como MANCHAS 160 de la feria)
        REJILLAS: 6,            // rejillas de desagüe en el andén
        BORDE: [0.62, 0.76, 0.88],      // mugre de borde: cuánto queda del color a 1, 2 y 3 px de dibujo de un muro o
                                        // negocio (la sombra de la plaza oscurece 0.42 = deja 0.58; esto es un poco menos)
        BORDE_PROB: [1, 0.8, 0.5],      // qué parte de la orilla tiene mugre a 1, 2 y 3 px (así no es una línea pareja)
        SOLIDO_GRANDE: 6000     // además de muros y negocios, los sólidos de más de esto (px²) llevan mugre de borde
                                // (un contenedor mide 100 x 64 = 6400; una mesa 96 x 64 = 6144; un pilar 36 x 36 no)
      },
      // --- v0.63: Terminal viva (FASE 2: gente, ambiente y fumones; src/terminal_vida.js) ---
      // Todo es decorado: no choca, no hace daño y los enemigos no lo ven.
      VIDA: {
        MARGEN: 160,            // px fuera de pantalla que igual se animan (PZ_VIDA.MARGEN 120 de src/plaza_vida.js; la gente mide 64 px)
        SEMILLA: '_terminal_vida', // se suma a CONFIG.MAPA_SEMILLA (como '_terminal' de generarTerminalNueva): siempre igual
        // Gente (src/sprites_pasajeros.js, 32x32 a ENEMIGOS_SPRITE_NUEVO.ESCALA_32 2 = 64 px). Profundidad 9: bajo el perro (10)
        PROFUNDIDAD: 9,
        SENTADOS: 30,           // en las filas de asientos, las mesas del comedor y las bancas del andén
        ESPERANDO: 10,          // de pie en el andén, frente a los andenes con bus (BUSES_ESTACIONADOS 10: ~1 por bus)
        CAMINANTES: 16,         // por los CORREDORES del hall y el andén (TM_PLANO.CORREDORES de src/terminal_generar.js)
        PROB_APURADO: 0.25,     // un caminante sale corriendo a un andén con bus (1 de cada 4)
        VELOCIDAD_CAMINAR: [55, 95], // px/s (el Drogadicto camina a 80: ENEMIGOS.drogadicto.VELOCIDAD)
        VELOCIDAD_CORRER: 150,  // px/s, el apurado (casi el doble de 80)
        VENDEDORES: 4,          // frente a los 3 negocios (uno puede repetir)
        DURMIENDO: 2,           // en las 2 bancas de la sombra (TM_PLANO.SOLIDOS.banca en x 5040)
        POSE_CADA_MS: [4000, 9000],  // algunos sentados cambian de pose (sentado <-> dormir) cada 4 a 9 s
        PROB_CAMBIA_POSE: 0.4,  // qué parte de los sentados cambia de pose
        CADERA_DY: -8,          // el dibujo sentado se sube 8 px para que las caderas calcen con el asiento (64 px de alto)
        ASIENTO_CADA: 30,       // px entre asiento y asiento en tm_asientos (40 px de dibujo x 3 = 120 mundo, 4 asientos)
        BANCA_CADA: 45,         // px entre asiento y asiento en tm_banca_espera (180 mundo, 4 asientos)
        MESA_SILLA_DX: 24,      // px del centro de la mesa a cada silla, a lo ancho (tm_mesa 32 x 22 px de dibujo: sillas en x 7,5 y 23,5 = ±8 px x 3)
        MESA_SILLA_DY: [-28, 24], // y las sillas de arriba y de abajo (filas 0-3 y 17-21 del dibujo, centro en 11)
        ESPERA_Y: [1590, 1625], // dónde se paran los que esperan (el andén va de y 1560 a 1860; NUMERO_Y 1590; las bancas parten en 1640)
        ESPERA_DX: 60,          // cuánto se corren a cada lado del centro de su andén (ANDENES_X va cada 270)
        CARRIL_ANDEN_Y: 1735,   // pasillo a lo largo del andén: justo entre las bancas (terminan en y 1670) y los pilares (parten en 1800)
        CARRIL_ANDEN_X: [400, 4960], // de punta a punta del andén (300..5000), sin entrar a la sombra (las bancas parten en x 5040)
        PASO_REVISION: 20,      // px entre puntos al revisar que un tramo no toque sólidos
        HOLGURA: 14,            // px libres entre el camino y un sólido (los pies del dibujo miden ~28 px a escala 2)
        DESVIO: 16,             // px que se corre cada caminante de la línea del pasillo (así no van en fila india).
                                // DESVIO + ESQUIVAR_PX + HOLGURA = 50 cabe en el pasillo del andén (65 a cada lado; los del hall: TM_CORREDOR_ANCHO 170 / 2 = 85)
        ESQUIVAR_DIST: 40,      // si el perro pasa más cerca que esto, se corren un poco a un lado
        ESQUIVAR_MS: 300,       // cuánto dura el "esquivar"
        ESQUIVAR_PX: 20,        // cuánto se corren al esquivar (y vuelven solos a su línea)
        PAUSA_MS: [600, 2200],  // cuánto se quedan quietos al llegar a un punto (el apurado: al llegar a su andén)
        REUBICAR_MS: 5000,      // un caminante que lleva esto fuera de la vista se salta a otro punto de su camino, cerca de la vista
        VENDEDOR_DY: 46,        // el vendedor se para a esto del borde del negocio (en el pasillo, frente a la fachada)
        // Partículas (TM_VIDA_SPRITES de src/terminal_arte.js, pool fijo). Con efectosLimitados(escena) se usa la mitad
        MOSCAS: 14,             // alrededor de contenedores, bolsas y basureros en pantalla (PZ_VIDA.LUCIERNAGAS 10 + 4)
        MOSCA_RADIO: [8, 22],   // px que se alejan de su basura
        MOSCA_ALAS_MS: 60,      // aleteo
        PAPELES: 6,             // cruzan el andén con el viento (PZ_VIDA.HOJAS 6)
        VIENTO: 40,             // px/s de los papeles (PZ_VIDA.VIENTO 22: en el andén corre más viento)
        PAPEL_MS: 120,          // cada cuadro del papel dando vueltas
        HUMO_POOL: 15,          // humos de escape a la vez (3 buses en pantalla x 1 golpe de 3 x ~1,7 s)
        HUMO_BUSES: 0.3,        // qué parte de los buses estacionados tiene el motor "encendido" (30%)
        HUMO_CADA_MS: [1200, 2500], // un golpe de humo cada esto, por bus
        HUMO_POR_GOLPE: 3,      // bocanadas por golpe ("un buen golpe")
        HUMO_MS: 1100,          // lo que dura cada bocanada (4 cuadros)
        HUMO_SUBE: 36,          // px que sube cada bocanada
        HUMO_DY: -128,          // escape: atrás del bus (el bus mide 240 de alto y está con la trompa al andén: atrás = arriba)
        HUMO_DX: 24,            // y hacia un costado (el tubo de escape)
        GOTERAS: 2,             // en el andén
        GOTA_CAE: 54,           // px que cae la gota
        GOTA_MS: [450, 160],    // lo que tarda en caer y lo que dura la salpicadura
        GOTA_CADA_MS: [700, 1700], // espera entre gota y gota
        VAPOR: 3,               // bocanadas de vapor a la vez sobre el mesón del comedor
        VAPOR_MS: 1500,         // lo que dura cada una (4 cuadros)
        VAPOR_SUBE: 40,         // px que sube
        // Ambiente
        FLUORESCENTES_QUE_PARPADEAN: 5, // siempre los mismos (PZ_VIDA.FAROLES_QUE_PARPADEAN 4 + 1: la terminal tiene más luces)
        PARPADEO: [1, 1, 1, 0, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1], // igual que PZ_VIDA.PARPADEO (1 prendido, 0 bajo)
        PARPADEO_MS: 90,        // igual que PZ_VIDA.PARPADEO_MS
        MS_ESCALERA: 110,       // cada cuadro de los peldaños de tm_escalera (PZ_VIDA.pz_pileta.MS 140, un poco más rápido)
        MS_PANTALLA: 2000,      // tm_pantalla cambia de cuadro cada 2 s
        // Altavoz: texto chico abajo al centro (no arriba: ahí van los avisos del curao, la jauría y los mini jefes)
        ALTAVOZ_CADA_MIN_MS: 35000,
        ALTAVOZ_CADA_MAX_MS: 60000,
        ALTAVOZ_MS: 3500,       // lo que se ve (con fade)
        ALTAVOZ_FADE_MS: 400,   // fade de entrada y de salida
        ALTAVOZ_ABAJO: 92,      // px desde abajo de la pantalla
        ALTAVOZ_PROFUNDIDAD: 1550, // encima del HUD (mostrarAviso usa 1500)
        ALTAVOZ_FRASES: [
          'Altavoz: bus a Rancagua, andén 7, saliendo.',
          'Altavoz: último llamado a Temuco, andén 12.',
          'Altavoz: se busca al dueño de una maleta roja.',
          'Altavoz: bus a Viña con 40 minutos de atraso.',
          'Altavoz: no deje sus pertenencias sin vigilancia.',
          'Altavoz: bus a Talca cambia al andén 3.',
          'Altavoz: se le recuerda no darle comida a los perros.',
          'Altavoz: bus a Puerto Montt, andén 16, abordando.',
          'Altavoz: el baño está fuera de servicio.',
          'Altavoz: ¿alguien vio un perrito con chaleco?'
        ]
      },
      // Fumones: el Drogadicto (ENEMIGOS.drogadicto, sin cambiar sus números) entra por las entradas del plano
      // (TM_PLANO.ENTRADAS: escaleras mecánicas, acceso poniente y acceso oriente) echando humo
      FUMONES: {
        TIPOS: ['drogadicto'],
        PROB_ENTRADA: 0.75,     // 3 de cada 4 entran por una entrada (el resto, como siempre: posicionFueraDePantalla)
        FUERA_VISTA: 60,        // la entrada tiene que estar fuera de la vista + esto (posicionFueraDePantalla usa 50)
        DISTANCIA_MAX: 1800,    // y a menos de esto del perro más cercano (si no, llegaría muy tarde)
        HUMO_MS: 6000,          // al entrar echan humo de cigarro todo este rato...
        HUMO_CADA_MS: 600,      // ...una bocanada cada esto
        HUMO_LUEGO_CADA_MS: 2400, // y después, mientras viva, una cada esto (el doble si efectosLimitados)
        HUMO_POOL: 16,          // bocanadas de cigarro a la vez (pool fijo)
        HUMO_DURA_MS: 900,      // lo que dura cada una (3 cuadros)
        HUMO_SUBE: 26,          // px que sube
        HUMO_DX: 10, HUMO_DY: -24  // de dónde sale (la boca del Drogadicto, 64 px de alto, mirando a la derecha)
      },
      ULTRA_MULTIPLICADOR: 1,
      DIFICULTAD: { VIDA: 1.35, DANO: 1.35, CANTIDAD: 1.35, EVENTOS: 1.35 },
      DESBLOQUEO: { MAPA: 'plaza', NOCHES: 1 }    // sobrevivir 1 noche en la plaza
    },

    // Feria libre (v0.76: plano nuevo de src/feria_generar.js, FE_ISLAS y FE_PLANO): calles de puestos,
    // calle principal, pescadería, carga, multicancha con escenario, cocinería y cola de cachureos
    feria: {
      ANCHO: 4800,
      ALTO: 4200,
      CAJONES: 46,              // rumas de cajones al costado de los puestos (sueltan comida, como los basureros)
      CAJON_HOLGURA: 90,        // espacio libre entre los cajones y lo que no sea su puesto (así no cierran pasos)
      CABLE_CADA: 270,          // un cable con ampolletas cada esto, en zigzag de toldo a toldo
      LUZ_VEREDA_CADA: 480,     // luces de la vereda de las casas
      MUGRE: {                  // cosas tiradas en el suelo (solo dibujo, no chocan)
        CARTONES: 46, HOJAS: 300, FRUTA_REVENTADA: 120, BOLSAS: 46, PAPELES: 90, ACEITE: 26, REJILLAS: 14, TAPAS: 9
      },
      ULTRA_MULTIPLICADOR: 1,
      DIFICULTAD: { VIDA: 1.7, DANO: 1.7, CANTIDAD: 1.7, EVENTOS: 1.7 },
      DESBLOQUEO: { MAPA: 'terminal', NOCHES: 1 } // sobrevivir 1 noche en la terminal
    }
  },

  // ---------------------------------------------------------------
  //  PLAZA: medidas del dibujo (src/mapa.js). Las cantidades están en MAPAS.plaza
  // ---------------------------------------------------------------
  CALLE_ANCHO: 160,             // ancho de la calle con autos en los 4 bordes
  PASILLO_ANCHO: 400,           // ancho de los caminos de baldosas en cruz
  PILETA_RADIO: 108,            // tamaño de la pileta del centro (solo en la plaza)

  // Luz y oscuridad
  OSCURIDAD: 0.7,               // qué tan oscura es la noche (0 = de día, 1 = negro total)
  LUZ_FAROL_RADIO: 220,         // tamaño del círculo de luz de cada farol
  LUZ_SUAVE_FUERZA: 0.8,        // luz de los puestos de la Feria (0 = apagada, 1 = tan fuerte como un farol)
  LUZ_PERRO_RADIO: 150,         // pequeña luz alrededor del perro para no perderlo de vista

  // Comida (cura un poco de vida; solo se come si te falta vida)
  COMIDA_CURA: 11,              // vida que recupera cada comida (antes 15; v0.19: -25%)
  COMIDA_CADA_MS: 12000,        // cada cuánto aparece comida en algún lugar cerca del perro
  COMIDA_DISTANCIA: 550,        // qué tan lejos del perro puede aparecer
  COMIDA_MAXIMA: 8,             // máximo de comida en el suelo a la vez
  BASURERO_COMIDA_CADA_MS: 6000, // cada cuánto aparece comida junto al basurero más cercano
  BASURERO_DISTANCIA: 700,      // el basurero tiene que estar a esta distancia del perro o menos

  // Agua de la pileta (cura si el perro está pegado a ella)
  AGUA_CURA: 1,                 // vida que recupera...
  AGUA_CURA_CADA_MS: 670,       // ...cada este tiempo (antes 500; v0.19: cura 25% menos)
  AGUA_DISTANCIA: 15,           // qué tan pegado a la pileta tiene que estar

  // Enemigos rodeando obstáculos
  RODEO_MS: 600,                // al chocar un obstáculo, cuánto rato caminan de lado para rodearlo

  // ---------------------------------------------------------------
  //  RAZAS
  //  Los números base de cada perro. Los textos de las cartas están
  //  en src/razas.js
  //
  //  COLOR: no cambia el dibujo (los dibujos están en src/sprites.js).
  //         Solo se usa para pintar una raza nueva que no tenga dibujo
  //         (formato 0xRRGGBB)
  //  VIDA: vida con la que empieza
  //  VELOCIDAD: qué tan rápido se mueve
  //  MORDIDA_DANO: daño de cada mordida
  //  MORDIDA_CADA_MS: cada cuánto muerde (1000 = 1 vez por segundo)
  //  RADIO: tamaño de la zona de choque (más chico = más fácil esquivar)
  //  HUESO_PROBABILIDAD: probabilidad de que un enemigo suelte hueso
  //                      (1 = siempre, 0.75 = 3 de cada 4 veces)
  //  IMAN_EXTRA: alcance extra del imán de huesos
  //  PODER: qué poder especial usa ('calle', 'mandibula', 'sprint',
  //         'rastreo', 'melena', 'intimida', 'arrugas' o '' para ninguno)
  //  PODER_ESPERA_MS: tiempo de espera del poder (0 = poder pasivo)
  // ---------------------------------------------------------------
  RAZAS: {
    // Quiltro (mestizo): equilibrado y resistente
    quiltro: {
      COLOR: 0x8b5a2b,          // café
      VIDA: 82,                 // antes 110 (v0.19: -25%)
      VELOCIDAD: 220,
      MORDIDA_DANO: 10,
      MORDIDA_CADA_MS: 1000,
      RADIO: 20,
      HUESO_PROBABILIDAD: 1,    // poder "Calle": cuando un enemigo suelta huesos, no se pierde ninguno
      IMAN_EXTRA: 0,
      PODER: 'calle',
      PODER_ESPERA_MS: 0,
      CALLE_CURA: 1,            // poder "Calle": vida que recupera...
      CALLE_CURA_CADA_MS: 2670  // ...cada este tiempo (antes 2000; v0.19: cura 25% menos)
    },

    // Pitbull: lento, mucha vida y mordida fuerte
    pitbull: {
      COLOR: 0x6b7f99,          // gris azulado
      VIDA: 120,                // antes 160 (v0.19: -25%)
      VELOCIDAD: 175,
      MORDIDA_DANO: 16,
      MORDIDA_CADA_MS: 1150,
      RADIO: 23,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 0,
      PODER: 'mandibula',
      PODER_ESPERA_MS: 6000,    // "Mandíbula de hierro" se carga cada 6 segundos
      MANDIBULA_DANO_EXTRA: 20, // daño extra de esa mordida
      MANDIBULA_ATURDIR_MS: 1500 // cuánto tiempo queda quieto el enemigo
    },

    // Galgo: muy rápido y frágil
    galgo: {
      COLOR: 0xe8d5b0,          // beige claro
      VIDA: 52,                 // antes 70 (v0.19: -25%)
      VELOCIDAD: 290,
      MORDIDA_DANO: 9,
      MORDIDA_CADA_MS: 1000,
      RADIO: 16,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 0,
      PODER: 'sprint',
      PODER_ESPERA_MS: 4000,    // "Sprint" (tecla Espacio) se recarga en 4 segundos
      SPRINT_VELOCIDAD: 800,    // velocidad durante el sprint
      SPRINT_DURACION_MS: 300   // cuánto dura el sprint
    },

    // Beagle: mordida débil pero gran olfato
    beagle: {
      COLOR: 0xf5f5f0,          // blanco
      VIDA: 68,                 // antes 90 (v0.19: -25%)
      VELOCIDAD: 225,
      MORDIDA_DANO: 7,
      MORDIDA_CADA_MS: 900,
      RADIO: 17,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 130,          // poder "Rastreo": imán de huesos mucho más grande
      PODER: 'rastreo',
      PODER_ESPERA_MS: 0,
      RASTREO_FLECHAS_MAX: 15   // máximo de flechas a enemigos fuera de pantalla
    },

    // Chow chow (v0.35): lento pero duro. Poder "Melena" (src/chowchow.js)
    chowchow: {
      COLOR: 0x1d1e27,          // negro azulado
      VIDA: 115,
      VELOCIDAD: 165,
      MORDIDA_DANO: 14,
      MORDIDA_CADA_MS: 1100,
      RADIO: 24,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 0,
      PODER: 'melena',
      PODER_ESPERA_MS: 7000,    // el "Rugido" (misma tecla que el Sprint del Galgo) se recarga en 7 segundos
      MELENA_MENOS_DANO: 0.06,  // pasivo: recibe 6% menos daño, siempre
      RUGIDO_RADIO: 140,        // los enemigos a esta distancia (px) huyen...
      RUGIDO_HUIR_MS: 1200,     // ...durante este tiempo
      RUGIDO_DANO_JEFE: 10,     // el Jefe y El Tripa Seca no huyen: reciben este daño
      RUGIDO_VOLUMEN: 0.09      // volumen del rugido (0 = sin sonido)
    },

    // Gran danés (v0.36): gigante. Poder pasivo "Sombra larga" (src/grandanes.js)
    // Su RADIO grande es a propósito: es más fácil que le peguen.
    grandanes: {
      COLOR: 0xc49868,          // café claro (leonado)
      VIDA: 108,
      VELOCIDAD: 190,
      MORDIDA_DANO: 13,
      MORDIDA_CADA_MS: 1100,
      RADIO: 28,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 0,
      PODER: 'intimida',
      PODER_ESPERA_MS: 0,       // pasivo (sin tecla)
      SOMBRA_LARGO: 140,        // largo del cono (px) hacia donde mira o camina
      SOMBRA_ANGULO: 80,        // ancho total del cono, en grados
      SOMBRA_LENTITUD: 0.25,    // los enemigos dentro del cono van 25% más lento
      SOMBRA_LENTITUD_JEFE: 0.12 // el Jefe y El Tripa Seca se frenan solo 12%
    },

    // Shar pei: piel suelta. Poder "Arrugas" (src/sharpei.js): guarda parte del daño y lo devuelve al sacudirse
    sharpei: {
      COLOR: 0xdc923e,          // canela
      VIDA: 60,                 // parece poca, pero sus arrugas se llevan un tercio de los golpes
      VELOCIDAD: 175,
      MORDIDA_DANO: 10,
      MORDIDA_CADA_MS: 1100,
      RADIO: 24,
      HUESO_PROBABILIDAD: 0.75,
      IMAN_EXTRA: 0,
      PODER: 'arrugas',
      PODER_ESPERA_MS: 0,       // no se recarga con el tiempo: se carga con los golpes que recibe
      ARRUGAS_MAX: 18,          // cuánto daño cabe en las arrugas (llenas, ya no guardan más). Con 15 aguanta mucho menos y con 30 es el más fuerte
      ARRUGAS_PARTE: 0.34,      // qué parte de cada golpe guardan (0.34 = un tercio)
      ARRUGAS_MINIMO: 5,        // con menos que esto no se puede sacudir
      SACUDIDA_DANO: 2,         // daño a cada enemigo por cada punto guardado (18 guardados = 36)
      SACUDIDA_RADIO: 70,       // tamaño del círculo (px)...
      SACUDIDA_RADIO_EXTRA: 2,  // ...y cuánto crece por cada punto guardado (lleno = 106 px)
      SACUDIDA_EMPUJE: 330,     // qué tan fuerte aparta a los enemigos (a los grandes no los mueve)
      SACUDIDA_MS: 450,         // cuánto dura (en ese rato no recibe daño)
      SACUDIDA_ESPERA_MS: 900   // espera mínima entre una y otra
    }
  },

  // --- Cosas que comparten todas las razas ---
  // ---------------------------------------------------------------
  //  ESQUIVE (v0.75, src/esquive.js): carrera corta sin recibir daño, para todas las razas.
  //  El Galgo usa su Sprint (sección RAZAS), que llega más lejos y se recarga antes.
  // ---------------------------------------------------------------
  ESQUIVE: {
    ACTIVO: true,
    VELOCIDAD: 620,             // qué tan rápido va mientras esquiva
    DURACION_MS: 200,           // cuánto dura (620 x 0,2 s = unos 120 px)
    RESPIRO_MS: 100,            // al terminar, este rato más sin recibir daño
    ESPERA_MS: 4500             // cuánto tarda en recargarse
  },

  PERRO_INVULNERABLE_MS: 500,   // tiempo sin recibir daño después de un golpe
  MORDIDA_ALCANCE: 90,          // qué tan cerca debe estar el enemigo para morderlo

  // ---------------------------------------------------------------
  //  ENEMIGOS
  //  Los números de cada tipo de enemigo. Sus nombres están en
  //  src/enemigos.js
  //
  //  COLOR: no cambia el dibujo (los dibujos están en src/sprites.js).
  //         Solo se usa para pintar un enemigo nuevo que no tenga
  //         dibujo (formato 0xRRGGBB)
  //  RADIO: tamaño de la zona de choque (y para las mordidas)
  //  VIDA: vida del enemigo
  //  VELOCIDAD: qué tan rápido se mueve
  //  DANO: vida que te quita al tocarte (0 = no hace daño)
  //  HUESOS: cuántos huesos suelta al morir (más duro = más huesos)
  //  DESDE_SEGUNDOS: desde qué segundo de la partida empieza a aparecer
  //                  (45 = 0:45, 90 = 1:30, 150 = 2:30, 210 = 3:30)
  //  PESO: qué tan seguido aparece comparado con los demás
  //        (10 = muy seguido, 1 = poco)
  //  MAXIMO: máximo de este enemigo a la vez (opcional)
  //  COMPORTAMIENTO: cómo se mueve: 'perseguir', 'zigzag',
  //                  'embestida' (y otros propios: 'pandilla', 'gato'...)
  //  MAPAS: (opcional) ids de los mapas donde aparece. Sin MAPAS = en todos.
  // ---------------------------------------------------------------
  ENEMIGOS: {
    // Perro rival: el enemigo básico
    // v0.45: dibujo nuevo 32x32 (src/sprites_rival.js). El viejo 'rival' de src/sprites.js
    // NO se borra: es SPRITE_ENEMIGO_POR_DEFECTO de los enemigos sin dibujo propio.
    rival: {
      COLOR: 0xd63c3c,          // rojo
      SPRITE: 'nuevo_rival',    // 32x32 a escala 2 (64 px), igual que el pitbull de pandilla
      ANIM_ATAQUE_MS: 300,      // al morderte juega 'ataque' este rato (solo se ve)
      RADIO: 16,
      VIDA: 20,
      VELOCIDAD: 110,
      DANO: 5,
      HUESOS: 1,
      DESDE_SEGUNDOS: 0,
      PESO: 10,
      COMPORTAMIENTO: 'perseguir'
    },

    // Manada: grupos de perros chicos, rápidos y débiles
    // v0.45: dibujo nuevo 32x32 (src/sprites_manada.js; el viejo 'manada' sigue en src/sprites.js)
    manada: {
      COLOR: 0xff6e6e,          // rojo claro
      SPRITE: 'nuevo_manada',   // 32x32 a escala 2 (64 px)
      ANIM_ATAQUE_MS: 300,      // al morderte juega 'ataque' este rato (solo se ve)
      RADIO: 11,                // v0.45: antes 10; el dibujo nuevo es más grande (calza mejor con el golpe)
      VIDA: 8,
      VELOCIDAD: 165,
      DANO: 3,
      HUESOS: 1,
      DESDE_SEGUNDOS: 45,
      PESO: 1.5,                // la mitad de seguido que el borracho o el drogadicto
      COMPORTAMIENTO: 'perseguir',
      GRUPO_MIN: 3,             // llegan de a 3...
      GRUPO_MAX: 4              // ...hasta 4 juntos
    },

    // Borracho: lento, zigzaguea, mucha vida y golpe fuerte
    // v0.37: dibujo nuevo (src/sprites_tipoR.js) + botellazo y botella lanzada (src/borracho.js)
    // (el dibujo viejo sigue en src/sprites.js, 'borracho': para volver, borra la línea SPRITE)
    borracho: {
      COLOR: 0xff9800,          // naranjo (no se usa con el dibujo nuevo)
      SPRITE: 'nuevo_tipoR',    // 32x32 a escala 2 (64 px), igual que la Perrita
      RADIO: 18,                // zona de choque del tamaño del dibujo (era 15)
      VIDA: 70,
      VELOCIDAD: 65,
      DANO: 15,
      HUESOS: 3,
      DESDE_SEGUNDOS: 90,
      PESO: 3,
      COMPORTAMIENTO: 'zigzag',
      ZIGZAG_GRADOS: 55,        // cuánto se desvía hacia los lados
      ZIGZAG_CADA_MS: 1400,     // cuánto demora en ir de un lado al otro y volver
      // v0.37: ataques con la botella (src/borracho.js). Los dos usan el daño DANO
      // (con los mismos multiplicadores de noche, mapa, global y coop)
      BOTELLAS: true,           // false = vuelve a ser solo el de antes (zigzag y daño al tocarlo)
      BOTELLAZO_DISTANCIA: 50,  // de cerca: a menos de esto pega con la botella
      BOTELLAZO_AVISO_MS: 150,  // levanta la botella un instante antes de pegar
      BOTELLAZO_ESPERA_MS: 1200, // entre botellazos
      LANZAR_DISTANCIA_MIN: 120, // de lejos: lanza si el perro está entre esto...
      LANZAR_DISTANCIA_MAX: 320, // ...y esto
      LANZAR_CADA_MIN_MS: 4000, // cada 4 a 5 s (al azar, para que no lancen todos juntos)
      LANZAR_CADA_MAX_MS: 5000,
      LANZAR_AVISO_MS: 400,     // quieto con la botella arriba antes de lanzar (parpadea)
      ATAQUE_MS: 250,           // quieto después de pegar o lanzar
      BOTELLA_VELOCIDAD: 300,   // px por segundo de la botella en el aire
      BOTELLA_RADIO: 30,        // radio del daño al romperse
      BOTELLA_ERROR: 28,        // puntería: cae hasta esta distancia del punto al que apuntó
      VIDRIOS_MS: 2000          // vidrios en el suelo si no le pega a nadie (solo se ven)
    },

    // Drogadicto: se queda quieto, avisa y embiste rápido
    // v0.39: dibujo nuevo (src/sprites_drogadicto.js), mismo comportamiento
    // (el dibujo viejo sigue en src/sprites.js, 'drogadicto': para volver, borra la línea SPRITE)
    drogadicto: {
      COLOR: 0x66bb6a,          // verde (no se usa con el dibujo nuevo)
      SPRITE: 'nuevo_drogadicto', // 32x32 a escala 2 (64 px), igual que el Borracho
      ANIM_ATAQUE_MS: 300,      // al pegarte por contacto juega 'ataque' este rato (solo se ve)
      RADIO: 18,                // zona de choque del tamaño del dibujo (era 16)
      VIDA: 35,
      VELOCIDAD: 80,            // velocidad cuando se acerca caminando
      DANO: 10,
      HUESOS: 3,
      DESDE_SEGUNDOS: 150,
      PESO: 3,
      COMPORTAMIENTO: 'embestida',
      DISTANCIA_EMBESTIDA: 280, // a esta distancia del perro se detiene para embestir
      AVISO_MS: 700,            // tiempo quieto avisando (línea y parpadeo)
      EMBESTIDA_VELOCIDAD: 520, // velocidad de la embestida
      EMBESTIDA_MS: 550,        // cuánto dura la embestida
      DESCANSO_MS: 900          // tiempo quieto después de embestir
    },

    // (v0.54: la Perrera del lazo, id 'perrera', se fusionó con personalPerrera, más abajo)

    // --- Enemigos propios de cada mapa (v0.19) ---

    // Palomas (solo en la plaza): bandadas que revolotean en zigzag. Débiles pero molestas
    paloma: {
      COLOR: 0x8e9aaf,          // gris paloma
      SPRITE: 'nuevo_paloma',   // v0.70 (src/personajes_hd.js); si está apagado usa el dibujo de siempre
      ESCALA: 1.5,
      RADIO: 10,
      VIDA: 6,
      VELOCIDAD: 150,
      DANO: 3,
      HUESOS: 1,
      DESDE_SEGUNDOS: 75,
      PESO: 1.5,
      COMPORTAMIENTO: 'zigzag',
      ZIGZAG_GRADOS: 40,
      ZIGZAG_CADA_MS: 700,
      GRUPO_MIN: 4,             // llegan de a 4...
      GRUPO_MAX: 6,             // ...hasta 6 juntas
      MAPAS: ['plaza']
    },

    // Cuidador de autos (solo en la terminal; id interno 'auxiliar'): embiste más fuerte y más lejos que el Drogadicto
    auxiliar: {
      SPRITE: 'nuevo_auxiliar', // v0.56: 32x32 a escala 2 (64 px), igual que el Drogadicto
      ANIM_ATAQUE_MS: 300,      // al pegarte por contacto juega 'ataque' este rato (solo se ve), como el Drogadicto
      COLOR: 0xf9a825,          // chaleco amarillo
      RADIO: 18,
      VIDA: 55,
      VELOCIDAD: 95,
      DANO: 14,
      HUESOS: 3,
      DESDE_SEGUNDOS: 100,
      PESO: 2.5,
      COMPORTAMIENTO: 'embestida',
      DISTANCIA_EMBESTIDA: 330,
      AVISO_MS: 650,
      EMBESTIDA_VELOCIDAD: 600,
      EMBESTIDA_MS: 600,
      DESCANSO_MS: 800,
      MAPAS: ['terminal']
    },

    // Quiltro bravo (solo en la feria): un perro rival más grande, rápido y fuerte, con collar de púas
    bravo: {
      SPRITE: 'nuevo_quiltroBravo',  // v0.53: dibujo nuevo, 32x32 a escala 2 (64 px)
      ANIM_ATAQUE_MS: 300,      // al morderte juega 'ataque' este rato (solo se ve, como el rival y la manada)
      COLOR: 0x5d4037,          // café oscuro
      RADIO: 18,
      VIDA: 45,
      VELOCIDAD: 135,
      DANO: 9,
      HUESOS: 2,
      DESDE_SEGUNDOS: 40,
      PESO: 4,
      COMPORTAMIENTO: 'perseguir',
      MAPAS: ['feria']
    },

    // --- Enemigos con dibujo nuevo (v0.29) ---

    // Perrita del moño: enemiga temprana. Se frena, abre la boca y se lanza un tramo corto.
    // (id monaEnemiga: "mona" queda reservado por si después es raza jugable)
    monaEnemiga: {
      COLOR: 0x5a6a88,          // gris azulado (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_perrita',  // dibujo nuevo (src/sprites_perrita.js); su tamaño está en ENEMIGOS_SPRITE_NUEVO
      RADIO: 14,
      VIDA: 16,
      VELOCIDAD: 128,
      DANO: 4,
      HUESOS: 1,
      DESDE_SEGUNDOS: 20,
      PESO: 6,
      COMPORTAMIENTO: 'embestida', // el mismo del Drogadicto, con números chicos
      DISTANCIA_EMBESTIDA: 130, // a esta distancia del perro se detiene para embestir
      AVISO_MS: 350,            // tiempo quieto avisando (abre la boca)
      EMBESTIDA_VELOCIDAD: 380, // velocidad de la embestida
      EMBESTIDA_MS: 260,        // cuánto dura la embestida (380 x 0,26 s = unos 100 px de tramo)
      DESCANSO_MS: 700          // tiempo quieto después de embestir
    },

    // --- v0.30: Limpiavidrios y su perro (diseño: _nuevos/docs/diseno_razas.md, 5.2) ---

    // Limpiavidrios: humano lento con balde. De lejos tira agua jabonosa (te deja lento);
    // de cerca, escobillazo en arco. Siempre sale con su perro (perroJabon) al lado.
    limpiavidrios: {
      COLOR: 0x7a8e5a,          // verde (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_limpiavidrios', // dibujo 48x48 (src/sprites_limpiavidrios.js), escala 1.5
      RADIO: 18,                // igual que borracho / auxiliar
      VIDA: 62,
      VELOCIDAD: 70,
      DANO: 0,                  // al tocarlo no pega: solo hace daño con el escobillazo
      HUESOS: 3,
      DESDE_SEGUNDOS: 110,      // desde el 1:50
      PESO: 2.2,
      MAXIMO: 2,                // como mucho 2 limpiavidrios a la vez
      COMPORTAMIENTO: 'limpiavidrios',
      ACOMPANANTE: 'perroJabon', // cada vez que sale uno, sale este perro a su lado
      MAPAS: ['plaza', 'terminal'], // donde hay vidrios. Para abrirlo a otros mapas, agrega su id aquí
      // Agua jabonosa (de lejos): un chorro corto hacia el perro
      AGUA_DISTANCIA_MAX: 260,  // tira agua si el perro está a menos de esto (y más lejos que el escobillazo)
      AGUA_AVISO_MS: 300,       // se detiene y avisa esto antes de tirarla
      AGUA_VELOCIDAD: 320,      // qué tan rápido vuela el chorro
      AGUA_ALCANCE: 300,        // hasta dónde llega el chorro
      AGUA_RADIO: 12,           // tamaño del chorro (para pegarle al perro)
      AGUA_LENTITUD: 0.5,       // el perro mojado va a la mitad de velocidad (la misma LENTITUD que Escarbar)
      AGUA_LENTO_MS: 2000,      // cuánto dura lo mojado (el Gorro de lana lo acorta, igual que el barro)
      AGUA_ESPERA_MS: 3200,     // después de tirar agua, espera esto para volver a atacar
      // Escobillazo (de cerca): golpe en arco frente a él
      ESCOBA_DISTANCIA: 75,     // si el perro está a menos de esto, prepara el escobillazo
      ESCOBA_ALCANCE: 70,       // largo del golpe (desde el borde del limpiavidrios)
      ESCOBA_ANGULO: 90,        // ancho del arco en grados
      ESCOBA_DANO: 12,
      ESCOBA_AVISO_MS: 400,     // aviso corto antes del golpe (el arco parpadea)
      ESCOBA_ESPERA_MS: 1600,   // después del escobillazo, espera esto para volver a atacar
      ATAQUE_MS: 300            // queda quieto mostrando la animación de ataque después de atacar
    },

    // Perro jabón (crema): el perro del limpiavidrios. Persigue al perro del jugador;
    // si el agua de su dueño te moja, te embiste. Si su dueño muere, se queda y se enoja.
    perroJabon: {
      COLOR: 0xe0cc98,          // crema (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_limpiavidrios_perro', // dibujo 32x32 (src/sprites_limpiavidrios.js), escala 2
      RADIO: 14,
      VIDA: 18,
      VELOCIDAD: 140,
      DANO: 5,
      HUESOS: 1,
      PESO: 0,                  // no sale solo: lo trae el limpiavidrios (ACOMPANANTE)
      SOLO_CON_DUENO: true,     // tampoco sale suelto con la tecla T ni como élite
      COMPORTAMIENTO: 'acompanante', // persigue; embiste con el combo de su dueño (v0.31: lo comparte con el perro del Malandra)
      COMBO_VELOCIDAD: 400,     // embestida cuando el agua de su dueño te moja...
      COMBO_MS: 300,            // ...y cuánto dura
      SIN_DUENO_VELOCIDAD_MULT: 1.2 // si su dueño murió, corre un 20% más rápido
    },

    // --- v0.31: El Malandra y su perro (diseño: _nuevos/docs/diseno_razas.md, 5.4) ---

    // El Malandra: peligroso de mitad y final de la noche. Se acerca, avisa con un brillo
    // en el filo y corta en arco. Se esquiva alejándose o yéndose al lado.
    // Siempre sale con su perro (perroMalandra) al lado.
    malandra: {
      COLOR: 0x3a3a48,          // oscuro (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_cuchilla', // dibujo 48x48 (src/sprites_cuchilla.js), escala 1.5
      RADIO: 18,
      VIDA: 80,
      VELOCIDAD: 85,
      DANO: 0,                  // al tocarlo no pega: solo hace daño con el corte
      HUESOS: 4,
      DESDE_SEGUNDOS: 180,      // desde las 3:00
      PESO: 2,
      MAXIMO: 2,                // como mucho 2 a la vez
      COMPORTAMIENTO: 'malandra',
      ACOMPANANTE: 'perroMalandra', // cada vez que sale uno, sale este perro a su lado
      MAPAS: ['feria'],         // para sumarlo a otros mapas, agrega su id aquí
      CORTE_DISTANCIA: 85,      // si el perro está a menos de esto, prepara el corte
      CORTE_AVISO_MS: 400,      // aviso antes del corte (brillo en el filo): tiempo para esquivar
      CORTE_ALCANCE: 80,        // largo del corte (desde el borde del Malandra)
      CORTE_ANGULO: 100,        // ancho del arco en grados
      CORTE_DANO: 18,
      CORTE_ESPERA_MS: 1800,    // después de un corte, espera esto para volver a cortar
      ATAQUE_MS: 300            // queda quieto mostrando la animación de ataque después de cortar
    },

    // Perro del Malandra: agresivo. Persigue al perro del jugador y embiste cuando su
    // dueño corta. Si su dueño muere, se queda y se enoja (igual que el del limpiavidrios).
    perroMalandra: {
      COLOR: 0x5a4a3a,          // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_cuchilla_perro', // dibujo 32x32 (src/sprites_cuchilla.js), escala 2
      RADIO: 15,
      VIDA: 28,
      VELOCIDAD: 150,
      DANO: 7,
      HUESOS: 2,
      PESO: 0,                  // no sale solo: lo trae el Malandra (ACOMPANANTE)
      SOLO_CON_DUENO: true,     // tampoco sale suelto con la tecla T ni como élite
      COMPORTAMIENTO: 'acompanante',
      COMBO_VELOCIDAD: 400,     // embestida al mismo tiempo que el corte de su dueño...
      COMBO_MS: 300,            // ...y cuánto dura
      SIN_DUENO_VELOCIDAD_MULT: 1.2 // si su dueño murió, corre un 20% más rápido
    },

    // --- v0.57: La Señora y su perrito (solo Plaza). Números a partir del Limpiavidrios (VIDA 62, VEL 70, escobillazo 12) y el Malandra (VIDA 80, VEL 85, corte 18).
    senora: {
      COLOR: 0xf09ac8,            // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_senora',     // 32x32 a escala 2 (64 px), la escala sale sola de ENEMIGOS_SPRITE_NUEVO
      RADIO: 17,
      VIDA: 55,
      VELOCIDAD: 80,
      DANO: 0,                    // al tocarla no pega: solo el carterazo
      HUESOS: 3,
      DESDE_SEGUNDOS: 120,        // desde las 2:00
      PESO: 2,
      MAXIMO: 2,
      COMPORTAMIENTO: 'malandra', // reutiliza moverMalandra (GameScene): aviso, golpe en arco y combo del perro
      ACOMPANANTE: 'perroSenora',
      MAPAS: ['plaza'],
      CORTE_DISTANCIA: 70,        // si el perro está a menos de esto, prepara el carterazo
      CORTE_AVISO_MS: 450,
      CORTE_ALCANCE: 62,
      CORTE_ANGULO: 110,
      CORTE_DANO: 11,             // Limpiavidrios 12, Malandra 18
      CORTE_ESPERA_MS: 1700,
      ATAQUE_MS: 300,
      AVISO_SIN_BRILLO: true      // el destello de filo es del Malandra: la señora no lo lleva
    },
    perroSenora: {
      COLOR: 0x2c2a30,
      SPRITE: 'nuevo_perroSenora',
      RADIO: 12,                  // área opaca ~219 px (perroJabon: 346 px, RADIO 14)
      VIDA: 16,                   // perroJabon 18
      VELOCIDAD: 145,             // perroJabon 140
      DANO: 5,
      HUESOS: 1,
      PESO: 0,
      SOLO_CON_DUENO: true,
      COMPORTAMIENTO: 'acompanante',
      COMBO_VELOCIDAD: 400,
      COMBO_MS: 300,
      SIN_DUENO_VELOCIDAD_MULT: 1.2
    },

    // --- v0.32: Personal de la Perrera (diseño: _nuevos/docs/diseno_razas.md, 5.3) ---
    // El de la red y el silbato. v0.54: es el único enemigo de la perrera (la del lazo ya no existe).
    personalPerrera: {
      COLOR: 0x4a6a8a,          // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_perrera',  // dibujo 48x48 (src/sprites_perrera.js), escala 1.5
      RADIO: 18,
      VIDA: 110,
      VELOCIDAD: 100,
      DANO: 6,                  // al tocarlo pega poquito (el palo de la red)
      HUESOS: 6,
      DESDE_SEGUNDOS: 210,      // desde las 3:30
      PESO: 1,
      MAXIMO: 1,                // nunca más de uno a la vez
      COMPORTAMIENTO: 'personalPerrera',
      MAPAS: ['plaza', 'terminal', 'feria'], // todos los mapas (si se agrega uno nuevo, súmalo aquí)
      // Red: se detiene, avisa y la lanza hacia donde estaba el perro
      RED_DISTANCIA: 150,       // si el perro está a menos de esto, prepara la red
      RED_AVISO_MS: 500,        // aviso antes de lanzarla (se ve dónde va a caer): tiempo para esquivar
      RED_ALCANCE: 160,         // hasta dónde llega la red
      RED_VELOCIDAD: 380,       // qué tan rápido vuela
      RED_RADIO: 16,            // tamaño de la red (para pillar al perro)
      RED_ATRAPA_MS: 2500,      // si te pilla, te deja inmóvil esto (el Gorro de lana lo acorta)
      RED_ESPERA_MS: 4500,      // después de lanzar la red, espera esto para volver a lanzarla
      ATAQUE_MS: 350,           // queda quieto mostrando la animación de ataque después de lanzar
      // Silbato: llama perros de manada
      SILBATO_CADA_MS: 8000,    // cada cuánto toca el silbato (si no está lanzando la red)
      SILBATO_MS: 600,          // cuánto se queda quieto tocándolo
      SILBATO_MANADA: 3,        // cuántos perros de manada llama...
      SILBATO_DISTANCIA: 180,   // ...y a qué distancia de él aparecen
      SILBATO_TIPO: 'manada'    // qué enemigo llama (el perrito de manada de siempre)
    },

    // --- v0.41: Pitbull de pandilla (dibujo: src/sprites_pitbullPandilla.js; código: src/pandilla.js) ---
    // Llegan de a 3 a 5 por el mismo lado de la pantalla. Cerca del perro cada uno toma
    // su lugar alrededor de él (un ángulo distinto) y desde ahí se lanza a morder.
    // Números a partir del Quiltro bravo (bravo: VIDA 45, VELOCIDAD 135, DANO 9):
    // un poco más rápidos y con menos vida porque llegan varios.
    pitbullPandilla: {
      COLOR: 0x4d4548,          // gris (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_pitbullPandilla', // 32x32 a escala 2 (64 px), igual que el Borracho
      ANIM_ATAQUE_MS: 300,      // al morderte juega 'ataque' este rato (solo se ve)
      RADIO: 16,
      VIDA: 32,                 // bravo 45
      VELOCIDAD: 148,           // bravo 135
      DANO: 6,                  // bravo 9: menos, porque muerden varios por turno (rival 5, perro del Malandra 7)
      HUESOS: 2,
      DESDE_SEGUNDOS: 120,      // desde el 2:00
      PESO: 1.2,                // poco seguido: cada vez que sale trae de 3 a 5 perros
      MAXIMO: 10,               // como mucho 10 pitbulls a la vez (unas 2 pandillas)
      ESPERA_GRUPO_MS: 25000,   // después de una pandilla, la siguiente no sale antes de 25 s
      GRUPO_MIN: 3,             // llegan de a 3...
      GRUPO_MAX: 5,             // ...hasta 5 juntos
      GRUPO_SEPARACION: 70,     // qué tan repartidos aparecen (px alrededor del punto de llegada)
      COMPORTAMIENTO: 'pandilla',
      MAPAS: ['plaza', 'terminal'], // la feria ya tiene sus perros (Quiltro bravo y el del Malandra)
      CERCO_DISTANCIA: 260,     // a menos de esto del perro dejan de ir directo y lo rodean
      CERCO_RADIO: 75,          // a qué distancia del perro se ubica cada uno
      CERCO_GIRO: 0.7,          // cuánto avanzan por cuadro alrededor del perro hacia su lugar (radianes)
      CERCO_LLEGADA: 28,        // a esta distancia de su lugar se lanza a morder
      CERCO_MAX_MS: 2500,       // si no llega a su lugar en este rato (lo tapan otros), muerde igual
      MORDER_MS: 650,           // cuánto dura la carrera para morder...
      MORDER_VELOCIDAD_MULT: 1.25, // ...y qué tan rápido (x su VELOCIDAD)
      RETIRADA_MS: 900          // después de morder vuelve a su lugar al menos este rato
    },

    // --- v0.43: Gato callejero (dibujo: src/sprites_gatoJefe.js; código: src/gato.js) ---
    // Enemigo NORMAL (no es jefe, aunque el archivo del dibujo diga "Jefe").
    // Rápido y con poca vida. Araña al tocarte y cada varios segundos se agacha
    // (aviso: parpadea y marca dónde cae) y salta un tramo corto hacia el perro.
    // Números a partir del Perro rival (rival: VIDA 20, VELOCIDAD 110, DANO 5).
    gatoCallejero: {
      COLOR: 0xe07020,          // naranjo (no se usa: tiene dibujo propio)
      SPRITE: 'nuevo_gatoJefe', // 48x48: con ESCALA 1.35 queda de unos 65 px, como los de 32x32 a escala 2
      ESCALA: 1.35,
      ANIM_ATAQUE_MS: 300,      // al arañarte juega 'ataque' este rato (solo se ve)
      RADIO: 14,
      VIDA: 14,                 // rival 20: más frágil
      VELOCIDAD: 150,           // rival 110: más rápido (manada 165)
      DANO: 4,                  // rival 5: el arañazo
      HUESOS: 1,
      DESDE_SEGUNDOS: 60,       // desde el 1:00
      PESO: 2.5,                // moderado (rival 10, Perrita 6, borracho 3)
      MAXIMO: 6,                // como mucho 6 gatos a la vez
      COMPORTAMIENTO: 'gato',
      MAPAS: ['plaza', 'terminal', 'feria'], // gatos callejeros hay en los tres (en la feria, por el pescado)
      SALTO_DISTANCIA_MIN: 60,  // salta si el perro está entre esto...
      SALTO_DISTANCIA_MAX: 170, // ...y esto
      SALTO_AVISO_MS: 450,      // se agacha y parpadea antes de saltar (para esquivarlo)
      SALTO_VELOCIDAD: 480,     // velocidad del salto
      SALTO_MS: 300,            // cuánto dura (480 x 0,3 s = unos 145 px)
      SALTO_DANO: 7,            // daño si te cae encima (el arañazo es DANO)
      DESCANSO_MS: 500,         // quieto después de saltar
      SALTO_CADA_MIN_MS: 4000,  // entre un salto y el siguiente: de 4...
      SALTO_CADA_MAX_MS: 6500   // ...a 6,5 s (al azar, para que no salten todos juntos)
    },

    // --- v0.33: El Tripa Seca (diseño: _nuevos/docs/diseno_razas.md, 5.5) ---
    // Mini jefe de la noche. NO sale con los enemigos comunes: llega como evento
    // (sección TRIPA_SECA, más abajo; código en src/tripaseca.js).
    // La vida, la velocidad y el daño llevan los mismos multiplicadores que el resto
    // (fase de la noche, mapa, dificultad global y cooperativo), una sola vez.
    tripaseca: {
      COLOR: 0x9a5634,          // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_tripa_seca', // dibujo 48x48 (src/sprites_tripa_seca.js)
      ESCALA: 1.75,             // un poco más grande que los humanos nuevos (1.5); El Rey Completo (jefe) es mucho más grande
      RADIO: 20,
      VIDA: 180,                // Personal de la Perrera 110, Jefe 3000: es un mini jefe
      VELOCIDAD: 100,           // caminando (Jefe 90)
      DANO: 22,                 // daño al tocarlo
      HUESOS: 10,               // siempre los suelta (está en HUESOS.TIPOS_SIEMPRE)
      PESO: 0,                  // no sale con los enemigos comunes (solo como evento)
      MAXIMO: 1,                // nunca más de uno a la vez
      SOLO_EVENTO: true,        // tampoco sale como élite ni en el círculo de la tecla T (la T lo trae con su aviso)
      COMPORTAMIENTO: 'tripaseca',
      MASA: 20,                 // los perros chicos casi no lo empujan al chocar
      // Brazo largo: se detiene, avisa con una línea en el suelo y lanza el brazo
      BRAZO_ALCANCE: 200,       // hasta dónde llega el brazo (px, desde su borde)
      BRAZO_ANCHO: 14,          // qué tan gruesa es la zona que pega (px)
      BRAZO_AVISO_MS: 550,      // aviso (línea en el suelo) antes de lanzarlo
      BRAZO_DANO: 16,
      BRAZO_ESPERA_MS: 2600,    // espera entre brazos
      BRAZO_TIRON_VELOCIDAD: 520, // si te pega, te tira hacia él a esta velocidad...
      BRAZO_TIRON_MS: 220,      // ...durante este rato (nunca te deja encima de él)
      // Estirón: se achica, avisa con una franja y cruza en línea recta
      ESTIRON_DISTANCIA_MIN: 180, // lo usa si el perro está entre esta distancia...
      ESTIRON_DISTANCIA_MAX: 460, // ...y esta (más cerca usa el brazo)
      ESTIRON_AVISO_MS: 600,    // cuánto se achica avisando
      ESTIRON_LARGO: 400,       // cuánto cruza (px)
      ESTIRON_VELOCIDAD: 600,   // qué tan rápido (el Curao va a 1000)
      ESTIRON_DANO: 22,
      ESTIRON_ESPERA_MS: 5500,  // espera entre estirones
      ESTIRON_DESCANSO_MS: 600, // queda quieto después de cruzar
      ESPERA_ENTRE_ATAQUES_MS: 900, // después de cualquier ataque espera esto antes del siguiente
      ATAQUE_MS: 300,           // queda quieto mostrando la animación después del brazo
      // Furia: bajo la mitad de la vida
      FURIA_EN: 0.5,            // 0.5 = al bajar del 50% de la vida
      FURIA_BRAZO_ALCANCE: 240, // el brazo llega más lejos...
      FURIA_BRAZO_ESPERA_MS: 1500, // ...y lo lanza más seguido
      FURIA_TINTE: 0xff8a80     // se ve rojizo
    },

    // --- v0.59: Care Sapo, mini jefe de la Feria ---
    // NO sale con los enemigos comunes: llega como evento del motor de mini jefes
    // (sección MINIJEFES.careSapo, más abajo; código en src/minijefes.js y src/caresapo.js).
    // Números tomados de los que ya hay: Tripa Seca (VIDA 180, VEL 100, DANO 22, brazo 16,
    // estirón 22), Personal de la Perrera (VIDA 110) y corte del Malandra (18). Todos llevan
    // los multiplicadores de siempre (fase de la noche, mapa, dificultad y cooperativo; el daño
    // también DANIO_MOBS_COMUNES_MULT) en crearEnemigo / recibirGolpe: aquí van sin multiplicar.
    careSapo: {
      COLOR: 0x4caf50,          // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_careSapo', // 48x48 (src/sprites_careSapo.js)
      ESCALA: 2,                // 96 px: más grande que el Tripa (1.75) y que los humanos de 48 (1.5)
      RADIO: 26,                // área opaca ~1141 px (Tripa 795 px, RADIO 20, escala 1.75)
      VIDA: 140,                // Tripa 180, Perrera 110
      VELOCIDAD: 90,            // Tripa 100
      DANO: 8,                  // al tocarlo pega poco: manda el palo
      HUESOS: 8,                // Tripa 10 (siempre los suelta: TIPOS_SIEMPRE)
      PESO: 0,                  // no sale con los enemigos comunes (solo como evento)
      MAXIMO: 1,                // nunca más de uno a la vez
      SOLO_EVENTO: true,        // tampoco como élite ni en el círculo de la tecla T (la T lo trae con su aviso)
      MINIJEFE: true,           // marca para el motor src/minijefes.js y para que Chow chow / Gran danés lo traten como grande
      COMPORTAMIENTO: 'careSapo',
      MASA: 20,                 // los perros chicos casi no lo empujan al chocar (igual que el Tripa)
      MAPAS: ['feria'],
      // Golpes cercanos: si el perro está a menos de esto desde su borde, elige uno al azar
      // (ponderado por su _PESO). La dirección se fija al avisar: moverse lo esquiva.
      CERCA_DISTANCIA: 70,      // desde su borde
      // Bofetada: rápida y débil
      BOFETADA_AVISO_MS: 350, BOFETADA_ALCANCE: 60, BOFETADA_ANGULO: 100, BOFETADA_DANO: 9, BOFETADA_PESO: 5,
      // Patada: arco angosto y largo; si pega, empuja al perro hacia atrás (Inamovible la aguanta)
      PATADA_AVISO_MS: 450, PATADA_ALCANCE: 85, PATADA_ANGULO: 60, PATADA_DANO: 12, PATADA_PESO: 3,
      PATADA_EMPUJE_VELOCIDAD: 420, PATADA_EMPUJE_MS: 180,
      // Porra: aviso largo, arco ancho, la más fuerte
      PORRA_AVISO_MS: 650, PORRA_ALCANCE: 75, PORRA_ANGULO: 120, PORRA_DANO: 18, PORRA_PESO: 2, // Malandra corta 18
      ESPERA_ENTRE_ATAQUES_MS: 1000, // después de cualquier ataque espera esto antes del siguiente
      ATAQUE_MS: 300,           // queda quieto mostrando el golpe
      // Silbato (media distancia): se detiene, onda amarilla de aviso, y los perros dentro del
      // radio quedan asustados: no muerden ni ladran (sí se mueven y hacen sprint)
      SILBATO_CADA_MS: 9000, SILBATO_DISTANCIA_MIN: 100, SILBATO_DISTANCIA_MAX: 380, SILBATO_AVISO_MS: 600,
      SILBATO_RADIO: 260, SILBATO_ASUSTA_MS: 1500, // el Gorro de lana lo acorta (bonusColeccion('gorro', 'MENOS_LENTITUD'))
      // Eructo (cerca): aviso corto y deja una nube verde delante que daña a cada rato
      ERUCTO_CADA_MS: 11000, ERUCTO_DISTANCIA_MAX: 240, ERUCTO_AVISO_MS: 500,
      NUBE_RADIO: 80, NUBE_MS: 2500, NUBE_TICK_MS: 600, NUBE_DANO: 4, NUBE_DISTANCIA: 70,
      // Furia: bajo la mitad de la vida, más rápido y con esperas más cortas
      FURIA_EN: 0.5, FURIA_VELOCIDAD_MULT: 1.2, FURIA_ESPERA_MULT: 0.7, FURIA_TINTE: 0xff8a80
    },

    // --- v0.60: Jefe borracho, mini jefe de la Terminal ---
    // La versión grande del Borracho: zigzag, botellazo y botellas (src/borracho.js) y un eructo
    // con nube (crearNubeGas, src/minijefes.js). Llega como evento: MINIJEFES.jefeBorracho, más
    // abajo; código en src/jefeborracho.js. Números tomados del Borracho (VIDA 70, VEL 65, DANO 15,
    // botellazo y botella = DANO) y del Tripa Seca (VIDA 180, DANO 22). Llevan los multiplicadores
    // de siempre al aparecer (fase de la noche x mapa (Terminal x1.35) x 1.3 de mobs comunes en el
    // daño): aquí van sin multiplicar.
    jefeBorracho: {
      COLOR: 0x2b6a3a,          // no se usa: tiene dibujo propio
      SPRITE: 'nuevo_jefeBorracho', // 64x64 (src/sprites_jefeBorracho.js), el primer dibujo de 64
      ESCALA: 1.75,             // 112 px (El Rey Completo: 48 x 3 = 144 px)
      RADIO: 30,                // área opaca ~1842 px (Tripa 795 px, RADIO 20, escala 1.75)
      VIDA: 150,                // Borracho 70, Tripa 180 (a las 3:00 la fase da x1.41 y la Terminal x1.35: unos 285 efectivos; el Tripa a las 5:00 ~460)
      VELOCIDAD: 60,            // Borracho 65
      DANO: 16,                 // Borracho 15
      HUESOS: 8,                // Care Sapo 8, Tripa 10 (siempre los suelta: TIPOS_SIEMPRE)
      PESO: 0,                  // no sale con los enemigos comunes (solo como evento)
      MAXIMO: 1,                // nunca más de uno a la vez
      SOLO_EVENTO: true,        // tampoco como élite ni en el círculo de la tecla T (la T lo trae con su aviso)
      MINIJEFE: true,           // motor src/minijefes.js; Chow chow / Gran danés lo tratan como grande
      COMPORTAMIENTO: 'jefeBorracho', // propio y SIN BOTELLAS: el Borracho normal sigue por 'zigzag' + BOTELLAS
      MASA: 20,                 // como el Tripa y el Care Sapo
      MAPAS: ['terminal'],
      // Zigzag (moverZigzag de GameScene), como el Borracho
      ZIGZAG_GRADOS: 45, ZIGZAG_CADA_MS: 1600,
      // Botellazo (cerca; golpeBotellazo de src/borracho.js). Borracho: botellazo = DANO 15
      BOTELLAZO_DISTANCIA: 80, BOTELLAZO_AVISO_MS: 300, BOTELLAZO_ESPERA_MS: 1300, BOTELLAZO_DANO: 18,
      // Botella lanzada (lejos; lanzarBotella de src/borracho.js). En furia lanza dos. Borracho: botella = DANO 15
      LANZAR_DISTANCIA_MIN: 140, LANZAR_DISTANCIA_MAX: 340, LANZAR_CADA_MIN_MS: 3500, LANZAR_CADA_MAX_MS: 4500, LANZAR_AVISO_MS: 450,
      BOTELLA_VELOCIDAD: 300, BOTELLA_RADIO: 34, BOTELLA_ERROR: 26, BOTELLA_DANO: 14, VIDRIOS_MS: 2000,
      BOTELLA_ORIGEN_Y: 40,     // de dónde sale la botella (el dibujo es grande; el Borracho usa 18)
      FURIA_SEGUNDA_BOTELLA_MS: 300,       // en furia, la segunda botella sale este rato después...
      FURIA_SEGUNDA_BOTELLA_ERROR_MULT: 2, // ...y con más error (x BOTELLA_ERROR)
      // Eructo: se detiene, avisa y deja una nube verde delante (Care Sapo: radio 80 por 2,5 s)
      ERUCTO_CADA_MS: 9000, ERUCTO_DISTANCIA_MAX: 260, ERUCTO_AVISO_MS: 600,
      NUBE_RADIO: 90, NUBE_MS: 3000, NUBE_TICK_MS: 600, NUBE_DANO: 4, NUBE_DISTANCIA: 80,
      ESPERA_ENTRE_ATAQUES_MS: 900, // después de cualquier ataque espera esto antes del siguiente
      ATAQUE_MS: 300,           // queda quieto mostrando el golpe
      // Furia: bajo la mitad de la vida, más rápido y con esperas más cortas
      FURIA_EN: 0.5, FURIA_VELOCIDAD_MULT: 1.25, FURIA_ESPERA_MULT: 0.7, FURIA_TINTE: 0xff8a80
    },

    // --- v0.61: Gato capo, segundo mini jefe de la noche en los 3 mapas ---
    // El jefe de los gatos: zarpazo, llama a su pandilla de gatos callejeros (ENEMIGOS.gatoCallejero,
    // sin cambios) y un panzazo con onda de choque. Llega como evento: MINIJEFES.gatoCapo, más abajo;
    // código en src/gatocapo.js. Números tomados del Tripa Seca (VIDA 180, VEL 100, DANO 22, brazo 16,
    // estirón 22), del Jefe borracho (VIDA 150) y del Gato callejero (VIDA 14, VEL 150, DANO 4).
    // Llevan los multiplicadores de siempre al aparecer (fase de la noche x mapa (Plaza x1,
    // Terminal x1.35, Feria x1.7) x 1.3 de mobs comunes en el daño): aquí van sin multiplicar.
    gatoCapo: {
      COLOR: 0xe07020,          // no se usa: tiene dibujo propio (naranjo como el Gato callejero)
      SPRITE: 'nuevo_gatoCapo', // 64x64 (src/sprites_gatoCapo.js)
      ESCALA: 1.75,             // 112 px, como el Jefe borracho
      RADIO: 34,                // área opaca ~2618 px (Tripa 795 px, RADIO 20); el dibujo es ancho y panzón
      VIDA: 240,                // Tripa 180, Jefe borracho 150: es el más duro de los mini jefes (a las 7:00 la fase da x1.9: Plaza ~456, Terminal ~616, Feria ~775 efectivos)
      VELOCIDAD: 95,            // Tripa 100
      DANO: 18,                 // Tripa 22
      HUESOS: 12,               // Tripa 10 (siempre los suelta: TIPOS_SIEMPRE)
      PESO: 0,                  // no sale con los enemigos comunes (solo como evento)
      MAXIMO: 1,                // nunca más de uno a la vez
      SOLO_EVENTO: true,        // tampoco como élite ni en el círculo de la tecla T (la T lo trae con su aviso)
      MINIJEFE: true,           // motor src/minijefes.js; Chow chow / Gran danés lo tratan como grande
      COMPORTAMIENTO: 'gatoCapo',
      MASA: 25,                 // más pesado que el Tripa (20): casi no lo mueven al chocar
      MAPAS: ['plaza', 'terminal', 'feria'],
      // Zarpazo (cerca): arco en la dirección fijada al avisar (golpeArco). Brazo del Tripa 16
      ZARPAZO_DISTANCIA: 80, ZARPAZO_AVISO_MS: 350, ZARPAZO_ALCANCE: 85, ZARPAZO_ANGULO: 100, ZARPAZO_DANO: 16, ZARPAZO_ESPERA_MS: 1000,
      // Llamado: gatos callejeros alrededor de él (como el silbato de la Perrera); no si ya hay LLAMADO_MAX_VIVOS
      LLAMADO_CADA_MS: 14000, LLAMADO_PRIMERO_MS: 4000, LLAMADO_AVISO_MS: 700, LLAMADO_TIPO: 'gatoCallejero',
      LLAMADO_CANTIDAD: 3, FURIA_LLAMADO_CANTIDAD: 5, LLAMADO_DISTANCIA: 130, LLAMADO_MAX_VIVOS: 8,
      // Panzazo (cerca-medio): círculo rojo de aviso del tamaño de la onda (su RADIO + PANZAZO_RADIO);
      // daña y empuja hacia afuera. Se esquiva saliendo del círculo o con el sprint. Estirón del Tripa 22
      PANZAZO_CADA_MS: 7500, PANZAZO_DISTANCIA_MAX: 200, PANZAZO_AVISO_MS: 800, PANZAZO_RADIO: 150, PANZAZO_DANO: 20,
      PANZAZO_EMPUJE_VELOCIDAD: 480, PANZAZO_EMPUJE_MS: 220,
      ESPERA_ENTRE_ATAQUES_MS: 900, // después de cualquier ataque espera esto antes del siguiente
      ATAQUE_MS: 300,           // queda quieto mostrando el golpe
      // Furia: bajo la mitad de la vida, más rápido, esperas más cortas y llama más gatos
      FURIA_EN: 0.5, FURIA_VELOCIDAD_MULT: 1.25, FURIA_ESPERA_MULT: 0.7, FURIA_TINTE: 0xff8a80
    }
  },

  // --- Enemigos con dibujo nuevo (SPRITE: 'nuevo_...', src/sprites_nuevos.js) ---
  // El choque sigue usando el RADIO de cada enemigo, no el tamaño del dibujo.
  ENEMIGOS_SPRITE_NUEVO: {
    ESCALA_32: 2,               // dibujos de 32x32 a escala 2 (64 px, igual que los perros jugables)
    ESCALA_48: 1.5,             // dibujos de 48x48 a escala 1.5 (72 px)
    DANO_ANIM_MS: 200,          // cuánto se ve la animación de daño después de un golpe
    MUERTE_MAX_MS: 1500         // por si la animación de muerte no termina: suelta el hueso igual a este tiempo
  },

  // --- Aparición de enemigos ---
  ENEMIGOS_MAXIMOS: 150,        // límite de enemigos a la vez (para que no se ponga lento)
  APARICION_INICIAL_MS: 2000,   // al empezar, aparece 1 enemigo (o 1 manada) cada 2 segundos
  APARICION_MINIMA_MS: 300,     // lo más rápido que pueden llegar a aparecer
  APARICION_ACELERA_MS: 15,     // cada segundo sobrevivido, aparecen esta cantidad de ms antes

  // --- Huesos (experiencia) ---
  HUESO_XP: 1,                  // experiencia que da cada hueso
  HUESO_TAMANO: 8,              // tamaño del cuadradito amarillo
  IMAN_RADIO: 70,               // desde qué distancia los huesos vuelan hacia el perro
  IMAN_VELOCIDAD: 400,          // qué tan rápido vuelan los huesos hacia el perro

  // --- Niveles ---
  XP_NIVEL_INICIAL: 4,          // huesos que pide el primer nivel
  XP_NIVEL_AUMENTO: 3,          // cuántos huesos más pide cada nivel que el anterior

  // --- Instintos (mejoras al subir de nivel) ---
  INSTINTO_NIVEL_MAX: 5,        // nivel máximo de cada instinto

  // "Mordida rápida": cada nivel muerde esta cantidad de ms antes
  MORDIDA_RAPIDA_MS: 120,

  // "Colmillos": daño extra por mordida en cada nivel
  COLMILLOS_DANO: 5,

  // "Patas ligeras": velocidad extra en cada nivel
  PATAS_VELOCIDAD: 25,

  // "Pellejo duro": vida máxima extra y curación en cada nivel
  PELLEJO_VIDA: 20,
  PELLEJO_CURA: 20,

  // "Olfato": alcance extra del imán de huesos en cada nivel
  OLFATO_IMAN: 40,

  // "Ladrido": ataque en círculo alrededor del perro que daña y empuja
  LADRIDO_CADA_MS: 4000,        // cada cuánto ladra en el nivel 1
  LADRIDO_CADA_MENOS_MS: 400,   // cada nivel ladra esta cantidad de ms antes
  LADRIDO_RADIO: 120,           // tamaño del círculo en el nivel 1
  LADRIDO_RADIO_EXTRA: 20,      // círculo más grande en cada nivel
  LADRIDO_DANO: 8,              // daño en el nivel 1
  LADRIDO_DANO_EXTRA: 4,        // daño extra en cada nivel
  LADRIDO_EMPUJE: 350,          // qué tan fuerte empuja a los enemigos
  LADRIDO_EMPUJE_MS: 250,       // cuánto dura el empujón

  // --- v0.24: mejoras de stats (salen como cartas, hasta Nv 5) ---
  // (Velocidad = "Patas ligeras" e imán = "Olfato" ya existían, aquí arriba)
  MEJORAS: {
    ENFRIAMIENTO: 0.06,         // "Lomo ágil": cada nivel, los ataques (todos menos la mordida) esperan 6% menos
    REGENERACION: 0.25,         // "Lengüetazo": cada nivel, te curas esta vida por segundo (Nv 5 = 1,25/s)
    ARMADURA: 0.04,             // "Pelaje grueso": cada nivel, 4% menos daño recibido (Nv 5 = 20%)
    SUERTE: 0.2                 // "Pata de conejo": cada nivel, las rarezas raro, épico y legendario
                                // salen 20% más seguido (Nv 5 = el doble)
  },

  // ---------------------------------------------------------------
  //  ATAQUES: ataques secundarios nuevos y evoluciones de ataque.
  //  Los textos y el código están en src/ataques.js.
  //  Todo se ve en la pausa, pestaña Stats ("Ataques").
  //
  //  Rasguño y Escarbar son instintos (salen como cartas, hasta Nv 5).
  //  Cada número "_EXTRA" o "_MENOS" se suma (o resta) en cada nivel
  //  después del 1.
  // ---------------------------------------------------------------
  ATAQUES: {
    // "Rasguño": zarpazo en abanico hacia el enemigo más cercano
    RASGUNO: {
      CADA_MS: 1800,            // cada cuánto rasguña en el nivel 1
      CADA_MENOS_MS: 150,       // cada nivel rasguña esta cantidad de ms antes
      DANO: 6,                  // daño en el nivel 1...
      DANO_EXTRA: 3,            // ...y daño extra en cada nivel
      ALCANCE: 105,             // qué tan lejos llega el zarpazo (px)
      ALCANCE_EXTRA: 10,
      ANGULO: 90,               // qué tan abierto es el abanico (grados)
      ANGULO_EXTRA: 15
    },

    // "Escarbar": lanza terrones que dañan y frenan a los enemigos
    ESCARBAR: {
      CADA_MS: 2800,            // cada cuánto escarba en el nivel 1
      CADA_MENOS_MS: 250,
      TERRONES: 1,              // terrones por vez en el nivel 1...
      TERRON_CADA_NIVELES: 2,   // ...y 1 terrón más cada 2 niveles (Nv 3 = 2, Nv 5 = 3)
      DANO: 5,                  // daño de cada terrón en el nivel 1...
      DANO_EXTRA: 3,            // ...y daño extra en cada nivel
      VELOCIDAD: 450,           // qué tan rápido vuela el terrón
      ALCANCE: 380,             // a qué distancia busca enemigos
      RADIO: 30,                // tamaño de la zona donde cae (daña y frena a todos los que estén ahí)
      LENTITUD: 0.5,            // cuánto frena (0.5 = los enemigos van a la mitad de velocidad)
      FRENO_MS: 1500,           // cuánto dura el freno en el nivel 1...
      FRENO_EXTRA_MS: 250       // ...y cuánto más en cada nivel
    },

    // ---- v0.24: ataques nuevos (código en src/ataques_nuevos.js) ----

    // Espacios de ataque: cuántos ataques distintos (instintos de ataque, sin contar la
    // mordida) puedes tener a la vez. Con los espacios llenos solo salen cartas para
    // subir los que ya tienes (y las mejoras de stats). 0 = sin límite
    ESPACIOS_MAX: 6,

    // "Patada trasera": golpe corto hacia atrás del perro, con empuje
    PATADA: {
      CADA_MS: 1600,            // cada cuánto patea (si hay alguien atrás o pegado)
      DANO: 9,                  // daño en el nivel 1...
      DANO_EXTRA: 4,            // ...y daño extra en cada nivel
      EMPUJE: 380,              // qué tan fuerte empuja en el nivel 1...
      EMPUJE_EXTRA: 70,         // ...y cuánto más en cada nivel
      EMPUJE_MS: 260,           // cuánto dura el empujón
      ALCANCE: 75,              // qué tan lejos llega la patada (px desde el borde del perro)
      ANGULO: 110               // qué tan abierto es el golpe hacia atrás (grados)
    },

    // "Tirar caca": lanza cacas en arco al enemigo más cercano; al caer deja una mancha
    // que daña y frena (con la misma LENTITUD que Escarbar)
    CACA: {
      CADA_MS: 3200,            // cada cuánto tira
      CACAS: 1,                 // cacas por vez en el nivel 1...
      CACA_CADA_NIVELES: 2,     // ...y 1 caca más cada 2 niveles (Nv 3 = 2, Nv 5 = 3)
      DANO_GOLPE: 8,            // daño al caer en el nivel 1...
      DANO_GOLPE_EXTRA: 3,      // ...y daño extra en cada nivel
      DANO_MANCHA: 3,           // daño de la mancha (cada TICK_MS) en el nivel 1...
      DANO_MANCHA_EXTRA: 1.5,   // ...y daño extra en cada nivel
      TICK_MS: 500,             // cada cuánto daña la mancha a los que la pisan
      FRENO_MS: 2000,           // los que pisan la mancha quedan frenados este rato
      MANCHA_MS: 3000,          // cuánto dura la mancha en el suelo en el nivel 1...
      MANCHA_EXTRA_MS: 600,     // ...y cuánto más en cada nivel
      RADIO: 38,                // tamaño de la mancha (px)
      ALCANCE: 360,             // a qué distancia busca enemigos
      VUELO_MS: 650,            // cuánto demora en caer
      ALTURA: 70                // qué tan alto sube el arco (px)
    },

    // "Meada": deja charcos detrás del perro mientras camina; dañan a los que los pisan
    MEADA: {
      CHARCO_CADA_PX: 55,       // deja un charco cada vez que camina esta distancia
      DANO: 3,                  // daño de cada charco (cada TICK_MS) en el nivel 1...
      DANO_EXTRA: 1.5,          // ...y daño extra en cada nivel
      TICK_MS: 500,             // cada cuánto daña el charco a los que lo pisan
      RADIO: 24,                // tamaño del charco en el nivel 1...
      RADIO_EXTRA: 4,           // ...y cuánto más grande en cada nivel
      DURA_MS: 2200,            // cuánto dura cada charco en el nivel 1...
      DURA_EXTRA_MS: 400,       // ...y cuánto más en cada nivel
      MAX_CHARCOS: 40           // como mucho estos charcos a la vez (para que no se ponga lento)
    },

    // "Ladrido fuerte": distinto del Ladrido (que empuja). Es una onda que daña y
    // ATURDE (deja quietos) a todos los del círculo, sin empujarlos
    LADRIDO_FUERTE: {
      CADA_MS: 5000,            // cada cuánto ladra en el nivel 1...
      CADA_MENOS_MS: 500,       // ...y cuánto antes en cada nivel (Nv 5 = cada 3 s)
      RADIO: 140,               // tamaño del círculo en el nivel 1...
      RADIO_EXTRA: 20,          // ...y cuánto más grande en cada nivel
      DANO: 10,                 // daño en el nivel 1...
      DANO_EXTRA: 5,            // ...y daño extra en cada nivel
      ATURDE_MS: 500            // cuánto quedan aturdidos (0,5 s; el jefe no se aturde, pero recibe el daño)
    },

    // "Hedor": aura de olor siempre activa que daña a los que están dentro
    HEDOR: {
      TICK_MS: 500,             // cada cuánto daña
      RADIO: 70,                // tamaño del aura en el nivel 1...
      RADIO_MULT: 1.15,         // ...y en cada nivel se multiplica por esto (+15%: Nv 5 ≈ 122 px)
      DANO: 2.5,                // daño en el nivel 1 (cada TICK_MS)...
      DANO_MULT: 1.10,          // ...y en cada nivel se multiplica por esto (+10%)
      OPACIDAD: 0.28,           // qué tan visible es la nube (0 = invisible, 1 = tapa todo)
      MOSCAS: 3,                // moscas que vuelan en el nivel 1...
      MOSCAS_EXTRA: 1           // ...y cuántas más en cada nivel
    },

    // EVOLUCIONES: cuando el INSTINTO está en su nivel máximo y tienes el
    // OBJETO en OBJETO_NIVEL (o más), al subir de nivel aparece una carta
    // violeta "EVOLUCIÓN" (v0.66; antes dorada) que transforma el ataque de esa RAZA.
    //  RAZA: id de RAZAS   INSTINTO: id de src/instintos.js   OBJETO: id de OBJETOS
    // Los "DANO" que dicen "× mordida" se multiplican por tu daño de mordida.
    EVOLUCIONES: {
      // Quiltro: "Mordida callejera": la mordida rebota a otros enemigos
      rebote: {
        RAZA: 'quiltro', INSTINTO: 'colmillos', OBJETO: 'caracu', OBJETO_NIVEL: 1,
        REBOTES: 3,             // a cuántos enemigos más salta
        DISTANCIA: 170,         // qué tan lejos puede saltar (px)
        DANO: 0.75              // cada salto hace esta parte del daño del anterior (0.75 = 75%)
      },
      // Pitbull: "Agarre de pitbull": la Mandíbula de hierro sujeta y sacude;
      // al soltarlo, golpe en área
      sacudida: {
        RAZA: 'pitbull', INSTINTO: 'colmillos', OBJETO: 'collar', OBJETO_NIVEL: 1,
        AGARRE_MS: 1200,        // cuánto rato lo tiene sujeto
        SACUDIDA_CADA_MS: 300,  // cada cuánto lo sacude...
        SACUDIDA_DANO: 0.4,     // ...con este daño (× mordida)
        EXPLOSION_RADIO: 110,   // tamaño del golpe en área al soltarlo
        EXPLOSION_DANO: 1.5,    // daño del golpe en área (× mordida)
        EXPLOSION_EMPUJE: 400,  // qué tan fuerte empuja
        ESPERA_MS: 1500         // tiempo mínimo entre un agarre y el siguiente
      },
      // Galgo: "Embestida de galgo": el sprint daña y aparta todo a su paso
      embestida: {
        RAZA: 'galgo', INSTINTO: 'mordidaRapida', OBJETO: 'pelota', OBJETO_NIVEL: 1,
        DANO: 2,                // daño a cada enemigo que atraviesa (× mordida)
        ANCHO: 30,              // qué tan ancho es el golpe (px a cada lado, además del cuerpo)
        EMPUJE: 380,            // qué tan fuerte los tira hacia el lado
        DURACION_EXTRA_MS: 120  // el sprint dura esto más
      },
      // Beagle: "Aullido rastreador": el ladrido marca a los enemigos
      marca: {
        RAZA: 'beagle', INSTINTO: 'ladrido', OBJETO: 'placa', OBJETO_NIVEL: 1,
        MARCA_MS: 4000,         // cuánto dura la marca (mira roja)
        DANO_EXTRA: 0.5,        // los marcados reciben 50% más daño de todo
        RADIO_EXTRA: 30         // el ladrido llega más lejos
      },
      // Shar pei: "Perro mojado": la Sacudida da más de un latigazo, desde donde vayas caminando
      perroMojado: {
        RAZA: 'sharpei', INSTINTO: 'pellejoDuro', OBJETO: 'collar', OBJETO_NIVEL: 1,
        OLAS_EXTRA: 2,          // latigazos después del primero...
        CADA_MS: 320,           // ...cada cuánto...
        DANO: 0.6,              // ...y con qué parte del daño del primero
        ARRUGAS_POR_DERROTA: 2  // arrugas que devuelve cada enemigo que cae con la Sacudida
      }
    }
  },

  // ---------------------------------------------------------------
  //  EL CURAO AL VOLANTE (src/ataques.js): un auto cruza la plaza a toda
  //  velocidad. Antes avisa: borde rojo, bocina, texto y flecha.
  //  Atropella también a los enemigos (¡úsalo a tu favor!).
  //  Tecla de prueba: V
  // ---------------------------------------------------------------
  CURAO: {
    ACTIVO: true,               // false = nunca aparece
    MAPAS: ['plaza', 'feria'],  // v0.64: en la Terminal el peligro de vehículos son los buses. Sin esta clave = en todos, como antes.
    // Qué tan seguido viene en cada fase de la noche (mismo orden que NOCHE.FASES):
    // 0 = no viene, 1 = normal, 2 = el doble de seguido
    // (también se multiplica por DIFICULTAD.EVENTOS del mapa y por MULTIPLICADOR_GLOBAL)
    FRECUENCIA_POR_FASE: [0.6, 1, 1.5, 2], // antes [0, 1, 1.5, 2]: ahora también puede venir en el Anochecer (desde DESDE_SEGUNDOS)
    DESDE_SEGUNDOS: 90,         // nunca viene antes de este segundo (nuevo en v0.19)
    ESPERA_MIN_MS: 20000,       // con frecuencia 1, entre un auto y otro pasan entre 20 s... (antes 40000; v0.19: el doble de seguido)
    ESPERA_MAX_MS: 35000,       // ...y 35 s (al azar). Se divide por la frecuencia (antes 70000)
    // Cuántos autos vienen juntos en cada fase, desde lados distintos: [mínimo, máximo]
    AUTOS_POR_FASE: [[1, 1], [1, 1], [1, 2], [2, 3]], // nuevo en v0.19 (antes siempre 1)
    DESVIO_EXTRA_MAX: 260,      // los autos de más pasan hasta esta distancia del perro (te cierran el paso)
    SEPARACION_AUTOS_MS: 350,   // cuando vienen varios, cada uno sale este rato después del anterior
    AVISO_MS: 2000,             // cuánto antes avisa (igual que antes)
    VELOCIDAD: 1000,            // qué tan rápido va (el Galgo corre 290)
    INCLINACION_GRADOS: 15,     // no entra siempre derecho: se tuerce hasta esto
    DESVIO_MAX: 80,             // pasa a esta distancia (al azar) del lugar donde estabas en el aviso
    ZIGZAG_PROBABILIDAD: 0.5,   // probabilidad de que vaya zigzagueando
    ZIGZAG_AMPLITUD: 45,        // cuánto se va hacia los lados al zigzaguear (px)
    ZIGZAG_CADA_MS: 600,        // cuánto demora cada vaivén
    DANO: 45,                   // daño si te pega (antes 35; v0.19: +30%). Se multiplica por MULTIPLICADOR_GLOBAL
    EMPUJE: 750,                // qué tan fuerte te empuja...
    EMPUJE_MS: 280,             // ...y cuánto dura el empujón
    INVULNERABLE_MS: 1000,      // tiempo sin recibir daño después del atropello
    DANO_ENEMIGOS: 99999,       // daño a los enemigos que atropella (99999 = los mata, también a los élites)
    DANO_JEFE: 200,             // daño a El Rey Completo (jefe) (a él no lo mata)
    GALGO_MARGEN: 8,            // el Galgo es más difícil de atropellar: su zona de choque es 8 px más chica
    GALGO_SPRINT_LISTO: true,   // true = al sonar la bocina, el sprint del Galgo queda listo para esquivar
    BOCINA_VOLUMEN: 0.08        // volumen de la bocina (0 = sin sonido)
  },

  // ---------------------------------------------------------------
  //  LA JAURÍA (nuevo en v0.19, src/ataques.js): una estampida de perros
  //  cruza la pantalla en fila por un carril. Antes avisa: carril amarillo,
  //  texto y flecha. Si te pilla hace mucho daño; para esquivarla hay que
  //  salirse del carril. No daña a los otros enemigos.
  //  Tecla de prueba: E (estampida)
  // ---------------------------------------------------------------
  JAURIA: {
    ACTIVO: true,               // false = nunca aparece
    DESDE_SEGUNDOS: 120,        // nunca viene antes de este segundo
    // Qué tan seguido viene en cada fase (como el curao). Se multiplica por
    // DIFICULTAD.EVENTOS del mapa y por MULTIPLICADOR_GLOBAL
    FRECUENCIA_POR_FASE: [0.7, 1, 1.4, 1.8],
    ESPERA_MIN_MS: 30000,       // con frecuencia 1, entre una jauría y otra pasan entre 30 s...
    ESPERA_MAX_MS: 50000,       // ...y 50 s (al azar)
    AVISO_MS: 1800,             // cuánto antes avisa
    PERROS_POR_FASE: [7, 9, 11, 14], // cuántos perros corren en cada carril
    CARRILES_POR_FASE: [1, 1, 2, 2], // cuántos carriles a la vez (desde lados distintos)
    ANCHO_CARRIL: 120,          // ancho del carril por donde corren (px)
    DESVIO_MAX: 60,             // el carril pasa a esta distancia (al azar) de donde estabas en el aviso
    DESVIO_EXTRA_MAX: 240,      // los carriles extra pasan hasta esta distancia
    VELOCIDAD: 620,             // qué tan rápido corren
    SEPARACION: 46,             // distancia entre un perro y el siguiente en la fila
    DANO: 30,                   // daño si te pillan (una sola vez por jauría). Se multiplica por MULTIPLICADOR_GLOBAL
    EMPUJE: 520,                // qué tan fuerte te empujan...
    EMPUJE_MS: 220,             // ...y cuánto dura el empujón
    INVULNERABLE_MS: 900,       // tiempo sin recibir daño después
    ESPERA_TRAS_CURAO_MS: 4000  // si hay un curao en camino, la jauría espera este rato (para no venir encima)
  },

  // ---------------------------------------------------------------
  //  BUSES EN MOVIMIENTO DE LA TERMINAL (nuevo en v0.64, src/terminal_buses.js):
  //  los buses entran, se estacionan, salen en reversa y se van. Solo andan por
  //  la zona de vehículos (arriba del andén, y < 1560). Si te pillan te hacen
  //  mucho daño y te empujan; a los enemigos también los atropellan.
  //  Sin cartel grande (son constantes): faros, bocina, "pi pi pi" y flecha.
  //  Los recorridos usan los puntos de TM_PLANO (src/terminal_generar.js).
  //  Tecla de prueba: B (un bus loco por el carril más cercano)
  // ---------------------------------------------------------------
  TERMINAL_BUSES: {
    ACTIVO: true,               // false = los buses se quedan estacionados (como en v0.63)
    LLEGADA_MIN_MS: 7000,       // nuevo: los buses son ambiente constante (el curao viene cada 20–35 s)...
    LLEGADA_MAX_MS: 12000,      // ...llega uno cada 7 a 12 s (si hay andén libre)
    PRIMERA_LLEGADA_MS: 2000,   // el primero llega a los 2 s: el mapa está vivo desde el segundo 0 (el curao espera DESDE_SEGUNDOS 90)
    MAX_EN_MOVIMIENTO: 3,       // nunca más de 3 moviéndose a la vez (sin contar el de la tecla B). También vale para las salidas
    PARADO_MIN_MS: 12000,       // un bus estacionado sale después de 12...
    PARADO_MAX_MS: 25000,       // ...a 25 s
    SALIDA_INICIAL_CADA_MS: 7000, // los buses que ya estaban al empezar salen escalonados: este rato más cada uno (igual que LLEGADA_MIN_MS)
    VELOCIDAD: 380,             // entre el sprint del Galgo (290) y la jauría (620)
    VELOCIDAD_LOCO: 560,        // el curao va a 1000; la jauría a 620
    VELOCIDAD_REVERSA: 140,     // la mitad del perro (≈ 280): se alcanza a esquivar
    GIRO_GRADOS_S: 140,         // qué tan rápido gira en las curvas (grados por segundo)
    GIRO_VELOCIDAD_MIN: 0.25,   // en una curva cerrada frena hasta este 25% de su velocidad (así no se sale del carril)
    PROB_LOCO: 0.2,             // de los que llegan, el 20% no para: cruza todo el carril
    ZIGZAG_AMPLITUD: 30,        // el loco zigzaguea: curao 45...
    ZIGZAG_CADA_MS: 700,        // ...y 600
    BUS_ANCHO: 90,              // tm_bus 30 x 80 x ESCALA_PIXEL 3 (igual que el sólido del andén)
    BUS_LARGO: 240,
    DANO: 32,                   // curao 45 (más rápido y sin carril fijo), jauría 30. Se multiplica por MULTIPLICADOR_GLOBAL
    EMPUJE: 700,                // curao 750...
    EMPUJE_MS: 260,             // ...y 280
    INVULNERABLE_MS: 1000,      // igual que el curao
    DANO_ENEMIGOS: 99999,       // igual que el curao: los mata (también a los élites)
    DANO_GRANDES: 200,          // igual que CURAO.DANO_JEFE (Rey, Tripa Seca y mini jefes)
    AVISO_ATROPELLADOS: 3,      // si un bus se lleva a 3 o más, sale el aviso (el curao avisa desde 2)
    BOCINA_DISTANCIA: 520,      // toca la bocina si viene hacia ti a menos de esto...
    BOCINA_CADA_MS: 2500,       // ...como máximo una vez cada esto, por bus
    VIENE_ANCHO: 170,           // "viene hacia ti": pasas a menos de esto de su línea (medio bus 120 + el radio del perro y un margen)
    FLECHA_DISTANCIA: 1800,     // flecha en el borde por los buses que vienen hacia ti a menos de esto (≈ 1,5 pantallas)
    FRENO_MS: 600,              // al estacionarse: cuadro de freno este rato y después quieto
    INTERMITENTE_ANTES_MS: 1200, // antes de salir prende las intermitentes este rato (todavía es pared, no daña)
    INTERMITENTE_CADA_MS: 350,  // parpadeo de las intermitentes (como el aviso del curao, que prende cada ~250-400)
    PIPIPI_CADA_MS: 900,        // en reversa: "pi pi pi" sobre el bus cada esto
    PIPIPI_MS: 800,             // lo que dura cada "pi pi pi" en pantalla (como un textoFlotante corto, 1200)
    AVISO_PRUEBA_MS: 1500,      // tecla B: la flecha avisa este rato antes de que entre (el curao avisa 2000)
    SALIDA_FUERA: 300,          // se va por el borde derecho y desaparece a esta distancia afuera del mapa
    FAROS_DELANTE: [70, 200],   // los 2 puntos de luz de los faros, a esta distancia delante de la trompa (los faros del curao alumbran 200)
    MARGEN_ANIMAR: 200,         // solo cambia cuadros (luces, pi pi pi) de los que están en pantalla + esto (como plaza_vida)
    VUELAN_POOL: 6,             // enemigos volando a la vez (el curao crea uno por atropellado; aquí es un pool fijo)
    PIPIPI_POOL: 4,             // textos "pi pi pi" a la vez (pool fijo)
    ESPERA_DISTANCIA: 300,      // si hay otro bus delante (a menos de esto), espera...
    ESPERA_MAX_MS: 2500,        // ...hasta este rato; después pasa igual ("no respetan nada")
    MAPAS: ['terminal']
  },

  // ---------------------------------------------------------------
  //  MULTITUDES DE LA TERMINAL (nuevo en v0.65, src/terminal_gente.js):
  //  cuando un bus se estaciona, a veces se baja una avalancha de pasajeros que
  //  corre en grupo por un pasillo del hall hacia una salida (o sube gente desde
  //  las escaleras hacia el andén). Te pasan por encima: daño y empujón.
  //  SOLO dañan al perro: los enemigos no reciben nada y la gente los atraviesa.
  //  El modelo es la jauría (JAURIA). Caminos: TM_PLANO.CORREDORES.
  //  Tecla de prueba: H (una multitud por el pasillo más cercano al perro)
  // ---------------------------------------------------------------
  TERMINAL_GENTE: {
    ACTIVO: true,               // false = nunca hay multitudes
    DESDE_SEGUNDOS: 60,         // jauría 120: la gente es parte del mapa, llega antes
    FRECUENCIA_POR_FASE: [0.7, 1, 1.3, 1.6],   // jauría [0.7, 1, 1.4, 1.8]. Se multiplica por DIFICULTAD.EVENTOS del mapa
    ESPERA_MIN_MS: 22000,       // jauría 30000–50000: más seguido, pero pega menos...
    ESPERA_MAX_MS: 38000,
    ESPERA_BUS_MS: 6000,        // cuando toca, espera que se estacione un bus; si no llega en este rato, sube gente desde las escaleras
    REINTENTO_MS: 2500,         // si hay un curao o una jauría avisando (o ya hay MAX_A_LA_VEZ), reintenta en este rato (jauría ESPERA_TRAS_CURAO_MS 4000)
    MAX_A_LA_VEZ: 2,            // jauría CARRILES_POR_FASE máx. 2
    AVISO_MS: 1500,             // jauría 1800
    PERSONAS_POR_FASE: [8, 10, 13, 16],        // jauría PERROS_POR_FASE [7, 9, 11, 14]
    PERSONAS_LIMITADO: 0.6,     // en celular (efectosLimitados) sale este tanto de gente (el óvalo que pega es el mismo; vida usa la mitad de partículas)
    ANCHO: 170,                 // jauría ANCHO_CARRIL 120 (la gente es más ancha); = TM_CORREDOR_ANCHO, con el que se revisó el plano
    LARGO_GRUPO: 260,           // largo del óvalo de gente (≈ 6 jaurieros con SEPARACION 46)
    VELOCIDAD: 150,             // la raza más lenta corre 165: se puede escapar (jauría 620)
    VAIVEN_PX: 8,               // cada persona se mece hacia los lados (como ESQUIVAR_PX de la vida, pero menos)...
    VAIVEN_MS: 520,             // ...con esta vuelta (≈ un ciclo de la anim correr de 4 cuadros)
    ANIM_RAPIDO: 1.7,           // el abuelo no corre: camina rápido (la anim caminar a este tanto de velocidad)
    DESVANECER_PX: 70,          // al llegar al destino se desvanecen en estos px (y aparecen igual al salir del bus)
    DANO: 12,                   // jauría 30: es más lenta y más seguida. Se multiplica por MULTIPLICADOR_GLOBAL
    EMPUJE: 380,                // jauría 520...
    EMPUJE_MS: 220,             // ...y 220
    INVULNERABLE_MS: 800,       // jauría 900
    MAX_SPRITES: 34,            // pool fijo de personas (2 multitudes × 16 + 2 de holgura)
    MARGEN_ANIMAR: 200,         // solo anima a la gente en pantalla + esto (como TERMINAL_BUSES.MARGEN_ANIMAR)
    COLOR_AVISO: 0xffb300,      // franja ámbar (la jauría usa COLOR_JAURIA 0xffa000)
    PROFUNDIDAD: 11,            // encima del perro (10), como los buses en movimiento
    MAPAS: ['terminal']
  },

  // ---------------------------------------------------------------
  //  LA FERIA VIVA (src/feria_vida.js): gente, gatos y palomas, y sus 3 mecánicas:
  //   - CARRETON: se arranca un carretón cargado y baja por un pasillo atropellando a todos.
  //   - TORRES: cajones mal apilados; si pasas al lado se vuelcan y la fruta hace resbalar a todos.
  //   - YAPA: un feriante te tira comida a un punto marcado; llega antes que el gato.
  //  Todo se ubica con mapa.feria (pasillos, puestos y puntos). Dibujos: src/sprites_feria_gente.js.
  //  Tecla de prueba: F (carretón, yapa y torre, por turnos)
  // ---------------------------------------------------------------
  FERIA_VIDA: {
    ACTIVO: true,               // false = la feria vacía, como antes
    SEMILLA: '_feria_vida',     // se suma a MAPA_SEMILLA: feriantes, gatos y torres siempre en los mismos lugares
    MARGEN: 90,                 // px fuera de la pantalla donde todavía se mueven
    REVISAR_MS: 220,            // cada cuánto mira qué puestos entraron a la pantalla

    GENTE: {
      FERIANTES_POOL: 22,       // feriantes dibujados a la vez (solo los de los puestos en pantalla)
      FERIANTES_POOL_MOVIL: 12,
      PROB_ATENDIDO: 0.85,      // parte de los puestos que tiene feriante
      BUSTO: 0.72,              // puestos pegados unos a otros: se ve solo esta parte del feriante, de la cintura para arriba
      CARTEL_AIRE: 22, CARTEL_BORDE: 18, // con cartel, a esta distancia de él y del borde del puesto (px)
      MESON_ABAJO: 60, MESON_ARRIBA: 54, MESON_LADO: 40, // y asoma a esta distancia del borde de la calle (px)
      PIES_DETRAS: 12,          // el feriante se para detrás del mesón: cuántos px de pies tapa el puesto
      PROFUNDIDAD_DETRAS: 1.9,  // detrás del dibujo del puesto (2)
      PROFUNDIDAD: 5,           // debajo de los enemigos (6) y del perro (10)
      CASERAS: 12, CASERAS_MOVIL: 7,
      CARGADORES: 6, CARGADORES_MOVIL: 3,
      GATOS: 9, PALOMAS_GRUPOS: 4, PALOMAS_POR_GRUPO: 5,
      VELOCIDAD: [34, 58],      // caseras (px por segundo)
      VELOCIDAD_CARGADOR: [70, 95],
      PAUSA_MS: [1200, 3800],   // se detienen a mirar
      PROB_PAUSA: 0.5,          // al llegar a donde iban
      TRAMO_PX: [160, 520],     // cuánto caminan antes de decidir de nuevo
      PROB_DOBLAR: 0.4,         // en un cruce, cuántas veces cambian de pasillo
      ESQUIVAR_DIST: 62, ESQUIVAR_PX: 30, ESQUIVAR_VEL: 130, // se corren si pasa el perro o el carretón
      REUBICAR_MS: 1800, REUBICAR_PX: 330, // lejos de la pantalla este rato: vuelven a salir a esta distancia del borde
      PALOMA_ASUSTA: 105, PALOMA_VUELA_MS: 1500
    },

    GLOBOS: {
      MAXIMO: 3, MAXIMO_MOVIL: 2,
      CADA_MS: [900, 2300],     // entre un grito y otro
      DURA_MS: 2300,
      DISTANCIA: [95, 430],     // solo grita quien está a esta distancia del perro (no encima de la pelea)
      LETRA: 13, LETRA_MOVIL: 15,
      PROB_CASERA: 0.25         // parte de los globos que son de las caseras
    },

    CARRETON: {
      ACTIVO: true,
      DESDE_SEGUNDOS: 40,
      FRECUENCIA_POR_FASE: [0.7, 1, 1.25, 1.5], // se multiplica por DIFICULTAD.EVENTOS del mapa
      ESPERA_MIN_MS: 30000, ESPERA_MAX_MS: 48000,
      REINTENTO_MS: 2500,       // si viene un curao o una jauría, espera
      AVISO_MS: 1900,
      VELOCIDAD: 470,           // jauría 620, bus 380
      ARRANQUE_MS: 600,         // parte lento y toma vuelo
      LARGO: 100, ANCHO: 56,    // lo que golpea (en el suelo)
      SALE_A: 640, SIGUE: 900,  // parte a esta distancia del perro y sigue esto más allá (menos si hay algo en el camino)
      SALE_MIN: 380,            // si no hay al menos esto para verlo venir, no sale
      BUSCAR_PX: 320,           // el pasillo tiene que estar a esta distancia del perro
      DANO: 18,                 // × dificultad de DAÑO del mapa × regla del día (curao 45 sin dificultad, jauría 30)
      EMPUJE: 560, EMPUJE_MS: 240, INVULNERABLE_MS: 900,
      DANO_ENEMIGOS: 99999,     // como el curao y los buses
      DANO_GRANDES: 180,        // jefe y mini jefes
      AVISO_ATROPELLADOS: 3,
      COLOR: 0xffb300,
      CORREDOR_ATRAS: 118       // el dueño corre detrás
    },

    TORRES: {
      ACTIVO: true,
      CANTIDAD: 26, SEPARACION: 380,
      LEJOS_INICIO: 170,
      BUSCA_PARED: 90,          // van pegadas a un puesto: hasta cuánto más allá del pasillo se busca uno
      TOCAR_PX: 40,             // el perro la pasa a llevar a esta distancia
      TAMBALEA_MS: 520, CAE_MS: 240,
      CAE_A: 78,                // el centro de la fruta reventada queda a esta distancia, hacia el pasillo
      RADIO_X: 70, RADIO_Y: 46, // tamaño de la mancha
      DURA_MS: 9000,
      REPONE_MS: 40000,         // el feriante la vuelve a armar (cuando no la estás mirando)
      DANO_ENEMIGOS: 14,        // a los que les cae o resbalan (una vez por mancha)
      CAIDO_MS: 1100,           // enemigos en el suelo (élites: la mitad)
      INERCIA_MS: 420,          // al perro le cuesta frenar y doblar; no recibe daño
      IMPULSO: 1.12             // y va un poco más rápido
    },

    YAPA: {
      ACTIVO: true,
      DESDE_SEGUNDOS: 18,
      ESPERA_MS: [22000, 36000],
      GRITO_MS: 1000, VUELO_MS: 750,
      DISTANCIA: [125, 360],    // del perro al punto marcado
      TIEMPO_MS: 6500,          // lo que demora el gato en llegar
      GATO_VELOCIDAD: 150,
      GATO_ASUSTA: 58,          // si te cruzas con el gato, arranca y ganas EXTRA_MS
      EXTRA_MS: 4000,
      RADIO: 34,                // para agarrarla
      CURA: 18,                 // vida (en el desafío "Estómago vacío" no cura)
      HUESOS: 3,
      PROB_GRANDE: 0.16         // yapa grande: además cae un objeto
    },

    AMBIENTE: {
      VAPOR: 10, VAPOR_MS: 2200, VAPOR_SUBE: 46,
      HOJAS: 8, VIENTO: 46,
      AMPOLLETAS: 12, AMPOLLETAS_MOVIL: 5, // luz cálida de los puestos en pantalla (0 = sin ellas)
      AMPOLLETA_ALFA: 0.3, AMPOLLETA_ESCALA: 3.4, AMPOLLETA_COLOR: 0xffb45c,
      PROB_PARPADEA: 0.3,       // parte de las ampolletas que falla
      FAROLES_QUE_PARPADEAN: 3, FAROL_CADA_MS: 14000, // fallan un rato corto cada tanto (seguido molestaría a la vista)
      PARPADEO: [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1], PARPADEO_MS: 110
    },

    // Sonidos (mismo formato que SONIDOS.EFECTOS)
    SONIDOS: {
      feriaCampana: { VOL: 0.5, ESPERA: 300, IMPORTANTE: true, NOTAS: [
        { tipo: 'triangulo', de: 1180, a: 1160, dura: 0.16, vol: 0.6 }, { tipo: 'triangulo', de: 1180, a: 1160, dura: 0.16, inicio: 0.2, vol: 0.6 },
        { tipo: 'triangulo', de: 1180, a: 1150, dura: 0.4, inicio: 0.4, vol: 0.6 }] },
      feriaRuedas: { VOL: 0.35, ESPERA: 90, VARIACION: 0.2, NOTAS: [
        { tipo: 'ruido', dura: 0.09, vol: 0.8, filtro: 0.85 }, { tipo: 'cuadrada', de: 95, a: 60, dura: 0.06, vol: 0.35, filtro: 0.6 }] },
      feriaCruje: { VOL: 0.4, ESPERA: 200, NOTAS: [
        { tipo: 'sierra', de: 170, a: 240, dura: 0.12, vol: 0.4, filtro: 0.6 }, { tipo: 'sierra', de: 230, a: 150, dura: 0.16, inicio: 0.16, vol: 0.4, filtro: 0.6 }] },
      feriaVuelco: { VOL: 0.65, ESPERA: 150, VARIACION: 0.1, NOTAS: [
        { tipo: 'ruido', dura: 0.22, vol: 0.9, filtro: 0.55 }, { tipo: 'triangulo', de: 200, a: 60, dura: 0.14, vol: 0.8 },
        { tipo: 'triangulo', de: 320, a: 120, dura: 0.08, inicio: 0.12, vol: 0.5 }, { tipo: 'triangulo', de: 260, a: 110, dura: 0.08, inicio: 0.2, vol: 0.4 }] },
      feriaResbala: { VOL: 0.35, ESPERA: 160, VARIACION: 0.1, NOTAS: [{ tipo: 'seno', de: 420, a: 1150, dura: 0.16, vol: 0.6 }] },
      feriaYapa: { VOL: 0.5, ESPERA: 200, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 587, dura: 0.09, vol: 0.3, filtro: 0.4 }, { tipo: 'cuadrada', de: 880, dura: 0.2, inicio: 0.09, vol: 0.3, filtro: 0.4 }] },
      feriaMiau: { VOL: 0.4, ESPERA: 400, NOTAS: [
        { tipo: 'sierra', de: 520, a: 820, dura: 0.12, vol: 0.35, filtro: 0.65 }, { tipo: 'sierra', de: 820, a: 430, dura: 0.24, inicio: 0.1, vol: 0.35, filtro: 0.65 }] }
    },

    // Lo que gritan. Una frase corta por globo (máximo unas 30 letras)
    FRASES: {
      verduras: ['¡La papa, casera, la papa!', '¡Lechuga fresca, no como el ex!', '¡Cilantro de yapa!', '¡Tomate firme como suegra!', '¡Zapallo por tajada!'],
      frutas: ['¡Sandía calá, casera!', '¡Dulce la naranja, amargo yo!', '¡Palta pa\' la once!', '¡Dos kilos y me voy!', '¡Pruebe la uva, casera!'],
      pescado: ['¡Fresquita la merluza!', '¡Pescao que todavía pestañea!', '¡El gato sabe, casera!', '¡Se va la reineta!'],
      huevos: ['¡Huevos de campo, con diploma!', '¡La bandeja, la bandeja!', '¡Cuidao, que son de huevo!'],
      flores: ['¡Flores pa\' la suegra!', '¿Se le olvidó el aniversario?', '¡Claveles, casero!'],
      ropa: ['¡Todo a luca!', '¡Medio uso, casi limpio!', '¡Se lo prueba en la casa!', '¡Le queda pintao!'],
      cachureos: ['¡Funciona, le falta un cable!', '¡Control sin tele, baratito!', '¡Antigüedad de ayer!', '¡Es original, casi!'],
      comida: ['¡Sopaipilla con pebre!', '¡Mote con huesillo!', '¡La última y nos vamos!', '¡Calentito, casero!'],
      quesos: ['¡Queso de campo!', '¡Pruebe sin compromiso!', '¡Quesillo, casera!'],
      abarrotes: ['¡Porotos, lentejas y paciencia!', '¡Cochayuyo fresquito!', '¡Merkén del que pica!'],
      casera: ['¿A cuánto el kilo?', '¡Muy caro, casero!', '¿Y la yapa?', '¿Está madura la palta?', '¡A la vuelta le compro!'],
      perroCerca: ['¡Sale, perrito!', '¡Ese perro ya me conoce!', '¡Hola, lomito!', '¡Con la longaniza no!'],
      yapa: ['¡Yapa pa\'l lomito!', '¡Toma, perrito!', '¡La yapa, la yapa!'],
      gatoGana: ['¡Se la llevó el gato!'],
      corredor: ['¡CUIDAOOO!', '¡PERMISOOO!', '¡SIN FRENOS!'],
      vuelco: ['¡Mis cajones!', '¡Eso lo paga usted!', '¡La fruta, casero, la fruta!'],
      escenario: ['¡Otra, otra!', '¡Esa cueca es mía!']
    }
  },

  // ---------------------------------------------------------------
  //  EL TRIPA SECA (nuevo en v0.33, src/tripaseca.js): mini jefe que llega
  //  una vez por noche como evento (como el curao y la jauría), con aviso.
  //  Sus números de pelea están en ENEMIGOS.tripaseca.
  //  Tecla de prueba: T (junto con un enemigo de cada tipo)
  // ---------------------------------------------------------------
  TRIPA_SECA: {
    ACTIVO: true,               // false = nunca aparece
    DESDE_SEGUNDOS: 300,        // llega cerca de los 5:00 de partida (el reloj marca 02:00)...
    VARIACION_SEGUNDOS: 20,     // ...entre 5:00 y 5:20, al azar
    VECES_POR_NOCHE: 1,         // cuántas veces llega por noche
    AVISO_MS: 2500,             // cuánto se ve el aviso antes de que aparezca
    MAPAS: ['plaza', 'terminal', 'feria'] // todos los mapas (si se agrega uno nuevo, súmalo aquí)
  },

  // ---------------------------------------------------------------
  //  MINI JEFES (nuevo en v0.59, src/minijefes.js): motor genérico de los
  //  mini jefes que llegan como evento de la noche (con aviso y barra de vida).
  //  Una clave por mini jefe (el id es el de CONFIG.ENEMIGOS); sus números de
  //  pelea están en ENEMIGOS.<id>. El Tripa Seca NO usa este motor (TRIPA_SECA,
  //  arriba), pero nunca llegan dos mini jefes a la vez (ni encima de él).
  //  Tecla de prueba: T (trae los del mapa actual, con su aviso)
  // ---------------------------------------------------------------
  MINIJEFES: {
    ACTIVO: true,             // false = ningún mini jefe nuevo aparece (El Tripa Seca se maneja aparte en TRIPA_SECA)
    REINTENTO_MS: 2500,       // si no puede llegar (otro evento o mini jefe), reintenta a este rato
    careSapo: {
      DESDE_SEGUNDOS: 150,    // desde las 2:30...
      VARIACION_SEGUNDOS: 20, // ...hasta las 2:50, al azar (la Perrera sale 3:30 y el Malandra 3:00 en la Feria)
      HASTA_SEGUNDOS: 420,    // si no pudo llegar antes de las 7:00, ya no viene esa noche
      VECES_POR_NOCHE: 1,     // cuántas veces llega por noche
      AVISO_MS: 2500,         // cuánto se ve el aviso antes de que aparezca
      NOMBRE: 'Care Sapo',    // en la barra de vida
      TEXTO_AVISO: 'Se oye un silbato...',
      COLOR: '#a5d6a7',       // del aviso y del nombre en la barra
      MAPAS: ['feria']
    },
    jefeBorracho: {           // v0.60 (src/jefeborracho.js)
      DESDE_SEGUNDOS: 180,    // desde las 3:00...
      VARIACION_SEGUNDOS: 15, // ...hasta las 3:15, al azar (antes de la Perrera 3:30 y del Tripa 5:00; en la
                              // Terminal ya están el Cuidador de autos (auxiliar) 1:40 y el Limpiavidrios 1:50)
      HASTA_SEGUNDOS: 420,    // si no pudo llegar antes de las 7:00, ya no viene esa noche
      VECES_POR_NOCHE: 1,
      AVISO_MS: 2500,
      NOMBRE: 'Jefe borracho',
      TEXTO_AVISO: 'Viene tambaleándose el Jefe borracho...',
      COLOR: '#c5e1a5',
      MAPAS: ['terminal']
    },
    gatoCapo: {               // v0.61 (src/gatocapo.js)
      DESDE_SEGUNDOS: 420,    // desde las 7:00...
      VARIACION_SEGUNDOS: 20, // ...hasta las 7:20, al azar (después del Tripa Seca, que llega 5:00-5:20;
                              // si él o cualquier otro mini jefe sigue vivo, el motor espera)
      HASTA_SEGUNDOS: 510,    // si no pudo llegar antes de las 8:30, ya no viene (para no cruzarse con El Rey Completo del minuto 9)
      VECES_POR_NOCHE: 1,
      AVISO_MS: 2500,
      NOMBRE: 'Gato capo',
      TEXTO_AVISO: 'Se oye un maullido muy gordo...',
      COLOR: '#ffb74d',
      MAPAS: ['plaza', 'terminal', 'feria']
    }
  },

  // ---------------------------------------------------------------
  //  OBJETOS
  //  Caen a veces de los enemigos (además de los huesos). Pasa encima
  //  para recogerlos. Los nombres, frases y dibujos están en src/objetos.js
  // ---------------------------------------------------------------
  OBJETO_PROBABILIDAD: 0.021,   // probabilidad de que un enemigo suelte objeto (0.021 = 2,1 de cada 100)
                                // (antes 0.03; v0.19: -30%)
  OBJETO_NIVEL_MAX: 3,          // nivel máximo de cada objeto
  INVENTARIO_MAX: 6,            // cuántos objetos distintos puedes llevar
  OBJETO_RECOGER: 22,           // qué tan cerca tienes que pasar para recogerlo (se suma al RADIO del perro)

  // Rarezas: PESO = qué tan seguido sale comparado con las demás
  //          (70 de 100 veces común, 22 raro, 7 épico, 1 legendario)
  //          SUBE = cuántos niveles sube el objeto ('max' = directo al máximo)
  //          CURA_TODO = true para que además cure toda la vida
  RAREZAS: {
    comun:      { PESO: 70, SUBE: 1 },
    raro:       { PESO: 22, SUBE: 2 },
    epico:      { PESO: 7,  SUBE: 'max' },
    legendario: { PESO: 1,  SUBE: 'max', CURA_TODO: true }
  },

  // Qué hace cada objeto POR CADA NIVEL (nivel 3 = 3 veces esto)
  OBJETOS: {
    collar:  { MENOS_DANO: 0.1 },             // Collar viejo: 10% menos daño recibido por nivel
    pelota:  { VELOCIDAD: 20 },               // Pelota mordida: velocidad extra por nivel
    caracu:  { CURA: 1, CADA_MS: 2500 },      // Hueso de caracú: vida que recupera por nivel, cada este tiempo
    placa:   { XP_EXTRA: 0.25 },              // Placa: 25% más experiencia por hueso por nivel
    frazada: { VIDA: 20 }                     // Frazada: vida máxima extra por nivel (y te cura lo mismo)
  },

  // ---------------------------------------------------------------
  //  FUSIONES (instinto en nivel 5 + su objeto en nivel 3)
  //  Qué combinación desbloquea cada una está en src/objetos.js
  // ---------------------------------------------------------------
  FUSIONES: {
    // Frenesí (Mordida rápida + Collar viejo)
    frenesi: {
      MORDIDA_MULTIPLICADOR: 0.5, // el tiempo entre mordidas se multiplica por esto (0.5 = el doble de rápido)
      OBJETIVOS: 2                // a cuántos enemigos muerde a la vez
    },
    // Aullido (Ladrido + Placa de identificación)
    aullido: {
      RADIO_EXTRA: 80,            // círculo del ladrido más grande
      HUIR_MS: 2000               // cuánto rato huyen los enemigos alcanzados
    },
    // Estampida (Patas ligeras + Pelota mordida)
    estampida: {
      HUELLA_CADA_MS: 90,         // cada cuánto deja una huella mientras corre
      HUELLA_DURA_MS: 1500,       // cuánto dura cada huella en el suelo
      HUELLA_RADIO: 22,           // tamaño de la zona que daña de cada huella
      DANO: 6,                    // daño que hacen las huellas...
      GOLPE_CADA_MS: 350          // ...cada este tiempo, a los enemigos que las pisan
    },
    // Cuero de calle (Pellejo duro + Frazada)
    cuero: {
      MULTIPLICADOR: 0.5,         // daño recibido mientras está activo (0.5 = la mitad)
      DURACION_MS: 3000           // cuánto dura después de cada golpe
    }
  },

  // ---------------------------------------------------------------
  //  ENEMIGO ÉLITE: versión grande de un enemigo, con borde dorado
  // ---------------------------------------------------------------
  ELITE_CADA_SEGUNDOS: 60,      // cada cuánto aparece uno (60 = cada minuto)
  ELITE_TAMANO: 1.7,            // cuánto más grande es (dibujo y choque)
  ELITE_VIDA: 10,               // su vida es la del enemigo normal por este número
  ELITE_HUESOS: 3,              // suelta los huesos del enemigo normal por este número
  ELITE_RAREZA_MINIMA: 'raro',  // siempre suelta un objeto de esta rareza o mejor

  // ---------------------------------------------------------------
  //  SINERGIAS: bonus extra por tener dos cosas juntas.
  //  Qué cosas pide cada una (y sus nombres) está en src/sinergias.js
  //  Cada número es el bonus: 0.1 = 10% más, 0.2 = 20% más.
  //  Bonus que existen: VELOCIDAD, DANO (de mordida), REGENERACION
  //  (la regeneración es la curación con el tiempo: el poder Calle del
  //  Quiltro y el Hueso de caracú; la comida y la pileta no cambian)
  // ---------------------------------------------------------------
  SINERGIA_NIVEL_MINIMO: 1,     // nivel que necesita cada cosa para que cuente (1 = basta con tenerla)
  SINERGIAS: {
    // Callejero veterano (Pellejo duro + Hueso de caracú)
    callejero: { REGENERACION: 0.2 },  // te curas 20% más rápido
    // Cazador (Colmillos + Olfato)
    cazador:   { DANO: 0.1 },          // 10% más daño de mordida
    // Veloz (Patas ligeras + Pelota mordida)
    veloz:     { VELOCIDAD: 0.1 }      // 10% más rápido
  },

  // ---------------------------------------------------------------
  //  ZONAS ESPECIALES: círculos que aparecen un rato en el mapa, con
  //  borde de color y un ícono. Sus nombres, colores, íconos y qué
  //  hacen están en src/zonas.js
  //  Nunca aparecen encima de la pileta ni encima del perro.
  // ---------------------------------------------------------------
  ZONAS_PRIMERA_MS: 30000,      // a qué momento de la partida aparece la primera (30000 = 0:30)
  ZONAS_CADA_MS: 20000,         // después, cada cuánto aparece una nueva
  ZONAS_MAXIMAS: 3,             // máximo de zonas en el mapa a la vez
  ZONA_DURACION_MS: 25000,      // cuánto dura cada zona antes de desaparecer
  ZONA_PARPADEO_MS: 4000,       // los últimos 4 segundos parpadea para avisar que se va
  ZONA_DISTANCIA_MIN: 250,      // qué tan cerca del perro puede aparecer (desde el centro de la zona)...
  ZONA_DISTANCIA_MAX: 650,      // ...y qué tan lejos
  ZONA_MARGEN: 40,              // espacio libre mínimo entre el borde de la zona y la pileta o el perro

  // Cada zona:
  //  RADIO: tamaño del círculo
  //  PESO: qué tan seguido aparece comparada con las demás (1 = rara)
  ZONAS: {
    // Zona de miedo (morada): el perro no puede atacar (ni morder ni ladrar)
    miedo:   { RADIO: 140, PESO: 3 },
    // Zona peligrosa (roja): el daño que recibe el perro se multiplica por esto
    peligro: { RADIO: 150, PESO: 3, DANO_MULTIPLICADOR: 2 },
    // Barro (naranja): el perro y los enemigos se mueven más lento (0.4 = 40% más lento)
    barro:   { RADIO: 160, PESO: 3, LENTITUD: 0.4 },
    // Zona segura (celeste, rara): no recibe daño, pero tampoco recoge huesos (no gana experiencia)
    segura:  { RADIO: 110, PESO: 1 },
    // Zona de curación (verde, nueva en v0.50): cura CURA de vida cada CURA_CADA_MS. Solo sale en La Plaza (src/zonas_arte.js)
    curacion: { RADIO: 120, PESO: 1, CURA: 2, CURA_CADA_MS: 1000 }
  },

  // ---------------------------------------------------------------
  //  MINI DESAFÍOS: cada cierto tiempo aparece uno con un aviso arriba
  //  y una cuenta regresiva. Si lo cumples ganas una recompensa; si
  //  fallas no pasa nada. Sus nombres y frases están en src/desafios.js
  //  (no aparecen mientras el jefe está vivo ni al amanecer)
  // ---------------------------------------------------------------
  DESAFIO_PRIMERO_MS: 60000,    // a qué momento de la partida llega el primero (60000 = 1:00)
  DESAFIO_CADA_MS: 60000,       // tiempo de descanso entre que termina uno y empieza el siguiente

  // Recompensa al cumplirlo: un objeto (raro o mejor) o mucha experiencia
  DESAFIO_OBJETO_PROBABILIDAD: 0.5, // probabilidad de que sea objeto (0.5 = la mitad de las veces; si no, experiencia)
  DESAFIO_RAREZA_MINIMA: 'raro',    // el objeto es de esta rareza o mejor
  DESAFIO_XP: 40,                   // experiencia que da (40 huesos de golpe)

  // Cada desafío:
  //  PESO: qué tan seguido sale comparado con los demás
  //  TIEMPO_MS: la cuenta regresiva (tiempo para cumplirlo)
  DESAFIOS: {
    // Búsqueda: encontrar cosas perdidas repartidas en el mapa (con flechas en el borde de la pantalla)
    busqueda: {
      PESO: 1,
      TIEMPO_MS: 60000,
      OBJETOS: 3,               // cuántas cosas hay que encontrar
      DISTANCIA_MIN: 500,       // qué tan lejos del perro aparecen...
      DISTANCIA_MAX: 1100,      // ...como máximo
      RECOGER: 30               // qué tan cerca hay que pasar para recogerlas (se suma al RADIO del perro)
    },
    // Aguanta: quedarse dentro de una zona marcada mientras llegan más enemigos
    aguanta: {
      PESO: 1,
      TIEMPO_MS: 50000,         // tiempo total para lograrlo
      DENTRO_MS: 30000,         // tiempo que hay que estar dentro de la zona (se suma solo mientras estás dentro)
      RADIO: 170,               // tamaño de la zona marcada
      DISTANCIA: 320,           // a qué distancia del perro aparece la zona
      APARICION: 0.5            // mientras dura, el tiempo entre enemigos se multiplica por esto (0.5 = el doble de enemigos)
    },
    // Cacería: derrotar muchos enemigos rápido
    caceria: {
      PESO: 1,
      TIEMPO_MS: 45000,
      ENEMIGOS: 30              // cuántos hay que derrotar
    },
    // Sin morder: sobrevivir sin atacar (la mordida y el ladrido se apagan solos)
    sinMorder: {
      PESO: 1,
      TIEMPO_MS: 20000
    }
  },

  // ---------------------------------------------------------------
  //  ULTRA RAROS: la rareza más difícil (brillo arcoíris). No son
  //  objetos del inventario: son COLECCIONABLES que se guardan en el
  //  navegador para siempre y dan un bonus permanente en todas las
  //  partidas, con cualquier raza. Sus nombres, frases y dibujos están
  //  en src/coleccionables.js
  // ---------------------------------------------------------------
  ULTRA_PROBABILIDAD_ENEMIGO: 0.00025, // enemigo normal: 2,5 de cada 10.000 sueltan uno (antes 0.0005; v0.19: la mitad)
  ULTRA_PROBABILIDAD_ELITE: 0.02,     // élite: 2 de cada 100 (antes 0.04; v0.19: la mitad)
  ULTRA_PROBABILIDAD_JEFE: 0.175,     // El Rey Completo (jefe): 17,5 de cada 100 (antes 0.35; v0.19: la mitad)
  ULTRA_DESAFIOS: ['aguanta', 'caceria'], // estos desafíos SIEMPRE dan un ultra raro al cumplirlos
                                          // (además de su recompensa normal). Ids de DESAFIOS
  ULTRA_RECOGER: 24,                  // qué tan cerca tienes que pasar para recogerlo (se suma al RADIO del perro)

  // Copias que pide cada nivel del coleccionable (del 1 al 5):
  // 1 copia para el nivel 1, 2 más para el 2, 3 más para el 3, 5 más para el 4 y 8 más para el 5.
  // Si agregas o quitas números, cambia la cantidad de niveles.
  COLECCION_COPIAS: [1, 2, 3, 5, 8],
  COLECCION_GUARDADO: 'lomitoSurvivor_coleccion', // nombre del guardado en el navegador (no lo cambies o se "pierde" el progreso)

  // Qué da cada coleccionable POR CADA NIVEL (nivel 3 = 3 veces esto).
  // 0.1 = 10%
  COLECCIONABLES: {
    // Chalequito reflectante: los enemigos aparecen más lejos (px) y las embestidas
    // (Drogadicto y Jefe) te hacen menos daño
    chalequito: { APARECE_LEJOS: 40, MENOS_DANO_EMBESTIDA: 0.1 },
    // Sweater tejido a mano: vida máxima extra, y recupera 1 de vida cada
    // (CURA_CADA_MS / nivel): nivel 1 = cada 6 s, nivel 5 = cada 1,2 s
    sweater: { VIDA: 10, CURA_CADA_MS: 6000 },
    // Peluche de zombie: compañero que da vueltas alrededor del perro.
    //  DANO: daño por nivel al tocar a un enemigo   GOLPE_CADA_MS: cada cuánto puede golpear al mismo enemigo
    //  ORBITA_RADIO: qué tan lejos del perro gira   VUELTA_MS: cuánto demora una vuelta   RADIO: su tamaño de choque
    peluche: { DANO: 4, GOLPE_CADA_MS: 500, ORBITA_RADIO: 70, VUELTA_MS: 2200, RADIO: 14 },
    // Mantita cuadrillé: la Zona segura cura 1 de vida cada (SEGURA_CURA_CADA_MS / nivel)
    // y la pileta cura más rápido (0.2 = 20% más rápido por nivel)
    mantita: { SEGURA_CURA_CADA_MS: 1500, PILETA_RAPIDEZ: 0.2 },
    // Capa de superhéroe: más velocidad y el poder (Sprint o Mandíbula) se recarga más rápido
    capa: { VELOCIDAD: 0.03, RECARGA: 0.08 },
    // Antifaz: probabilidad de esquivar un golpe (0.03 = 3 de cada 100)
    antifaz: { ESQUIVAR: 0.03 },
    // Collar antipulgas: menos daño de estos enemigos (ids de ENEMIGOS)
    antipulgas: { MENOS_DANO: 0.08, TIPOS: ['manada', 'rival'] },
    // Lentes: más alcance de mordida y del imán de huesos (px)
    lentes: { ALCANCE: 6, IMAN: 15 },
    // Zapatilla perdida: la comida cura esta vida extra
    zapatilla: { COMIDA_CURA: 3 },
    // Pañuelo rojo: probabilidad de mordida crítica (hace el doble de daño)
    panuelo: { CRITICO: 0.04 },
    // Cascabel: más experiencia por hueso
    cascabel: { XP_EXTRA: 0.06 },
    // Gorro de lana: el barro te frena menos y la red de la Perrera te deja atrapado menos rato
    gorro: { MENOS_LENTITUD: 0.15 },

    // --- Solo en la Terminal de buses ---
    // Boleto de micro: el curao al volante te hace menos daño (0.1 = 10% menos por nivel)
    boleto: { MENOS_DANO_CURAO: 0.1 },
    // Jockey del cuidador: los huesos vuelan más rápido hacia ti (0.1 = 10% más rápido por nivel)
    jockey: { IMAN_RAPIDEZ: 0.1 },

    // --- Solo en la Feria libre ---
    // La yapa: probabilidad de que cada enemigo suelte 1 hueso extra (0.04 = 4 de cada 100 por nivel)
    yapa: { HUESO_EXTRA: 0.04 },
    // Carro de feria: la comida aparece más seguido (0.08 = 8% más seguido por nivel)
    carro: { COMIDA_RAPIDEZ: 0.08 }
  },

  // ---------------------------------------------------------------
  //  LA NOCHE (meta de la partida). El código está en src/noche.js
  //  Ganas si llegas a la HORA_FIN y El Rey Completo (jefe) está derrotado.
  // ---------------------------------------------------------------
  NOCHE: {
    DURACION_MINUTOS: 10,       // cuánto dura la noche de verdad (10 = 10 minutos jugando)
    HORA_INICIO: 22,            // hora que marca el reloj al empezar (22 = 22:00)
    HORA_FIN: 6,                // hora del amanecer (6 = 06:00)

    // La oscuridad baja poco a poco al acercarse el amanecer
    ACLARA_DESDE: 0.5,          // desde qué parte de la noche empieza a aclarar (0.5 = desde la mitad)
    OSCURIDAD_AL_FINAL: 0.35,   // qué tan oscuro queda justo antes del amanecer (OSCURIDAD normal es 0.7)

    // Amanecer: cuando ganas, el cielo se aclara y los enemigos huyen
    AMANECER_MS: 5000,          // cuánto dura el amanecer antes de la pantalla de victoria
    AMANECER_LUZ: 0.2,          // cuánta luz anaranjada se ve al amanecer (0 = nada, 1 = todo naranjo)

    // Fases: al llegar cada HORA aparece un aviso grande y la dificultad sube.
    // (las horas se reparten solas en la duración: con 10 minutos, cada 2 horas = 2,5 minutos)
    //  APARICION: el tiempo entre enemigos se multiplica por esto (0.7 = salen más seguido)
    //  VIDA: la vida de los enemigos nuevos se multiplica por esto (1.5 = 50% más vida)
    //  VELOCIDAD: la velocidad de los enemigos nuevos se multiplica por esto
    //  DANO: el daño que hacen los enemigos nuevos se multiplica por esto (nuevo en v0.19)
    //  v0.19: curva más dura. La 1ª fase (0:00 a 2:30) queda igual que antes; al final
    //  de la noche los enemigos hacen +60% de daño y tienen +40% de vida comparado con v0.18.
    //  También salen más seguido en la 2ª mitad de la noche (+40% de enemigos).
    //  Valores anteriores (v0.18): APARICION 1 / 0.85 / 0.7 / 0.6 · VIDA 1 / 1.25 / 1.5 / 1.8 · sin DANO (= 1)
    FASES: [
      { HORA: 22, NOMBRE: 'Anochecer',      APARICION: 1,    VIDA: 1,    VELOCIDAD: 1,    DANO: 1 },
      { HORA: 0,  NOMBRE: 'Medianoche',     APARICION: 0.85, VIDA: 1.41, VELOCIDAD: 1.05, DANO: 1.2 },  // VIDA antes 1.25 (+13%)
      { HORA: 2,  NOMBRE: 'Madrugada',      APARICION: 0.5,  VIDA: 1.9,  VELOCIDAD: 1.1,  DANO: 1.4 },  // APARICION antes 0.7 (÷1.4), VIDA antes 1.5 (+27%)
      { HORA: 4,  NOMBRE: 'Antes del alba', APARICION: 0.43, VIDA: 2.52, VELOCIDAD: 1.15, DANO: 1.6 }   // APARICION antes 0.6 (÷1.4), VIDA antes 1.8 (+40%)
    ]
  },

  // ---------------------------------------------------------------
  //  JEFE FINAL: "El Rey Completo". Su dibujo y ataques están en src/jefe.js
  // ---------------------------------------------------------------
  JEFE: {
    MINUTO: 9,                  // a qué minuto de la noche aparece
    VIDA: 3000,                 // vida total (la barra grande de arriba)
    RADIO: 46,                  // tamaño de su zona de choque (v0.52: 42 -> 46, para el dibujo nuevo)
    TAMANO: 2,                  // (v0.52: ya no se usa; el dibujo nuevo va a escala fija 3, ESCALA_JEFE en src/jefe.js)
    VELOCIDAD: 90,              // velocidad caminando
    DANO: 20,                   // daño al tocarte
    HUESOS: 40,                 // huesos que suelta al morir
    OBJETO_RAREZA: 'epico',     // suelta un objeto de esta rareza o mejor
    APARICION_MIENTRAS: 1.5,    // mientras está vivo, el tiempo entre enemigos normales se multiplica por esto (1.5 = salen menos)
    ATAQUE_CADA_MS: 4000,       // tiempo caminando entre un ataque y el siguiente

    // Furia: al bajar a esta parte de su vida se pone más rápido
    FURIA_EN: 0.5,              // 0.5 = a la mitad de la vida
    FURIA_VELOCIDAD: 140,       // velocidad caminando en furia
    FURIA_ATAQUE_CADA_MS: 2500, // tiempo entre ataques en furia

    // Ataque 1: embestida en línea recta (antes avisa con una franja roja)
    EMBESTIDA_AVISO_MS: 1000,   // tiempo quieto avisando antes de embestir
    EMBESTIDA_VELOCIDAD: 650,   // velocidad de la embestida
    EMBESTIDA_MS: 700,          // cuánto dura la embestida
    EMBESTIDA_DANO: 30,         // daño si te alcanza embistiendo
    EMBESTIDA_DESCANSO_MS: 900, // tiempo quieto (cansado) después de embestir

    // Ataque 2: aullido que llama a una manada (antes avisa con anillos)
    AULLIDO_AVISO_MS: 1200,     // tiempo quieto avisando antes de aullar
    AULLIDO_MANADA: 6,          // cuántos perritos de manada llegan
    FURIA_AULLIDO_MANADA: 9,    // cuántos llegan en furia
    AULLIDO_DISTANCIA: 180,     // a qué distancia del jefe aparecen

    FURIA_AVISO: 0.7            // en furia, los avisos duran esto (0.7 = 70% del tiempo normal)
  },

  // ---------------------------------------------------------------
  //  HUESITOS: la moneda del juego. Durante la partida se juntan
  //  "huesitos de la partida" (se ven arriba a la izquierda). Al terminar
  //  (muerte o amanecer) se suman al total guardado en el navegador.
  //  El código está en src/huesitos.js
  // ---------------------------------------------------------------
  HUESITOS: {
    POR_MINUTO: 3,              // huesitos por cada minuto entero sobrevivido
    POR_NIVEL: 1,               // huesitos por cada nivel subido (el nivel 1 no cuenta)
    ENEMIGOS_POR_HUESITO: 10,   // 1 huesito por cada 10 enemigos derrotados
    POR_DESAFIO: 5,             // huesitos por cada mini desafío cumplido
    POR_JEFE: 20,               // huesitos por derrotar a El Rey Completo (jefe)
    BONUS_AMANECER: 25,         // bonus extra si sobrevives la noche (amanece)
    PRUEBA_TECLA_H: 100,        // modo de prueba: cuántos huesitos da la tecla H en la pantalla de inicio
    GUARDADO: 'lomitoSurvivor_huesitos' // nombre del guardado en el navegador (no lo cambies o se "pierden" los huesitos)
  },

  // ---------------------------------------------------------------
  //  DESAFÍO DEL DÍA (v0.75, src/diario.js): reglas y objetivos se escriben allá
  // ---------------------------------------------------------------
  DIARIO: {
    METAS: { tiempo: 5, enemigos: 200, nivel: 11, esquives: 15, desafios: 2 }, // cuánto pide cada objetivo
    PREMIO: 40,                 // huesitos por cumplirlo (una vez al día)
    PREMIO_POR_RACHA: 5,        // huesitos extra por cada día seguido...
    RACHA_TOPE: 7,              // ...hasta este día (7 días: 40 + 30 = 70)
    GUARDADO: 'lomitoSurvivor_diario' // nombre del guardado en el navegador (no lo cambies o se pierde la racha)
  },

  // ---------------------------------------------------------------
  //  LOGROS (v0.75): la lista, con sus metas y premios, está en src/logros.js
  // ---------------------------------------------------------------
  LOGROS: {
    GUARDADO: 'lomitoSurvivor_logros' // nombre del guardado en el navegador (no lo cambies o se pierden los logros)
  },

  // ---------------------------------------------------------------
  //  EL REFUGIO (v0.76): precios en huesitos. Una noche completa deja cerca de 190.
  //  Qué hazaña pide cada cosa está en src/refugio.js
  // ---------------------------------------------------------------
  REFUGIO: {
    GUARDADO: 'lomitoSurvivor_refugio', // nombre del guardado en el navegador (no lo cambies o se pierde la casa)
    // Lo que cuesta cada una de las 3 etapas de cada pieza
    OBRAS: {
      trofeos: [60, 250, 600],
      patio: [150, 450, 1000],
      cocina: [300, 800, 1500],
      dormitorio: [450, 1100, 2000],
      bano: [700, 1600, 2800],
      taller: [1000, 2200, 4000]
    },
    // Lo que cuesta cada adorno (los que vienen por partes: lo que cuesta armarlos)
    ADORNOS: {
      plato: 40, cojin: 60, cardenal: 80, ampolleta: 70, volantin: 90, calendario: 80, silla_playa: 120, neumatico: 140,
      guirnalda: 180, cama_cajon: 220, lampara: 250, alfombra: 280, gomero: 200, retrato: 300, reloj: 350, cajones: 260, tendedero: 160,
      tele: 600, sillon: 700, radio: 450, letrero_micro: 650, espejo: 550, lampara_lagrimas: 900, parrilla: 800, piscina: 750,
      ropero: 1400, piano: 1800, mural: 1600, pileta: 2200, trono: 2500,
      victrola: 800, bicicleta: 1000, neon: 1500, estatua: 3000
    }
  },

  // ---------------------------------------------------------------
  //  ÁRBOL DE HABILIDADES (src/arbol.js y src/scenes/ArbolScene.js)
  //  Mejoras permanentes por raza que se compran con huesitos guardados.
  //  Cada raza tiene 3 ramas con 4 mejoras. Para comprar una mejora hay
  //  que tener la anterior de su rama. Se aplican al EMPEZAR la partida.
  //  Los nombres y textos de cada mejora están en src/arbol.js
  //
  //  Cada mejora es una lista de números; si compras varias mejoras con
  //  el mismo número, se suman. Qué significa cada número:
  //   VIDA: vida máxima extra              VELOCIDAD: 0.05 = 5% más rápido
  //   DANO: 0.1 = 10% más daño de mordida  MORDIDA_RAPIDEZ: 0.1 = muerde 10% más seguido
  //   CRITICO: probabilidad de mordida crítica (doble daño)
  //   MENOS_DANO: 0.08 = 8% menos daño recibido
  //   ESQUIVAR: probabilidad de esquivar un golpe (0.06 = 6 de cada 100)
  //   REGENERACION: 0.25 = la curación con el tiempo es 25% más rápida
  //   IMAN: alcance extra del imán (px)    IMAN_RAPIDEZ: 0.4 = los huesos vuelan 40% más rápido
  //   XP: 0.1 = 10% más experiencia        HUESO_EXTRA: probabilidad de 1 hueso extra por enemigo
  //   HUESITOS: 0.2 = 20% más huesitos al terminar la partida
  //   OBJETO: 0.4 = los objetos caen 40% más seguido
  //   ULTRA: 1 = los ultra raros caen el doble de seguido de enemigos normales
  //   COMIDA: 0.5 = comida 50% más curativa y pileta 50% más rápida
  //   COMIDA_RAPIDEZ: 0.3 = la comida aparece 30% más seguido
  // ---------------------------------------------------------------
  ARBOL: {
    COSTOS: [50, 120, 250, 500],  // huesitos que cuesta cada nivel de la rama (1º, 2º, 3º y 4º)
    // Colmillos afilados (v0.22): mejora GENERAL (sirve para todas las razas), aparte de las ramas.
    // Se compra por niveles; cada nivel suma daño a todo el daño del perro.
    COLMILLOS_COSTOS: [40, 80, 150, 250, 400], // huesitos que cuesta cada nivel (la cantidad de niveles es el largo de la lista)
    COLMILLOS_DANIO_POR_NIVEL: 0.05,           // daño extra por nivel (0.05 = +5%; con 5 niveles, +25%)
    DEVOLUCION: 1,                // "Reiniciar árbol" devuelve esta parte de lo gastado (1 = el 100%)
    GUARDADO: 'lomitoSurvivor_arbol', // nombre del guardado en el navegador (no lo cambies o se "pierde" el árbol)

    // Para las ramas que dependen de los enemigos cercanos (Manada del Beagle)
    GRUPO_RADIO: 160,             // a esta distancia (px) un enemigo cuenta como "cerca"
    GRUPO_MAXIMO: 5,              // máximo de enemigos que cuentan
    // Caza (Galgo): enemigos "rápidos" = velocidad base desde este número, o embistiendo
    CAZA_VELOCIDAD_MINIMA: 110,   // rival (110) y manada (165) cuentan; borracho (65) no

    RAZAS: {
      quiltro: {
        // Calle: mejora el poder "Calle"
        calle: [
          { CALLE_RAPIDEZ: 0.3 },               // Calle cura 30% más rápido
          { HUESO_EXTRA: 0.15 },                // 15% de probabilidad de 1 hueso extra
          { CALLE_CURA: 1 },                    // Calle cura +1 de vida cada vez
          { DUENO_CADA_ENEMIGOS: 12 }           // ESPECIAL "Dueño del barrio": cada 12 enemigos derrotados cae una comida
        ],
        // Suerte: más raros, ultra raros y huesitos
        suerte: [
          { HUESITOS: 0.15 },                   // +15% huesitos al terminar
          { OBJETO: 0.4 },                      // objetos 40% más seguido
          { ULTRA: 1 },                         // ultra raros el doble de seguido (enemigos normales)
          { PATA_CONEJO: 1 }                    // ESPECIAL "Pata de conejo": los élites siempre sueltan un ultra raro
        ],
        // Supervivencia: vida, regeneración, comer y beber
        supervivencia: [
          { VIDA: 15 },
          { COMIDA: 0.5 },                      // comida cura 50% más y la pileta cura 50% más rápido
          { REGENERACION: 0.25, VIDA: 10 },
          { SIETE_VIDAS: 0.4 }                  // ESPECIAL "Siete vidas": 1 vez por partida, al morir vuelves con 40% de vida
        ]
      },
      pitbull: {
        // Mordida: daño
        mordida: [
          { DANO: 0.1 },
          { CRITICO: 0.08 },                    // 8% de mordida crítica (doble daño)
          { MORDIDA_RAPIDEZ: 0.1 },
          { SACUDIDA: 0.4, SACUDIDA_RADIO: 70 } // ESPECIAL "Sacudida": cada mordida daña también a los que están
                                                // cerca del mordido (40% del daño, a 70 px)
        ],
        // Aguante: vida y reducción de daño
        aguante: [
          { VIDA: 20 },
          { MENOS_DANO: 0.08 },
          { CURA_CADA_MS: 3000, VIDA: 10 },     // recupera 1 de vida cada 3 s
          { INAMOVIBLE: 0.5 }                   // ESPECIAL "Inamovible": la red de la Perrera no te atrapa y las embestidas
                                                // te hacen la mitad de daño (0.5)
        ],
        // Furia: mejora "Mandíbula de hierro" y pega más con poca vida
        furia: [
          { MANDIBULA_RECARGA: 0.25 },          // la Mandíbula se carga 25% más rápido
          { MANDIBULA_DANO: 15, MANDIBULA_ATURDIR_MS: 500 },
          { FURIA_DANO: 0.3, FURIA_VIDA: 0.4 }, // +30% de daño con menos del 40% de vida
          { BERSERKER: 0.35 }                   // ESPECIAL "Berserker": con menos del 35% de vida TODAS las mordidas
                                                // son de Mandíbula de hierro
        ]
      },
      galgo: {
        // Sprint: duración y recarga
        sprint: [
          { SPRINT_DURACION_MS: 100 },          // el sprint dura 0,1 s más
          { SPRINT_RECARGA: 0.2 },              // se recarga 20% más rápido
          { SPRINT_VELOCIDAD: 150, SPRINT_RECARGA: 0.1 },
          { RAYO_DANO: 25 }                     // ESPECIAL "Rayo gris": el sprint hace 25 de daño a cada enemigo que atraviesas
        ],
        // Esquiva: velocidad y esquivar
        esquiva: [
          { VELOCIDAD: 0.05 },
          { ESQUIVAR: 0.06 },
          { ESQUIVAR: 0.06, VELOCIDAD: 0.05 },
          { REFLEJOS_MS: 800 }                  // ESPECIAL "Reflejos": al esquivar, el sprint queda listo y
                                                // quedas 0,8 s más sin recibir daño
        ],
        // Caza: daño a enemigos rápidos o embistiendo
        caza: [
          { CAZA_DANO: 0.25 },
          { CAZA_DANO: 0.25 },
          { CAZA_CRITICO: 0.15 },               // 15% de crítico contra enemigos rápidos
          { LEBREL_MULTIPLICADOR: 3, LEBREL_OBJETIVOS: 3 } // ESPECIAL "Lebrel": la primera mordida después de cada sprint
                                                           // hace el triple de daño a hasta 3 enemigos
        ]
      },
      beagle: {
        // Olfato: rango de recolección y Rastreo
        olfato: [
          { IMAN: 30 },
          { IMAN: 30, IMAN_RAPIDEZ: 0.4 },
          { COMIDA_RAPIDEZ: 0.3 },
          { NARIZ: 1 }                          // ESPECIAL "Nariz de sabueso": las flechas del Rastreo también
                                                // señalan comida (verde) y objetos (morado) fuera de la pantalla
        ],
        // Botín: más huesos, experiencia y huesitos
        botin: [
          { XP: 0.1 },
          { HUESO_EXTRA: 0.15 },
          { HUESITOS: 0.2 },
          { TESORO_CADA_MS: 75000 }             // ESPECIAL "Tesoro enterrado": cada 75 s desentierra un objeto raro o mejor
        ],
        // Manada: ayuda contra grupos de enemigos
        manada: [
          { GRUPO_DEFENSA: 0.03 },              // 3% menos daño por cada enemigo cerca (máx GRUPO_MAXIMO)
          { GRUPO_DANO: 0.04 },                 // 4% más daño por cada enemigo cerca
          { GRUPO_DEFENSA: 0.03, GRUPO_DANO: 0.04 },
          { AULLIDO_CADA_MS: 10000, AULLIDO_RADIO: 170, AULLIDO_DANO: 12, AULLIDO_HUIR_MS: 1500 }
                                                // ESPECIAL "Aullido de la manada": cada 10 s aúlla: daña,
                                                // empuja y hace huir a los enemigos cercanos
        ]
      },
      // v0.35 (src/chowchow.js)
      chowchow: {
        // Melena: menos daño y mejor Rugido
        melena: [
          { MELENA_MENOS_DANO: 0.04 },          // la Melena pasa de 6% a 10% menos daño
          { RUGIDO_RECARGA: 0.2 },              // el rugido se recarga 20% más rápido
          { NUBE_MS: 2000, NUBE_LENTITUD: 0.2 },// después de rugir, un aura de 2 s frena 20% a los enemigos
          { RUGIDO_DANO: 18, MELENA_MENOS_DANO: 0.04 } // ESPECIAL "León de la plaza": el rugido hace 18 de daño
                                                // y la Melena llega a 14% menos daño
        ],
        // Lengua: curarse y frenar a los humanos
        lengua: [
          { VIDA: 8, LENGUA_COMIDA: 0.25 },     // +8 de vida y la comida cura 25% más
          { CURA_CADA_MS: 4000 },               // cura 1 de vida cada 4 s
          { LENGUA_RADIO: 80, LENGUA_LENTITUD: 0.15 }, // humanos a menos de 80 px: 15% más lentos
          { BOSTEZO_CADA_MS: 15000, BOSTEZO_RADIO: 100, BOSTEZO_ATURDIR_MS: 500 }
                                                // ESPECIAL "Bostezo real": cada 15 s aturde 0,5 s a los
                                                // enemigos a menos de 100 px
        ],
        // Majestad: vida, daño y quedarse quieto
        majestad: [
          { VIDA: 18 },
          { DANO: 0.1 },
          { QUIETO_DANO: 0.15, QUIETO_VELOCIDAD: 40 }, // +15% de daño si te mueves a menos de 40 px/s
          { TRONO_QUIETO_MS: 2000, TRONO_ESCUDO: 25, TRONO_RECARGA_MS: 12000 }
                                                // ESPECIAL "Trono": quieto 2 s = escudo de 25 (hasta moverte
                                                // o que lo rompan). Recarga 12 s
        ]
      },
      // v0.36 (src/grandanes.js)
      grandanes: {
        // Altura: moverse, alcanzar y pisar
        altura: [
          { VELOCIDAD: 0.08 },                  // +8% de velocidad
          { ALCANCE: 20 },                      // +20 px de alcance de mordida
          { PASO_PROBABILIDAD: 0.1, PASO_ATURDIR_MS: 300 }, // al caminar, 10% de aturdir 0,3 s al que toca
          { FAROL_MENOS_DANO: 0.1 }             // ESPECIAL "Farol andante": los del cono te hacen 10% menos daño
        ],
        // Guardia: aguantar
        guardia: [
          { VIDA: 18 },
          { MENOS_DANO: 0.08 },                 // 8% menos daño recibido
          { EMPUJE_MENOS: 0.4 },                // 40% menos empuje recibido
          { ESTATUA_VIDA: 0.3, ESTATUA_MS: 1500, ESTATUA_RECARGA_MS: 20000 }
                                                // ESPECIAL "Estatua de la plaza": al bajar del 30% de vida,
                                                // 1,5 s sin recibir daño. Recarga 20 s
        ],
        // Presencia: la sombra y el ladrido
        presencia: [
          { SOMBRA_ANCHO: 0.2 },                // el cono es 20% más ancho
          { LADRIDO_GRAVE: 1 },                 // el primer Ladrido o Ladrido fuerte que elijas: +1 nivel de radio
          { SOMBRA_PERROS: 0.1 },               // perros de manada y rivales en el cono: 10% más lentos
          { ESQUINA_CADA_MS: 12000, ESQUINA_DANO: 10, ESQUINA_RADIO: 160 }
                                                // ESPECIAL "Dueño de la esquina": cada 12 s un ladrido grave
                                                // automático (no ocupa espacio de ataque)
        ]
      },
      // Shar pei (src/sharpei.js)
      sharpei: {
        // Pellejo: guardar más y pegar más fuerte (esperar o soltar)
        pellejo: [
          { ARRUGAS_MAX: 6 },                   // caben 6 más (18 → 24)
          { BABA_MS: 2000 },                    // los sacudidos quedan lentos 2 s (el freno es ATAQUES.ESCARBAR.LENTITUD)
          { ONDA_RADIO: 0.25 },                 // la Sacudida llega 25% más lejos
          { INTERES_DANO: 0.15, INTERES_TOPE: 0.9 } // ESPECIAL "Con intereses": cada segundo con las arrugas llenas, la
                                                // próxima Sacudida pega 15% más (hasta 90%). Llenas no protegen: es a riesgo
        ],
        // Terco: aguantar sin soltar
        terco: [
          { VIDA: 15 },
          { ONDA_LIMPIA: 1 },                   // la Sacudida te suelta de la red y te quita el agua jabonosa
          { TENSO_MENOS_DANO: 0.12 },           // con las arrugas a la mitad o más, 12% menos daño
          { NI_AHI_RECARGA_MS: 60000 }          // ESPECIAL "Ni ahí": el golpe que te iba a derrotar se queda entero en
                                                // las arrugas (si no estaban llenas). Recarga 60 s
        ],
        // Calma: convertir lo guardado en vida
        calma: [
          { VIDA: 5, LENGUA_COMIDA: 0.25 },     // +5 de vida y la comida cura 25% más
          { ONDA_CURA: 0.2 },                   // la Sacudida cura 20% de lo que tenías guardado
          { MASCAR_ARRUGAS: 1 },                // cada mordida suma 1 arruga (hasta la mitad)
          { RUMIAR_ESPERA_MS: 4000, RUMIAR_CADA_MS: 2500 } // ESPECIAL "Rumiar": tras 4 s sin golpes, cada 2,5 s
                                                // 1 arruga se vuelve 1 de vida
        ]
      }
    },
    // Lengua de intimidación (Chow chow): qué enemigos cuentan como "humanos"
    LENGUA_HUMANOS: ['borracho', 'drogadicto', 'auxiliar', 'limpiavidrios', 'malandra', 'personalPerrera', 'tripaseca'],
    // Quieto, cabros (Gran danés): qué enemigos cuentan como "perros de manada y rivales"
    SOMBRA_PERROS_TIPOS: ['manada', 'rival', 'bravo']
  },

  // ---------------------------------------------------------------
  //  RINCÓN DE APUESTAS (src/scenes/ApuestasScene.js)
  //  Aparece al cambiar de fase la noche (solo con los huesitos de la
  //  partida) y al terminar la partida (con el total guardado o con
  //  1 copia de un coleccionable).
  //  PAGO = cuánto te devuelven en total si ganas, contando lo apostado
  //  (apuestas 10 con PAGO 2: recibes 20, o sea ganas 10). Se redondea hacia abajo.
  //  Con coleccionables: si ganas te quedas tu copia y recibes
  //  (PAGO - 1) copias extra redondeado hacia abajo, mínimo 1.
  //
  //  REGLA: la casa siempre gana un poquito. Cada juego tiene valor
  //  esperado NEGATIVO para el jugador (lo que ganas en promedio por cada
  //  huesito apostado; −0,10 = pierdes 10 de cada 100 a la larga).
  //  Si cambias PAGO o probabilidades, revisa que siga siendo negativo.
  // ---------------------------------------------------------------
  APUESTAS: {
    EN_CAMBIO_DE_FASE: true,    // false = el rincón NO aparece al cambiar de fase (útil para probar)
    EN_FIN_DE_PARTIDA: true,    // false = al terminar la partida, M vuelve directo al menú
    MINIMO: 5,                  // apuesta mínima en huesitos
    MAXIMO: 200,                // apuesta máxima en huesitos (nunca más de lo que tienes)
    PASO: 5,                    // cuánto sube o baja la apuesta con las flechas izquierda/derecha

    // Número exacto: eliges del 1 al 6 y se tira 1 dado.
    //  Ganas 1 de cada 6 veces. Valor esperado = (1/6) × 5 − 1 = −0,167 (−16,7%)
    //  Coleccionable: +4 copias. VE = (1/6) × 4 − (5/6) × 1 = −0,167 copias
    EXACTO_PAGO: 5,

    // Contra el Guarén (antes "Contra la máquina"): tú y él tiran 2 dados; gana la suma más alta.
    //  EMPATE = gana el Guarén. Empatan 146 de 1296 veces (11,3%),
    //  así que ganas 575/1296 = 44,4% de las veces.
    //  Valor esperado = 0,444 × 2 − 1 = −0,113 (−11,3%)
    //  Coleccionable: +1 copia. VE = 0,444 × 1 − 0,556 × 1 = −0,113 copias
    MAQUINA_PAGO: 2,

    // Bajo o alto: "bajo" = 1, 2 o 3; "alto" = 4, 5 o 6. Acertar es 1 de 2...
    //  ...pero "el gato salta a la mesa" GATO_PROBABILIDAD de las veces y pierdes igual.
    //  Ganas (1/2) × (11/12) = 45,8% de las veces.
    //  Valor esperado = 0,458 × 1,8 − 1 = −0,175 (−17,5%)
    //  Coleccionable: +1 copia (mínimo 1). VE = 0,458 × 1 − 0,542 × 1 = −0,083 copias
    BAJO_ALTO_PAGO: 1.8,
    GATO_PROBABILIDAD: 1 / 12,  // 1 de cada 12 tiradas el gato salta y pierdes

    AGITAR_MS: 620,             // cuánto rato se agita el vaso
    DADO_MS: 1250,              // cuánto rato rueda el dado antes de mostrar el resultado (Espacio o un toque lo apura)
    ESPERA_AL_ABRIR_MS: 450     // al abrirse no toma teclas ni toques por este rato (venías esquivando con Espacio)
  },

  // ---------------------------------------------------------------
  //  TUTORIAL: consejos de la primera partida (src/tutorial.js)
  // ---------------------------------------------------------------
  TUTORIAL: {
    ACTIVO: true,               // false = nunca salen
    PARTIDAS_MAX: 5,            // después de esta cantidad de partidas ya no sale ninguno, aunque falten
    PRIMERO_MS: 700,            // cuándo sale el primero
    ENTRE_MS: 1100,             // descanso entre uno y otro
    MINIMO_MS: 1700,            // cada uno se queda al menos este rato, para alcanzar a leerlo
    MAXIMO_MS: 12000,           // si no se cumple en este rato, se va...
    REPETIR_MS: 20000,          // ...y puede volver después de este otro
    REPETIR_MAX: 2,             // cuántas veces sale como máximo si nunca se cumple
    CARTAS_ABAJO: 39,           // mientras se eligen cartas, a esta distancia del borde de abajo (sobre "Tu equipo")
    CARTAS_CORRER: 50,          // ...corrido hacia la derecha, al centro de "Tu equipo"
    CARTAS_ANCHO: 400,          // ...y con este ancho como mínimo

    // Cuándo sale y cuándo se cumple cada uno
    MOVER_PX: 260,              // moverse: hay que caminar esto
    ENEMIGO_PX: 300,            // la mordida: cuando un enemigo está así de cerca
    HUESOS: 3,                  // juntar huesos: cuántos
    ESQUIVE_DESDE_MS: 14000,    // esquivar: desde este momento de la partida...
    ESQUIVE_PX: 150,            // ...cuando un enemigo está así de cerca
    VIDA_COMER: 0.65,           // comer: cuando queda menos que esta parte de la vida y hay comida cerca
    META_DESDE_MS: 35000,       // la meta de la noche: desde este momento...
    META_MS: 5500,              // ...y dura esto
    AVISO_EXTRA_MS: 1400        // la primera vez que viene el curao o la jauría, avisan este rato más
  },

  // ---------------------------------------------------------------
  //  BIENVENIDA: la primera pantalla al abrir el juego
  //  (src/scenes/BienvenidaScene.js). Cada vez sale una frase al azar.
  //  Puedes agregar, cambiar o borrar frases (entre comillas y con coma).
  // ---------------------------------------------------------------
  BIENVENIDA: {
    FRASES: [
      "¡Está como pa' perros!",
      'Perro que ladra no muerde... el tuyo sí',
      "Sobrevive la noche, que el día es pa' echarse",
      'Más perdido que perro en misa',
      'Ser quiltro es un estilo de vida',
      'Aquí no hay correa que valga',
      'Más contento que perro con dos colas',
      'Al tiro, que la plaza no se cuida sola',
      'Ladra, corre y no te achunchis',
      'Pulento el lomito, bacán la noche',
      'Ni el gato del almacén me quita la banca',
      'Perro que duerme no come sopaipilla',
      'Ojo al charqui: cada huesito cuenta',
      "La plaza de noche es pa' valientes... y pa' quiltros",
      'Cachai que aquí manda el lomito, ¿cierto?',
      '¡Aperra, lomito, que se viene la noche!'
    ],
    TEXTO_EMPEZAR: 'Toca o presiona cualquier tecla para empezar',
    LADRIDO_CADA_MS: [2200, 3800], // el perro ladra cada este rato (al azar entre los dos números)
    ESPERA_MS: 350                // no acepta toques antes de este rato (para no saltarla sin querer)
  },

  // ---------------------------------------------------------------
  //  PORTADA (v0.20): la escena animada de la pantalla de bienvenida
  //  (src/portada.js y src/portada_perros.js): calle de noche con un chow
  //  chow y un shar pei, en pixel art de 320 x 180 cuadritos.
  // ---------------------------------------------------------------
  PORTADA: {
    ESCALA: 0,                  // cuántas veces se agranda la escena (número entero). 0 = automática: la más grande
                                //   que cabe (en 960 x 540 es 3). Si la pantalla es angosta se recortan los costados,
                                //   nunca los perros ni el título
    FPS: 10,                    // cuadros por segundo de la animación (el ciclo tiene 24 cuadros: 2,4 s a 10 fps)
    ESTRELLA_FUGAZ_CADA_CICLOS: 1, // la estrella fugaz pasa una vez cada este número de ciclos (1 = en todos; 0 = nunca)
    GATO_CADA_CICLOS: 1,        // los ojos del gato se asoman una vez cada este número de ciclos (1 = en todos; 0 = nunca)
    GOTAS: 70,                  // v0.73: gotas de llovizna (0 = sin lluvia)
    ANIMACION_ACTIVA: true      // false = la portada queda quieta (primer cuadro)
  },

  // ---------------------------------------------------------------
  //  MENÚ DE PAUSA (src/pausa.js). Medidas en px del juego (960 x 540).
  //  En celular, a los márgenes del panel se les suma lo que MOVIL.MARGEN_HUD
  //  tiene de más sobre el de PC (así el panel no toca los bordes ni la muesca).
  // ---------------------------------------------------------------
  PAUSA: {
    MARGEN_X: 30,               // espacio entre el panel y los bordes izquierdo y derecho de la pantalla
    MARGEN_Y: 14,               // espacio entre el panel y los bordes de arriba y abajo
    PESTANA_ANCHO: 140,         // ancho máximo de cada pestaña (se achican si no caben)
    PESTANA_ESPACIO: 6,         // espacio entre una pestaña y la siguiente

    // Pestaña Stats: tarjetas (Perro, Ataques, Árbol de habilidades, Partida)
    STATS: {
      COLUMNAS_ESPACIO: 16,     // espacio entre las dos columnas de tarjetas
      TARJETA_ESPACIO: 10,      // espacio entre una tarjeta y la de abajo
      TARJETA_RELLENO: 10,      // espacio entre el borde de la tarjeta y su texto
      TITULO_TAMANO: 16,        // tamaño de letra del título de cada tarjeta
      NOMBRE_TAMANO: 14,        // tamaño de letra del nombre y el valor de cada fila
      DETALLE_TAMANO: 12,       // tamaño de letra del desglose (la línea gris de abajo)
      FILA_ESPACIO: 6,          // espacio entre una fila y la siguiente
      ESPACIO_BOTONES: 10,      // espacio libre entre el contenido y los botones de abajo
      SCROLL_RUEDA: 0.6,        // cuánto baja con cada movimiento de la rueda del mouse
      SCROLL_TECLA: 40,         // cuánto baja con cada flecha arriba/abajo
      BARRA_ANCHO: 5            // ancho de la barra de scroll (solo aparece si el contenido no cabe)
    }
  },

  // ---------------------------------------------------------------
  //  MÓVIL: celulares y tablets con pantalla táctil (src/tactil.js)
  //  En PC con teclado y mouse nada de esto se activa.
  //  Los tamaños "reales" son píxeles de la pantalla del celular
  //  (no del juego, que se achica para caber).
  // ---------------------------------------------------------------
  MOVIL: {
    CONTROLES_TACTILES: 'auto', // 'auto' = solo en pantallas táctiles · true = siempre · false = nunca

    // Joystick (mitad izquierda de la pantalla: aparece donde pones el dedo)
    JOYSTICK_RADIO_REAL: 60,    // cuánto hay que mover el dedo para ir a toda velocidad
    JOYSTICK_ZONA_MUERTA: 0.15, // movimientos más chicos que esto (15% del radio) no mueven al perro
    JOYSTICK_ZONA: 0.5,         // qué parte de la pantalla (desde la izquierda) sirve para el joystick (0.5 = la mitad)

    // Botones de la derecha (Sprint y Pausa)
    BOTON_SPRINT_REAL: 84,      // tamaño del botón de Sprint en px reales (mínimo recomendado: 60)
    BOTON_PAUSA_REAL: 62,       // tamaño del botón de Pausa en px reales
    BOTONES_ALFA: 0.45,         // transparencia de los controles (0 = invisibles, 1 = sólidos)

    CARTAS_ESPERA_MS: 450,      // las cartas de nivel no se pueden tocar hasta pasado este rato (evita toques sin querer)
    MARGEN_HUD: 24,             // distancia (px del juego) entre los bordes de la pantalla y los textos/botones del HUD en celular (en PC es 12)
    TEXTO_MINIMO: 12,           // tamaño mínimo de letra en celular (px del juego). Más alto = más legible pero puede encimarse

    // Rendimiento (solo en celular)
    ENEMIGOS_MAXIMOS: 100,      // límite de enemigos a la vez en celular (en PC se usa ENEMIGOS_MAXIMOS de arriba)
    LIMITAR_EFECTOS_DESDE: 45,  // con más enemigos que esto se omiten efectos chicos (dientes, sombras del sprint)
    EFECTOS_UNO_DE_CADA: 3,     // cuando se limitan, solo se muestra 1 de cada 3 dientes de mordida
    OSCURIDAD_CADA_CUADROS: 2   // la oscuridad de la noche se redibuja cada 2 cuadros (1 = siempre, más fluido pero más pesado)
  },

  // ---------------------------------------------------------------
  //  CARTAS DE NIVEL (src/cartas_v2.js), estilo Noche mojada desde v0.74.
  //  Colores de cada tipo y gritos: src/cartas_v2_datos.js. Dibujos: src/iconos_cartas.js.
  //  Solo cambia cómo se ven las cartas, no qué hacen. La pantalla mide 960 x 540.
  // ---------------------------------------------------------------
  CARTAS_V2: {
    ACTIVO: true,                      // false = vuelve al dibujo de antes de v0.66
    ANCHO: 236, ALTO: 340,             // cuerpo de la carta
    PASO: 254, CENTRO_Y: 262,          // distancia entre cartas y altura de su centro
    HOVER_SUBE: 6, HOVER_ESCALA: 1.035, HOVER_MS: 160, // carta apuntada: sube, crece y se le prende el borde
    OTRAS_OSCURAS: 0.5,                // velo de las cartas que no están apuntadas
    APARECER_MS: 220, APARECER_ENTRE_MS: 60, // fundido simple (celular con muchos enemigos)
    FONDO_BRILLO: 0.55,                // foto del lugar: 1 = como es, 0 = negra
    VELO_ALPHA: 0.88,                  // si no hay foto: velo sobre el juego detenido
    GOTAS: 60, GOTAS_LIMITADO: 20,     // llovizna del fondo
    CHISPAS_ESPECIAL: 7,               // chispas en las cartas de fusión y evolución
    EQUIPO_MAX: 6, EQUIPO_CASILLERO: 122, EQUIPO_PASO: 129, // franja "Tu equipo"
    CUADROS_POR_SEGUNDO: 12,           // llovizna dentro de la carta (8 cuadros ya dibujados)

    // Entrada
    INTRO_ACTIVA: true,                // false = fundido simple
    INTRO_TITULO_MS: 240, INTRO_TITULO_ESCALA: 1.25,
    INTRO_CARTA_INICIO_MS: 120, INTRO_CARTA_ENTRE_MS: 90, INTRO_CARTA_CAIDA_MS: 280, INTRO_CARTA_DESDE_Y: -70, // bajan una tras otra
    INTRO_FAROL_MS: 260,               // el farol de cada carta parpadea y queda prendido
    INTRO_FRANJA_INICIO_MS: 300, INTRO_FRANJA_MS: 240, INTRO_FRANJA_SUBE: 90,
    INTRO_ENCADENADA: 0.6,             // varias cartas seguidas: todo más rápido

    // Al elegir
    ANTICIPACION_MS: 200, REANUDAR_MS: 450, ENCADENADA_MS: 900, ELEGIR_MS: 1900, // aplastarse, el juego sigue, abrir las siguientes, fin
    ANTICIPACION_ESCALA: [1.06, 0.88],
    OTRAS_CAEN: { VX: 40, VY: -90, G: 1700, GIRO: 26, DESDE_MS: 40, APAGADA: 0.6 }, // las otras cartas caen de la pantalla
    PIEZAS: 60, PIEZAS_LIMITADO: 24, CONFETI: 70, CONFETI_LIMITADO: 24, HUESITOS_CONFETI: 0.2, // pedazos que vuelan a tu equipo, luces y huesitos
    PIEZA: { TAM: [8, 14], VEL: [120, 420], SUBE: 120, G: 600, CAE_S: 0.32, VUELA_S: 0.45, DEMORA_S: 0.4, SALIDA_S: 0.17, ARCO: 60, TAM_FIN: 3, TAM_VUELA: 10, ABANICO: 0.6 },
    CONFETI_FX: { VX: 520, VY: [-650, -150], G: 900, VIDA_S: 1.6, TAM: [3, 5], ANCHO: [1, 3], GIRO: 12, COLORES: [0xffb356, 0xffe6a8, 0xff7a5c, 0x6fbcff, 0xf6ead2] },
    ONOM: { Y: 210, TAM: 40, BORDE: 10, GIRO: -7, COLOR: '#ffd25e', BACK: 3, ENTRA_S: 0.25, TIEMBLA: 0.04, SALE_S: [1.1, 1.35] }, // el grito de la carta, en grande
    NIVEL_LETRERO: { TAM: 26, BORDE: 8, GIRO: 0, COLOR: '#8dffb0', DX: 40, DY: -140, DESDE_S: 1.0, ENTRA_S: 0.25, HASTA_S: 1.6, SALE_S: 0.15, TIEMBLA: 0.03 }, // "¡Nivel 3!" sobre la franja
    IMPACTO: { DESDE_S: 0.9, HASTA_S: 1.35, RAYOS: 16, R0: [20, 80], R1: [40, 150], ACHATADO: 0.6, PULSO_S: 0.95, PULSO_ANCHO_S: 0.35, PULSO_ESCALA: 0.5 }, // golpe de luz en el casillero
    TEXTOS_SUBEN: { DESDE_S: 1.05, DURA_S: 0.51, ENTRE_S: 0.12, SUBE: 40, MAX: 3, TAM: 17, COLOR: '#8dffb0', DY: -34, PASO_Y: -22, APAGA_S: 0.3 }, // lo que ganaste ("+5 daño")
    FRANJA_SALE_S: [1.6, 1.9],         // la franja "Tu equipo" se desvanece al final

    SONIDO_VOLUMEN: 0.09,              // 0 = sin sonido
    SONIDO_ESPERA_MS: 60,              // espera de cada sonido para que no se apilen
    // Notas de los sonidos (una sola función los toca: sonidoCartaV2). tipo de onda, de → a Hz, dura s, inicio s, vol (× SONIDO_VOLUMEN)
    SONIDOS: {
      caida: [{ tipo: 'sine', de: 140, a: 60, dura: 0.12 }],                                       // golpe al aterrizar
      hover: [{ tipo: 'square', de: 660, a: 880, dura: 0.04, vol: 0.25 }],                         // muy bajito
      elegir: [{ tipo: 'sine', de: 300, a: 700, dura: 0.18 }, { tipo: 'ruido', dura: 0.15, vol: 0.6 }], // "boing" + "crash" de los pedazos
      nivel: [523, 659, 784, 1047].map((f, i) => ({ tipo: 'triangle', de: f, a: f, dura: 0.07, inicio: i * 0.07 })) // arpegio
    },

    // Mascota: el perro que elige, abajo a la izquierda
    MASCOTA_X: 68, MASCOTA_PIES_Y: 528, MASCOTA_ALTO_MAX: 100,
    MASCOTA_ENTRA_INICIO_MS: 340, MASCOTA_ENTRA_MS: 300, MASCOTA_ENTRA_SUBE: 130,
    MASCOTA_SALTO_HOVER: 10, MASCOTA_SALTO_ELEGIR: 60,           // px que sube al cambiar de carta / al elegir
    MASCOTA_SALTO_HOVER_MS: 220,
    MASCOTA_SALTO_ELEGIR_MS: [180, 350],                          // sube y cae
    MASCOTA_BALANCEO: [3, 2000], MASCOTA_LADEO: [2, 2600],        // ±3 px cada 2 s y ±2°
    MASCOTA_CUADRO_MS: 250,                                       // cambia el cuadro de 'idle' a mano
    MASCOTA_SOMBRA: [0.8, 10, 0.45],                              // ancho (× el del perro), alto y opacidad
    MASCOTA_MIRA_IZQUIERDA: [],                                   // razas cuyo dibujo mira a la izquierda (se dan vuelta)
    GLOBO_MASCOTA_MS: 900, GLOBO_HOVER_ENFRIAMIENTO_MS: 700,
    GLOBO_MASCOTA: { TAM: 13, PAD: 8, FONDO: 0xf6ead2, LETRA: '#2a1208', DX: 22, DY: -26 },
    FRASES_MASCOTA: ['¡Esa!', '¡Ñam!', '¡Dale!', '¡Bien!']      // al elegir; al apuntar: '¿Esa?' o una de estas
  },

  // ---------------------------------------------------------------
  //  MORDIDA_VISUAL (v0.72, src/mordida.js): cómo se ve la mordida básica.
  //  El daño, el alcance y la rapidez siguen en RAZAS y MORDIDA_ALCANCE.
  // ---------------------------------------------------------------
  MORDIDA_VISUAL: {
    ACTIVO: true,                 // false = los dientes chicos de antes
    DURA_MS: 340,                 // la mandíbula: abre, cierra y se va
    ESCALA: 2.2, ESCALA_FUERTE: 3, // tamaño normal y en críticos o golpes cargados
    LETRERO_MS: 650,              // "¡ÑAM!" de los críticos
    MAXIMO: 8, MAXIMO_MOVIL: 3    // mandíbulas a la vez
  },

  // ---------------------------------------------------------------
  //  LUCES (v0.72, src/luces.js): estilo Noche mojada. Solo es dibujo
  // ---------------------------------------------------------------
  LUCES: {
    ACTIVO: true,                 // false = la noche de antes
    COLOR: { plaza: 0xff9d45, terminal: 0x86b6ff, feria: 0xffb04a }, // color de los faroles
    POSTES: ['plaza'],            // mapas con faroles de pie (la terminal tiene tubos en el techo y la feria, ampolletas)
    ALCANCE: 330,                 // hasta dónde alcanza un farol para hacer sombra (px)
    HALOS_MAX: 12, HALO_ESCALA: 7, HALO_ALFA: 0.24, HALOS_MAX_MOVIL: 5,
    SOMBRA_ALFA: 0.5, BRILLO_ALFA: 1.7, // fuerza de la sombra y del borde iluminado
    PERSONAJES_MAX: 90, PERSONAJES_MAX_MOVIL: 28, // cuántos llevan sombra y brillo a la vez
    CHARCOS: { plaza: 210, feria: 120 },  // charcos en todo el mapa (0 o sin mapa = sin charcos)
    REFLEJOS_MAX: 26,             // personajes reflejados a la vez (en celular no hay)
    CLIMA: {
      PROBABILIDAD: { plaza: { lluvia: 65, niebla: 15, despejado: 20 }, terminal: { niebla: 40, despejado: 60 }, feria: { lluvia: 65, niebla: 15, despejado: 20 } },
      EMPIEZA_MS: [0, 60000], DURA_MS: [240000, 480000], TRANSICION_MS: 8000
    }
  },

  // v0.70: personajes rehechos (6 razas, El Rey Completo, 3 perros enemigos y palomas).
  // false = vuelven los dibujos de antes. Solo cambia el dibujo, no los números.
  PERSONAJES_HD: true,

  // ---------------------------------------------------------------
  //  MULTITUD (v0.76, src/separacion.js): cómo se reparten los enemigos cuando son muchos
  // ---------------------------------------------------------------
  MULTITUD: {
    ACTIVO: true,                 // false = el choque entre enemigos de antes
    ESPACIO: 1.05,                // distancia entre dos enemigos (1 = justo tocándose según su RADIO). Más de 1.1 los ataques
                                  // de área le pegan a menos y el juego se pone más difícil (medido)
    ANCHO: 1.25,                  // a los lados se separan más que hacia arriba: los dibujos son anchos
    RIGIDEZ: 14,                  // qué tan rápido se separan los encimados (más de 25 = tiemblan)
    REPARTIR: 0.5,                // cuánto se reparte el empuje entre los vecinos (0 = se suman todos y rebotan)
    EMPUJE_MAX: 180,              // tope de ese empuje (px por segundo)
    SUAVIDAD: 0.5,                // cuánto cambia el empuje en cada cuadro (1 = de golpe)
    FRENO_EN: 0.15,               // encimado en esta parte de su espacio, ya no avanza contra el de adelante
    RODEAR: 0.45,                 // qué parte de la velocidad perdida usa para pasar por el lado
    RODEAR_VECINOS: 2,            // con esta cantidad de vecinos encima deja de buscar lado y espera (si no, tiemblan)
    EMBESTIDA_FRENO: 1,           // cuánto frena el montón al que embiste (0 = lo atraviesa entero, 1 = no pasa)
    GIRO_MS: 400,                 // cada cuánto puede darse vuelta el dibujo de un enemigo
    CONTACTO_PERRO: 0.86,         // qué tan cerca del perro llegan (menos de 1 = lo tocan; 0 = se paran encima)
    // Ataques con aviso (embestida, salto, agua, escobillazo, corte, red, botella): cuántos enemigos comunes
    // pueden estar avisando a la vez contra cada perro. Los demás esperan su turno persiguiéndolo, y pasa primero
    // el que más lleva esperando. 0 = sin tope, como antes. No cuentan el jefe, los mini jefes ni el Tripa Seca
    AVISOS_JUNTOS: 7
  },

  // ---------------------------------------------------------------
  //  CLARIDAD (v0.76, src/claridad.js): que la pelea se entienda con la pantalla llena. Solo es dibujo
  // ---------------------------------------------------------------
  CLARIDAD: {
    ACTIVO: true,
    RUIDO_DESDE: 25, RUIDO_HASTA: 80, // enemigos a la vista: desde aquí se empieza a moderar, y aquí es lo máximo
    DESTELLO_DANO: 25,            // con la pantalla llena, un golpe de este daño o más igual hace el destello blanco
    // El perro: sombra a su alrededor y flecha encima cuando tiene enemigos cerca
    FOCO_RADIO: 95, FOCO_ALFA: 0.62,
    FOCO_DESDE: 4, FOCO_HASTA: 12, // con cuántos enemigos dentro del radio empieza y llega al máximo
    // El montón: los que están rodeados y lejos del perro se ven apagados
    APAGADO_COLOR: 0x9c9cc0, APAGADO_VECINOS: 3, APAGADO_DISTANCIA: 130,
    AVISO_AMENAZA: 40,            // un ataque que pasa a más de esto del perro se marca apenas
    FRANJAS_COMPLETAS: 2          // con muchas embestidas a la vez, solo estas (las que salen antes) se dibujan completas
  },

  // ---------------------------------------------------------------
  //  IMPACTO (v0.69, src/impacto.js): que los golpes se sientan
  // ---------------------------------------------------------------
  IMPACTO: {
    // Contorno claro del perro, para no perderlo entre los enemigos
    CONTORNO_ACTIVO: true,
    CONTORNO_COLOR: 0xfff3c4,     // en cooperativo se usan COOP.COLOR_J1 y COLOR_J2
    POCA_VIDA: 0.25,              // con esta parte de la vida o menos, el contorno parpadea en rojo
    INVULNERABLE_ALFA: 0.75,      // transparencia del perro justo después de un golpe (antes 0.5: se perdía)

    // Números de daño
    NUMEROS_ACTIVOS: true,
    NUMEROS_MAX: 40,              // cuántos se ven a la vez (si no caben, se reemplaza el más viejo)
    NUMEROS_MAX_MOVIL: 16,
    NUMEROS_LIMITAR_DESDE: 9,     // con más números que esto a la vez, solo sale 1 de cada 3 (los críticos salen siempre)
    NUMERO_MS: 650,               // cuánto dura cada uno
    NUMERO_JUNTAR_MS: 200,        // golpes al mismo enemigo dentro de este tiempo se suman en un número
    NUMERO_ZONA: 60, NUMERO_ZONA_MS: 260, // v0.76: con la pantalla llena también se suman los de enemigos a menos de NUMERO_ZONA px

    // Chispas y pedacitos
    PEDAZOS_ACTIVOS: true,
    PEDAZOS_MAX: 120,
    PEDAZOS_MAX_MOVIL: 40,
    PEDAZO_MS: 380,

    // Retroceso del enemigo mordido (px por segundo y cuánto dura). 0 = sin retroceso.
    // Con 150 y 90 retrocede unos 13 px.
    RETROCESO: 150,
    RETROCESO_MS: 90,

    // Pausa mínima del juego en golpes fuertes (0 = sin pausa)
    PAUSA_CRITICO_MS: 40,
    PAUSA_GRANDE_MS: 90,          // al derrotar un élite, mini jefe o jefe
    PAUSA_CADA_MS: 500            // tiempo mínimo entre dos pausas de crítico
  },

  // ---------------------------------------------------------------
  //  SONIDOS (v0.69, src/sonidos.js): efectos de la partida
  //  VOL: volumen de cada uno · ESPERA: ms mínimos entre dos iguales
  //  VARIACION: 0.1 = el tono cambia hasta 10% cada vez
  //  IMPORTANTE: suena aunque ya haya muchos sonando
  //  NOTAS: tipo de onda, de → a (tono en Hz), dura e inicio (segundos), vol, filtro (0 a 1 = más apagado)
  // ---------------------------------------------------------------
  SONIDOS: {
    VOLUMEN: 0.35,                // volumen general de los efectos (0 = sin efectos)
    VOCES_MAXIMAS: 10,            // cuántos pueden sonar a la vez
    RACHA_HUESOS_MS: 450,         // huesos seguidos dentro de este tiempo suenan cada vez más agudos
    RACHA_HUESOS_MAX: 12,         // hasta cuánto sube (12 = una octava)
    EFECTOS: {
      // v0.72: gruñido corto que sube y dos golpes secos: "grr-CHOMP"
      mordida: { VOL: 0.7, ESPERA: 70, VARIACION: 0.1, NOTAS: [
        { tipo: 'sierra', de: 120, a: 210, dura: 0.06, vol: 0.35, filtro: 0.6 },
        { tipo: 'ruido', dura: 0.06, inicio: 0.045, vol: 1, filtro: 0.45 },
        { tipo: 'triangulo', de: 190, a: 55, dura: 0.13, inicio: 0.045, vol: 0.9 },
        { tipo: 'cuadrada', de: 900, a: 380, dura: 0.03, inicio: 0.05, vol: 0.3, filtro: 0.2 }] },
      critico: { VOL: 0.7, ESPERA: 90, VARIACION: 0.06, NOTAS: [
        { tipo: 'ruido', dura: 0.12, vol: 0.8, filtro: 0.6 },
        { tipo: 'cuadrada', de: 520, a: 90, dura: 0.14, vol: 0.5, filtro: 0.3 },
        { tipo: 'triangulo', de: 1300, a: 1900, dura: 0.1, inicio: 0.02, vol: 0.4 }] },
      golpe: { VOL: 0.3, ESPERA: 90, VARIACION: 0.15, NOTAS: [
        { tipo: 'ruido', dura: 0.05, vol: 0.7, filtro: 0.7 },
        { tipo: 'triangulo', de: 220, a: 90, dura: 0.07, vol: 0.9 }] },
      muerte: { VOL: 0.42, ESPERA: 60, VARIACION: 0.15, NOTAS: [
        { tipo: 'cuadrada', de: 420, a: 70, dura: 0.16, vol: 0.45, filtro: 0.4 },
        { tipo: 'ruido', dura: 0.12, vol: 0.5, filtro: 0.6 }] },
      muerteGrande: { VOL: 0.9, ESPERA: 200, IMPORTANTE: true, NOTAS: [
        { tipo: 'ruido', dura: 0.55, vol: 0.9, filtro: 0.8 },
        { tipo: 'cuadrada', de: 300, a: 38, dura: 0.5, vol: 0.5, filtro: 0.4 },
        { tipo: 'triangulo', de: 660, a: 660, dura: 0.14, inicio: 0.3, vol: 0.5 },
        { tipo: 'triangulo', de: 990, a: 990, dura: 0.3, inicio: 0.42, vol: 0.5 }] },
      // Shar pei: la piel que se estira al guardar un golpe, el aviso de arrugas llenas y el sacudón
      pliegue: { VOL: 0.4, ESPERA: 90, VARIACION: 0.06, NOTAS: [
        { tipo: 'triangulo', de: 150, a: 330, dura: 0.09, vol: 0.9 },
        { tipo: 'seno', de: 330, a: 210, dura: 0.08, inicio: 0.07, vol: 0.6 }] },
      arrugasLlenas: { VOL: 0.5, ESPERA: 400, IMPORTANTE: true, NOTAS: [
        { tipo: 'triangulo', de: 220, a: 440, dura: 0.12, vol: 0.8 },
        { tipo: 'cuadrada', de: 587, a: 587, dura: 0.09, inicio: 0.1, vol: 0.35, filtro: 0.4 },
        { tipo: 'cuadrada', de: 784, a: 784, dura: 0.16, inicio: 0.18, vol: 0.35, filtro: 0.4 }] },
      sacudida: { VOL: 0.75, ESPERA: 150, IMPORTANTE: true, VARIACION: 0.04, NOTAS: [0, 1, 2, 3, 4, 5].map((i) => (
        { tipo: 'ruido', dura: 0.075, inicio: i * 0.062, vol: 1 - i * 0.1, filtro: i % 2 ? 0.78 : 0.6 })).concat([
        { tipo: 'triangulo', de: 170, a: 48, dura: 0.24, vol: 0.9 },
        { tipo: 'sierra', de: 95, a: 130, dura: 0.34, inicio: 0.03, vol: 0.3, filtro: 0.75 }]) },
      hueso: { VOL: 0.3, ESPERA: 35, NOTAS: [
        { tipo: 'triangulo', de: 660, a: 700, dura: 0.05, vol: 0.8 },
        { tipo: 'triangulo', de: 990, a: 990, dura: 0.09, inicio: 0.035, vol: 0.8 }] },
      dano: { VOL: 0.8, ESPERA: 150, VARIACION: 0.08, IMPORTANTE: true, NOTAS: [
        { tipo: 'sierra', de: 760, a: 330, dura: 0.17, vol: 0.45, filtro: 0.45 },
        { tipo: 'ruido', dura: 0.08, vol: 0.6, filtro: 0.7 }] },
      comer: { VOL: 0.6, ESPERA: 80, NOTAS: [
        { tipo: 'ruido', dura: 0.05, vol: 0.7, filtro: 0.4 },
        { tipo: 'ruido', dura: 0.05, inicio: 0.09, vol: 0.7, filtro: 0.4 },
        { tipo: 'triangulo', de: 520, a: 780, dura: 0.14, inicio: 0.16, vol: 0.6 }] },
      objeto: { VOL: 0.5, ESPERA: 80, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 523, dura: 0.1, vol: 0.4, filtro: 0.3 },
        { tipo: 'cuadrada', de: 659, dura: 0.1, inicio: 0.07, vol: 0.4, filtro: 0.3 },
        { tipo: 'cuadrada', de: 784, dura: 0.22, inicio: 0.14, vol: 0.4, filtro: 0.3 }] },
      ultra: { VOL: 0.7, ESPERA: 300, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 523, dura: 0.12, vol: 0.35, filtro: 0.2 },
        { tipo: 'cuadrada', de: 659, dura: 0.12, inicio: 0.09, vol: 0.35, filtro: 0.2 },
        { tipo: 'cuadrada', de: 784, dura: 0.12, inicio: 0.18, vol: 0.35, filtro: 0.2 },
        { tipo: 'cuadrada', de: 1047, dura: 0.5, inicio: 0.27, vol: 0.35, filtro: 0.2 },
        { tipo: 'triangulo', de: 1568, dura: 0.5, inicio: 0.33, vol: 0.4 }] },
      ladrido: { VOL: 0.6, ESPERA: 120, VARIACION: 0.08, NOTAS: [
        { tipo: 'sierra', de: 330, a: 170, dura: 0.12, vol: 0.6, filtro: 0.55 },
        { tipo: 'ruido', dura: 0.06, vol: 0.4, filtro: 0.6 },
        { tipo: 'sierra', de: 380, a: 160, dura: 0.14, inicio: 0.13, vol: 0.6, filtro: 0.55 }] },
      sprint: { VOL: 0.55, ESPERA: 120, NOTAS: [
        { tipo: 'ruido', dura: 0.28, vol: 0.7, filtro: 0.75 },
        { tipo: 'triangulo', de: 240, a: 880, dura: 0.2, vol: 0.4 }] },
      esquive: { VOL: 0.45, ESPERA: 120, NOTAS: [
        { tipo: 'ruido', dura: 0.16, vol: 0.6, filtro: 0.6 },
        { tipo: 'triangulo', de: 420, a: 760, dura: 0.12, vol: 0.35 }] },
      logro: { VOL: 0.6, ESPERA: 500, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 659, dura: 0.12, vol: 0.3, filtro: 0.3 },
        { tipo: 'cuadrada', de: 988, dura: 0.35, inicio: 0.1, vol: 0.3, filtro: 0.3 }] },
      aviso: { VOL: 0.5, ESPERA: 400, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 440, dura: 0.14, vol: 0.4, filtro: 0.4 },
        { tipo: 'cuadrada', de: 349, dura: 0.3, inicio: 0.15, vol: 0.4, filtro: 0.4 }] },
      jefe: { VOL: 0.9, ESPERA: 400, IMPORTANTE: true, NOTAS: [
        { tipo: 'sierra', de: 130, a: 52, dura: 1.0, vol: 0.6, filtro: 0.6 },
        { tipo: 'sierra', de: 98, a: 41, dura: 1.0, inicio: 0.05, vol: 0.5, filtro: 0.6 },
        { tipo: 'ruido', dura: 0.7, vol: 0.4, filtro: 0.85 }] },
      // Rincón de apuestas (src/scenes/ApuestasScene.js)
      apuestaHueso: { VOL: 0.35, ESPERA: 30, VARIACION: 0.12, NOTAS: [
        { tipo: 'triangulo', de: 900, a: 620, dura: 0.05, vol: 0.8 }, { tipo: 'ruido', dura: 0.03, vol: 0.4, filtro: 0.5 }] },
      apuestaMarcar: { VOL: 0.4, ESPERA: 40, NOTAS: [
        { tipo: 'triangulo', de: 420, a: 300, dura: 0.06, vol: 0.9 }, { tipo: 'ruido', dura: 0.02, vol: 0.4, filtro: 0.7 }] },
      apuestaAgitar: { VOL: 0.5, ESPERA: 50, VARIACION: 0.25, NOTAS: [
        { tipo: 'ruido', dura: 0.04, vol: 0.6, filtro: 0.45 }, { tipo: 'cuadrada', de: 1500, a: 900, dura: 0.025, vol: 0.25, filtro: 0.3 },
        { tipo: 'cuadrada', de: 1150, a: 700, dura: 0.03, inicio: 0.035, vol: 0.25, filtro: 0.3 }] },
      apuestaGolpe: { VOL: 0.8, ESPERA: 40, VARIACION: 0.12, NOTAS: [
        { tipo: 'triangulo', de: 260, a: 110, dura: 0.08, vol: 0.9 }, { tipo: 'ruido', dura: 0.04, vol: 0.6, filtro: 0.6 },
        { tipo: 'cuadrada', de: 1300, a: 800, dura: 0.02, vol: 0.2, filtro: 0.3 }] },
      apuestaGana: { VOL: 0.6, ESPERA: 300, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 523, dura: 0.1, vol: 0.35, filtro: 0.3 }, { tipo: 'cuadrada', de: 659, dura: 0.1, inicio: 0.08, vol: 0.35, filtro: 0.3 },
        { tipo: 'cuadrada', de: 784, dura: 0.1, inicio: 0.16, vol: 0.35, filtro: 0.3 }, { tipo: 'cuadrada', de: 1047, dura: 0.32, inicio: 0.24, vol: 0.35, filtro: 0.3 }] },
      apuestaPierde: { VOL: 0.5, ESPERA: 300, IMPORTANTE: true, NOTAS: [
        { tipo: 'sierra', de: 233, a: 226, dura: 0.2, vol: 0.4, filtro: 0.7 }, { tipo: 'sierra', de: 220, a: 212, dura: 0.2, inicio: 0.2, vol: 0.4, filtro: 0.7 },
        { tipo: 'sierra', de: 207, a: 150, dura: 0.5, inicio: 0.4, vol: 0.45, filtro: 0.7 }] },
      apuestaGato: { VOL: 0.9, ESPERA: 400, IMPORTANTE: true, NOTAS: [
        { tipo: 'sierra', de: 520, a: 980, dura: 0.2, vol: 0.4, filtro: 0.5 }, { tipo: 'sierra', de: 980, a: 480, dura: 0.42, inicio: 0.15, vol: 0.5, filtro: 0.5 },
        { tipo: 'triangulo', de: 1040, a: 960, dura: 0.12, inicio: 0.12, vol: 0.4 }] },
      victoria: { VOL: 0.7, ESPERA: 500, IMPORTANTE: true, NOTAS: [
        { tipo: 'cuadrada', de: 523, dura: 0.18, vol: 0.35, filtro: 0.3 },
        { tipo: 'cuadrada', de: 659, dura: 0.18, inicio: 0.15, vol: 0.35, filtro: 0.3 },
        { tipo: 'cuadrada', de: 784, dura: 0.18, inicio: 0.3, vol: 0.35, filtro: 0.3 },
        { tipo: 'cuadrada', de: 1047, dura: 0.8, inicio: 0.45, vol: 0.35, filtro: 0.3 },
        { tipo: 'triangulo', de: 262, dura: 0.9, inicio: 0.45, vol: 0.5 }] },
      derrota: { VOL: 0.7, ESPERA: 500, IMPORTANTE: true, NOTAS: [
        { tipo: 'triangulo', de: 392, a: 370, dura: 0.3, vol: 0.6 },
        { tipo: 'triangulo', de: 311, a: 294, dura: 0.3, inicio: 0.25, vol: 0.6 },
        { tipo: 'triangulo', de: 262, a: 175, dura: 0.8, inicio: 0.5, vol: 0.7 }] }
    }
  },

  // ---------------------------------------------------------------
  //  ONLINE: inicio de sesión con Google y ranking (src/online.js,
  //  src/scenes/RankingScene.js). Usa Supabase.
  //  Solo funciona en la versión online (https://lomito-survivor.vercel.app). Con doble clic
  //  (file://) o sin internet el juego sigue igual, sin ranking.
  //  La base de datos se crea con supabase/migraciones/001_ranking.sql
  // ---------------------------------------------------------------
  ONLINE: {
    ACTIVO: true,               // false = apaga el login y el ranking aunque haya internet

    // Datos del proyecto de Supabase (Project Settings → API).
    // La llave "anon" es pública: está hecha para ir en la página. La seguridad
    // la ponen las reglas (RLS) de la base de datos.
    // ¡NUNCA pongas aquí la llave service_role!
    SUPABASE_URL: 'https://dcucfiryrrbgiepwlwja.supabase.co',
    SUPABASE_LLAVE_ANON: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRjdWNmaXJ5cnJiZ2llcHdsd2phIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxNTk4MzIsImV4cCI6MjExMTczNTgzMn0.g_iFeeODfvUnO1Ynvk7R5ZI96ni5nwrU1Xoew1fVJ4w',

    // Apodo: se elige la primera vez que entras (letras, números, espacio, _ . -)
    APODO_MIN: 3,
    APODO_MAX: 16,

    // Progreso en la nube (v0.75, src/nube.js): huesitos, tesoros, mejoras y logros siguen a la cuenta.
    // Necesita la tabla de supabase/migraciones/004_progreso.sql; sin ella se apaga solo.
    NUBE: true,
    NUBE_CADA_MS: 5000,         // cada cuánto revisa si hay algo nuevo que guardar (nunca en medio de una partida)
    NUBE_REINTENTO_MS: 60000,   // si falla (sin internet), vuelve a intentar después de este rato
    NUBE_REVISAR_MS: 60000,     // al volver a la pestaña después de este rato, mira si guardaste en otro equipo

    RANKING_CANTIDAD: 50,       // cuántos puestos muestra el ranking (más abajo solo se ve el tuyo)
    RANKING_MEMORIA_MS: 60000,  // una tabla ya vista no se vuelve a pedir hasta que pasa este rato (o con Actualizar)
    ESPERA_MAXIMA_MS: 12000,    // si el servidor no contesta en este rato, se avisa
    PENDIENTES_MAXIMO: 20,      // partidas sin enviar que se guardan en el navegador para mandarlas después
    PAGINA: 'lomito-survivor.vercel.app', // la dirección que se muestra a quien juega sin conexión

    // Puntaje de una partida (se muestra en la pantalla final y va al ranking):
    //   segundos × POR_SEGUNDO + nivel × POR_NIVEL + enemigos × POR_ENEMIGO
    //   + JEFE (si derrotaste al jefe) + AMANECER (si sobreviviste la noche)
    // OJO: la base de datos vuelve a calcular el puntaje con estos mismos números
    // (función calcular_puntaje en supabase/migraciones/001_ranking.sql).
    // Si cambias algo aquí, cámbialo también allá (con una migración nueva).
    // No hay multiplicador por lugar: los difíciles ya dan más por enemigo (llegan más) y cada uno
    // tiene su propia tabla (005_ranking_mapas.sql).
    PUNTAJE: {
      POR_SEGUNDO: 10,
      POR_NIVEL: 50,
      POR_ENEMIGO: 5,
      JEFE: 2000,
      AMANECER: 3000
    },
    // Máximo de segundos que se envían (la noche dura NOCHE.DURACION_MINUTOS más un
    // margen por si el jefe sigue vivo a las 06:00). Debe ser igual al CHECK de la base de datos.
    // Otros límites de la base (005_ranking_mapas.sql) que hay que cambiar con una migración nueva si cambian
    // aquí: las razas, los lugares, que el jefe sale a los 9 minutos (JEFE.MINUTO) y 1 nivel cada 3 s como máximo.
    SEGUNDOS_MAXIMOS: 1200
  }
};
