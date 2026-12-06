import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' membuat situs jalan di alamat GitHub Pages apa pun, apa pun nama repositorinya.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
})
