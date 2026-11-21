# Sigma&Delta Lab — backend

API en **FastAPI** que hace todo el cálculo de Sigma&Delta Lab: operaciones con cadenas y lenguajes,
evaluación de autómatas finitos, análisis de complejidad de programas en Python, búsqueda informada y
algoritmos P y NP sobre grafos. El frontend solo dibuja lo que esta API responde.

- **En producción:** <https://sigma-delta-lab-api.onrender.com> ·
  [documentación interactiva (`/docs`)](https://sigma-delta-lab-api.onrender.com/docs)
- **Algoritmos de grafos a detalle:** [`ALGORITMOS.md`](ALGORITMOS.md)
- **Cómo se publica:** [`../DEPLOY.md`](../DEPLOY.md)

## Cómo correrlo

Requiere Python 3.14 y [uv](https://docs.astral.sh/uv/). Todos los comandos se corren dentro de `backend/`.

```bash
cd backend
uv sync                  # instala las dependencias en backend/.venv
uv run fastapi dev       # servidor de desarrollo en http://127.0.0.1:8000
# o bien:
uv run main.py           # servidor en http://127.0.0.1:8080
```

Entra a `/docs` (p. ej. `http://127.0.0.1:8000/docs`), abre un endpoint, da clic en **Try it out**,
elige un ejemplo del menú **Examples** (cuando lo tenga) y da clic en **Execute**. `GET /` regresa la
lista de todos los endpoints.

> Si `uv run fastapi dev` responde `Failed to spawn: fastapi` después de mover o renombrar la carpeta,
> el entorno virtual quedó apuntando a la ruta vieja: `uv sync --reinstall` lo repara.

**En producción** se arranca con `despliegue.py`: es la misma app de `main.py` más CORS para el dominio
del frontend (variable `ORIGENES_PERMITIDOS`). Los endpoints son los mismos. Detalles en
[`DEPLOY.md`](../DEPLOY.md).

## Endpoints

Agrupados por el módulo de la interfaz que los usa. La columna *Tema* indica de qué parte del curso viene
cada uno.

### Autómatas — cadenas, lenguajes y autómatas finitos

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/cadenas/concatenar/{x}/{y}` | GET | Cadenas | Concatenación de cadenas $xy$ |
| `/cadenas/unir/{x}/{y}` | GET | Cadenas | Unión de cadenas $\{x, y\}$ |
| `/cadenas/invertir/{x}` | GET | Cadenas | Inversa de una cadena $x^R$ |
| `/cadenas/potencia/{x}/{n}` | GET | Cadenas | Potencia de una cadena $x^n$ |
| `/lenguajes/union` | POST | Lenguajes | $L \cup M$ |
| `/lenguajes/interseccion` | POST | Lenguajes | $L \cap M$ |
| `/lenguajes/diferencia` | POST | Lenguajes | $L - M$ |
| `/lenguajes/concatenar` | POST | Lenguajes | $LM = \{xy : x \in L, y \in M\}$ |
| `/lenguajes/complemento` | POST | Lenguajes | $\Sigma^{\le k} - L$ |
| `/lenguajes/kleene` | POST | Lenguajes | $L^* = L^0 \cup \dots \cup L^k$ (hasta `k` iteraciones) |
| `/afd/evaluar` | POST | Autómatas | Evalúa cadenas sobre un AFD: veredicto, recorrido y motivo |
| `/afn/evaluar` | POST | Autómatas | Evalúa cadenas sobre un AFND, con o sin transiciones ε (AFND-ε) |

### Path Finder — búsqueda de rutas

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/search/greedy` | POST | Búsqueda informada | Greedy Best-First: expande el nodo con menor $h(n)$ |
| `/search/star` | POST | Búsqueda informada | A\*: expande el nodo con menor $f(n) = g(n) + h(n)$ |
| `/grafos/dijkstra` | POST | P y NP | Camino más corto entre dos nodos (clase P) |
| `/grafos/tsp` | POST | P y NP | Agente viajero exacto, con poda (NP-difícil, hasta 15 nodos) |
| `/grafos/tsp-voraz` | POST | P y NP | Agente viajero con heurística voraz (vecino más cercano) |
| `/grafos/sintetico` | POST | P y NP | Genera un grafo ponderado aleatorio, reproducible con semilla |

### Big-O — desempeño y complejidad

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/complejidad/peor-caso` | POST | Complejidad | Anota un programa `.py` con su complejidad en el peor caso (Big-O) |
| `/complejidad/mejor-caso` | POST | Complejidad | Anota un programa `.py` con su complejidad en el mejor caso (Big-Ω) |
| `/grafos/dijkstra`, `/grafos/tsp`, `/grafos/tsp-voraz` | POST | P y NP | Cada respuesta incluye la clase (P / NP-difícil), el tiempo (ms), la memoria (KB) y los nodos recorridos |

Los errores de validación regresan **400** o **422** con un `detail` legible (p. ej. un estado inicial que
no existe en el autómata, o el agente viajero exacto con más de 15 nodos); el frontend los muestra tal
cual.

## Cadenas y lenguajes: decisiones

Las operaciones con cadenas y lenguajes se implementaron primero en dos actividades del curso con rutas
ligeramente distintas. Aquí viven en un solo módulo (`src/lenguajes/`), con una ruta por operación:

| Primera versión | Segunda versión | Sigma&Delta Lab |
|---|---|---|
| `/Cadenas/concatenar/{x}/{y}` | `/cadenas/concatenar/{x}/{y}` | `/cadenas/concatenar/{x}/{y}` |
| `/Cadenas/unir/{x}/{y}` | — | `/cadenas/unir/{x}/{y}` |
| — | `/cadenas/invertir/{x}` | `/cadenas/invertir/{x}` |
| `/Cadenas/potencia/{x}/{n}` | `/cadenas/potencia/{x}?k=` | `/cadenas/potencia/{x}/{n}` |
| `/lenguajes/concatenar` | `/lenguajes/concatenacion` | `/lenguajes/concatenar` |
| `/lenguajes/union`, `interseccion`, `diferencia` | las mismas | las mismas |
| `/lenguajes/complemento`, `kleene` | — | las mismas |

- Todas las respuestas usan la llave `resultado`.
- La cadena vacía $\lambda$ se escribe `""`. Las respuestas de `/lenguajes` regresan los conjuntos en
  **orden shortlex** (primero por longitud, luego alfabético), así que el `resultado` de una llamada se
  puede pegar tal cual como `L` o `M` de la siguiente.
- `/lenguajes/complemento` incluye $\lambda$ en el universo $\Sigma^{\le k}$.

En `/docs`, los endpoints de `/lenguajes` traen precargado un ejercicio del curso
($\Sigma = \{a, b\}$, $L = \{\lambda, a, b\}$, $M = \{b, aa\}$):

| Operación | Ejemplo en `/docs` | Resultado |
|---|---|---|
| $L \cup M$ | `/lenguajes/union` · L y M | $\{\lambda, a, b, aa\}$ |
| $L \cap M$ | `/lenguajes/interseccion` · L y M | $\{b\}$ |
| $M - L$ | `/lenguajes/diferencia` · M y L | $\{aa\}$ |
| $LM$ | `/lenguajes/concatenar` · L y M | $\{b, aa, ab, bb, aaa, baa\}$ |
| $M^2$ | `/lenguajes/concatenar` · M y M | $\{bb, aab, baa, aaaa\}$ |

## Estructura

```
backend/
├── main.py                 # crea la app y conecta los routers de los 5 módulos
├── despliegue.py           # arranque de producción: la app de main.py + CORS
├── ALGORITMOS.md           # Dijkstra, agente viajero y generador de grafos, con pruebas
├── pyproject.toml, uv.lock # dependencias (uv)
├── .python-version         # Python 3.14
└── src/
    ├── lenguajes/          # cadenas y lenguajes
    │   ├── operaciones.py  #   operaciones sobre cadenas y lenguajes
    │   ├── esquemas.py     #   Pydantic: el modelo Lenguaje
    │   ├── ejemplos.py     #   ejemplos precargados en /docs
    │   └── rutas.py        #   endpoints /cadenas/... y /lenguajes/...
    ├── automatas/          # AFD, AFND y AFND-ε
    ├── complejidad/        # analizador de complejidad de programas .py
    ├── busqueda/           # Greedy Best-First y A*
    └── pnp/                # Dijkstra, agente viajero exacto y voraz, generador y medición
```
