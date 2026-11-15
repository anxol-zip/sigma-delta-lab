export const lenguajes = {
  aprender: 'Une palabras como “hola” y “mundo”, compara grupos de palabras y prueba reglas que aceptan o rechazan textos.',
  uso: 'Estas ideas ayudan a validar una matrícula o reconocer patrones dentro de un texto.',
  pasos: ['En palabras, deja abc y ba y pulsa Pegar una tras otra.', 'En lenguajes, pulsa Calcular para juntar los grupos precargados.', 'En autómatas, carga un ejemplo, evalúa las palabras y avanza por el recorrido.'],
  lista: 'Separa las palabras con comas. λ representa una palabra sin ninguna letra; no es un espacio.',
  kleene: 'Repetir permite pegar cero o más palabras de L. Incluye λ porque repetir cero veces deja la palabra vacía. Aquí se limita a k repeticiones para evitar una lista infinita.',
  automata: 'Un autómata es una máquina de reglas: empieza en un estado y cambia al leer cada letra. Un AFD sigue un único camino. Un AFND puede seguir varios: acepta si al menos uno termina en un estado final. Una transición ε cambia de estado sin leer una letra.',
  tabla: 'Puedes editar las reglas en la tabla JSON. Cada fila es un estado y cada letra indica a qué estado ir. También puedes empezar con Cargar ejemplo.',
  errorCadena: 'Escribe al menos una letra en x y, si vas a juntar dos palabras, también en y.',
  errorTabla: 'Revisa la tabla: cada estado debe tener un objeto de símbolos y destinos. Carga un ejemplo para ver el formato.',
}
export const nombresLenguaje = { union: 'Juntar', interseccion: 'Lo que tienen en común', diferencia: 'Quitar las de M', concatenar: 'Pegar una tras otra', complemento: 'Todas las que faltan', kleene: 'Repetir' }
export const explicarLenguaje = (op, cantidad) => ({
  union: `La unión junta las palabras de ambos grupos sin repetir: quedaron ${cantidad}.`,
  interseccion: `Se conservaron las palabras presentes en los dos grupos: quedaron ${cantidad}.`,
  diferencia: `Se quitaron de L las palabras que también estaban en M: quedaron ${cantidad}.`,
  concatenar: `Se pegó cada palabra de L con cada palabra de M, sin repetir resultados: quedaron ${cantidad}.`,
  complemento: `Dentro del alfabeto y la longitud máxima elegidos, se buscaron las palabras ausentes de L: quedaron ${cantidad}.`,
  kleene: `Se pegaron palabras de L hasta el límite elegido, incluyendo la palabra vacía: quedaron ${cantidad}.`,
}[op])
export const explicarCadena = (resultado) => Array.isArray(resultado)
  ? `Se reunieron las palabras sin repetir: quedaron ${resultado.length}.`
  : `La palabra obtenida es ${resultado === '' ? 'λ (sin letras)' : `“${resultado}”`}; tiene ${[...resultado].length} símbolos.`
