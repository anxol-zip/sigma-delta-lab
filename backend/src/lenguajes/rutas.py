# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Endpoints de cadenas y lenguajes:
#   - GET  /cadenas/concatenar/{x}/{y}   (A3, A4)
#   - GET  /cadenas/unir/{x}/{y}         (A3)
#   - GET  /cadenas/invertir/{x}         (A4)
#   - GET  /cadenas/potencia/{x}/{n}     (A3, A4)
#   - POST /lenguajes/union              (A3, A4)
#   - POST /lenguajes/interseccion       (A3, A4)
#   - POST /lenguajes/diferencia         (A3, A4)
#   - POST /lenguajes/concatenar         (A3, A4)
#   - POST /lenguajes/complemento        (A3)
#   - POST /lenguajes/kleene             (A3)
# Las respuestas de /lenguajes regresan los conjuntos en orden shortlex, y el campo
# "resultado" se puede mandar tal cual como L o M de otra llamada.

from typing import Annotated

from fastapi import APIRouter, Body

from lenguajes import operaciones as op
from lenguajes.ejemplos import EJEMPLOS_BINARIOS, EJEMPLOS_COMPLEMENTO, EJEMPLOS_KLEENE
from lenguajes.esquemas import Lenguaje

router = APIRouter(tags=["Cadenas y lenguajes (Actividades 3 y 4)"])

# cuerpo de la solicitud, con ejemplos precargados en /docs
Binaria = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_BINARIOS)]
Complemento = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_COMPLEMENTO)]
Kleene = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_KLEENE)]


def operacion_binaria(nombre: str, parametro: Lenguaje, funcion) -> dict:
    L = set(parametro.L)
    M = set(parametro.M)
    return {
        "operacion": nombre,
        "L": op.ordenar(L),
        "M": op.ordenar(M),
        "resultado": op.ordenar(funcion(L, M)),
    }


# ---------------------------------------------------------------------------
# Cadenas
# ---------------------------------------------------------------------------

@router.get("/cadenas/concatenar/{x}/{y}", summary="Concatenacion de cadenas: xy")
def concatenar_cadenas(x: str, y: str):
    return {"resultado": op.concatenar_cadenas(x, y)}


@router.get("/cadenas/unir/{x}/{y}", summary="Union de cadenas: {x, y}")
def unir_cadenas(x: str, y: str):
    return {"resultado": op.unir_cadenas(x, y)}


@router.get("/cadenas/invertir/{x}", summary="Inversa de una cadena: x^R")
def invertir_cadena(x: str):
    return {"resultado": op.invertir_cadena(x)}


@router.get("/cadenas/potencia/{x}/{n}", summary="Potencia de una cadena: x^n")
def potencia_cadena(x: str, n: int):
    """Repite `x` `n` veces. Con `n` ≤ 0 regresa la cadena vacia λ."""
    return {"resultado": op.potencia_cadena(x, n)}


# ---------------------------------------------------------------------------
# Lenguajes
# ---------------------------------------------------------------------------

@router.post("/lenguajes/union", summary="Union de lenguajes: L ∪ M")
def union_lenguajes(parametro: Binaria):
    return operacion_binaria("Union de lenguajes", parametro, op.union_lenguajes)


@router.post("/lenguajes/interseccion", summary="Interseccion de lenguajes: L ∩ M")
def interseccion_lenguajes(parametro: Binaria):
    return operacion_binaria("Interseccion de lenguajes", parametro, op.interseccion_lenguajes)


@router.post("/lenguajes/diferencia", summary="Diferencia de lenguajes: L - M")
def diferencia_lenguajes(parametro: Binaria):
    return operacion_binaria("Diferencia de lenguajes", parametro, op.diferencia_lenguajes)


@router.post("/lenguajes/concatenar", summary="Concatenacion de lenguajes: LM")
def concatenar_lenguajes(parametro: Binaria):
    """LM = {xy : x ∈ L, y ∈ M}. Con L = M da L^2."""
    return operacion_binaria("Concatenacion de lenguajes", parametro, op.concatenar_lenguajes)


@router.post("/lenguajes/complemento", summary="Complemento de un lenguaje: Σ^{≤k} - L")
def complemento_lenguaje(parametro: Complemento):
    """El complemento de L es infinito, asi que se calcula respecto a las cadenas de
    longitud 0 a `k` sobre el alfabeto `sigma` (incluye λ)."""
    L = set(parametro.L)
    return {
        "operacion": "Complemento de lenguaje",
        "L": op.ordenar(L),
        "sigma": sorted(set(parametro.sigma)),
        "k": parametro.k,
        "resultado": op.ordenar(op.complemento_lenguaje(L, set(parametro.sigma), parametro.k)),
    }


@router.post("/lenguajes/kleene", summary="Clausura de Kleene: L*")
def kleene_lenguaje(parametro: Kleene):
    """L* es infinita, asi que se calcula L^0 ∪ L^1 ∪ ... ∪ L^k: `k` es el numero de
    iteraciones, no la longitud maxima de las cadenas."""
    L = set(parametro.L)
    return {
        "operacion": "Clausura de Kleene",
        "L": op.ordenar(L),
        "k": parametro.k,
        "resultado": op.ordenar(op.kleene_lenguaje(L, parametro.k)),
    }
