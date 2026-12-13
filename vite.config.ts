import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' so the build also works as a static preview (claude.ai artifact).
export default defineConfig({
  base: './',
  plugins: [react()],
})
