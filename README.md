# Sigma&Delta Lab

Plataforma web para que estudiantes de prepa o de nuevo ingreso **experimenten** con lenguajes formales,
autómatas, búsqueda de rutas, complejidad algorítmica, programación dinámica y algoritmos probabilistas:
cambias una entrada y ves de inmediato qué hizo el algoritmo y por qué.

**[Pruébalo en línea →](https://anxol-zip.github.io/sigma-delta-lab/)**
<sub>Si la página dice «Despertando el servidor», espera hasta un minuto: el backend está en un plan
gratuito que se duerme sin uso.</sub>

![Portada de Sigma&Delta Lab: «¿Listo para explorar los lenguajes de computación?» con Σ y δ en neón](docs/capturas/0-inicio.png)

## Qué puedes hacer

| Módulo | |
|---|---|
| **Autómatas** | Operar cadenas y lenguajes ($L \cup M$, $LM$, Kleene…), evaluar palabras en AFD, AFND y AFND-ε siguiendo el recorrido paso a paso, y convertir una expresión regular en AFN-ε (Thompson) y luego en AFD (construcción de subconjuntos). |
| **Path Finder** | Buscar rutas en un mapa de Puebla o en un grafo propio con Greedy, A\*, BFS, DFS, Dijkstra y el agente viajero, y compararlos sobre el mismo grafo (costo, nodos, tiempo en ms y memoria en KB). |
| **Big-O** | Medir cómo crece el trabajo de cada algoritmo con el tamaño del grafo (P frente a NP), anotar la complejidad de un programa en Python en el peor y el mejor caso, y auditar sus bucles anidados con el árbol de sintaxis (`ast`). |
| **Dinámica y azar** | Corte de varillas: tabulación $O(n^2)$ con reconstrucción de los cortes frente a la recursión $O(2^n)$. Benchmark en vivo de Miller-Rabin (Monte Carlo, $k$ rondas) contra Quicksort aleatorizado (Las Vegas), con gráficas de tiempo contra $N$ y de error contra $k$. |

Cada resultado viene con una explicación en lenguaje claro, un glosario y un modo técnico que muestra el
endpoint y la respuesta JSON.

| Dinámica y azar | Autómatas: de regex a AFD |
|---|---|
| ![Corte de varillas: la varilla de 15 cortada en 2 + 3 + 10, tabla de tabulación y gráficas de crecimiento](docs/capturas/6-dinamica.png) | ![Conversión de (a\|b)*abb: AFD de 5 estados, los conjuntos del AFN-ε y las cadenas evaluadas](docs/capturas/4-regex.png) |

## Cómo está hecho

| Parte | Tecnología | Detalles |
|---|---|---|
| [`backend/`](backend/) | Python 3.14, FastAPI, uv | Todo el cálculo: 29 endpoints en 8 módulos, con modelos de Pydantic en cada entrada y salida. [README del backend](backend/README.md) · [algoritmos de grafos](backend/ALGORITMOS.md) |
| [`frontend/`](frontend/) | React 19, Vite | La interfaz; solo dibuja y explica lo que responde la API. [README del frontend](frontend/README.md) |
| Publicación | GitHub Pages + Render | El frontend en Pages con GitHub Actions y el backend en Render. [DEPLOY.md](DEPLOY.md) |

## Correrlo en local

Requiere Python 3.14 con [uv](https://docs.astral.sh/uv/) y Node.js 22+.

```bash
# terminal 1: backend en http://127.0.0.1:8000 (documentación en /docs)
cd backend && uv sync && uv run fastapi dev

# terminal 2: frontend en http://localhost:5173
cd frontend && npm install && npm run dev
```

## Estructura del repositorio

```
sigma-delta-lab/
├── backend/          # API en FastAPI (ver backend/README.md)
├── frontend/         # interfaz en React + Vite (ver frontend/README.md)
├── docs/
│   ├── capturas/     # capturas de la interfaz
│   ├── expo-ibero/   # documentos presentados en Expo Ibero
│   └── Sigma&Delta Lab — Presentación.pdf   # diapositivas de la presentación final
├── .github/workflows/pages.yml   # publica el frontend en GitHub Pages
├── render.yaml       # servicio del backend en Render
├── DEPLOY.md         # cómo se publica cada parte
└── LICENSE           # MIT
```

## Contexto académico

Proyecto Integrador de **Lenguajes de Computación** (Ingeniería en Sistemas Computacionales, Universidad
Iberoamericana Puebla, otoño 2026), presentado en **Expo Ibero**. Profesor responsable: Paulo Daniel
Vázquez Mora.

Documentos entregados:

| Archivo | Qué es |
|---|---|
| [`resumen_SDL.docx`](docs/expo-ibero/resumen_SDL.docx) | Resumen ejecutivo de Expo Ibero en la plantilla oficial |
| [`poster_SDL.pptx`](docs/expo-ibero/poster_SDL.pptx) | Póster de Expo Ibero, 90 × 60 cm |
| [`Sigma&Delta Lab — Presentación.pdf`](<docs/Sigma&Delta Lab — Presentación.pdf>) | Diapositivas de la presentación final del proyecto |

| Equipo | No. de cuenta |
|---|---|
| Angel Rugerio Jiménez | 201720 |
| Axel García Arellano | 201251 |
| Diego Navarro Sánchez | 202497 |
| Yohualli Ollin Luna Reyes | 189670 |

## Licencia

Código bajo licencia [MIT](LICENSE).
