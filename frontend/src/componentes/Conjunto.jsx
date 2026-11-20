import { mostrarCadena } from '../formato'

// Un lenguaje finito dibujado como conjunto: { λ a b } |·| = 3
// cadenas viene del API ya en orden shortlex, asi que no se reordena aqui.
export default function Conjunto({ cadenas }) {
  return (
    <div className="conjunto">
      <span className="llave">{'{'}</span>
      {/* lenguaje vacio: se muestra ∅ */}
      {cadenas.length === 0 && <span className="vacio">∅</span>}
      {/* una "pastilla" por cadena; la vacia lleva la clase lambda (en cursiva y magenta) */}
      {cadenas.map((c) => (
        <span key={c} className={c === '' ? 'cadena lambda' : 'cadena'}>
          {mostrarCadena(c)}
        </span>
      ))}
      <span className="llave">{'}'}</span>
      {/* cardinalidad = numero de cadenas del lenguaje */}
      <span className="cardinalidad">|·| = {cadenas.length}</span>
    </div>
  )
}
