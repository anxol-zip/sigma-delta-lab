// Reto Integrador - Lenguajes de Computacion · Checkpoint 2
//
// Hook propio (una funcion que empieza con "use" y usa otros hooks de React).
// Toda llamada al API pasa por tres estados, y la interfaz debe mostrar cada uno:
//   cargando = true          -> se muestra "Procesando…"
//   error    = "mensaje"     -> se muestra el error en rojo
//   datos    = { ... }       -> se muestra el resultado
// En vez de repetir esos tres useState en cada panel, cada panel hace:
//   const llamada = useLlamada()
//   llamada.ejecutar(() => enviar('/lenguajes/union', cuerpo))
// y luego lee llamada.cargando, llamada.error y llamada.datos.
// (Mostrar siempre que esta pasando es la heuristica #1 de Nielsen.)

import { useCallback, useState } from 'react'

export function useLlamada() {
  const [estado, setEstado] = useState({ cargando: false, error: null, datos: null })

  // peticion es una funcion que regresa una promesa (p. ej. () => enviar(...)).
  // Se pasa como funcion, y no la promesa ya creada, para que la llamada empiece
  // aqui adentro, despues de marcar cargando = true.
  // useCallback hace que ejecutar sea la misma funcion en cada render.
  const ejecutar = useCallback(async (peticion) => {
    // forma con updater: se parte del estado anterior y se conservan los datos viejos
    // en pantalla mientras llegan los nuevos
    setEstado((anterior) => ({ ...anterior, cargando: true, error: null }))
    try {
      const datos = await peticion()
      setEstado({ cargando: false, error: null, datos })
      return datos
    } catch (error) {
      // el mensaje ya viene legible desde api.js
      setEstado({ cargando: false, error: error.message, datos: null })
      return null
    }
  }, [])

  // ...estado copia cargando, error y datos al objeto que se regresa
  return { ...estado, ejecutar }
}
