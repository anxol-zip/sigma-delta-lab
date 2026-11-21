# Sigma&Delta Lab - arranque para produccion (Render)
# Angel Rugerio Jimenez  #201720
#
# No agrega ni cambia endpoints: importa la misma app de main.py y solo le suma CORS.
# Hace falta porque en produccion el frontend vive en otro dominio (GitHub Pages) y el
# navegador bloquea las llamadas a un dominio distinto si el servidor no las permite.
# En local no se usa: ahi Vite reenvia /api al backend y todo es el mismo origen.
#
# Se levanta desde backend/ con  uv run uvicorn despliegue:app --host 0.0.0.0 --port $PORT
# ORIGENES_PERMITIDOS = dominios separados por coma (solo el esquema y el host, sin ruta).

import os

from fastapi.middleware.cors import CORSMiddleware

from main import app

ORIGENES = [
    origen.strip()
    for origen in os.environ.get("ORIGENES_PERMITIDOS", "https://anxol-zip.github.io").split(",")
    if origen.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ORIGENES,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)
