import type { PinPop } from '../lib/pins';
import { leaveFullscreen } from './fullscreen';
import { openTo } from './rows';

/** A box in viewport pixels. */
export interface Box { left: number; top: number; width: number; height: number }
interface Size { width: number; height: number }

const MARGIN = 8;
const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(n, hi));

/** How a pop-up is placed, beyond staying inside the viewport. */
export interface PlaceOpts {
  /** 'below': below the target, then above, then beside it (a phone, where beside it covers the most). Default: beside first. */
  prefer?: 'beside' | 'below';
  /** Boxes the pop-up must never cover, such as the stage's own buttons. */
  avoid?: Box[];
}

type At = { left: number; top: number };

/**
 * Where a pop-up goes, in viewport coordinates: right of the target if it fits, then left, then below, then above
 * (`prefer: 'below'`: below, above, right, left). It is always clamped to lie inside the viewport with an 8 px margin.
 * It never covers an `avoid` box: a place that would is tried again just under that box, then just over it, and the
 * first that also leaves the target in sight wins.
 */
export function placePop(target: Box, pop: Size, view: Size, gap = 8, opts: PlaceOpts = {}): At {
  const maxLeft = view.width - MARGIN - pop.width;
  const maxTop = view.height - MARGIN - pop.height;
  const across = clamp(target.top + target.height / 2 - pop.height / 2, MARGIN, maxTop);
  const along = clamp(target.left + target.width / 2 - pop.width / 2, MARGIN, maxLeft);
  const right = target.left + target.width + gap;
  const left = target.left - gap - pop.width;
  const below = target.top + target.height + gap;
  const above = target.top - gap - pop.height;
  const beside: At[] = [];
  if (right <= maxLeft) beside.push({ left: Math.max(right, MARGIN), top: across });
  if (left >= MARGIN) beside.push({ left, top: across });
  const ends: At[] = [];
  if (below <= maxTop) ends.push({ left: along, top: Math.max(below, MARGIN) });
  if (above >= MARGIN) ends.push({ left: along, top: clamp(above, MARGIN, maxTop) });
  // Wherever it fits. Even a target outside the viewport gives a position inside it.
  const tries = [...(opts.prefer === 'below' ? [...ends, ...beside] : [...beside, ...ends]), { left: along, top: across }];
  const avoid = opts.avoid ?? [];
  if (avoid.length === 0) return tries[0]!;

  const covers = (at: At, b: Box): boolean =>
    at.left < b.left + b.width && b.left < at.left + pop.width && at.top < b.top + b.height && b.top < at.top + pop.height;
  const places: At[] = [];
  for (const at of tries) {
    places.push(at);
    const hit = avoid.filter((b) => covers(at, b));
    if (hit.length === 0) continue;
    places.push({ left: at.left, top: Math.max(...hit.map((b) => b.top + b.height + gap)) });
    places.push({ left: at.left, top: Math.min(...hit.map((b) => b.top - gap - pop.height)) });
  }
  const fits = (at: At): boolean => at.top >= MARGIN && at.top <= maxTop && avoid.every((b) => !covers(at, b));
  // The buttons come first, then the target in sight.
  return places.find((at) => fits(at) && !covers(at, target)) ?? places.find(fits) ?? tries[0]!;
}

/**
 * The pin ids of each header, for `nextPin`: pills grouped by their header, in the order the headers first come.
 * A callout is a header like any other, and a two-row callout's pills on both sides are one group.
 */
export function pinGroups(pills: { pin: string; header: string }[]): string[][] {
  const groups = new Map<string, string[]>();
  for (const { pin, header } of pills) {
    const ids = groups.get(header);
    if (ids) ids.push(pin);
    else groups.set(header, [pin]);
  }
  return [...groups.values()];
}

/**
 * The pin an arrow key moves to. `groups` holds the pin ids of each header in order.
 * Up and down walk one header, left and right cross to the same position on the next one,
 * Home and End jump to its ends. Anything else gives undefined.
 */
export function nextPin(groups: string[][], id: string, key: string): string | undefined {
  const g = groups.findIndex((ids) => ids.includes(id));
  if (g < 0) return undefined;
  const ids = groups[g];
  const i = ids.indexOf(id);
  const across = (to: number): string => {
    const other = groups[(to + groups.length) % groups.length];
    return other[Math.min(i, other.length - 1)];
  };
  switch (key) {
    case 'ArrowDown': return ids[Math.min(i + 1, ids.length - 1)];
    case 'ArrowUp': return ids[Math.max(i - 1, 0)];
    case 'ArrowRight': return across(g + 1);
    case 'ArrowLeft': return across(g - 1);
    case 'Home': return ids[0];
    case 'End': return ids[ids.length - 1];
    default: return undefined;
  }
}

const TAG_CLASS = { analog: 'c-analog', bus: 'c-bus', careful: 'c-careful', note: 'c-note' } as const;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/**
 * Fills the pop-up. `tone` is the pin's key class (c-power, c-dnu ...); `careful` adds the yellow ring;
 * `href` is where "See it in the list" goes.
 */
export function fillPop(pop: HTMLElement, data: PinPop, tone: string, careful: boolean, href: string): void {
  const dnu = tone === 'c-dnu';
  const nodes: HTMLElement[] = [];

  const head = el('div', 'pop-head');
  const wrap = el('span', careful ? 'w-careful' : undefined);
  wrap.append(el('span', `pill pop-pill ${tone}`, data.name));
  head.append(wrap, el('span', 'pop-cat', data.category));
  nodes.push(head);

  const tags: { label: string; cls: string }[] = data.tags.map((t) => ({ label: t.label, cls: TAG_CLASS[t.tone] }));
  if (dnu) tags.unshift({ label: 'Do not use', cls: 'c-dnu' });
  if (tags.length > 0) {
    const row = el('div', 'pop-tags');
    for (const t of tags) row.append(el('span', `tag ${t.cls}`, t.label), ' ');
    nodes.push(row);
  }

  // A "Do not use" number is not something to type, so only the other pins show their code.
  if (data.code !== undefined && !dnu) nodes.push(el('p', 'pop-line', `In code: ${data.code}`));
  if (data.printed !== undefined && data.printed !== data.name) {
    nodes.push(el('p', 'pop-line', `Printed on the board as ${data.printed}`));
  }
  if (data.warning) nodes.push(el('p', 'pop-line pop-warn', data.warning));
  if (data.note && data.note !== data.warning) nodes.push(el('p', 'pop-line', data.note));
  if (data.shared.length > 0) nodes.push(el('p', 'pop-line', `Also wired to: ${data.shared.join(', ')}`));

  const link = el('a', 'pop-link', 'See it in the list');
  link.href = href;
  nodes.push(link);

  pop.replaceChildren(...nodes);
}

/** Shows the filled pop-up next to `anchor`, inside the viewport. */
function placeAt(pop: HTMLElement, anchor: Box, opts?: PlaceOpts): void {
  pop.hidden = false;
  pop.style.left = '0px';
  pop.style.top = '0px';
  const view = { width: document.documentElement.clientWidth, height: window.innerHeight };
  const at = placePop(anchor, { width: pop.offsetWidth, height: pop.offsetHeight }, view, 8, opts);
  pop.style.left = `${Math.round(at.left)}px`;
  pop.style.top = `${Math.round(at.top)}px`;
}

export const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { left: r.left, top: r.top, width: r.width, height: r.height };
};

/** How to place a pop-up, asked each time it is placed (what it must avoid moves with the page). */
type How = () => PlaceOpts;

/** The page's pop-up, once `initPopups` has set it up: what the exported functions below drive. */
let current: { show(pinId: string, at: () => Box, how?: How): boolean; hide(soon: boolean): void; follow(): void } | null = null;
/** Where a pin's pop-up points instead of at the drawing's own pill or pad (null for the drawing), and how it is placed there. */
let pinAnchor: ((pinId: string) => Box | null) | null = null;
let pinHow: How | undefined;

/**
 * Opens a pin's pop-up (the same content as from its pill) beside `anchor`, in viewport pixels, such as a 1 px box
 * at the pin on the 3D model. Given a function, the pop-up asks it again whenever the page scrolls or resizes, so it
 * follows the pin. `how`: how to place it (placePop's options), asked each time too. Returns whether it is open now:
 * false for a pin with nothing to show, or before `initPopups`.
 */
export function showPop(pinId: string, anchor: Box | (() => Box), how?: How): boolean {
  return current?.show(pinId, typeof anchor === 'function' ? anchor : () => anchor, how) ?? false;
}

/** Closes the pop-up; `soon`: after the short grace a pointer gets to move onto it. */
export function hidePop(opts: { soon?: boolean } = {}): void {
  current?.hide(opts.soon ?? false);
}

/** Places the open pop-up again, after something moved its pin without a scroll or resize of the page. */
export function followPop(): void {
  current?.follow();
}

/**
 * While the stage shows its pins elsewhere (the 3D model), a pill that takes focus has its pop-up point where
 * `fn` says, placed as `how` says; `fn` returns null where the drawing's own pill is the place. `null` turns it off.
 */
export function anchorPillsTo(fn: ((pinId: string) => Box | null) | null, how?: How): void {
  pinAnchor = fn;
  pinHow = fn ? how : undefined;
}

const PIN = '.pn[data-pin]';

/**
 * The pin pop-up of the stage's drawing. It tells the page which pin's pop-up is open with a `bx:pop` event on
 * `root`, detail `{ pin }` (null once it closes).
 */
export function initPopups(root: Document = document): void {
  const stage = root.getElementById('stage');
  const data = root.getElementById('bx-pins');
  const pop = root.getElementById('bx-pop');
  if (!stage || !data?.textContent || !pop) return;
  const pins: Record<string, PinPop> = JSON.parse(data.textContent);
  // A position fixed pop-up inside the stage would be placed against the stage, not the viewport.
  root.body.append(pop);

  // Every pin has one pill, beside the board or in a callout; the drawing lists them header by header, in board order.
  const pills = [...stage.querySelectorAll<SVGElement>(`.pill${PIN}`)];
  const groups = pinGroups(pills.map((p) => ({ pin: p.dataset.pin!, header: p.dataset.header ?? '' })));
  const pillOf = (id: string): SVGElement | undefined => pills.find((p) => p.dataset.pin === id);
  // Each pin's row in "Every pin": on this page, or on the board's own page where this one has no list (the home page).
  const rowOf = (id: string): HTMLElement | null => root.getElementById(`pin-${id}`);
  const rowHref = (id: string): string => (rowOf(id) ? `#pin-${id}` : `/boards/${stage.dataset.board}/#pin-${id}`);
  const inFull = (): boolean => root.documentElement.classList.contains('bx-full');
  const tell = (pin: string | null): void => { root.dispatchEvent(new CustomEvent('bx:pop', { detail: { pin } })); };

  // `from`: the drawing's pill or pad it was opened from, if it was; `at`: where it points now; `how`: how it is placed.
  let open: { id: string; from: Element | null; at: () => Box; how?: How } | null = null;
  let timer: number | undefined;
  let overPop = false;
  let moving = false; // true while this script moves focus itself, so the focus handler stays out of it

  const hide = (): void => {
    clearTimeout(timer);
    pop.hidden = true;
    const was = open;
    open = null;
    was?.from?.closest('.pill')?.removeAttribute('aria-describedby');
    if (was) tell(null);
  };
  const hideSoon = (): void => {
    clearTimeout(timer);
    timer = window.setTimeout(() => { if (!overPop) hide(); }, 160);
  };
  /** Opens pin `id`'s pop-up, filled with `tone` and `careful` as its pill or pad wears them; false if it has none. */
  const openPop = (id: string, from: Element | null, tone: string, careful: boolean, at: () => Box, how?: How): boolean => {
    clearTimeout(timer);
    const info = pins[id];
    if (!info) { hide(); return false; }
    const was = open;
    if (was?.id !== id || was.from !== from) {
      was?.from?.closest('.pill')?.removeAttribute('aria-describedby');
      fillPop(pop, info, tone, careful, rowHref(id));
      from?.closest('.pill')?.setAttribute('aria-describedby', 'bx-pop');
    }
    open = { id, from, at, how };
    placeAt(pop, at(), how?.());
    if (was?.id !== id) tell(id);
    return true;
  };
  const toneOf = (el: Element | undefined): string => (el ? [...el.classList].find((c) => /^c-/.test(c)) : undefined) ?? 'c-control';
  // A pill or pad of the drawing; it points at itself unless the pins are shown elsewhere.
  const show = (anchor: Element): void => {
    const id = (anchor as HTMLElement | SVGElement).dataset.pin!;
    openPop(id, anchor, toneOf(anchor), anchor.classList.contains('w-careful'), () => pinAnchor?.(id) ?? boxOf(anchor),
      () => (pinAnchor?.(id) ? pinHow?.() ?? {} : {}));
  };
  // The pop-up is fixed to the viewport, so it is placed again when the pin moves under it.
  let frame = 0;
  const follow = (): void => {
    if (open === null || pop.hidden || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (open !== null && !pop.hidden) placeAt(pop, open.at(), open.how?.());
    });
  };
  current = {
    // Filled as the pin's pill is: its key colour, and the Careful ring.
    show(id, at, how) {
      const pill = pillOf(id);
      return openPop(id, null, toneOf(pill), !!pill?.classList.contains('w-careful'), at, how);
    },
    hide: (soon) => (soon ? hideSoon() : hide()),
    follow,
  };
  window.addEventListener('scroll', follow, { capture: true, passive: true });
  window.addEventListener('resize', follow);

  // Goes to a pin's row. In full screen the row is behind the stage, so the stage leaves full screen first and the
  // page stays where the row is. A row on another page is opened there.
  const goToRow = async (id: string): Promise<void> => {
    hide();
    const row = rowOf(id);
    if (!row) { location.assign(rowHref(id)); return; }
    await leaveFullscreen(root);
    openTo(row); // the pin's row is closed until it is opened
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    row.focus({ preventScroll: true });
  };

  const pinAt = (t: EventTarget | null): Element | null => (t instanceof Element ? t.closest(PIN) : null);
  const inStage = (e: Element | null): e is Element => !!e && stage.contains(e);

  // Pointer: over a pin shows, leaving both the pin and the pop-up hides. Touch uses the click below.
  stage.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'touch') return;
    const pin = pinAt(e.target);
    if (pin) show(pin);
  });
  stage.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'touch') return;
    if (!pinAt(e.target)) return;
    const to = pinAt(e.relatedTarget);
    if (to && stage.contains(to)) return; // moving to another pin: its pointerover takes over
    if (e.relatedTarget instanceof Node && pop.contains(e.relatedTarget)) return;
    hideSoon();
  });
  pop.addEventListener('pointerenter', () => { overPop = true; clearTimeout(timer); });
  pop.addEventListener('pointerleave', (e) => {
    overPop = false;
    if (e.pointerType !== 'touch') hideSoon();
  });
  pop.addEventListener('click', (e) => {
    const link = (e.target as Element).closest('a');
    if (!link) return;
    const id = open?.id;
    // Outside full screen the link does what a link does; in full screen its row would be hidden behind the stage.
    if (id === undefined || !inFull() || !rowOf(id)) {
      if (id !== undefined) openTo(rowOf(id)); // before the browser's jump, so it lands on an open row
      hide();
      return;
    }
    e.preventDefault();
    openTo(rowOf(id));
    history.pushState(null, '', link.href);
    void goToRow(id);
  });

  // Touch: a tap on a pin, or just beside it, opens it. The pills are smaller than a finger.
  stage.addEventListener('click', (e) => {
    let pin = pinAt(e.target);
    // The drawing itself: the stage also holds other SVG, such as the theme switch's icon.
    const drawing = stage.querySelector('svg.poster');
    if (!pin && (e as PointerEvent).pointerType === 'touch' && drawing?.contains(e.target as Node)) {
      let best = 18; // px
      for (const p of drawing.querySelectorAll(PIN)) {
        const r = p.getBoundingClientRect();
        const d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
        if (d < best) { best = d; pin = p; }
      }
    }
    if (inStage(pin)) show(pin);
  });
  root.addEventListener('pointerdown', (e) => {
    if (pop.hidden) return;
    const t = e.target as Node;
    if (pop.contains(t) || inStage(pinAt(t))) return;
    hide();
  });

  // Keyboard: the drawing is one tab stop, and the pill with focus is the one with tabindex 0.
  stage.addEventListener('focusin', (e) => {
    if (moving) return;
    const pin = pinAt(e.target);
    if (!pin || !pin.matches('.pill')) return;
    for (const p of pills) p.setAttribute('tabindex', p === pin ? '0' : '-1');
    show(pin);
    follow(); // focus() scrolls the pill into view after this event, so place the pop-up again then
  });
  stage.addEventListener('focusout', (e) => {
    // Only focus leaving a pill (or the pop-up, which is in the stage in full screen) closes it. A stage button that
    // loses focus has nothing to do with it: on touch, a tap on the model moves focus off the last button tapped
    // only after the tap has opened a pin's pop-up.
    const from = e.target as Node;
    if (!(from instanceof Element && from.matches(`.pill${PIN}`)) && !pop.contains(from)) return;
    const to = e.relatedTarget as Node | null;
    const toPill = to instanceof Element && stage.contains(to) && to.matches('.pill');
    if (moving || overPop || toPill || (to && pop.contains(to))) return;
    hide();
  });
  stage.addEventListener('keydown', (e) => {
    const pin = pinAt(e.target);
    if (!pin || !pin.matches('.pill')) return;
    if (e.key === 'Enter' || e.key === ' ') {
      // role=button: activating a pin goes to its row in "Every pin".
      e.preventDefault();
      void goToRow((pin as SVGElement).dataset.pin!);
      return;
    }
    const to = nextPin(groups, (pin as SVGElement).dataset.pin!, e.key);
    if (to === undefined) return;
    e.preventDefault();
    pillOf(to)?.focus();
  });
  root.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || pop.hidden) return;
    const was = open;
    hide();
    // Only a pop-up the drawing opened (`from`) hands focus back to its pin; one opened on the model just closes.
    const pill = was?.from ? pillOf(was.id) : undefined;
    const at = root.activeElement;
    // Back to the pin only when focus was in the drawing (or the pop-up); never pull it in from elsewhere.
    if (pill && at !== pill && at && (stage.contains(at) || pop.contains(at))) {
      moving = true;
      pill.focus();
      moving = false;
      for (const p of pills) p.setAttribute('tabindex', p === pill ? '0' : '-1');
    }
  });
}
