// Punto de entrada: monta el componente App dentro de <div id="root"> de index.html.
// StrictMode solo actua en desarrollo: ejecuta dos veces algunos efectos para
// detectar errores. No cambia nada en la version final.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './App.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
