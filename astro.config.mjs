import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import { versions } from './src/data/portfolio.js';

const [, hackathon] = versions;

export default defineConfig({
  site: 'https://jamesrivera.dev',
  output: 'static',
  integrations: [react()],
  redirects: {
    [hackathon.path]: { status: 302, destination: hackathon.destination },
  },
  build: {
    format: 'directory'
  }
});
