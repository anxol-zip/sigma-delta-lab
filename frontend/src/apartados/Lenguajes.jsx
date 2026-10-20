// Apartado 1 — Lenguajes y reglas de validacion
// Cadenas y lenguajes (Actividades 3 y 4) y evaluacion de cadenas sobre AFD / AFND (Actividad 6).
//
// Tres paneles, cada uno con su propio estado:
//   Cadenas              -> GET  /cadenas/concatenar|unir|invertir|potencia
//   OperacionesLenguaje  -> POST /lenguajes/union|interseccion|diferencia|concatenar|complemento|kleene
//   Automatas            -> POST /afd/evaluar  o  POST /afn/evaluar

import { useState } from 'react'
import { enviar, obtener } from '../api'
import Conjunto from '../componentes/Conjunto'
import Estado from '../componentes/Estado'
import Panel from '../componentes/Panel'
import Respuesta from '../componentes/Respuesta'
import { escribirLista, leerLista, mostrarCadena } from '../formato'
import { useLlamada } from '../useLlamada'

// ---------------------------------------------------------------------------
// Cadenas
// ---------------------------------------------------------------------------

// Un boton por operacion. "ruta" arma la URL del GET con los valores del formulario;
// las que no usan y o n simplemente las ignoran.
const OPERACIONES_CADENA = [
  { id: 'concatenar', simbolo: 'xy', nombre: 'Concatenar', ruta: (x, y) => `/cadenas/concatenar/${x}/${y}` },
  { id: 'unir', simbolo: '{x, y}', nombre: 'Unir', ruta: (x, y) => `/cadenas/unir/${x}/${y}` },
  { id: 'invertir', simbolo: 'xᴿ', nombre: 'Invertir x', ruta: (x) => `/cadenas/invertir/${x}` },
  { id: 'potencia', simbolo: 'xⁿ', nombre: 'Potencia de x', ruta: (x, _y, n) => `/cadenas/potencia/${x}/${n}` },
]

function Cadenas() {
  // un useState por campo del formulario (inputs controlados: React guarda el valor)
  const [x, setX] = useState('abc')
  const [y, setY] = useState('ba')
  const [n, setN] = useState(3)
  // ultima operacion elegida: para resaltar su boton y titular el resultado
  const [operacion, setOperacion] = useState(null)
  const llamada = useLlamada()

  function ejecutar(op) {
    setOperacion(op)
    const usaY = op.id === 'concatenar' || op.id === 'unir'
    // Las cadenas viajan en la URL (/cadenas/concatenar/abc/ba) y una URL no puede llevar
    // un segmento vacio: /cadenas/concatenar/abc/ daria 404. Se avisa antes de llamar.
    if (!x || (usaY && !y)) {
      llamada.ejecutar(() => Promise.reject(new Error('Las cadenas van en la URL: x (y y) no pueden ir vacias.')))
      return
    }
    // encodeURIComponent escapa caracteres que romperian la URL (espacios, /, #, ...)
    const ruta = op.ruta(encodeURIComponent(x), encodeURIComponent(y), n)
    llamada.ejecutar(() => obtener(ruta))
  }

  // ?. = si datos es null, resultado queda undefined en vez de tronar
  const resultado = llamada.datos?.resultado

  return (
    <Panel titulo="Operaciones con cadenas" actividad="Actividades 3 y 4" endpoints={['GET /cadenas/…']}>
      <div className="campos">
        <label>Cadena x<input value={x} onChange={(e) => setX(e.target.value)} /></label>
        <label>Cadena y<input value={y} onChange={(e) => setY(e.target.value)} /></label>
        <label>Exponente n<input type="number" min="0" max="50" value={n} onChange={(e) => setN(e.target.value)} /></label>
      </div>
      <div className="botones">
        {OPERACIONES_CADENA.map((op) => (
          <button key={op.id} type="button" onClick={() => ejecutar(op)}
            className={operacion?.id === op.id ? 'activo' : ''}>
            <span className="simbolo">{op.simbolo}</span> {op.nombre}
          </button>
        ))}
      </div>
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {resultado !== undefined && (
        <div className="resultado">
          <span className="resultado-titulo">{operacion?.nombre} =</span>
          {/* "unir" regresa una lista ({x, y}); las demas, una sola cadena */}
          {Array.isArray(resultado)
            ? <Conjunto cadenas={resultado} />
            : <span className="cadena grande">{mostrarCadena(resultado)}</span>}
        </div>
      )}
    </Panel>
  )
}

// ---------------------------------------------------------------------------
// Lenguajes
// ---------------------------------------------------------------------------

// "usa" = que campos del formulario necesita cada operacion. Los demas se deshabilitan
// para que el usuario no llene algo que no se va a usar (prevencion de errores, Nielsen #5).
// El id es la ultima parte de la ruta: /lenguajes/<id>
const OPERACIONES_LENGUAJE = [
  { id: 'union', simbolo: 'L ∪ M', usa: ['L', 'M'] },
  { id: 'interseccion', simbolo: 'L ∩ M', usa: ['L', 'M'] },
  { id: 'diferencia', simbolo: 'L − M', usa: ['L', 'M'] },
  { id: 'concatenar', simbolo: 'LM', usa: ['L', 'M'] },
  { id: 'complemento', simbolo: 'Σ≤ᵏ − L', usa: ['L', 'sigma', 'k'] },
  { id: 'kleene', simbolo: 'L*', usa: ['L', 'k'] },
]

function OperacionesLenguaje() {
  // ejercicio de la Actividad 3, el mismo que esta precargado en /docs.
  // Los lenguajes se guardan como TEXTO ("λ, a, b") y se convierten a lista al enviar.
  const [L, setL] = useState('λ, a, b')
  const [M, setM] = useState('b, aa')
  const [sigma, setSigma] = useState('a, b')
  const [k, setK] = useState(2)
  const [operacion, setOperacion] = useState(OPERACIONES_LENGUAJE[0])
  const llamada = useLlamada()

  const usa = (campo) => operacion.usa.includes(campo)

  function ejecutar() {
    // Se mandan siempre los 4 campos del modelo Lenguaje (src/lenguajes/esquemas.py);
    // cada endpoint del backend lee solo los que necesita.
    const cuerpo = { L: leerLista(L), M: leerLista(M), sigma: leerLista(sigma), k: Number(k) }
    llamada.ejecutar(() => enviar(`/lenguajes/${operacion.id}`, cuerpo))
  }

  // Para calcular M − L sin un endpoint extra: se intercambian L y M y se usa L − M
  function intercambiar() {
    setL(M)
    setM(L)
  }

  const resultado = llamada.datos?.resultado

  return (
    <Panel titulo="Operaciones con lenguajes" actividad="Actividades 3 y 4" endpoints={['POST /lenguajes/…']}>
      {/* radios: solo una operacion a la vez */}
      <fieldset className="opciones">
        <legend>Operación</legend>
        {OPERACIONES_LENGUAJE.map((op) => (
          <label key={op.id} className={operacion.id === op.id ? 'opcion activa' : 'opcion'}>
            <input type="radio" name="op-lenguaje" checked={operacion.id === op.id}
              onChange={() => setOperacion(op)} />
            {op.simbolo}
          </label>
        ))}
      </fieldset>
      <p className="ayuda">Separa las cadenas con comas. La cadena vacía se escribe <strong>λ</strong>.</p>
      <div className="campos">
        <label>Lenguaje L<input value={L} onChange={(e) => setL(e.target.value)} /></label>
        <label>Lenguaje M<input value={M} disabled={!usa('M')} onChange={(e) => setM(e.target.value)} /></label>
        <label>Alfabeto Σ<input value={sigma} disabled={!usa('sigma')} onChange={(e) => setSigma(e.target.value)} /></label>
        <label>k<input type="number" min="0" max="6" value={k} disabled={!usa('k')} onChange={(e) => setK(e.target.value)} /></label>
      </div>
      <div className="botones">
        <button type="button" className="primario" onClick={ejecutar}>Calcular {operacion.simbolo}</button>
        <button type="button" onClick={intercambiar}>Intercambiar L ↔ M</button>
      </div>
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {resultado && (
        <>
          <div className="resultado">
            <span className="resultado-titulo">{operacion.simbolo} =</span>
            <Conjunto cadenas={resultado} />
          </div>
          {/* El resultado se puede reutilizar como entrada de otra operacion,
              p. ej. LM y luego (LM) ∪ M */}
          <div className="botones">
            <button type="button" onClick={() => setL(escribirLista(resultado))}>Usar como L</button>
            <button type="button" onClick={() => setM(escribirLista(resultado))}>Usar como M</button>
          </div>
          <Respuesta datos={llamada.datos} />
        </>
      )}
    </Panel>
  )
}

// ---------------------------------------------------------------------------
// Automatas
// ---------------------------------------------------------------------------

// Automatas de ejemplo para no tener que escribir la tabla desde cero.
// El AFD y el AFND son los ejemplos del esquema de la Actividad 6 (src/automatas/__init__.py);
// el AFND-ε se agrego aqui para mostrar la columna de transiciones vacias.
// tabla[estado][simbolo] = destino   (AFD: un estado;  AFND: lista de estados)
const EJEMPLOS_AUTOMATA = {
  afd: {
    nombre: 'AFD — cadenas sobre {a, b} que contienen "ab"',
    tipo: 'afd',
    inicial: 'q0',
    finales: 'q2',
    tabla: {
      q0: { a: 'q1', b: 'q0' },
      q1: { a: 'q1', b: 'q2' },
      q2: { a: 'q2', b: 'q2' },
    },
    cadenas: 'ab, ba, aab, bbb, λ',
  },
  afn: {
    nombre: 'AFND — cadenas que terminan en "ab"',
    tipo: 'afn',
    inicial: 'q0',
    finales: 'q2',
    tabla: {
      q0: { a: ['q0', 'q1'], b: ['q0'] },
      q1: { b: ['q2'] },
      q2: {},
    },
    cadenas: 'aab, abab, ba, abb',
  },
  afne: {
    nombre: 'AFND-ε — a*b* (transición vacía de q0 a q1)',
    tipo: 'afn',
    inicial: 'q0',
    finales: 'q1',
    tabla: {
      q0: { a: ['q0'], 'ε': ['q1'] },
      q1: { b: ['q1'] },
    },
    cadenas: 'λ, aab, abb, ba',
  },
}

// Dibuja la tabla de transicion como en clase: un renglon por estado, una columna por
// simbolo; → marca el estado inicial y * los finales. Se actualiza mientras se escribe
// el JSON, asi el usuario ve si su automata quedo como lo pensaba.
function TablaTransicion({ tabla, inicial, finales }) {
  const estados = Object.keys(tabla)
  // simbolos = todas las llaves que aparecen en algun renglon, sin repetir (Set)
  const simbolos = [...new Set(estados.flatMap((q) => Object.keys(tabla[q])))].sort()
  // celda vacia -> "—";  lista -> "{q0, q1}";  un estado -> "q1"
  const celda = (destino) =>
    destino === undefined ? '—' : Array.isArray(destino) ? `{${destino.join(', ')}}` : destino
  return (
    <table className="tabla">
      <caption>Tabla de transición (→ inicial, * final)</caption>
      <thead>
        <tr><th scope="col">Estado</th>{simbolos.map((s) => <th key={s} scope="col">{s === '' ? 'ε' : s}</th>)}</tr>
      </thead>
      <tbody>
        {estados.map((q) => (
          <tr key={q}>
            <th scope="row">{q === inicial ? '→ ' : ''}{finales.includes(q) ? '* ' : ''}{q}</th>
            {simbolos.map((s) => <td key={s}>{celda(tabla[q][s])}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Automatas() {
  const [ejemplo, setEjemplo] = useState('afd')
  const [tipo, setTipo] = useState('afd')                  // 'afd' o 'afn': decide el endpoint
  const [inicial, setInicial] = useState(EJEMPLOS_AUTOMATA.afd.inicial)
  const [finales, setFinales] = useState(EJEMPLOS_AUTOMATA.afd.finales)
  // la tabla se edita como texto JSON en un <textarea>
  const [tablaTexto, setTablaTexto] = useState(JSON.stringify(EJEMPLOS_AUTOMATA.afd.tabla, null, 2))
  const [cadenas, setCadenas] = useState(EJEMPLOS_AUTOMATA.afd.cadenas)
  const llamada = useLlamada()

  // al elegir un ejemplo se llenan todos los campos con sus valores
  function cargarEjemplo(id) {
    const e = EJEMPLOS_AUTOMATA[id]
    setEjemplo(id)
    setTipo(e.tipo)
    setInicial(e.inicial)
    setFinales(e.finales)
    setTablaTexto(JSON.stringify(e.tabla, null, 2))
    setCadenas(e.cadenas)
  }

  // En cada render se intenta convertir el texto en objeto. Si el JSON esta mal escrito,
  // se muestra el error y el boton de evaluar se deshabilita, en vez de mandar basura.
  // (No es estado: se calcula a partir de tablaTexto cada vez que este cambia.)
  let tabla = null
  let errorTabla = null
  try {
    tabla = JSON.parse(tablaTexto)
    // debe ser un objeto { ... }, no una lista, un numero o null
    if (typeof tabla !== 'object' || Array.isArray(tabla) || tabla === null) throw new Error()
  } catch {
    errorTabla = 'La tabla no es un JSON válido: { "estado": { "símbolo": destino } }'
    tabla = null
  }
  const listaFinales = leerLista(finales)

  function evaluar() {
    // mismo cuerpo que los modelos AFD / AFN del backend
    const cuerpo = {
      estado_inicial: inicial.trim(),
      estados_finales: listaFinales,
      tabla_transicion: tabla,
      cadenas: leerLista(cadenas),
    }
    llamada.ejecutar(() => enviar(`/${tipo}/evaluar`, cuerpo))
  }

  const datos = llamada.datos

  return (
    <Panel titulo="Autómatas finitos: AFD y AFND" actividad="Actividad 6" endpoints={['POST /afd/evaluar', 'POST /afn/evaluar']}>
      <div className="campos">
        <label>Ejemplo
          <select value={ejemplo} onChange={(e) => cargarEjemplo(e.target.value)}>
            {Object.entries(EJEMPLOS_AUTOMATA).map(([id, e]) => <option key={id} value={id}>{e.nombre}</option>)}
          </select>
        </label>
        <label>Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
            <option value="afd">AFD (δ: Q × Σ → Q)</option>
            <option value="afn">AFND / AFND-ε (Δ: Q × (Σ ∪ {'{ε}'}) → P(Q))</option>
          </select>
        </label>
        <label>Estado inicial<input value={inicial} onChange={(e) => setInicial(e.target.value)} /></label>
        <label>Estados finales<input value={finales} onChange={(e) => setFinales(e.target.value)} /></label>
      </div>
      <div className="dos-columnas">
        {/* izquierda: el JSON editable;  derecha: la misma tabla dibujada */}
        <label className="bloque">Tabla de transición (JSON)
          <textarea rows="9" spellCheck="false" value={tablaTexto} onChange={(e) => setTablaTexto(e.target.value)}
            aria-invalid={errorTabla ? 'true' : 'false'} />
          {errorTabla && <span className="estado error">✗ {errorTabla}</span>}
        </label>
        {tabla && <TablaTransicion tabla={tabla} inicial={inicial.trim()} finales={listaFinales} />}
      </div>
      <label className="bloque">Cadenas a evaluar (separadas por coma, λ = vacía)
        <input value={cadenas} onChange={(e) => setCadenas(e.target.value)} />
      </label>
      <div className="botones">
        <button type="button" className="primario" onClick={evaluar} disabled={!tabla}>Evaluar cadenas</button>
      </div>
      {/* errores del backend, p. ej. "El estado inicial 'q9' no aparece en el automata." */}
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {datos && (
        <>
          {/* lo que el backend dedujo del automata: tipo, Q y Σ */}
          <p className="ayuda">
            <strong>{datos.tipo}</strong> · {datos.definicion_formal} · Q = {'{'}{datos.estados_totales.join(', ')}{'}'} ·
            Σ = {'{'}{datos.alfabeto.join(', ')}{'}'}
          </p>
          <table className="tabla">
            <caption>
              Resultado: {datos.resumen.aceptadas.length} aceptadas, {datos.resumen.rechazadas.length} rechazadas
            </caption>
            <thead>
              <tr><th scope="col">Cadena</th><th scope="col">Veredicto</th><th scope="col">Recorrido</th><th scope="col">Motivo</th></tr>
            </thead>
            <tbody>
              {datos.resultados.map((r, i) => {
                // El AFD reporta "recorrido" (q0 --a--> q1 ...) y el AFND "camino_de_aceptacion".
                // ?? toma el primero que no sea null/undefined; si no hay ninguno, los pasos.
                const nt = r.notacion_transicion
                const recorrido = nt.recorrido ?? nt.camino_de_aceptacion ?? (nt.pasos || []).map(String).join(' · ')
                return (
                  <tr key={i}>
                    <td className="mono">{r.cadena}</td>
                    {/* ✓ / ✗ + texto: el veredicto no depende solo del color verde o rojo */}
                    <td className={r.aceptada ? 'acepta' : 'rechaza'}>{r.aceptada ? '✓ Aceptada' : '✗ Rechazada'}</td>
                    <td className="mono">{recorrido || '—'}</td>
                    <td>{r.motivo}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <Respuesta datos={datos} />
        </>
      )}
    </Panel>
  )
}

// Componente del apartado: texto introductorio y los tres paneles
export default function ApartadoLenguajes() {
  return (
    <div className="apartado">
      <p className="intro">
        Reglas de validación de un lenguaje: operaciones sobre cadenas y lenguajes finitos, y la
        aceptación o rechazo de cadenas por un autómata finito (determinista o no determinista, con ε).
      </p>
      <div className="rejilla">
        <Cadenas />
        <OperacionesLenguaje />
      </div>
      <Automatas />
    </div>
  )
}
