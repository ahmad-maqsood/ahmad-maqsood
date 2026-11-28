import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const DEFAULT_SITE_URL = 'https://ahmad-maqsood.github.io/ahmad-maqsood/';

function normalizeSiteUrl(raw?: string): string {
  const value = (raw || DEFAULT_SITE_URL).trim();
  return value.endsWith('/') ? value : `${value}/`;
}

export default defineConfig(() => {
  const base = process.env.VITE_BASE_PATH || '/ahmad-maqsood/';
  const siteUrl = normalizeSiteUrl(process.env.VITE_SITE_URL);

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-site-url',
        transformIndexHtml(html) {
          return html.replaceAll('__SITE_URL__', siteUrl);
        },
      },
    ],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom'],
            motion: ['motion'],
          },
        },
      },
    },
  };
});
