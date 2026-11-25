import type { ViewerModel } from '../lib/viewer-model';
import type { Theme, View, ViewerEvents, ViewerHandle } from '../viewer/index';
import { webglAvailable } from '../viewer/support';
import { anchorPillsTo, boxOf, followPop, hidePop, showPop, type Box, type PlaceOpts } from './popup';

declare global {
  interface Window { __bxViewer?: ViewerHandle }
}

/** How long "Ctrl + scroll to zoom" stays up, the first time a plain wheel lands on the model. */
const ZOOM_HINT_MS = 2000;
/**
 * Below this window width (CSS px) the part labels start off. It is the window, not the stage: the stage is narrower
 * than this at every width (571 px at most, 351 px at 768 where the page goes to two columns), and the labels are
 * only in the way on a phone.
 */
const PHONE_WIDTH = 600;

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
 * Without WebGL this does nothing. Otherwise it marks <html> `bx-3d` (what needs the model, such as a part's "Show
 * on board" button, shows), and once the stage first comes on screen, it loads the viewer (three.js is a chunk of its
 * own, never in the page's first script), mounts it in `.stage-3d`, and marks the stage `has-3d`, which shows the view
 * switch, Labels and the hint.
 */
export function initStage3d(root: Document = document): void {
  const stage = root.getElementById('stage');
  const host = stage?.querySelector<HTMLElement>('.stage-3d');
  const data = root.getElementById('bx-model');
  if (!stage || !host || !data?.textContent || !webglAvailable()) return;
  root.documentElement.classList.add('bx-3d');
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
    anchorPillsTo(null);
    const gone = viewer;
    viewer = null;
    if (gone) hidePop(); // it may point at the model
    try {
      gone?.dispose();
    } catch {
      /* the drawing is what matters now */
    }
    stage.classList.remove('has-3d');
    root.documentElement.classList.remove('bx-3d');
    delete stage.dataset.view;
    host.replaceChildren();
    host.hidden = true;
    if (testing) delete window.__bxViewer;
  };

  /**
   * A 1 px box at the pin where the model draws it, in viewport pixels; `keys`: the canvas's top left corner if it is
   * out of sight (just under the stage's buttons, which a pop-up never covers).
   */
  const onModel = (id: string, keys = false): Box => {
    const p = viewer?.project({ pin: id });
    // The viewer's points are canvas pixels; the canvas fills the host.
    const r = host.getBoundingClientRect();
    if (!p || (keys && !p.visible)) return { left: r.left, top: r.top, width: 1, height: 1 };
    return { left: r.left + p.x, top: r.top + p.y, width: 1, height: 1 };
  };
  /**
   * How a pop-up pointing at the model is placed: never over the stage's own buttons (the view switch, Labels, Full
   * screen), and on a phone below or above its pin first, so it covers less of the model than beside it would.
   */
  const placing = (): PlaceOpts => {
    const bar = stage.querySelector('.stage-bar');
    return {
      prefer: root.documentElement.clientWidth < PHONE_WIDTH ? 'below' : 'beside',
      avoid: bar ? [boxOf(bar)] : [],
    };
  };
  // The open pop-up came from a finger on the model: it stays until a tap elsewhere, whatever the pointer passes over.
  // (A mouse shows it by pointing, so its click changes nothing: pointing at another pin moves it there.)
  let tapped = false;

  let zoomHinted = false;
  const events: ViewerEvents = {
    // The pop-up asks where the pin is each time it is placed, so it follows the pin when the page scrolls.
    onPinHover(id) {
      if (tapped) return;
      if (id) showPop(id, () => onModel(id), placing);
      else hidePop({ soon: true }); // a moment to move onto the pop-up and its link
    },
    onPinTap(id, _point, touch) {
      // Only an open pop-up holds off the hovers: a pin with nothing to show must not leave them off for good.
      tapped = showPop(id, () => onModel(id), placing) && touch;
    },
    // A tap on a part or its label selects it (src/scripts/parts.ts); one on the board or empty stage clears it. Both
    // are a tap elsewhere for an open pop-up.
    onPartTap(part) {
      hidePop();
      root.dispatchEvent(new CustomEvent('bx:part-tap', { detail: { part } }));
    },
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
  // Part labels sit over the pins, and a finger near one lands on it, so pins come first: the labels start off in a
  // phone-sized window, and hide while a colour is picked (its pins are what to look at then). The Labels button
  // shows whether they are on screen; pressed, it always does what it says, a picked colour or not.
  let labelsWanted = root.documentElement.clientWidth >= PHONE_WIDTH;
  let colourHides = false;
  const showLabels = (): void => {
    const on = labelsWanted && !colourHides;
    labels?.setAttribute('aria-pressed', String(on));
    viewer?.setLabels(on);
  };
  labels?.addEventListener('click', () => {
    labelsWanted = labels.getAttribute('aria-pressed') !== 'true';
    colourHides = false;
    showLabels();
  }, { signal: off.signal });

  // The colour key (src/scripts/focus.ts) lights its pins on the model too. Picking a colour is a touch: the idle turn
  // stops, so the lit pins hold still to be looked at.
  const light = (pins: string[] | null): void => {
    viewer?.setFocus(pins);
    viewer?.interact();
    colourHides = pins !== null;
    showLabels();
  };
  root.addEventListener('bx:focus', (e) => {
    const { focus, pins } = (e as CustomEvent<{ focus: string | null; pins: string[] }>).detail;
    light(focus ? pins : null);
  }, { signal: off.signal });
  // A colour picked before the model was drawn, such as by a "Show on board" button that brought the stage on screen.
  const picked = root.documentElement.dataset.focus;
  if (picked) light((JSON.parse(root.getElementById('bx-focus')?.textContent || '{}') as Record<string, string[]>)[picked] ?? []);
  else showLabels();

  // The ring is on the pin whose pop-up is open (src/scripts/popup.ts says which), whatever opened it.
  root.addEventListener('bx:pop', (e) => {
    const { pin } = (e as CustomEvent<{ pin: string | null }>).detail;
    viewer?.setHoverPin(pin);
    if (pin === null) tapped = false;
    // A pop-up opened on the model, by pointer or keyboard, is a touch: the turn stops, so the pin stays by its pop-up.
    else if (stage.dataset.view !== 'top') viewer?.interact();
  }, { signal: off.signal });
  // Keyboard: the drawing's pills stay the tab stop in 3D and Underside; a pill's pop-up points at its pin on the model.
  anchorPillsTo((id) => (stage.dataset.view === 'top' ? null : onModel(id, true)), placing);

  // A part selected (src/scripts/parts.ts), before the model was drawn too, such as by the page's address.
  root.addEventListener('bx:part', (e) => {
    viewer?.selectPart((e as CustomEvent<{ part: string | null }>).detail.part);
  }, { signal: off.signal });
  if (stage.dataset.selectedPart) viewer?.selectPart(stage.dataset.selectedPart);
  followPop(); // a pop-up already open on a pill now points at the model
  // Ctrl or Cmd + wheel zooms the model, moving the pins out from under an open pop-up.
  host.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) hidePop();
  }, { signal: off.signal, passive: true });

  // The theme switch (src/scripts/theme.ts) sets data-theme on <html>, as does a light/dark change of the device
  // while the visitor has not picked a theme.
  const theme = new MutationObserver(() => viewer?.setTheme(themeOf(root)));
  theme.observe(root.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // The canvas's box changes with the stage, whatever moved it (the page's layout, full screen, a phone's toolbar).
  // The camera refits to it, so an open pop-up is placed again.
  const size = new ResizeObserver(() => {
    viewer?.resize();
    followPop();
  });
  size.observe(host);
  watchers = [theme, size];
}
