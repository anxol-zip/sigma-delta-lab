# Sigma&Delta Lab - backend (FastAPI)
# Angel Rugerio Jimenez  #201720
#
# Punto de entrada del servicio. Aqui no hay logica: solo se crea la app de FastAPI
# y se le conectan los endpoints de cada modulo de src/:
#   - lenguajes    (Actividades 3 y 4): GET /cadenas/..., POST /lenguajes/...
#   - automatas    (Actividad 6):  POST /afd/evaluar, POST /afn/evaluar
#   - complejidad  (Actividad 11): POST /complejidad/peor-caso, /complejidad/mejor-caso, /complejidad/auditoria (ast)
#   - busqueda     (Actividad 12): POST /search/greedy, /search/star, /search/bfs, /search/dfs
#   - pnp          (Actividad 13): POST /grafos/sintetico, /grafos/dijkstra, /grafos/tsp, /grafos/tsp-voraz
#   - expresiones:                  POST /regex/convertir (Regex -> AFN-ε -> AFD)
#   - dinamica     (Actividad 15): POST /dinamica/varillas
#   - probabilistas (Actividad 17): POST /probabilistas/miller-rabin, /quicksort, /benchmark
#
# Se levanta desde backend/ con  uv run fastapi dev  o con  uv run main.py

from fastapi import FastAPI

import automatas
from busqueda.rutas import router as rutas_busqueda
from complejidad.rutas import router as rutas_complejidad
from dinamica.rutas import router as rutas_dinamica
from expresiones.rutas import router as rutas_regex
from lenguajes.rutas import router as rutas_lenguajes
from pnp.rutas import router as rutas_pnp
from probabilistas.rutas import router as rutas_probabilistas

app = FastAPI(
    title="Sigma&Delta Lab API",
    description="Backend de Sigma&Delta Lab, plataforma para experimentar con los temas de Lenguajes de Computacion: operaciones sobre cadenas y "
                "lenguajes, evaluacion de cadenas sobre automatas finitos (AFD y AFN), conversion de "
                "una expresion regular a AFN-ε y AFD, analisis de complejidad de un programa en "
                "Python (Big-O y Big-Omega), busqueda de rutas con Greedy, A*, BFS y DFS, Dijkstra "
                "y el agente viajero (exacto y voraz), corte de varillas con programacion dinamica "
                "y algoritmos probabilistas (Miller-Rabin y Quicksort aleatorizado).",
    version="1.0.0",
)

app.include_router(rutas_lenguajes)
app.include_router(automatas.router)
app.include_router(rutas_complejidad)
app.include_router(rutas_busqueda)
app.include_router(rutas_pnp)
app.include_router(rutas_regex)
app.include_router(rutas_dinamica)
app.include_router(rutas_probabilistas)


@app.get("/", summary="Informacion del servicio")
def read_root():
    return {
        "proyecto": "Sigma&Delta Lab API",
        "repositorio": "https://github.com/anxol-zip/sigma-delta-lab",
        "endpoints": {
            "GET /cadenas/concatenar/{x}/{y}": "Concatenacion de cadenas xy (Actividades 3 y 4)",
            "GET /cadenas/unir/{x}/{y}": "Union de cadenas {x, y} (Actividad 3)",
            "GET /cadenas/invertir/{x}": "Inversa de una cadena (Actividad 4)",
            "GET /cadenas/potencia/{x}/{n}": "Potencia de una cadena x^n (Actividades 3 y 4)",
            "POST /lenguajes/union": "L ∪ M (Actividades 3 y 4)",
            "POST /lenguajes/interseccion": "L ∩ M (Actividades 3 y 4)",
            "POST /lenguajes/diferencia": "L - M (Actividades 3 y 4)",
            "POST /lenguajes/concatenar": "LM (Actividades 3 y 4)",
            "POST /lenguajes/complemento": "Σ^{≤k} - L (Actividad 3)",
            "POST /lenguajes/kleene": "Clausura de Kleene L*, hasta k iteraciones (Actividad 3)",
            "POST /afd/evaluar": "Evalua cadenas sobre un AFD (Actividad 6)",
            "POST /afn/evaluar": "Evalua cadenas sobre un AFN, con o sin transiciones ε (Actividad 6)",
            "POST /complejidad/peor-caso": "Anota un programa .py con su complejidad Big-O (Actividad 11)",
            "POST /complejidad/mejor-caso": "Anota un programa .py con su complejidad Big-Omega (Actividad 11)",
            "POST /complejidad/auditoria": "Auditoria estatica de bucles anidados con el modulo ast",
            "POST /search/greedy": "Busqueda voraz: expande el nodo con menor h(n) (Actividad 12)",
            "POST /search/star": "Busqueda A*: expande el nodo con menor f(n) = g(n) + h(n) (Actividad 12)",
            "POST /search/bfs": "Busqueda en anchura (BFS): ruta con menos aristas",
            "POST /search/dfs": "Busqueda en profundidad (DFS)",
            "POST /grafos/sintetico": "Genera un grafo ponderado aleatorio (Actividad 13)",
            "POST /grafos/dijkstra": "Camino mas corto entre dos nodos, clase P (Actividad 13)",
            "POST /grafos/tsp": "Agente viajero exacto, NP-dificil (Actividad 13)",
            "POST /grafos/tsp-voraz": "Agente viajero con heuristica voraz (Actividad 13)",
            "POST /regex/convertir": "Expresion regular -> AFN-ε (Thompson) -> AFD (subconjuntos), con traza",
            "POST /dinamica/varillas": "Corte de varillas: tabulacion O(n^2) vs recursion O(2^n) (Actividad 15)",
            "POST /probabilistas/miller-rabin": "Miller-Rabin, Monte Carlo con k rondas (Actividad 17)",
            "POST /probabilistas/quicksort": "Quicksort aleatorizado, Las Vegas (Actividad 17)",
            "POST /probabilistas/benchmark": "Benchmark en vivo: tiempo vs N y error vs k (Actividad 17)",
        },
        "documentacion_interactiva": "/docs",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="127.0.0.1", port=8080)
