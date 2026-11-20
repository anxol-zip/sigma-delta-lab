// Punto de entrada: monta el componente App dentro de <div id="root"> de index.html.
// StrictMode solo actua en desarrollo: ejecuta dos veces algunos efectos para
// detectar errores. No cambia nada en la version final.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// fuentes empaquetadas con la app (no dependen de internet en la expo)
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/atkinson-hyperlegible/400.css'
import '@fontsource/atkinson-hyperlegible/700.css'
import '@fontsource/atkinson-hyperlegible/400-italic.css'
import '@fontsource-variable/jetbrains-mono'
import './App.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
