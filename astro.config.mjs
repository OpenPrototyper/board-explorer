import { defineConfig } from 'astro/config';

// The 3D viewer's dev page is a route only in a build with the test fixture boards (BX_FIXTURE_BOARDS=1, set by
// playwright.config.ts). Its file's underscore keeps Astro's router off it otherwise, so a normal build neither has
// the page nor bundles its script.
const devPages = {
  name: 'bx-dev-pages',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (process.env.BX_FIXTURE_BOARDS === '1') injectRoute({ pattern: '/dev/viewer', entrypoint: './src/pages/dev/_viewer.astro' });
    },
  },
};

export default defineConfig({
  server: { host: '127.0.0.1', port: 4321 },
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [devPages],
  vite: {
    build: {
      rollupOptions: {
        // three.js in a chunk of its own, named for it: the board page loads it only when its stage comes on screen
        // (src/scripts/stage3d.ts), and the tests can tell from a script's URL that no other page loads it.
        output: { manualChunks: (id) => (id.includes('/node_modules/three/') ? 'three' : undefined) },
      },
    },
  },
});
