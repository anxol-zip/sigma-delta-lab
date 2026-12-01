# Sigma&Delta Lab - endpoint de expresiones regulares
#
#   - POST /regex/convertir -> regex -> AFN-ε (Thompson) -> AFD (subconjuntos), y evalua
#                              cadenas sobre el AFD con su traza de estados.
# Las tablas salen en el mismo formato que reciben /afn/evaluar y /afd/evaluar, asi que
# se pueden mandar tal cual a esos endpoints.

import time
from typing import Dict, List, Union

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from automatas import AFD, EvaluacionAFD, evaluar_cadena_afd
from expresiones.conversion import ErrorRegex, convertir

router = APIRouter(prefix="/regex", tags=["Expresiones regulares: Regex -> AFN-ε -> AFD"])


class SolicitudRegex(BaseModel):
    regex: str = Field(..., min_length=1, max_length=60,
                       description="Simbolos: letras y digitos. Operadores: | * + ? ( ). ε = cadena vacia.",
                       examples=["(a|b)*abb"])
    cadenas: List[str] = Field(default_factory=list, max_length=50, examples=[["abb", "aabb", "ab", "babb", ""]])


class Automata(BaseModel):
    estado_inicial: str
    estados_finales: List[str]
    tabla_transicion: Dict[str, Dict[str, Union[str, List[str]]]]


class ResultadoRegex(BaseModel):
    regex: str
    posfija: str = Field(..., description="La expresion en notacion posfija ('.' = concatenacion)")
    alfabeto: List[str]
    afn_e: Automata = Field(..., description="AFN-ε de Thompson")
    afd: Automata = Field(..., description="AFD por construccion de subconjuntos (sin estado trampa)")
    composicion_afd: Dict[str, List[str]] = Field(..., description="Que estados del AFN-ε forman cada estado del AFD")
    pasos_thompson: List[str]
    pasos_subconjuntos: List[str]
    estados_afn: int
    estados_afd: int
    resultados: List[EvaluacionAFD] = Field(..., description="Cada cadena evaluada en el AFD, con su traza")
    tiempo_ms: float


@router.post("/convertir", response_model=ResultadoRegex, summary="Regex -> AFN-ε -> AFD y prueba de cadenas")
def convertir_regex(solicitud: SolicitudRegex):
    """Construye el AFN-ε con Thompson, lo convierte a AFD con subconjuntos y evalua las
    cadenas en el AFD mostrando el recorrido de estados."""
    inicio = time.perf_counter()
    try:
        r = convertir(solicitud.regex)
    except ErrorRegex as error:
        raise HTTPException(status_code=400, detail=str(error))
    tiempo_ms = (time.perf_counter() - inicio) * 1000

    afd = AFD(**r["afd"], cadenas=solicitud.cadenas)
    resultados = [evaluar_cadena_afd(afd, c) for c in solicitud.cadenas]
    return ResultadoRegex(
        regex=solicitud.regex, **r,
        estados_afn=len(r["afn_e"]["tabla_transicion"]),
        estados_afd=len(r["afd"]["tabla_transicion"]),
        resultados=resultados, tiempo_ms=round(tiempo_ms, 4),
    )
