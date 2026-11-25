import { defineConfig, devices } from '@playwright/test';

/** Specs that draw the 3D model: they run only in the `webgl` project. */
const WEBGL_SPECS = ['**/viewer.spec.ts', '**/stage3d.spec.ts', '**/parts.spec.ts'];
/**
 * Desktop and phone run with WebGL switched off, so their specs see the page a browser without WebGL gets: the stage
 * keeps the flat pinout drawing (src/scripts/stage3d.ts). The 3D stage is tested in `webgl`.
 */
const NO_WEBGL = { args: ['--disable-3d-apis'] };

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://127.0.0.1:4321' },
  webServer: {
    // The fixture boards (tests/fixtures/boards) and the dev viewer page are built only here, never in a normal build.
    command: 'BX_FIXTURE_BOARDS=1 npm run build && npm run preview',
    url: 'http://127.0.0.1:4321/',
    reuseExistingServer: true,
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: WEBGL_SPECS,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, launchOptions: NO_WEBGL },
    },
    {
      name: 'phone',
      testIgnore: WEBGL_SPECS,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, launchOptions: NO_WEBGL },
    },
    {
      // Software WebGL (SwiftShader), so the model draws on a machine without a GPU.
      name: 'webgl',
      testMatch: WEBGL_SPECS,
      // Software rendering is slow, and slower beside other tests: a page with the model can take seconds to draw.
      timeout: 60_000,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 900 },
        launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
      },
    },
  ],
});
