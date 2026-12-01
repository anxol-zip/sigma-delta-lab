import { interfaz } from '../contenido/bienvenida'
// Estado de la ultima llamada: "Procesando…" o el error del backend, tal cual lo explica.
// Recibe cargando y error de useLlamada().
//
// aria-live="polite" hace que un lector de pantalla lea el mensaje cuando aparece,
// y role="alert" marca el error como urgente.
export default function Estado({ cargando, error }) {
  return (
    <div aria-live="polite">
      {/* {condicion && <elemento>} = dibuja el elemento solo si la condicion es verdadera */}
      {cargando && <p className="estado cargando"><span className="spinner" aria-hidden="true" />Procesando…</p>}
      {error && (
        <p className="estado error" role="alert">
          <strong>✗ {interfaz.error}</strong><br />{ /fetch|network|conexi/i.test(String(error)) ? interfaz.red : error }
        </p>
      )}
    </div>
  )
}
