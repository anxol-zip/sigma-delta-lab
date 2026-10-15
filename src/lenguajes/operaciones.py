# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Operaciones sobre cadenas y lenguajes. Un lenguaje es un conjunto de cadenas y la
# cadena vacia (λ) se representa como "".

import itertools


def ordenar(lenguaje: set) -> list:
    """Orden shortlex: primero por longitud y luego alfabetico. Un conjunto de Python no
    tiene orden, asi que sin esto cada llamada podria regresar las cadenas revueltas."""
    return sorted(lenguaje, key=lambda cadena: (len(cadena), cadena))


# ---------------------------------------------------------------------------
# Cadenas
# ---------------------------------------------------------------------------

def concatenar_cadenas(x: str, y: str) -> str:
    return x + y


def unir_cadenas(x: str, y: str) -> list:
    # la union de dos cadenas es el conjunto que contiene a ambas
    return ordenar({x, y})


def invertir_cadena(x: str) -> str:
    return x[::-1]


def potencia_cadena(x: str, n: int) -> str:
    if n <= 0:
        return ""  # x^0 = λ
    return x * n


# ---------------------------------------------------------------------------
# Lenguajes
# ---------------------------------------------------------------------------

def union_lenguajes(L: set, M: set) -> set:
    return L.union(M)


def interseccion_lenguajes(L: set, M: set) -> set:
    return L.intersection(M)


def diferencia_lenguajes(L: set, M: set) -> set:
    return L.difference(M)


def concatenar_lenguajes(L: set, M: set) -> set:
    return {x + y for x in L for y in M}


def generar_universo(sigma: set, k: int) -> set:
    """Σ^{≤k}: todas las cadenas sobre sigma de longitud 0 a k (incluye λ)."""
    universo = set()
    for longitud in range(0, k + 1):
        for combinacion in itertools.product(sigma, repeat=longitud):
            universo.add("".join(combinacion))
    return universo


def complemento_lenguaje(L: set, sigma: set, k: int) -> set:
    # el complemento real es infinito, asi que se toma respecto a Σ^{≤k}
    return generar_universo(sigma, k).difference(L)


def kleene_lenguaje(L: set, k: int) -> set:
    """L* = L^0 ∪ L^1 ∪ ... ∪ L^k. La clausura es infinita, asi que se corta en k iteraciones."""
    resultado = {""}  # L^0 = {λ}
    actual = {""}
    for _ in range(k):
        actual = {x + y for x in actual for y in L}
        resultado.update(actual)
    return resultado
