import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Build React in isolation. Legacy production entrypoints remain authoritative
// until a screen is explicitly migrated and verified.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '.react-build',
    emptyOutDir: true,
    sourcemap: false,
    lib: {
      entry: 'src/react/main.jsx',
      formats: ['es'],
      fileName: 'react-onboarding'
    }
  }
});
