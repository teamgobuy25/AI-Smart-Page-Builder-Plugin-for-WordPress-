import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // 1. Completely disable the dynamic asset hashing system
    minify: 'terser', 
    rollupOptions: {
      input: 'src/main.jsx',
      output: {
        // 2. Change the compilation engine to IIFE format for raw compatibility
        format: 'iife',
        entryFileNames: 'assets/index.js',
        assetFileNames: 'assets/[name].[ext]',
      },
    },
  },
});

