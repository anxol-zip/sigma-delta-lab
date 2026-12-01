# Actividad 11 - Lenguajes de Computacion (reutilizada en la Actividad 12)
# Angel Rugerio Jimenez  #201720
#
# Endpoints del analizador de complejidad:
#   - POST /complejidad/peor-caso   -> Big-O
#   - POST /complejidad/mejor-caso  -> Big-Omega
#   - POST /complejidad/auditoria   -> auditoria de bucles anidados con el modulo ast
# Los dos primeros reciben un archivo .py y regresan el mismo programa anotado; la
# auditoria recibe el codigo como JSON y regresa un reporte JSON.

import time
import tracemalloc
from pathlib import PurePath
from typing import List, Optional

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel, Field

from complejidad import analizar
from complejidad.auditoria import auditar

router = APIRouter(prefix="/complejidad", tags=["Complejidad (Actividad 11)"])


async def leer_programa(archivo: UploadFile) -> str:
    """Lee el archivo subido y comprueba que sea un programa de Python valido."""
    contenido = await archivo.read()
    try:
        codigo = contenido.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="El archivo debe ser texto en UTF-8.")

    if not codigo.strip():
        raise HTTPException(status_code=400, detail="El archivo esta vacio.")

    # El analisis es linea por linea y se apoya en la sangria, asi que primero se
    # confirma que el programa sea Python sintacticamente correcto.
    try:
        compile(codigo, archivo.filename or "programa.py", "exec")
    except SyntaxError as error:
        raise HTTPException(
            status_code=400,
            detail=f"El archivo no es un programa de Python valido (linea {error.lineno}): {error.msg}",
        )
    return codigo


def archivo_anotado(codigo: str, nombre: str, modo: str, sufijo: str) -> Response:
    """Regresa el programa anotado como archivo descargable."""
    anotado = analizar(codigo, modo)
    base = PurePath(nombre or "programa.py").stem
    if not base.isascii():
        base = "programa"   # el encabezado HTTP solo admite ASCII
    return Response(
        content=anotado,
        media_type="text/x-python; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{base}_{sufijo}.py"'},
    )


@router.post("/peor-caso", summary="Complejidad en el peor caso (Big-O)")
async def complejidad_peor_caso(archivo: UploadFile = File(..., description="Programa en Python (.py)")):
    """Regresa el mismo programa con la complejidad Big-O de cada linea como comentario
    y un bloque final con la suma de las complejidades y la de mayor grado."""
    codigo = await leer_programa(archivo)
    return archivo_anotado(codigo, archivo.filename, "peor", "big_o")


@router.post("/mejor-caso", summary="Complejidad en el mejor caso (Big-Omega)")
async def complejidad_mejor_caso(archivo: UploadFile = File(..., description="Programa en Python (.py)")):
    """Regresa el mismo programa con la complejidad Big-Omega de cada linea como comentario
    y un bloque final con la suma de las complejidades y la de mayor grado."""
    codigo = await leer_programa(archivo)
    return archivo_anotado(codigo, archivo.filename, "mejor", "big_omega")


# ---------------------------------------------------------------------------
# Auditoria con ast
# ---------------------------------------------------------------------------

PROGRAMA_EJEMPLO = """def suma_de_productos(lista):
    total = 0
    for i in lista:
        for j in lista:
            total += i * j
    return total


def mitades(n):
    pasos = 0
    while n > 1:
        n //= 2
        pasos += 1
    return pasos
"""


class SolicitudAuditoria(BaseModel):
    codigo: str = Field(..., min_length=1, max_length=50_000, description="Programa en Python",
                        examples=[PROGRAMA_EJEMPLO])


class BucleAuditado(BaseModel):
    linea: int
    tipo: str = Field(..., description="for, while o comprension")
    encabezado: str
    funcion: Optional[str] = Field(None, description="Funcion que lo contiene (null = nivel del modulo)")
    profundidad: int = Field(..., description="1 = no esta dentro de otro ciclo")
    factor: str = Field(..., description="Lo que aporta este ciclo")
    acumulada: str = Field(..., description="Producto de los factores de los ciclos que lo encierran")
    razon: str


class FuncionAuditada(BaseModel):
    nombre: str
    linea: int
    recursiva: bool
    profundidad_maxima: int
    complejidad: str


class ResultadoAuditoria(BaseModel):
    nodos_ast: int = Field(..., description="Nodos del arbol de sintaxis abstracta")
    funciones: List[FuncionAuditada]
    bucles: List[BucleAuditado]
    profundidad_maxima: int
    complejidad_estimada: str = Field(..., description="La mayor complejidad acumulada del programa")
    tiempo_ms: float = Field(..., description="Tiempo del analisis (perf_counter)")
    memoria_kb: float = Field(..., description="Pico de memoria del analisis (tracemalloc)")


@router.post("/auditoria", response_model=ResultadoAuditoria,
             summary="Auditoria estatica de bucles anidados (modulo ast)")
def auditoria(solicitud: SolicitudAuditoria):
    """Convierte el programa en un arbol de sintaxis con ast.parse y recorre sus ciclos:
    profundidad de anidamiento, factor de cada ciclo y complejidad acumulada."""
    inicio = time.perf_counter()
    try:
        reporte = auditar(solicitud.codigo)
    except SyntaxError as error:
        raise HTTPException(status_code=400,
                            detail=f"El codigo no es Python valido (linea {error.lineno}): {error.msg}")
    tiempo_ms = (time.perf_counter() - inicio) * 1000
    tracemalloc.start()
    auditar(solicitud.codigo)
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return ResultadoAuditoria(**reporte, tiempo_ms=round(tiempo_ms, 4), memoria_kb=round(pico / 1024, 2))
