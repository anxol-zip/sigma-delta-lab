# Actividades 3 y 4 - Lenguajes de Computacion (reutilizadas en la Evaluacion 2)
# Angel Rugerio Jimenez  #201720
#
# Ejemplos precargados para la documentacion interactiva (/docs). Son los lenguajes del
# ejercicio de la Actividad 3: Σ = {a, b}, L = {λ, a, b}, M = {b, aa}.

SIGMA = ["a", "b"]
L = ["", "a", "b"]
M = ["b", "aa"]

EJEMPLOS_BINARIOS = {
    "L y M": {
        "summary": "L = {λ, a, b}, M = {b, aa}",
        "value": {"L": L, "M": M},
    },
    "M y L": {
        "summary": "L = {b, aa}, M = {λ, a, b} (operandos invertidos)",
        "value": {"L": M, "M": L},
    },
    "M y M": {
        "summary": "L = M = {b, aa} (con /lenguajes/concatenar da M^2)",
        "value": {"L": M, "M": M},
    },
}

EJEMPLOS_COMPLEMENTO = {
    "L sobre Σ^{≤2}": {
        "summary": "L = {λ, a, b}, Σ = {a, b}, k = 2",
        "value": {"L": L, "sigma": SIGMA, "k": 2},
    },
}

EJEMPLOS_KLEENE = {
    "L*": {
        "summary": "L = {λ, a, b}, k = 3 iteraciones",
        "value": {"L": L, "k": 3},
    },
    "M*": {
        "summary": "L = {b, aa}, k = 3 iteraciones",
        "value": {"L": M, "k": 3},
    },
}
