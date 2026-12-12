import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/CrewAgenda/', // Ganti dengan nama repository GitHub Anda (pakai '/' jika pakai custom domain)
})