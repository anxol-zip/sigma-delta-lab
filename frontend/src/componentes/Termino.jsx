import { useId, useRef, useState } from 'react'
import { glosario } from '../contenido/glosario'
export default function Termino({ id, children }) {
  const [abierto, setAbierto] = useState(false)
  const identificador = useId()
  const boton = useRef(null)
  const termino = glosario[id]
  function cerrar(e) {
    if (e.key === 'Escape') { setAbierto(false); boton.current?.focus(); e.stopPropagation() }
  }
  return <span className="termino" onKeyDown={cerrar}>
    <button type="button" ref={boton} aria-expanded={abierto} aria-controls={identificador} onClick={() => setAbierto(!abierto)}>{children || termino.nombre}</button>
    {abierto && <span className="definicion" id={identificador} role="note"><strong>{termino.nombre}: </strong>{termino.definicion}<br /><em>{termino.ejemplo}</em><button type="button" aria-label={`Cerrar definición de ${termino.nombre}`} onClick={() => { setAbierto(false); boton.current?.focus() }}>Cerrar</button></span>}
  </span>
}
