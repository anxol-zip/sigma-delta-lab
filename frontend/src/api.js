// Reto Integrador - Lenguajes de Computacion · Checkpoint 2
//
// Cliente del backend de FastAPI: el UNICO archivo que hace peticiones HTTP. Los
// componentes nunca llaman a fetch() directamente, llaman a estas tres funciones:
//   - obtener(ruta)               -> GET  (los endpoints /cadenas/...)
//   - enviar(ruta, cuerpo)        -> POST con JSON (casi todos los demas)
//   - subirArchivo(ruta, archivo) -> POST con un archivo (/complejidad/...)
//
// Las rutas se escriben igual que en el backend, p. ej. obtener('/cadenas/invertir/abc').
// Se les antepone /api para que pasen por el proxy de Vite (ver vite.config.js), que las
// reenvia a http://127.0.0.1:8000 quitandoles el /api.
// En produccion (GitHub Pages) no hay proxy: VITE_API_URL trae la direccion del backend
// en Render y se fija al compilar (ver .github/workflows/pages.yml).

const BASE = import.meta.env.VITE_API_URL || '/api'

// Cuando algo sale mal, FastAPI regresa un JSON con la llave "detail", que puede ser:
//   - un texto, si el backend lanzo HTTPException(detail="...")      (errores 400)
//   - una lista de errores, si Pydantic rechazo el cuerpo            (errores 422)
//     p. ej. [{"loc": ["body", "k"], "msg": "Input should be >= 0"}]
// Esta funcion convierte cualquiera de los dos en un solo mensaje legible.
async function leerError(respuesta) {
  try {
    const cuerpo = await respuesta.json()
    if (typeof cuerpo.detail === 'string') return cuerpo.detail
    if (Array.isArray(cuerpo.detail)) {
      return cuerpo.detail
        .map((e) => {
          // loc = ["body", "campo", ...]: se quita "body" y queda el nombre del campo
          const campo = (e.loc || []).slice(1).join('.')
          // los errores de los model_validator llegan como "Value error, <mensaje>"
          const mensaje = String(e.msg).replace(/^Value error, /, '')
          return campo ? `${campo}: ${mensaje}` : mensaje
        })
        .join(' · ')
    }
  } catch {
    // la respuesta no era JSON (p. ej. un error 500 en texto plano)
  }
  return `El servidor respondio con error ${respuesta.status}.`
}

// Hace la peticion y lanza un Error con mensaje claro si falla. Hay dos formas de fallar:
//   1. fetch() mismo truena: no hubo respuesta (el backend no esta corriendo).
//   2. hubo respuesta pero con codigo de error (4xx / 5xx): respuesta.ok es false.
async function pedir(ruta, opciones) {
  let respuesta
  try {
    respuesta = await fetch(BASE + ruta, opciones)
  } catch {
    throw new Error('No hay conexion con el backend. ¿Esta corriendo uv run fastapi dev?')
  }
  if (!respuesta.ok) throw new Error(await leerError(respuesta))
  return respuesta
}

// GET: los endpoints de cadenas reciben sus datos en la propia URL
export async function obtener(ruta) {
  const respuesta = await pedir(ruta)
  return respuesta.json()
}

// POST con cuerpo JSON: el objeto de JavaScript se convierte en texto con JSON.stringify
// y FastAPI lo valida contra el modelo de Pydantic del endpoint.
export async function enviar(ruta, cuerpo) {
  const respuesta = await pedir(ruta, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  return respuesta.json()
}

// POST con archivo: /complejidad/* espera un formulario multipart con el campo "archivo"
// (UploadFile en el backend) y no regresa JSON sino OTRO archivo: el programa anotado.
// El nombre de ese archivo viene en el encabezado Content-Disposition, p. ej.
//   attachment; filename="programa_big_o.py"
export async function subirArchivo(ruta, archivo) {
  const formulario = new FormData()
  formulario.append('archivo', archivo)
  const respuesta = await pedir(ruta, { method: 'POST', body: formulario })
  const disposicion = respuesta.headers.get('Content-Disposition') || ''
  const nombre = disposicion.match(/filename="([^"]+)"/)?.[1] || 'programa_anotado.py'
  return { nombre, texto: await respuesta.text() }
}
