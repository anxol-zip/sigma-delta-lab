// Glosario completo en un panel lateral. Usa <dialog> con showModal(): el navegador ya
// atrapa el foco dentro, cierra con Esc y devuelve el foco al botón que lo abrió.
// Antes el glosario era un <details> al pie que empujaba toda la página al abrirse.
import { useEffect, useRef, useState } from 'react'
import { glosario } from '../contenido/glosario'

// quita acentos y mayúsculas para que "automata" encuentre "Autómata"
const normal = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function Glosario({ abierto, cerrar }) {
  const dialogo = useRef(null)
  const [buscar, setBuscar] = useState('')

  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (abierto && !d.open) d.showModal()
    if (!abierto && d.open) d.close()
  }, [abierto])

  const terminos = Object.entries(glosario).filter(([, t]) =>
    normal(`${t.nombre} ${t.definicion}`).includes(normal(buscar.trim())))

  return (
    <dialog ref={dialogo} className="glosario-panel" aria-labelledby="glosario-titulo"
      onClose={cerrar}
      // clic en el fondo oscuro (fuera del contenido) también cierra
      onClick={(e) => { if (e.target === dialogo.current) cerrar() }}>
      <div className="glosario-contenido">
        <div className="glosario-cabeza">
          <h2 id="glosario-titulo">Glosario</h2>
          <button type="button" onClick={cerrar}>Cerrar</button>
        </div>
        <div className="glosario-buscar">
          <label>Buscar una palabra
            <input type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Ej. autómata, grafo, Big-O" />
          </label>
        </div>
        <dl className="glosario-lista">
          {terminos.map(([id, t]) => (
            <div key={id}>
              <dt>{t.nombre}</dt>
              <dd>{t.definicion}</dd>
              <dd>{t.ejemplo}</dd>
            </div>
          ))}
          {terminos.length === 0 && <p className="ayuda">No hay palabras con «{buscar}». Prueba con otra o borra la búsqueda.</p>}
        </dl>
      </div>
    </dialog>
  )
}
