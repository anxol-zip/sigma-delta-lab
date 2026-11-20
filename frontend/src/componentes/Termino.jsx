import { useId, useRef, useState } from 'react'
import { glosario } from '../contenido/glosario'
// Palabra del glosario: al pulsarla abre su definición en un globo flotante (no empuja el
// resto de la página). Esc o "Cerrar" la cierran y regresan el foco a la palabra.
export default function Termino({ id, children }) {
  const [abierto, setAbierto] = useState(false)
  // si la palabra está pegada al borde derecho, el globo se abre hacia la izquierda
  const [aLaDerecha, setALaDerecha] = useState(false)
  const identificador = useId()
  const boton = useRef(null)
  const termino = glosario[id]
  function alternar() {
    const caja = boton.current?.getBoundingClientRect()
    setALaDerecha(Boolean(caja) && caja.left + 330 > window.innerWidth)
    setAbierto(!abierto)
  }
  function cerrar(e) {
    if (e.key === 'Escape') { setAbierto(false); boton.current?.focus(); e.stopPropagation() }
  }
  return <span className="termino" onKeyDown={cerrar}>
    <button type="button" ref={boton} aria-expanded={abierto} aria-controls={identificador} onClick={alternar}>{children || termino.nombre}</button>
    {abierto && <span className="definicion" id={identificador} role="note" style={aLaDerecha ? { left: 'auto', right: 0 } : undefined}>
      <span><strong>{termino.nombre}: </strong>{termino.definicion}</span>
      <em>{termino.ejemplo}</em>
      <button type="button" aria-label={`Cerrar definición de ${termino.nombre}`} onClick={() => { setAbierto(false); boton.current?.focus() }}>Cerrar</button>
    </span>}
  </span>
}
