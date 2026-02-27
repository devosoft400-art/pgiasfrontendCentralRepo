import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  // Load env file based on `mode` (development/production)
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      // Use the port from env (80)
      port: parseInt(env.VITE_APP_PORT) || 80,
      host: true, // Allows access via DNS/IP instead of just localhost
      open: true,
      proxy: {
        // This redirects any frontend call to /api directly to the backend
        '/api': {
          target: env.VITE_APP_API_BASE_URL, 
          changeOrigin: true,
          secure: false,
        },
      },
    },
    // FIX FOR SOCKJS/WEBSOCKET GLOBAL REFERENCE
    define: {
      global: 'globalThis',
    },
  }
})