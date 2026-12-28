import { defineConfig } from 'vite';

// React JSX is compiled by Vite's built-in esbuild (automatic runtime), so no extra plugin is needed.
export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  build: { target: 'es2020', assetsInlineLimit: 0 },
});
