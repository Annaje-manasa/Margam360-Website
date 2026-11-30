import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` → normal multi-file production build in /dist
// `npm run build:single` → one self-contained index.html in /dist-single
export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
  // `npm run dev` → forward chatbot calls to the local API server (`npm run dev:api`)
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
      '/ai-reel-system': {
        target: 'https://margam-website-india-clients.vercel.app',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/ai-reel-system/, '') || '/',
      },
      // Proxy AI Reel System static assets requested by the proxied app
      '/assets': {
        target: 'https://margam-website-india-clients.vercel.app',
        changeOrigin: true,
        bypass: (req) => {
          const localFile = path.join(process.cwd(), 'public', req.url.split('?')[0]);
          if (fs.existsSync(localFile)) return req.url;
        },
      },
    },
  },
}));
