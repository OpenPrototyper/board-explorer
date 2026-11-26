import { defineConfig, devices } from '@playwright/test';

/** Specs that draw the 3D model: they run only in the `webgl` project (every-board.spec in `boards`, below). */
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
/** Software WebGL (SwiftShader) at desktop size: the `webgl` and `boards` projects. */
const SOFTWARE_WEBGL = {
  ...devices['Desktop Chrome'],
  viewport: { width: 1280, height: 900 },
  launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
};

export default defineConfig({
  testDir: 'tests/e2e',
  // Every test on its own, spread over the workers: a file's tests need not wait for each other (every-board.spec
  // holds one test per board). Three quarters of the machine's cores, whatever it has (the software renderer of the
  // 3D tests is the load); two on CI.
  fullyParallel: true,
  workers: process.env.CI ? 2 : '75%',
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
      testIgnore: '**/every-board.spec.ts',
      grep: WEBGL_TESTS,
      // Software rendering is slow, and slower beside other tests: a page with the model can take seconds to draw.
      timeout: 60_000,
      use: SOFTWARE_WEBGL,
    },
    {
      // Every board drawn, pointed at and picked in 3D (tests/e2e/every-board.spec.ts), in the full run; alone with
      // `npm run test:boards`, or left out with `--project desktop --project phone --project webgl` for a change that
      // touches neither the viewer nor board data. Each test sets its own time from its board's size.
      name: 'boards',
      testMatch: '**/every-board.spec.ts',
      use: SOFTWARE_WEBGL,
    },
  ],
});
