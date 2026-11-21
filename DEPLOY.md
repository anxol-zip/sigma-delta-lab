# Deploy

Sigma&Delta Lab se publica en dos partes:

| Parte | Dónde | URL | Se actualiza |
|---|---|---|---|
| Frontend (React + Vite) | GitHub Pages | <https://anxol-zip.github.io/sigma-delta-lab/> | con cada cambio en `frontend/` que llega a `main` |
| Backend (FastAPI) | Render, plan gratis | <https://sigma-delta-lab-api.onrender.com> ([`/docs`](https://sigma-delta-lab-api.onrender.com/docs)) | con cada cambio en `backend/` que llega a `main` |

## Arquitectura

```text
Producción
  Navegador ─> GitHub Pages (anxol-zip.github.io/sigma-delta-lab/)      HTML, JS, CSS y fuentes
                  │
                  └── fetch(VITE_API_URL + ruta) ── CORS ──> Render (sigma-delta-lab-api.onrender.com)
                                                              └─ uv run uvicorn despliegue:app
                                                                   └─ app de main.py + CORSMiddleware

Local
  Navegador ─> Vite :5173 ── proxy /api/* (quita el /api) ──> uv run fastapi dev :8000
```

- **GitHub Pages** solo sirve archivos estáticos: no ejecuta Python ni puede reenviar `/api` a otro
  servidor. Por eso el navegador llama directo al dominio de Render, y el backend tiene que autorizarlo
  con [CORS](https://developer.mozilla.org/es/docs/Web/HTTP/CORS).
- **Render** corre el proceso de uvicorn y redespliega solo. El plan gratis apaga el servicio tras
  15 minutos sin peticiones y tarda cerca de un minuto en despertar; la interfaz lo cubre (ver abajo).
- **Los endpoints no cambian para producción.** El arranque de producción es un archivo aparte,
  `backend/despliegue.py`, que importa la misma app de `main.py` y solo le agrega CORS. En local se
  sigue usando `main.py` con el proxy de Vite.

## Archivos involucrados

| Archivo | Qué hace |
|---|---|
| [`render.yaml`](render.yaml) | Blueprint de Render: servicio web con `rootDir: backend`, comandos de build y arranque, health check y `ORIGENES_PERMITIDOS`. |
| [`backend/despliegue.py`](backend/despliegue.py) | `from main import app` + `CORSMiddleware` con los orígenes de `ORIGENES_PERMITIDOS`. |
| [`.github/workflows/pages.yml`](.github/workflows/pages.yml) | Compila el frontend con las variables de producción y lo publica en Pages. |
| [`frontend/src/api.js`](frontend/src/api.js) | `BASE = import.meta.env.VITE_API_URL \|\| '/api'`. |
| [`frontend/vite.config.js`](frontend/vite.config.js) | `base: process.env.VITE_BASE \|\| '/'`. |
| [`frontend/src/App.jsx`](frontend/src/App.jsx) | Indicador de estado: en producción muestra «Despertando el servidor» y reintenta. |

## Backend en Render

```yaml
# render.yaml
services:
  - type: web
    name: sigma-delta-lab-api
    runtime: python
    plan: free
    region: ohio
    branch: main
    rootDir: backend
    buildCommand: pip install uv && uv sync --frozen
    startCommand: uv run --frozen uvicorn despliegue:app --host 0.0.0.0 --port $PORT
    healthCheckPath: /
    envVars:
      - key: ORIGENES_PERMITIDOS
        value: https://anxol-zip.github.io
```

- **`rootDir: backend`:** Render construye y arranca dentro de `backend/`. Además, solo redespliega cuando
  cambia algo en esa carpeta: un cambio de documentación o del frontend no lo reinicia.
- **uv:** se instala con `pip` y `uv sync --frozen` respeta `uv.lock`. El proyecto pide Python 3.14; si la
  imagen de Render trae otra versión, uv descarga 3.14 por su cuenta.
- **`--host 0.0.0.0 --port $PORT`:** Render asigna el puerto en `$PORT` y necesita que el proceso escuche
  en todas las interfaces, no solo en `127.0.0.1`.
- **`healthCheckPath: /`:** `GET /` regresa la lista de endpoints; si responde 200, el deploy es bueno.

CORS se configura con orígenes explícitos, nunca con `*`:

```python
# backend/despliegue.py
ORIGENES = [o.strip() for o in os.environ.get("ORIGENES_PERMITIDOS", "https://anxol-zip.github.io").split(",") if o.strip()]
app.add_middleware(CORSMiddleware, allow_origins=ORIGENES, allow_methods=["GET", "POST"], allow_headers=["*"])
```

El origen es solo esquema y dominio (`https://anxol-zip.github.io`, sin `/sigma-delta-lab/`), porque el
navegador lo manda sin ruta. Para usar otro dominio se cambia `ORIGENES_PERMITIDOS` en Render (varios,
separados por coma); no hay que tocar código.

## Frontend en GitHub Pages

Vite reemplaza `import.meta.env.VITE_*` **al compilar**, así que la URL del backend queda escrita en el
bundle y se pasa como variable en el workflow:

```yaml
# .github/workflows/pages.yml (lo esencial)
on:
  push:
    branches: [main]
    paths: ['frontend/**', '.github/workflows/pages.yml']
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write          # deploy-pages se autentica con OIDC

jobs:
  compilar:
    if: vars.API_URL != '' # sin la URL del backend no se publica: el job se salta, no falla
    # checkout, setup-node 24, npm ci
      - run: npm run build
        env:
          VITE_BASE: /${{ github.event.repository.name }}/
          VITE_API_URL: ${{ vars.API_URL }}
    # upload-pages-artifact con frontend/dist
  publicar:
    needs: compilar
    # deploy-pages en el entorno github-pages
```

- **`VITE_BASE`:** un sitio de proyecto vive en `/sigma-delta-lab/`, no en la raíz. Sin `base`, el HTML
  pediría `/assets/…` y todo daría 404.
- **`API_URL`** es una *variable* del repo, no un *secret*: la URL de un API público no es secreta y de
  todos modos termina dentro del JavaScript.
- **Rutas con `#`:** las pestañas usan el hash (`#logistica`), así que Pages nunca recibe rutas que no
  existan y no hace falta un `404.html`.

**Render dormido.** Si `VITE_API_URL` está definida y `GET /` tarda más de 4 s o falla, el indicador
cambia a «Despertando el servidor (hasta 1 min)…» y reintenta cada 8 s, hasta 8 veces, antes de mostrar
«Sin servidor» con el botón Reintentar. En local no hay reintentos: si falla, el backend no está corriendo.

## Configuración inicial

Se hace una sola vez, en este orden:

1. **Merge a `main`** de los archivos anteriores. El workflow de Pages arranca, ve que no existe
   `API_URL` y se salta.
2. **Render → New → Blueprint**, elegir el repo y aplicar `render.yaml`. Comprobar que `/docs` abre en la
   URL del servicio.
3. **GitHub → Settings → Pages → Source: GitHub Actions.** Si el repo es privado, Pages requiere
   GitHub Pro.
4. **GitHub → Settings → Secrets and variables → Actions → Variables:** crear `API_URL` con la URL de
   Render, sin `/` al final.
5. **Actions → «Publicar frontend en GitHub Pages» → Run workflow** (o `gh workflow run pages.yml`).

Render necesita que `render.yaml` y `despliegue.py` ya estén en `main`, y el workflow necesita la URL de
Render antes de compilar; el `if: vars.API_URL != ''` evita un primer run fallido mientras tanto.

## Probar producción en local

Antes de publicar un cambio grande conviene simular el escenario real: el frontend compilado para Pages,
servido desde **otro origen** bajo `/sigma-delta-lab/`, contra el backend arrancado con `despliegue.py`.

```bash
# backend como en Render, permitiendo el origen local
cd backend
ORIGENES_PERMITIDOS=http://localhost:4173 uv run --frozen uvicorn despliegue:app --port 8012

# en otra terminal: frontend compilado como en el workflow, servido bajo /sigma-delta-lab/
cd frontend
VITE_BASE=/sigma-delta-lab/ VITE_API_URL=http://127.0.0.1:8012 npx vite build --outDir /tmp/site/sigma-delta-lab
cd /tmp/site && python3 -m http.server 4173      # abrir http://localhost:4173/sigma-delta-lab/

# preflight de CORS: debe regresar access-control-allow-origin con el origen permitido
curl -si -X OPTIONS http://127.0.0.1:8012/afd/evaluar \
  -H "Origin: http://localhost:4173" -H "Access-Control-Request-Method: POST" | grep -i access-control-allow-origin
```

## Verificar el deploy

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://sigma-delta-lab-api.onrender.com/          # 200 (la 1.ª vez puede tardar ~1 min)
curl -sI https://sigma-delta-lab-api.onrender.com/ -H "Origin: https://anxol-zip.github.io" | grep -i access-control-allow-origin
curl -s -o /dev/null -w "%{http_code}\n" https://anxol-zip.github.io/sigma-delta-lab/       # 200
gh run list --workflow pages.yml --limit 3                                                  # completed success
```

## Mantenimiento

- **Cambiar la URL del backend:** actualizar la variable `API_URL` y volver a correr el workflow, porque
  la URL queda escrita en el bundle.
- **Antes de una presentación:** abrir la página unos minutos antes para que Render despierte, o correr
  todo en local.
- **`Failed to spawn: fastapi` en local** después de mover o renombrar la carpeta: el `.venv` quedó
  apuntando a la ruta vieja; `uv sync --reinstall` dentro de `backend/` lo repara.
