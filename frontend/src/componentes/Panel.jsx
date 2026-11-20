import { useId } from 'react'
import { useModoTecnico } from '../contextos/ModoTecnicoContext'
// Tarjeta de cada herramienta: titulo, actividad de origen y endpoints que usa.
// Agrupar cada herramienta en su propia region es la region comun / proximidad de Gestalt.
//
// Props:
//   titulo    texto del encabezado
//   actividad etiqueta ámbar, p. ej. "Actividad 6"
//   endpoints lista de textos, p. ej. ['POST /afd/evaluar']
//   children  lo que va dentro de la tarjeta (React lo pasa solo: es todo lo que se
//             escribe entre <Panel> y </Panel>)
export default function Panel({ titulo, actividad, endpoints = [], children }) {
  const tecnico = useModoTecnico()
  const id = useId()
  return (
    // aria-labelledby: el lector de pantalla anuncia la seccion con el texto del <h3>
    <section className="panel" aria-labelledby={id}>
      <header className="panel-encabezado">
        <h3 id={id}>{titulo}</h3>
        {tecnico && <p className="panel-origen">
          <span className="etiqueta">{actividad}</span>
          {endpoints.map((e) => (
            <code key={e}>{e}</code>
          ))}
        </p>}
      </header>
      {children}
    </section>
  )
}
