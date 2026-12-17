// ===== RECETARIO PERUANO: platos y tragos =====
// Archivo independiente. Rocky muestra la foto, dice los ingredientes y te guía paso a paso.
// Fotos (carpeta platos/):  ceviche, lomo-saltado, aji-de-gallina, causa-rellena, arroz-con-pollo, papa-a-la-huancaina,
//         anticuchos, tallarines-verdes, carapulcra, sopa-seca, arroz-chaufa, papa-rellena, seco-de-pollo, cau-cau   (todas .jpg)
// Fotos (carpeta tragos/):  pisco-sour, chilcano, capitan, algarrobina, chicha-morada, maracuya-sour, aguaymanto-sour,
//         pisco-punch, vaina, emoliente   (todas .jpg)
//
// Por voz (cuando está atento):
//   "receta del ceviche"  ·  "¿cómo se prepara el lomo saltado?"  ·  "ingredientes de la causa"
//   "receta del pisco sour"  ·  "cómo se hace un chilcano"  ·  "qué recetas tienes"  ·  "qué tragos tienes"
//   Con la receta abierta: "ingredientes"  ·  "preparación" / "empezar"  ·  "siguiente"  ·  "anterior"
//                          "repite"  ·  "cierra la receta"
// Cárgalo DESPUÉS de imagenes.js en index.html:  <script src="recetario.js"></script>
(() => {
  const SEG_AUTOCIERRE = 300;                  // la tarjeta se cierra sola tras 5 min sin usarla
  const TOPE_PX = 98;                         // espacio libre arriba (para que se vea la hora). Súbelo si aún la tapa
  const FOTO_VH = 32;                          // alto máximo de la foto (% de la pantalla). La foto se ve COMPLETA; súbelo para foto más grande
  const DEPURAR = true;                        // true = borde ROJO en la tarjeta para confirmar que este archivo se carga. Ponlo en false al terminar
  const BAJO_PX = 100;                         // hasta dónde llega la tarjeta por ABAJO (distancia al borde inferior). Más alto = tarjeta más corta

  // ---------- Las recetas ----------
  // Para agregar una nueva: copia un bloque, cambia los datos y pon su foto en la carpeta indicada.
  // tipo: 'plato' o 'trago'   ·   cierre: frase final opcional que dice Rocky al terminar
  const CUIDADO = ' Y recuerda: si tomas alcohol, que sea con responsabilidad.';
  const RECETAS = [
    // ===================== PLATOS =====================
    {
      tipo: 'plato', id: 'ceviche', nombre: 'Ceviche', para: 'para 4 personas',
      foto: 'platos/ceviche.jpg',
      claves: /\b(ceviche|cebiche|seviche)\b/,
      resumen: 'El plato bandera del Perú: pescado fresco "cocido" en limón.',
      ingredientes: [
        '800 gramos de filete de pescado blanco muy fresco (lenguado, corvina o pejerrey)',
        'El jugo de 20 limones, más o menos una taza',
        '1 cebolla roja grande en pluma fina',
        '1 ají limo, o ají amarillo, picado sin venas ni pepas',
        '1 diente de ajo pequeño, molido',
        '2 cucharadas de culantro picado',
        '1 cucharadita de sal, y una pizca de pimienta',
        '2 camotes sancochados, en rodajas',
        '2 choclos sancochados, desgranados',
        'Hojas de lechuga y un poco de cancha para acompañar',
      ],
      pasos: [
        'Lava la cebolla en pluma con agua fría y sal por cinco minutos. Escúrrela bien. Así pierde el picor fuerte.',
        'Corta el pescado en cubos de dos centímetros y ponlo en un bol grande. Mantenlo frío.',
        'Sazona el pescado con la sal, la pimienta, el ajo molido y el ají limo picado. Mezcla suavemente.',
        'Agrega el jugo de limón recién exprimido y la cebolla. Revuelve y deja reposar solo de tres a cinco minutos. El pescado debe quedar jugoso por dentro.',
        'Prueba y corrige la sal y el limón. Añade el culantro picado al final.',
        'Sirve de inmediato en platos hondos, con su leche de tigre. Acompaña con el camote, el choclo, la lechuga y la cancha.',
      ],
    },
    {
      tipo: 'plato', id: 'lomo-saltado', nombre: 'Lomo saltado', para: 'para 4 personas',
      foto: 'platos/lomo-saltado.jpg',
      claves: /\b(lomo saltado|lomito saltado|lomo)\b/,
      resumen: 'La fusión criolla y china: lomo salteado al wok con papas fritas.',
      ingredientes: [
        '600 gramos de lomo fino de res, cortado en tiras',
        '2 cebollas rojas grandes, en gajos gruesos',
        '3 tomates firmes, en gajos',
        '1 ají amarillo, en tiras',
        '3 cucharadas de sillao, la salsa de soya',
        '1 cucharada de vinagre tinto',
        '2 dientes de ajo picados',
        'Comino, pimienta y sal al gusto',
        '4 papas amarillas grandes, para freír',
        '2 tazas de arroz blanco cocido',
        'Culantro picado y aceite',
      ],
      pasos: [
        'Corta las papas en bastones, fríelas en aceite caliente hasta que estén doradas y resérvalas.',
        'Sazona la carne con sal, pimienta y comino. Mezcla el sillao con el vinagre en una taza.',
        'Calienta muy bien el wok o una sartén grande con aceite. Es clave que esté bien caliente.',
        'Saltea la carne en tandas, sin amontonar, un minuto por lado, hasta que dore. Resérvala.',
        'En el mismo wok, saltea el ajo, la cebolla y el ají amarillo por un minuto. Deben quedar crocantes.',
        'Devuelve la carne, agrega el tomate y la mezcla de sillao y vinagre. Salta todo por un minuto más.',
        'Apaga el fuego, añade el culantro picado y las papas fritas, y mezcla rápido.',
        'Sirve enseguida, acompañado con el arroz blanco.',
      ],
    },
    {
      tipo: 'plato', id: 'aji-de-gallina', nombre: 'Ají de gallina', para: 'para 4 personas',
      foto: 'platos/aji-de-gallina.jpg',
      claves: /\b(aji de gallina)\b/,
      resumen: 'Una cremosa salsa de ají amarillo con pollo deshilachado.',
      ingredientes: [
        '500 gramos de pechuga de pollo',
        '4 rebanadas de pan de molde, sin corteza',
        '1 lata de leche evaporada',
        '3 ajíes amarillos, o media taza de pasta de ají amarillo',
        '1 cebolla roja mediana, picada fina',
        '2 dientes de ajo picados',
        '3 cucharadas de queso parmesano rallado',
        '3 cucharadas de nueces o maní molido',
        'Sal, pimienta y un poco de aceite',
        '4 papas amarillas sancochadas',
        '2 huevos duros, aceitunas negras y 2 tazas de arroz blanco, para servir',
      ],
      pasos: [
        'Hierve la pechuga con un poco de sal hasta que esté tierna. Sácala, deshilácha y guarda un poco del caldo.',
        'Remoja el pan en la leche evaporada. Licúalo con el ají amarillo hasta tener una crema suave.',
        'En una olla, calienta aceite y sofríe la cebolla y el ajo a fuego medio hasta que estén transparentes.',
        'Agrega la crema de ají y el pan, y cocina cinco minutos moviendo siempre. Si está muy espesa, suéltala con el caldo.',
        'Incorpora el pollo deshilachado, las nueces y el queso parmesano. Cocina cinco minutos más y rectifica la sal.',
        'Sirve sobre las papas amarillas en rodajas, con el huevo duro, las aceitunas y el arroz blanco al lado.',
      ],
    },
    {
      tipo: 'plato', id: 'causa-rellena', nombre: 'Causa rellena', para: 'para 4 personas',
      foto: 'platos/causa-rellena.jpg',
      claves: /\b(causa rellena|causa limena|causa)\b/,
      resumen: 'Una torre fría de papa amarilla sazonada con limón y ají, rellena de pollo.',
      ingredientes: [
        '1 kilo de papa amarilla',
        'El jugo de 4 limones',
        '3 cucharadas de pasta de ají amarillo',
        '3 cucharadas de aceite',
        'Sal al gusto',
        '300 gramos de pechuga de pollo cocida y deshilachada',
        'Media taza de mayonesa',
        '1 cebolla pequeña picada fina',
        '2 paltas maduras, en rodajas',
        '2 huevos duros y aceitunas negras, para decorar',
      ],
      pasos: [
        'Sancocha las papas con cáscara hasta que estén suaves. Pélalas calientes y aplástalas hasta tener un puré sin grumos.',
        'Deja entibiar y amasa con la pasta de ají amarillo, el aceite, el jugo de limón y la sal, hasta que quede una masa suave y uniforme.',
        'Mezcla el pollo deshilachado con la mayonesa, la cebolla picada y una pizca de sal.',
        'Cubre un molde con film. Pon una capa de masa de papa y apriétala bien.',
        'Extiende el relleno de pollo y encima unas rodajas de palta.',
        'Cubre con otra capa de masa y presiona suavemente. Lleva a la refrigeradora por 30 minutos.',
        'Desmolda, decora con rodajas de huevo duro, aceitunas y palta, y sirve bien fría.',
      ],
    },

    {
      tipo: 'plato', id: 'arroz-con-pollo', nombre: 'Arroz con pollo', para: 'para 4 personas',
      foto: 'platos/arroz-con-pollo.jpg',
      claves: /\b(arroz con pollo)\b/,
      resumen: 'Un arroz verde y sabroso, con culantro, cerveza y pollo tierno.',
      ingredientes: [
        '4 presas de pollo, entre muslos y piernas',
        '2 tazas de arroz',
        'Un atado de culantro, licuado con un poco de agua',
        '2 cucharadas de pasta de ají amarillo',
        '1 cebolla roja grande, picada fina',
        '3 dientes de ajo, molidos',
        'Media taza de cerveza rubia',
        '4 tazas de caldo de pollo caliente',
        '1 zanahoria en cubitos y 1 taza de arvejas',
        '1 pimiento rojo en tiras, para decorar',
        'Aceite, sal, pimienta y comino',
      ],
      pasos: [
        'Sazona las presas con sal, pimienta, comino y un poco del ajo molido. Déjalas reposar quince minutos.',
        'En una olla grande, dora el pollo en aceite caliente por todos lados y retíralo.',
        'En la misma olla sofríe la cebolla, el ajo restante y la pasta de ají amarillo por cinco minutos.',
        'Agrega el culantro licuado y cocina dos minutos más. Vierte la cerveza y deja hervir un momento.',
        'Regresa el pollo, añade el caldo caliente y cocina tapado por quince minutos.',
        'Agrega el arroz, la zanahoria y las arvejas. Corrige la sal, cocina a fuego fuerte hasta que se seque el caldo, baja al mínimo, tapa y deja de quince a veinte minutos.',
        'Sirve con una presa de pollo encima, decora con las tiras de pimiento y acompaña con salsa criolla.',
      ],
    },
    {
      tipo: 'plato', id: 'papa-a-la-huancaina', nombre: 'Papa a la huancaína', para: 'para 4 personas',
      foto: 'platos/papa-a-la-huancaina.jpg',
      claves: /\b(papa a la huancaina|papas a la huancaina|papa huancaina|huancaina)\b/,
      resumen: 'Papas amarillas bañadas en una cremosa salsa de ají amarillo y queso.',
      ingredientes: [
        '6 papas amarillas medianas',
        '4 ajíes amarillos frescos, sin venas ni pepas, o 3 cucharadas de pasta de ají amarillo',
        '250 gramos de queso fresco',
        '6 galletas de soda',
        'Media taza de leche evaporada',
        'Media taza de aceite',
        'Sal al gusto',
        'Hojas de lechuga, huevos duros y aceitunas negras, para servir',
      ],
      pasos: [
        'Sancocha las papas en agua con sal hasta que estén blandas. Pélalas y déjalas enfriar.',
        'Si usas ajíes frescos, hiérvelos cinco minutos para quitarles el picor fuerte y escúrrelos.',
        'Licúa el ají amarillo con el queso fresco, las galletas de soda y la leche evaporada.',
        'Sin apagar la licuadora, agrega el aceite en hilo y la sal, hasta lograr una crema espesa y suave. Si queda muy espesa, añade un poco más de leche.',
        'Sirve las papas en rodajas sobre hojas de lechuga y báñalas con la crema.',
        'Decora con huevo duro y aceitunas negras.',
      ],
    },
    {
      tipo: 'plato', id: 'anticuchos', nombre: 'Anticuchos', para: 'para 4 personas',
      foto: 'platos/anticuchos.jpg',
      claves: /\b(anticuchos?)\b/,
      resumen: 'Brochetas de corazón de res marinadas en ají panca y asadas a la parrilla.',
      ingredientes: [
        '1 kilo de corazón de res limpio, en cubos de tres centímetros',
        '3 cucharadas de pasta de ají panca',
        '4 dientes de ajo, molidos',
        'Media taza de vinagre tinto',
        '1 cucharadita de comino molido',
        '1 cucharadita de orégano seco',
        'Sal y pimienta al gusto',
        'Un cuarto de taza de aceite, más un poco para bañar',
        'Palitos de brocheta, remojados en agua',
        'Papas sancochadas y choclo desgranado, para acompañar',
        'Salsa de rocoto, para servir',
      ],
      pasos: [
        'Limpia bien el corazón, retirando la grasa y los nervios, y córtalo en cubos.',
        'Mezcla el vinagre, la pasta de ají panca, el ajo, el comino, el orégano, la sal, la pimienta y el aceite para hacer el adobo.',
        'Baña la carne con el adobo y déjala marinar en la refrigeradora por lo menos cuatro horas, o mejor toda la noche.',
        'Ensarta los cubos en los palitos de brocheta.',
        'Asa en una parrilla muy caliente, de tres a cuatro minutos por lado, bañando con adobo y un poco de aceite para que no se resequen.',
        'Sirve de inmediato con papas sancochadas, choclo y salsa de rocoto.',
      ],
    },
    {
      tipo: 'plato', id: 'tallarines-verdes', nombre: 'Tallarines verdes', para: 'para 4 personas',
      foto: 'platos/tallarines-verdes.jpg',
      claves: /\b(tallarin verde|tallarines verdes|tallarines|tallarin)\b/,
      resumen: 'Pasta con una cremosa salsa de albahaca y espinaca, al estilo peruano.',
      ingredientes: [
        '500 gramos de tallarines',
        '2 tazas de hojas de albahaca fresca',
        '300 gramos de espinaca, sin tallos',
        '200 gramos de queso fresco',
        'Media taza de leche evaporada',
        '3 dientes de ajo',
        '3 cucharadas de aceite',
        'Media taza de queso parmesano rallado',
        'Sal y pimienta al gusto',
        '4 bistecs a la plancha, para acompañar',
      ],
      pasos: [
        'Hierve los tallarines en abundante agua con sal hasta que estén al dente. Escúrrelos y resérvalos.',
        'Escalda la espinaca en agua hirviendo por un minuto y pásala enseguida a agua fría, para que conserve su color verde.',
        'Licúa la espinaca, la albahaca, el ajo, el queso fresco y la leche evaporada hasta obtener una crema verde y espesa.',
        'Calienta el aceite en una olla grande, vierte la crema y cocina cinco minutos a fuego bajo, moviendo sin parar. Sazona con sal y pimienta.',
        'Agrega los tallarines y el parmesano, y mezcla hasta que queden bien cubiertos con la salsa.',
        'Sirve caliente, con un bistec a la plancha al costado.',
      ],
    },
    {
      tipo: 'plato', id: 'carapulcra', nombre: 'Carapulcra', para: 'para 4 personas',
      foto: 'platos/carapulcra.jpg',
      claves: /\b(carapulcra|carapulca)\b/,
      resumen: 'Guiso ancestral de papa seca con cerdo, maní y ají panca. Se sirve junto a la sopa seca.',
      ingredientes: [
        '400 gramos de papa seca picada',
        '500 gramos de carne de cerdo, en trozos',
        '1 cebolla grande, picada fina',
        '4 dientes de ajo, molidos',
        '3 cucharadas de pasta de ají panca',
        '1 cucharada de pasta de ají amarillo',
        '1 cucharadita de comino',
        '2 clavos de olor y 1 ramita de canela',
        '2 tazas de caldo de carne caliente',
        'Media taza de maní tostado y molido',
        'Un cuadrito de chocolate amargo',
        'Aceite y sal',
        'Arroz blanco, para acompañar',
      ],
      pasos: [
        'Tuesta la papa seca en una sartén sin aceite por cinco minutos. Luego remójala en agua tibia por veinte minutos y escúrrela.',
        'Sazona el cerdo con sal y comino, y dóralo en una olla con aceite caliente.',
        'Agrega la cebolla, el ajo y las pastas de ají, y sofríe por diez minutos, hasta que el aderezo espese.',
        'Incorpora la papa seca escurrida, los clavos y la canela, y mezcla bien.',
        'Añade el caldo caliente y cocina tapado a fuego bajo de cuarenta minutos a una hora, removiendo de vez en cuando, hasta que la papa y el cerdo estén suaves. Si hace falta, agrega más caldo.',
        'Agrega el maní molido y el chocolate, y cocina diez minutos más, hasta que espese.',
        'Sirve con arroz blanco, o junto a la sopa seca.',
      ],
    },
    {
      tipo: 'plato', id: 'sopa-seca', nombre: 'Sopa seca', para: 'para 4 personas',
      foto: 'platos/sopa-seca.jpg',
      claves: /\b(sopa seca)\b/,
      resumen: 'Tallarines con una sabrosa salsa de carne y albahaca, típica de Chincha.',
      ingredientes: [
        '400 gramos de tallarines',
        '400 gramos de carne de res, en trozos pequeños',
        '1 cebolla grande, picada fina',
        '4 dientes de ajo, molidos',
        '2 cucharadas de pasta de ají panca',
        '2 tomates, pelados y picados',
        '1 taza de albahaca fresca, picada',
        '1 cucharadita de orégano seco',
        '1 taza de caldo de carne',
        'Queso parmesano rallado, para servir',
        'Aceite, sal, pimienta y comino',
      ],
      pasos: [
        'Hierve los tallarines en agua con sal y un chorrito de aceite hasta que estén al dente. Escúrrelos y resérvalos.',
        'Sazona la carne con sal, pimienta y comino, y dórala en una olla con aceite caliente.',
        'Agrega la cebolla, el ajo y la pasta de ají panca, y sofríe por cinco minutos.',
        'Añade los tomates y el orégano, y cocina cinco minutos más.',
        'Vierte el caldo, tapa y cocina a fuego bajo de treinta a cuarenta minutos, hasta que la carne esté suave y la salsa espesa.',
        'Incorpora la albahaca picada y cocina un minuto más.',
        'Mezcla la salsa con los tallarines para que se impregnen y sirve con queso parmesano. Es el acompañante clásico de la carapulcra.',
      ],
    },
    {
      tipo: 'plato', id: 'arroz-chaufa', nombre: 'Arroz chaufa', para: 'para 4 personas',
      foto: 'platos/arroz-chaufa.jpg',
      claves: /\b(arroz chaufa|chaufa)\b/,
      resumen: 'El arroz frito de la cocina chifa, con pollo, tortilla de huevo y cebolla china.',
      ingredientes: [
        '4 tazas de arroz cocido del día anterior, frío',
        '1 pechuga de pollo, en cubitos',
        '3 huevos, batidos',
        '4 tallos de cebolla china, en rodajas finas',
        '1 cucharada de kion rallado',
        '2 dientes de ajo, molidos',
        '1 pimiento rojo pequeño, en cubitos',
        '4 cucharadas de salsa de soya',
        '1 cucharada de aceite de ajonjolí',
        'Aceite, sal y pimienta',
      ],
      pasos: [
        'Sazona el pollo con sal, pimienta y un poco de salsa de soya. Saltéalo en un wok o sartén grande, bien caliente y con aceite, hasta que dore. Retíralo.',
        'Prepara una tortilla fina con los huevos y córtala en tiras.',
        'En el mismo wok, a fuego fuerte, saltea el ajo y el kion por medio minuto. Agrega el pimiento y cocina un minuto.',
        'Añade el arroz frío y saltea sin parar, soltando los granos, de tres a cinco minutos.',
        'Vierte la salsa de soya y el aceite de ajonjolí por los costados del wok y mezcla bien.',
        'Regresa el pollo y la tortilla, apaga el fuego, agrega la cebolla china y sirve de inmediato.',
      ],
    },
    {
      tipo: 'plato', id: 'papa-rellena', nombre: 'Papa rellena', para: 'para 4 personas',
      foto: 'platos/papa-rellena.jpg',
      claves: /\b(papa rellena|papas rellenas)\b/,
      resumen: 'Una masa suave de papa rellena de carne sazonada, frita hasta quedar dorada.',
      ingredientes: [
        '1 kilo de papas amarillas, sancochadas',
        '300 gramos de carne molida',
        '1 cebolla roja mediana, picada fina',
        '2 dientes de ajo, molidos',
        '1 cucharada de pasta de ají panca',
        '2 huevos duros, picados',
        '6 aceitunas negras, en trozos',
        '3 cucharadas de pasas',
        '1 cucharadita de comino',
        'Media taza de harina y 1 huevo batido, para pasar las papas',
        'Aceite abundante, para freír',
        'Sal y pimienta',
        'Salsa criolla, para acompañar',
      ],
      pasos: [
        'Pela las papas aún calientes y prénsalas hasta tener un puré sin grumos. Sazona con sal y amasa hasta formar una masa suave. Deja enfriar.',
        'Prepara el relleno: sofríe la cebolla, el ajo y el ají panca. Agrega la carne molida, el comino, la sal y la pimienta, y cocina diez minutos hasta que quede seca.',
        'Retira del fuego y mezcla con las aceitunas, las pasas y el huevo duro. Deja enfriar.',
        'Toma una porción de masa, aplástala en la palma de tu mano húmeda, pon una cucharada de relleno y cierra dándole forma ovalada.',
        'Pasa cada papa por harina y luego por huevo batido.',
        'Fríe en aceite bien caliente hasta que estén doradas. Escúrrelas en papel absorbente y sirve con salsa criolla.',
      ],
    },
    {
      tipo: 'plato', id: 'seco-de-pollo', nombre: 'Seco de pollo', para: 'para 4 personas',
      foto: 'platos/seco-de-pollo.jpg',
      claves: /\b(seco de pollo|seco de gallina)\b/,
      resumen: 'Pollo guisado en una salsa verde de culantro, ají amarillo y cerveza.',
      ingredientes: [
        '4 presas de pollo, entre muslos y piernas',
        'Un atado grande de culantro, licuado con un poco de agua',
        '1 cebolla roja grande, picada fina',
        '4 dientes de ajo, molidos',
        '2 cucharadas de pasta de ají amarillo',
        'Media taza de cerveza',
        '1 taza de caldo de pollo',
        '2 papas amarillas, en cuartos',
        'Media taza de arvejas',
        'Aceite, sal, pimienta y comino',
        'Frejoles canarios, arroz blanco y salsa criolla, para acompañar',
      ],
      pasos: [
        'Sazona las presas con sal, pimienta y comino.',
        'Dora el pollo en una olla con aceite caliente y resérvalo.',
        'En la misma olla sofríe la cebolla, el ajo y el ají amarillo por cinco minutos.',
        'Agrega el culantro licuado y cocina cinco minutos más, hasta que la salsa tome un verde oscuro y suelte aceite.',
        'Regresa el pollo, vierte la cerveza y el caldo, tapa y cocina a fuego bajo.',
        'A mitad de la cocción, unos quince minutos, añade las papas y las arvejas. Cocina hasta que el pollo y las papas estén suaves.',
        'Sirve con frejoles canarios, arroz blanco y salsa criolla.',
      ],
    },
    {
      tipo: 'plato', id: 'cau-cau', nombre: 'Cau cau', para: 'para 4 personas',
      foto: 'platos/cau-cau.jpg',
      claves: /\b(cau cau|caucau|cau-cau)\b/,
      resumen: 'Guiso criollo de mondongo en cubitos, con papa, arvejas y hierbabuena.',
      ingredientes: [
        '1 kilo de mondongo, bien limpio y lavado con limón',
        '1 cebolla roja, picada fina',
        '4 dientes de ajo, molidos',
        '2 cucharadas de pasta de ají amarillo',
        '1 cucharadita de palillo, o cúrcuma en polvo',
        '1 cucharadita de comino',
        '2 papas amarillas, en cubitos',
        '1 taza de arvejas',
        '2 ramitas de hierbabuena',
        'Aceite, sal y pimienta',
        'Arroz blanco, para acompañar',
      ],
      pasos: [
        'Hierve el mondongo en agua con sal hasta que esté suave: unos cuarenta minutos en olla a presión, o más de una hora en olla común. Escúrrelo, reserva el caldo, déjalo enfriar y córtalo en cubitos.',
        'En una olla, sofríe en aceite la cebolla, el ajo, el ají amarillo, el palillo y el comino por cinco a siete minutos.',
        'Agrega el mondongo en cubitos, mezcla bien y vierte dos tazas del caldo donde lo hirviste.',
        'Añade las papas y cocina quince minutos, hasta que estén blandas y el caldo espese un poco.',
        'Incorpora las arvejas y la hierbabuena, corrige la sal y cocina cinco minutos más.',
        'Sirve bien caliente, con arroz blanco.',
      ],
    },

    // ===================== TRAGOS =====================
    {
      tipo: 'trago', id: 'pisco-sour', nombre: 'Pisco sour', para: 'para 4 tragos',
      foto: 'tragos/pisco-sour.jpg',
      claves: /\b(pisco sour|pisco sauer|pisco sauer)\b/,
      resumen: 'El trago bandera del Perú: pisco, limón y una espuma suave.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta, o sea, ocho onzas',
        '120 mililitros de jugo de limón recién exprimido',
        '90 mililitros de jarabe de goma, o azúcar disuelta en agua',
        '2 claras de huevo',
        'Una taza de hielo en cubos',
        'Gotas de amargo de angostura, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, el jugo de limón, el jarabe de goma y las claras de huevo.',
        'Agrega el hielo y licúa solo de diez a quince segundos. Si licúas más, el hielo se deshace y el trago queda aguado.',
        'Cuela y sirve en vasos o copas frías, sin hielo.',
        'Deja reposar un momento para que se forme la espuma arriba.',
        'Decora con tres gotas de amargo de angostura sobre la espuma. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'chilcano', nombre: 'Chilcano de pisco', para: 'para 4 tragos',
      foto: 'tragos/chilcano.jpg',
      claves: /\b(chilcano|chilcano de pisco)\b/,
      resumen: 'Un trago largo y refrescante: pisco, limón y ginger ale.',
      cierre: CUIDADO,
      ingredientes: [
        '200 mililitros de pisco',
        'El jugo de 2 limones',
        '600 mililitros de ginger ale bien frío',
        'Hielo en cubos',
        'Rodajas de limón, para decorar',
        'Gotas de amargo de angostura, opcional',
      ],
      pasos: [
        'Llena cuatro vasos altos con hielo hasta arriba.',
        'En cada vaso echa cincuenta mililitros de pisco y un chorrito de jugo de limón.',
        'Completa con ginger ale, sin llenar del todo, y mezcla muy suavemente con una cuchara larga.',
        'Decora con una rodaja de limón y, si quieres, unas gotas de amargo de angostura. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'capitan', nombre: 'Capitán', para: 'para 4 tragos',
      foto: 'tragos/capitan.jpg',
      claves: /\b(capitan|el capitan)\b/,
      resumen: 'Un clásico peruano de pisco con vermut rojo, fuerte y aromático.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta',
        '120 mililitros de vermut rojo',
        'Gotas de amargo de angostura',
        'Hielo en cubos',
        '4 cerezas, para decorar',
      ],
      pasos: [
        'Llena una jarra mezcladora con hielo.',
        'Añade el pisco, el vermut rojo y unas gotas de amargo de angostura.',
        'Revuelve con una cuchara larga por veinte segundos, para enfriar sin diluir demasiado.',
        'Cuela en copas frías y decora cada una con una cereza. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'algarrobina', nombre: 'Cóctel de algarrobina', para: 'para 4 tragos',
      foto: 'tragos/algarrobina.jpg',
      claves: /^(?!.*\bvaina\b).*\b(algarrobina|coctel de algarrobina)\b/,
      resumen: 'Cremoso y dulce, con el jarabe de algarrobo típico del norte del Perú.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco',
        '160 mililitros de leche evaporada bien fría',
        '4 cucharadas de algarrobina',
        '2 yemas de huevo fresco',
        'Una taza de hielo',
        'Canela en polvo, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, la leche evaporada, la algarrobina y las yemas.',
        'Agrega el hielo y licúa por unos quince segundos, hasta que quede cremoso y con espuma.',
        'Sirve en copas frías, sin colar el hielo si te gusta bien espeso, o colado si lo prefieres suave.',
        'Espolvorea un poco de canela encima. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'chicha-morada', nombre: 'Chicha morada', para: 'para 4 vasos',
      foto: 'tragos/chicha-morada.jpg',
      claves: /\b(chicha morada|chicha)\b/,
      resumen: 'La bebida sin alcohol más querida del Perú, hecha con maíz morado.',
      ingredientes: [
        '250 gramos de maíz morado, secado',
        '1 manzana, con cáscara',
        'La cáscara de media piña',
        '1 rama de canela',
        '3 clavos de olor',
        'Media taza de azúcar, o a tu gusto',
        'El jugo de 2 limones',
        '1 litro y medio de agua',
      ],
      pasos: [
        'Lava bien el maíz morado y ponlo en una olla con el agua, la cáscara de piña, la manzana en trozos, la canela y los clavos.',
        'Hierve a fuego medio por unos cuarenta minutos, hasta que el agua tome un color morado intenso.',
        'Apaga el fuego, cuela y deja enfriar.',
        'Añade el azúcar, mezcla hasta que se disuelva y agrega el jugo de limón.',
        'Sirve bien fría, con hielo. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'maracuya-sour', nombre: 'Maracuyá sour', para: 'para 4 tragos',
      foto: 'tragos/maracuya-sour.jpg',
      claves: /\b(maracuya sour|sour de maracuya)\b/,
      resumen: 'Un sour fresco y ácido, con el aroma tropical de la maracuyá.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta',
        '120 mililitros de jugo de maracuyá, colado',
        '60 mililitros de jugo de limón',
        '90 mililitros de jarabe de goma',
        '2 claras de huevo',
        'Una taza de hielo en cubos',
        'Pulpa de maracuyá y gotas de amargo de angostura, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, el jugo de maracuyá, el jugo de limón, el jarabe de goma y las claras.',
        'Agrega el hielo y licúa solo de diez a quince segundos.',
        'Cuela y sirve en vasos o copas frías, sin hielo.',
        'Decora con un poco de pulpa de maracuyá y unas gotas de amargo. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'aguaymanto-sour', nombre: 'Aguaymanto sour', para: 'para 4 tragos',
      foto: 'tragos/aguaymanto-sour.jpg',
      claves: /\b(aguaymanto sour|sour de aguaymanto|aguaymanto)\b/,
      resumen: 'Un sour con el sabor agridulce del aguaymanto, la fruta dorada de los Andes.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta',
        '1 taza de aguaymantos, sin la cáscara',
        '90 mililitros de jugo de limón',
        '90 mililitros de jarabe de goma',
        '2 claras de huevo',
        'Una taza de hielo en cubos',
        'Unos aguaymantos enteros, para decorar',
      ],
      pasos: [
        'Licúa los aguaymantos con el pisco por unos segundos y cuela para retirar las semillas.',
        'Regresa el líquido a la licuadora con el jugo de limón, el jarabe de goma y las claras.',
        'Agrega el hielo y licúa de diez a quince segundos.',
        'Sirve en vasos o copas frías, sin hielo, y decora con un aguaymanto. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'pisco-punch', nombre: 'Pisco punch', para: 'para 4 tragos',
      foto: 'tragos/pisco-punch.jpg',
      claves: /\b(pisco punch|ponche de pisco)\b/,
      resumen: 'Un ponche refrescante de pisco, piña y limón.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco',
        '120 mililitros de jugo de piña',
        '120 mililitros de jugo de limón',
        '90 mililitros de jarabe de goma',
        'Una taza de hielo en cubos, y más hielo para servir',
        'Trozos de piña, para decorar',
      ],
      pasos: [
        'Pon en una jarra el pisco, el jugo de piña, el jugo de limón y el jarabe de goma.',
        'Agrega el hielo y revuelve por unos veinte segundos, hasta que la mezcla esté bien fría.',
        'Cuela y sirve en vasos con hielo fresco.',
        'Decora cada vaso con un trozo de piña. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'vaina', nombre: 'Vaina', para: 'para 4 tragos',
      foto: 'tragos/vaina.jpg',
      claves: /\b(vaina|la vaina)\b/,
      resumen: 'Un clásico limeño: pisco, algarrobina y yema, suave y espumoso.',
      cierre: CUIDADO,
      ingredientes: [
        '120 mililitros de pisco quebranta',
        '120 mililitros de vino oporto, o de vino dulce',
        '60 mililitros de crema de cacao',
        '4 cucharadas de algarrobina',
        '2 yemas de huevo',
        'Una taza de hielo en cubos',
        'Canela molida, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, el oporto, la crema de cacao, la algarrobina y las yemas.',
        'Agrega el hielo y licúa de diez a quince segundos, hasta que quede espumosa.',
        'Cuela y sirve en copas pequeñas.',
        'Espolvorea un poco de canela encima. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'emoliente', nombre: 'Emoliente', para: 'para 4 vasos',
      foto: 'tragos/emoliente.jpg',
      claves: /\b(emoliente)\b/,
      resumen: 'La bebida caliente de las calles de Lima, sin alcohol, hecha con cebada y hierbas.',
      ingredientes: [
        '1 litro y medio de agua',
        '4 cucharadas de cebada perlada',
        '2 cucharadas de linaza',
        'Un puñado de cola de caballo seca',
        'Un puñado de hojas de llantén',
        'Unas hojas de alfalfa',
        '4 cucharadas de azúcar, o miel, o a tu gusto',
        'El jugo de 2 limones',
      ],
      pasos: [
        'Lava la cebada perlada y hiérvela en el agua por veinte minutos, hasta que se ablande.',
        'Añade la linaza, la cola de caballo, el llantén y la alfalfa, y hierve diez minutos más.',
        'Apaga el fuego, tapa y deja reposar cinco minutos.',
        'Cuela, endulza con el azúcar o la miel y agrega el jugo de limón.',
        'Sirve bien caliente.',
      ],
    },
  ];

  const oyoSinRecetario = oyo;

  // ---------- Utilidades ----------
  const CON = 'áéíóúüñÁÉÍÓÚÜÑ', SIN = 'aeiouunAEIOUUN';
  const plegar = s => s.replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, c => SIN[CON.indexOf(c)]).toLowerCase();
  const norm = s => plegar(s).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const safe = fn => { try { fn(); } catch (e) {} };
  const delTipo = t => RECETAS.filter(r => r.tipo === t);

  // ---------- Tarjeta en pantalla ----------
  // Va pegada ARRIBA, justo debajo del espacio de la hora (TOPE_PX), y crece hacia abajo.
  const estilo = document.createElement('style');
  estilo.textContent = `
    #recCaja{position:fixed;z-index:43;left:50%;bottom:auto;top:calc(${TOPE_PX}px + env(safe-area-inset-top,0px));
      translate:-50% -24px;width:min(94vw,520px);
      height:calc(100dvh - ${TOPE_PX}px - ${BAJO_PX}px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
      box-sizing:border-box;padding:8px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.92);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s;
      display:flex;flex-direction:column;gap:6px;overflow:hidden${DEPURAR ? ';outline:1px solid rgba(200,205,210,.55)' : ''}}
    #recCaja.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #recCaja .foto{flex:none;min-height:64px;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.05);
      display:flex;align-items:center;justify-content:center}
    #recCaja .foto img{width:auto;max-width:100%;height:auto;max-height:${FOTO_VH}vh;object-fit:contain;display:block}
    #recCaja .foto.sin img{display:none}
    #recCaja .foto.sin::after{content:"🍽";font-size:40px;opacity:.6}
    #recCaja .tit{flex:none;font-size:15px}
    #recCaja .res{flex:none;font-size:11px;opacity:.7;font-weight:500;margin-top:-4px}
    #recCaja .tabs{flex:none;display:flex;gap:6px}
    #recCaja .tabs button{flex:1}
    #recCaja .tabs button.act{background:rgba(18,64,92,.95);color:#e8f6ff}
    #recCaja .lista{flex:1 1 0;min-height:92px;overflow-y:auto;scroll-behavior:smooth;
      display:flex;flex-direction:column;gap:6px;padding:2px 2px 8px;-webkit-overflow-scrolling:touch}
    #recCaja .it{flex:none;font-size:13px;font-weight:500;line-height:1.35;padding:7px 9px;border-radius:10px;
      background:rgba(255,255,255,.04);opacity:.55;transition:opacity .25s,background .25s}
    #recCaja .it.ing{opacity:.92;padding:4px 9px}
    #recCaja .it.act{opacity:1;background:rgba(18,64,92,.85);outline:1px solid rgba(155,215,238,.55)}
    #recCaja .it.sig{opacity:.85}
    #recCaja .it b{color:#9bd7ee;margin-right:4px}
    #recCaja .bt{flex:none;display:flex;gap:6px;align-items:center}
    #recCaja .bt span{flex:1;text-align:center;font-size:11px;opacity:.7}
    #recCaja button{font:600 13px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.75);
      border:1px solid rgba(29,58,82,.9);border-radius:999px;padding:6px 12px}
    #recCaja button:active{background:rgba(18,64,92,.9)}
    #recMenu{position:fixed;z-index:44;left:50%;top:calc(${TOPE_PX}px + env(safe-area-inset-top,0px));
      translate:-50% -24px;width:min(94vw,520px);
      max-height:calc(100dvh - ${TOPE_PX}px - ${BAJO_PX}px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
      box-sizing:border-box;padding:10px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.94);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s;
      display:flex;flex-direction:column;gap:8px;overflow:hidden}
    #recMenu.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #recMenu .cab{flex:none;display:flex;align-items:center;gap:8px}
    #recMenu .cab span{flex:1;font-size:15px}
    #recMenu .rej{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;
      display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
    #recMenu button{font:600 13px/1.25 system-ui,sans-serif;color:#cfeefb;background:rgba(11,22,36,.75);
      border:1px solid rgba(29,58,82,.9);border-radius:12px;padding:11px 8px;text-align:center}
    #recMenu button:active{background:rgba(18,64,92,.9)}
    #recMenu .x{flex:none;border-radius:999px;padding:6px 12px;color:#9bd7ee}
    @media (orientation:landscape) and (max-height:520px){
      #recCaja{width:min(96vw,640px)}
      #recCaja .foto{min-height:40px}
      #recCaja .foto img{max-height:30vh}
      #recCaja .lista{min-height:70px}
    }
  `;
  document.head.appendChild(estilo);

  const caja = document.createElement('div');
  caja.id = 'recCaja';
  caja.innerHTML =
    '<div class="foto"><img alt=""></div>' +
    '<div class="tit"></div><div class="res"></div>' +
    '<div class="tabs"><button type="button" data-a="ing">Ingredientes</button><button type="button" data-a="pas">Preparación</button></div>' +
    '<div class="lista"></div>' +
    '<div class="bt"><button type="button" data-a="ant">◀</button><span></span><button type="button" data-a="sig">▶</button><button type="button" data-a="rep">🔊</button><button type="button" data-a="x">✕</button></div>';
  document.body.appendChild(caja);
  const el = s => caja.querySelector(s);
  const fotoEl = el('.foto'), imgEl = el('.foto img'), titEl = el('.tit'), resEl = el('.res'),
        listaEl = el('.lista'), cuentaEl = el('.bt span'),
        tabIng = el('[data-a="ing"]'), tabPas = el('[data-a="pas"]');

  // Altura calculada con JavaScript (no depende de 100dvh): desde donde empieza la tarjeta hasta BAJO_PX del borde inferior
  function ajustarAlto() {
    const h = Math.max(220, window.innerHeight - caja.offsetTop - BAJO_PX);
    caja.style.height = h + 'px';
    caja.style.maxHeight = 'none';
  }
  window.addEventListener('resize', ajustarAlto);

  let rec = null, vista = 'ing', paso = 0, abierta = false, tCierre = null, ocupado = false, tAbrio = 0;

  function programarCierre() {
    clearTimeout(tCierre);
    tCierre = setTimeout(cerrar, SEG_AUTOCIERRE * 1000);
  }
  function cerrar() {
    abierta = false;
    caja.classList.remove('on');
    clearTimeout(tCierre);
    safe(() => speechSynthesis.cancel());
  }

  function pintar() {
    if (!rec) return;
    titEl.textContent = rec.nombre + ' · ' + rec.para;
    resEl.textContent = rec.resumen;
    tabIng.classList.toggle('act', vista === 'ing');
    tabPas.classList.toggle('act', vista === 'pas');
    listaEl.innerHTML = '';
    if (vista === 'ing') {
      rec.ingredientes.forEach(t => {
        const d = document.createElement('div');
        d.className = 'it ing';
        d.textContent = '• ' + t;
        listaEl.appendChild(d);
      });
      cuentaEl.textContent = rec.ingredientes.length + ' ingredientes';
      listaEl.scrollTop = 0;
    } else {
      rec.pasos.forEach((t, i) => {
        const d = document.createElement('div');
        d.className = 'it' + (i === paso ? ' act' : (i === paso + 1 ? ' sig' : ''));
        d.innerHTML = '<b>' + (i + 1) + '.</b>';
        d.appendChild(document.createTextNode(t));
        listaEl.appendChild(d);
      });
      cuentaEl.textContent = 'Paso ' + (paso + 1) + ' de ' + rec.pasos.length;
      const activo = listaEl.querySelector('.act');
      if (activo) listaEl.scrollTop = Math.max(0, activo.offsetTop - listaEl.offsetTop - 2);
    }
    programarCierre();
  }

  // ---------- Hablar ----------
  function volverNeutral() {
    safe(() => atender());
    setTimeout(() => safe(() => { if (emo === 'alegria') set('neutral'); }), 800);
  }
  function leerIngredientes() {
    safe(() => set('alegria'));
    hablar('Para ' + rec.nombre + ', ' + rec.para + ', necesitas: ' + rec.ingredientes.join('. ') +
      '. Cuando quieras, dime preparación para empezar.', volverNeutral);
  }
  function leerPaso() {
    safe(() => set('alegria'));
    const ultimo = paso === rec.pasos.length - 1;
    hablar('Paso ' + (paso + 1) + '. ' + rec.pasos[paso] + (ultimo ? ' ¡Listo!' + (rec.cierre || ' Buen provecho.') : ''), volverNeutral);
  }

  // ---------- Acciones ----------
  function verIngredientes(hablarlo) {
    vista = 'ing';
    pintar();
    if (hablarlo) leerIngredientes();
  }
  function verPreparacion(desde) {
    vista = 'pas';
    if (typeof desde === 'number') paso = desde;
    pintar();
    leerPaso();
  }
  function siguiente() {
    if (!rec) return;
    if (vista === 'ing') { verPreparacion(0); return; }
    if (paso >= rec.pasos.length - 1) {
      safe(() => atender());
      hablar('Ese era el último paso.' + (rec.cierre || ' ¡Buen provecho!'));
      return;
    }
    paso++;
    pintar();
    leerPaso();
  }
  function anterior() {
    if (!rec) return;
    if (vista === 'ing') return;
    if (paso === 0) { verIngredientes(false); return; }
    paso--;
    pintar();
    leerPaso();
  }
  function repetir() {
    if (!rec) return;
    vista === 'ing' ? leerIngredientes() : leerPaso();
  }

  function mostrar(r) {
    if (ocupado) return;
    ocupado = true; setTimeout(() => { ocupado = false; }, 600);
    cerrarMenu();
    if (window.imagenes && window.imagenes.cerrar) safe(() => window.imagenes.cerrar());
    rec = r; vista = 'ing'; paso = 0;
    fotoEl.classList.remove('sin');
    imgEl.onerror = () => fotoEl.classList.add('sin');   // si aún no está la foto, no se rompe nada
    imgEl.src = r.foto;
    abierta = true;
    tAbrio = Date.now();                       // para que el mismo toque que la abre no la cierre
    ajustarAlto();
    pintar();
    caja.classList.add('on');
    safe(() => atender());
    safe(() => set('alegria'));
    hablar('Aquí tienes la receta de ' + r.nombre + '. ' + r.resumen + ' ' + r.para.charAt(0).toUpperCase() + r.para.slice(1) +
      ' necesitas: ' + r.ingredientes.join('. ') + '. Cuando quieras, dime preparación para empezar.', volverNeutral);
  }

  function listar(tipo) {
    safe(() => atender());
    safe(() => set('alegria'));
    const nombres = delTipo(tipo).map(r => r.nombre);
    const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
    const que = tipo === 'trago' ? 'tragos y bebidas peruanas' : 'platos peruanos';
    hablar('En mi recetario tengo estos ' + que + ': ' + lista + '. Pídeme, por ejemplo, la receta de ' + nombres[0].toLowerCase() + '.', volverNeutral);
  }

  caja.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) { programarCierre(); return; }
    const a = b.dataset.a;
    if (a === 'x') cerrar();
    else if (a === 'ing') { verIngredientes(false); }
    else if (a === 'pas') { vista = 'pas'; pintar(); }
    else if (a === 'sig') { vista === 'ing' ? (vista = 'pas', pintar()) : (paso < rec.pasos.length - 1 && (paso++, pintar())); }
    else if (a === 'ant') { vista === 'pas' && (paso === 0 ? verIngredientes(false) : (paso--, pintar())); }
    else if (a === 'rep') repetir();
  });
  document.addEventListener('click', ev => { if (abierta && Date.now() - tAbrio > 800 && !ev.target.closest('#recCaja')) cerrar(); });

  // ---------- Voz ----------
  const RX_PEDIDO = /\b(receta|recetas|recetario|prepar\w*|ingredientes?|cocin\w*|como (se )?(hace|hago|hacer|cocina|preparo)|plato|trago|tragos|coctel|cocteles|bebida)\b/;
  const RX_LISTA_TRAGOS = /\b(que|cuales|cuantos|cuantas)\b.*\b(tragos|cocteles|bebidas|tragos peruanos)\b|\b(carta|lista) de (tragos|cocteles|bebidas)\b|\brecetario de (tragos|bebidas)\b/;
  const RX_LISTA_PLATOS = /\b(que|cuales|cuantas)\b.*\b(recetas|platos|platillos|comidas)\b|\brecetario\b|\bmuestrame (las )?recetas\b/;

  function plato(t) { return RECETAS.find(r => r.claves.test(t)) || null; }

  oyo = function (texto) {
    try {
      // Si le pides expresamente que duerma, se cierra la receta y la orden sigue su camino
      if (abierta) {
        const tt = norm(texto);
        if (tt.split(' ').length <= 4 && /\b(duermete|a dormir|a la cama|buenas noches)\b/.test(tt)) cerrar();
      }
      if (atento) {
        const t = norm(texto);

        // Con la receta abierta: órdenes de navegación
        if (abierta && rec) {
          if (/\b(cierra|cerrar|quita|quitar|oculta|ocultar|guarda)\b.*\b(receta|tarjeta|plato|trago)\b|\bya termine\b|\bya esta\b|\bgracias rocky\b/.test(t)) {
            cerrar(); safe(() => atender()); return;
          }
          if (/^(siguiente|sigue|continua|continuar|listo|ya|otro paso|siguiente paso|el siguiente)$/.test(t) || /\b(siguiente|proximo) paso\b/.test(t)) {
            siguiente(); safe(() => atender()); return;
          }
          if (/^(anterior|atras|vuelve|regresa)$/.test(t) || /\b(paso anterior|anterior paso|vuelve al paso)\b/.test(t)) {
            anterior(); safe(() => atender()); return;
          }
          if (/^(repite|repetir|repitelo|otra vez|de nuevo|repite el paso|repite eso)$/.test(t) || /\brepite\b.*\b(paso|ingredientes)\b/.test(t)) {
            repetir(); safe(() => atender()); return;
          }
          if (/^(los )?ingredientes( de nuevo)?$|\bque (lleva|necesito|ingredientes)\b/.test(t)) {
            verIngredientes(true); safe(() => atender()); return;
          }
          if (/^(la )?(preparacion|pasos|empezar|empieza|comenzar|comienza|empecemos|vamos a cocinar)$/.test(t) || /\b(la )?preparacion\b|\bempezar a cocinar\b|\bme dices los pasos\b/.test(t)) {
            verPreparacion(0); safe(() => atender()); return;
          }
          const otra = /\b(receta|prepar|ingrediente|plato|trago)/.test(t) ? plato(t) : null;
          if (otra && otra !== rec) { mostrar(otra); return; }
        }

        // Preguntar qué hay en el recetario
        if (!plato(t)) {
          if (RX_LISTA_TRAGOS.test(t)) { listar('trago'); return; }
          if (RX_LISTA_PLATOS.test(t)) { listar('plato'); return; }
        }
        // Pedir una receta
        const p = plato(t);
        if (p && RX_PEDIDO.test(t)) { mostrar(p); return; }
      }
    } catch (e) { console.error('recetario.js:', e); }
    oyoSinRecetario(texto);
  };

  // ---------- Menú de platos / tragos (se abre desde el panel) ----------
  const menu = document.createElement('div');
  menu.id = 'recMenu';
  menu.innerHTML = '<div class="cab"><span class="tt"></span><button type="button" class="x" aria-label="Cerrar">✕</button></div><div class="rej"></div>';
  document.body.appendChild(menu);
  let menuAbierto = false, tMenu = 0, tMenuCierre = null;

  function cerrarMenu() {
    menuAbierto = false;
    menu.classList.remove('on');
    clearTimeout(tMenuCierre);
  }
  function abrirMenu(tipo) {
    const lista = delTipo(tipo).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    menu.querySelector('.tt').textContent = tipo === 'trago' ? '🍹 ¿Qué trago quieres preparar?' : '🍲 ¿Qué plato quieres preparar?';
    const rej = menu.querySelector('.rej');
    rej.textContent = '';
    lista.forEach(r => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = r.nombre;
      b.dataset.id = r.id;
      rej.appendChild(b);
    });
    rej.scrollTop = 0;
    menuAbierto = true;
    tMenu = Date.now();                          // para que el mismo toque que lo abre no lo cierre
    menu.classList.add('on');
    clearTimeout(tMenuCierre);
    tMenuCierre = setTimeout(cerrarMenu, 60000); // se cierra solo al minuto sin usarlo
  }
  menu.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.id) {
      const r = RECETAS.find(x => x.id === b.dataset.id);
      cerrarMenu();
      if (r) mostrar(r);
    } else cerrarMenu();
  });
  document.addEventListener('click', ev => {
    if (menuAbierto && Date.now() - tMenu > 500 && !ev.target.closest('#recMenu')) cerrarMenu();
  });

  // ---------- Botones del panel ----------
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Curiosidades', '🍲 recetario', () => abrirMenu('plato'));
    window.panel.agregar('Curiosidades', '🍹 tragos', () => abrirMenu('trago'));
  }

  // ---------- Que no se duerma ni ronque con la receta abierta ----------
  // Mientras la tarjeta está abierta se ignora cualquier paso automático a "dormir" (y su ronquido).
  // Al cerrar la receta todo vuelve a funcionar como siempre.
  const setSinGuardia = set;
  set = function (e) {
    if (abierta && e === 'dormir') {
      if (emo === 'sueno' && !busy) setSinGuardia('neutral');   // si estaba bostezando, vuelve a la cara normal
      return;
    }
    setSinGuardia(e);
  };
  const empezarRonquidoSinGuardia = empezarRonquido;
  empezarRonquido = function () { if (abierta) return; empezarRonquidoSinGuardia(); };

  window.recetario = { mostrar, cerrar, recetas: RECETAS };
})();
