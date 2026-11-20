# Sigma&Delta Lab

Plataforma web para que estudiantes de nuevo ingreso experimenten con lenguajes formales, autómatas,
búsqueda de rutas y complejidad algorítmica. Proyecto Integrador de Lenguajes de Computación
(antes *Reto Integrador, Examen parcial #2*).

- 🌐 **Pruébalo en línea:** <https://anxol-zip.github.io/sigma-delta-lab/>. El backend vive en Render
  ([documentación del API](https://sigma-delta-lab-api.onrender.com/docs)); si la página dice
  «Despertando el servidor», espera hasta un minuto.
- 📄 **Documentos de Expo Ibero (otoño 2026):** en [`docs/expo-ibero/`](docs/expo-ibero/), ver
  [Documentación](#documentación).
- 👥 Propuesta de usabilidad y protocolo de prueba con estudiantes: [`docs/desarrollo/`](docs/desarrollo/)

![Portada de Sigma&Delta Lab: «¿Listo para explorar los lenguajes de computación?» con Σ y δ en neón](docs/capturas/0-inicio.png)

**Materia:** Lenguajes de Computación · Otoño 2026

| Nombre completo | No. de cuenta |
|---|---|
| Angel Rugerio Jiménez | 201720 |
| Axel García Arellano | 201251 |
| Diego Navarro Sánchez | 202497 |
| Yohualli Ollin Luna Reyes | 189670 |

**Contenido:** [Descripción](#descripción) · [Cómo correr y probar](#cómo-correr-y-probar) ·
[Publicación](#publicación-github-pages--render) · [Frontend](#frontend-checkpoint-2) ·
[Endpoints](#endpoints-por-módulo) · [Documentación](#documentación) ·
[Estructura del proyecto](#estructura-del-proyecto)

---

## Descripción

El repositorio tiene las dos partes de la plataforma:

- **Backend en FastAPI** (raíz del repo y `src/`): reúne en un solo servicio los endpoints de las
  actividades del periodo: cadenas y lenguajes (**Actividades 3 y 4**), autómatas (**Actividad 6**),
  análisis de complejidad (**Actividad 11**), búsqueda informada (**Actividad 12**) y algoritmos P,
  NP y con heurística (**Actividad 13**). Todo el cálculo vive aquí.
- **Frontend en React + Vite** (`frontend/`): la interfaz para estudiantes, con tres módulos
  (**Autómatas**, **Path Finder** y **Big-O**) que llaman a esos endpoints y explican cada resultado.

| Checkpoint | Qué se entregó |
|---|---|
| 1 | Backend consolidado (FastAPI, raíz del repo y `src/`) |
| 2 | Frontend en **React + Vite** (`frontend/`): una pestaña por módulo (Autómatas, Path Finder y Big-O), con formularios, tablas, el dibujo del grafo y gráficas para evaluar el sistema. Ver [Frontend](#frontend-checkpoint-2) |

## Endpoints por módulo

### Autómatas (lenguajes y reglas de validación)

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

### Path Finder (logística y optimización)

| Endpoint | Método | Actividad | Qué hace |
|---|---|---|---|
| `/search/greedy` | POST | 12 | Búsqueda voraz (Greedy Best-First): expande el nodo con menor $h(n)$ |
| `/search/star` | POST | 12 | Búsqueda A\*: expande el nodo con menor $f(n) = g(n) + h(n)$ |
| `/grafos/dijkstra` | POST | 13 | Camino más corto entre dos nodos |
| `/grafos/tsp` | POST | 13 | Agente viajero exacto (hasta 15 nodos) |
| `/grafos/tsp-voraz` | POST | 13 | Agente viajero con heurística voraz (vecino más cercano) |
| `/grafos/sintetico` | POST | 13 | Genera un grafo ponderado aleatorio para probar los anteriores |

### Big-O (desempeño de algoritmos)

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

### Frontend

Requiere además [Node.js](https://nodejs.org/) 22 o más reciente (o 20.19+). Con el backend corriendo en el
puerto **8000** (`uv run fastapi dev`), en otra terminal:

```bash
cd frontend
npm install              # la primera vez y cada que cambie package.json
npm run dev              # interfaz en http://localhost:5173
```

Si ya lo tenías instalado antes del rediseño del 2026-11-20, vuelve a correr `npm install`: la
interfaz trae sus fuentes empaquetadas (`@fontsource`) para funcionar sin internet en la expo. Si
`uv run fastapi dev` responde `Failed to spawn: fastapi` después de mover o renombrar la carpeta,
el entorno virtual quedó apuntando a la ruta vieja: `uv sync --reinstall` lo repara.

## Publicación (GitHub Pages + Render)

- **Frontend:** GitHub Pages, en <https://anxol-zip.github.io/sigma-delta-lab/>. Lo publica
  `.github/workflows/pages.yml` cada vez que cambia `frontend/` en `main`.
- **Backend:** Render, plan gratis, en <https://sigma-delta-lab-api.onrender.com> (definido en
  `render.yaml`). Arranca con `despliegue.py`: es la misma app de `main.py` más CORS para el dominio
  de GitHub Pages; los endpoints no cambian.
- El frontend recibe la URL del backend al compilar (`VITE_API_URL`, de la variable del repo
  `API_URL`). En local no hace falta: sigue usando el proxy `/api` de Vite.
- Render apaga el servicio tras 15 minutos sin uso y tarda cerca de un minuto en despertar. Mientras,
  la interfaz muestra «Despertando el servidor» y reintenta sola.

Configuración inicial (una sola vez):

1. En Render: **New → Blueprint**, elegir este repo y aplicar `render.yaml`. Anotar la URL del
   servicio (p. ej. `https://sigma-delta-lab-api.onrender.com`) y comprobar que `/docs` abre.
2. En GitHub, **Settings → Pages → Source: GitHub Actions**.
3. En GitHub, **Settings → Secrets and variables → Actions → Variables**: crear `API_URL` con la URL
   de Render, sin `/` al final.
4. **Actions → Publicar frontend en GitHub Pages → Run workflow**.

## Frontend (Checkpoint 2)

Interfaz web en **React 19 + Vite** que consume el backend del Checkpoint 1. En local, Vite reenvía
las llamadas a `/api/...` hacia `http://127.0.0.1:8000` (proxy en `frontend/vite.config.js`), así que
el navegador ve un solo origen y no hace falta CORS; en producción se usa `despliegue.py` (ver
[Publicación](#publicación-github-pages--render)). Los endpoints del backend no se modificaron. En la barra superior, un
indicador dice si el servidor está en línea (con **Reintentar** si no responde); en modo técnico también
muestra cuántos endpoints expone.

La portada pregunta **«¿Listo para explorar los lenguajes de computación?»** junto a Σ y δ dibujadas
como trazo de neón, y lleva a los tres módulos: **Autómatas**, **Path Finder** y **Big-O**. Cada módulo
abre con qué vas a hacer, para qué sirve en la vida real y tres pasos para probar los ejemplos. El
glosario es un panel lateral con buscador, y cada palabra clave abre su definición en un globo; las
explicaciones **¿Qué pasó?** acompañan los resultados. En autómatas puedes
seguir los pasos registrados por la API con Anterior y Siguiente, incluido el conjunto de estados
activos de un AFND. El mapa de Puebla usa etiquetas ilustrativas, no distancias reales.

El **Modo técnico** está apagado inicialmente y guarda tu preferencia en el navegador. Actívalo
para ver actividades, endpoints, respuestas JSON y editar las reglas del autómata. Los módulos
permanecen montados al cambiar de pestaña para conservar formularios y resultados.

![Path Finder: ruta encontrada por A* en el mapa de ejemplo](docs/capturas/2-logistica.png)

### Los 3 módulos

| Pestaña | Componentes de la GUI | Endpoints que usa |
|---|---|---|
| **Autómatas** (lenguajes y reglas de validación) | Operaciones con cadenas ($xy$, $\{x, y\}$, $x^R$, $x^n$). Operaciones con lenguajes ($L \cup M$, $L \cap M$, $L - M$, $LM$, complemento, Kleene) precargadas con el ejercicio de la Actividad 3; el resultado se muestra como conjunto con su cardinalidad y se puede reutilizar como $L$ o $M$. Evaluador de autómatas: AFD, AFND y AFND-ε de ejemplo, tabla de transición editable (JSON) con vista previa como tabla, y por cada cadena el veredicto (✓/✗), el recorrido y el motivo | `GET /cadenas/…`, `POST /lenguajes/…`, `POST /afd/evaluar`, `POST /afn/evaluar` |
| **Path Finder** (logística y optimización) | Grafo de trabajo: el de la Actividad 12 o uno sintético (nodos, densidad, pesos, semilla). Selector de algoritmo (Greedy, A\*, Dijkstra, agente viajero exacto y voraz), origen, destino y límite de nodos. El grafo se dibuja en SVG con la ruta resaltada y el orden de visita; tarjetas con costo, nodos, tiempo, memoria, clase y complejidad. Botón para comparar los 5 algoritmos sobre el mismo grafo | `POST /grafos/sintetico`, `POST /search/greedy`, `POST /search/star`, `POST /grafos/dijkstra`, `POST /grafos/tsp`, `POST /grafos/tsp-voraz` |
| **Big-O** (desempeño de algoritmos) | Comparativa P vs NP vs heurística: genera un grafo por tamaño (5, 8, 10, 12, 15 nodos, misma semilla) y corre los 5 algoritmos; gráficas de tiempo, nodos y memoria (con escala logarítmica opcional), tabla completa y brecha del agente viajero voraz contra el exacto. Análisis de complejidad: subir un `.py` (o editar el de ejemplo) y obtener el programa anotado en peor caso (Big-O) o mejor caso (Big-Ω), con descarga | `POST /grafos/…`, `POST /search/…`, `POST /complejidad/peor-caso`, `POST /complejidad/mejor-caso` |

En modo técnico, cada panel indica de qué actividad viene y qué endpoint llama, y los resultados disponibles tienen un desplegable **Ver respuesta
JSON del API** para comprobar que la interfaz muestra exactamente lo que regresó el backend. Los errores
del backend (400 / 422, p. ej. un estado inicial que no existe o el agente viajero exacto con más de 15
nodos) se muestran tal cual en el panel.

### Decisiones de diseño (lo que se tomó de otras materias)

- **Diseño de Software — React:** la interfaz es un árbol de componentes; los datos bajan por props
  (`Grafo`, `Barras`, `Conjunto` solo dibujan lo que reciben) y cada panel guarda su propio estado con
  `useState`. Las pestañas no se desmontan al cambiar de apartado, así no se pierde lo capturado.
- **Interacción persona-máquina — WCAG (nivel AA):** contraste de texto ≥ 4.5:1; el color nunca es la
  única información (✓ Aceptada / ✗ Rechazada con texto, la ruta del grafo con línea más gruesa y número
  de visita); objetivos de clic de al menos 44 px; navegación con teclado (Tab y flechas entre pestañas,
  foco visible); cada campo con su `<label>`.
- **Interacción persona-máquina — identidad visual («Pizarrón neón»):** un solo tema oscuro tipo
  pizarrón con tres acentos de significado fijo: lima para la acción principal, lo aceptado y la ruta;
  magenta para lo rechazado, el destino y los errores; cian para el origen, la información y el foco.
  Una sola animación de entrada (Σ y δ) y el resto del movimiento responde a acciones del usuario;
  todo se apaga con `prefers-reduced-motion`.
- **Gestalt:** cada herramienta vive en su propio panel (región común y proximidad); los botones de una
  misma acción comparten estilo (similitud) y la acción principal va en color (figura-fondo).
- **Heurísticas de Nielsen:** visibilidad del estado del sistema (API en línea, *Procesando…*, progreso de
  la comparativa); prevención de errores (se deshabilitan los campos que la operación no usa, la tabla
  de transición se valida antes de enviarla); reconocer antes que recordar (ejemplos del curso
  precargados); mensajes de error en lenguaje claro, los mismos que da el backend.

### Estructura del frontend

```
frontend/
├── index.html, vite.config.js (proxy /api → :8000), package.json, eslint.config.js
└── src/
    ├── main.jsx, App.jsx, App.css   # barra superior, estado de la API, pestañas, portada, estilos
    ├── contenido/                   # todos los textos: portada, módulos y glosario
    ├── api.js                       # fetch al backend y lectura de errores de FastAPI
    ├── useLlamada.js                # estado de una llamada: cargando, error, datos
    ├── algoritmos.js                # los 5 algoritmos de grafos y un formato común de resultado
    ├── formato.js                   # "λ, a, b" ↔ ["", "a", "b"] y formato de números
    ├── componentes/                 # Hero, Miniaturas, Glosario, Termino, Introduccion, Panel,
    │                                # Estado, Respuesta, Conjunto, Grafo (SVG), RecorridoAutomata, Barras
    └── apartados/                   # Lenguajes.jsx (Autómatas), Logistica.jsx (Path Finder),
                                     # Performance.jsx (Big-O)
```

### Capturas

| Autómatas | Big-O |
|---|---|
| ![Autómatas: evaluación de cadenas y recorrido paso a paso](docs/capturas/1-lenguajes.png) | ![Big-O: comparativa de tiempo, nodos y memoria](docs/capturas/3-performance.png) |

## Cadenas y lenguajes (Actividades 3 y 4)

Las dos actividades implementaban casi las mismas operaciones con rutas ligeramente distintas. Aquí
viven en un solo módulo (`src/lenguajes/`), con una ruta por operación:

| Actividad 3 | Actividad 4 | Sigma&Delta Lab |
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

## Documentación

### Expo Ibero (otoño 2026) — `docs/expo-ibero/`

Versiones finales entregadas para la evaluación, ya con las correcciones del comité editorial.

| Archivo | Qué es | Formato pedido |
|---|---|---|
| [`resumen-sigma-delta-lab.docx`](docs/expo-ibero/resumen-sigma-delta-lab.docx) | Resumen ejecutivo en la plantilla oficial (2 páginas hasta Conclusiones, declaración de IA, referencias y anexo) | Word |
| [`poster_SDL.pptx`](docs/expo-ibero/poster_SDL.pptx) | Póster de 90 × 60 cm con el cintillo institucional | PowerPoint |
| [`poster_SDL.pdf`](docs/expo-ibero/poster_SDL.pdf) | El mismo póster en PDF, para revisarlo sin PowerPoint | — |
| [`licencia_SDL.pdf`](docs/expo-ibero/licencia_SDL.pdf) | Licencias de repositorio de los cuatro integrantes, firmadas y anexadas en un solo documento | PDF |

### Desarrollo de la interfaz — `docs/desarrollo/`

- [`propuesta-ux.md`](docs/desarrollo/propuesta-ux.md): propuesta de usabilidad (revisión experta).
- [`prueba-usuarios.md`](docs/desarrollo/prueba-usuarios.md): protocolo para probar la interfaz con estudiantes.

## Estructura del proyecto

```
sigma-delta-lab/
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
├── frontend/               # Checkpoint 2: interfaz React + Vite (ver arriba)
├── docs/
│   ├── expo-ibero/         # documentos entregados a Expo Ibero (ver Documentación)
│   ├── desarrollo/         # propuesta de usabilidad y protocolo de prueba con estudiantes
│   └── capturas/           # capturas de la interfaz usadas en este README
├── despliegue.py           # arranque de producción (Render): la app de main.py con CORS
├── render.yaml             # servicio del backend en Render
├── .github/workflows/      # pages.yml: publica el frontend en GitHub Pages
├── pyproject.toml, uv.lock # dependencias (uv)
└── .python-version         # Python 3.14
```
