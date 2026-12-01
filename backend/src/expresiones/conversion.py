# Sigma&Delta Lab - Proyecto Integrador de Lenguajes de Computacion
#
# Conversion de una expresion regular a automatas, en tres etapas:
#
#   1. Analisis: la expresion se parte en simbolos, se marca la concatenacion implicita
#      con "." y se pasa a notacion posfija con el algoritmo shunting-yard (precedencia:
#      * + ?  >  concatenacion  >  |).
#   2. Thompson: cada simbolo y cada operador arma un pedazo de AFN-ε con UN estado
#      inicial y UN estado final; los pedazos se pegan con transiciones ε.
#   3. Construccion de subconjuntos: cada estado del AFD es un conjunto de estados del
#      AFN-ε, D = ε-cerradura(mover(T, a)). Un estado del AFD es final si contiene al
#      final del AFN-ε.
#
# Sintaxis aceptada: letras y digitos como simbolos, | (union), * (Kleene), + (una o
# mas), ? (opcional), parentesis y ε (o λ) para la cadena vacia.

EPSILON = "ε"
OPERADORES_UNARIOS = {"*", "+", "?"}
PRECEDENCIA = {"|": 1, ".": 2}


class ErrorRegex(ValueError):
    pass


# ---------------------------------------------------------------------------
# 1. Analisis: infija -> posfija
# ---------------------------------------------------------------------------

def tokenizar(regex):
    tokens = []
    for c in regex:
        if c.isspace():
            continue
        if c in "λ":
            c = EPSILON
        if c.isalnum() or c in "()|*+?" or c == EPSILON:
            tokens.append(c)
        else:
            raise ErrorRegex(f"Caracter no valido en la expresion: '{c}'. Usa letras, digitos, | * + ? ( ) y ε.")
    if not tokens:
        raise ErrorRegex("La expresion esta vacia. Para la cadena vacia escribe ε.")
    return tokens


def es_operando(t):
    return t.isalnum() or t == EPSILON


def insertar_concatenacion(tokens):
    """Agrega "." entre dos piezas que van pegadas: ab -> a.b, a(b) -> a.(b), a*b -> a*.b"""
    salida = []
    for i, t in enumerate(tokens):
        if i > 0:
            previo = tokens[i - 1]
            if (es_operando(previo) or previo == ")" or previo in OPERADORES_UNARIOS) and \
               (es_operando(t) or t == "("):
                salida.append(".")
        salida.append(t)
    return salida


def a_posfija(tokens):
    """Shunting-yard. Ademas valida que la expresion este bien formada."""
    salida, pila = [], []
    esperando_operando = True
    for t in tokens:
        if es_operando(t):
            salida.append(t)
            esperando_operando = False
        elif t == "(":
            pila.append(t)
            esperando_operando = True
        elif t == ")":
            if esperando_operando:
                raise ErrorRegex("Hay un parentesis o un operador sin nada a su derecha, como '()' o 'a|)'.")
            while pila and pila[-1] != "(":
                salida.append(pila.pop())
            if not pila:
                raise ErrorRegex("Sobra un parentesis de cierre ')'.")
            pila.pop()
        elif t in OPERADORES_UNARIOS:
            if esperando_operando:
                raise ErrorRegex(f"El operador '{t}' no tiene nada a su izquierda.")
            salida.append(t)            # posfijo: se aplica de inmediato
        else:                           # | o .
            if esperando_operando:
                raise ErrorRegex(f"El operador '{t if t != '.' else 'concatenacion'}' no tiene nada a su izquierda.")
            while pila and pila[-1] != "(" and PRECEDENCIA[pila[-1]] >= PRECEDENCIA[t]:
                salida.append(pila.pop())
            pila.append(t)
            esperando_operando = True
    if esperando_operando:
        raise ErrorRegex("La expresion termina en un operador o en '('.")
    while pila:
        t = pila.pop()
        if t == "(":
            raise ErrorRegex("Falta cerrar un parentesis '('.")
        salida.append(t)
    return salida


# ---------------------------------------------------------------------------
# 2. Thompson: posfija -> AFN-ε
# ---------------------------------------------------------------------------

def thompson(posfija):
    """Regresa (transiciones, inicial, final, pasos). transiciones = [(origen, simbolo, destino)]."""
    transiciones = []
    contador = [0]
    pasos = []

    def nuevo():
        contador[0] += 1
        return contador[0] - 1

    pila = []   # pedazos: (inicial, final, texto)
    for t in posfija:
        if es_operando(t):
            i, f = nuevo(), nuevo()
            transiciones.append((i, t, f))
            pila.append((i, f, t))
            pasos.append(f"Simbolo {t}: {i} --{t}--> {f}")
        elif t == ".":
            (i2, f2, x2), (i1, f1, x1) = pila.pop(), pila.pop()
            transiciones.append((f1, EPSILON, i2))
            pila.append((i1, f2, f"{x1}{x2}"))
            pasos.append(f"Concatenacion {x1}·{x2}: final de {x1} --ε--> inicio de {x2}")
        elif t == "|":
            (i2, f2, x2), (i1, f1, x1) = pila.pop(), pila.pop()
            i, f = nuevo(), nuevo()
            transiciones += [(i, EPSILON, i1), (i, EPSILON, i2), (f1, EPSILON, f), (f2, EPSILON, f)]
            pila.append((i, f, f"({x1}|{x2})"))
            pasos.append(f"Union {x1}|{x2}: nuevo inicio con ε a los dos, y los dos con ε a un nuevo final")
        else:
            i1, f1, x1 = pila.pop()
            i, f = nuevo(), nuevo()
            transiciones += [(i, EPSILON, i1), (f1, EPSILON, f)]
            if t in "*?":
                transiciones.append((i, EPSILON, f))        # cero veces
            if t in "*+":
                transiciones.append((f1, EPSILON, i1))      # repetir
            nombre = {"*": "Kleene", "+": "Una o mas", "?": "Opcional"}[t]
            pila.append((i, f, f"({x1}){t}"))
            pasos.append(f"{nombre} ({x1}){t}: nuevo inicio y final con ε"
                         + (", ε para saltarlo" if t in "*?" else "")
                         + (", ε de regreso para repetir" if t in "*+" else ""))
    inicial, final, _ = pila.pop()
    return transiciones, inicial, final, pasos


def renombrar(transiciones, inicial, final):
    """Numera los estados q0, q1, ... en el orden en que se alcanzan desde el inicial."""
    adyacencia = {}
    for o, s, d in transiciones:
        adyacencia.setdefault(o, []).append((s, d))
    orden, cola, vistos = [], [inicial], {inicial}
    while cola:
        e = cola.pop(0)
        orden.append(e)
        for _, d in adyacencia.get(e, []):
            if d not in vistos:
                vistos.add(d)
                cola.append(d)
    nombre = {e: f"q{i}" for i, e in enumerate(orden)}
    tabla = {nombre[e]: {} for e in orden}
    for o, s, d in transiciones:
        tabla[nombre[o]].setdefault(s, []).append(nombre[d])
    for fila in tabla.values():
        for s in fila:
            fila[s] = sorted(fila[s], key=lambda q: int(q[1:]))
    return tabla, nombre[inicial], nombre[final]


# ---------------------------------------------------------------------------
# 3. Subconjuntos: AFN-ε -> AFD
# ---------------------------------------------------------------------------

def ordenar(estados):
    return sorted(estados, key=lambda q: int(q[1:]))


def cerradura_epsilon(tabla, estados):
    pila, resultado = list(estados), set(estados)
    while pila:
        e = pila.pop()
        for d in tabla.get(e, {}).get(EPSILON, []):
            if d not in resultado:
                resultado.add(d)
                pila.append(d)
    return frozenset(resultado)


def mover(tabla, estados, simbolo):
    destinos = set()
    for e in estados:
        destinos.update(tabla.get(e, {}).get(simbolo, []))
    return destinos


def subconjuntos(tabla, inicial, final, alfabeto):
    """Regresa (tabla_afd, inicial_afd, finales_afd, composicion, pasos)."""
    def texto(c):
        return "{" + ", ".join(ordenar(c)) + "}"

    inicio = cerradura_epsilon(tabla, {inicial})
    nombres = {inicio: "D0"}
    pendientes = [inicio]
    tabla_afd = {}
    pasos = [f"D0 = ε-cerradura({{{inicial}}}) = {texto(inicio)}"]
    while pendientes:
        T = pendientes.pop(0)
        tabla_afd[nombres[T]] = {}
        for a in alfabeto:
            movidos = mover(tabla, T, a)
            if not movidos:
                continue        # sin transicion: estado trampa implicito
            U = cerradura_epsilon(tabla, movidos)
            nuevo = U not in nombres
            if nuevo:
                nombres[U] = f"D{len(nombres)}"
                pendientes.append(U)
            tabla_afd[nombres[T]][a] = nombres[U]
            pasos.append(f"δ({nombres[T]}, {a}) = ε-cerradura(mover({nombres[T]}, {a}) = {texto(movidos)}) "
                         f"= {texto(U)} = {nombres[U]}" + (" (nuevo)" if nuevo else ""))
    finales = [n for c, n in nombres.items() if final in c]
    composicion = {n: ordenar(c) for c, n in nombres.items()}
    return tabla_afd, "D0", finales, composicion, pasos


def convertir(regex):
    tokens = insertar_concatenacion(tokenizar(regex))
    posfija = a_posfija(tokens)
    transiciones, i, f, pasos_thompson = thompson(posfija)
    tabla_afn, inicial, final = renombrar(transiciones, i, f)
    alfabeto = sorted({s for fila in tabla_afn.values() for s in fila if s != EPSILON})
    tabla_afd, inicial_afd, finales_afd, composicion, pasos_sub = subconjuntos(tabla_afn, inicial, final, alfabeto)
    return {
        "posfija": " ".join(posfija),
        "alfabeto": alfabeto,
        "afn_e": {"estado_inicial": inicial, "estados_finales": [final], "tabla_transicion": tabla_afn},
        "afd": {"estado_inicial": inicial_afd, "estados_finales": finales_afd, "tabla_transicion": tabla_afd},
        "composicion_afd": composicion,
        "pasos_thompson": pasos_thompson,
        "pasos_subconjuntos": pasos_sub,
    }
