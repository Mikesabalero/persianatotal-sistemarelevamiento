import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: [
      '5173-iq2hryq946mdyj17x5fyq-0e616f0a.sandbox.novita.ai',
      '.sandbox.novita.ai'
    ],
    hmr: {
      clientPort: 5173
    }
  }
})
