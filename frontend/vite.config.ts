import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // --- AÑADIMOS ESTE BLOQUE ---
  server: {
    proxy: {
      // Cualquier petición que empiece con '/api'
      '/api': {
        // Será redirigida a nuestro backend en el puerto 5002
        target: 'http://localhost:5003',
        // Cambia el origen para evitar problemas de CORS
        changeOrigin: true,
      },
    },
  },
  // ------------------------------
})