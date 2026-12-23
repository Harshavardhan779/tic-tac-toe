import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// Ambient declaration: @types/node is not a project dependency; the config
// only needs GITHUB_ACTIONS to pick the base path of the Pages project site.
declare const process: { env: Record<string, string | undefined> };

export default defineConfig({
  // GitHub Pages serves the site under /tic-tac-toe/; local dev stays at /.
  base: process.env.GITHUB_ACTIONS ? '/tic-tac-toe/' : '/',
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
});
