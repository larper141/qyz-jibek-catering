import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

const basePath = process.env.VITE_BASE_PATH || '/';

function rewritePublicImagesBase(base: string): Plugin {
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return {
    name: 'rewrite-public-images-base',
    transform(code, id) {
      if (normalizedBase === '/' || id.includes('node_modules')) return null;
      if (!code.includes('/images/')) return null;
      return code
        .replaceAll("'/images/", `'${normalizedBase}images/`)
        .replaceAll('"/images/', `"${normalizedBase}images/`)
        .replaceAll('url(/images/', `url(${normalizedBase}images/`);
    },
  };
}

export default defineConfig({
  base: basePath,
  plugins: [react(), rewritePublicImagesBase(basePath)],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-supabase': ['@supabase/supabase-js'],
          'vendor-icons': ['lucide-react'],
        },
      },
    },
  },
});
