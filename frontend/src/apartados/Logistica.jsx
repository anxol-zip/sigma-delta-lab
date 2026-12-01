// Apartado 2 — Logistica y optimizacion
// Rutas sobre un grafo ponderado: busqueda informada (Actividad 12), Dijkstra y agente
// viajero exacto y voraz (Actividad 13). El grafo es el de la Actividad 12 o uno sintetico.
//
// Flujo de la pantalla (los tres paneles van numerados):
//   1. Grafo de trabajo  -> el de la A12 (constante GRAFO_A12) o uno nuevo de
//                           POST /grafos/sintetico (endpoint de la Actividad 13)
//   2. Algoritmo         -> elegir algoritmo, origen y destino, y ejecutar uno o los 5
//   3. Resultado         -> el grafo dibujado con la ruta, metricas y tabla comparativa
// Todo el calculo lo hace el backend; aqui solo se arman las peticiones y se dibuja.

import { useRef, useState } from 'react'
import { ALGORITMOS, GRAFO_A12, ejecutarAlgoritmo, porId } from '../algoritmos'
import { enviar } from '../api'
import Estado from '../componentes/Estado'
import Grafo from '../componentes/Grafo'
import Panel from '../componentes/Panel'
import Respuesta from '../componentes/Respuesta'
import { numero } from '../formato'
import { useLlamada } from '../useLlamada'
import Introduccion from '../componentes/Introduccion'
import Explicacion from '../componentes/Explicacion'
import { logistica, lugaresPuebla, explicarRuta, descripcionAlgoritmo, resumirComparacion } from '../contenido/logistica'
import { useModoTecnico } from '../contextos/ModoTecnicoContext'

// Tarjetas con las metricas de un resultado ya normalizado (ver normalizar() en algoritmos.js).
// <dl> = lista de definiciones: <dt> es el nombre de la metrica y <dd> su valor.
function Metricas({ r, nombre }) {
  return (
    <dl className="metricas">
      <div><dt>Ruta</dt><dd className="mono">{r.solucion ? r.ruta.map(nombre).join(' → ') : '✗ Sin solución'}</dd></div>
      <div><dt>Costo</dt><dd>{numero(r.costo)}</dd></div>
      <div><dt>Nodos visitados</dt><dd>{r.nodos}</dd></div>
      <div><dt>Tiempo</dt><dd>{numero(r.tiempo_ms, 4)} ms</dd></div>
      <div><dt>Memoria</dt><dd>{r.memoria}</dd></div>
      <div><dt>Clase · complejidad</dt><dd>{r.clase} · <span className="mono">{r.complejidad}</span></dd></div>
      {/* solo Greedy y A* usan heuristica */}
      {r.heuristica && <div className="ancho"><dt>Heurística h(n)</dt><dd>{r.heuristica}</dd></div>}
    </dl>
  )
}

export default function Logistica() {
  const tecnico = useModoTecnico()
  // --- panel 1: el grafo con el que se trabaja
  const [fuente, setFuente] = useState('a12')                  // 'a12' o 'sintetico'
  const [grafo, setGrafo] = useState(GRAFO_A12)
  const [infoGrafo, setInfoGrafo] = useState('Grafo dirigido de la Actividad 12 · 10 nodos · 17 aristas')
  // parametros de POST /grafos/sintetico (modelo SolicitudSintetico de backend/src/pnp/esquemas.py).
  // Densidad baja = pocas aristas, asi las rutas pasan por varios nodos y se ven mejor.
  const [param, setParam] = useState({ nodos: 10, densidad: 0.2, peso_min: 1, peso_max: 50, semilla: 2026 })

  // --- panel 2: que algoritmo correr y entre que nodos
  const [algoritmoId, setAlgoritmoId] = useState('star')
  const [origen, setOrigen] = useState('A')
  const [destino, setDestino] = useState('J')
  const [limiteNodos, setLimiteNodos] = useState('')           // vacio = el backend usa el 80 %

  // --- panel 3: lo que se muestra
  const [seleccion, setSeleccion] = useState(null)             // resultado dibujado en el grafo
  const [comparacion, setComparacion] = useState([])           // renglones de "Comparar los 7"

  // el dibujo del grafo, para llevar la vista hasta él desde "Ver en el grafo"
  const dibujo = useRef(null)
  function verEnGrafo(r) {
    setSeleccion(r)
    dibujo.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  // dos llamadas independientes: generar el grafo y correr algoritmos
  const generacion = useLlamada()
  const corrida = useLlamada()

  const nodos = Object.keys(grafo)
  const algoritmo = porId(algoritmoId)
  const nombre = (n) => grafo === GRAFO_A12 ? `${n}: ${lugaresPuebla[n] || n}` : n

  // Al cambiar de grafo, los resultados anteriores ya no aplican: se borran, y origen y
  // destino se reinician al primer y al ultimo nodo (como A -> J en la Actividad 12).
  function cambiarGrafo(nuevo, info) {
    setGrafo(nuevo)
    setInfoGrafo(info)
    const lista = Object.keys(nuevo)
    setOrigen(lista[0])
    setDestino(lista[lista.length - 1])
    setSeleccion(null)
    setComparacion([])
  }

  function usarA12() {
    setFuente('a12')
    cambiarGrafo(GRAFO_A12, 'Grafo dirigido de la Actividad 12 · 10 nodos · 17 aristas')
  }

  // Pide un grafo al backend. La respuesta trae { semilla, nodos, aristas, densidad, grafo }
  // y su campo "grafo" ya tiene el formato que aceptan los demas endpoints.
  async function generar() {
    setFuente('sintetico')
    // semilla vacia -> null: el backend elige una al azar y la regresa
    const cuerpo = { ...param, semilla: param.semilla === '' ? null : Number(param.semilla) }
    const datos = await generacion.ejecutar(() => enviar('/grafos/sintetico', cuerpo))
    if (datos) {
      cambiarGrafo(datos.grafo, `Grafo sintético no dirigido · semilla ${datos.semilla} · ${datos.nodos} nodos · ${datos.aristas} aristas`)
    }
  }

  // Corre el algoritmo elegido y lo dibuja
  async function ejecutar() {
    setComparacion([])
    const r = await corrida.ejecutar(() => ejecutarAlgoritmo(algoritmo, { grafo, origen, destino, limiteNodos }))
    setSeleccion(r)
  }

  // Corre todos los algoritmos sobre el mismo grafo, uno tras otro. Si uno falla (p. ej.
  // el agente viajero exacto con mas de 15 nodos), su error queda en su renglon y los
  // demas siguen.
  async function compararTodos() {
    setSeleccion(null)
    const filas = await corrida.ejecutar(async () => {
      const resultados = []
      for (const a of ALGORITMOS) {
        try {
          resultados.push(await ejecutarAlgoritmo(a, { grafo, origen, destino, limiteNodos }))
        } catch (error) {
          resultados.push({ id: a.id, algoritmo: a.nombre, error: error.message })
        }
      }
      return resultados
    })
    setComparacion(filas || [])
  }

  // Un solo manejador para los 5 inputs del grafo sintetico: actualizar('nodos') regresa
  // la funcion que cambia solo param.nodos y deja igual los demas campos.
  const actualizar = (campo) => (e) => setParam((p) => ({ ...p, [campo]: e.target.value }))

  return (
    <div className="apartado">
      <Introduccion contenido={logistica} terminos={['grafo', 'nodo', 'arista', 'peso', 'heuristica', 'busqueda-ciega', 'bfs', 'dfs']} />
      {/* dos columnas: controles (paneles 1 y 2) a la izquierda, resultado a la derecha */}
      <div className="rejilla rejilla-logistica">
        <div className="columna">
          <Panel titulo="1. Grafo de trabajo" actividad="Actividades 12 y 13" endpoints={['POST /grafos/sintetico']}>
            <fieldset className="opciones">
              <legend>Fuente</legend>
              <label className={fuente === 'a12' ? 'opcion activa' : 'opcion'}>
                <input type="radio" name="fuente" checked={fuente === 'a12'} disabled={corrida.cargando || generacion.cargando} onChange={usarA12} />
                Mapa de ejemplo: Puebla
              </label>
              {/* elegir "sintetico" solo muestra el formulario; el grafo cambia al dar "Generar" */}
              <label className={fuente === 'sintetico' ? 'opcion activa' : 'opcion'}>
                <input type="radio" name="fuente" checked={fuente === 'sintetico'} disabled={corrida.cargando || generacion.cargando} onChange={() => setFuente('sintetico')} />
                Crear un mapa de prueba
              </label>
            </fieldset>
            {fuente === 'sintetico' && (
              <>
                {/* los min/max son los mismos limites que valida Pydantic en el backend */}
                <div className="campos">
                  <label>Nodos (3–26)<input type="number" min="3" max="26" value={param.nodos} onChange={actualizar('nodos')} /></label>
                  <label>Densidad (0–1)<input type="number" min="0" max="1" step="0.1" value={param.densidad} onChange={actualizar('densidad')} /></label>
                  <label>Peso mínimo<input type="number" min="0" value={param.peso_min} onChange={actualizar('peso_min')} /></label>
                  <label>Peso máximo<input type="number" min="0" value={param.peso_max} onChange={actualizar('peso_max')} /></label>
                  <label>Semilla (vacía = azar)<input type="number" value={param.semilla} onChange={actualizar('semilla')} /></label>
                </div>
                <div className="botones">
                  <button type="button" className="primario" onClick={generar} disabled={corrida.cargando || generacion.cargando}>Generar grafo</button>
                </div>
                <Estado cargando={generacion.cargando} error={generacion.error} />
              </>
            )}
            <p className="ayuda">{grafo === GRAFO_A12 ? logistica.mapa : infoGrafo}</p><button type="button" onClick={usarA12} disabled={corrida.cargando || generacion.cargando}>Cargar ejemplo</button>
          </Panel>

          <Panel titulo="2. Algoritmo" actividad="Actividades 12 y 13" endpoints={['POST /search/…', 'POST /grafos/…']}>
            <fieldset className="opciones vertical">
              <legend>Algoritmo</legend>
              {ALGORITMOS.map((a) => (
                <label key={a.id} className={algoritmoId === a.id ? 'opcion activa con-descripcion' : 'opcion con-descripcion'}>
                  <input type="radio" name="algoritmo" checked={algoritmoId === a.id} onChange={() => setAlgoritmoId(a.id)} />
                  <span><span className="opcion-nombre">{a.nombre}</span> {tecnico && <span className="etiqueta">{a.actividad}</span>}
                    <span className="opcion-descripcion">{descripcionAlgoritmo[a.id]}</span></span>
                </label>
              ))}
            </fieldset>
            {/* destino y limite se deshabilitan cuando el algoritmo no los usa */}
            <div className="campos">
              <label>Origen
                <select value={origen} disabled={corrida.cargando || generacion.cargando} onChange={(e) => { setOrigen(e.target.value); setSeleccion(null); setComparacion([]) }}>
                  {nodos.map((n) => <option key={n} value={n}>{nombre(n)}</option>)}
                </select>
              </label>
              <label>Destino
                <select value={destino} disabled={!algoritmo.destino || corrida.cargando || generacion.cargando} onChange={(e) => { setDestino(e.target.value); setSeleccion(null); setComparacion([]) }}>
                  {nodos.map((n) => <option key={n} value={n}>{nombre(n)}</option>)}
                </select>
              </label>
              {/* opción avanzada: solo en modo técnico, para no sumar un campo que el
                  principiante no necesita */}
              {tecnico && <label>Límite de nodos
                <input type="number" min="1" placeholder="80 %" value={limiteNodos} disabled={!algoritmo.busqueda}
                  onChange={(e) => setLimiteNodos(e.target.value)} />
              </label>}
            </div>
            {tecnico && algoritmo.busqueda && <p className="ayuda">{logistica.limite}</p>}
            {/* ayuda contextual: solo la del algoritmo elegido */}
            <p className="ayuda">{algoritmo.destino ? (algoritmo.busqueda ? logistica.gps : logistica.comparacion) : logistica.viajero}</p>
            <div className="botones">
              <button type="button" className="primario" onClick={ejecutar} disabled={corrida.cargando || generacion.cargando}>Ejecutar {algoritmo.nombre}</button>
              <button type="button" onClick={compararTodos} disabled={corrida.cargando || generacion.cargando}>Comparar los {ALGORITMOS.length} algoritmos</button>
            </div>
            <Estado cargando={corrida.cargando} error={corrida.error} />
          </Panel>
        </div>

        <Panel titulo="3. Resultado" actividad={seleccion ? seleccion.algoritmo : 'Grafo actual'}>
          {/* Sin resultado se dibuja solo el grafo. Para el agente viajero no se marca
              destino, porque el recorrido regresa al origen. */}
          <p className="ayuda">{logistica.leyenda}</p>
          <div ref={dibujo}><Grafo etiquetas={grafo === GRAFO_A12 ? lugaresPuebla : {}} grafo={grafo} ruta={seleccion?.ruta || []} orden={seleccion?.orden || []}
            origen={origen} destino={seleccion && !porId(seleccion.id).destino ? null : destino} /></div>
          {!seleccion && comparacion.length === 0 && !corrida.cargando && <p className="vacio-grande">{logistica.vacio}</p>}
          {seleccion && (
            <>
              <Metricas r={seleccion} nombre={nombre} /><Explicacion>{explicarRuta(seleccion, nombre)}</Explicacion>
              <Respuesta datos={seleccion.crudo} />
            </>
          )}
          {comparacion.length > 0 && (
            <>
            <Explicacion titulo={logistica.resumen}>{resumirComparacion(comparacion, nombre, grafo === GRAFO_A12).map((frase) => <p key={frase}>{frase}</p>)}<p className="ayuda">{logistica.comparacion}</p></Explicacion>
            <div className="tabla-scroll"><table className="tabla">
              <caption>Comparación sobre el mismo grafo (origen {origen}, destino {destino} para los de camino)</caption>
              <thead>
                <tr>
                  <th scope="col">Algoritmo</th><th scope="col">Ruta</th><th scope="col">Costo</th>
                  <th scope="col">Nodos</th><th scope="col">Tiempo (ms)</th><th scope="col"></th>
                </tr>
              </thead>
              <tbody>
                {comparacion.map((r) => (
                  <tr key={r.id} className={seleccion?.id === r.id ? 'seleccionada' : undefined}>
                    <th scope="row">{r.algoritmo}</th>
                    {/* si fallo, una sola celda con el error; si no, sus metricas */}
                    {r.error
                      ? <td colSpan="5" className="rechaza">✗ {r.error}</td>
                      : (
                        <>
                          <td className="mono">{r.solucion ? r.ruta.map(nombre).join(' → ') : '✗ sin solución'}</td>
                          <td>{numero(r.costo)}</td>
                          <td>{r.nodos}</td>
                          <td>{numero(r.tiempo_ms, 4)}</td>
                          {/* dibuja la ruta de este renglon en el grafo de arriba */}
                          <td><button type="button" className="chico" aria-pressed={seleccion?.id === r.id} onClick={() => verEnGrafo(r)}>{seleccion?.id === r.id ? `✓ ${logistica.viendo}` : logistica.verGrafo}</button></td>
                        </>
                      )}
                  </tr>
                ))}
              </tbody>
            </table></div></>
          )}
        </Panel>
      </div>
    </div>
  )
}
