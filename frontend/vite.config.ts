import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  
  // Production için öncelikle ortam değişkenlerini kullan, yoksa varsayılan değerleri kullan
  const apiUrl = mode === 'production' 
    ? process.env.VITE_API_URL || 'https://api.dynamock.com'
    : env.VITE_API_URL || 'http://localhost:1907';

  console.log('Building with VITE_API_URL:', apiUrl);

  return {
    plugins: [react()],
    define: {
      'process.env.NODE_ENV': JSON.stringify(mode),
      'process.env.VITE_API_URL': JSON.stringify(apiUrl)
    },
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      manifest: true,
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
        },
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
      sourcemap: mode !== 'production',
    },
    preview: {
      host: true,
      port: 3000,
      allowedHosts: [
        'dashboard.dynamock.com',
        'localhost',
        '.koyeb.app'
      ]
    },
    server: {
      host: 'localhost',
      port: 3000,
      strictPort: false
    },
    base: '/',
    esbuild: {
      logOverride: { 'this-is-undefined-in-esm': 'silent' }
    }
  };
}); 