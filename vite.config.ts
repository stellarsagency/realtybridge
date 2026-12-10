import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      'lucide-react': fileURLToPath(new URL('./src/icons.tsx', import.meta.url)),
    },
  },
  server: { port: 5190, host: true },
})
