import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import nearbyShelterApi from './vite.shelter-api.js'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), nearbyShelterApi()],
  server: {
    port: 3000,
    open: true
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    clearMocks: true,
  }
})
