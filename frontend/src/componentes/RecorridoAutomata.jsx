import { useId, useState } from 'react'
import Explicacion from './Explicacion'

const lista = (texto) => texto.replace(/[{}]/g, '').split(',').map((q) => q.trim()).filter(Boolean)
// Se interpreta el recorrido que YA devolvió la API; nunca se vuelve a evaluar la máquina.
function leerPaso(texto) {
  const afd = texto.match(/^δ\((.*), (.*)\) = (.*)$/)
  if (afd) return { origen: [afd[1]], simbolo: afd[2], destino: [afd[3]] }
  const afn = texto.match(/^Δ\((\{.*?\}), (.*?)\) = (\{.*?\})(?:\s+→\s+cerradura-ε = (\{.*?\}))?$/)
  return afn ? { origen: lista(afn[1]), simbolo: afn[2], destino: lista(afn[4] ?? afn[3]) } : null
}
export function DibujoAutomata({ tabla, inicial, finales, activos = [] }) {
  const marker = useId()
  const estados = [...new Set([...Object.keys(tabla), ...Object.values(tabla).flatMap((fila) => Object.values(fila).flat())])]
  const ancho = Math.max(520, estados.length * 85)
  const pos = Object.fromEntries(estados.map((q, i) => [q, { x: 55 + i * (ancho - 110) / Math.max(1, estados.length - 1), y: 145 }]))
  const pares = new Map()
  for (const [q, fila] of Object.entries(tabla)) for (const [s, ds] of Object.entries(fila)) for (const d of [ds].flat()) {
    const key = JSON.stringify([q, d]); if (!pares.has(key)) pares.set(key, { q, d, letras: [] }); pares.get(key).letras.push(s || 'ε')
  }
  return <figure className="automata-dibujo"><svg viewBox={`0 0 ${ancho} 300`} role="img" aria-label={`Autómata. Inicial ${inicial}. Finales ${finales.join(', ')}. Activos: ${activos.join(', ') || 'ninguno'}. Consulta también la tabla de transición.`}>
    <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="currentColor" /></marker></defs>
    {[...pares.values()].map(({ q, d, letras }) => {
      const a = pos[q], b = pos[d], altura = 35 + Math.abs(a.x - b.x) * .22
      const path = q === d ? `M${a.x - 12},123 C${a.x - 50},55 ${a.x + 50},55 ${a.x + 12},123` : `M${a.x},120 Q${(a.x + b.x) / 2},${q < d ? 120 - altura : 180 + altura} ${b.x},${q < d ? 120 : 170}`
      return <g key={JSON.stringify([q, d])}><path d={path} fill="none" stroke="currentColor" markerEnd={`url(#${marker})`} /><text x={(a.x + b.x) / 2} y={q === d ? 63 : q < d ? 110 - altura / 2 : 182 + altura / 2}>{letras.join(', ')}</text></g>
    })}
    {estados.map((q) => <g key={q} className={activos.includes(q) ? 'estado-actual' : ''}><circle cx={pos[q].x} cy={pos[q].y} r="25" /><text x={pos[q].x} y={pos[q].y + 5}>{q}</text>{finales.includes(q) && <circle cx={pos[q].x} cy={pos[q].y} r="20" fill="none" />}{q === inicial && <text x={pos[q].x - 37} y={pos[q].y + 5}>→</text>}</g>)}
  </svg><figcaption>→ estado inicial · doble círculo: estado final · círculo grueso: estado activo. Las flechas indican qué letra cambia el estado; ε no lee ninguna.</figcaption></figure>
}
export default function RecorridoAutomata({ datos }) {
  const [indice, setIndice] = useState(0)
  const [paso, setPaso] = useState(0)
  const resultado = datos.resultados[indice]
  if (!resultado) return null
  const pasos = resultado.notacion_transicion.pasos.map(leerPaso)
  const actual = paso ? pasos[paso - 1] : null
  const iniciales = pasos[0]?.origen ?? resultado.configuracion_final ?? [datos.estado_inicial]
  const activos = paso ? actual?.destino ?? [] : iniciales
  const palabra = ['ε', 'λ'].includes(resultado.cadena) ? [] : [...resultado.cadena]
  const agotado = paso === pasos.length
  return <div className="columna">
    <label>Palabra del recorrido<select value={indice} onChange={(e) => { setIndice(Number(e.target.value)); setPaso(0) }}>{datos.resultados.map((r, i) => <option key={i} value={i}>{r.cadena} — {r.aceptada ? 'aceptada' : 'rechazada'}</option>)}</select></label>
    <DibujoAutomata tabla={datos.tabla_transicion} inicial={datos.estado_inicial} finales={datos.estados_finales} activos={activos} />
    <div aria-live="polite" className="nota"><strong>Paso {paso} de {pasos.length} registrados.</strong><p>Palabra: {palabra.length ? palabra.map((s, i) => <span key={i} className={i === paso - 1 ? 'letra-actual' : ''}>{s}</span>) : 'λ (sin letras)'}</p><p>{paso === 0 ? `Antes de leer: estados activos ${activos.join(', ') || 'ninguno'}.` : actual ? `Leyó “${actual.simbolo}” y pasó de ${actual.origen.join(', ') || 'ninguno'} a ${actual.destino.join(', ') || 'ningún estado'}.` : resultado.notacion_transicion.pasos[paso - 1]}</p>{agotado && <p>{resultado.motivo}</p>}</div>
    <div className="botones"><button type="button" disabled={paso === 0} onClick={() => setPaso(paso - 1)}>Anterior</button><button type="button" disabled={agotado} onClick={() => setPaso(paso + 1)}>Siguiente</button></div>
    <Explicacion><p>“{resultado.cadena}” se {resultado.aceptada ? 'aceptó' : 'rechazó'}. {resultado.motivo}</p><p>Se registraron {pasos.length} pasos de lectura. {datos.tipo === 'AFD' ? `Estado final reportado: ${resultado.estado_final_alcanzado ?? 'lectura detenida antes de terminar'}.` : `Estados alcanzables al terminar: ${resultado.configuracion_final.join(', ') || 'ninguno'}.`}</p></Explicacion>
  </div>
}
