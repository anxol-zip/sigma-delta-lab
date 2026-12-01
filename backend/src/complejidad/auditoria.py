# Sigma&Delta Lab - auditoria estatica de bucles con el modulo ast
#
# El analizador de la Actividad 11 (escaner.py, arbol.py, analizador.py) anota el programa
# linea por linea leyendo el texto. Esta auditoria hace el analisis SINTACTICO real: el
# programa se convierte en un arbol de sintaxis abstracta con ast.parse y se recorre con
# un ast.NodeVisitor. En cada nodo de ciclo (for, while, comprension) se sabe exactamente
# dentro de que otros ciclos esta, asi que la profundidad de anidamiento no depende de la
# sangria ni de como este escrito el texto.
#
# Cada ciclo aporta un factor:
#   - for sobre range(constante)            -> O(1)   (no depende de la entrada)
#   - while que divide o multiplica su       -> O(log n)
#     variable (x //= 2, x *= 2, x >>= 1...)
#   - cualquier otro for / while / comprension -> O(n)
# La complejidad de un ciclo anidado es el producto de los factores de su cadena de
# ciclos, y la del programa (o funcion) es la mayor de todas. Una funcion que se llama a
# si misma se marca como recursiva: su costo depende de la recurrencia y no se estima aqui.

import ast

DIVISORES = (ast.FloorDiv, ast.Div, ast.RShift, ast.Mult, ast.LShift)


def notacion(factor):
    """(exponente de n, exponente de log n) -> texto Big-O."""
    n, lg = factor
    partes = []
    if n == 1:
        partes.append("n")
    elif n > 1:
        partes.append(f"n^{n}")
    if lg == 1:
        partes.append("log n")
    elif lg > 1:
        partes.append(f"(log n)^{lg}")
    return "O(" + (" ".join(partes) if partes else "1") + ")"


def es_constante(node):
    return isinstance(node, ast.Constant) and isinstance(node.value, int)


def factor_for(node):
    """for x in range(5) no crece con la entrada; cualquier otro iterable si."""
    it = node.iter
    if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == "range" \
            and it.args and all(es_constante(a) for a in it.args):
        return (0, 0), "range con limites constantes: no crece con la entrada"
    return (1, 0), "recorre un iterable que crece con la entrada"


def factor_while(node):
    """Un while que divide o multiplica la variable de su condicion da log n vueltas."""
    variables = {n.id for n in ast.walk(node.test) if isinstance(n, ast.Name)}
    for hijo in ast.walk(node):
        if isinstance(hijo, ast.AugAssign) and isinstance(hijo.op, DIVISORES) \
                and isinstance(hijo.target, ast.Name) and hijo.target.id in variables:
            return (0, 1), f"la variable '{hijo.target.id}' se divide o multiplica en cada vuelta"
    return (1, 0), "la condicion depende de la entrada"


class Auditor(ast.NodeVisitor):
    def __init__(self):
        self.pila = []          # factores de los ciclos que encierran al nodo actual
        self.funcion = None     # funcion en la que estamos (None = nivel del modulo)
        self.bucles = []
        self.funciones = {}

    def acumulado(self, factor):
        n = sum(f[0] for f in self.pila) + factor[0]
        lg = sum(f[1] for f in self.pila) + factor[1]
        return (n, lg)

    def registrar(self, linea, tipo, encabezado, factor, razon):
        total = self.acumulado(factor)
        self.bucles.append({
            "linea": linea,
            "tipo": tipo,
            "encabezado": encabezado,
            "funcion": self.funcion,
            "profundidad": len(self.pila) + 1,
            "factor": notacion(factor),
            "acumulada": notacion(total),
            "razon": razon,
            "_total": total,
        })

    def visitar_ciclo(self, node, tipo, encabezado, factor, razon):
        self.registrar(node.lineno, tipo, encabezado, factor, razon)
        self.pila.append(factor)
        self.generic_visit(node)
        self.pila.pop()

    def visitar_for(self, node):
        factor, razon = factor_for(node)
        encabezado = f"for {ast.unparse(node.target)} in {ast.unparse(node.iter)}"
        self.visitar_ciclo(node, "for", encabezado, factor, razon)

    def visit_For(self, node):
        self.visitar_for(node)

    def visit_AsyncFor(self, node):
        self.visitar_for(node)

    def visit_While(self, node):
        factor, razon = factor_while(node)
        self.visitar_ciclo(node, "while", f"while {ast.unparse(node.test)}", factor, razon)

    def visitar_comprension(self, node):
        # cada "for" dentro de la comprension es un ciclo anidado en el anterior
        agregados = 0
        for generador in node.generators:
            factor, razon = factor_for(generador)
            encabezado = f"[... for {ast.unparse(generador.target)} in {ast.unparse(generador.iter)}]"
            self.registrar(node.lineno, "comprension", encabezado, factor, razon)
            self.pila.append(factor)
            agregados += 1
        self.generic_visit(node)
        del self.pila[len(self.pila) - agregados:]

    def visit_ListComp(self, node):
        self.visitar_comprension(node)

    def visit_SetComp(self, node):
        self.visitar_comprension(node)

    def visit_DictComp(self, node):
        self.visitar_comprension(node)

    def visit_GeneratorExp(self, node):
        self.visitar_comprension(node)

    def visitar_funcion(self, node):
        anterior, pila_anterior = self.funcion, self.pila
        self.funcion, self.pila = node.name, []      # el cuerpo de una funcion empieza sin ciclos
        llamadas = {n.func.id for n in ast.walk(node)
                    if isinstance(n, ast.Call) and isinstance(n.func, ast.Name)}
        self.funciones[node.name] = {"nombre": node.name, "linea": node.lineno,
                                     "recursiva": node.name in llamadas}
        self.generic_visit(node)
        self.funcion, self.pila = anterior, pila_anterior

    def visit_FunctionDef(self, node):
        self.visitar_funcion(node)

    def visit_AsyncFunctionDef(self, node):
        self.visitar_funcion(node)


def mayor(totales):
    return max(totales, default=(0, 0))


def auditar(codigo):
    """Regresa el reporte de la auditoria. Lanza SyntaxError si el codigo no es Python valido."""
    arbol = ast.parse(codigo)
    auditor = Auditor()
    auditor.visit(arbol)

    for f in auditor.funciones.values():
        propios = [b for b in auditor.bucles if b["funcion"] == f["nombre"]]
        f["profundidad_maxima"] = max((b["profundidad"] for b in propios), default=0)
        complejidad = notacion(mayor(b["_total"] for b in propios))
        f["complejidad"] = f"{complejidad} por llamada (recursiva: depende de la recurrencia)" \
            if f["recursiva"] else complejidad

    total = mayor(b["_total"] for b in auditor.bucles)
    for b in auditor.bucles:
        del b["_total"]
    return {
        "nodos_ast": sum(1 for _ in ast.walk(arbol)),
        "funciones": list(auditor.funciones.values()),
        "bucles": auditor.bucles,
        "profundidad_maxima": max((b["profundidad"] for b in auditor.bucles), default=0),
        "complejidad_estimada": notacion(total),
    }
