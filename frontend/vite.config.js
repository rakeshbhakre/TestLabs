import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Backend target for the dev/preview proxy. The backend serves all API routes
// under /api, so requests are forwarded without any path rewriting.
const backendTarget = process.env.BACKEND_URL || 'http://localhost:5000'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        // Split heavy vendor libraries into cacheable chunks
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          mui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
          charts: ['recharts'],
          pdf: ['jspdf'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: true,
    // Accept proxied/preview hostnames (e.g. *.e2b.app sandbox previews).
    // This is a dev server only; production is served by Express.
    allowedHosts: true,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            console.log('Proxy error:', err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Proxying request:', req.method, req.url);
          });
        },
      }
    }
  },
  preview: {
    port: 3000,
    host: true,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      }
    }
  }
})
