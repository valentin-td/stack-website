import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 4096,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        mentionsLegales: resolve(__dirname, 'mentions-legales/index.html'),
        cgv: resolve(__dirname, 'cgv/index.html'),
        confidentialite: resolve(__dirname, 'confidentialite/index.html')
      }
    }
  }
});
