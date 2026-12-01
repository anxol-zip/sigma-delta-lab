# Sigma&Delta Lab — backend

API en **FastAPI** que hace todo el cálculo de Sigma&Delta Lab: operaciones con cadenas y lenguajes,
autómatas finitos y su construcción desde una expresión regular, análisis de complejidad de programas en
Python, búsqueda de rutas, algoritmos P y NP sobre grafos, programación dinámica y algoritmos
probabilistas. El frontend solo dibuja lo que esta API responde.

- **29 endpoints en 8 módulos.** Cada módulo es un `APIRouter` en su carpeta de `src/`; `main.py` solo
  los conecta.
- **Pydantic en cada entrada y salida:** todos los endpoints JSON declaran su modelo de solicitud y su
  `response_model`, con límites de tamaño para que una entrada enorme se rechace antes de calcular.
- **Métricas:** el tiempo se mide con `time.perf_counter` (ms) y el pico de memoria con `tracemalloc`
  (KB), en corridas separadas para que la medición de memoria no infle el tiempo.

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
| `/cadenas/potencia/{x}/{n}` | GET | Cadenas | Potencia de una cadena $x^n$ ($n \le 1000$) |
| `/lenguajes/union` | POST | Lenguajes | $L \cup M$ |
| `/lenguajes/interseccion` | POST | Lenguajes | $L \cap M$ |
| `/lenguajes/diferencia` | POST | Lenguajes | $L - M$ |
| `/lenguajes/concatenar` | POST | Lenguajes | $LM = \{xy : x \in L, y \in M\}$ |
| `/lenguajes/complemento` | POST | Lenguajes | $\Sigma^{\le k} - L$ |
| `/lenguajes/kleene` | POST | Lenguajes | $L^* = L^0 \cup \dots \cup L^k$ (hasta `k` iteraciones) |
| `/afd/evaluar` | POST | Autómatas | Evalúa cadenas sobre un AFD: veredicto, recorrido y motivo |
| `/afn/evaluar` | POST | Autómatas | Evalúa cadenas sobre un AFND, con o sin transiciones ε (AFND-ε) |
| `/regex/convertir` | POST | Expresiones regulares | Regex → AFN-ε (Thompson) → AFD (construcción de subconjuntos), con los pasos de cada etapa y las cadenas evaluadas en el AFD |

`/regex/convertir` acepta letras y dígitos como símbolos, los operadores `|`, `*`, `+`, `?`, paréntesis y
`ε` (o `λ`) para la cadena vacía. La expresión pasa a posfija con *shunting-yard*, se arma el AFN-ε pieza
por pieza y cada estado del AFD es un conjunto de estados del AFN-ε: $\varepsilon\text{-cerradura}(\text{mover}(T, a))$.
Las tablas de salida tienen el mismo formato que reciben `/afn/evaluar` y `/afd/evaluar`. Una expresión mal
formada (paréntesis sin cerrar, operador sin operando) responde **400** con el motivo.

### Path Finder — búsqueda de rutas

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/search/greedy` | POST | Búsqueda informada | Greedy Best-First: expande el nodo con menor $h(n)$ |
| `/search/star` | POST | Búsqueda informada | A\*: expande el nodo con menor $f(n) = g(n) + h(n)$ |
| `/search/bfs` | POST | Búsqueda ciega | BFS: cola FIFO, visita por niveles; encuentra la ruta con menos aristas |
| `/search/dfs` | POST | Búsqueda ciega | DFS: pila LIFO, avanza a fondo antes de regresar |
| `/grafos/dijkstra` | POST | P y NP | Camino más corto entre dos nodos (clase P) |
| `/grafos/tsp` | POST | P y NP | Agente viajero exacto, con poda (NP-difícil, hasta 15 nodos) |
| `/grafos/tsp-voraz` | POST | P y NP | Agente viajero con heurística voraz (vecino más cercano) |
| `/grafos/sintetico` | POST | P y NP | Genera un grafo ponderado aleatorio, reproducible con semilla |

Los cuatro de `/search/` reciben el mismo esquema y regresan costo, ruta, orden de visita, tiempo (ms) y
pico de memoria (KB). Sin `limite_nodos`, Greedy y A\* revisan hasta el 80 % del grafo; BFS y DFS, que no
saben hacia dónde está el destino, pueden revisarlo completo.

### Big-O — desempeño y complejidad

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/complejidad/peor-caso` | POST | Complejidad | Anota un programa `.py` con su complejidad en el peor caso (Big-O) |
| `/complejidad/mejor-caso` | POST | Complejidad | Anota un programa `.py` con su complejidad en el mejor caso (Big-Ω) |
| `/complejidad/auditoria` | POST | Complejidad | Auditoría estática de bucles anidados con el módulo `ast` |
| `/grafos/dijkstra`, `/grafos/tsp`, `/grafos/tsp-voraz` | POST | P y NP | Cada respuesta incluye la clase (P / NP-difícil), el tiempo (ms), la memoria (KB) y los nodos recorridos |

`/complejidad/auditoria` convierte el programa en un árbol de sintaxis con `ast.parse` y lo recorre con
un `ast.NodeVisitor`. De cada `for`, `while` o comprensión reporta su nivel de anidamiento, lo que
aporta y la complejidad acumulada:

| Ciclo | Aporta |
|---|---|
| `for` sobre `range` con límites constantes | $O(1)$ |
| `while` que divide o multiplica la variable de su condición (`n //= 2`) | $O(\log n)$ |
| Cualquier otro `for`, `while` o comprensión | $O(n)$ |

Los ciclos anidados se multiplican, y la complejidad de una función o del programa es la mayor de sus
ciclos. Las funciones que se llaman a sí mismas se marcan como recursivas. El análisis también reporta su
tiempo y su memoria.

### Dinámica y azar — programación dinámica y algoritmos probabilistas

| Endpoint | Método | Tema | Qué hace |
|---|---|---|---|
| `/dinamica/varillas` | POST | Programación dinámica | Corte de varillas: tabulación $O(n^2)$ con la reconstrucción exacta de los cortes, contra la recursión $O(2^n)$ (esta solo con $n \le 20$) |
| `/probabilistas/miller-rabin` | POST | Monte Carlo | Miller-Rabin con `k` rondas; cada respuesta se compara con la prueba exacta |
| `/probabilistas/quicksort` | POST | Las Vegas | Quicksort aleatorizado: ordena el mismo arreglo varias veces y reporta comparaciones y tiempos |
| `/probabilistas/benchmark` | POST | Monte Carlo vs Las Vegas | Tiempo medio ± desviación contra $N$ para los dos, y error de Miller-Rabin contra `k` sobre los compuestos que más lo engañan (empírico, teórico y cota $4^{-k}$) |

Con los precios de la clase y $n = 15$, `/dinamica/varillas` da un ingreso de 43 con los cortes
$2 + 3 + 10$.

### Errores

Los errores de validación regresan **400** o **422** con un `detail` legible: un estado inicial que no
existe en el autómata, el agente viajero exacto con más de 15 nodos, una expresión regular mal formada, un
programa con error de sintaxis (con su línea) o un complemento o una cerradura de Kleene que generaría más
de 200,000 cadenas. El frontend los muestra tal cual.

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
├── main.py                 # crea la app y conecta los routers de los 8 módulos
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
    ├── expresiones/        # regex -> AFN-ε (Thompson) -> AFD (subconjuntos)
    ├── complejidad/        # anotador Big-O / Big-Ω y auditoría de bucles con ast
    ├── busqueda/           # Greedy Best-First, A*, BFS y DFS
    ├── pnp/                # Dijkstra, agente viajero exacto y voraz, generador y medición
    ├── dinamica/           # corte de varillas: recursión y tabulación
    └── probabilistas/      # Miller-Rabin (Monte Carlo) y Quicksort aleatorizado (Las Vegas)
```
