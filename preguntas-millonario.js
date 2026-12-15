// ===== BANCO DE PREGUNTAS DEL RETO MILLONARIO =====
// Cada pregunta:  [categoría, 'pregunta', 'respuesta correcta', 'incorrecta 1', 'incorrecta 2', 'incorrecta 3']
// Categorías: historia, astronomia, quimica, personajes, geografia, ciencia, arte, peru, animales, deportes, musica, general
// Hay 15 niveles (del más fácil al más difícil), y en cada partida se elige UNA pregunta al azar de cada nivel.
// Para agregar preguntas, añade una línea más en el nivel que corresponda (cuantas más haya, más variadas serán las partidas).
window.BANCO_MILLONARIO = {
  // ---------- 1 a 5: fáciles ----------
  1: [
    ['peru', '¿Cuál es la capital del Perú?', 'Lima', 'Cusco', 'Arequipa', 'Trujillo'],
    ['general', '¿Cuántos días tiene una semana?', '7', '5', '6', '8'],
    ['animales', '¿Qué animal dice "miau"?', 'El gato', 'El perro', 'La vaca', 'El caballo'],
  ],
  2: [
    ['geografia', '¿Cuál es el océano más grande del mundo?', 'Océano Pacífico', 'Océano Atlántico', 'Océano Índico', 'Océano Ártico'],
    ['astronomia', '¿Qué planeta es conocido como el planeta rojo?', 'Marte', 'Venus', 'Júpiter', 'Mercurio'],
    ['geografia', '¿En qué continente está Egipto?', 'África', 'Asia', 'Europa', 'Oceanía'],
  ],
  3: [
    ['general', '¿Cuántos lados tiene un hexágono?', '6', '5', '7', '8'],
    ['ciencia', '¿Qué gas necesitamos respirar para vivir?', 'Oxígeno', 'Helio', 'Hidrógeno', 'Dióxido de carbono'],
    ['peru', '¿Cuál es el plato peruano hecho con pescado crudo y limón?', 'Ceviche', 'Lomo saltado', 'Ají de gallina', 'Anticuchos'],
  ],
  4: [
    ['arte', '¿Quién pintó la Mona Lisa?', 'Leonardo da Vinci', 'Miguel Ángel', 'Rafael', 'Vincent van Gogh'],
    ['geografia', '¿Cuál es el país más grande del mundo por superficie?', 'Rusia', 'China', 'Canadá', 'Estados Unidos'],
    ['deportes', '¿Cuántos jugadores tiene un equipo de fútbol en la cancha?', '11', '9', '10', '12'],
  ],
  5: [
    ['quimica', '¿Qué elemento químico tiene el símbolo O?', 'Oxígeno', 'Oro', 'Osmio', 'Ozono'],
    ['historia', '¿En qué año llegó Cristóbal Colón a América?', '1492', '1453', '1519', '1521'],
    ['peru', '¿Qué cultura preínca dibujó las famosas Líneas de Nazca?', 'Nazca', 'Moche', 'Chimú', 'Wari'],
  ],
  // ---------- 6 a 10: intermedias ----------
  6: [
    ['ciencia', '¿Cuál es el hueso más largo del cuerpo humano?', 'El fémur', 'El húmero', 'La tibia', 'El peroné'],
    ['geografia', '¿Cuál es la capital de Canadá?', 'Ottawa', 'Toronto', 'Montreal', 'Vancouver'],
    ['arte', '¿Quién escribió "Cien años de soledad"?', 'Gabriel García Márquez', 'Mario Vargas Llosa', 'Julio Cortázar', 'Pablo Neruda'],
  ],
  7: [
    ['quimica', '¿Cuál es el símbolo químico del sodio?', 'Na', 'S', 'So', 'Sd'],
    ['historia', '¿En qué año comenzó la Segunda Guerra Mundial?', '1939', '1914', '1941', '1945'],
    ['astronomia', '¿Qué planeta tiene como luna a Titán?', 'Saturno', 'Júpiter', 'Neptuno', 'Urano'],
  ],
  8: [
    ['historia', '¿Quién fue el primer ser humano en viajar al espacio?', 'Yuri Gagarin', 'Neil Armstrong', 'Alan Shepard', 'Buzz Aldrin'],
    ['geografia', '¿Cuál es la montaña más alta de América?', 'El Aconcagua', 'El Huascarán', 'El Chimborazo', 'El Denali'],
    ['animales', '¿Cuál es el único mamífero capaz de volar de verdad?', 'El murciélago', 'La ardilla voladora', 'El colugo', 'El petauro del azúcar'],
  ],
  9: [
    ['geografia', '¿Cuál es la capital de Australia?', 'Canberra', 'Sídney', 'Melbourne', 'Perth'],
    ['personajes', '¿Qué científico formuló la ley de la gravitación universal?', 'Isaac Newton', 'Galileo Galilei', 'Johannes Kepler', 'Albert Einstein'],
    ['peru', '¿En qué año se proclamó la independencia del Perú?', '1821', '1810', '1824', '1879'],
  ],
  10: [
    ['ciencia', '¿Cuántos huesos tiene, aproximadamente, el cuerpo de un adulto?', '206', '156', '256', '306'],
    ['arte', '¿Qué escritor peruano ganó el Premio Nobel de Literatura en 2010?', 'Mario Vargas Llosa', 'Ciro Alegría', 'José María Arguedas', 'Julio Ramón Ribeyro'],
    ['historia', '¿Qué imperio tenía su capital en Tenochtitlan?', 'El Imperio azteca', 'El Imperio inca', 'El Imperio persa', 'El Imperio romano'],
  ],
  // ---------- 11 a 15: difíciles ----------
  11: [
    ['musica', '¿Quién compuso "Las cuatro estaciones"?', 'Antonio Vivaldi', 'Wolfgang Amadeus Mozart', 'Johann Sebastian Bach', 'Ludwig van Beethoven'],
    ['geografia', '¿Cuál es el país con más habitantes de América del Sur?', 'Brasil', 'Argentina', 'Colombia', 'Perú'],
    ['personajes', '¿Qué filósofo griego fue maestro de Alejandro Magno?', 'Aristóteles', 'Platón', 'Sócrates', 'Pitágoras'],
  ],
  12: [
    ['quimica', '¿Cuál es el nombre químico de la sal común?', 'Cloruro de sodio', 'Carbonato de calcio', 'Bicarbonato de sodio', 'Cloruro de potasio'],
    ['historia', '¿En qué año cayó el Muro de Berlín?', '1989', '1961', '1975', '1991'],
    ['historia', '¿Qué gobernante inca fue ejecutado en Cajamarca en 1533?', 'Atahualpa', 'Huáscar', 'Túpac Amaru', 'Manco Inca'],
  ],
  13: [
    ['geografia', '¿Cuál es la capital de Mongolia?', 'Ulán Bator', 'Astaná', 'Biskek', 'Taskent'],
    ['arte', '¿Quién escribió "La Divina Comedia"?', 'Dante Alighieri', 'Petrarca', 'Boccaccio', 'Virgilio'],
    ['ciencia', '¿Cuál es el elemento más abundante en la corteza terrestre?', 'El oxígeno', 'El silicio', 'El hierro', 'El aluminio'],
  ],
  14: [
    ['personajes', '¿Qué matemático griego es conocido como el padre de la geometría?', 'Euclides', 'Pitágoras', 'Arquímedes', 'Tales de Mileto'],
    ['ciencia', '¿En qué año publicó Darwin "El origen de las especies"?', '1859', '1809', '1871', '1905'],
    ['geografia', '¿Cuál es el río más largo de Europa?', 'El Volga', 'El Danubio', 'El Rin', 'El Sena'],
  ],
  15: [
    ['ciencia', '¿En qué materia obtuvo Marie Curie su segundo Premio Nobel, en 1911?', 'Química', 'Física', 'Medicina', 'Paz'],
    ['ciencia', '¿Cómo se llama la teoría de Einstein de 1905 que incluye su famosa ecuación de la energía y la masa?', 'La relatividad especial', 'La relatividad general', 'La mecánica cuántica', 'La teoría del campo unificado'],
    ['geografia', '¿Cuál es el lago más profundo del mundo?', 'El lago Baikal', 'El lago Tanganica', 'El lago Titicaca', 'El lago Superior'],
  ],
};
