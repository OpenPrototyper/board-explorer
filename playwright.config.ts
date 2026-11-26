import { defineConfig, devices } from '@playwright/test';

/** Specs that draw the 3D model: they run only in the `webgl` project. */
const WEBGL_NAMES = ['viewer', 'stage3d', 'parts', 'every-board'];
const WEBGL_SPECS = WEBGL_NAMES.map((n) => `**/${n}.spec.ts`);
/**
 * Specs of the page without WebGL that also hold tests of the model, tagged `@webgl`: the tagged tests run in `webgl`
 * only, the rest in desktop and phone only. (A project's grep is matched against the project name, the file name, the
 * describe and test titles and the tags.)
 */
const SHARED_SPECS = ['**/fullscreen.spec.ts', '**/home.spec.ts'];
const WEBGL_TESTS = [/@webgl/, new RegExp(`\\b(${WEBGL_NAMES.join('|')})\\.spec\\.ts\\b`)];
/**
 * Desktop and phone run with WebGL switched off, so their specs see the page a browser without WebGL gets: the stage
 * keeps the flat pinout drawing (src/scripts/stage3d.ts). The 3D stage is tested in `webgl`.
 */
const NO_WEBGL = { args: ['--disable-3d-apis'] };

export default defineConfig({
  testDir: 'tests/e2e',
  // Every test on its own, spread over the workers: a file's tests need not wait for each other (every-board.spec
  // holds one test per board). Six of this machine's eight cores; the software renderer of the 3D tests is the load.
  fullyParallel: true,
  workers: 6,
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
      grepInvert: /@webgl/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, launchOptions: NO_WEBGL },
    },
    {
      name: 'phone',
      testIgnore: WEBGL_SPECS,
      grepInvert: /@webgl/,
      use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, launchOptions: NO_WEBGL },
    },
    {
      // Software WebGL (SwiftShader), so the model draws on a machine without a GPU.
      name: 'webgl',
      testMatch: [...WEBGL_SPECS, ...SHARED_SPECS],
      grep: WEBGL_TESTS,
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
