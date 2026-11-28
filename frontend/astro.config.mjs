import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    tailwind({
      applyBaseStyles: false, // We'll manage base styles in a custom index.css
    }),
  ],
  prefetch: {
    defaultStrategy: 'hover',
  },
  server: {
    port: 4321,
    host: true,
  },
});
