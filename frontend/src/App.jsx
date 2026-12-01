// Sigma&Delta Lab — Proyecto Integrador de Lenguajes de Computación (frontend)
// Angel Rugerio Jimenez  #201720 · rediseño "Pizarrón neón" (2026-11-20)
//
// Pantalla principal: barra superior (logo, pestañas, estado del servidor, glosario y
// modo técnico) y una pestaña por módulo. Árbol de componentes:
//
//   App
//   ├── EstadoApi                (píldora "En línea" / "Sin servidor" + Reintentar)
//   ├── pestañas                 (botones role="tab")
//   ├── Glosario                 (panel lateral <dialog>)
//   └── un <section> por pestaña
//       ├── Inicio               (Hero + accesos a los módulos)
//       ├── apartados/Lenguajes.jsx    -> "Autómatas"
//       ├── apartados/Logistica.jsx    -> "Path Finder"
//       ├── apartados/Performance.jsx  -> "Big-O"
//       └── apartados/DinamicaAzar.jsx -> "Dinámica y azar"
//
// Los apartados se quedan montados al cambiar de pestaña (solo se ocultan con el
// atributo hidden). Si se desmontaran, React borraría su estado y el usuario perdería
// lo que ya capturó o calculó.

import { useEffect, useRef, useState } from 'react'
import { obtener } from './api'
import Lenguajes from './apartados/Lenguajes'
import Logistica from './apartados/Logistica'
import Performance from './apartados/Performance'
import DinamicaAzar from './apartados/DinamicaAzar'
import { ModoTecnicoContext, useModoTecnico } from './contextos/ModoTecnicoContext'
import { bienvenida, interfaz } from './contenido/bienvenida'
import Hero from './componentes/Hero'
import Miniatura from './componentes/Miniaturas'
import Glosario from './componentes/Glosario'

// Una entrada por pestaña; "componente" es la función de React que se dibuja en ella.
// Los nombres son cortos y directos: lo que el usuario va a hacer, no el tema del temario.
const APARTADOS = [
  { id: 'inicio', titulo: 'Inicio' },
  { id: 'lenguajes', titulo: 'Autómatas', componente: Lenguajes },
  { id: 'logistica', titulo: 'Path Finder', componente: Logistica },
  { id: 'performance', titulo: 'Big-O', componente: Performance },
  { id: 'dinamica', titulo: 'Dinámica y azar', componente: DinamicaAzar },
]

// Pregunta GET / al backend al abrir la página. Si no responde, ofrece reintentar en vez
// de solo mostrar un error (Nielsen #9: ayudar a recuperarse del error).
// En producción el backend vive en Render (plan gratis): se apaga tras 15 min sin uso y
// tarda cerca de un minuto en despertar. Ahí, si la respuesta tarda o falla, se avisa
// "Despertando el servidor" y se reintenta sola unas veces antes de mostrar "Sin servidor".
// En local (sin VITE_API_URL) no hay reintentos: si falla, es que el backend no está corriendo.
const EN_PRODUCCION = Boolean(import.meta.env.VITE_API_URL)
const REINTENTOS = EN_PRODUCCION ? 8 : 0      // 8 reintentos cada 8 s ≈ 1 minuto

// Pregunta GET / al backend y avisa cada cambio con alCambiar({ tipo, ... }).
function vigilarServidor(alCambiar, intento = 0) {
  const lento = EN_PRODUCCION && setTimeout(() => alCambiar((e) => (e.tipo === 'revisando' ? { tipo: 'despertando' } : e)), 4000)
  obtener('/')
    .then((datos) => alCambiar({ tipo: 'en-linea', endpoints: Object.keys(datos.endpoints).length }))
    .catch(() => {
      if (intento < REINTENTOS) {
        alCambiar({ tipo: 'despertando' })
        setTimeout(() => vigilarServidor(alCambiar, intento + 1), 8000)
      } else {
        alCambiar({ tipo: 'fuera' })
      }
    })
    .finally(() => clearTimeout(lento))
}

function EstadoApi() {
  const tecnico = useModoTecnico()
  const [estado, setEstado] = useState({ tipo: 'revisando' })

  function revisar() {
    setEstado({ tipo: 'revisando' })
    vigilarServidor(setEstado)
  }

  // useEffect con [] = se ejecuta una sola vez, cuando el componente aparece en pantalla
  useEffect(() => { vigilarServidor(setEstado) }, [])

  const texto = { revisando: interfaz.conectando, despertando: interfaz.despertando, 'en-linea': interfaz.conectado, fuera: interfaz.desconectado }[estado.tipo]
  // tipo se usa como clase de CSS: .api.en-linea (lima), .api.despertando (ámbar) o .api.fuera (magenta)
  return (
    <p className={`api ${estado.tipo}`} role="status">
      {texto}
      {tecnico && estado.tipo === 'en-linea' && <small>{estado.endpoints} endpoints</small>}
      {estado.tipo === 'fuera' && <button type="button" onClick={revisar}>{interfaz.reintentar}</button>}
    </p>
  )
}

// Portada: el titular con Σ y δ, una tarjeta por módulo con su miniatura y, al final,
// por qué el laboratorio se llama así.
function Inicio({ abrirModulo, abrirGlosario }) {
  return (
    <>
      <Hero empezar={() => abrirModulo('lenguajes')} abrirGlosario={abrirGlosario} />
      <h2 className="seccion-titulo">{bienvenida.titulo}</h2>
      <ul className="accesos">
        {bienvenida.modulos.map((m) => {
          const apartado = APARTADOS.find((a) => a.id === m.id)
          return (
            <li key={m.id}>
              {/* la tarjeta completa es el botón: área de clic grande también en celular */}
              <button type="button" className={`acceso ${m.clase}`} onClick={() => abrirModulo(m.id)}>
                <Miniatura id={m.id} />
                <h3>{apartado.titulo}</h3>
                <p>{m.texto}</p>
                <span className="prueba">Prueba: {m.prueba}</span>
                <span className="ir">{bienvenida.abrir} a {apartado.titulo}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <section className="nombre-lab" aria-label={bienvenida.nombreTitulo}>
        <div>
          <span className="glifo sigma" aria-hidden="true">Σ</span>
          <h3>{bienvenida.sigma.titulo}</h3>
          <p>{bienvenida.sigma.texto}</p>
        </div>
        <div>
          <span className="glifo delta" aria-hidden="true">δ</span>
          <h3>{bienvenida.delta.titulo}</h3>
          <p>{bienvenida.delta.texto}</p>
        </div>
      </section>
    </>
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
      {anterior && <button type="button" onClick={() => abrirModulo(anterior.id)}>Volver a {anterior.titulo}</button>}
      {siguiente
        ? <button type="button" className="primario" onClick={() => abrirModulo(siguiente.id)}>{interfaz.siguiente}: {siguiente.titulo}</button>
        : <button type="button" className="primario" onClick={() => abrirModulo('inicio')}>Terminar y volver al inicio</button>}
    </nav>
  )
}

export default function App() {
  const [tecnico, setTecnico] = useState(() => { try { return localStorage.getItem('sigma-delta-modo-tecnico') === 'true' } catch { return false } })
  function cambiarModo(e) { const valor = e.target.checked; setTecnico(valor); try { localStorage.setItem('sigma-delta-modo-tecnico', String(valor)) } catch { /* almacenamiento no disponible */ } }
  const [glosarioAbierto, setGlosarioAbierto] = useState(false)
  // id de la pestaña visible. Se lee del hash (#logistica) para que un enlace o recargar
  // la página abra el mismo módulo; si el hash no es un módulo, se abre el inicio.
  const [activo, setActivo] = useState(() => {
    const hash = window.location.hash.slice(1)
    return APARTADOS.some((a) => a.id === hash) ? hash : APARTADOS[0].id
  })
  // Cada cambio de pestaña actualiza el hash sin agregar una entrada al historial
  useEffect(() => { window.history.replaceState(null, '', `#${activo}`) }, [activo])
  // Si el hash cambia desde fuera (un enlace #logistica o escribirlo a mano), se abre ese módulo
  useEffect(() => {
    function alCambiar() {
      const hash = window.location.hash.slice(1)
      if (APARTADOS.some((a) => a.id === hash)) setActivo(hash)
    }
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])
  // referencias a los botones de las pestañas, para poder darles el foco con el teclado
  const pestanas = useRef({})
  // Desde un botón dentro del contenido (portada, "Siguiente"): además de cambiar de
  // pestaña, sube al inicio de la página y deja el foco en la pestaña nueva.
  function abrirModulo(id) {
    setActivo(id)
    window.scrollTo({ top: 0 })
    pestanas.current[id]?.focus({ preventScroll: true })
  }

  // Flecha derecha / izquierda cambia de pestaña (patrón de tabs de WAI-ARIA).
  // El % hace que de la última se pase a la primera y viceversa.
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
          <button type="button" className="logo" onClick={() => abrirModulo('inicio')} aria-label="Sigma&Delta Lab, ir al inicio">
            <span className="logo-marca" aria-hidden="true">Σδ</span>Sigma&amp;Delta Lab
          </button>
          {/* role, aria-selected y aria-controls le dicen a un lector de pantalla que esto
              son pestañas, cuál está elegida y qué panel controla cada una.
              tabIndex: solo la pestaña activa recibe el foco con Tab; las demás, con flechas. */}
          <nav className="pestanas" role="tablist" aria-label="Módulos del laboratorio">
            {APARTADOS.map((a, i) => (
              <button key={a.id} type="button" role="tab" id={`tab-${a.id}`}
                ref={(el) => { pestanas.current[a.id] = el }}
                aria-selected={activo === a.id} aria-controls={`panel-${a.id}`}
                tabIndex={activo === a.id ? 0 : -1}
                onClick={() => setActivo(a.id)} onKeyDown={(e) => teclado(e, i)}>
                {a.titulo}
              </button>
            ))}
          </nav>
          <div className="herramientas">
            <EstadoApi />
            <button type="button" className="boton-icono" onClick={() => setGlosarioAbierto(true)}>{interfaz.glosario}</button>
            <label className="interruptor"><input type="checkbox" role="switch" checked={tecnico} onChange={cambiarModo} />{interfaz.tecnico}</label>
          </div>
        </div>
      </header>

      <main>
        {/* Se dibujan todas las pestañas siempre; hidden oculta las que no están activas.
            "componente: Componente" renombra la variable con mayúscula, porque JSX
            solo trata como componente a los nombres que empiezan con mayúscula. */}
        {APARTADOS.map(({ id, componente: Componente }) => (
          <section key={id} id={`panel-${id}`} role="tabpanel" aria-labelledby={`tab-${id}`} hidden={activo !== id}>
            {id === 'inicio'
              ? <Inicio abrirModulo={abrirModulo} abrirGlosario={() => setGlosarioAbierto(true)} />
              : <><Componente /><NavegacionModulo actual={id} abrirModulo={abrirModulo} /></>}
          </section>
        ))}
      </main>

      <Glosario abierto={glosarioAbierto} cerrar={() => setGlosarioAbierto(false)} />

      <footer className="pie">
        <strong>Sigma&amp;Delta Lab</strong>
        <span>Proyecto Integrador de Lenguajes de Computación, Ibero Puebla, otoño 2026.</span>
        <span>Hecho por Angel Rugerio Jiménez, Axel García Arellano, Diego Navarro Sánchez y Yohualli Ollin Luna Reyes.</span>
        {tecnico && <span>Backend FastAPI (Checkpoint 1) y frontend React + Vite (Checkpoint 2). <a href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/docs`} target="_blank" rel="noreferrer">Documentación del API (/docs)</a></span>}
      </footer>
    </ModoTecnicoContext>
  )
}
