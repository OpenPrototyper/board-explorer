import { TAP_SLOP } from './picking';
import type { Theme } from './materials';

/*
 * Part labels: one HTML button per part with shapes, floated over the canvas at the part (handoff brief:
 * `layoutLabels`). A label shows only where its part faces the camera, fits inside the canvas, and covers no pin and
 * no label placed before it; labels are placed selected part first, then one that holds focus, then in the data
 * file's order. Those two cover a pin rather than go, because a label that goes takes focus with it. The selected
 * part's label may hold focus (picked from the keyboard). Close gives focus back to it, and it keeps it while the camera
 * flies back from the part.
 */

/** Gap between a label's bottom and the point it names, px. */
export const LIFT = 6;
/** Labels stay this far inside the canvas, px... */
const EDGE = 4;
/** ...and this far from each other, across and up... */
const GAP_X = 5;
const GAP_Y = 4;
/** ...and this far from a pin. */
const PIN_GAP = 2;
/**
 * A label in the way climbs its leader line this far at a time, and this far at most, px: far enough to clear a
 * header row on the far side of the board (with 32 px, only one or two labels of the Uno or the ESP32 showed).
 */
const CLIMB = 8;
const MAX_REACH = 96;

/**
 * A label to place: the canvas point it names (CSS px), its size, and whether its part faces the camera. `picked`: the
 * selected part's, or one that holds focus, which shows over a pin where no place clear of them is in reach.
 */
export interface LabelSpot { x: number; y: number; w: number; h: number; show: boolean; picked?: boolean }
/** A box on the canvas, CSS px. */
export interface Rect { x0: number; y0: number; x1: number; y1: number }

const meets = (a: Rect, b: Rect, gx = 0, gy = 0): boolean => a.x0 < b.x1 + gx && b.x0 < a.x1 + gx && a.y0 < b.y1 + gy && b.y0 < a.y1 + gy;

/**
 * Each label's top-left corner, centred above its point, or null where it is hidden. Pure. Pins come first: a label
 * never covers one of `pins` (the pins in sight, as boxes). A label that would cover a pin, or a label placed before
 * it, climbs its leader line (`reach`, px more than LIFT) until it is clear, and is hidden if it is not by MAX_REACH.
 * No label covers the leader line of another. A `picked` label not clear of the pins by then takes the first place it
 * had clear of the other labels, over a pin.
 */
export function layoutLabels(spots: LabelSpot[], width: number, height: number, pins: Rect[] = []): ({ left: number; top: number; reach: number } | null)[] {
  const boxes: Rect[] = [];
  const stems: Rect[] = [];
  return spots.map((s) => {
    if (!s.show) return null;
    const left = s.x - s.w / 2;
    if (left < EDGE || left + s.w > width - EDGE) return null;
    let over: { top: number; reach: number; box: Rect; stem: Rect } | null = null;
    for (let reach = 0; reach <= MAX_REACH; reach += CLIMB) {
      const top = s.y - s.h - LIFT - reach;
      if (top < EDGE) break; // climbing only takes it further out
      if (top + s.h > height - EDGE) continue;
      const box = { x0: left, y0: top, x1: left + s.w, y1: top + s.h };
      // The leader line runs from the pill's bottom (LIFT above the button's) down to the point.
      const stem = { x0: s.x - 1, y0: box.y1 - LIFT, x1: s.x + 1, y1: s.y };
      if (boxes.some((b) => meets(box, b, GAP_X, GAP_Y)) || stems.some((t) => meets(box, t)) || boxes.some((b) => meets(stem, b))) continue;
      if (pins.some((p) => meets(box, p, PIN_GAP, PIN_GAP))) {
        if (s.picked && !over) over = { top, reach, box, stem };
        continue;
      }
      boxes.push(box);
      stems.push(stem);
      return { left, top, reach };
    }
    if (!over) return null;
    boxes.push(over.box);
    stems.push(over.stem);
    return { left, top: over.top, reach: over.reach };
  });
}

/*
 * Each label is a real button at least 44 px tall (a touch target); its visible pill sits at the bottom of it, with a
 * stem down to the part (LIFT px, plus however far the label climbed: --bx-reach). Labels are left out of the tab
 * order: the parts list is the keyboard route to a part. They take a touch as the canvas does (touch-action: none):
 * a drag that starts on one turns the model (makeLabels hands it to the canvas), a tap picks its part.
 */
const CSS = `
.bx-labels { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.bx-labels[hidden] { display: none; }
.bx-label {
  position: absolute; left: 0; top: 0; display: flex; align-items: flex-end; justify-content: center;
  min-height: 44px; margin: 0; padding: 0 0 ${LIFT}px; border: 0; background: none; color: var(--bx-label-ink);
  font: 600 13px/1.2 'Atkinson Hyperlegible Next Variable', Verdana, sans-serif; white-space: nowrap;
  pointer-events: auto; touch-action: none; cursor: pointer; visibility: hidden;
}
.bx-label.on { visibility: visible; }
.bx-label > span {
  display: block; padding: 4px 9px; border: 1px solid var(--bx-label-line); border-radius: 999px;
  background: var(--bx-label-bg);
}
.bx-label::after {
  content: ''; position: absolute; bottom: calc(-${LIFT}px - var(--bx-reach, 0px)); left: calc(50% - 0.75px); width: 1.5px;
  height: calc(${2 * LIFT}px + var(--bx-reach, 0px)); background: var(--bx-label-line); pointer-events: none;
}
.bx-label.sel > span { border-color: var(--bx-label-hl); box-shadow: 0 0 0 2px var(--bx-label-hl); }
.bx-label:focus-visible { outline: 3px solid var(--bx-label-hl); outline-offset: 2px; }
`;

export interface PartLabels {
  /** Re-reads each label's size, after fonts load or the canvas resizes. */
  measure(): void;
  /**
   * Moves the labels: `at` gives each part's canvas point and whether it faces the camera; `pins`, the boxes of the
   * pins in sight, which no label may cover.
   */
  place(at: (partId: string) => { x: number; y: number; show: boolean } | null, width: number, height: number, pins?: Rect[]): void;
  setSelected(partId: string | null): void;
  /** All labels on or off; off, `keep` names one that still shows (the selected part's, on a page with no panel). */
  setVisible(on: boolean, keep?: string | null): void;
  setTheme(theme: Theme): void;
  dispose(): void;
}

/**
 * `canvas`: the model's canvas. A label over it passes on to it what is meant for the model: a drag that starts on
 * the label (OrbitControls turns the model) and Ctrl or Cmd + wheel (a zoom, not the browser's).
 */
export function makeLabels(host: HTMLElement, parts: { id: string; name: string }[], theme: Theme, onTap: (partId: string) => void, canvas?: HTMLElement): PartLabels {
  const root = document.createElement('div');
  root.className = 'bx-labels';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.append(style);
  // A pointer down on a label: a tap if it comes up within TAP_SLOP px, else a drag of the model.
  let press: PointerEvent | null = null;
  let dragged = false;
  const items = parts.map((p, order) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bx-label';
    el.tabIndex = -1;
    el.dataset.part = p.id;
    const pill = document.createElement('span');
    pill.textContent = p.name;
    el.append(pill);
    el.addEventListener('click', () => {
      if (!dragged) onTap(p.id);
    });
    root.append(el);
    return { id: p.id, order, el, w: 0, h: 0 };
  });

  if (canvas) {
    root.addEventListener('pointerdown', (e) => {
      dragged = false;
      press = e.button === 0 && e.isPrimary ? e : null;
      // The label keeps the pointer (a touch already does), so a mouse that leaves it while pressed still moves it.
      if (press) (e.target as Element).closest('.bx-label')?.setPointerCapture?.(e.pointerId);
    });
    root.addEventListener('pointermove', (e) => {
      if (!press || e.pointerId !== press.pointerId || Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) <= TAP_SLOP) return;
      // A drag: the canvas gets the pointer-down where it began. OrbitControls takes the pointer from there (it
      // captures it and follows it on the document), so the rest of the drag turns the model.
      const d = press;
      press = null;
      dragged = true;
      canvas.dispatchEvent(new PointerEvent('pointerdown', {
        bubbles: true, cancelable: true, composed: true,
        pointerId: d.pointerId, pointerType: d.pointerType, isPrimary: true, button: 0, buttons: d.buttons || 1,
        clientX: d.clientX, clientY: d.clientY, screenX: d.screenX, screenY: d.screenY, width: d.width, height: d.height,
        pressure: d.pressure, ctrlKey: d.ctrlKey, shiftKey: d.shiftKey, altKey: d.altKey, metaKey: d.metaKey,
      }));
    });
    const end = (e: PointerEvent): void => {
      if (press?.pointerId === e.pointerId) press = null;
    };
    root.addEventListener('pointerup', end);
    root.addEventListener('pointercancel', end);
    // Ctrl or Cmd + wheel zooms the model here too, as on the canvas, instead of the browser's page.
    root.addEventListener('wheel', (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      canvas.dispatchEvent(new WheelEvent('wheel', {
        bubbles: true, cancelable: true, composed: true,
        deltaX: e.deltaX, deltaY: e.deltaY, deltaZ: e.deltaZ, deltaMode: e.deltaMode,
        clientX: e.clientX, clientY: e.clientY, screenX: e.screenX, screenY: e.screenY,
        ctrlKey: e.ctrlKey, shiftKey: e.shiftKey, altKey: e.altKey, metaKey: e.metaKey,
      }));
    }, { passive: false });
  }
  host.append(root);
  let selected: string | null = null;
  let on = true;
  let keep: string | null = null;

  const labels: PartLabels = {
    measure() {
      if (root.hidden) return; // a hidden label measures 0: keep what was measured while shown
      for (const it of items) {
        it.w = it.el.offsetWidth;
        it.h = it.el.offsetHeight;
      }
    },
    place(at, width, height, pins = []) {
      const focused = root.ownerDocument.activeElement;
      const rank = (it: (typeof items)[number]): number => (it.id === selected ? 0 : it.el === focused ? 1 : 2);
      const ranked = [...items].sort((a, b) => rank(a) - rank(b) || a.order - b.order)
        .filter((it) => on || it.id === keep);
      const spots = ranked.map((it) => {
        const p = at(it.id);
        return { x: p?.x ?? 0, y: p?.y ?? 0, w: it.w, h: it.h, show: !!p?.show, picked: rank(it) < 2 };
      });
      layoutLabels(spots, width, height, pins).forEach((pos, i) => {
        const { el } = ranked[i]!;
        el.classList.toggle('on', pos !== null);
        if (!pos) return;
        // Whole pixels for the box; the leader line takes up the rounding, so it still ends on the point.
        const left = Math.round(pos.left);
        const top = Math.round(pos.top);
        el.style.transform = `translate(${left}px, ${top}px)`;
        el.style.setProperty('--bx-reach', `${pos.reach + (pos.top - top)}px`);
      });
    },
    setSelected(partId) {
      selected = partId;
      for (const it of items) it.el.classList.toggle('sel', it.id === partId);
    },
    setVisible(all, one = null) {
      on = all;
      keep = one;
      root.hidden = !on && keep === null;
      if (!on) for (const it of items) if (it.id !== keep) it.el.classList.remove('on');
    },
    setTheme(t) {
      root.style.setProperty('--bx-label-bg', t.stage);
      root.style.setProperty('--bx-label-ink', t.text);
      root.style.setProperty('--bx-label-line', `color-mix(in srgb, ${t.text} 45%, transparent)`);
      root.style.setProperty('--bx-label-hl', t.highlight);
    },
    dispose() {
      root.remove();
    },
  };
  labels.setTheme(theme);
  return labels;
}
