import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: { copyPublicDir: !process.argv.includes('--ssr'), chunkSizeWarningLimit: 610 },
})
