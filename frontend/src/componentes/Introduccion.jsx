import Termino from './Termino'
// Encabezado de cada módulo: título grande, qué vas a hacer, para qué sirve y tres pasos
// para empezar. Los pasos sí son una secuencia, por eso van numerados.
export default function Introduccion({ contenido, terminos }) {
  return <header className="guia-modulo">
    <div className="cabeza">
      <h2>{contenido.titulo}</h2>
      <p className="lema">{contenido.aprender}</p>
      {/* después de los dos puntos va minúscula: "En la vida real: un GPS busca…" */}
      <p className="uso">En la vida real: {contenido.uso.charAt(0).toLowerCase() + contenido.uso.slice(1)}</p>
    </div>
    <div>
      <h3 className="pasos-titulo">Pruébalo así</h3>
      <ol className="pasos">{contenido.pasos.map((paso) => <li key={paso}>{paso}</li>)}</ol>
    </div>
    <div className="terminos"><span>Palabras clave:</span>{terminos.map((id) => <Termino key={id} id={id} />)}</div>
  </header>
}
