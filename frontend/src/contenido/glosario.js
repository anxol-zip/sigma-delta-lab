export const glosario = {
  "cadena": {
    "nombre": "Cadena",
    "definicion": "Una secuencia ordenada de símbolos.",
    "ejemplo": "Ejemplo: hola o un PIN como 1234."
  },
  "alfabeto": {
    "nombre": "Alfabeto (Σ)",
    "definicion": "Los símbolos que se permiten usar.",
    "ejemplo": "Ejemplo: para un PIN, los dígitos del 0 al 9."
  },
  "vacia": {
    "nombre": "Cadena vacía (λ)",
    "definicion": "Una palabra que no contiene ningún símbolo.",
    "ejemplo": "Ejemplo: un campo de texto sin escribir nada."
  },
  "lenguaje": {
    "nombre": "Lenguaje",
    "definicion": "Un conjunto de palabras que cumplen una regla.",
    "ejemplo": "Ejemplo: todas las matrículas válidas de una escuela."
  },
  "concatenar": {
    "nombre": "Concatenar",
    "definicion": "Pegar una palabra después de otra.",
    "ejemplo": "Ejemplo: hola y mundo forman holamundo."
  },
  "kleene": {
    "nombre": "Cerradura de Kleene",
    "definicion": "Todas las palabras que puedes formar al repetir y pegar palabras de un grupo, incluso ninguna.",
    "ejemplo": "Ejemplo: con ja obtienes λ, ja, jaja y jajaja."
  },
  "estado": {
    "nombre": "Estado",
    "definicion": "Una situación en la que puede estar la máquina mientras lee.",
    "ejemplo": "Ejemplo: esperando el siguiente dígito del PIN."
  },
  "inicial": {
    "nombre": "Estado inicial",
    "definicion": "El punto donde empieza la máquina.",
    "ejemplo": "Ejemplo: el cajero antes de leer tu primer dígito."
  },
  "final": {
    "nombre": "Estado final",
    "definicion": "Una situación que permite aceptar una palabra al terminar de leerla.",
    "ejemplo": "Ejemplo: ya se leyeron los seis dígitos de una matrícula."
  },
  "transicion": {
    "nombre": "Transición",
    "definicion": "La regla para pasar de una situación a otra.",
    "ejemplo": "Ejemplo: leer un dígito lleva a la siguiente casilla del PIN."
  },
  "afd": {
    "nombre": "AFD",
    "definicion": "Una máquina de reglas que sigue un solo camino al leer cada símbolo.",
    "ejemplo": "Ejemplo: un validador que reconoce si aparece ab."
  },
  "afnd": {
    "nombre": "AFND",
    "definicion": "Una máquina que puede explorar varios caminos y acepta si alguno termina en un estado final.",
    "ejemplo": "Ejemplo: probar varias posibilidades para detectar una terminación."
  },
  "epsilon": {
    "nombre": "Transición ε",
    "definicion": "Un cambio de estado sin consumir una letra.",
    "ejemplo": "Ejemplo: avanzar a otra etapa sin pedir un carácter más."
  },
  "grafo": {
    "nombre": "Grafo",
    "definicion": "Un conjunto de puntos unidos por conexiones.",
    "ejemplo": "Ejemplo: un mapa de estaciones y sus enlaces."
  },
  "nodo": {
    "nombre": "Nodo",
    "definicion": "Uno de los puntos de un grafo.",
    "ejemplo": "Ejemplo: una estación del metro."
  },
  "arista": {
    "nombre": "Arista",
    "definicion": "Una conexión entre dos puntos.",
    "ejemplo": "Ejemplo: el tramo entre dos estaciones."
  },
  "peso": {
    "nombre": "Peso o costo",
    "definicion": "El valor que cuesta recorrer una conexión.",
    "ejemplo": "Ejemplo: los minutos de un trayecto."
  },
  "heuristica": {
    "nombre": "Heurística",
    "definicion": "Una estimación que orienta la búsqueda sin asegurar siempre la mejor respuesta.",
    "ejemplo": "Ejemplo: elegir la tienda que parece más cerca."
  },
  "p": {
    "nombre": "P",
    "definicion": "Problemas que se pueden resolver con un tiempo que crece como una potencia fija del tamaño de la entrada.",
    "ejemplo": "Ejemplo: buscar un camino más corto con pesos no negativos."
  },
  "np": {
    "nombre": "NP",
    "definicion": "Preguntas de sí o no cuyas respuestas afirmativas se pueden comprobar con un tiempo que crece como una potencia fija del tamaño de la entrada.",
    "ejemplo": "Ejemplo: comprobar si una ruta dada visita todos los lugares y cuesta menos del límite."
  },
  "np-dificil": {
    "nombre": "NP-difícil",
    "definicion": "Problemas capaces de representar cualquier problema de NP, por lo que resolverlos permitiría resolver también esos problemas.",
    "ejemplo": "Ejemplo: encontrar el recorrido óptimo que visita todos los lugares y vuelve."
  },
  "big-o": {
    "nombre": "Big-O",
    "definicion": "Una cota superior de cómo crece el trabajo al aumentar los datos.",
    "ejemplo": "Ejemplo: revisar una lista completa requiere a lo sumo un recorrido lineal."
  },
  "big-omega": {
    "nombre": "Big-Ω",
    "definicion": "Una cota inferior de cómo crece el trabajo al aumentar los datos.",
    "ejemplo": "Ejemplo: leer al menos un elemento antes de encontrar algo en una lista."
  }
}
