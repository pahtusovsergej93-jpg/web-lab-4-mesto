import { defineConfig } from 'vite';

// Относительные пути подходят для публикации в подпапке.
export default defineConfig({
  base: './',
  server: { open: true },
});
