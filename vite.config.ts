import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [react(), viteSingleFile()],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
  },
  server: {
    host: '127.0.0.1',
    port: 5178,
    watch: { ignored: ['**/*.tmpdir/**', '**/*.tmp'] },
  },
})
