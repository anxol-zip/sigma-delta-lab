# Actividad 12 - Lenguajes de Computacion
# Angel Rugerio Jimenez  #201720
#
# Endpoints de busqueda:
#   - POST /search/greedy  -> greedy_search.py  (informada)
#   - POST /search/star    -> star_search.py    (informada)
#   - POST /search/bfs     -> ciega.py          (no informada, anchura)
#   - POST /search/dfs     -> ciega.py          (no informada, profundidad)
# Todos reciben el mismo esquema (SolicitudBusqueda) y regresan el mismo (ResultadoBusqueda).
# El tiempo lo mide cada algoritmo con perf_counter; la memoria se mide en una segunda
# ejecucion con tracemalloc, para no ensuciar el tiempo.

import tracemalloc
from typing import Annotated

from fastapi import APIRouter, Body

from busqueda.ejemplos import EJEMPLOS
from busqueda.esquemas import (
    ComplejidadEspacio,
    ComplejidadTiempo,
    ResultadoBusqueda,
    SolicitudBusqueda,
)
from busqueda.ciega import bfs, dfs
from busqueda.greedy_search import greedy_search
from busqueda.heuristica import construir_heuristica
from busqueda.star_search import star_search
from busqueda.utilidades import costo_de_ruta

router = APIRouter(prefix="/search", tags=["Busqueda de rutas: Greedy, A*, BFS y DFS"])

# cuerpo de la solicitud, con ejemplos precargados en /docs
Solicitud = Annotated[SolicitudBusqueda, Body(openapi_examples=EJEMPLOS)]


def memoria_pico_kb(algoritmo, *argumentos):
    """Vuelve a correr el algoritmo con tracemalloc y regresa el pico de memoria en KB."""
    tracemalloc.start()
    algoritmo(*argumentos)
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return round(pico / 1024, 2)


def armar_resultado(solicitud, algoritmo, nombre_heuristica, k, crudo, cota_t, cota_s, memoria_kb=None):
    """Convierte lo que regresa el algoritmo al esquema de salida."""
    grafo = solicitud.grafo
    return ResultadoBusqueda(
        algoritmo=algoritmo,
        origen=solicitud.origen,
        destino=solicitud.destino,
        heuristica=nombre_heuristica,
        factor_escala=k,
        limite_nodos=solicitud.limite_nodos,
        nodos_visitados=len(crudo["orden_visita"]),
        solucion=crudo["solucion"],
        ruta=crudo["ruta"],
        costo=costo_de_ruta(grafo, crudo["ruta"]) if crudo["solucion"] else None,
        orden_visita=crudo["orden_visita"],
        T_n=ComplejidadTiempo(
            cota=cota_t,
            V=len(grafo),
            E=sum(len(aristas) for aristas in grafo.values()),
            operaciones=crudo["operaciones"],
            tiempo_ms=round(crudo["tiempo_ms"], 4),
        ),
        S_n=ComplejidadEspacio(cota=cota_s, max_nodos_en_memoria=crudo["max_memoria"], memoria_kb=memoria_kb),
    )


@router.post("/greedy", response_model=ResultadoBusqueda, summary="Busqueda voraz (Greedy Best-First)")
def busqueda_greedy(solicitud: Solicitud):
    """Expande siempre el nodo con menor h(n). Rapida, pero no garantiza la ruta de menor costo."""
    h, nombre_heuristica, k = construir_heuristica(solicitud.grafo, solicitud.destino,
                                                   solicitud.coordenadas, solicitud.escalar_heuristica)
    argumentos = (solicitud.grafo, solicitud.origen, solicitud.destino, solicitud.limite_nodos, h)
    crudo = greedy_search(*argumentos)
    # cada nodo entra una sola vez al heap
    return armar_resultado(solicitud, "Greedy Best-First Search", nombre_heuristica, k, crudo,
                           cota_t="O((V + E) log V)", cota_s="O(V)",
                           memoria_kb=memoria_pico_kb(greedy_search, *argumentos))


@router.post("/star", response_model=ResultadoBusqueda, summary="Busqueda A* (f = g + h)")
def busqueda_star(solicitud: Solicitud):
    """Expande siempre el nodo con menor f(n) = g(n) + h(n). Con h admisible y consistente,
    la ruta que regresa es la de menor costo."""
    h, nombre_heuristica, k = construir_heuristica(solicitud.grafo, solicitud.destino,
                                                   solicitud.coordenadas, solicitud.escalar_heuristica)
    argumentos = (solicitud.grafo, solicitud.origen, solicitud.destino, solicitud.limite_nodos, h)
    crudo = star_search(*argumentos)
    # un nodo puede volver a entrar al heap cada vez que mejora su g (una vez por arista entrante)
    return armar_resultado(solicitud, "A*", nombre_heuristica, k, crudo,
                           cota_t="O((V + E) log V)", cota_s="O(V + E)",
                           memoria_kb=memoria_pico_kb(star_search, *argumentos))


def limite_ciega(solicitud):
    """Una busqueda ciega no sabe hacia donde esta el destino: si no se manda limite_nodos,
    puede revisar todo el grafo (el 80 % por defecto es para Greedy y A*)."""
    if not solicitud._limite_explicito:
        solicitud.limite_nodos = len(solicitud.grafo)
    return solicitud.limite_nodos


@router.post("/bfs", response_model=ResultadoBusqueda, summary="Busqueda en anchura (BFS)")
def busqueda_bfs(solicitud: Solicitud):
    """Cola FIFO: visita el grafo por niveles. Encuentra la ruta con menos aristas, sin mirar
    pesos ni heuristica, asi que no garantiza la ruta mas barata."""
    argumentos = (solicitud.grafo, solicitud.origen, solicitud.destino, limite_ciega(solicitud))
    crudo = bfs(*argumentos)
    return armar_resultado(solicitud, "BFS (anchura)", "ninguna (busqueda ciega)", None, crudo,
                           cota_t="O(V + E)", cota_s="O(V)",
                           memoria_kb=memoria_pico_kb(bfs, *argumentos))


@router.post("/dfs", response_model=ResultadoBusqueda, summary="Busqueda en profundidad (DFS)")
def busqueda_dfs(solicitud: Solicitud):
    """Pila LIFO: avanza lo mas hondo posible antes de regresar. Encuentra una ruta, no la mejor."""
    argumentos = (solicitud.grafo, solicitud.origen, solicitud.destino, limite_ciega(solicitud))
    crudo = dfs(*argumentos)
    return armar_resultado(solicitud, "DFS (profundidad)", "ninguna (busqueda ciega)", None, crudo,
                           cota_t="O(V + E)", cota_s="O(V)",
                           memoria_kb=memoria_pico_kb(dfs, *argumentos))
