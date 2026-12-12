import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const network = { host: '0.0.0.0', allowedHosts: ['.e2b.app'] }

export default defineConfig({
  plugins: [react()],
  server: network,
  preview: network,
})
