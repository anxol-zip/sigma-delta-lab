// Dibujos pequeños y fijos para los accesos de la portada: muestran qué hay dentro de cada
// módulo antes de entrar. Son decorativos (aria-hidden): el texto de la tarjeta ya lo dice.
// El color de acento lo pone la tarjeta con la variable --acento-acceso.

function Automata() {
  const estados = [{ x: 60, q: 'q0' }, { x: 160, q: 'q1' }, { x: 260, q: 'q2' }]
  return (
    <svg viewBox="0 0 320 150">
      <defs>
        <marker id="mini-flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
          <path d="M0 0L10 5L0 10z" fill="var(--gis-suave)" />
        </marker>
      </defs>
      <path className="m-linea" d="M20 82 H32" markerEnd="url(#mini-flecha)" />
      <path className="m-acento" d="M86 82 H130" markerEnd="url(#mini-flecha)" />
      <path className="m-acento" d="M186 82 H230" markerEnd="url(#mini-flecha)" />
      <path className="m-linea" d="M150 56 C 130 18, 190 18, 170 56" markerEnd="url(#mini-flecha)" />
      <text className="m-texto" x="108" y="66">a</text>
      <text className="m-texto" x="208" y="66">b</text>
      <text className="m-texto" x="160" y="22">a</text>
      {estados.map(({ x, q }, i) => (
        <g key={q}>
          <circle className={i === 2 ? 'm-nodo lleno' : 'm-nodo'} cx={x} cy="82" r="24" />
          {i === 2 && <circle cx={x} cy="82" r="19" fill="none" stroke="var(--sobre-acento)" strokeWidth="2" />}
          <text className={i === 2 ? 'm-texto oscuro' : 'm-texto'} x={x} y="82">{q}</text>
        </g>
      ))}
      <text className="m-texto" x="160" y="132">“ab” ✓</text>
    </svg>
  )
}

function Rutas() {
  const n = { A: [40, 110], B: [110, 40], C: [130, 120], D: [200, 70], E: [270, 30], F: [280, 118] }
  const lineas = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['D', 'F'], ['C', 'F'], ['B', 'E']]
  const ruta = ['A', 'C', 'D', 'F']
  return (
    <svg viewBox="0 0 320 150">
      {lineas.map(([u, v]) => <line key={u + v} className="m-linea" x1={n[u][0]} y1={n[u][1]} x2={n[v][0]} y2={n[v][1]} />)}
      <polyline className="m-acento" points={ruta.map((k) => n[k].join(',')).join(' ')} />
      {Object.entries(n).map(([k, [x, y]]) => (
        <g key={k}>
          <circle className={k === 'A' || k === 'F' ? 'm-nodo lleno' : 'm-nodo'} cx={x} cy={y} r="14" />
          <text className={k === 'A' || k === 'F' ? 'm-texto oscuro' : 'm-texto'} x={x} y={y}>{k}</text>
        </g>
      ))}
    </svg>
  )
}

function BigO() {
  // alturas que crecen como n! frente a n: la última barra se dispara
  const barras = [8, 12, 18, 30, 104]
  return (
    <svg viewBox="0 0 320 150">
      {barras.map((alto, i) => (
        <g key={i}>
          <rect className="m-barra tenue" x={40 + i * 54} y={128 - (8 + i * 6)} width="18" height={8 + i * 6} rx="4" />
          <rect className="m-barra" x={62 + i * 54} y={128 - alto} width="18" height={alto} rx="4" />
        </g>
      ))}
      <line className="m-linea" x1="30" y1="130" x2="300" y2="130" />
      <text className="m-texto" x="96" y="30">n!</text>
    </svg>
  )
}

function Varilla() {
  // la varilla de 15 cortada en 2 + 3 + 10 (la respuesta de la tabulación) y, abajo,
  // tres dados: el azar de Monte Carlo y Las Vegas
  const tramos = [2, 3, 10]
  let x = 30
  return (
    <svg viewBox="0 0 320 150">
      {tramos.map((largo) => {
        const ancho = largo * 17.5
        const g = (
          <g key={largo}>
            <rect className="m-barra" x={x} y="34" width={ancho - 6} height="34" rx="6" />
            <text className="m-texto oscuro" x={x + (ancho - 6) / 2} y="51">{largo}</text>
          </g>
        )
        x += ancho
        return g
      })}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect className="m-nodo" x={96 + i * 48} y="92" width="34" height="34" rx="7" />
          {[...Array(i + 1)].map((_, j) => <circle key={j} cx={104 + i * 48 + j * 9} cy={101 + j * 8} r="3" fill="var(--acento-acceso)" />)}
        </g>
      ))}
    </svg>
  )
}

const DIBUJOS = { lenguajes: Automata, logistica: Rutas, performance: BigO, dinamica: Varilla }

export default function Miniatura({ id }) {
  const Dibujo = DIBUJOS[id]
  return <div className="miniatura" aria-hidden="true"><Dibujo /></div>
}
