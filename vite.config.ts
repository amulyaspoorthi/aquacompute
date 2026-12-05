import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// React and Tailwind plugins
export default defineConfig({
  plugins: [react(), tailwindcss()],
})