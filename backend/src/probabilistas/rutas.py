# Sigma&Delta Lab - endpoints de algoritmos probabilistas (Actividad 17)
#
#   - POST /probabilistas/miller-rabin -> Monte Carlo sobre una lista de numeros, verificado
#                                         contra la prueba exacta
#   - POST /probabilistas/quicksort    -> Las Vegas: ordena varias veces el mismo arreglo
#   - POST /probabilistas/benchmark    -> comparativa en vivo: tiempo vs N de los dos, y error
#                                         de Miller-Rabin vs k sobre compuestos dificiles

import random
import statistics
import time
import tracemalloc
from typing import List, Optional

from fastapi import APIRouter
from pydantic import BaseModel, Field, field_validator

from probabilistas.algoritmos import (
    LIMITE_DETERMINISTA,
    adversarios,
    comparaciones_esperadas,
    es_primo_exacto,
    miller_rabin,
    quicksort_aleatorizado,
)

router = APIRouter(prefix="/probabilistas", tags=["Probabilistas: Monte Carlo vs Las Vegas"])

RANGO_NUMEROS = (10**13, 10**14)    # numeros de 14 digitos, como en la Actividad 17


def pico_kb(funcion, *argumentos):
    tracemalloc.start()
    funcion(*argumentos)
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return round(pico / 1024, 2)


# ---------------------------------------------------------------------------
# Miller-Rabin
# ---------------------------------------------------------------------------

class SolicitudMillerRabin(BaseModel):
    numeros: List[int] = Field(..., min_length=1, max_length=1000,
                               examples=[[97, 561, 703, 1891, 1_000_003, 999_983 * 1_000_003]])
    k: int = Field(10, ge=1, le=100, description="Rondas independientes con bases al azar")
    semilla: Optional[int] = Field(None, description="Fija las bases para repetir el experimento")

    @field_validator("numeros")
    @classmethod
    def validar_numeros(cls, numeros):
        fuera = [n for n in numeros if n < 2 or n >= LIMITE_DETERMINISTA]
        if fuera:
            raise ValueError(f"Cada numero debe estar entre 2 y {LIMITE_DETERMINISTA - 1:,} "
                             f"(para poder verificarlo con la prueba exacta). Fuera de rango: {fuera[:5]}")
        return numeros


class PruebaPrimalidad(BaseModel):
    numero: int
    monte_carlo_dice_primo: bool
    realmente_primo: bool
    correcto: bool
    rondas_usadas: int
    testigo: Optional[int] = Field(None, description="Base que demostro que es compuesto")


class ResultadoMillerRabin(BaseModel):
    algoritmo: str = "Miller-Rabin (Monte Carlo)"
    k: int
    cota_error: str = Field(..., description="Probabilidad maxima de decir 'primo' a un compuesto")
    resultados: List[PruebaPrimalidad]
    errores: int
    tiempo_ms: float
    memoria_kb: float


@router.post("/miller-rabin", response_model=ResultadoMillerRabin, summary="Miller-Rabin (Monte Carlo) con k rondas")
def probar_miller_rabin(solicitud: SolicitudMillerRabin):
    """Prueba de primalidad Monte Carlo. Cada respuesta se compara con la prueba exacta para
    mostrar si Monte Carlo se equivoco."""
    rng = random.Random(solicitud.semilla)
    inicio = time.perf_counter()
    respuestas = [miller_rabin(n, solicitud.k, rng) for n in solicitud.numeros]
    tiempo_ms = (time.perf_counter() - inicio) * 1000
    memoria = pico_kb(lambda: [miller_rabin(n, solicitud.k, random.Random(solicitud.semilla))
                               for n in solicitud.numeros])

    resultados = []
    for n, (dice_primo, rondas, testigo) in zip(solicitud.numeros, respuestas):
        real = es_primo_exacto(n)
        resultados.append(PruebaPrimalidad(numero=n, monte_carlo_dice_primo=dice_primo,
                                           realmente_primo=real, correcto=dice_primo == real,
                                           rondas_usadas=rondas, testigo=testigo))
    return ResultadoMillerRabin(
        k=solicitud.k, cota_error=f"4^-{solicitud.k} = {4.0 ** -solicitud.k:.3g}",
        resultados=resultados, errores=sum(not r.correcto for r in resultados),
        tiempo_ms=round(tiempo_ms, 4), memoria_kb=memoria,
    )


# ---------------------------------------------------------------------------
# Quicksort aleatorizado
# ---------------------------------------------------------------------------

class SolicitudQuicksort(BaseModel):
    arreglo: Optional[List[int]] = Field(None, max_length=100_000,
                                         description="Arreglo a ordenar. Si no se manda, se genera uno al azar de tamano n.",
                                         examples=[[5, 3, 9, 1, 5, 8, 2, 7]])
    n: int = Field(1000, ge=1, le=100_000, description="Tamano del arreglo aleatorio (si no se manda arreglo)")
    repeticiones: int = Field(10, ge=1, le=100, description="Veces que se ordena el MISMO arreglo")
    semilla: Optional[int] = None


class CorridaQuicksort(BaseModel):
    corrida: int
    comparaciones: int
    tiempo_ms: float
    correcto: bool


class ResultadoQuicksort(BaseModel):
    algoritmo: str = "Quicksort aleatorizado (Las Vegas)"
    n: int
    muestra_ordenada: List[int] = Field(..., description="Primeros 20 elementos del resultado")
    siempre_correcto: bool
    corridas: List[CorridaQuicksort]
    comparaciones_esperadas: float = Field(..., description="Valor esperado 2(n+1)H_n - 4n ≈ 2 n ln n")
    tiempo_medio_ms: float
    tiempo_desv_ms: float
    memoria_kb: float


@router.post("/quicksort", response_model=ResultadoQuicksort, summary="Quicksort aleatorizado (Las Vegas)")
def probar_quicksort(solicitud: SolicitudQuicksort):
    """Ordena el mismo arreglo varias veces. El resultado siempre es correcto; lo que cambia
    entre corridas es el numero de comparaciones y el tiempo."""
    rng = random.Random(solicitud.semilla)
    arreglo = solicitud.arreglo or [rng.randrange(10**6) for _ in range(solicitud.n)]
    esperado = sorted(arreglo)

    corridas, ordenado = [], esperado
    for i in range(1, solicitud.repeticiones + 1):
        inicio = time.perf_counter()
        ordenado, comparaciones = quicksort_aleatorizado(arreglo, rng)
        t = (time.perf_counter() - inicio) * 1000
        corridas.append(CorridaQuicksort(corrida=i, comparaciones=comparaciones,
                                         tiempo_ms=round(t, 4), correcto=ordenado == esperado))
    tiempos = [c.tiempo_ms for c in corridas]
    return ResultadoQuicksort(
        n=len(arreglo), muestra_ordenada=ordenado[:20],
        siempre_correcto=all(c.correcto for c in corridas), corridas=corridas,
        comparaciones_esperadas=comparaciones_esperadas(len(arreglo)),
        tiempo_medio_ms=round(statistics.mean(tiempos), 4),
        tiempo_desv_ms=round(statistics.stdev(tiempos), 4) if len(tiempos) > 1 else 0.0,
        memoria_kb=pico_kb(quicksort_aleatorizado, arreglo, random.Random(solicitud.semilla)),
    )


# ---------------------------------------------------------------------------
# Benchmark en vivo
# ---------------------------------------------------------------------------

class SolicitudBenchmark(BaseModel):
    tamanos: List[int] = Field([100, 1000, 10000], min_length=1, max_length=6,
                               description="Tamanos N: cuantos numeros prueba Miller-Rabin y cuantos elementos ordena Quicksort")
    k: int = Field(10, ge=1, le=100, description="Rondas de Miller-Rabin para la comparativa de tiempo")
    valores_k: List[int] = Field([1, 2, 3, 5, 10], min_length=1, max_length=10,
                                 description="Valores de k para la grafica de error")
    ensayos_error: int = Field(5000, ge=100, le=50_000, description="Ensayos por k sobre compuestos dificiles")
    repeticiones: int = Field(5, ge=2, le=20, description="Corridas por N para la media y la desviacion")
    semilla: Optional[int] = Field(2026, description="Misma semilla, mismo experimento")

    @field_validator("tamanos")
    @classmethod
    def validar_tamanos(cls, tamanos):
        if any(t < 10 or t > 50_000 for t in tamanos):
            raise ValueError("Cada tamano debe estar entre 10 y 50,000.")
        return sorted(set(tamanos))

    @field_validator("valores_k")
    @classmethod
    def validar_k(cls, valores):
        if any(k < 1 or k > 50 for k in valores):
            raise ValueError("Cada k debe estar entre 1 y 50.")
        return sorted(set(valores))


class FilaTiempo(BaseModel):
    n: int
    algoritmo: str
    tiempo_medio_ms: float
    tiempo_desv_ms: float
    memoria_kb: float
    error_pct: float = Field(..., description="Porcentaje de respuestas incorrectas")


class FilaError(BaseModel):
    k: int
    error_empirico_pct: float
    error_teorico_pct: float = Field(..., description="Promedio de (mentirosos)^k sobre los compuestos dificiles")
    cota_pct: float = Field(..., description="Cota 4^-k")
    fallos: int


class ResultadoBenchmark(BaseModel):
    semilla: Optional[int]
    tiempo_vs_n: List[FilaTiempo]
    error_vs_k: List[FilaError]
    compuestos_dificiles: List[int]
    ensayos_error: int
    conclusion: str


@router.post("/benchmark", response_model=ResultadoBenchmark, summary="Benchmark en vivo: Miller-Rabin vs Quicksort aleatorizado")
def benchmark(solicitud: SolicitudBenchmark):
    """Corre los dos algoritmos con varios tamanos N (tiempo medio ± desviacion, memoria y error)
    y mide el error de Miller-Rabin para cada k sobre los compuestos que mas lo engañan."""
    rng = random.Random(solicitud.semilla)
    filas = []
    for n in solicitud.tamanos:
        t_mc, t_lv, fallos_mc, fallos_lv = [], [], 0, 0
        for _ in range(solicitud.repeticiones):
            numeros = [rng.randrange(*RANGO_NUMEROS) | 1 for _ in range(n)]
            inicio = time.perf_counter()
            respuestas = [miller_rabin(x, solicitud.k, rng)[0] for x in numeros]
            t_mc.append((time.perf_counter() - inicio) * 1000)
            fallos_mc += sum(r != es_primo_exacto(x) for r, x in zip(respuestas, numeros))

            arreglo = [rng.randrange(10**6) for _ in range(n)]
            inicio = time.perf_counter()
            ordenado, _ = quicksort_aleatorizado(arreglo, rng)
            t_lv.append((time.perf_counter() - inicio) * 1000)
            fallos_lv += ordenado != sorted(arreglo)

        total = n * solicitud.repeticiones
        filas.append(FilaTiempo(
            n=n, algoritmo=f"Miller-Rabin k={solicitud.k} (Monte Carlo)",
            tiempo_medio_ms=round(statistics.mean(t_mc), 4), tiempo_desv_ms=round(statistics.stdev(t_mc), 4),
            memoria_kb=pico_kb(lambda: [miller_rabin(x, solicitud.k, rng) for x in numeros]),
            error_pct=round(100 * fallos_mc / total, 4)))
        filas.append(FilaTiempo(
            n=n, algoritmo="Quicksort aleatorizado (Las Vegas)",
            tiempo_medio_ms=round(statistics.mean(t_lv), 4), tiempo_desv_ms=round(statistics.stdev(t_lv), 4),
            memoria_kb=pico_kb(quicksort_aleatorizado, arreglo, rng),
            error_pct=round(100 * fallos_lv / solicitud.repeticiones, 4)))

    dificiles = adversarios()
    lista = list(dificiles)
    errores = []
    for k in solicitud.valores_k:
        fallos = sum(miller_rabin(rng.choice(lista), k, rng)[0] for _ in range(solicitud.ensayos_error))
        errores.append(FilaError(
            k=k, error_empirico_pct=round(100 * fallos / solicitud.ensayos_error, 4),
            error_teorico_pct=round(100 * statistics.mean(m ** k for m in dificiles.values()), 6),
            cota_pct=round(100 * 4.0 ** -k, 6), fallos=fallos))

    return ResultadoBenchmark(
        semilla=solicitud.semilla, tiempo_vs_n=filas, error_vs_k=errores,
        compuestos_dificiles=lista, ensayos_error=solicitud.ensayos_error,
        conclusion="Monte Carlo: tiempo predecible, error que baja como 4^-k al subir k. "
                   "Las Vegas: nunca se equivoca; lo que varia es el tiempo (ver la desviacion).",
    )
