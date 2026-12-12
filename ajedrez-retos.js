// ===== AJEDREZ: retos de mate en 1, 2 y 3 jugadas =====
// "Rocky, ponme un reto de ajedrez"  ->  los ojos se desvanecen y aparece un tablero con el problema.
// Tú resuelves el mate (en tu cabeza o con un tablero real) y puedes pedir una pista o la solución.
//
// CÓMO PEDIRLO
//   - Por voz: "reto de ajedrez", "ponme un problema de ajedrez", "mate en 2", "mate en tres jugadas".
//   - Botones en el panel (engranaje) > Ajedrez: "mate en 1", "mate en 2" y "mate en 3".
//   Si no dices el nivel, empieza por el último que usaste (la primera vez, el de NIVEL_INICIAL).
//
// DURANTE EL RETO (por voz o con los botones de la pantalla)
//   - "pista"            1ª vez: dice qué pieza hace la primera jugada. 2ª vez: marca la casilla de esa pieza.
//   - "solución"         dibuja una flecha con la primera jugada y dice la solución completa.
//   - "otro"             otro reto del mismo nivel (no repite hasta haberlos visto todos).
//   - "más difícil" / "más fácil"   cambia de nivel y pone otro reto.   También: "mate en 2".
//   - "repite"           vuelve a decir el enunciado.
//   - "ya lo tengo" / "listo"   Rocky te felicita y te recuerda que puedes pedir la solución para comprobar.
//   - CERRAR: la ✕ de arriba a la derecha, o por voz "cerrar", "salir", "terminar", "gracias", "chao".
//             Si nadie toca ni dice nada en AUTO_CIERRA_MIN minutos, se cierra solo.
//   Mientras hay un reto en pantalla, Rocky NO se duerme ni cuenta datos curiosos, y solo atiende estas órdenes.
//
// PARA AGREGAR MÁS RETOS: copia una línea de la lista RETOS y cambia los datos.
//   n = jugadas para el mate (1, 2 o 3) · fen = la posición · juegan = 'blancas' o 'negras'
//   pieza = pieza que hace la 1ª jugada (K Q R B N P) · desde/hasta = casillas de la 1ª jugada
//   linea = la solución en notación inglesa (Q=dama, R=torre, B=alfil, N=caballo, K=rey), alternando tu jugada y la del rival
//   (opcional) imagen: 'tablero-17.png'  usa tu propia imagen de la carpeta CARPETA_IMG en lugar de dibujar el tablero.
//   El tablero se dibuja solo a partir del fen. Las posiciones se pueden sacar de lichess.org/training (botón de compartir > FEN).
//
// En index.html, agrega esta línea AL FINAL (después de datos-curiosos.js):
//     <script src="ajedrez-retos.js?v=1"></script>
// Y en datos-curiosos.js cambia la lista para que no interrumpa los retos:
//     const CLASES_QUE_PAUSAN = ['examen-on', 'reto-on'];
{
  // ===== AJUSTES (edita aquí) =====
  const AUTO_CIERRA_MIN = 10;          // minutos sin tocar ni hablar para cerrar solo el reto. 0 = nunca
  const NIVEL_INICIAL = 1;             // nivel con el que empieza la primera vez (1, 2 o 3)
  const CARPETA_IMG = 'ajedrez/';      // carpeta de tus imágenes propias (solo si usas el campo imagen)
  const COLOR_CLARO = '#cfe6f2';       // casillas claras del tablero
  const COLOR_OSCURO = '#5f8fa8';      // casillas oscuras del tablero
  const CLAVE_VISTOS = 'rostroAjedrezVistos';
  const CLAVE_NIVEL = 'rostroAjedrezNivel';

  // ===== Piezas dibujadas como vectores (silueta de la fuente DejaVu Sans, licencia libre), así se ven igual en cualquier celular =====
  const PIEZAS = {
    K: { x0: 201, x1: 1635, d: 'M848 967Q849 970 851 973Q816 1016 765 1044Q691 1085 613 1085Q535 1085 462 1044Q388 1004 346 930Q304 855 304 775Q304 694 345 621Q386 548 460 508Q482 494 505 486H848ZM989 486H1331Q1355 494 1377 508Q1451 548 1492 621Q1532 694 1532 775Q1532 855 1490 930Q1449 1004 1376 1044Q1302 1085 1223 1085Q1146 1085 1072 1044Q1020 1016 986 973Q988 970 989 967ZM540 383V80H1297V383ZM458 0V383Q416 396 378 418Q309 472 255 570Q201 668 201 775Q201 883 256 982Q311 1080 410 1133Q509 1186 613 1186Q693 1186 769 1155V1157Q769 1193 787 1224Q805 1256 837 1274Q850 1281 866 1285V1339H758V1409H866V1496H971V1409H1079V1339H971V1285Q987 1281 1000 1274Q1031 1256 1050 1224Q1068 1193 1068 1157V1155Q1144 1186 1223 1186Q1327 1186 1426 1133Q1525 1080 1580 982Q1635 883 1635 775Q1635 668 1581 570Q1527 472 1459 418Q1420 396 1379 383V0ZM825 1149Q825 1124 838 1102Q850 1081 872 1068Q895 1056 918 1056Q942 1056 964 1068Q987 1081 999 1102Q1011 1124 1011 1149Q1011 1173 999 1196Q987 1218 964 1230Q942 1241 918 1241Q895 1241 872 1230Q850 1218 838 1196Q825 1173 825 1149ZM1245 331V131H592V331ZM798 537H518Q500 544 483 556Q422 589 389 650Q356 710 356 777Q356 843 390 904Q424 966 484 1000Q543 1033 607 1033Q669 1033 730 1000Q771 977 800 941Q798 938 798 936ZM1039 936Q1039 938 1037 941Q1066 977 1107 1000Q1168 1033 1229 1033Q1294 1033 1354 1000Q1413 966 1447 904Q1481 843 1481 777Q1481 710 1448 650Q1415 589 1354 556Q1336 544 1318 537H1039Z' },
    Q: { x0: 226, x1: 1610, d: 'M333 1019Q238 1021 226 1116Q226 1144 240 1170Q255 1195 282 1209Q309 1223 338 1223Q366 1223 393 1209Q420 1195 434 1170Q448 1144 448 1116Q444 1052 387 1030L626 524L574 1226Q491 1226 473 1319Q473 1347 488 1372Q502 1397 528 1411Q555 1425 586 1425Q614 1425 640 1411Q667 1397 682 1372Q696 1347 696 1319Q694 1274 648 1240L837 492L880 1312Q813 1342 811 1390Q811 1418 826 1444Q841 1470 868 1483Q894 1496 921 1496Q950 1496 976 1483Q1003 1470 1018 1444Q1033 1418 1033 1390Q1030 1336 963 1312L1001 490L1186 1230Q1140 1277 1140 1319Q1140 1346 1154 1372Q1169 1397 1196 1411Q1223 1425 1250 1425Q1280 1425 1307 1411Q1334 1397 1348 1372Q1363 1346 1363 1319Q1352 1234 1266 1218L1174 524L1431 1039Q1388 1073 1388 1116Q1388 1144 1402 1170Q1417 1195 1444 1208Q1470 1222 1498 1222Q1528 1222 1554 1208Q1581 1195 1596 1170Q1610 1144 1610 1116Q1597 1022 1498 1022L1338 559V0H477V559ZM1281 356V434H554V356ZM1281 58V137H554V58Z' },
    R: { x0: 341, x1: 1494, d: 'M1238 1156V1250H598V1156ZM1312 179V290H524V179ZM776 1494H1053V1339H1224V1494H1494V1332H1379V1188L1287 1038V453L1379 304V161H1494V-2H341V161H456V304L549 456H550V1037H549L456 1188V1332H341V1494H606V1339H776ZM1439 54V109H397V54Z' },
    B: { x0: 438, x1: 1398, d: 'M684 514Q684 574 716 627Q724 644 735 658Q675 696 639 759Q598 831 597 911V915Q598 995 639 1068Q682 1143 760 1185Q788 1199 818 1209Q792 1227 775 1256Q753 1295 753 1336Q753 1379 776 1416Q798 1454 837 1475Q876 1496 918 1496Q959 1496 998 1475Q1037 1454 1060 1416Q1082 1379 1082 1336Q1082 1295 1061 1256Q1045 1227 1019 1208Q1047 1199 1076 1185Q1153 1143 1197 1068Q1239 995 1240 915V911Q1239 831 1197 759Q1160 697 1102 659Q1113 644 1121 627Q1152 574 1152 514Q1152 456 1120 402L1398 0H438L709 404Q684 457 684 514ZM977 738V862H1149V970H977V1094H859V970H687V862H859V738Z' },
    N: { x0: 332, x1: 1504, d: 'M790 1254Q827 1277 827 1316Q827 1341 812 1370Q797 1398 797 1420Q797 1466 855 1496Q940 1415 948 1370Q955 1326 955 1313Q955 1266 921 1254H925Q925 1253 923 1253Q1459 913 1504 0H534Q521 56 521 114Q521 274 724 416Q926 557 926 670Q926 678 925 685Q859 518 742 518Q742 518 732 518Q642 372 539 372Q535 372 532 372L580 476L473 396Q359 424 332 507Q420 736 420 926Q420 953 418 979Q466 1088 565 1192Q568 1202 568 1211Q568 1239 546 1252Q523 1265 523 1300Q523 1337 543 1403Q647 1376 703 1254ZM533 999V983Q537 953 545 953H566Q635 953 635 1002Q635 1036 678 1084H672Q576 1084 539 1020ZM424 549V525Q424 496 452 496H462Q534 511 534 564L527 598Q465 598 424 549ZM922 1174 974 1085Q1349 816 1355 52H1432Q1387 902 922 1174Z' },
    P: { x0: 304, x1: 1531, d: 'M315 -1Q304 56 304 114Q304 274 386 420Q469 567 615 645Q653 666 693 681Q663 710 642 748Q600 823 600 905Q600 988 642 1064Q685 1139 762 1181Q789 1195 818 1205Q792 1224 777 1253Q754 1292 754 1334Q754 1376 776 1414Q798 1453 837 1474Q876 1495 917 1495Q957 1495 996 1474Q1035 1453 1058 1414Q1080 1376 1080 1334Q1080 1292 1059 1253Q1042 1224 1017 1204Q1044 1195 1074 1181Q1149 1139 1192 1064Q1235 988 1235 905Q1235 823 1194 748Q1172 710 1142 681Q1180 665 1218 645Q1365 567 1448 420Q1531 274 1531 114Q1531 56 1519 -1Z' }
  };

  // ===== BASE DE RETOS (30) =====
  const RETOS = [
    { n: 1, juegan: 'blancas', pieza: 'Q', desde: 'b8', hasta: 'e8',
      fen: '1Q2qk2/6p1/3p1bB1/B1P4r/2P4p/7P/PP4P1/5RK1 w - - 7 38',
      linea: ['Qxe8#'] },
    { n: 1, juegan: 'negras', pieza: 'Q', desde: 'a4', hasta: 'a2',
      fen: '2b2rk1/2p2p1p/p3Pp2/3p4/q7/1pr3P1/1P6/1K2R2R b - - 0 37',
      linea: ['Qa2#'] },
    { n: 1, juegan: 'negras', pieza: 'R', desde: 'b1', hasta: 'c1',
      fen: '8/3k4/3n4/p6p/P1n4P/2P5/3r4/1rN1K3 b - - 5 46',
      linea: ['Rxc1#'] },
    { n: 1, juegan: 'blancas', pieza: 'Q', desde: 'f7', hasta: 'g6',
      fen: '8/5Q2/7k/4N2p/p6P/P4P2/8/K7 w - - 5 57',
      linea: ['Qg6#'] },
    { n: 1, juegan: 'negras', pieza: 'N', desde: 'g2', hasta: 'f4',
      fen: '2r5/1p2k1N1/p5Pr/PP1p1B1p/3P1P2/7K/5qn1/8 b - - 0 45',
      linea: ['Nxf4#'] },
    { n: 1, juegan: 'negras', pieza: 'N', desde: 'd7', hasta: 'c5',
      fen: '4k3/3n1pp1/4r3/1P5p/1q3P1P/3Kn1P1/4RN2/8 b - - 2 38',
      linea: ['Nc5#'] },
    { n: 1, juegan: 'blancas', pieza: 'N', desde: 'd3', hasta: 'f4',
      fen: '8/6R1/P3p3/1R2P3/7p/2pN2Pk/5P2/3R3K w - - 0 50',
      linea: ['Nf4#'] },
    { n: 1, juegan: 'blancas', pieza: 'R', desde: 'b1', hasta: 'h1',
      fen: '6Q1/8/1p2B2k/1P4p1/p3p1P1/P3P1K1/5P2/1R6 w - - 4 45',
      linea: ['Rh1#'] },
    { n: 1, juegan: 'blancas', pieza: 'R', desde: 'f6', hasta: 'f8',
      fen: '3k4/4R3/2pP1Rp1/p1p5/6P1/PP1b4/7P/6K1 w - - 0 36',
      linea: ['Rf8#'] },
    { n: 1, juegan: 'negras', pieza: 'B', desde: 'f8', hasta: 'e7',
      fen: 'r3kbr1/3b1p1p/pP3K2/2p1P2P/8/1n3P1R/6P1/q7 b q - 0 34',
      linea: ['Be7#'] },
    { n: 2, juegan: 'blancas', pieza: 'B', desde: 'a1', hasta: 'd4',
      fen: '4R3/6k1/1p2R3/8/3bP1B1/8/6KP/B7 w - - 1 56',
      linea: ['Bxd4+', 'Kf7', 'Bh5#'] },
    { n: 2, juegan: 'blancas', pieza: 'R', desde: 'c7', hasta: 'e7',
      fen: '1R1nk1r1/2R5/p3ppp1/3pP3/5P1p/B2P3P/P2N2P1/5RK1 w - - 1 30',
      linea: ['Re7+', 'Kf8', 'Rxd8#'] },
    { n: 2, juegan: 'negras', pieza: 'N', desde: 'e5', hasta: 'f3',
      fen: 'r4k2/1p6/p2p1p1p/3Pn3/1P1b4/7P/P1R3q1/4K3 b - - 15 42',
      linea: ['Nf3+', 'Kd1', 'Qf1#'] },
    { n: 2, juegan: 'blancas', pieza: 'R', desde: 'c7', hasta: 'b7',
      fen: '1k1r4/R1R5/P3P1P1/2P3B1/P6p/5p1P/5K2/5B2 w - - 4 51',
      linea: ['Rcb7+', 'Kc8', 'Ra8#'] },
    { n: 2, juegan: 'blancas', pieza: 'Q', desde: 'c7', hasta: 'e7',
      fen: '8/2Q1b1k1/3B4/5RPR/5p2/1P3P2/P7/5KN1 w - - 4 46',
      linea: ['Qxe7+', 'Kg6', 'Qf7#'] },
    { n: 2, juegan: 'blancas', pieza: 'Q', desde: 'g8', hasta: 'f7',
      fen: '1rB3Q1/p2bk3/2n5/1p1p1pN1/3P2p1/P7/1P3PPP/R1R3K1 w - - 5 27',
      linea: ['Qf7+', 'Kd6', 'Qxd7#'] },
    { n: 2, juegan: 'negras', pieza: 'R', desde: 'b8', hasta: 'b2',
      fen: '1r3k2/6RR/2p5/4p2p/4P2P/6P1/P5K1/1q6 b - - 1 52',
      linea: ['Rb2+', 'Kf3', 'Qd3#'] },
    { n: 2, juegan: 'negras', pieza: 'K', desde: 'b6', hasta: 'c7',
      fen: '8/2P5/1k6/4ppbp/4n3/6PK/4r3/8 b - - 2 58',
      linea: ['Kxc7', 'g4', 'hxg4#'] },
    { n: 2, juegan: 'blancas', pieza: 'Q', desde: 'c5', hasta: 'c6',
      fen: '1r6/1k6/7p/2QP4/P1B3P1/6p1/6P1/5K2 w - - 0 52',
      linea: ['Qc6+', 'Ka7', 'Qa6#'] },
    { n: 2, juegan: 'blancas', pieza: 'B', desde: 'c2', hasta: 'b3',
      fen: '3Q4/7p/1p2k3/p5P1/P3p1P1/8/1PB1KP2/3N4 w - - 1 54',
      linea: ['Bb3+', 'Ke5', 'Qf6#'] },
    { n: 3, juegan: 'negras', pieza: 'Q', desde: 'g3', hasta: 'e3',
      fen: '6rk/8/b4n1p/4n3/P7/1P1r2qP/5Rp1/2R3K1 b - - 1 55',
      linea: ['Qe3', 'Kh2', 'g1=Q+', 'Rxg1', 'Qxh3#'] },
    { n: 3, juegan: 'blancas', pieza: 'P', desde: 'g4', hasta: 'g5',
      fen: '4Q3/2r3kp/1p2BpP1/1P6/p5P1/P3P3/1B3P1K/1R6 w - - 1 38',
      linea: ['g5', 'Rf7', 'Bxf6+', 'Rxf6', 'Qg8#'] },
    { n: 3, juegan: 'blancas', pieza: 'R', desde: 'b7', hasta: 'a7',
      fen: 'k3r3/1RR5/P3P3/2Pr2Pp/P6B/5p1P/8/5BK1 w - - 0 45',
      linea: ['Ra7+', 'Kb8', 'Rcb7+', 'Kc8', 'Ra8#'] },
    { n: 3, juegan: 'negras', pieza: 'Q', desde: 'f4', hasta: 'e3',
      fen: '5k2/5pNp/4p3/8/1p3q2/r6P/1P2K1P1/8 b - - 0 37',
      linea: ['Qe3+', 'Kd1', 'Ra1+', 'Kc2', 'Rc1#'] },
    { n: 3, juegan: 'negras', pieza: 'R', desde: 'e8', hasta: 'e2',
      fen: '4r1k1/pp3pp1/2Bb3p/7n/1PPp1PP1/K2P4/P1q5/1R6 b - - 0 32',
      linea: ['Re2', 'Rb2', 'Qxb2+', 'Ka4', 'Qxb4#'] },
    { n: 3, juegan: 'blancas', pieza: 'R', desde: 'f1', hasta: 'h1',
      fen: '4k3/6R1/5B2/7p/4P3/8/2K3P1/5R1r w - - 5 58',
      linea: ['Rxh1', 'h4', 'Rxh4', 'Kf8', 'Rh8#'] },
    { n: 3, juegan: 'blancas', pieza: 'N', desde: 'd5', hasta: 'e7',
      fen: '6k1/p7/5Q2/3N4/3n4/5P1b/PP3r2/R6K w - - 6 33',
      linea: ['Ne7+', 'Kh7', 'Qg6+', 'Kh8', 'Qh6#'] },
    { n: 3, juegan: 'blancas', pieza: 'Q', desde: 'e8', hasta: 'f8',
      fen: '4Qb2/3R2pk/8/p3P3/pPP5/8/5PP1/R5K1 w - - 0 42',
      linea: ['Qxf8', 'Kh6', 'Rxg7', 'axb4', 'Qh8#'] },
    { n: 3, juegan: 'blancas', pieza: 'P', desde: 'c6', hasta: 'c7',
      fen: '5k2/3R4/2P5/p6p/Pp5P/2pN4/2K3P1/8 w - - 3 58',
      linea: ['c7', 'b3+', 'Kxc3', 'Ke8', 'c8=Q#'] },
    { n: 3, juegan: 'negras', pieza: 'B', desde: 'f2', hasta: 'e1',
      fen: '8/8/p7/1p3p2/1K1n1Pk1/8/2r2b2/8 b - - 1 56',
      linea: ['Be1+', 'Ka3', 'b4+', 'Ka4', 'Ra2#'] },
  ];

  // ===== Utilidades =====
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const NUMPAL = { 1: 1, uno: 1, un: 1, una: 1, 2: 2, dos: 2, 3: 3, tres: 3 };
  const NIVEL_TXT = ['', 'uno', 'dos', 'tres'];
  const nivelDe = t => { const m = t.match(/\b(?:mate en|en) (1|uno|un|una|2|dos|3|tres)\b/); return m ? NUMPAL[m[1]] : 0; };
  const ESP = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' };                         // letras de las piezas en español
  const esp = san => san.replace(/^[KQRBN]/, m => ESP[m]).replace(/=([QRBN])/, (_, p) => '=' + ESP[p]);
  const PIEZA_N = { K: 'Rey', Q: 'Dama', R: 'Torre', B: 'Alfil', N: 'Caballo' };
  const PIEZA_ART = { K: 'el Rey', Q: 'la Dama', R: 'una Torre', B: 'un Alfil', N: 'un Caballo', P: 'un Peón' };
  const LETRA = { a: 'á', b: 'be', c: 'ce', d: 'de', e: 'e', f: 'efe', g: 'ge', h: 'hache' };
  const casilla = s => LETRA[s[0]] + ' ' + s[1];

  // Una jugada en palabras para que Rocky la diga: "Dama captura en hache 7, jaque mate"
  function hablada(san) {
    const mate = san.includes('#'), jaque = san.includes('+');
    const s = san.replace(/[+#]/g, '');
    let txt;
    if (s === 'O-O') txt = 'enroque corto';
    else if (s === 'O-O-O') txt = 'enroque largo';
    else {
      let pieza = 'Peón', resto = s;
      if (/^[KQRBN]/.test(s)) { pieza = PIEZA_N[s[0]]; resto = s.slice(1); }
      let corona = '';
      const pm = resto.match(/=([QRBN])/);
      if (pm) { corona = ' y corona una ' + PIEZA_N[pm[1]].toLowerCase(); resto = resto.replace(/=[QRBN]/, ''); }
      txt = pieza + (resto.includes('x') ? ' captura en ' : ' a ') + casilla(resto.slice(-2)) + corona;
    }
    return txt + (mate ? ', jaque mate' : jaque ? ', jaque' : '');
  }
  function textoSolucion(r) {
    const l = r.linea;
    if (l.length === 1) return 'La solución es: ' + hablada(l[0]) + '.';
    let t = 'Empieza con ' + hablada(l[0]) + '. ';
    for (let k = 1; k < l.length; k += 2) {
      t += (k === 1 ? 'Si el rival responde ' : 'Y si luego juega ') + hablada(l[k]) + ', sigues con ' + hablada(l[k + 1]) + '. ';
    }
    return t + 'Aunque el rival se defienda de otra forma, siempre hay mate.';
  }

  // ===== Estado =====
  let activo = false, nivel = NIVEL_INICIAL, actual = null, pistas = 0, solucionVista = false, ultimaAct = Date.now(), turno = 0;
  try { const g = parseInt(localStorage.getItem(CLAVE_NIVEL), 10); if (g >= 1 && g <= 3) nivel = g; } catch (_) {}

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #retoAj{position:fixed;inset:0;z-index:8;display:flex;align-items:center;justify-content:center;
      padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(10px + env(safe-area-inset-bottom,0px));
      opacity:0;pointer-events:none;transition:opacity .6s ease}
    #retoAj.on{opacity:1;pointer-events:auto}
    body.reto-on #face{opacity:0;transition:opacity .6s ease}                       /* los ojos se desvanecen */
    body.reto-on #camiseta.on{opacity:0}
    body.reto-on #camToggle,body.reto-on #camRiel{display:none}
    #retoAj .ra-caja{--tab:min(92vw,52vh);display:grid;grid-template-areas:"t" "b" "i";justify-items:center;gap:1.6vh;max-width:100%}
    #retoAj .ra-titulo{grid-area:t;text-align:center}
    #retoAj .ra-titulo b{display:block;font:800 clamp(22px,6vmin,38px)/1.1 system-ui,sans-serif;color:#6af4ff;text-shadow:0 0 16px rgba(106,244,255,.45)}
    #retoAj .ra-titulo span{display:block;margin-top:3px;font:600 clamp(14px,3.6vmin,22px) system-ui,sans-serif;color:#e8fbff}
    #retoAj .ra-tablero{grid-area:b;width:var(--tab);height:var(--tab);border-radius:10px;overflow:hidden;border:2px solid #1d4a6a;
      box-shadow:0 0 26px rgba(106,244,255,.22);background:#0b1624}
    #retoAj .ra-tablero svg,#retoAj .ra-tablero img{display:block;width:100%;height:100%;object-fit:contain}
    #retoAj .ra-lado{grid-area:i;width:var(--tab);display:flex;flex-direction:column;gap:1.4vh}
    #retoAj .ra-info{min-height:3.4em;text-align:center;font:600 clamp(14px,3.4vmin,19px)/1.35 system-ui,sans-serif;color:#cfe9f5}
    #retoAj .ra-info b{color:#39ff14;font-size:1.15em;letter-spacing:.03em}
    #retoAj .ra-info small{display:block;margin-top:2px;color:#6f93a8;font-weight:500;font-size:.82em}
    #retoAj .ra-botones{display:flex;gap:8px}
    #retoAj .ra-botones button{flex:1;font:700 clamp(14px,3.6vmin,18px) system-ui,sans-serif;color:#e8fbff;background:#0d2236;border:2px solid #1d4a6a;
      border-radius:14px;padding:12px 6px;transition:transform .15s,background .2s}
    #retoAj .ra-botones button:active{transform:scale(.95);background:#12405c}
    #retoAj .ra-x{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));right:calc(12px + env(safe-area-inset-right,0px));width:46px;height:46px;padding:0;
      border-radius:50%;border:2px solid #1d4a6a;background:rgba(13,34,54,.85);color:#e8fbff;font:700 20px/1 system-ui,sans-serif;
      display:flex;align-items:center;justify-content:center}
    #retoAj .ra-x:active{background:#12405c}
    @media (orientation:landscape){
      #retoAj .ra-caja{--tab:min(80vh,46vw);grid-template-areas:"b t" "b i";grid-template-columns:auto minmax(0,36vw);align-items:start;gap:2vh 4vw}
      #retoAj .ra-titulo{text-align:left;align-self:end}
      #retoAj .ra-lado{width:auto}
      #retoAj .ra-botones{flex-wrap:wrap}
      #retoAj .ra-botones button{flex:1 1 40%}
    }
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'retoAj';
  raiz.innerHTML =
    '<button class="ra-x" type="button" aria-label="Cerrar">✕</button>' +
    '<div class="ra-caja">' +
      '<div class="ra-titulo"><b></b><span></span></div>' +
      '<div class="ra-tablero"></div>' +
      '<div class="ra-lado"><div class="ra-info"></div>' +
        '<div class="ra-botones"><button class="b-pista" type="button">💡 Pista</button><button class="b-sol" type="button">✔ Solución</button><button class="b-otro" type="button">➡ Otro</button></div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(raiz);
  const tituloEl = raiz.querySelector('.ra-titulo b'), subEl = raiz.querySelector('.ra-titulo span');
  const tableroEl = raiz.querySelector('.ra-tablero'), infoEl = raiz.querySelector('.ra-info');
  // Los toques sobre el reto no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => raiz.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'pointerdown') ultimaAct = Date.now(); }));

  // ===== Dibujar el tablero a partir del FEN =====
  const sq = s => [s.charCodeAt(0) - 97, parseInt(s[1], 10) - 1];                  // 'e4' -> [4, 3]
  function dibujarTablero(r, marcarOrigen, flecha) {
    const volteado = r.juegan === 'negras';                                        // el que juega queda abajo
    const S = 50, M = 16, W = S * 8 + M * 2;
    const X = f => M + (volteado ? 7 - f : f) * S, Y = rk => M + (volteado ? rk : 7 - rk) * S;
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + W + '"><rect width="' + W + '" height="' + W + '" fill="#0b1624"/>';
    for (let rk = 0; rk < 8; rk++) for (let f = 0; f < 8; f++)
      s += '<rect x="' + X(f) + '" y="' + Y(rk) + '" width="' + S + '" height="' + S + '" fill="' + ((f + rk) % 2 ? COLOR_CLARO : COLOR_OSCURO) + '"/>';
    for (let i = 0; i < 8; i++) {
      s += '<text x="' + (X(i) + S / 2) + '" y="' + (W - 3) + '" font-size="11" text-anchor="middle" fill="#6f93a8" font-family="system-ui,sans-serif">' + 'abcdefgh'[i] + '</text>';
      s += '<text x="' + (M / 2) + '" y="' + (Y(i) + S / 2 + 4) + '" font-size="11" text-anchor="middle" fill="#6f93a8" font-family="system-ui,sans-serif">' + (i + 1) + '</text>';
    }
    if (marcarOrigen && r.desde) {
      const [f, rk] = sq(r.desde);
      s += '<rect x="' + (X(f) + 2) + '" y="' + (Y(rk) + 2) + '" width="' + (S - 4) + '" height="' + (S - 4) + '" fill="rgba(255,216,77,.28)" stroke="#ffd84d" stroke-width="3.5"/>';
    }
    const K = (S * 0.86) / 1496;                                                   // 1496 = altura de las siluetas
    r.fen.split(' ')[0].split('/').forEach((fila, i) => {
      let f = 0;
      for (const ch of fila) {
        if (/\d/.test(ch)) { f += +ch; continue; }
        const d = PIEZAS[ch.toUpperCase()], blanca = ch === ch.toUpperCase();
        const tx = X(f) + S / 2 - ((d.x0 + d.x1) / 2) * K, ty = Y(7 - i) + S * 0.93;
        s += '<path d="' + d.d + '" transform="translate(' + tx.toFixed(2) + ' ' + ty.toFixed(2) + ') scale(' + K.toFixed(5) + ' ' + (-K).toFixed(5) + ')" ' +
             (blanca ? 'fill="#ffffff" stroke="#0a1420" stroke-width="58"' : 'fill="#111c27" stroke="#bfe9f7" stroke-width="46"') + ' stroke-linejoin="round"/>';
        f++;
      }
    });
    if (flecha && r.desde && r.hasta) {
      const [f1, r1] = sq(r.desde), [f2, r2] = sq(r.hasta);
      const x1 = X(f1) + S / 2, y1 = Y(r1) + S / 2, x2 = X(f2) + S / 2, y2 = Y(r2) + S / 2;
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, cab = S * 0.34;
      const bx = x2 - ux * cab, by = y2 - uy * cab;
      s += '<g opacity=".88"><line x1="' + x1 + '" y1="' + y1 + '" x2="' + bx + '" y2="' + by + '" stroke="#39ff14" stroke-width="9" stroke-linecap="round"/>' +
           '<polygon points="' + x2 + ',' + y2 + ' ' + (bx - uy * cab * 0.62) + ',' + (by + ux * cab * 0.62) + ' ' + (bx + uy * cab * 0.62) + ',' + (by - ux * cab * 0.62) + '" fill="#39ff14"/></g>';
    }
    return s + '</svg>';
  }
  function pintar() {
    const r = actual;
    if (!r) return;
    if (r.imagen && !r._sinImagen) {                                               // imagen propia
      tableroEl.innerHTML = '<img alt="Reto de ajedrez" src="' + CARPETA_IMG + r.imagen + '">';
      tableroEl.querySelector('img').onerror = () => { r._sinImagen = true; if (r.fen) pintar(); else tableroEl.textContent = ''; };
      return;
    }
    if (r.fen) tableroEl.innerHTML = dibujarTablero(r, pistas >= 2 || solucionVista, solucionVista);
  }
  const ponerInfo = html => { infoEl.innerHTML = html; };

  // ===== Voz =====
  const decir = (texto, despues) => {
    let hecho = false, tf;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(tf); if (despues) despues(); };
    tf = setTimeout(fin, 20000);
    try { hablar(texto, fin); } catch (_) { clearTimeout(tf); tf = setTimeout(fin, 1200); }
  };
  // Si está dormido, primero despierta; si está en pleno despertar, espera a que termine
  const conDespierto = (accion, intentos = 0) => {
    if (busy) { if (intentos < 10) setTimeout(() => conDespierto(accion, intentos + 1), 1500); return; }
    if (emo === 'dormir') despertar().then(accion); else accion();
  };
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };

  // ===== Qué reto toca (sin repetir hasta haberlos visto todos) =====
  function elegir(n) {
    const pool = RETOS.map((r, i) => i).filter(i => RETOS[i].n === n);
    if (!pool.length) return null;
    let vistos = [];
    try { vistos = JSON.parse(localStorage.getItem(CLAVE_VISTOS) || '[]').filter(i => Number.isInteger(i)); } catch (_) {}
    let libres = pool.filter(i => !vistos.includes(i));
    if (!libres.length) {                                                          // ya vio todos los de este nivel: otra vuelta
      const ultimo = actual ? RETOS.indexOf(actual) : -1;
      vistos = vistos.filter(i => !pool.includes(i));
      libres = pool.filter(i => i !== ultimo);
      if (!libres.length) libres = pool;
    }
    const i = libres[Math.floor(Math.random() * libres.length)];
    vistos.push(i);
    try { localStorage.setItem(CLAVE_VISTOS, JSON.stringify(vistos)); } catch (_) {}
    return RETOS[i];
  }

  // ===== Mostrar, pistas, solución, cerrar =====
  function mostrar(n, esOtro) {
    const r = elegir(n);
    if (!r) { decir('Todavía no tengo retos de ese nivel.'); return; }
    nivel = n;
    try { localStorage.setItem(CLAVE_NIVEL, String(nivel)); } catch (_) {}
    actual = r; pistas = 0; solucionVista = false; ultimaAct = Date.now(); activo = true; turno++;
    tituloEl.textContent = '♟ Mate en ' + n;
    subEl.textContent = (r.juegan === 'blancas' ? '⚪ Juegan las blancas' : '⚫ Juegan las negras');
    ponerInfo('¿Puedes encontrar el mate? 🤔<small>Pide una pista o la solución cuando quieras.</small>');
    pintar();
    document.body.classList.add('reto-on');
    raiz.classList.add('on');
    cara('nerd');
    decir((esOtro ? 'Otro reto. ' : 'Reto de ajedrez. ') + 'Mate en ' + NIVEL_TXT[n] + '. Juegan las ' + r.juegan + '.');
  }
  const abrir = n => conDespierto(() => mostrar(n || nivel, false));

  function pista() {
    if (!actual) return;
    ultimaAct = Date.now();
    pistas++;
    if (pistas === 1) {
      const t = actual.pieza ? 'La primera jugada la hace ' + PIEZA_ART[actual.pieza] + '.' : 'Busca los jaques y las capturas.';
      ponerInfo('💡 ' + t);
      decir('Pista. ' + t);
    } else if (actual.desde) {
      ponerInfo('💡 Mira la casilla marcada: de ahí sale la primera jugada.');
      pintar();
      decir('Mira la casilla marcada.');
    } else {
      ponerInfo('💡 Esa es toda la ayuda. Si quieres, pide la solución.');
      decir('Esa es toda la ayuda. Si quieres, pide la solución.');
    }
  }
  function solucion() {
    if (!actual) return;
    ultimaAct = Date.now();
    solucionVista = true;
    pintar();
    const l = actual.linea.map(esp).join('  ›  ');
    ponerInfo('✔ <b>' + l + '</b>' + (actual.n > 1 ? '<small>Si el rival juega otra cosa, siempre hay mate.</small>' : ''));
    decir(textoSolucion(actual));
  }
  function otro(cambio) {
    ultimaAct = Date.now();
    const n = Math.max(1, Math.min(3, nivel + (cambio || 0)));
    if (cambio && n === nivel) { decir(cambio > 0 ? 'Este ya es el nivel más difícil: mate en tres.' : 'Este ya es el nivel más fácil: mate en uno.'); return; }
    mostrar(n, true);
  }
  function cerrar() {
    if (!activo) return;
    activo = false; turno++;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('on');
    document.body.classList.remove('reto-on');
    if (emo === 'nerd') cara('neutral');
  }
  raiz.querySelector('.ra-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  raiz.querySelector('.b-pista').onclick = ev => { ev.stopPropagation(); pista(); };
  raiz.querySelector('.b-sol').onclick = ev => { ev.stopPropagation(); solucion(); };
  raiz.querySelector('.b-otro').onclick = ev => { ev.stopPropagation(); otro(0); };

  // Mientras hay un reto: no se duerme (gestos.js lo dormiría a los 5 min), y se cierra solo si nadie lo usa
  setInterval(() => {
    if (!activo) return;
    if (emo === 'dormir') { cerrar(); return; }                                    // si le mandan dormir, el reto se cierra
    if (emo === 'neutral' || emo === 'aburrido') cara('nerd');
    if (AUTO_CIERRA_MIN > 0 && Date.now() - ultimaAct > AUTO_CIERRA_MIN * 60000) cerrar();
  }, 3000);

  // ===== Por voz =====
  const pide = t => {
    if (t.split(' ').length > 11) return null;
    if (/\b(que es|como|cuando|por que|quien|donde|historia|reglas|aprender|ensename a)\b/.test(t)) return null;
    const ajedrez = /\bajedrez\b/.test(t), mateEn = /\bmate en\b/.test(t);
    if (!(mateEn || (ajedrez && /\b(reto|retos|problema|problemas|desafio|puzzle|puzle|ejercicio|mate|tactica)\b/.test(t)))) return null;
    return { nivel: nivelDe(t) };
  };

  const oyoSinAjedrez = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const t = norm(texto);
    if (!activo) {
      if (!ocupado) { const p = pide(t); if (p) { abrir(p.nivel); return; } }
      oyoSinAjedrez(texto);
      return;
    }
    if (ocupado) return;                                                           // durante un reto no se atiende a la IA
    ultimaAct = Date.now();
    if (/\b(mas dificil|mas complicado|subir)\b/.test(t)) { otro(1); return; }
    if (/\b(mas facil|mas sencillo|bajar)\b/.test(t)) { otro(-1); return; }
    const n = nivelDe(t);
    if (n) { mostrar(n, true); return; }
    if (/\b(repite|repetir|otra vez|de nuevo)\b/.test(t)) { decir('Mate en ' + NIVEL_TXT[actual.n] + '. Juegan las ' + actual.juegan + '.'); return; }
    if (/\b(solucion|respuesta|resuelvelo|me rindo|no puedo)\b/.test(t)) { solucion(); return; }
    if (/\b(pista|ayuda|ayudame)\b/.test(t)) { pista(); return; }
    if (/\b(otro|otra|siguiente|proximo|cambia|cambiar|nuevo)\b/.test(t)) { otro(0); return; }
    if (/\b(ya lo tengo|ya lo resolvi|ya lo encontre|ya sali|lo logre|listo)\b/.test(t)) {
      decir('¡Muy bien! Si quieres comprobarlo, di solución. O pídeme otro reto.');
      return;
    }
    if (/\b(cerrar|cierra|salir|sal|terminar|termina|basta|quita|quitalo|ya no quiero|gracias|chao|adios)\b/.test(t)) { cerrar(); return; }
  };

  // ===== Botones en el panel (sección Ajedrez) =====
  const agregarBoton = (texto, accion) => {
    if (window.panel && window.panel.agregar) return window.panel.agregar('Ajedrez', texto, accion);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto; b.dataset.cat = 'Ajedrez'; b.onclick = accion;
    bar.appendChild(b);
    return b;
  };
  [1, 2, 3].forEach(n => agregarBoton('♟️ mate en ' + n, () => abrir(n)));

  window.ajedrezRetos = { abrir, cerrar, lista: RETOS };
}
