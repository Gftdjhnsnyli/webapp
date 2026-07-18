import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react({ include: /\.[jt]sx?$/ })],
  server: {
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
  preview: {
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
