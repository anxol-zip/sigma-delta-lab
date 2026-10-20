import { numero } from '../formato'

// Grafica de barras horizontales agrupadas (p. ej. tiempo por algoritmo y tamaño de grafo).
// Se hace con <div> y CSS, sin libreria de graficas: el largo de cada barra es un width en %.
//
// Props:
//   titulo, unidad   texto del encabezado, p. ej. "Tiempo de ejecucion" (ms)
//   grupos           [{ nombre: 'n = 5', barras: [{ etiqueta, valor, serie }] }, ...]
//                    serie = numero del 1 al 5 que elige el color (.serie-1 ... .serie-5)
//   logaritmica      true = el largo usa log10(1 + valor)
//
// Por que escala logaritmica: con 15 nodos el agente viajero exacto tarda ~1500 ms y
// Dijkstra ~0.03 ms. En escala lineal la barra de Dijkstra mide 0.002 % y no se ve;
// con log se pueden comparar O(n!) y O((V + E) log V) en la misma grafica.
export default function Barras({ titulo, unidad, grupos, logaritmica = false }) {
  // todos los valores positivos de todas las barras, para saber cual es el maximo
  const valores = grupos.flatMap((g) => g.barras.map((b) => b.valor)).filter((v) => v > 0)
  if (valores.length === 0) return null

  // el 1 + evita log10(0) = -infinito
  const escala = (v) => (logaritmica ? Math.log10(1 + v) : v)
  // la barra mas larga mide 100 %; las demas, en proporcion a ella
  const maximo = Math.max(...valores.map(escala))

  return (
    <figure className="barras">
      <figcaption>
        {titulo} <span className="unidad">({unidad}{logaritmica ? ', escala log' : ''})</span>
      </figcaption>
      {grupos.map((g) => (
        <div key={g.nombre} className="barras-grupo">
          <div className="barras-nombre">{g.nombre}</div>
          {g.barras.map((b) => (
            // cada fila: etiqueta | pista con la barra | valor exacto en numero
            <div key={b.etiqueta} className="barra-fila">
              <span className="barra-etiqueta">{b.etiqueta}</span>
              <span className="barra-pista">
                {/* Math.max(1, ...) = minimo 1 % para que hasta el valor mas chico se vea */}
                <span className={`barra serie-${b.serie}`}
                  style={{ width: `${Math.max(1, (escala(b.valor) / maximo) * 100)}%` }} />
              </span>
              <span className="barra-valor">{numero(b.valor, 3)}</span>
            </div>
          ))}
        </div>
      ))}
    </figure>
  )
}
