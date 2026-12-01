// Reto Integrador - Lenguajes de Computacion · Checkpoint 2
//
// Los siete algoritmos sobre grafos del backend y como llamarlos. Lo usan los
// apartados 2 (Logistica) y 3 (Performance).
//
// Problema que resuelve: los algoritmos vienen de dos actividades distintas y sus
// endpoints responden con esquemas distintos:
//   - /search/*  (Actividad 12) -> ResultadoBusqueda: nodos_visitados, "T(n)", "S(n)", orden_visita
//   - /grafos/*  (Actividad 13) -> ResultadoGrafo:    nodos_recorridos, tiempo_ms, memoria_kb, clase
// normalizar() convierte las dos respuestas a UN solo formato, para que las tarjetas,
// la tabla comparativa y las graficas no tengan que preguntar de que actividad vino.

import { enviar } from './api'

// Grafo de la Actividad 12, copiado de GRAFO_EJEMPLO en backend/src/busqueda/esquemas.py.
// Es dirigido (A -> B no implica B -> A) y va de A hasta J.
// Formato lista de adyacencia: nodo -> [[vecino, peso], ...]
export const GRAFO_A12 = {
  A: [['B', 15], ['C', 22], ['D', 10]], B: [['E', 35], ['F', 18]],
  C: [['E', 20], ['G', 45]], D: [['F', 28], ['G', 30]],
  E: [['H', 12], ['I', 25]], F: [['H', 40], ['I', 15]],
  G: [['I', 10], ['J', 50]], H: [['J', 14]], I: [['J', 8]], J: [],
}

// destino:  el algoritmo necesita un nodo destino (camino mas corto). El agente
//           viajero no: sale del origen, visita todos y regresa al origen.
// busqueda: es de la Actividad 12 (acepta limite_nodos y responde con otro esquema)
export const ALGORITMOS = [
  { id: 'greedy', nombre: 'Greedy Best-First', actividad: 'A12', ruta: '/search/greedy', destino: true, busqueda: true },
  { id: 'star', nombre: 'A*', actividad: 'A12', ruta: '/search/star', destino: true, busqueda: true },
  { id: 'bfs', nombre: 'BFS (anchura)', actividad: 'PI', ruta: '/search/bfs', destino: true, busqueda: true, ciega: true },
  { id: 'dfs', nombre: 'DFS (profundidad)', actividad: 'PI', ruta: '/search/dfs', destino: true, busqueda: true, ciega: true },
  { id: 'dijkstra', nombre: 'Dijkstra', actividad: 'A13', ruta: '/grafos/dijkstra', destino: true },
  { id: 'tsp', nombre: 'Agente viajero exacto', actividad: 'A13', ruta: '/grafos/tsp', destino: false },
  { id: 'tsp-voraz', nombre: 'Agente viajero voraz', actividad: 'A13', ruta: '/grafos/tsp-voraz', destino: false },
]

export function porId(id) {
  return ALGORITMOS.find((a) => a.id === id)
}

// Arma el cuerpo que espera cada endpoint, lo llama y regresa el resultado normalizado.
// Solo se mandan los campos que el endpoint conoce:
//   todos:          grafo, origen
//   con destino:    + destino
//   de busqueda:    + limite_nodos (si va vacio, el backend usa el 80 % de los nodos)
export async function ejecutarAlgoritmo(algoritmo, { grafo, origen, destino, limiteNodos }) {
  const cuerpo = { grafo, origen }
  if (algoritmo.destino) cuerpo.destino = destino
  if (algoritmo.busqueda && limiteNodos) cuerpo.limite_nodos = Number(limiteNodos)
  const datos = await enviar(algoritmo.ruta, cuerpo)
  // "crudo" guarda la respuesta original para el desplegable "Ver respuesta JSON del API"
  return { ...normalizar(algoritmo, datos), crudo: datos }
}

// Formato comun: { id, algoritmo, clase, complejidad, solucion, ruta, costo, nodos,
//                  tiempo_ms, memoria (texto), memoria_kb (numero o null), orden, heuristica }
function normalizar(algoritmo, d) {
  if (algoritmo.busqueda) {
    // Actividad 12. Ojo: las llaves "T(n)" y "S(n)" llevan parentesis, por eso d['T(n)']
    return {
      id: algoritmo.id,
      algoritmo: d.algoritmo,
      clase: algoritmo.ciega ? 'Búsqueda ciega' : 'Búsqueda informada',
      complejidad: d['T(n)'].cota,
      solucion: d.solucion,
      ruta: d.ruta,
      costo: d.costo,
      nodos: d.nodos_visitados,
      tiempo_ms: d['T(n)'].tiempo_ms,
      // nodos guardados a la vez y, ademas, el pico en KB medido con tracemalloc
      memoria: `${d['S(n)'].max_nodos_en_memoria} nodos en memoria · ${d['S(n)'].memoria_kb ?? '—'} KB · ${d['S(n)'].cota}`,
      memoria_kb: d['S(n)'].memoria_kb ?? null,
      orden: d.orden_visita,
      heuristica: d.heuristica,
    }
  }
  // Actividad 13
  return {
    id: algoritmo.id,
    algoritmo: d.algoritmo,
    clase: d.clase,
    complejidad: d.complejidad,
    solucion: d.solucion,
    ruta: d.ruta,
    costo: d.costo,
    nodos: d.nodos_recorridos,
    tiempo_ms: d.tiempo_ms,
    memoria: `${d.memoria_kb} KB (pico)`,
    memoria_kb: d.memoria_kb,
    orden: [],          // la A13 no reporta el orden de visita
    heuristica: null,
  }
}
