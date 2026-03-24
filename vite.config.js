import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // <--- MANA SHU QATOR QO'SHILDI (Tarmoqqa ochish uchun)
    proxy: {
      '/api': {
        target: 'https://agmk.uz', // API manzili
        changeOrigin: true,
        secure: false,
      }
    }
  }
})