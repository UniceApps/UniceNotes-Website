import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  site: 'https://notes.metrixmedia.fr',
  integrations: [react()],
  // credits.html : /credits et /credits.html restent valides sur cloudflare pages
  build: { format: 'file' },
});
