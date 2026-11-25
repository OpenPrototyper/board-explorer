import { defineConfig, devices } from '@playwright/test';

// The preview server's port. BX_E2E_PORT moves it, so a second checkout (a git worktree) can run its own server
// beside the main one on 4321 instead of reusing it.
const port = Number(process.env.BX_E2E_PORT ?? 4321);
const baseURL = `http://127.0.0.1:${port}`;

/** Specs that draw the 3D model: they run only in the `webgl` project. */
const WEBGL_SPECS = ['**/viewer.spec.ts'];

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL },
  webServer: {
    // The fixture boards (tests/fixtures/boards) and the dev viewer page are built only here, never in a normal build.
    command: `BX_FIXTURE_BOARDS=1 npm run build && npx astro preview --host 127.0.0.1 --port ${port}`,
    url: `${baseURL}/`,
    reuseExistingServer: true,
  },
  projects: [
    { name: 'desktop', testIgnore: WEBGL_SPECS, use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } } },
    {
      name: 'phone',
      testIgnore: WEBGL_SPECS,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    },
    {
      // Software WebGL (SwiftShader), so the model draws on a machine without a GPU.
      name: 'webgl',
      testMatch: WEBGL_SPECS,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
      },
    },
  ],
});
