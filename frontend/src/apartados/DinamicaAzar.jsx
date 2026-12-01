// Apartado 4 — Dinámica y azar
// Corte de varillas (Actividad 15) y algoritmos probabilistas (Actividad 17).
//
//   Varillas        -> POST /dinamica/varillas
//   Probabilistas   -> POST /probabilistas/benchmark, /miller-rabin, /quicksort

import { useState } from 'react'
import { enviar } from '../api'
import Barras from '../componentes/Barras'
import Estado from '../componentes/Estado'
import Explicacion from '../componentes/Explicacion'
import Introduccion from '../componentes/Introduccion'
import Panel from '../componentes/Panel'
import Respuesta from '../componentes/Respuesta'
import { azar, explicarBenchmark, explicarVarilla } from '../contenido/azar'
import { numero } from '../formato'
import { useLlamada } from '../useLlamada'

const leerNumeros = (texto) => texto.split(',').map((x) => x.trim()).filter(Boolean).map(Number)

// ---------------------------------------------------------------------------
// Corte de varillas
// ---------------------------------------------------------------------------

function Varillas() {
  const [n, setN] = useState(15)
  const [precios, setPrecios] = useState('1, 5, 8, 9, 10, 17, 17, 20, 24, 30')
  const llamada = useLlamada()
  const crecimiento = useLlamada()
  const datos = llamada.datos
  const cuerpo = (largo) => ({ n: Number(largo), precios: [0, ...leerNumeros(precios)], comparar_recursivo: true })

  const calcular = () => llamada.ejecutar(() => enviar('/dinamica/varillas', cuerpo(n)))
  const verCrecimiento = () => crecimiento.ejecutar(async () => {
    const filas = []
    for (const largo of [5, 10, 15, 20]) filas.push(await enviar('/dinamica/varillas', cuerpo(largo)))
    return filas
  })

  const grupos = (metrica) => (crecimiento.datos || []).map((d) => ({
    nombre: `n = ${d.n}`,
    barras: [
      { etiqueta: 'Recursivo O(2ⁿ)', valor: d.recursivo?.[metrica] ?? 0, serie: 4 },
      { etiqueta: 'Tabulación O(n²)', valor: d.tabulacion[metrica], serie: 3 },
    ],
  }))

  return (
    <Panel titulo="Corte de varillas: tabulación vs recursión" actividad="Actividad 15" endpoints={['POST /dinamica/varillas']}>
      <p className="ayuda">{azar.varillas}</p>
      <div className="campos">
        <label>Largo de la varilla n<input type="number" min="0" max="500" value={n} onChange={(e) => setN(e.target.value)} /></label>
        <label>Precios por largo<input className="mono" value={precios} onChange={(e) => setPrecios(e.target.value)} /></label>
      </div>
      <p className="ayuda">{azar.precios}</p>
      <div className="botones">
        <button type="button" className="primario" onClick={calcular} disabled={llamada.cargando}>Calcular cortes</button>
        <button type="button" onClick={verCrecimiento} disabled={crecimiento.cargando}>Ver crecimiento (n = 5 a 20)</button>
      </div>
      <Estado cargando={llamada.cargando || crecimiento.cargando} error={llamada.error || crecimiento.error} />
      {datos && (
        <div className="columna">
          {/* la varilla dibujada: un tramo por corte, ancho proporcional a su largo */}
          <div className="varilla" role="img" aria-label={`Cortes: ${datos.cortes.join(' + ')}`}>
            {datos.cortes.map((c, i) => <span key={i} style={{ flexGrow: c }}>{c}</span>)}
          </div>
          <dl className="metricas">
            <div><dt>Ingreso máximo</dt><dd>${datos.ingreso_maximo} · cortes {datos.cortes.join(' + ')}</dd></div>
            <div><dt>Tabulación O(n²)</dt><dd>{numero(datos.tabulacion.tiempo_ms, 4)} ms · {datos.tabulacion.operaciones} op. · {datos.tabulacion.memoria_kb} KB</dd></div>
            <div><dt>Recursivo O(2ⁿ)</dt><dd>{datos.recursivo ? `${numero(datos.recursivo.tiempo_ms, 4)} ms · ${numero(datos.recursivo.operaciones, 0)} llamadas · ${datos.recursivo.memoria_kb} KB` : 'no se corrió'}</dd></div>
          </dl>
          <Explicacion><p>{explicarVarilla(datos)}</p></Explicacion>
          {datos.n <= 30 && <div className="tabla-scroll"><table className="tabla">
            <caption>Tabla de la tabulación: r[j] = mejor ingreso para largo j · s[j] = primer corte</caption>
            <thead><tr><th scope="col">j</th>{datos.tabla_r.map((_, j) => <th key={j} scope="col">{j}</th>)}</tr></thead>
            <tbody>
              <tr><th scope="row">r[j]</th>{datos.tabla_r.map((v, j) => <td key={j}>{v}</td>)}</tr>
              <tr><th scope="row">s[j]</th>{datos.tabla_s.map((v, j) => <td key={j}>{v}</td>)}</tr>
            </tbody>
          </table></div>}
          <Respuesta datos={datos} />
        </div>
      )}
      {crecimiento.datos && (
        <div className="columna">
          <p className="ayuda">{azar.crecimiento}</p>
          <div className="rejilla">
            <Barras titulo="Tiempo" unidad="ms" grupos={grupos('tiempo_ms')} logaritmica />
            <Barras titulo="Llamadas / operaciones" unidad="cantidad" grupos={grupos('operaciones')} logaritmica />
          </div>
        </div>
      )}
    </Panel>
  )
}

// ---------------------------------------------------------------------------
// Monte Carlo vs Las Vegas
// ---------------------------------------------------------------------------

const TAMANOS = [100, 1000, 10000, 20000]

function Benchmark() {
  const [tamanos, setTamanos] = useState([100, 1000, 10000])
  const [k, setK] = useState(10)
  const [ensayos, setEnsayos] = useState(5000)
  const llamada = useLlamada()
  const d = llamada.datos

  const alternar = (t) => setTamanos((ts) => (ts.includes(t) ? ts.filter((x) => x !== t) : [...ts, t].sort((a, b) => a - b)))
  const correr = () => llamada.ejecutar(() => enviar('/probabilistas/benchmark', {
    tamanos, k: Number(k), ensayos_error: Number(ensayos), valores_k: [1, 2, 3, 5, 10],
  }))

  const porN = (metrica) => [...new Set((d?.tiempo_vs_n || []).map((f) => f.n))].map((n) => ({
    nombre: `N = ${n.toLocaleString('es-MX')}`,
    barras: d.tiempo_vs_n.filter((f) => f.n === n).map((f, i) => ({
      etiqueta: i === 0 ? `Miller-Rabin k=${d.tiempo_vs_n[0].algoritmo.match(/k=(\d+)/)?.[1]}` : 'Quicksort aleatorizado',
      valor: f[metrica], serie: i === 0 ? 4 : 2,
    })),
  }))
  const errorK = (d?.error_vs_k || []).map((f) => ({
    nombre: `k = ${f.k}`,
    barras: [
      { etiqueta: 'Error medido', valor: f.error_empirico_pct, serie: 4 },
      { etiqueta: 'Error teórico', valor: f.error_teorico_pct, serie: 5 },
      { etiqueta: 'Cota 4⁻ᵏ', valor: f.cota_pct, serie: 1 },
    ],
  }))

  return (
    <Panel titulo="Benchmark en vivo: Monte Carlo vs Las Vegas" actividad="Actividad 17" endpoints={['POST /probabilistas/benchmark']}>
      <p className="ayuda">{azar.probabilistas}</p>
      <fieldset className="opciones">
        <legend>Tamaños N</legend>
        {TAMANOS.map((t) => (
          <label key={t} className={tamanos.includes(t) ? 'opcion activa' : 'opcion'}>
            <input type="checkbox" checked={tamanos.includes(t)} onChange={() => alternar(t)} /> {t.toLocaleString('es-MX')}
          </label>
        ))}
      </fieldset>
      <div className="campos">
        <label>Rondas k de Miller-Rabin<input type="number" min="1" max="100" value={k} onChange={(e) => setK(e.target.value)} /></label>
        <label>Ensayos para medir el error<input type="number" min="100" max="50000" step="100" value={ensayos} onChange={(e) => setEnsayos(e.target.value)} /></label>
      </div>
      <div className="botones">
        <button type="button" className="primario" onClick={correr} disabled={llamada.cargando || !tamanos.length}>Correr benchmark</button>
      </div>
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {d && (
        <div className="columna">
          <Explicacion><ul>{explicarBenchmark(d).map((l) => <li key={l}>{l}</li>)}</ul><p className="ayuda">{d.conclusion}</p></Explicacion>
          <div className="rejilla">
            <Barras titulo="Tiempo medio contra N" unidad="ms" grupos={porN('tiempo_medio_ms')} logaritmica />
            <Barras titulo="Error de Miller-Rabin contra k" unidad="%" grupos={errorK} logaritmica />
          </div>
          <p className="ayuda">{azar.errorK}</p>
          <div className="tabla-scroll"><table className="tabla">
            <caption>Resultados por tamaño</caption>
            <thead><tr><th scope="col">N</th><th scope="col">Algoritmo</th><th scope="col">Tiempo (ms)</th><th scope="col">Desv. (ms)</th><th scope="col">Memoria (KB)</th><th scope="col">Error</th></tr></thead>
            <tbody>{d.tiempo_vs_n.map((f) => (
              <tr key={`${f.n}-${f.algoritmo}`}><td>{f.n.toLocaleString('es-MX')}</td><td>{f.algoritmo}</td><td>{numero(f.tiempo_medio_ms, 3)}</td><td>{numero(f.tiempo_desv_ms, 3)}</td><td>{numero(f.memoria_kb, 2)}</td><td>{f.error_pct} %</td></tr>
            ))}</tbody>
          </table></div>
          <Respuesta datos={d} />
        </div>
      )}
    </Panel>
  )
}

function MillerRabin() {
  const [numeros, setNumeros] = useState('97, 561, 703, 1891, 1000003')
  const [k, setK] = useState(1)
  const llamada = useLlamada()
  const d = llamada.datos
  const probar = () => llamada.ejecutar(() => enviar('/probabilistas/miller-rabin', { numeros: leerNumeros(numeros), k: Number(k) }))
  return (
    <Panel titulo="Miller-Rabin (Monte Carlo)" actividad="Actividad 17" endpoints={['POST /probabilistas/miller-rabin']}>
      <p className="ayuda">{azar.millerRabin}</p>
      <div className="campos">
        <label>Números<input className="mono" value={numeros} onChange={(e) => setNumeros(e.target.value)} /></label>
        <label>Rondas k<input type="number" min="1" max="100" value={k} onChange={(e) => setK(e.target.value)} /></label>
      </div>
      <div className="botones"><button type="button" className="primario" onClick={probar} disabled={llamada.cargando}>Probar primalidad</button></div>
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {d && (
        <div className="columna">
          <div className="tabla-scroll"><table className="tabla">
            <caption>{d.errores} error(es) con k = {d.k} · cota {d.cota_error} · {numero(d.tiempo_ms, 4)} ms</caption>
            <thead><tr><th scope="col">Número</th><th scope="col">Monte Carlo dice</th><th scope="col">En realidad</th><th scope="col">Rondas</th><th scope="col">Testigo</th></tr></thead>
            <tbody>{d.resultados.map((r) => (
              <tr key={r.numero}>
                <td className="mono">{r.numero.toLocaleString('es-MX')}</td>
                <td className={r.correcto ? 'acepta' : 'rechaza'}>{r.monte_carlo_dice_primo ? 'primo' : 'compuesto'} {r.correcto ? '✓' : '✗ se equivocó'}</td>
                <td>{r.realmente_primo ? 'primo' : 'compuesto'}</td>
                <td>{r.rondas_usadas}</td>
                <td className="mono">{r.testigo ?? '—'}</td>
              </tr>
            ))}</tbody>
          </table></div>
          <Respuesta datos={d} />
        </div>
      )}
    </Panel>
  )
}

function Quicksort() {
  const [n, setN] = useState(5000)
  const [repeticiones, setRepeticiones] = useState(8)
  const llamada = useLlamada()
  const d = llamada.datos
  const ordenar = () => llamada.ejecutar(() => enviar('/probabilistas/quicksort', { n: Number(n), repeticiones: Number(repeticiones) }))
  return (
    <Panel titulo="Quicksort aleatorizado (Las Vegas)" actividad="Actividad 17" endpoints={['POST /probabilistas/quicksort']}>
      <p className="ayuda">{azar.quicksort}</p>
      <div className="campos">
        <label>Tamaño del arreglo<input type="number" min="1" max="100000" value={n} onChange={(e) => setN(e.target.value)} /></label>
        <label>Repeticiones<input type="number" min="2" max="100" value={repeticiones} onChange={(e) => setRepeticiones(e.target.value)} /></label>
      </div>
      <div className="botones"><button type="button" className="primario" onClick={ordenar} disabled={llamada.cargando}>Ordenar varias veces</button></div>
      <Estado cargando={llamada.cargando} error={llamada.error} />
      {d && (
        <div className="columna">
          <dl className="metricas">
            <div><dt>¿Siempre correcto?</dt><dd>{d.siempre_correcto ? '✓ Sí, en todas las corridas' : '✗ No'}</dd></div>
            <div><dt>Tiempo</dt><dd>{numero(d.tiempo_medio_ms, 3)} ± {numero(d.tiempo_desv_ms, 3)} ms</dd></div>
            <div><dt>Comparaciones esperadas</dt><dd>{numero(d.comparaciones_esperadas, 0)}</dd></div>
            <div><dt>Memoria</dt><dd>{d.memoria_kb} KB</dd></div>
          </dl>
          <Barras titulo="Comparaciones por corrida (mismo arreglo)" unidad="comparaciones"
            grupos={[{ nombre: `n = ${d.n.toLocaleString('es-MX')}`, barras: d.corridas.map((c) => ({ etiqueta: `Corrida ${c.corrida}`, valor: c.comparaciones, serie: 2 })) }]} />
          <Respuesta datos={d} />
        </div>
      )}
    </Panel>
  )
}

export default function DinamicaAzar() {
  return (
    <div className="apartado">
      <Introduccion contenido={azar} terminos={['recursion', 'programacion-dinamica', 'tabulacion', 'aleatorizado', 'monte-carlo', 'las-vegas', 'primo', 'pivote']} />
      <Varillas />
      <Benchmark />
      <div className="rejilla">
        <MillerRabin />
        <Quicksort />
      </div>
    </div>
  )
}
