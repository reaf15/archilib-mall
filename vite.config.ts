import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Vite + React + Tailwind CSS v4 빌드 및 개발 서버 포트 설정
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5185,
  },
})
