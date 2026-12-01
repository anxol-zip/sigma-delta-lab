# Actividad 15 - Lenguajes de Computacion (reutilizada en Sigma&Delta Lab)
# Angel Rugerio Jimenez  #201720
#
# Problema del corte de varillas (Rod Cutting). Dada una varilla de n pulgadas y una
# tabla de precios p[i] por longitud i, se busca el ingreso maximo cortandola (o no).
#
#   - recursivo:  prueba todos los primeros cortes y vuelve a resolver el resto desde
#                 cero. Repite subproblemas: O(2^n).
#   - tabulacion: llena r[0..n] de abajo hacia arriba usando lo ya calculado: O(n^2).
#                 s[j] guarda el primer corte optimo de la longitud j, para reconstruir
#                 la lista exacta de cortes.
#
# Mismo codigo de la actividad; lo unico nuevo es que el recursivo cuenta sus llamadas
# para poder mostrar cuanto trabajo repite.


def precio(p, i):
    return p[i] if i < len(p) else 0


def cut_rod(p, n, contador):
    """Recursivo puro. contador[0] acumula el numero de llamadas."""
    contador[0] += 1
    if n == 0:
        return 0
    q = -1
    for i in range(1, n + 1):
        q = max(q, precio(p, i) + cut_rod(p, n - i, contador))
    return q


def reconstruir_cortes(s, n):
    """Sigue s (primer corte optimo de cada longitud) para obtener la lista de cortes."""
    cortes = []
    while n > 0:
        cortes.append(s[n])
        n = n - s[n]
    return cortes


def cut_rod_bottom_up_cortes(p, n):
    """Tabulacion. Regresa (ingreso maximo, cortes, tabla r, tabla s, operaciones)."""
    r = [0] * (n + 1)
    s = [0] * (n + 1)
    operaciones = 0
    for j in range(1, n + 1):
        q = -1
        for i in range(1, j + 1):
            operaciones += 1
            if precio(p, i) + r[j - i] > q:
                q = precio(p, i) + r[j - i]
                s[j] = i
        r[j] = q
    return r[n], reconstruir_cortes(s, n), r, s, operaciones
