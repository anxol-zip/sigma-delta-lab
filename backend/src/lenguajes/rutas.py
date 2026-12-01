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

from fastapi import APIRouter, Body, HTTPException, Path

from lenguajes import operaciones as op
from lenguajes.ejemplos import EJEMPLOS_BINARIOS, EJEMPLOS_COMPLEMENTO, EJEMPLOS_KLEENE
from lenguajes.esquemas import (
    MAX_CADENAS_GENERADAS,
    Lenguaje,
    ResultadoBinario,
    ResultadoCadena,
    ResultadoComplemento,
    ResultadoKleene,
    ResultadoUnionCadenas,
)

router = APIRouter(tags=["Cadenas y lenguajes (Actividades 3 y 4)"])

# cuerpo de la solicitud, con ejemplos precargados en /docs
Binaria = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_BINARIOS)]
Complemento = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_COMPLEMENTO)]
Kleene = Annotated[Lenguaje, Body(openapi_examples=EJEMPLOS_KLEENE)]
# parametros de la URL de /cadenas, con limite de largo
Texto = Annotated[str, Path(max_length=200)]


def limitar(cantidad: int, que: str) -> None:
    """Rechaza una operacion que generaria demasiadas cadenas (400 en vez de agotar la memoria)."""
    if cantidad > MAX_CADENAS_GENERADAS:
        raise HTTPException(status_code=400, detail=f"{que} generaria hasta {cantidad:,} cadenas; "
                                                    f"el maximo es {MAX_CADENAS_GENERADAS:,}. Baja k o el tamano del conjunto.")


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

@router.get("/cadenas/concatenar/{x}/{y}", response_model=ResultadoCadena, summary="Concatenacion de cadenas: xy")
def concatenar_cadenas(x: Texto, y: Texto):
    return {"resultado": op.concatenar_cadenas(x, y)}


@router.get("/cadenas/unir/{x}/{y}", response_model=ResultadoUnionCadenas, summary="Union de cadenas: {x, y}")
def unir_cadenas(x: Texto, y: Texto):
    return {"resultado": op.unir_cadenas(x, y)}


@router.get("/cadenas/invertir/{x}", response_model=ResultadoCadena, summary="Inversa de una cadena: x^R")
def invertir_cadena(x: Texto):
    return {"resultado": op.invertir_cadena(x)}


@router.get("/cadenas/potencia/{x}/{n}", response_model=ResultadoCadena, summary="Potencia de una cadena: x^n")
def potencia_cadena(x: Texto, n: Annotated[int, Path(le=1000)]):
    """Repite `x` `n` veces (n ≤ 1000). Con `n` ≤ 0 regresa la cadena vacia λ."""
    return {"resultado": op.potencia_cadena(x, n)}


# ---------------------------------------------------------------------------
# Lenguajes
# ---------------------------------------------------------------------------

@router.post("/lenguajes/union", response_model=ResultadoBinario, summary="Union de lenguajes: L ∪ M")
def union_lenguajes(parametro: Binaria):
    return operacion_binaria("Union de lenguajes", parametro, op.union_lenguajes)


@router.post("/lenguajes/interseccion", response_model=ResultadoBinario, summary="Interseccion de lenguajes: L ∩ M")
def interseccion_lenguajes(parametro: Binaria):
    return operacion_binaria("Interseccion de lenguajes", parametro, op.interseccion_lenguajes)


@router.post("/lenguajes/diferencia", response_model=ResultadoBinario, summary="Diferencia de lenguajes: L - M")
def diferencia_lenguajes(parametro: Binaria):
    return operacion_binaria("Diferencia de lenguajes", parametro, op.diferencia_lenguajes)


@router.post("/lenguajes/concatenar", response_model=ResultadoBinario, summary="Concatenacion de lenguajes: LM")
def concatenar_lenguajes(parametro: Binaria):
    """LM = {xy : x ∈ L, y ∈ M}. Con L = M da L^2."""
    return operacion_binaria("Concatenacion de lenguajes", parametro, op.concatenar_lenguajes)


@router.post("/lenguajes/complemento", response_model=ResultadoComplemento, summary="Complemento de un lenguaje: Σ^{≤k} - L")
def complemento_lenguaje(parametro: Complemento):
    """El complemento de L es infinito, asi que se calcula respecto a las cadenas de
    longitud 0 a `k` sobre el alfabeto `sigma` (incluye λ)."""
    simbolos = len(set(parametro.sigma))
    limitar(sum(simbolos ** i for i in range(parametro.k + 1)), "El complemento")
    L = set(parametro.L)
    return {
        "operacion": "Complemento de lenguaje",
        "L": op.ordenar(L),
        "sigma": sorted(set(parametro.sigma)),
        "k": parametro.k,
        "resultado": op.ordenar(op.complemento_lenguaje(L, set(parametro.sigma), parametro.k)),
    }


@router.post("/lenguajes/kleene", response_model=ResultadoKleene, summary="Clausura de Kleene: L*")
def kleene_lenguaje(parametro: Kleene):
    """L* es infinita, asi que se calcula L^0 ∪ L^1 ∪ ... ∪ L^k: `k` es el numero de
    iteraciones, no la longitud maxima de las cadenas."""
    L = set(parametro.L)
    limitar(sum(len(L) ** i for i in range(parametro.k + 1)), "La clausura de Kleene")
    return {
        "operacion": "Clausura de Kleene",
        "L": op.ordenar(L),
        "k": parametro.k,
        "resultado": op.ordenar(op.kleene_lenguaje(L, parametro.k)),
    }
