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
  { id: 'inicio', numero: 'Σδ', titulo: 'Empieza aquí', corto: 'Inicio' },
  { id: 'lenguajes', numero: 1, titulo: 'Lenguajes y reglas de validación', corto: 'Lenguajes', componente: Lenguajes },
  { id: 'logistica', numero: 2, titulo: 'Logística y optimización', corto: 'Rutas', componente: Logistica },
  { id: 'performance', numero: 3, titulo: 'Desempeño de algoritmos', corto: 'Desempeño', componente: Performance },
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

// Portada: qué es, por qué se llama así y una tarjeta por módulo. Cada tarjeta es un
// botón completo (no solo el texto), así el área de clic es grande también en celular.
function Bienvenida({ abrirModulo }) {
  return (
    <div className="bienvenida">
      <div className="bienvenida-hero">
        <p className="marca" aria-hidden="true">Σδ</p>
        <div>
          <h2>{bienvenida.titulo}</h2>
          <p>{bienvenida.descripcion}</p>
          <p className="ayuda">{bienvenida.nombre}</p>
        </div>
      </div>
      <ol className="tarjetas-modulo">
        {bienvenida.modulos.map((m) => {
          const apartado = APARTADOS.find((a) => a.id === m.id)
          return (
            <li key={m.id}>
              <button type="button" className="tarjeta-modulo" onClick={() => abrirModulo(m.id)}>
                <span className="numero">{apartado.numero}</span>
                <strong>{apartado.titulo}</strong>
                <span>{m.texto}</span>
                <span className="prueba">{m.prueba}</span>
                <span className="ir">{bienvenida.abrir} →</span>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="ayuda">{bienvenida.ruta}</p>
      <button type="button" className="primario" onClick={() => abrirModulo('lenguajes')}>Empezar con el módulo 1</button>
    </div>
  )
}

// Al final de cada módulo: ir al anterior o al siguiente sin regresar hasta las pestañas
// (en celular las pestañas quedan muy arriba después de un resultado largo).
function NavegacionModulo({ actual, abrirModulo }) {
  const i = APARTADOS.findIndex((a) => a.id === actual)
  const anterior = APARTADOS[i - 1]
  const siguiente = APARTADOS[i + 1]
  return (
    <nav className="navegacion-modulo" aria-label="Cambiar de módulo">
      {anterior && <button type="button" onClick={() => abrirModulo(anterior.id)}>← {anterior.id === 'inicio' ? interfaz.inicio : `${interfaz.anterior}: ${anterior.titulo}`}</button>}
      {siguiente && <button type="button" className="primario" onClick={() => abrirModulo(siguiente.id)}>{interfaz.siguiente}: {siguiente.titulo} →</button>}
    </nav>
  )
}

export default function App() {
  const [tecnico, setTecnico] = useState(() => { try { return localStorage.getItem('sigma-delta-modo-tecnico') === 'true' } catch { return false } })
  function cambiarModo(e) { const valor = e.target.checked; setTecnico(valor); try { localStorage.setItem('sigma-delta-modo-tecnico', String(valor)) } catch { /* almacenamiento no disponible */ } }
  // id de la pestaña visible. Se lee del hash (#logistica) para que un enlace o recargar
  // la página abra el mismo módulo; si el hash no es un módulo, se abre "Empieza aquí".
  const [activo, setActivo] = useState(() => {
    const hash = window.location.hash.slice(1)
    return APARTADOS.some((a) => a.id === hash) ? hash : APARTADOS[0].id
  })
  // Cada cambio de pestaña actualiza el hash sin agregar una entrada al historial
  useEffect(() => { window.history.replaceState(null, '', `#${activo}`) }, [activo])
  // Desde un botón dentro del contenido (portada, "Siguiente módulo"): además de cambiar
  // de pestaña, sube al inicio de la página y deja el foco en la pestaña nueva.
  function abrirModulo(id) {
    setActivo(id)
    window.scrollTo({ top: 0 })
    pestanas.current[id]?.focus({ preventScroll: true })
  }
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
              {/* en celular se muestra el nombre corto para que quepan las 4 pestañas */}
              <span className="numero">{a.numero}</span> <span className="titulo-largo">{a.titulo}</span><span className="titulo-corto">{a.corto}</span>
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
            {id === 'inicio' ? <Bienvenida abrirModulo={abrirModulo} /> : <><Componente /><NavegacionModulo actual={id} abrirModulo={abrirModulo} /></>}
          </section>
        ))}
        <details className="glosario"><summary>Consultar el glosario</summary><div className="terminos">{Object.keys(glosario).map((id) => <Termino key={id} id={id} />)}</div></details>
      </main>

      <footer className="pie">
        Angel Rugerio Jiménez · Axel García Arellano · Diego Navarro Sánchez · Yohualli Ollin Luna Reyes
        {tecnico && <> — Backend FastAPI (Checkpoint 1) · Frontend React + Vite (Checkpoint 2) · <a href="http://127.0.0.1:8000/docs" target="_blank" rel="noreferrer">Documentación del API (/docs)</a></>}
      </footer>
    </ModoTecnicoContext>
  )
}
