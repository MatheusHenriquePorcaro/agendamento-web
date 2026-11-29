import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento, tudo que começa com /api é encaminhado para o backend (porta 8080).
// Assim o navegador acha que front e API são o mesmo site e não precisa de CORS.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000, proxy: { '/api': 'http://localhost:8080' } },
});
