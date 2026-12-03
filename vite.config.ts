import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so GitHub Pages subpath (https://<user>.github.io/<repo>/),
// custom domains, and local previews all resolve assets cleanly alongside Hash routing.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: { groups: [{ name: 'vendor', test: /node_modules/ }] },
      },
    },
  },
});
