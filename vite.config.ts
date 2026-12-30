import { copyFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * GitHub Pages serves a project site from /<repository-name>/. The deploy
 * workflow passes that path in as BASE_PATH, so the repository can be renamed
 * without touching the code. Locally it falls back to "/".
 */
const rawBase = process.env.BASE_PATH?.trim() || '/';
const base = `/${rawBase.replace(/^\/+|\/+$/g, '')}/`.replace('//', '/');

export default defineConfig({
  base,
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    {
      // GitHub Pages shows 404.html for unknown paths. Making it a copy of the
      // app means a refreshed or shared deep link still opens the right screen.
      name: 'github-pages-spa-fallback',
      apply: 'build',
      closeBundle() {
        copyFileSync('dist/index.html', 'dist/404.html');
      },
    },
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
});
