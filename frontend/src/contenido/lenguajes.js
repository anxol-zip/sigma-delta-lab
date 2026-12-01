export const lenguajes = {
  titulo: 'Autómatas',
  aprender: 'Une palabras como “hola” y “mundo”, compara grupos de palabras y prueba reglas que aceptan o rechazan textos.',
  uso: 'Estas ideas ayudan a validar una matrícula o reconocer patrones dentro de un texto.',
  pasos: ['En palabras, deja abc y ba y pulsa Pegar una tras otra.', 'En lenguajes, pulsa Calcular para juntar los grupos precargados.', 'En autómatas, carga un ejemplo, evalúa las palabras y avanza por el recorrido.'],
  lista: 'Separa las palabras con comas. λ representa una palabra sin ninguna letra; no es un espacio.',
  kleene: 'Repetir permite pegar cero o más palabras de L. Incluye λ porque repetir cero veces deja la palabra vacía. Aquí se limita a k repeticiones para evitar una lista infinita.',
  automata: 'Un autómata es una máquina de reglas: empieza en un estado y cambia al leer cada letra. Un AFD sigue un único camino. Un AFND puede seguir varios: acepta si al menos uno termina en un estado final. Una transición ε cambia de estado sin leer una letra.',
  tablaPrincipiante: 'Carga un ejemplo y observa las reglas en la tabla: cada fila es un estado y cada columna indica qué pasa al leer una letra. En modo técnico puedes editar las reglas.',
  tabla: 'Puedes editar las reglas en la tabla JSON. Cada fila es un estado y cada letra indica a qué estado ir. También puedes empezar con Cargar ejemplo.',
  complemento: 'Todas las que faltan: las palabras que se pueden escribir con el alfabeto, hasta k letras, y que no están en L.',
  etiquetaK: { complemento: 'Largo máximo k (letras)', kleene: 'Repeticiones máximas k' },
  etiquetaSigma: 'Alfabeto Σ: letras permitidas (ej. a, b)',
  desactualizado: 'Cambiaste el autómata o las palabras después de evaluar: estos resultados son de la versión anterior. Pulsa «Evaluar cadenas» otra vez.',
  pasoAPaso: 'Paso a paso',
  regex: 'Escribe un patrón con letras y los operadores | (o), * (cero o más), + (una o más), ? (opcional) y paréntesis. El laboratorio arma primero un AFN-ε con el método de Thompson y luego lo convierte en un AFD con la construcción de subconjuntos.',
  regexResumen: (d) => `La expresión ${d.regex} se convirtió en un AFN-ε de ${d.estados_afn} estados y luego en un AFD de ${d.estados_afd} estados. Cada estado del AFD agrupa los estados del AFN-ε a los que se puede llegar con la misma palabra.`,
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
export const recorridoAutomata = {
  leyenda: '→ estado inicial · doble círculo: estado final · círculo grueso: estado activo. Las flechas indican qué letra cambia el estado; ε no lee ninguna.',
  inicioBoton: 'Al inicio',
  finalBoton: 'Al final',
  paso: (paso, total) => `Paso ${paso} de ${total} registrados.`,
  inicio: (activos) => `Antes de leer: estados activos ${activos.join(', ') || 'ninguno'}.`,
  lectura: (actual) => `Leyó “${actual.simbolo}” y pasó de ${actual.origen.join(', ') || 'ninguno'} a ${actual.destino.join(', ') || 'ningún estado'}.`,
  veredicto: (r) => `“${r.cadena}” se ${r.aceptada ? 'aceptó' : 'rechazó'}. ${r.motivo}`,
  detalle: (datos, r, cantidad) => `Se registraron ${cantidad} pasos de lectura. ${datos.tipo === 'AFD' ? `Estado final reportado: ${r.estado_final_alcanzado ?? 'lectura detenida antes de terminar'}.` : `Estados alcanzables al terminar: ${r.configuracion_final.join(', ') || 'ninguno'}.`}`,
}
