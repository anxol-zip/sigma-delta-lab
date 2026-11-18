export const logistica = {
  aprender: 'Compara distintas formas de ir de un lugar a otro y de repartir pedidos visitando todos los lugares.',
  uso: 'Un GPS busca caminos; un servicio de reparto busca cómo visitar sus entregas y volver al inicio.',
  pasos: ['Deja el mapa de ejemplo y los lugares de origen y destino.', 'Pulsa Comparar los 5 algoritmos como primera acción.', 'Lee la tabla y pulsa Ver en el grafo para explorar una ruta.'],
  comparacion: 'Los primeros tres buscan un camino entre origen y destino. Los dos viajeros buscan visitar todos los lugares y volver: sus costos resuelven problemas distintos y no deben compararse como si fueran la misma tarea.',
  gps: 'Como en un GPS, g(n) es el costo que ya recorriste; h(n), lo que estimas que falta; f(n) es la suma. Greedy elige por h(n) y A* por f(n). La estimación puede equivocarse.',
  viajero: 'El agente viajero intenta visitar todos los lugares y regresar al origen gastando lo menos posible. El exacto busca el óptimo; el voraz elige el siguiente vecino más barato y puede perderlo.',
  mapa: 'Mapa de ejemplo inspirado en Puebla; las conexiones y sus costos son ficticios, no distancias ni indicaciones de viaje.',
  leyenda: 'Los círculos son lugares y las líneas son conexiones; el número de cada línea es su costo. Azul: origen. Rojo: destino y ruta, también marcada con línea gruesa. Los números pequeños indican el orden de visita cuando el cálculo lo reporta.',
}
export const lugaresPuebla = { A: 'Ibero', B: 'Angelópolis', C: 'La Paz', D: 'Atlixcáyotl', E: 'Centro', F: 'Estrella', G: 'Cholula', H: 'Analco', I: 'Zavaleta', J: 'Catedral' }
export const explicarRuta = (r, nombre = (n) => n) => r.solucion
  ? `${r.algoritmo} encontró ${r.ruta.map(nombre).join(' → ')} con costo ${r.costo}. Reportó ${r.nodos} nodos visitados o recorridos.`
  : `${r.algoritmo} no encontró una solución con este grafo y los límites elegidos. Eso no demuestra que no exista otra ruta.`
