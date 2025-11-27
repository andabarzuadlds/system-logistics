import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-htaccess',
      closeBundle() {
        // Copiar .htaccess al directorio dist después del build (solo si existe)
        const htaccessPath = join(__dirname, '.htaccess')
        if (existsSync(htaccessPath)) {
          try {
            copyFileSync(
              htaccessPath,
              join(__dirname, 'dist', '.htaccess')
            )
          } catch (error) {
            console.warn('No se pudo copiar .htaccess:', error)
          }
        }
      }
    }
  ],
  server: {
    port: 3000,
    host: true
  },
  // Si despliegas en un subdirectorio, descomenta y ajusta la siguiente línea:
  // base: '/picking/',
})

