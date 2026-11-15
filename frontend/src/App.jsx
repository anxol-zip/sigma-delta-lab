// Reto Integrador - Lenguajes de Computacion · Checkpoint 2 (frontend)
// Angel Rugerio Jimenez  #201720
//
// Pantalla principal: encabezado con el estado del backend y una pestaña por cada uno
// de los 3 apartados de la plataforma. Arbol de componentes:
//
//   App
//   ├── EstadoApi                (indicador "API en linea")
//   ├── pestañas                 (botones role="tab")
//   └── un <section> por apartado
//       ├── apartados/Lenguajes.jsx
//       ├── apartados/Logistica.jsx
//       └── apartados/Performance.jsx
//
// Los apartados se quedan montados al cambiar de pestaña (solo se ocultan con el
// atributo hidden). Si se desmontaran, React borraria su estado y el usuario perderia
// lo que ya capturo o calculo.

import { useEffect, useRef, useState } from 'react'
import { obtener } from './api'
import Lenguajes from './apartados/Lenguajes'
import Logistica from './apartados/Logistica'
import Performance from './apartados/Performance'
import { ModoTecnicoContext, useModoTecnico } from './contextos/ModoTecnicoContext'
import { bienvenida, interfaz } from './contenido/bienvenida'
import { glosario } from './contenido/glosario'
import Termino from './componentes/Termino'

// Una entrada por pestaña; "componente" es la funcion de React que se dibuja en ella
const APARTADOS = [
  { id: 'inicio', numero: 'Σδ', titulo: 'Empieza aquí' },
  { id: 'lenguajes', numero: 1, titulo: 'Lenguajes y reglas de validación', componente: Lenguajes },
  { id: 'logistica', numero: 2, titulo: 'Logística y optimización', componente: Logistica },
  { id: 'performance', numero: 3, titulo: 'Desempeño de algoritmos', componente: Performance },
]

// Al abrir la pagina pregunta GET / al backend. Si responde, muestra cuantos endpoints
// tiene; si no, avisa como levantarlo.
function EstadoApi() {
  const tecnico = useModoTecnico()
  const [estado, setEstado] = useState({ tipo: 'revisando', texto: interfaz.conectando })

  // useEffect con [] = se ejecuta una sola vez, cuando el componente aparece en pantalla
  useEffect(() => {
    obtener('/')
      .then((datos) => setEstado({
        tipo: 'en-linea',
        texto: interfaz.conectado,
        endpoints: Object.keys(datos.endpoints).length,
      }))
      .catch(() => setEstado({
        tipo: 'fuera',
        texto: interfaz.desconectado,
      }))
  }, [])

  // tipo se usa como clase de CSS: .api.en-linea (verde) o .api.fuera (rojo)
  return <p className={`api ${estado.tipo}`} role="status">{estado.texto}{tecnico && <small> {estado.tipo === 'en-linea' ? `${estado.endpoints} endpoints` : 'Backend: uv run fastapi dev'}</small>}</p>
}

export default function App() {
  const [tecnico, setTecnico] = useState(() => { try { return localStorage.getItem('sigma-delta-modo-tecnico') === 'true' } catch { return false } })
  function cambiarModo(e) { const valor = e.target.checked; setTecnico(valor); try { localStorage.setItem('sigma-delta-modo-tecnico', String(valor)) } catch { /* almacenamiento no disponible */ } }
  function abrirModulo(id) { setActivo(id); pestanas.current[id]?.focus() }
  // id de la pestaña visible
  const [activo, setActivo] = useState(APARTADOS[0].id)
  // referencias a los botones de las pestañas, para poder darles el foco con el teclado
  const pestanas = useRef({})

  // Flecha derecha / izquierda cambia de pestaña (patron de tabs de WAI-ARIA).
  // El % hace que de la ultima se pase a la primera y viceversa.
  function teclado(e, indice) {
    const paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!paso && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    const siguiente = APARTADOS[e.key === 'Home' ? 0 : e.key === 'End' ? APARTADOS.length - 1 : (indice + paso + APARTADOS.length) % APARTADOS.length]
    setActivo(siguiente.id)
    pestanas.current[siguiente.id]?.focus()
  }

  return (
    <ModoTecnicoContext value={tecnico}>
      <header className="encabezado">
        <div className="encabezado-contenido">
          <div>
            <p className="materia">Lenguajes de Computación · Otoño 2026 · Reto Integrador</p>
            <h1>Sigma&amp;Delta Lab</h1><p className="ayuda">{interfaz.subtitulo}</p>
          </div>
          <div className="columna"><label className="interruptor"><input type="checkbox" checked={tecnico} onChange={cambiarModo} />Modo técnico</label><EstadoApi /></div>
        </div>
        {/* role, aria-selected y aria-controls le dicen a un lector de pantalla que esto
            son pestañas, cual esta elegida y que panel controla cada una.
            tabIndex: solo la pestaña activa recibe el foco con Tab; las demas, con flechas. */}
        <nav className="pestanas" role="tablist" aria-label="Apartados de la plataforma">
          {APARTADOS.map((a, i) => (
            <button key={a.id} type="button" role="tab" id={`tab-${a.id}`}
              ref={(el) => { pestanas.current[a.id] = el }}
              aria-selected={activo === a.id} aria-controls={`panel-${a.id}`}
              tabIndex={activo === a.id ? 0 : -1}
              onClick={() => setActivo(a.id)} onKeyDown={(e) => teclado(e, i)}>
              <span className="numero">{a.numero}</span> {a.titulo}
            </button>
          ))}
        </nav>
      </header>

      <main>
        {/* Se dibujan los 3 apartados siempre; hidden oculta los que no estan activos.
            "componente: Componente" renombra la variable con mayuscula, porque JSX
            solo trata como componente a los nombres que empiezan con mayuscula. */}
        {APARTADOS.map(({ id, componente: Componente }) => (
          <section key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={activo !== id}>
            {id === 'inicio' ? <div className="apartado bienvenida"><h2>{bienvenida.titulo}</h2><p>{bienvenida.descripcion}</p><p>{bienvenida.nombre}</p><ol>{bienvenida.modulos.map((texto) => <li key={texto}>{texto}</li>)}</ol><p>{bienvenida.ruta}</p><button type="button" className="primario" onClick={() => abrirModulo('lenguajes')}>Empezar con el módulo 1</button></div> : <Componente />}
          </section>
        ))}
        <details className="glosario"><summary>Consultar el glosario</summary><div className="terminos">{Object.keys(glosario).map((id) => <Termino key={id} id={id} />)}</div></details>
      </main>

      <footer className="pie">
        Angel Rugerio Jiménez · Axel García Arellano · Diego Navarro Sánchez · Yohualli Ollin Luna Reyes —
        {tecnico && <>Backend FastAPI (Checkpoint 1) · Frontend React + Vite (Checkpoint 2) · <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">Documentación del API (/docs)</a></>}
      </footer>
    </ModoTecnicoContext>
  )
}
