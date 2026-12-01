# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Cuerpo de las solicitudes de /lenguajes. Es el modelo Lenguaje de la Actividad 3: cada
# endpoint usa solo los campos que necesita (L y M, o L con sigma y k).
# Tambien los modelos de salida, para que cada respuesta tenga un esquema en /docs.

from typing import List

from pydantic import BaseModel, Field

# Tope de cadenas que puede generar el complemento o Kleene: sin el, |Σ|^k o |L|^k
# pueden crecer tanto que el servidor se quede sin memoria.
MAX_CADENAS_GENERADAS = 200_000


class Lenguaje(BaseModel):
    L: List[str] = Field(default_factory=list, max_length=500, description='Lenguaje L. La cadena vacia λ se escribe "".')
    M: List[str] = Field(default_factory=list, max_length=500, description="Lenguaje M (union, interseccion, diferencia, concatenacion).")
    sigma: List[str] = Field(default_factory=list, max_length=50, description="Alfabeto Σ (complemento).")
    k: int = Field(0, ge=0, le=20, description="Longitud maxima (complemento) o numero de iteraciones (Kleene).")


class ResultadoCadena(BaseModel):
    resultado: str


class ResultadoUnionCadenas(BaseModel):
    resultado: List[str]


class ResultadoBinario(BaseModel):
    operacion: str
    L: List[str]
    M: List[str]
    resultado: List[str]


class ResultadoComplemento(BaseModel):
    operacion: str
    L: List[str]
    sigma: List[str]
    k: int
    resultado: List[str]


class ResultadoKleene(BaseModel):
    operacion: str
    L: List[str]
    k: int
    resultado: List[str]
