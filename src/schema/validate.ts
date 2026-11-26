import type { Board, LimitRow } from './board';
import { pinPosition } from '../lib/pins';
import { citations, TOKEN } from '../lib/text';

export interface Issue { board: string; path: string; message: string }

/** Keys cited as `{key}` in rich text: formatText's own grammar, from lib/text. */
export const citedKeys = citations;

type Pt = [number, number];

function insidePolygon([x, z]: Pt, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, zi] = poly[i];
    const [xj, zj] = poly[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

// Millimetres: a point this close to an outline's edge is on it.
const TOUCH = 1e-6;

/** Whether the point lies within TOUCH of one of the polygon's edges. */
function nearEdge([x, z]: Pt, poly: Pt[]): boolean {
  return poly.some(([xi, zi], i) => {
    const [xj, zj] = poly[(i + 1) % poly.length];
    const dx = xj - xi;
    const dz = zj - zi;
    const len2 = dx * dx + dz * dz;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - xi) * dx + (z - zi) * dz) / len2));
    return Math.hypot(x - (xi + t * dx), z - (zi + t * dz)) <= TOUCH;
  });
}

/** The shape kinds that may be flat (h 0): a pad, and an antenna drawn as a printed trace. */
const FLAT_SHAPES: ReadonlySet<string> = new Set(['pad', 'antenna']);

export function validateBoard(board: Board, ctx: { families: string[]; makers: string[]; folder?: string }): Issue[] {
  const issues: Issue[] = [];
  const add = (path: string, message: string) => issues.push({ board: board.id, path, message });

  if (ctx.folder !== undefined && ctx.folder !== board.id) add('id', `folder "${ctx.folder}" does not match id "${board.id}"`);
  if (!ctx.makers.includes(board.maker)) add('maker', `unknown maker "${board.maker}"`);
  board.families.forEach((f, i) => {
    if (!ctx.families.includes(f)) add(`families[${i}]`, `unknown family "${f}"`);
  });

  const sourceKeys = new Set<string>();
  board.sources.forEach((s, i) => {
    if (sourceKeys.has(s.key)) add(`sources[${i}].key`, `duplicate source key "${s.key}"`);
    sourceKeys.add(s.key);
  });

  // A header id names its pills and its callout on the drawing, a watch-out id its "Show on board" button.
  const headerIds = new Set<string>();
  board.headers.forEach((h, i) => {
    if (headerIds.has(h.id)) add(`headers[${i}].id`, `duplicate header id "${h.id}"`);
    headerIds.add(h.id);
  });

  const pinIds = new Set<string>();
  board.headers.forEach((h, hi) =>
    h.pins.forEach((p, pi) => {
      if (pinIds.has(p.id)) add(`headers[${hi}].pins[${pi}].id`, `duplicate pin id "${p.id}"`);
      pinIds.add(p.id);
    }),
  );

  const partIds = new Set<string>();
  board.parts.forEach((p, i) => {
    if (partIds.has(p.id)) add(`parts[${i}].id`, `duplicate part id "${p.id}"`);
    partIds.add(p.id);
  });

  const watchOutIds = new Set<string>();
  board.watchOuts.forEach((w, i) => {
    if (watchOutIds.has(w.id)) add(`watchOuts[${i}].id`, `duplicate watch-out id "${w.id}"`);
    watchOutIds.add(w.id);
  });

  const checkSrc = (path: string, src: string[]) => {
    if (src.length === 0) add(path, 'needs at least one source');
    src.forEach((k) => {
      if (!sourceKeys.has(k)) add(path, `unknown source key "${k}"`);
    });
  };
  board.headers.forEach((h, hi) => h.pins.forEach((p, pi) => checkSrc(`headers[${hi}].pins[${pi}].src`, p.src)));
  board.parts.forEach((p, i) => checkSrc(`parts[${i}].src`, p.src));
  board.facts.forEach((f, i) => checkSrc(`facts[${i}].src`, f.src));
  (['absoluteMax', 'recommended', 'drive'] as const).forEach((k) =>
    board.limits[k].forEach((r: LimitRow, i) => checkSrc(`limits.${k}[${i}].src`, r.src)),
  );

  // Every field a page renders as rich text, so a bad citation is named here and never reaches formatText.
  const checkText = (path: string, text: string | undefined) => {
    if (text === undefined) return;
    // Code drops out and each citation leaves a mark (\0), so a brace pair left over is a malformed citation.
    text.replace(TOKEN, (_m, code?: string) => (code === undefined ? '\0' : '')).match(/\{[^{}\0]*\}/g)?.forEach((m) => {
      add(path, `malformed citation "${m}"`);
    });
    citations(text).forEach((k) => {
      if (!sourceKeys.has(k)) add(path, `unknown source key "${k}"`);
    });
  };
  checkText('summary', board.summary);
  checkText('pinIntro', board.pinIntro);
  checkText('tagFootnote', board.tagFootnote);
  checkText('modelNote', board.modelNote);
  checkText('provenanceNote', board.provenanceNote);
  // The board page shows each key fact's label with its citations after it.
  board.facts.forEach((f, i) => checkText(`facts[${i}].label`, f.label));
  board.headers.forEach((h, hi) =>
    h.pins.forEach((p, pi) => {
      checkText(`headers[${hi}].pins[${pi}].note`, p.note);
      checkText(`headers[${hi}].pins[${pi}].warning.text`, p.warning?.text);
      // The datasheet's pin notes name each bus by its signal or role.
      p.buses?.forEach((b, bi) => {
        checkText(`headers[${hi}].pins[${pi}].buses[${bi}].role`, b.role);
        checkText(`headers[${hi}].pins[${pi}].buses[${bi}].signal`, b.signal);
      });
    }),
  );
  board.watchOuts.forEach((w, i) => checkText(`watchOuts[${i}].text`, w.text));
  board.parts.forEach((p, i) => {
    checkText(`parts[${i}].summary`, p.summary);
    p.body?.forEach((b, j) => checkText(`parts[${i}].body[${j}]`, b));
    checkText(`parts[${i}].tryIt`, p.tryIt);
    // A fact's name is plain text; its value is rich text.
    p.facts?.forEach(([, value], j) => checkText(`parts[${i}].facts[${j}][1]`, value));
  });
  board.features.forEach((f, i) => checkText(`features[${i}]`, f));
  board.conflicts.forEach((c, i) => checkText(`conflicts[${i}].text`, c.text));
  checkText('limits.note', board.limits.note);
  checkText('limits.driveNote', board.limits.driveNote);
  (['absoluteMax', 'recommended', 'drive'] as const).forEach((k) =>
    board.limits[k].forEach((r: LimitRow, i) => checkText(`limits.${k}[${i}].note`, r.note)),
  );

  // Fields the pages show as plain text: a citation there would show as raw braces.
  const checkPlain = (path: string, text: string | undefined) => {
    if (text !== undefined && /\{[^{}]*\}/.test(text)) add(path, 'citations are not shown in this field');
  };
  board.cardFacts.forEach((f, i) => checkPlain(`cardFacts[${i}]`, f));
  board.watchOuts.forEach((w, i) => checkPlain(`watchOuts[${i}].title`, w.title));
  board.parts.forEach((p, i) => p.facts?.forEach(([name], j) => checkPlain(`parts[${i}].facts[${j}][0]`, name)));
  board.conflicts.forEach((c, i) => checkPlain(`conflicts[${i}].topic`, c.topic));
  (['absoluteMax', 'recommended', 'drive'] as const).forEach((k) =>
    board.limits[k].forEach((r: LimitRow, i) =>
      (['parameter', 'min', 'typ', 'max', 'unit'] as const).forEach((f) => checkPlain(`limits.${k}[${i}].${f}`, r[f])),
    ),
  );

  if (board.provenance === 'community' && board.provenanceNote === undefined) {
    add('provenanceNote', 'a community board needs a provenanceNote');
  }
  board.headers.forEach((h, hi) => {
    if (h.rows === 2 && h.pins.length % 2 !== 0) add(`headers[${hi}]`, 'a two-row header needs an even number of pins');
    if (h.rows !== 2)
      (['order', 'rowPitch', 'rowStep'] as const).forEach((k) => {
        if (h[k] !== undefined) add(`headers[${hi}].${k}`, `${k} only applies when rows is 2`);
      });
    h.pins.forEach((p, pi) => {
      if (h.rows === 2 && p.span !== undefined) add(`headers[${hi}].pins[${pi}].span`, 'span is only allowed on a single-row header');
      p.sharedWith?.forEach((id, i) => {
        if (!partIds.has(id)) add(`headers[${hi}].pins[${pi}].sharedWith[${i}]`, `unknown part id "${id}"`);
      });
    });
  });
  const total = board.headers.reduce((n, h) => n + h.pins.length, 0);
  const checkCount = (path: string, text: string) => {
    const m = /^(\d+) pins$/.exec(text);
    if (m && Number(m[1]) !== total) add(path, `says ${m[1]} pins but the headers have ${total}`);
  };
  board.facts.forEach((f, i) => checkCount(`facts[${i}].label`, f.label));
  board.cardFacts.forEach((f, i) => checkCount(`cardFacts[${i}]`, f));

  board.watchOuts.forEach((w, i) =>
    w.pins?.forEach((id, j) => {
      if (!pinIds.has(id)) add(`watchOuts[${i}].pins[${j}]`, `unknown pin id "${id}"`);
    }),
  );
  board.parts.forEach((p, i) =>
    p.pins?.forEach((id, j) => {
      if (!pinIds.has(id)) add(`parts[${i}].pins[${j}]`, `unknown pin id "${id}"`);
    }),
  );

  // Within TOUCH of an edge counts as inside, so rounding (24.015 + 2.77 / 2 = 25.400000000000002) never fails
  // a shape that touches it.
  const { x: sx, z: sz } = board.size;
  const inside = (x: number, z: number): boolean =>
    board.outline.type === 'rounded-rect'
      ? Math.abs(x) <= sx / 2 + TOUCH && Math.abs(z) <= sz / 2 + TOUCH
      : insidePolygon([x, z], board.outline.points) || nearEdge([x, z], board.outline.points);

  board.headers.forEach((h, hi) => {
    if (h.style === 'castellated' || h.style === 'edge') return;
    h.pins.forEach((p, pi) => {
      const { x, z } = pinPosition(h, pi);
      if (!inside(x, z)) add(`headers[${hi}].pins[${pi}]`, `pin lies outside the board outline: "${p.id}" at (${x}, ${z})`);
    });
  });

  board.holes?.forEach((h, i) => {
    if (!inside(h.x, h.z)) add(`holes[${i}]`, 'hole lies outside the board outline');
  });

  // The outline's bounding box: an overhanging shape may reach past the outline, but must still overlap this.
  const pts: Pt[] =
    board.outline.type === 'polygon' ? board.outline.points : [[-sx / 2, -sz / 2], [sx / 2, sz / 2]];
  const box = {
    x0: Math.min(...pts.map((p) => p[0])), x1: Math.max(...pts.map((p) => p[0])),
    z0: Math.min(...pts.map((p) => p[1])), z1: Math.max(...pts.map((p) => p[1])),
  };

  board.parts.forEach((p, pi) =>
    p.shapes?.forEach((s, si) => {
      const a = ((s.rot ?? 0) * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([cx, cz]): Pt => {
        const lx = (cx * s.w) / 2;
        const lz = (cz * s.d) / 2;
        return [s.x + lx * cos - lz * sin, s.z + lx * sin + lz * cos];
      });
      const path = `parts[${pi}].shapes[${si}]`;
      // Only a flat shape may have no height: the socket and body builders give NaN or throw at h = 0.
      if (s.h === 0 && !FLAT_SHAPES.has(s.kind)) add(`${path}.h`, `only a pad or an antenna may have h 0, not "${s.kind}" (part "${p.id}")`);
      if (s.digits !== undefined && s.kind !== 'seven-segment') add(`${path}.digits`, `only a seven-segment shape has digits (part "${p.id}")`);
      if (s.overhang) {
        const xs = corners.map((c) => c[0]);
        const zs = corners.map((c) => c[1]);
        const overlaps =
          Math.min(...xs) < box.x1 && Math.max(...xs) > box.x0 && Math.min(...zs) < box.z1 && Math.max(...zs) > box.z0;
        if (!overlaps) add(path, `shape lies off the board (part "${p.id}"): an overhang must still overlap the outline`);
      } else if (corners.some(([x, z]) => !inside(x, z))) {
        add(path, `shape lies outside the board outline (part "${p.id}")`);
      }
    }),
  );

  return issues;
}
