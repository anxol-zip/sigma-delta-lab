import { useId } from 'react'
// Dibuja un grafo ponderado (lista de adyacencia del API) en SVG, con los nodos en circulo.
// Resalta la ruta encontrada y, si se da, el orden en que el algoritmo visito los nodos.
// La ruta no se distingue solo por color: tambien va con linea mas gruesa y los nodos
// llevan su numero de visita (WCAG: el color no es la unica informacion).
//
// Props:
//   grafo    { A: [['B', 15], ...], ... }   el mismo formato que reciben los endpoints
//   ruta     ['A', 'B', 'F']                nodos de la solucion (vacia = sin resaltar)
//   orden    ['A', 'D', 'B', ...]           orden de visita (solo la Actividad 12 lo da)
//   origen, destino                         nodos que se pintan de cian y de magenta
//
// No hay estado: con las mismas props siempre dibuja lo mismo.

const LADO = 520         // el SVG mide 520 x 520 unidades (se escala al ancho del panel)
const RADIO_NODO = 18

// Reparte los nodos sobre un circulo, en el orden en que vienen (A, B, C, ...).
// angulo = 2π · i / n, empezando arriba (-π/2) y avanzando en sentido horario.
function posiciones(nodos) {
  const centro = LADO / 2
  const radio = centro - RADIO_NODO - 22   // margen para que los nodos no se corten
  const pos = {}
  nodos.forEach((nodo, i) => {
    const angulo = (2 * Math.PI * i) / nodos.length - Math.PI / 2
    pos[nodo] = { x: centro + radio * Math.cos(angulo), y: centro + radio * Math.sin(angulo) }
  })
  return pos
}

// Convierte la lista de adyacencia en una lista de lineas a dibujar.
// En un grafo no dirigido cada arista aparece dos veces (A->B y B->A); aqui se dibuja
// una sola vez. La llave "A|B" (con los nodos ordenados) identifica al par.
// Si la arista NO tiene regreso con el mismo peso, es dirigida y se dibuja con flecha
// (pasa en el grafo de la Actividad 12).
function aristas(grafo) {
  const lista = []
  const vistas = new Set()
  for (const [u, vecinos] of Object.entries(grafo)) {
    for (const [v, peso] of vecinos) {
      const llave = [u, v].sort().join('|')
      if (vistas.has(llave)) continue
      vistas.add(llave)
      const regreso = (grafo[v] || []).some(([x, p]) => x === u && p === peso)
      lista.push({ u, v, peso, dirigida: !regreso, llave })
    }
  }
  return lista
}

export default function Grafo({ etiquetas = {}, grafo, ruta = [], orden = [], origen, destino }) {
  const id = useId()
  if (!grafo || Object.keys(grafo).length === 0) return null

  const nodos = Object.keys(grafo)
  const pos = posiciones(nodos)
  const lista = aristas(grafo)

  // aristas de la ruta: cada par consecutivo (ruta[i], ruta[i+1]), con la misma llave "A|B"
  const enRuta = new Set()
  for (let i = 0; i + 1 < ruta.length; i++) enRuta.add([ruta[i], ruta[i + 1]].sort().join('|'))

  // con muchas aristas (p. ej. un grafo completo de 15 nodos tiene 105) los pesos se
  // enciman; arriba de 30 solo se escriben los de la ruta
  const mostrarPesos = lista.length <= 30

  // nodo -> numero de visita: { A: 1, D: 2, ... }
  const visita = Object.fromEntries(orden.map((n, i) => [n, i + 1]))

  return (
    <figure className="grafo">
      {/* aria-label describe el dibujo en texto para un lector de pantalla */}
      <svg viewBox={`0 0 ${LADO} ${LADO}`} role="img"
        aria-label={`Grafo de ${nodos.length} nodos y ${lista.length} aristas${ruta.length ? `; ruta ${ruta.map((n) => etiquetas[n] ? `${n}: ${etiquetas[n]}` : n).join(' → ')}` : ''}`}>
        {/* puntas de flecha para aristas dirigidas: una gris y una lima para la ruta */}
        <defs>
          <marker id={`${id}-flecha`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" className="punta" />
          </marker>
          <marker id={`${id}-flecha-ruta`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" className="punta-ruta" />
          </marker>
        </defs>

        {/* 1. Aristas primero, para que queden debajo de los nodos */}
        {lista.map(({ u, v, peso, dirigida, llave }) => {
          const a = pos[u]
          const b = pos[v]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const largo = Math.hypot(dx, dy) || 1
          // la linea se recorta RADIO_NODO antes de llegar a b, para que la punta de la
          // flecha quede en el borde del circulo y no escondida debajo de el
          const x2 = b.x - (dx / largo) * (RADIO_NODO + 2)
          const y2 = b.y - (dy / largo) * (RADIO_NODO + 2)
          const resaltada = enRuta.has(llave)
          const flecha = dirigida ? `url(#${id}-${resaltada ? 'flecha-ruta' : 'flecha'})` : undefined
          return (
            <g key={llave}>
              <line x1={a.x} y1={a.y} x2={dirigida ? x2 : b.x} y2={dirigida ? y2 : b.y}
                className={resaltada ? 'arista en-ruta' : 'arista'} markerEnd={flecha} />
              {/* el peso va en el punto medio de la linea */}
              {(mostrarPesos || resaltada) && (
                <text x={(a.x + b.x) / 2} y={(a.y + b.y) / 2} className={resaltada ? 'peso en-ruta' : 'peso'}>
                  {peso}
                </text>
              )}
            </g>
          )
        })}

        {/* 2. Nodos encima. La clase decide el color (ver .nodo.* en App.css) */}
        {nodos.map((n) => {
          const { x, y } = pos[n]
          let clase = 'nodo'
          if (n === origen) clase += ' origen'
          else if (n === destino) clase += ' destino'
          else if (ruta.includes(n)) clase += ' en-ruta'
          else if (visita[n]) clase += ' visitado'
          return (
            <g key={n} className={clase}><title>{etiquetas[n] ? `${n}: ${etiquetas[n]}` : n}</title>
              <circle cx={x} cy={y} r={RADIO_NODO} />
              <text x={x} y={y} className="nombre">{n}</text>
              {/* circulito ámbar con el numero de visita, arriba a la derecha del nodo */}
              {visita[n] && (
                <g className="orden">
                  <circle cx={x + 15} cy={y - 15} r={9} />
                  <text x={x + 15} y={y - 15}>{visita[n]}</text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
      {/* leyenda: explica cada color con texto */}
      <figcaption className="leyenda">
        {Object.keys(etiquetas).length > 0 && nodos.map((n) => <span key={n}>{n}: {etiquetas[n] || n}</span>)}
        <span><i className="muestra origen" /> Origen</span>
        {destino && <span><i className="muestra destino" /> Destino</span>}
        <span><i className="muestra en-ruta" /> En la ruta (línea gruesa)</span>
        {orden.length > 0 && <span><i className="muestra orden" /> Orden de visita</span>}
        {!mostrarPesos && <span>Pesos visibles solo en la ruta ({lista.length} aristas)</span>}
      </figcaption>
    </figure>
  )
}
