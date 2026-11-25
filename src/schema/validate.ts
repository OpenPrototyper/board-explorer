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

  if (board.provenance === 'community' && board.provenanceNote === undefined) {
    add('provenanceNote', 'a community board needs a provenanceNote');
  }
  board.headers.forEach((h, hi) => {
    if (h.rows === 2 && h.pins.length % 2 !== 0) add(`headers[${hi}]`, 'a two-row header needs an even number of pins');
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

  const { x: sx, z: sz } = board.size;
  const inside = (x: number, z: number): boolean =>
    board.outline.type === 'rounded-rect'
      ? Math.abs(x) <= sx / 2 && Math.abs(z) <= sz / 2
      : insidePolygon([x, z], board.outline.points);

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

  board.parts.forEach((p, pi) =>
    p.shapes?.forEach((s, si) => {
      if (s.overhang) return;
      const a = ((s.rot ?? 0) * Math.PI) / 180;
      const cos = Math.cos(a);
      const sin = Math.sin(a);
      const out = [[-1, -1], [1, -1], [1, 1], [-1, 1]].some(([cx, cz]) => {
        const lx = (cx * s.w) / 2;
        const lz = (cz * s.d) / 2;
        return !inside(s.x + lx * cos - lz * sin, s.z + lx * sin + lz * cos);
      });
      if (out) add(`parts[${pi}].shapes[${si}]`, `shape lies outside the board outline (part "${p.id}")`);
    }),
  );

  return issues;
}
