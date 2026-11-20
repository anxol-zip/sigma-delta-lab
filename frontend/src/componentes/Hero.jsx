// Portada: titular grande y las letras Σ y δ dibujadas como trazo de neón.
// Las letras son trazos SVG (no texto): así se pueden "escribir" con stroke-dashoffset
// y no dependen de que la fuente tenga letras griegas. pathLength="1" permite animar
// cualquier trazo de 1 a 0 sin medir su largo real.
// La animación se apaga sola con prefers-reduced-motion (ver App.css).
import { portada } from '../contenido/bienvenida'

export default function Hero({ empezar, abrirGlosario }) {
  return (
    <section className="hero" aria-labelledby="hero-titulo">
      <div className="hero-texto">
        <h1 id="hero-titulo">{portada.titulo}</h1>
        <p className="hero-lema">{portada.lema}</p>
        <div className="botones">
          <button type="button" className="primario" onClick={empezar}>{portada.empezar}</button>
          <button type="button" onClick={abrirGlosario}>{portada.glosario}</button>
        </div>
      </div>
      <div className="hero-simbolos" aria-hidden="true">
        <svg viewBox="0 0 520 430">
          {/* transición punteada de Σ a δ, como la flecha de un autómata */}
          <path className="trazo-eco" d="M120 380 C 200 420, 330 420, 390 395" />
          <path className="trazo sigma" pathLength="1" d="M215 92 V66 H52 L146 200 L52 334 H215 V308" />
          <path className="trazo delta" pathLength="1"
            d="M455 92 C 432 52, 342 44, 330 92 C 318 140, 462 168, 462 262 C 462 322, 420 356, 376 356 C 330 356, 292 320, 292 272 C 292 222, 334 192, 392 182" />
          <text className="hero-nota" x="134" y="372" textAnchor="middle">Σ = {'{'}a, b{'}'}</text>
          <text className="hero-nota" x="380" y="400" textAnchor="middle">δ(q0, a) = q1</text>
        </svg>
      </div>
    </section>
  )
}
