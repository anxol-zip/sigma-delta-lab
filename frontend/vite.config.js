import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// El frontend llama a /api/... y Vite lo reenvia al backend de FastAPI quitando el
// prefijo /api. Asi el navegador ve un solo origen y el backend no necesita CORS.
export default defineConfig({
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
