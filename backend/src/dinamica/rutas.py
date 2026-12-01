# Sigma&Delta Lab - endpoint de programacion dinamica (Actividad 15)
#
#   - POST /dinamica/varillas -> tabulacion O(n^2) con reconstruccion de cortes, contra
#                                el recursivo O(2^n) cuando n es chica.

import time
import tracemalloc
from typing import List, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field, field_validator

from dinamica.varillas import cut_rod, cut_rod_bottom_up_cortes

router = APIRouter(prefix="/dinamica", tags=["Programacion dinamica: corte de varillas"])

PRECIOS_CLASE = [0, 1, 5, 8, 9, 10, 17, 17, 20, 24, 30]
MAX_N = 500
MAX_N_RECURSIVO = 20    # 2^20 llamadas; mas arriba tarda varios segundos


class SolicitudVarilla(BaseModel):
    precios: List[int] = Field(
        PRECIOS_CLASE,
        description="precios[i] = precio de un trozo de longitud i. precios[0] debe ser 0. "
                    "Longitudes sin precio valen 0.",
        examples=[PRECIOS_CLASE],
    )
    n: int = Field(..., ge=0, le=MAX_N, description="Longitud de la varilla", examples=[10])
    comparar_recursivo: bool = Field(
        True, description=f"Correr tambien la version recursiva O(2^n) (solo si n <= {MAX_N_RECURSIVO})",
    )

    @field_validator("precios")
    @classmethod
    def validar_precios(cls, precios):
        if len(precios) < 2:
            raise ValueError("Se necesita al menos el precio de la longitud 1.")
        if precios[0] != 0:
            raise ValueError("precios[0] debe ser 0: una varilla de longitud 0 no vale nada.")
        if any(p < 0 for p in precios):
            raise ValueError("Los precios no pueden ser negativos.")
        return precios


class Medicion(BaseModel):
    algoritmo: str
    complejidad: str
    ingreso: int
    operaciones: int = Field(..., description="Llamadas recursivas o iteraciones del ciclo interno")
    tiempo_ms: float
    memoria_kb: float


class ResultadoVarilla(BaseModel):
    n: int
    ingreso_maximo: int
    cortes: List[int] = Field(..., description="Trozos de la solucion optima; suman n")
    tabla_r: List[int] = Field(..., description="r[j] = ingreso maximo de una varilla de longitud j")
    tabla_s: List[int] = Field(..., description="s[j] = primer corte optimo de la longitud j")
    tabulacion: Medicion
    recursivo: Optional[Medicion] = Field(None, description="null si n es demasiado grande o no se pidio")
    aceleracion: Optional[float] = Field(None, description="tiempo recursivo / tiempo tabulacion")
    nota: Optional[str] = None


def medir(funcion, *argumentos):
    inicio = time.perf_counter()
    resultado = funcion(*argumentos)
    tiempo_ms = (time.perf_counter() - inicio) * 1000
    tracemalloc.start()
    funcion(*argumentos)
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return resultado, round(tiempo_ms, 4), round(pico / 1024, 2)


@router.post("/varillas", response_model=ResultadoVarilla, summary="Corte de varillas: tabulacion O(n^2) vs recursion O(2^n)")
def cortar_varilla(solicitud: SolicitudVarilla):
    """Calcula el ingreso maximo y reconstruye los cortes exactos con tabulacion. Si n es
    chica, corre tambien la recursion pura para comparar tiempo y llamadas."""
    p, n = solicitud.precios, solicitud.n
    (ingreso, cortes, r, s, ops), t_tab, m_tab = medir(cut_rod_bottom_up_cortes, p, n)
    resultado = ResultadoVarilla(
        n=n, ingreso_maximo=ingreso, cortes=cortes, tabla_r=r, tabla_s=s,
        tabulacion=Medicion(algoritmo="Tabulacion (bottom-up)", complejidad="O(n^2)",
                            ingreso=ingreso, operaciones=ops, tiempo_ms=t_tab, memoria_kb=m_tab),
    )
    if solicitud.comparar_recursivo and n <= MAX_N_RECURSIVO:
        contador = [0]
        ingreso_rec, t_rec, m_rec = medir(cut_rod, p, n, contador)
        llamadas = contador[0] // 2     # medir() lo ejecuta dos veces
        resultado.recursivo = Medicion(algoritmo="Recursivo puro", complejidad="O(2^n)",
                                       ingreso=ingreso_rec, operaciones=llamadas,
                                       tiempo_ms=t_rec, memoria_kb=m_rec)
        resultado.aceleracion = round(t_rec / t_tab, 1) if t_tab > 0 else None
    elif solicitud.comparar_recursivo:
        resultado.nota = f"El recursivo solo se corre con n <= {MAX_N_RECURSIVO}: con n = {n} haria 2^{n - 1} llamadas."
    return resultado
