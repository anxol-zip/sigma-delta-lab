export const desempeno = {
  titulo: 'Big-O',
  aprender: 'Observa cuánto tiempo y memoria necesitan distintos métodos al aumentar los lugares del mapa.',
  uso: 'Esto ayuda a elegir un método que siga siendo útil cuando crecen los pedidos o los datos.',
  pasos: ['Empieza seleccionando 5 nodos y pulsa Ejecutar comparativa.', 'Prueba un tamaño mayor y observa las barras y los valores.', 'En el programa de ejemplo, compara peor y mejor caso.'],
  comparativa: 'Se genera un mapa por tamaño y se ejecutan los siete métodos sobre él. La misma semilla permite repetir el mapa. Los tiempos pueden variar entre ejecuciones.',
  clases: 'Comprobar una solución puede ser fácil aunque encontrarla resulte difícil: como revisar un rompecabezas terminado frente a resolverlo. P agrupa problemas que se resuelven en un tiempo que crece como una potencia fija del tamaño de la entrada; NP, preguntas de sí o no cuyas respuestas afirmativas se pueden comprobar en ese tipo de tiempo. No se sabe si P = NP. Encontrar la mejor ruta del viajero es NP-difícil.',
  escala: 'La escala logarítmica comprime las diferencias grandes para que se vean las barras pequeñas. Aquí se usa log10(1 + valor), que también permite mostrar ceros; el número junto a cada barra conserva el valor real.',
  espera: 'Con 15 lugares, esto puede tardar unos segundos. Espera a que termine antes de empezar otra comparación.',
  complejidad: 'En una búsqueda, el mejor caso ocurre si encuentras lo que buscas al principio; el peor, si debes revisar todo. Big-O expresa una cota superior y Big-Ω una cota inferior. Aquí el analizador aplica esas cotas al peor o mejor caso del código. Es una estimación estática: no ejecuta el programa.',
  sinResultado: 'Elige peor o mejor caso para ver la complejidad de cada línea.',
  auditoria: 'La auditoría convierte el programa en un árbol de sintaxis (módulo ast de Python) y recorre sus ciclos: sabe exactamente qué ciclo está dentro de cuál. Cada ciclo aporta O(n), O(log n) si divide su variable, u O(1) si su rango es constante; los anidados se multiplican.',
  explicarAuditoria: (r) => r.bucles.length
    ? `Se encontraron ${r.bucles.length} ciclos y el anidamiento más profundo tiene ${r.profundidad_maxima} nivel(es), así que el programa completo es ${r.complejidad_estimada} en el peor caso estimado.`
    : 'El programa no tiene ciclos: su trabajo no crece con la entrada (O(1)), salvo que use recursión.',
  queEsPNP: '¿Qué son P, NP y NP-difícil?',
  queEsEscala: '¿Qué es la escala logarítmica?',
  alcance: 'Los cinco métodos de camino y los dos viajeros resuelven tareas distintas. Las mediciones muestran esta ejecución; no prueban por sí solas una clase de complejidad.',
}

// Resumen de la comparativa: una línea por tamaño en lugar de un párrafo con 15 datos.
// Solo usa lo que regresó el API; nombre(f) da el nombre corto del algoritmo.
export const resumirComparativa = (filas, nombre) => {
  const tamanos = [...new Set(filas.map((f) => f.n))]
  return tamanos.map((n) => {
    const deN = filas.filter((f) => f.n === n && !f.error)
    if (!deN.length) return `Con ${n} lugares no se completó ningún cálculo.`
    const rapido = deN.reduce((a, b) => (b.tiempo_ms < a.tiempo_ms ? b : a))
    const lento = deN.reduce((a, b) => (b.tiempo_ms > a.tiempo_ms ? b : a))
    const exacto = deN.find((f) => f.id === 'tsp')
    const fallas = filas.filter((f) => f.n === n && f.error).length
    return `Con ${n} lugares: el más rápido fue ${nombre(rapido)} (${rapido.tiempo_ms} ms) y el más lento ${nombre(lento)} (${lento.tiempo_ms} ms).`
      + (exacto ? ` El viajero exacto revisó ${exacto.nodos.toLocaleString('es-MX')} opciones.` : '')
      + (fallas ? ` ${fallas} cálculo(s) no se completaron; revisa la tabla.` : '')
  })
}
