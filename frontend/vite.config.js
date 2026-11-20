import react from '@vitejs/plugin-react'
import process from 'node:process'
import { defineConfig } from 'vite'

// El frontend llama a /api/... y Vite lo reenvia al backend de FastAPI quitando el
// prefijo /api. Asi el navegador ve un solo origen y el backend no necesita CORS.
export default defineConfig({
  // GitHub Pages publica el sitio en /sigma-delta-lab/, no en la raíz: VITE_BASE lo indica
  // al compilar para producción. En local queda en '/'.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        rewrite: (ruta) => ruta.replace(/^\/api/, ''),
      },
    },
  },
})
