import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// WORKBENCH_PORT lets a second (test) instance run without touching the one in use
const api = `http://127.0.0.1:${process.env.WORKBENCH_PORT || 3001}`;

export default defineConfig({
  plugins: [react()],
  server: {
    // listen on IPv4 explicitly: "localhost" alone may bind only to IPv6 (::1),
    // and then http://127.0.0.1:5173 (or a browser resolving localhost to IPv4) can't connect
    host: '127.0.0.1',
    port: 5173,
    open: 'http://127.0.0.1:5173/',
    proxy: {
      '/api': api,
      '/media': api,
      '/exports': api,
      '/sfx': api,
    },
  },
});
