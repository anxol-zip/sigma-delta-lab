// titulo cambia cuando hay más de un recuadro a la vez (p. ej. ruta elegida + comparación)
export default function Explicacion({ titulo = '¿Qué pasó?', children }) {
  return <div className="explicacion" aria-live="polite"><strong>{titulo}</strong><div>{children}</div></div>
}
