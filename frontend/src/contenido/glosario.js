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
  "cerradura-epsilon": {
    "nombre": "Cerradura-ε",
    "definicion": "Todos los estados a los que se llega desde uno sin leer ninguna letra, solo con transiciones ε.",
    "ejemplo": "Ejemplo: si q0 tiene ε hacia q1 y q1 hacia q2, la cerradura-ε de q0 es {q0, q1, q2}."
  },
  "regex": {
    "nombre": "Expresión regular",
    "definicion": "Una fórmula corta que describe un patrón de palabras con | (o), * (cero o más veces), + (una o más) y ? (opcional).",
    "ejemplo": "Ejemplo: (a|b)*abb son todas las mezclas de a y b que terminan en abb."
  },
  "thompson": {
    "nombre": "Método de Thompson",
    "definicion": "Receta para convertir una expresión regular en un AFND con transiciones ε, armándolo pieza por pieza: cada letra y cada operador es un pedacito que se pega a los demás.",
    "ejemplo": "Ejemplo: a|b se arma con un estado que se abre en dos caminos, uno que lee a y otro que lee b."
  },
  "subconjuntos": {
    "nombre": "Construcción de subconjuntos",
    "definicion": "Convierte un AFND en un AFD: cada estado nuevo representa el grupo de estados en los que podría estar el AFND al mismo tiempo.",
    "ejemplo": "Ejemplo: el estado D1 del AFD equivale a estar en {q1, q2, q6} del AFND."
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
  "busqueda-ciega": {
    "nombre": "Búsqueda ciega",
    "definicion": "Una búsqueda que no tiene ninguna pista de dónde está la meta: solo sigue las conexiones.",
    "ejemplo": "Ejemplo: recorrer las calles de una colonia una por una sin mapa."
  },
  "bfs": {
    "nombre": "BFS (búsqueda en anchura)",
    "definicion": "Revisa primero todos los vecinos del inicio, luego los vecinos de esos vecinos, y así por niveles.",
    "ejemplo": "Ejemplo: encuentra la ruta con menos tramos, aunque no sea la más barata."
  },
  "dfs": {
    "nombre": "DFS (búsqueda en profundidad)",
    "definicion": "Sigue un camino hasta el final antes de regresar a probar otro.",
    "ejemplo": "Ejemplo: recorrer un laberinto siempre pegado a la misma pared."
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
  },
  "ast": {
    "nombre": "Árbol de sintaxis (ast)",
    "definicion": "La forma en que Python representa un programa: un árbol cuyas ramas son las funciones, los ciclos y las condiciones.",
    "ejemplo": "Ejemplo: un for escrito dentro de otro for es una rama hija de ese for."
  },
  "recursion": {
    "nombre": "Recursión",
    "definicion": "Una función que se resuelve llamándose a sí misma con un problema más pequeño.",
    "ejemplo": "Ejemplo: para cortar una varilla de 10, probar un corte y resolver de nuevo la varilla que sobra."
  },
  "programacion-dinamica": {
    "nombre": "Programación dinámica",
    "definicion": "Resolver un problema grande guardando las respuestas de los problemas pequeños para no calcularlas otra vez.",
    "ejemplo": "Ejemplo: anotar el mejor precio de cada largo de varilla y reutilizarlo."
  },
  "tabulacion": {
    "nombre": "Tabulación",
    "definicion": "Programación dinámica que llena una tabla de lo más pequeño a lo más grande.",
    "ejemplo": "Ejemplo: calcular r[1], luego r[2], y así hasta r[n]."
  },
  "aleatorizado": {
    "nombre": "Algoritmo aleatorizado",
    "definicion": "Un algoritmo que usa números al azar para tomar algunas decisiones.",
    "ejemplo": "Ejemplo: elegir al azar con qué elemento partir una lista."
  },
  "monte-carlo": {
    "nombre": "Monte Carlo",
    "definicion": "Algoritmo aleatorizado que siempre tarda lo mismo, pero puede equivocarse con una probabilidad pequeña que se reduce al repetirlo.",
    "ejemplo": "Ejemplo: Miller-Rabin; con 10 rondas casi nunca dice «primo» a un compuesto."
  },
  "las-vegas": {
    "nombre": "Las Vegas",
    "definicion": "Algoritmo aleatorizado que nunca se equivoca; lo que cambia de una vez a otra es cuánto tarda.",
    "ejemplo": "Ejemplo: Quicksort aleatorizado siempre ordena bien, a veces un poco más rápido."
  },
  "primo": {
    "nombre": "Número primo",
    "definicion": "Un número mayor que 1 que solo se puede dividir exactamente entre 1 y entre sí mismo.",
    "ejemplo": "Ejemplo: 97 es primo; 1891 no, porque 1891 = 31 × 61."
  },
  "pivote": {
    "nombre": "Pivote",
    "definicion": "El elemento que Quicksort usa para partir una lista: los menores van a un lado y los mayores al otro.",
    "ejemplo": "Ejemplo: en [5, 2, 8] con pivote 5 quedan [2] y [8]."
  }
}
