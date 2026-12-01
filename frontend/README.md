# Sigma&Delta Lab — frontend

Interfaz web en **React 19 + Vite** para estudiantes de prepa o de nuevo ingreso. Consume la
[API del backend](../backend/README.md) y explica cada resultado en lenguaje claro. No hace cálculos
propios: todo lo que muestra lo regresó la API.

- **En producción:** <https://anxol-zip.github.io/sigma-delta-lab/> (GitHub Pages)
- **Cómo se publica:** [`../DEPLOY.md`](../DEPLOY.md)

![Path Finder: ruta encontrada por A* en el mapa de ejemplo](../docs/capturas/2-logistica.png)

## Cómo correrlo

Requiere [Node.js](https://nodejs.org/) 22 o más reciente (o 20.19+) y el
[backend](../backend/README.md#cómo-correrlo) corriendo en el puerto **8000** (`uv run fastapi dev`).

```bash
cd frontend
npm install              # la primera vez y cada que cambie package.json
npm run dev              # interfaz en http://localhost:5173
npm run lint             # ESLint
npm run build            # versión de producción en dist/
```

En local, Vite reenvía las llamadas a `/api/...` hacia `http://127.0.0.1:8000` quitándoles el `/api`
(proxy en `vite.config.js`), así que el navegador ve un solo origen y no hace falta CORS. Las fuentes
vienen empaquetadas (`@fontsource`), así que la interfaz funciona sin internet.

### Variables de entorno (solo producción)

Se fijan **al compilar**; en local no hace falta ninguna.

| Variable | Para qué | Valor en GitHub Pages |
|---|---|---|
| `VITE_API_URL` | URL del backend. Sin ella se usa `/api` (el proxy local). | `https://sigma-delta-lab-api.onrender.com` |
| `VITE_BASE` | Ruta base del sitio. Sin ella es `/`. | `/sigma-delta-lab/` |

Con `VITE_API_URL` definida, el indicador de estado entiende que el backend puede estar dormido (Render
gratis) y muestra «Despertando el servidor» mientras reintenta durante un minuto.

## Qué tiene

La portada pregunta **«¿Listo para explorar los lenguajes de computación?»** junto a Σ y δ dibujadas como
trazo de neón, y lleva a cuatro módulos. Cada uno abre con qué vas a hacer, para qué sirve en la vida real,
tres pasos para probar los ejemplos y sus palabras clave del glosario.

| Módulo | Qué se puede hacer | Endpoints que usa |
|---|---|---|
| **Autómatas** | Operaciones con cadenas ($xy$, $\{x, y\}$, $x^R$, $x^n$) y con lenguajes ($L \cup M$, $L \cap M$, $L - M$, $LM$, complemento, Kleene), con el resultado como conjunto reutilizable como $L$ o $M$. Evaluador de AFD, AFND y AFND-ε con ejemplos, tabla de transición, dibujo del autómata y recorrido paso a paso de cada cadena (veredicto ✓/✗ y motivo). Conversión de una expresión regular a AFN-ε y a AFD: los dos autómatas dibujados, sus tablas, qué estados del AFN-ε forma cada estado del AFD, los pasos de Thompson y de subconjuntos, y las cadenas recorridas en el AFD | `GET /cadenas/…`, `POST /lenguajes/…`, `POST /afd/evaluar`, `POST /afn/evaluar`, `POST /regex/convertir` |
| **Path Finder** | Mapa de ejemplo de Puebla o un grafo sintético (nodos, densidad, pesos, semilla). Greedy, A\*, BFS, DFS, Dijkstra y agente viajero exacto y voraz; el grafo se dibuja en SVG con la ruta resaltada y el orden de visita, más costo, nodos, tiempo, memoria en KB, clase y complejidad. Botón para comparar los 7 sobre el mismo grafo | `POST /grafos/sintetico`, `POST /search/…`, `POST /grafos/…` |
| **Big-O** | Comparativa P vs NP vs heurística sobre grafos de 5 a 15 nodos con la misma semilla: gráficas de tiempo, nodos y memoria (escala logarítmica opcional), tabla completa y brecha del voraz contra el óptimo. Análisis de complejidad de un `.py` (o el de ejemplo) en peor caso (Big-O) o mejor caso (Big-Ω), con descarga, y auditoría de sus bucles con el árbol de sintaxis: tabla de ciclos con su nivel de anidamiento, lo que aporta cada uno y la complejidad acumulada | `POST /grafos/…`, `POST /search/…`, `POST /complejidad/…` |
| **Dinámica y azar** | Corte de varillas: la varilla dibujada con sus cortes, la tabla $r[j]$ / $s[j]$ de la tabulación y gráficas de crecimiento de $n = 5$ a $20$ (tiempo y llamadas, recursión contra tabulación). Benchmark de Miller-Rabin contra Quicksort aleatorizado con gráficas de tiempo contra $N$ y de error contra $k$; prueba de primalidad con $k$ rondas que marca cuándo se equivocó Monte Carlo, y corridas repetidas de Quicksort con sus comparaciones | `POST /dinamica/varillas`, `POST /probabilistas/…` |

- **Glosario:** panel lateral con buscador y 39 términos; cada palabra clave de un módulo abre su definición en un globo.
- **«¿Qué pasó?»:** cada resultado viene con una explicación armada solo con lo que respondió la API.
- **Modo técnico:** apagado por defecto (se recuerda en el navegador). Muestra la actividad y el endpoint
  de cada panel, la respuesta JSON y permite editar las reglas del autómata.
- **Carga y errores:** un indicador giratorio con «Procesando…» mientras responde la API, y el error del
  backend en rojo y en lenguaje claro si la entrada no sirve.
- Los módulos se quedan montados al cambiar de pestaña, así no se pierde lo capturado.

## Decisiones de diseño

- **React (Diseño de Software):** árbol de componentes; los datos bajan por props (`Grafo`, `Barras`,
  `Conjunto` solo dibujan lo que reciben) y cada panel guarda su propio estado con `useState`.
- **Identidad visual «Pizarrón neón»:** un solo tema oscuro tipo pizarrón con tres acentos de significado
  fijo: lima para la acción principal, lo aceptado y la ruta; magenta para lo rechazado, el destino y los
  errores; cian para el origen, la información y el foco. Una sola animación de entrada (Σ y δ); el resto
  del movimiento responde a acciones del usuario y todo se apaga con `prefers-reduced-motion`.
- **Accesibilidad (WCAG 2.2 AA):** contraste de texto ≥ 4.5:1; el color nunca es la única información
  (✓/✗ con texto, la ruta con línea más gruesa y número de visita); objetivos de clic de al menos 44 px;
  navegación con teclado (Tab y flechas entre pestañas, foco visible); cada campo con su `<label>`.
- **Heurísticas de Nielsen:** visibilidad del estado (servidor en línea o despertando, *Procesando…*,
  progreso de la comparativa); prevención de errores (campos deshabilitados si la operación no los usa,
  tabla de transición validada antes de enviarla); reconocer antes que recordar (ejemplos precargados);
  errores en lenguaje claro.
- **Gestalt:** cada herramienta en su propio panel (región común y proximidad); acciones iguales con el
  mismo estilo y la principal en color (figura-fondo).

## Estructura

```
frontend/
├── index.html, vite.config.js (proxy /api → :8000, base), package.json, eslint.config.js
└── src/
    ├── main.jsx, App.jsx, App.css   # barra superior, estado del servidor, pestañas, portada, estilos
    ├── api.js                       # el único archivo que hace fetch; lee los errores de FastAPI
    ├── useLlamada.js                # estado de una llamada: cargando, error, datos
    ├── algoritmos.js                # los 7 algoritmos de grafos y un formato común de resultado
    ├── formato.js                   # "λ, a, b" ↔ ["", "a", "b"] y formato de números
    ├── contenido/                   # todos los textos: portada, módulos y glosario
    ├── contextos/                   # modo técnico
    ├── componentes/                 # Hero, Miniaturas, Glosario, Termino, Introduccion, Panel,
    │                                # Estado, Respuesta, Conjunto, Grafo (SVG), RecorridoAutomata, Barras
    └── apartados/                   # Lenguajes.jsx (Autómatas), Logistica.jsx (Path Finder),
                                     # Performance.jsx (Big-O), DinamicaAzar.jsx (Dinámica y azar)
```

## Capturas

| Autómatas | De regex a autómata |
|---|---|
| ![Autómatas: evaluación de cadenas en un AFD y recorrido paso a paso](../docs/capturas/1-lenguajes.png) | ![Conversión de (a\|b)*abb: AFD de 5 estados y cadenas evaluadas](../docs/capturas/4-regex.png) |

| Big-O: comparativa | Big-O: auditoría con `ast` |
|---|---|
| ![Big-O: comparativa de tiempo, nodos y memoria de los 7 algoritmos](../docs/capturas/3-performance.png) | ![Auditoría de bucles: O(n²) con 2 niveles de anidamiento y la tabla de ciclos](../docs/capturas/5-auditoria.png) |

| Corte de varillas | Monte Carlo vs Las Vegas |
|---|---|
| ![Corte de varillas con n = 15: cortes 2 + 3 + 10 y gráficas de crecimiento](../docs/capturas/6-dinamica.png) | ![Benchmark de Miller-Rabin y Quicksort aleatorizado: tiempo contra N y error contra k](../docs/capturas/7-probabilistas.png) |
