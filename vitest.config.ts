/// <reference types="vitest/config" />
import { getViteConfig } from 'astro/config';

// Astro's Vite setup, so unit tests can render .astro components with the container API.
export default getViteConfig({
  // board:validate gives each run its own cache folder, so many runs at once cannot collide.
  ...(process.env.BX_CACHE_DIR ? { cacheDir: process.env.BX_CACHE_DIR } : {}),
  test: { include: ['tests/unit/**/*.test.ts'] },
});
