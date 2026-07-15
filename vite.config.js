import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Bu satır, tüm dosyaların (CSS/JS) doğru yerden çağrılmasını sağlar
})
