// Reto Integrador - Lenguajes de Computacion · Checkpoint 2
//
// Conversion entre lo que escribe el usuario y lo que espera el API.
// El problema: en un <input> no se puede "ver" la cadena vacia. Por eso el usuario la
// escribe como λ y aqui se traduce al "" que espera el backend (y al reves al mostrar).

// Simbolos que el usuario puede usar para la cadena vacia
const VACIA = new Set(['λ', 'ε', 'lambda'])

// Texto del input -> lista para el API
//   "λ, a, b"  ->  ["", "a", "b"]
//   ""         ->  []            (lenguaje vacio)
export function leerLista(texto) {
  if (!texto.trim()) return []
  return texto.split(',').map((parte) => {
    const limpia = parte.trim()
    return VACIA.has(limpia) ? '' : limpia
  })
}

// Lista del API -> texto para un input (lo usan los botones "Usar como L / M")
//   ["", "a"]  ->  "λ, a"
export function escribirLista(cadenas) {
  return cadenas.map(mostrarCadena).join(', ')
}

// Una sola cadena: "" se muestra como λ
export function mostrarCadena(cadena) {
  return cadena === '' ? 'λ' : cadena
}

// Numero con formato de Mexico (1,588.756). null o undefined -> "—"
// (el backend manda costo = null cuando no hay solucion)
export function numero(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—'
  return Number(valor).toLocaleString('es-MX', { maximumFractionDigits: decimales })
}
