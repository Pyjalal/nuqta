import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  base: './',
  plugins: [preact()],
  build: { rollupOptions: { input: ['index.html', 'app.html'] }, target: 'es2022', cssMinify: true, assetsInlineLimit: 0 },
  server: { port: 5173 },
});
