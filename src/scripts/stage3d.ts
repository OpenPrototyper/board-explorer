import type { ViewerModel } from '../lib/viewer-model';
import type { Theme, View, ViewerEvents, ViewerHandle } from '../viewer/index';
import { webglAvailable } from '../viewer/support';

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

/** How long "Ctrl + scroll to zoom" stays up, the first time a plain wheel lands on the model. */
const ZOOM_HINT_MS = 2000;

const isView = (v: string | undefined): v is View => v === '3d' || v === 'top' || v === 'underside';

/** The viewer's colours from the page's tokens (tokens.css), in whichever theme is on now. */
function themeOf(root: Document): Theme {
  const css = getComputedStyle(root.documentElement);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return { stage: token('--stage'), text: token('--ink'), highlight: token('--link') };
}

/**
 * The stage opens on the 3D model (spec 11.1). The flat drawing stays in the page all along: it is the first paint,
 * the Pinout view, what prints, and the whole stage wherever WebGL is missing or fails.
 *
 * Without WebGL this does nothing. Otherwise, once the stage first comes on screen, it loads the viewer (three.js is
 * a chunk of its own, never in the page's first script), mounts it in `.stage-3d`, and marks the stage `has-3d`,
 * which shows the view switch, Labels and the hint.
 */
export function initStage3d(root: Document = document): void {
  const stage = root.getElementById('stage');
  const host = stage?.querySelector<HTMLElement>('.stage-3d');
  const data = root.getElementById('bx-model');
  if (!stage || !host || !data?.textContent || !webglAvailable()) return;
  const model = JSON.parse(data.textContent) as ViewerModel;
  const seen = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    seen.disconnect();
    void mount(root, stage, host, model);
  });
  seen.observe(stage);
}

async function mount(root: Document, stage: HTMLElement, host: HTMLElement, model: ViewerModel): Promise<void> {
  const views = [...stage.querySelectorAll<HTMLButtonElement>('.views [data-view]')];
  const labels = stage.querySelector<HTMLButtonElement>('[data-labels]');
  const hint = stage.querySelector<HTMLElement>('.hint');
  const zoomHint = stage.querySelector<HTMLElement>('.zoom-hint');
  // The page's tests read the viewer through its handle; nobody else gets it.
  const testing = new URLSearchParams(location.search).get('bxtest') === '1';
  const off = new AbortController();
  let viewer: ViewerHandle | null = null;
  let watchers: { disconnect(): void }[] = [];
  let zoomTimer = 0;

  /** Back to the drawing for the rest of this page view: the viewer would not load or mount, or WebGL was lost. */
  const fallBack = (): void => {
    off.abort();
    for (const w of watchers) w.disconnect();
    watchers = [];
    clearTimeout(zoomTimer);
    const gone = viewer;
    viewer = null;
    try {
      gone?.dispose();
    } catch {
      /* the drawing is what matters now */
    }
    stage.classList.remove('has-3d');
    delete stage.dataset.view;
    host.replaceChildren();
    host.hidden = true;
    if (testing) delete window.__bxViewer;
  };

  let zoomHinted = false;
  const events: ViewerEvents = {
    // Pins and parts on the model are wired to the pop-up, the colour key and the part panel in tasks 8 and 9.
    onPinHover() {},
    onPinTap() {},
    onPartTap() {},
    onInteract() {
      hint?.remove();
    },
    onContextLost: fallBack,
    onWheelScroll() {
      if (zoomHinted || !zoomHint) return;
      zoomHinted = true;
      zoomHint.textContent = `${/Mac|iPhone|iPad/.test(navigator.userAgent) ? 'Cmd' : 'Ctrl'} + scroll to zoom`;
      zoomHint.hidden = false;
      zoomTimer = window.setTimeout(() => { zoomHint.hidden = true; }, ZOOM_HINT_MS);
    },
  };

  try {
    const { mountViewer, MOVE_MS } = await import('../viewer/index');
    // Shown before mounting, so the viewer measures the canvas at its real size.
    host.hidden = false;
    stage.classList.add('has-3d');
    stage.dataset.view = '3d';
    stage.style.setProperty('--bx-move', `${MOVE_MS}ms`);
    viewer = mountViewer(host, model, themeOf(root), events, { testHooks: testing });
  } catch (e) {
    console.warn('The 3D model could not be drawn; the stage shows the flat pinout drawing instead.', e);
    fallBack();
    return;
  }
  if (testing) window.__bxViewer = viewer;

  // "Pinout" turns the camera to the top view and brings the drawing back over the canvas (base.css fades it in once
  // the camera is there); "3D" and "Underside" hide the drawing and turn the camera.
  const show = (v: View): void => {
    stage.dataset.view = v;
    for (const b of views) b.setAttribute('aria-pressed', String(b.dataset.view === v));
    viewer?.setView(v);
  };
  for (const b of views) {
    const v = b.dataset.view;
    if (isView(v)) b.addEventListener('click', () => show(v), { signal: off.signal });
  }
  labels?.addEventListener('click', () => {
    const on = labels.getAttribute('aria-pressed') !== 'true';
    labels.setAttribute('aria-pressed', String(on));
    viewer?.setLabels(on);
  }, { signal: off.signal });

  // The theme switch (src/scripts/theme.ts) sets data-theme on <html>.
  const theme = new MutationObserver(() => viewer?.setTheme(themeOf(root)));
  theme.observe(root.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // The canvas's box changes with the stage, whatever moved it (the page's layout, full screen, a phone's toolbar).
  const size = new ResizeObserver(() => viewer?.resize());
  size.observe(host);
  watchers = [theme, size];
}
