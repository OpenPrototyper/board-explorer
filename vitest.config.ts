import { defineConfig } from 'vitest/config';

export default defineConfig({
  // board:validate gives each run its own cache folder, so many runs at once cannot collide.
  ...(process.env.BX_CACHE_DIR ? { cacheDir: process.env.BX_CACHE_DIR } : {}),
  test: { include: ['tests/unit/**/*.test.ts'] },
});
