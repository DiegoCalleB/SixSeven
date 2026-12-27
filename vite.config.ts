import path from 'path';
import {defineConfig} from 'vite';

// El juego oficial es el vanilla de index.html (sin React).
// Vite solo sirve para servir/compilar ese HTML y para correr los tests
// del motor de reglas (src/lib/sixSevenEngine.ts).
export default defineConfig(() => {
  return {
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    test: {
      globals: true,
      environment: 'jsdom',
    },
  };
});
