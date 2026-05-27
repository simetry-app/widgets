import { defineConfig } from 'vite'
import dts              from 'vite-plugin-dts'

export default defineConfig({
  plugins: [
    dts({ include: ['src/**/*.ts'], outDir: 'dist' }),
  ],

  build: {
    lib: {
      entry:    'src/index.ts',
      name:     'SimetryWidgets',
      fileName: format => `simetry-widgets.${format}.js`,
      formats:  ['es', 'umd', 'iife'],
    },
    rollupOptions: {
      // Keep the bundle self-contained — no external dependencies
      external: [],
    },
    sourcemap: true,
    minify:    'esbuild',
  },
})
