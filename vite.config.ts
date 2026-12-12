import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { seoPages, htmlFile } from './src/seo/pages';

// One HTML entry per page in src/seo/pages.ts (written by scripts/seo-pages.mjs), so each URL ships its own
// title, social card and JSON-LD to crawlers that do not run JavaScript.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(seoPages.map(page => [htmlFile(page).replace('.html', ''), resolve(__dirname, htmlFile(page))])),
    },
  },
});
