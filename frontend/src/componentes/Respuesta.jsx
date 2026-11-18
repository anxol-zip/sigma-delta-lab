import { useModoTecnico } from '../contextos/ModoTecnicoContext'
// La respuesta completa del API, plegada. Sirve para comprobar en la revision que la
// interfaz muestra exactamente lo que regreso el backend.
// <details> / <summary> es el desplegable nativo de HTML: no necesita estado de React.
export default function Respuesta({ datos }) {
  // un componente que regresa null no dibuja nada
  const tecnico = useModoTecnico()
  if (!tecnico || !datos) return null
  return (
    <details className="respuesta">
      <summary>Ver respuesta JSON del API</summary>
      {/* JSON.stringify(datos, null, 2) = el objeto como texto, con sangria de 2 espacios */}
      <pre>{JSON.stringify(datos, null, 2)}</pre>
    </details>
  )
}
