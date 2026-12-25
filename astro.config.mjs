import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://jamesrivera.dev',
  output: 'static',
  integrations: [react()],
  vite: {
    plugins: [{
      name: 'portfolio-dev-cache',
      apply: 'serve',
      config: () => ({
        cacheDir: 'node_modules/.vite-portfolio-dev'
      })
    }]
  },
  build: {
    format: 'directory'
  }
});
