# Reto Integrador (Examen parcial #2) — Checkpoint 1: integración del backend

**Materia:** Lenguajes de Computación · Otoño 2026

| Nombre completo | No. de cuenta |
|---|---|
| Angel Rugerio Jiménez | 201720 |
| Axel García Arellano | 201251 |
| Diego Navarro Sánchez | 202497 |
| Yohualli Ollin Luna Reyes | 189670 |

---

## Descripción

Backend consolidado en **FastAPI** de la plataforma web del Reto Integrador. Reúne en un solo
servicio todos los endpoints desarrollados en las actividades del periodo, a partir de la
Actividad 3: las operaciones sobre cadenas y lenguajes de las **Actividades 3 y 4**, los autómatas
de la **Actividad 6**, el análisis de complejidad de la **Actividad 11**, la búsqueda informada de la
**Actividad 12** y los algoritmos P, NP y con heurística de la **Actividad 13**.

## Endpoints por apartado de la plataforma

### 1. Lenguajes y reglas de validación

| Endpoint | Método | Actividad | Qué hace |
|---|---|---|---|
| `/cadenas/concatenar/{x}/{y}` | GET | 3, 4 | Concatenación de cadenas $xy$ |
| `/cadenas/unir/{x}/{y}` | GET | 3 | Unión de cadenas $\{x, y\}$ |
| `/cadenas/invertir/{x}` | GET | 4 | Inversa de una cadena $x^R$ |
| `/cadenas/potencia/{x}/{n}` | GET | 3, 4 | Potencia de una cadena $x^n$ |
| `/lenguajes/union` | POST | 3, 4 | $L \cup M$ |
| `/lenguajes/interseccion` | POST | 3, 4 | $L \cap M$ |
| `/lenguajes/diferencia` | POST | 3, 4 | $L - M$ |
| `/lenguajes/concatenar` | POST | 3, 4 | $LM = \{xy : x \in L, y \in M\}$ |
| `/lenguajes/complemento` | POST | 3 | $\Sigma^{\le k} - L$ |
| `/lenguajes/kleene` | POST | 3 | $L^* = L^0 \cup \dots \cup L^k$ (hasta `k` iteraciones) |
| `/afd/evaluar` | POST | 6 | Evalúa cadenas sobre un AFD |
| `/afn/evaluar` | POST | 6 | Evalúa cadenas sobre un AFND, con o sin transiciones ε (AFND-ε) |

### 2. Logística y optimización

| Endpoint | Método | Actividad | Qué hace |
|---|---|---|---|
| `/search/greedy` | POST | 12 | Búsqueda voraz (Greedy Best-First): expande el nodo con menor $h(n)$ |
| `/search/star` | POST | 12 | Búsqueda A\*: expande el nodo con menor $f(n) = g(n) + h(n)$ |
| `/grafos/dijkstra` | POST | 13 | Camino más corto entre dos nodos |
| `/grafos/tsp` | POST | 13 | Agente viajero exacto (hasta 15 nodos) |
| `/grafos/tsp-voraz` | POST | 13 | Agente viajero con heurística voraz (vecino más cercano) |
| `/grafos/sintetico` | POST | 13 | Genera un grafo ponderado aleatorio para probar los anteriores |

### 3. Performance de algoritmos

| Endpoint | Método | Actividad | Qué hace |
|---|---|---|---|
| `/complejidad/peor-caso` | POST | 11 | Anota un programa `.py` con su complejidad en el peor caso (Big-O) |
| `/complejidad/mejor-caso` | POST | 11 | Anota un programa `.py` con su complejidad en el mejor caso (Big-Omega) |
| `/grafos/dijkstra`, `/grafos/tsp`, `/grafos/tsp-voraz` | POST | 13 | Cada respuesta incluye la clase (P / NP-difícil), tiempo de ejecución (ms), memoria (KB) y nodos recorridos |

📄 La documentación de los algoritmos de la Actividad 13 y sus pruebas con 5, 10 y 15 nodos está en
[`ALGORITMOS.md`](./ALGORITMOS.md).

## Cómo correr y probar

Requiere Python 3.14 y [uv](https://docs.astral.sh/uv/).

```bash
uv sync                  # instala las dependencias
uv run fastapi dev       # servidor en http://127.0.0.1:8000
# o bien:
uv run main.py           # servidor en http://127.0.0.1:8080
```

Entra a `/docs` (p. ej. `http://127.0.0.1:8000/docs`), abre un endpoint, da clic en **Try it out**,
elige un ejemplo del menú **Examples** (cuando lo tenga) y da clic en **Execute**. En `/` está la lista
de todos los endpoints.

## Cadenas y lenguajes (Actividades 3 y 4)

Las dos actividades implementaban casi las mismas operaciones con rutas ligeramente distintas. Aquí
viven en un solo módulo (`src/lenguajes/`), con una ruta por operación:

| Actividad 3 | Actividad 4 | Evaluación 2 |
|---|---|---|
| `/Cadenas/concatenar/{x}/{y}` | `/cadenas/concatenar/{x}/{y}` | `/cadenas/concatenar/{x}/{y}` |
| `/Cadenas/unir/{x}/{y}` | — | `/cadenas/unir/{x}/{y}` |
| — | `/cadenas/invertir/{x}` | `/cadenas/invertir/{x}` |
| `/Cadenas/potencia/{x}/{n}` | `/cadenas/potencia/{x}?k=` | `/cadenas/potencia/{x}/{n}` |
| `/lenguajes/concatenar` | `/lenguajes/concatenacion` | `/lenguajes/concatenar` |
| `/lenguajes/union`, `interseccion`, `diferencia` | las mismas | las mismas |
| `/lenguajes/complemento`, `kleene` | — | las mismas |

- Todas las respuestas usan la llave `resultado` (la potencia de la Actividad 4 usaba `respuesta`).
- La cadena vacía $\lambda$ se escribe `""`. Las respuestas de `/lenguajes` regresan los conjuntos en
  **orden shortlex** (primero por longitud, luego alfabético), así que el `resultado` de una llamada se
  puede pegar tal cual como `L` o `M` de la siguiente.
- `/lenguajes/complemento` ahora incluye $\lambda$ en el universo $\Sigma^{\le k}$ (en la Actividad 3 el
  universo empezaba en longitud 1).
- Se quitó el endpoint de plantilla `/items/{item_id}`; `/` muestra la lista de endpoints.

En `/docs`, los endpoints de `/lenguajes` traen precargado el ejercicio de la Actividad 3
($\Sigma = \{a, b\}$, $L = \{\lambda, a, b\}$, $M = \{b, aa\}$):

| Operación | Ejemplo en `/docs` | Resultado |
|---|---|---|
| $L \cup M$ | `/lenguajes/union` · L y M | $\{\lambda, a, b, aa\}$ |
| $L \cap M$ | `/lenguajes/interseccion` · L y M | $\{b\}$ |
| $M - L$ | `/lenguajes/diferencia` · M y L | $\{aa\}$ |
| $LM$ | `/lenguajes/concatenar` · L y M | $\{b, aa, ab, bb, aaa, baa\}$ |
| $M^2$ | `/lenguajes/concatenar` · M y M | $\{bb, aab, baa, aaaa\}$ |

## Estructura del proyecto

```
CL_evaluacion_02/
├── main.py                 # crea la app y conecta los endpoints de los 5 módulos
├── ALGORITMOS.md           # documentación de los algoritmos de la Actividad 13
├── src/
│   ├── lenguajes/          # Actividades 3 y 4
│   │   ├── operaciones.py  #   operaciones sobre cadenas y lenguajes
│   │   ├── esquemas.py     #   Pydantic: el modelo Lenguaje
│   │   ├── ejemplos.py     #   el ejercicio de la Actividad 3 como ejemplos de /docs
│   │   └── rutas.py        #   endpoints /cadenas/... y /lenguajes/...
│   ├── automatas/          # Actividad 6
│   ├── complejidad/        # Actividad 11
│   ├── busqueda/           # Actividad 12
│   └── pnp/                # Actividad 13
├── pyproject.toml, uv.lock # dependencias (uv)
└── .python-version         # Python 3.14
```
