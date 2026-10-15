# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Cuerpo de las solicitudes de /lenguajes. Es el modelo Lenguaje de la Actividad 3: cada
# endpoint usa solo los campos que necesita (L y M, o L con sigma y k).

from typing import List

from pydantic import BaseModel, Field


class Lenguaje(BaseModel):
    L: List[str] = Field(default_factory=list, description='Lenguaje L. La cadena vacia λ se escribe "".')
    M: List[str] = Field(default_factory=list, description="Lenguaje M (union, interseccion, diferencia, concatenacion).")
    sigma: List[str] = Field(default_factory=list, description="Alfabeto Σ (complemento).")
    k: int = Field(0, ge=0, description="Longitud maxima (complemento) o numero de iteraciones (Kleene).")
