export const logistica = {
  titulo: 'Path Finder',
  aprender: 'Compara distintas formas de ir de un lugar a otro y de repartir pedidos visitando todos los lugares.',
  uso: 'Un GPS busca caminos; un servicio de reparto busca cómo visitar sus entregas y volver al inicio.',
  pasos: ['Deja el mapa de ejemplo y los lugares de origen y destino.', 'Pulsa Comparar los 7 algoritmos como primera acción.', 'Lee la tabla y pulsa Ver en el grafo para explorar una ruta.'],
  comparacion: 'Greedy, A*, BFS, DFS y Dijkstra buscan un camino entre origen y destino. Los dos viajeros buscan visitar todos los lugares y volver: sus costos resuelven problemas distintos y no deben compararse como si fueran la misma tarea.',
  gps: 'Como en un GPS, g(n) es el costo que ya recorriste; h(n), lo que estimas que falta; f(n) es la suma. Greedy elige por h(n) y A* por f(n). La estimación puede equivocarse.',
  viajero: 'El agente viajero intenta visitar todos los lugares y regresar al origen gastando lo menos posible. El exacto busca el óptimo; el voraz elige el siguiente vecino más barato y puede perderlo.',
  mapa: 'Mapa de ejemplo inspirado en Puebla; las conexiones y sus costos son ficticios, no distancias ni indicaciones de viaje.',
  limite: 'Cuántos lugares puede revisar Greedy o A* antes de rendirse. Vacío: el 80 % del mapa.',
  vacio: 'Aquí aparecerá la ruta. Pulsa «Comparar los 7 algoritmos» para empezar.',
  verGrafo: 'Ver en el grafo',
  resumen: 'Resumen de la comparación',
  viendo: 'En el grafo',
  leyenda: 'Los círculos son lugares y las líneas son conexiones; el número de cada línea es su costo. Cian: origen. Magenta: destino. La ruta encontrada se marca en lima y con línea gruesa. Los círculos ámbar con número indican el orden de visita cuando el cálculo lo reporta.',
}
export const lugaresPuebla = { A: 'Ibero', B: 'Angelópolis', C: 'La Paz', D: 'Atlixcáyotl', E: 'Centro', F: 'Estrella', G: 'Cholula', H: 'Analco', I: 'Zavaleta', J: 'Catedral' }
export const explicarRuta = (r, nombre = (n) => n) => r.solucion
  ? `${r.algoritmo} encontró ${r.ruta.map(nombre).join(' → ')} con costo ${r.costo}. Reportó ${r.nodos} nodos visitados o recorridos.`
  : `${r.algoritmo} no encontró una solución con este grafo y los límites elegidos. Eso no demuestra que no exista otra ruta.`

// Una línea por algoritmo, debajo de su opción: qué hace, sin fórmulas.
export const descripcionAlgoritmo = {
  greedy: 'Va siempre hacia el lugar que parece más cerca de la meta. Rápido, pero puede pagar de más.',
  star: 'Suma lo que ya recorrió y lo que estima que falta. Encuentra la ruta más barata si la estimación no exagera.',
  dijkstra: 'Revisa los caminos del más barato al más caro. Siempre encuentra la ruta más barata.',
  tsp: 'Prueba todos los recorridos posibles que visitan cada lugar y regresan. Exacto, pero muy lento al crecer el mapa.',
  'tsp-voraz': 'Desde cada lugar va al vecino más barato que no ha visitado. Rápido, pero no siempre el mejor.',
  bfs: 'Búsqueda ciega por niveles: revisa primero todos los vecinos. Encuentra la ruta con menos tramos, no la más barata.',
  dfs: 'Búsqueda ciega a fondo: sigue un camino hasta el final antes de regresar. Encuentra una ruta, no necesariamente la mejor.',
}

const CAMINO = ['greedy', 'star', 'bfs', 'dfs', 'dijkstra']
// Resumen de "Comparar los 7" en dos o tres frases, armado solo con lo que respondió el API.
export const resumirComparacion = (filas, nombre, mapaEjemplo) => {
  const frases = []
  const camino = filas.filter((f) => !f.error && f.solucion && CAMINO.includes(f.id))
  if (camino.length) {
    const minimo = Math.min(...camino.map((f) => f.costo))
    const mejores = camino.filter((f) => f.costo === minimo)
    const otros = camino.filter((f) => f.costo !== minimo)
    frases.push(`Ruta más barata: ${mejores[0].ruta.map(nombre).join(' → ')}, con costo ${minimo} (la encontró ${mejores.map((f) => f.algoritmo).join(' y ')}).`)
    for (const f of otros) frases.push(`${f.algoritmo} revisó ${f.nodos} lugares y su ruta costó ${f.costo}: ${f.costo - minimo} más.`)
  }
  const exacto = filas.find((f) => f.id === 'tsp' && !f.error && f.solucion)
  const voraz = filas.find((f) => f.id === 'tsp-voraz' && !f.error && f.solucion)
  if (exacto && voraz) {
    frases.push(voraz.costo === exacto.costo
      ? `En el recorrido completo, el viajero voraz encontró el mismo costo que el exacto (${exacto.costo}) revisando ${voraz.nodos} lugares en vez de ${exacto.nodos}.`
      : `En el recorrido completo, el viajero voraz costó ${voraz.costo} y el exacto ${exacto.costo}; el exacto revisó ${exacto.nodos} lugares y el voraz ${voraz.nodos}.`)
  } else if (!exacto && !voraz) {
    frases.push(`Ningún viajero encontró un recorrido que visite todos los lugares y regrese al origen en este mapa.${mapaEjemplo ? ' Prueba «Crear un mapa de prueba»: ahí las conexiones van en ambos sentidos.' : ''}`)
  }
  return frases
}
