import type { Theme } from './materials';

/*
 * Part labels: one HTML button per part with shapes, floated over the canvas at the part (handoff brief:
 * `layoutLabels`). A label shows only where its part faces the camera, fits inside the canvas, and does not overlap
 * a label placed before it; labels are placed selected part first, then in the data file's order.
 */

/** Gap between a label's bottom and the point it names, px. */
export const LIFT = 6;
/** Labels stay this far inside the canvas, px... */
const EDGE = 4;
/** ...and this far from each other, across and up. */
const GAP_X = 5;
const GAP_Y = 4;

/** A label to place: the canvas point it names (CSS px), its size, and whether its part faces the camera. */
export interface LabelSpot { x: number; y: number; w: number; h: number; show: boolean }

/** Each label's top-left corner, centred above its point, or null where it is hidden. Pure. */
export function layoutLabels(spots: LabelSpot[], width: number, height: number): ({ left: number; top: number } | null)[] {
  const placed: { x0: number; y0: number; x1: number; y1: number }[] = [];
  return spots.map((s) => {
    if (!s.show) return null;
    const left = s.x - s.w / 2;
    const top = s.y - s.h - LIFT;
    if (left < EDGE || top < EDGE || left + s.w > width - EDGE || top + s.h > height - EDGE) return null;
    if (placed.some((r) => left < r.x1 + GAP_X && r.x0 < left + s.w + GAP_X && top < r.y1 + GAP_Y && r.y0 < top + s.h + GAP_Y)) return null;
    placed.push({ x0: left, y0: top, x1: left + s.w, y1: top + s.h });
    return { left, top };
  });
}

/*
 * Each label is a real button at least 44 px tall (a touch target); its visible pill sits at the bottom of it, with a
 * short stem down to the part. Labels are left out of the tab order: the parts list is the keyboard route to a part.
 */
const CSS = `
.bx-labels { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.bx-labels[hidden] { display: none; }
.bx-label {
  position: absolute; left: 0; top: 0; display: flex; align-items: flex-end; justify-content: center;
  min-height: 44px; margin: 0; padding: 0 0 ${LIFT}px; border: 0; background: none; color: var(--bx-label-ink);
  font: 600 13px/1.2 'Atkinson Hyperlegible Next Variable', Verdana, sans-serif; white-space: nowrap;
  pointer-events: auto; cursor: pointer; visibility: hidden;
}
.bx-label.on { visibility: visible; }
.bx-label > span {
  display: block; padding: 4px 9px; border: 1px solid var(--bx-label-line); border-radius: 999px;
  background: var(--bx-label-bg);
}
.bx-label::after {
  content: ''; position: absolute; bottom: -${LIFT}px; left: calc(50% - 0.75px); width: 1.5px; height: ${2 * LIFT}px;
  background: var(--bx-label-line); pointer-events: none;
}
.bx-label.sel > span { border-color: var(--bx-label-hl); box-shadow: 0 0 0 2px var(--bx-label-hl); }
.bx-label:focus-visible { outline: 3px solid var(--bx-label-hl); outline-offset: 2px; }
`;

export interface PartLabels {
  /** Re-reads each label's size, after fonts load or the canvas resizes. */
  measure(): void;
  /** Moves the labels: `at` gives each part's canvas point and whether it faces the camera. */
  place(at: (partId: string) => { x: number; y: number; show: boolean } | null, width: number, height: number): void;
  setSelected(partId: string | null): void;
  setVisible(on: boolean): void;
  setTheme(theme: Theme): void;
  dispose(): void;
}

export function makeLabels(host: HTMLElement, parts: { id: string; name: string }[], theme: Theme, onTap: (partId: string) => void): PartLabels {
  const root = document.createElement('div');
  root.className = 'bx-labels';
  const style = document.createElement('style');
  style.textContent = CSS;
  root.append(style);
  const items = parts.map((p, order) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'bx-label';
    el.tabIndex = -1;
    el.dataset.part = p.id;
    const pill = document.createElement('span');
    pill.textContent = p.name;
    el.append(pill);
    el.addEventListener('click', () => onTap(p.id));
    root.append(el);
    return { id: p.id, order, el, w: 0, h: 0 };
  });
  host.append(root);
  let selected: string | null = null;

  const labels: PartLabels = {
    measure() {
      for (const it of items) {
        it.w = it.el.offsetWidth;
        it.h = it.el.offsetHeight;
      }
    },
    place(at, width, height) {
      const ranked = [...items].sort((a, b) => (a.id === selected ? -1 : 0) - (b.id === selected ? -1 : 0) || a.order - b.order);
      const spots = ranked.map((it) => {
        const p = at(it.id);
        return { x: p?.x ?? 0, y: p?.y ?? 0, w: it.w, h: it.h, show: !!p?.show };
      });
      layoutLabels(spots, width, height).forEach((pos, i) => {
        const { el } = ranked[i]!;
        el.classList.toggle('on', pos !== null);
        if (pos) el.style.transform = `translate(${Math.round(pos.left)}px, ${Math.round(pos.top)}px)`;
      });
    },
    setSelected(partId) {
      selected = partId;
      for (const it of items) it.el.classList.toggle('sel', it.id === partId);
    },
    setVisible(on) {
      root.hidden = !on;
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
