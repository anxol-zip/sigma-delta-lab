# Actividad 17 - Lenguajes de Computacion (reutilizada en Sigma&Delta Lab)
# Angel Rugerio Jimenez  #201720
#
# Dos familias de algoritmos aleatorizados:
#
#   - Monte Carlo (Miller-Rabin): tiempo FIJO (k rondas), pero la respuesta "primo" puede
#     ser falsa. Cada ronda con una base al azar deja pasar un compuesto con probabilidad
#     <= 1/4, asi que con k rondas el error es <= 4^-k (amplificacion del exito).
#     "Compuesto" siempre es correcto: se encontro un testigo.
#   - Las Vegas (Quicksort aleatorizado): la respuesta SIEMPRE es correcta (el arreglo
#     queda ordenado); lo que varia es el TIEMPO, porque depende de los pivotes que
#     salgan. Esperado O(n log n); el peor caso O(n^2) es muy improbable.
#
# Miller-Rabin, la primalidad exacta y los compuestos "adversarios" son los de la
# Actividad 17. Quicksort aleatorizado es nuevo: es el Las Vegas que pide la rubrica.

import random
from functools import cache

# ---------------------------------------------------------------------------
# Monte Carlo: Miller-Rabin
# ---------------------------------------------------------------------------


def ronda_miller_rabin(n, a):
    """True si n pasa la ronda con base a (a NO es testigo de que n sea compuesto)."""
    d, s = n - 1, 0
    while d % 2 == 0:
        d //= 2
        s += 1
    x = pow(a, d, n)
    if x == 1 or x == n - 1:
        return True
    for _ in range(s - 1):
        x = x * x % n
        if x == n - 1:
            return True
    return False


def miller_rabin(n, k, rng=random):
    """Monte Carlo: k rondas con bases al azar. Regresa (es_primo, rondas_hechas, testigo)."""
    if n < 4:
        return n in (2, 3), 0, None
    if n % 2 == 0:
        return False, 0, 2
    for ronda in range(1, k + 1):
        a = rng.randrange(2, n - 1)
        if not ronda_miller_rabin(n, a):
            return False, ronda, a      # testigo encontrado: compuesto con certeza
    return True, k, None


BASES_DETERMINISTAS = (2, 3, 5, 7, 11, 13, 17)
LIMITE_DETERMINISTA = 341_550_071_728_321  # con esas bases la prueba es exacta debajo de este valor


def es_primo_exacto(n):
    """Primalidad sin error (bases fijas, sin azar). Sirve para verificar a Monte Carlo."""
    if n < 2:
        return False
    for p in BASES_DETERMINISTAS:
        if n % p == 0:
            return n == p
    return all(ronda_miller_rabin(n, a) for a in BASES_DETERMINISTAS)


@cache
def adversarios():
    """Compuestos n = p*q con p = 2x+1 y q = 4x+1 primos: los que mas bases "mentirosas"
    tienen (cerca del 25 %, el peor caso de Miller-Rabin). Regresa {n: fraccion de mentirosos}.
    Se calcula una sola vez (tarda menos de medio segundo)."""
    resultado = {}
    for x in range(1, 200):
        p, q = 2 * x + 1, 4 * x + 1
        if es_primo_exacto(p) and es_primo_exacto(q) and p * q < 200_000:
            n = p * q
            mentirosos = sum(ronda_miller_rabin(n, a) for a in range(2, n - 1)) / (n - 3)
            if mentirosos > 0.2:
                resultado[n] = mentirosos
    return resultado


# ---------------------------------------------------------------------------
# Las Vegas: Quicksort aleatorizado
# ---------------------------------------------------------------------------


def quicksort_aleatorizado(arreglo, rng=random):
    """Ordena una copia del arreglo eligiendo el pivote al azar. Regresa (ordenado, comparaciones).

    Particion de Lomuto con pila explicita (sin recursion, para no chocar con el limite
    de profundidad de Python con arreglos grandes)."""
    a = list(arreglo)
    comparaciones = 0
    pila = [(0, len(a) - 1)]
    while pila:
        inicio, fin = pila.pop()
        if inicio >= fin:
            continue
        k = rng.randint(inicio, fin)                 # pivote al azar: la fuente de azar
        a[k], a[fin] = a[fin], a[k]
        pivote, i = a[fin], inicio
        for j in range(inicio, fin):
            comparaciones += 1
            if a[j] <= pivote:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[fin] = a[fin], a[i]
        pila.append((inicio, i - 1))
        pila.append((i + 1, fin))
    return a, comparaciones


def comparaciones_esperadas(n):
    """Valor esperado exacto de comparaciones de Quicksort aleatorizado: 2(n+1)H_n - 4n ≈ 2 n ln n."""
    if n < 2:
        return 0
    armonico = sum(1 / i for i in range(1, n + 1))
    return round(2 * (n + 1) * armonico - 4 * n, 1)
