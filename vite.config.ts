import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // URLs relativas permitem usar /repositorio/ e domínio próprio com o mesmo build.
  base: './',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
})
