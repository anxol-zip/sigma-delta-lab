// Textos del módulo «Dinámica y azar»: corte de varillas (programación dinámica) y
// algoritmos probabilistas (Monte Carlo vs Las Vegas).
export const azar = {
  titulo: 'Dinámica y azar',
  aprender: 'Compara una solución que recuerda lo ya calculado contra una que lo repite todo, y dos algoritmos que usan el azar de forma distinta.',
  uso: 'Una tienda decide cómo cortar material para ganar más; un banco revisa si un número enorme es primo para cifrar mensajes.',
  pasos: ['En varillas, deja n = 15 y pulsa Calcular cortes.', 'Pulsa Ver crecimiento para comparar recursivo y tabulación.', 'En azar, pulsa Correr benchmark y mira la gráfica de error contra k.'],
  varillas: 'Tienes una varilla de n pulgadas y una lista de precios por largo. ¿Cómo cortarla para ganar lo más posible? La recursión prueba todo desde cero cada vez (O(2ⁿ)); la tabulación llena una tabla de abajo hacia arriba y reutiliza cada resultado (O(n²)).',
  precios: 'Precios por largo, separados por coma: el primero es el largo 1. Los de la clase: 1, 5, 8, 9, 10, 17, 17, 20, 24, 30.',
  crecimiento: 'Se corre la misma varilla con n = 5, 10, 15 y 20. Las llamadas del recursivo se duplican con cada pulgada; las operaciones de la tabulación crecen mucho más despacio.',
  probabilistas: 'Monte Carlo (Miller-Rabin) siempre tarda lo mismo, pero puede equivocarse al decir «primo»; con más rondas k el error baja como 4⁻ᵏ. Las Vegas (Quicksort aleatorizado) nunca se equivoca: lo que cambia de una corrida a otra es el tiempo.',
  errorK: 'Se prueba Miller-Rabin sobre los números compuestos que más lo engañan. El error medido (empírico) sigue al teórico y queda debajo de la cota 4⁻ᵏ.',
  millerRabin: 'Escribe números separados por coma. Con k = 1 es fácil ver un error: 1891 es compuesto (31 × 61), pero a veces pasa la prueba.',
  quicksort: 'Se ordena el mismo arreglo varias veces. Siempre queda bien ordenado; las comparaciones y el tiempo cambian porque los pivotes salen al azar.',
}

export const explicarVarilla = (d) =>
  `Con n = ${d.n}, el ingreso máximo es ${d.ingreso_maximo} cortando en ${d.cortes.join(' + ')}. `
  + (d.recursivo
    ? `La recursión hizo ${d.recursivo.operaciones.toLocaleString('es-MX')} llamadas y la tabulación ${d.tabulacion.operaciones.toLocaleString('es-MX')} operaciones: ${d.aceleracion}× más rápida.`
    : d.nota ?? '')

export const explicarBenchmark = (d) => {
  const lineas = []
  const tamanos = [...new Set(d.tiempo_vs_n.map((f) => f.n))]
  for (const n of tamanos) {
    const [mc, lv] = d.tiempo_vs_n.filter((f) => f.n === n)
    lineas.push(`Con N = ${n.toLocaleString('es-MX')}: Miller-Rabin tardó ${mc.tiempo_medio_ms} ms (error ${mc.error_pct} %) y Quicksort ${lv.tiempo_medio_ms} ± ${lv.tiempo_desv_ms} ms (error ${lv.error_pct} %).`)
  }
  const k1 = d.error_vs_k[0]
  lineas.push(`Con k = ${k1.k}, Miller-Rabin se equivocó en ${k1.error_empirico_pct} % de los compuestos difíciles (cota ${k1.cota_pct} %).`)
  return lineas
}
