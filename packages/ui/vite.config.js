import { defineConfig } from 'vite'
import Vue from '@vitejs/plugin-vue'
import pkg from '../../package.json' with { type: 'json' }

export default defineConfig({
  plugins: [Vue()],
  base: './',
  server: {
    port: 2222,
    strictPort: true,
  },
  build: {
    rolldownOptions: {
      external: Object.keys(pkg.dependencies ?? {}),
    },
  },
})
