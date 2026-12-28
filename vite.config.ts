import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { defineConfig } from 'vite'
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwind(), ...(mode === 'offline' ? [viteSingleFile()] : [])],
  build: { chunkSizeWarningLimit: 2500 },
}))
