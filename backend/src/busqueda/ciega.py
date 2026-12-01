# Sigma&Delta Lab - Proyecto Integrador de Lenguajes de Computacion
#
# Busqueda no informada (ciega): BFS y DFS.
#
# Ninguna de las dos usa pesos ni heuristica; solo la forma del grafo:
#   - BFS (anchura): cola FIFO. Visita por niveles, asi que encuentra la ruta con
#     MENOS aristas (no necesariamente la mas barata).
#   - DFS (profundidad): pila LIFO. Se mete lo mas hondo posible antes de regresar;
#     encuentra una ruta, no la mejor.
# Empates: los vecinos se revisan en orden alfabetico, para que el resultado sea
# determinista. Regresan el mismo diccionario que greedy_search y star_search.

import time
from collections import deque

from busqueda.utilidades import reconstruir_ruta


def bfs(grafo, origen, destino, limite_nodos):
    inicio = time.perf_counter()

    abierta = deque([origen])
    padre = {origen: None}          # descubiertos y quien los descubrio
    orden_visita = []
    operaciones = 0
    max_memoria = 1
    encontrado = False

    while abierta and len(orden_visita) < limite_nodos:
        nodo = abierta.popleft()
        operaciones += 1
        orden_visita.append(nodo)

        if nodo == destino:
            encontrado = True
            break

        for vecino, _ in sorted(grafo[nodo]):
            operaciones += 1
            if vecino not in padre:
                padre[vecino] = nodo
                abierta.append(vecino)

        max_memoria = max(max_memoria, len(abierta) + len(orden_visita))

    return {
        "solucion": encontrado,
        "ruta": reconstruir_ruta(padre, destino) if encontrado else [],
        "orden_visita": orden_visita,
        "operaciones": operaciones,
        "max_memoria": max_memoria,
        "tiempo_ms": (time.perf_counter() - inicio) * 1000,
    }


def dfs(grafo, origen, destino, limite_nodos):
    inicio = time.perf_counter()

    abierta = [origen]              # pila
    padre = {origen: None}
    visitados = set()
    orden_visita = []
    operaciones = 0
    max_memoria = 1
    encontrado = False

    while abierta and len(orden_visita) < limite_nodos:
        nodo = abierta.pop()
        operaciones += 1
        if nodo in visitados:
            continue
        visitados.add(nodo)
        orden_visita.append(nodo)

        if nodo == destino:
            encontrado = True
            break

        # se apilan al reves para que el primero en orden alfabetico salga primero
        for vecino, _ in sorted(grafo[nodo], reverse=True):
            operaciones += 1
            if vecino not in visitados:
                padre[vecino] = nodo
                abierta.append(vecino)

        max_memoria = max(max_memoria, len(abierta) + len(visitados))

    return {
        "solucion": encontrado,
        "ruta": reconstruir_ruta(padre, destino) if encontrado else [],
        "orden_visita": orden_visita,
        "operaciones": operaciones,
        "max_memoria": max_memoria,
        "tiempo_ms": (time.perf_counter() - inicio) * 1000,
    }
