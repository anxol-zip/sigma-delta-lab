# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Operaciones sobre cadenas y lenguajes. Las Actividades 3 y 4 hacian casi lo mismo con
# rutas un poco distintas; aqui se juntan en un solo modulo, sin endpoints repetidos:
#   operaciones.py  las operaciones en si (funciones puras, sin FastAPI)
#   esquemas.py     el cuerpo de las solicitudes de /lenguajes (Pydantic)
#   ejemplos.py     el ejercicio de la Actividad 3 como ejemplos de /docs
#   rutas.py        GET /cadenas/..., POST /lenguajes/...
