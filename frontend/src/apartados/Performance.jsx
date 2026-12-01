// Apartado 3 — Performance de algoritmos
// Comparativa empirica de los algoritmos de grafos (Actividades 12 y 13) sobre grafos de
// distinto tamaño, y analisis de complejidad de un programa en Python (Actividad 11).
//
// Dos paneles:
//   Comparativa  -> por cada tamaño n: POST /grafos/sintetico y luego los 7 algoritmos
//                   sobre ese grafo; junta tiempos, nodos y memoria en graficas y tabla
//   Complejidad  -> POST /complejidad/peor-caso o /mejor-caso con un archivo .py
//
// Lo unico que se CALCULA aqui (y no en el backend) es la brecha del agente viajero
// voraz contra el exacto; todo lo demas son valores que regreso el API.

import { useState } from 'react'
import { ALGORITMOS, ejecutarAlgoritmo, porId } from '../algoritmos'
import { enviar, subirArchivo } from '../api'
import Barras from '../componentes/Barras'
import Estado from '../componentes/Estado'
import Panel from '../componentes/Panel'
import Respuesta from '../componentes/Respuesta'
import { numero } from '../formato'
import { useLlamada } from '../useLlamada'
import Introduccion from '../componentes/Introduccion'
import Explicacion from '../componentes/Explicacion'
import Termino from '../componentes/Termino'
import { desempeno, resumirComparativa } from '../contenido/desempeno'

// Tamaños disponibles. 15 es el maximo del agente viajero exacto (MAX_NODOS_TSP_EXACTO)
const TAMANOS = [5, 8, 10, 12, 15]
// la serie (color) de cada algoritmo en las graficas: .serie-1 ... .serie-7 en App.css
const SERIE = { greedy: 1, star: 2, dijkstra: 3, tsp: 4, 'tsp-voraz': 5, bfs: 6, dfs: 7 }
// nombre corto del front ("Agente viajero exacto") en vez del largo del backend
// ("Agente viajero exacto (backtracking con poda)"), que se cortaba en las barras
const nombreCorto = (f) => porId(f.id)?.nombre ?? f.algoritmo

function Comparativa() {
  const [tamanos, setTamanos] = useState([5, 10, 15])          // los mismos de backend/ALGORITMOS.md
  const [densidad, setDensidad] = useState(1)                  // 1 = grafo completo
  const [semilla, setSemilla] = useState(2026)                 // misma semilla = mismos grafos
  const [logaritmica, setLogaritmica] = useState(true)
  const [progreso, setProgreso] = useState(null)               // { texto: 'Ejecutando A* con n = 10', hecho: 6, total: 15 }
  const llamada = useLlamada()

  // checkbox: si el tamaño ya esta, se quita; si no, se agrega y se ordena la lista
  function alternar(n) {
    setTamanos((actuales) =>
      actuales.includes(n) ? actuales.filter((t) => t !== n) : [...actuales, n].sort((a, b) => a - b))
  }

  // Todas las llamadas van en secuencia (una espera a la anterior), para que los tiempos
  // medidos por el backend no se estorben entre si.
  async function correr() {
    await llamada.ejecutar(async () => {
      const filas = []
      const total = tamanos.length * ALGORITMOS.length
      for (const n of tamanos) {
        // 1. un grafo por tamaño
        const { grafo } = await enviar('/grafos/sintetico', { nodos: n, densidad: Number(densidad), semilla: Number(semilla) })
        const nodos = Object.keys(grafo)
        // 2. el mismo problema para los 5: de A al ultimo nodo, sin limite de nodos
        //    (limiteNodos = n deja a Greedy y A* visitar el grafo completo)
        const problema = { grafo, origen: nodos[0], destino: nodos[nodos.length - 1], limiteNodos: n }
        for (const a of ALGORITMOS) {
          setProgreso({ texto: `Ejecutando ${a.nombre} con ${n} lugares (${filas.length + 1} de ${total})`, hecho: filas.length, total })
          try {
            // cada renglon guarda su n para poder agruparlo en las graficas
            filas.push({ n, ...(await ejecutarAlgoritmo(a, problema)) })
          } catch (error) {
            filas.push({ n, id: a.id, algoritmo: a.nombre, error: error.message })
          }
        }
      }
      setProgreso(null)
      return filas
    })
  }

  const filas = llamada.datos || []
  const correctas = filas.filter((f) => !f.error)

  // Convierte los renglones al formato que espera <Barras>: un grupo por tamaño y,
  // dentro, una barra por algoritmo con el valor de la metrica pedida.
  // ids (opcional) limita los algoritmos: la memoria en KB solo la mide la Actividad 13.
  const grupos = (metrica, ids = null) =>
    [...new Set(filas.map((f) => f.n))]
      .filter((n) => correctas.some((f) => f.n === n))
      .map((n) => ({
        nombre: `n = ${n}`,
        barras: correctas
          .filter((f) => f.n === n && (!ids || ids.includes(f.id)) && f[metrica] !== null)
          .map((f) => ({ etiqueta: nombreCorto(f), valor: f[metrica], serie: SERIE[f.id] })),
      }))

  // Que tan lejos queda la heuristica voraz del optimo del agente viajero:
  //   brecha = (costo voraz - costo exacto) / costo exacto · 100 %
  // 0 % = la voraz encontro el optimo. null si alguno de los dos no tuvo solucion.
  const brecha = (n) => {
    const exacto = correctas.find((f) => f.n === n && f.id === 'tsp')
    const voraz = correctas.find((f) => f.n === n && f.id === 'tsp-voraz')
    if (!exacto?.solucion || !voraz?.solucion) return null
    if (exacto.costo === 0) return voraz.costo === 0 ? 0 : null
    return ((voraz.costo - exacto.costo) / exacto.costo) * 100
  }

  return (
    <Panel titulo="Comparativa P vs NP vs heurística" actividad="Actividades 12 y 13"
      endpoints={['POST /grafos/sintetico', 'POST /search/…', 'POST /grafos/…']}>
      <p className="ayuda">{desempeno.comparativa}</p>
      <details className="mas-info"><summary>{desempeno.queEsPNP}</summary><p>{desempeno.clases}</p></details>
      <fieldset className="opciones">
        <legend>Tamaños del grafo (nodos)</legend>
        {TAMANOS.map((n) => (
          <label key={n} className={tamanos.includes(n) ? 'opcion activa' : 'opcion'}>
            <input type="checkbox" checked={tamanos.includes(n)} onChange={() => alternar(n)} /> {n}
          </label>
        ))}
      </fieldset>
      <div className="campos">
        <label>Densidad (1 = completo)<input type="number" min="0" max="1" step="0.1" value={densidad} onChange={(e) => setDensidad(e.target.value)} /></label>
        <label>Semilla<input type="number" value={semilla} onChange={(e) => setSemilla(e.target.value)} /></label>
      </div>
      <div className="botones">
        {/* deshabilitado mientras corre, para no lanzar dos comparativas a la vez */}
        <button type="button" className="primario" onClick={correr} disabled={tamanos.length === 0 || llamada.cargando}>
          Ejecutar comparativa
        </button>
        <label className="interruptor">
          <input type="checkbox" checked={logaritmica} onChange={(e) => setLogaritmica(e.target.checked)} />
          Escala logarítmica
        </label>
      </div>
      <details className="mas-info"><summary>{desempeno.queEsEscala}</summary><p>{desempeno.escala}</p></details>
      {tamanos.includes(15) && <p className="estado aviso">{desempeno.espera}</p>}
      <button type="button" disabled={llamada.cargando} onClick={() => { setTamanos([5]); setDensidad(1); setSemilla(2026) }}>Cargar ejemplo</button>
      {/* aqui el progreso sustituye al "Procesando…" generico, por eso cargando={false} */}
      {progreso && (
        <div className="estado cargando" aria-live="polite">
          <p><span className="spinner" aria-hidden="true" />{progreso.texto}…</p>
          <progress max={progreso.total} value={progreso.hecho} aria-label="Avance de la comparativa" />
        </div>
      )}
      <Estado cargando={false} error={llamada.error} />

      {filas.length > 0 && (
        <>
          <Explicacion>
            <ul>{resumirComparativa(filas, nombreCorto).map((linea) => <li key={linea}>{linea}</li>)}</ul>
            <p className="ayuda">{desempeno.alcance}</p>
          </Explicacion>
          <div className="rejilla">
            <Barras titulo="Tiempo de ejecución" unidad="ms" grupos={grupos('tiempo_ms')} logaritmica={logaritmica} />
            <Barras titulo="Nodos visitados / recorridos" unidad="nodos" grupos={grupos('nodos')} logaritmica={logaritmica} />
            <Barras titulo="Pico de memoria (tracemalloc)" unidad="KB" grupos={grupos('memoria_kb')} logaritmica={false} />
            <div className="nota">
              <h4>Brecha del agente viajero voraz contra el exacto</h4>
              <ul>
                {[...new Set(filas.map((f) => f.n))].map((n) => {
                  const b = brecha(n)
                  return (
                    <li key={n}>
                      n = {n}: {b === null ? 'sin dato' : b === 0 ? 'encontró el óptimo (0 %)' : `${numero(b, 1)} % más caro que el óptimo`}
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
          {/* todos los renglones, incluidos los que fallaron */}
          <div className="tabla-scroll"><table className="tabla">
            <caption>Resultados por tamaño y algoritmo</caption>
            <thead>
              <tr>
                <th scope="col">n</th><th scope="col">Algoritmo</th><th scope="col">Clase</th><th scope="col">Complejidad</th>
                <th scope="col">Costo</th><th scope="col">Nodos</th><th scope="col">Tiempo (ms)</th><th scope="col">Memoria</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f) => (
                <tr key={`${f.n}-${f.id}`}>
                  <td>{f.n}</td>
                  <th scope="row">{f.algoritmo}</th>
                  {f.error
                    ? <td colSpan="6" className="rechaza">✗ {f.error}</td>
                    : (
                      <>
                        <td>{f.clase}</td>
                        <td className="mono">{f.complejidad}</td>
                        <td>{f.solucion ? numero(f.costo) : '✗ sin solución'}</td>
                        <td>{f.nodos}</td>
                        <td>{numero(f.tiempo_ms, 4)}</td>
                        <td>{f.memoria}</td>
                      </>
                    )}
                </tr>
              ))}
            </tbody>
          </table></div>
        </>
      )}
    </Panel>
  )
}

// Programa precargado: una funcion O(n) (busqueda lineal) y una O(n^2) (dos for anidados),
// para que el resultado del analizador se pueda comprobar a mano.
const PROGRAMA_EJEMPLO = `def buscar(lista, objetivo):
    for i in range(len(lista)):
        if lista[i] == objetivo:
            return i
    return -1


def suma_de_productos(lista):
    n = len(lista)
    total = 0
    for i in range(n):
        for j in range(n):
            total += lista[i] * lista[j]
    return total
`

function Complejidad() {
  const [codigo, setCodigo] = useState(PROGRAMA_EJEMPLO)
  const [nombre, setNombre] = useState('programa.py')
  const llamada = useLlamada()

  // Al subir un archivo, su contenido se carga en el textarea (se puede editar antes de
  // mandarlo). archivo.text() lee el archivo en el navegador; aun no se envia nada.
  async function cargarArchivo(e) {
    const archivo = e.target.files[0]
    if (!archivo) return
    setNombre(archivo.name)
    setCodigo(await archivo.text())
  }

  // El endpoint espera un ARCHIVO, no texto: se arma un File con lo que haya en el
  // textarea y se manda como formulario (ver subirArchivo en api.js).
  // caso = 'peor-caso' o 'mejor-caso'
  function analizar(caso) {
    const archivo = new File([codigo], nombre, { type: 'text/x-python' })
    llamada.ejecutar(() => subirArchivo(`/complejidad/${caso}`, archivo))
  }

  // Auditoria con el modulo ast: el mismo codigo, pero como JSON y con respuesta JSON
  const auditoria = useLlamada()
  const auditar = () => auditoria.ejecutar(() => enviar('/complejidad/auditoria', { codigo }))
  const reporte = auditoria.datos

  // resultado = { nombre: 'programa_big_o.py', texto: '...programa anotado...' }
  const resultado = llamada.datos
  // URL temporal del navegador que apunta al texto anotado: la usa el boton "Descargar"
  const enlace = resultado ? `data:text/x-python;charset=utf-8,${encodeURIComponent(resultado.texto)}` : null

  return (
    <Panel titulo="Complejidad de un programa en Python" actividad="Actividad 11"
      endpoints={['POST /complejidad/peor-caso', 'POST /complejidad/mejor-caso', 'POST /complejidad/auditoria']}>
      <p className="ayuda">{desempeno.complejidad}</p>
      <div className="terminos"><Termino id="big-o" /><Termino id="big-omega" /><Termino id="ast" /></div>
      <div className="botones"><button type="button" onClick={() => { setCodigo(PROGRAMA_EJEMPLO); setNombre('programa.py') }}>Cargar ejemplo</button><a className="boton" href={`data:text/x-python;charset=utf-8,${encodeURIComponent(PROGRAMA_EJEMPLO)}`} download="ejemplo.py">Descargar ejemplo .py</a></div>
      <div className="campos">
        <label>Subir un archivo .py<input type="file" accept=".py,text/x-python" onChange={cargarArchivo} /></label>
      </div>
      {/* izquierda: el programa original;  derecha: el que regreso el backend */}
      <div className="dos-columnas">
        <label className="bloque">Programa ({nombre})
          <textarea rows="16" spellCheck="false" value={codigo} onChange={(e) => setCodigo(e.target.value)} />
        </label>
        <div className="bloque">
          <span className="rotulo">Programa anotado por el backend</span>
          {resultado
            ? <pre className="codigo">{resultado.texto}</pre>
            : <p className="vacio-grande">{desempeno.sinResultado}</p>}
        </div>
      </div>
      <div className="botones">
        <button type="button" className="primario" onClick={() => analizar('peor-caso')} disabled={!codigo.trim()}>
          Peor caso — Big-O
        </button>
        <button type="button" className="primario" onClick={() => analizar('mejor-caso')} disabled={!codigo.trim()}>
          Mejor caso — Big-Ω
        </button>
        <button type="button" onClick={auditar} disabled={!codigo.trim() || auditoria.cargando}>
          Auditar bucles (árbol de sintaxis)
        </button>
        {/* el atributo download hace que el enlace descargue el archivo en vez de abrirlo */}
        {enlace && <a className="boton" href={enlace} download={resultado.nombre}>Descargar {resultado.nombre}</a>}
      </div>
      {/* p. ej. "El archivo no es un programa de Python valido (linea 3): ..." */}
      <Estado cargando={llamada.cargando || auditoria.cargando} error={llamada.error || auditoria.error} />
      {reporte && (
        <div className="columna">
          <p className="ayuda">{desempeno.auditoria}</p>
          <dl className="metricas">
            <div><dt>Complejidad estimada</dt><dd className="mono">{reporte.complejidad_estimada} · {reporte.profundidad_maxima} nivel(es) de anidamiento</dd></div>
            <div><dt>Nodos del árbol (ast)</dt><dd>{reporte.nodos_ast}</dd></div>
            <div><dt>Ciclos encontrados</dt><dd>{reporte.bucles.length}</dd></div>
            <div><dt>Tiempo del análisis</dt><dd>{numero(reporte.tiempo_ms, 3)} ms</dd></div>
            <div><dt>Memoria</dt><dd>{reporte.memoria_kb} KB</dd></div>
          </dl>
          <Explicacion><p>{desempeno.explicarAuditoria(reporte)}</p></Explicacion>
          <div className="tabla-scroll"><table className="tabla">
            <caption>Ciclos del programa (los puntos marcan el anidamiento)</caption>
            <thead><tr><th scope="col">Línea</th><th scope="col">Ciclo</th><th scope="col">Función</th><th scope="col">Nivel</th><th scope="col">Aporta</th><th scope="col">Acumulada</th><th scope="col">Por qué</th></tr></thead>
            <tbody>{reporte.bucles.map((b, i) => (
              <tr key={i}>
                <td>{b.linea}</td>
                <td className="mono">{'· '.repeat(b.profundidad - 1)}{b.encabezado}</td>
                <td className="mono">{b.funcion ?? '—'}</td>
                <td>{b.profundidad}</td>
                <td className="mono">{b.factor}</td>
                <td className="mono">{b.acumulada}</td>
                <td>{b.razon}</td>
              </tr>
            ))}</tbody>
          </table></div>
          {reporte.funciones.length > 0 && <ul>{reporte.funciones.map((f) => (
            <li key={f.nombre}><span className="mono">{f.nombre}()</span> (línea {f.linea}): <span className="mono">{f.complejidad}</span></li>
          ))}</ul>}
          <Respuesta datos={reporte} />
        </div>
      )}
    </Panel>
  )
}

// Componente del apartado: texto introductorio y los dos paneles
export default function Performance() {
  return (
    <div className="apartado">
      <Introduccion contenido={desempeno} terminos={['p', 'np', 'np-dificil', 'heuristica', 'big-o', 'big-omega', 'ast']} />
      <Comparativa />
      <Complejidad />
    </div>
  )
}
