import Termino from './Termino'
export default function Introduccion({ contenido, terminos }) {
  return <div className="guia-modulo">
    <div><h2>Qué vas a aprender</h2><p>{contenido.aprender}</p></div>
    <div><h2>Para qué sirve en la vida real</h2><p>{contenido.uso}</p></div>
    <div><h2>Pruébalo así</h2><ol>{contenido.pasos.map((paso) => <li key={paso}>{paso}</li>)}</ol></div>
    <div className="terminos"><span>Palabras que puedes consultar:</span>{terminos.map((id) => <Termino key={id} id={id} />)}</div>
  </div>
}
