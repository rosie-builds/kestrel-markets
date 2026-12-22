import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  esbuild: { jsx: 'automatic' },
  build: { outDir: 'docs', assetsInlineLimit: 4096, emptyOutDir: true },
})
