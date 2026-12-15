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
        // Keep large data sets independent from the UI and the vendor bundle.
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'teardowns', test: /[\\/]data[\\/]teardowns[\\/]/, maxSize: 350_000 },
            { name: 'lessons', test: /[\\/]data[\\/](fundamentals|labs|roadmap)\.ts$/ },
            { name: 'library', test: /[\\/]data[\\/]articles\w*\.ts$/ },
          ],
        },
      },
    },
  },
});
