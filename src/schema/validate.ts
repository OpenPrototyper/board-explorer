import type { Board, LimitRow } from './board';

export interface Issue { board: string; path: string; message: string }

/** Keys cited as `{key}` in rich text. Text inside `code` spans is ignored. */
export function citedKeys(text: string): string[] {
  const plain = text.replace(/`[^`]*`/g, '');
  return [...plain.matchAll(/\{([a-z0-9]+(?:-[a-z0-9]+)*)\}/g)].map((m) => m[1]);
}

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

export function validateBoard(board: Board, ctx: { families: string[]; makers: string[] }): Issue[] {
  const issues: Issue[] = [];
  const add = (path: string, message: string) => issues.push({ board: board.id, path, message });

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

  const checkText = (path: string, text: string | undefined) => {
    if (text === undefined) return;
    citedKeys(text).forEach((k) => {
      if (!sourceKeys.has(k)) add(path, `unknown source key "${k}"`);
    });
  };
  checkText('summary', board.summary);
  checkText('pinIntro', board.pinIntro);
  checkText('tagFootnote', board.tagFootnote);
  checkText('modelNote', board.modelNote);
  board.headers.forEach((h, hi) =>
    h.pins.forEach((p, pi) => {
      checkText(`headers[${hi}].pins[${pi}].note`, p.note);
      checkText(`headers[${hi}].pins[${pi}].warning.text`, p.warning?.text);
    }),
  );
  board.watchOuts.forEach((w, i) => checkText(`watchOuts[${i}].text`, w.text));
  board.parts.forEach((p, i) => {
    checkText(`parts[${i}].summary`, p.summary);
    p.body?.forEach((b, j) => checkText(`parts[${i}].body[${j}]`, b));
    checkText(`parts[${i}].tryIt`, p.tryIt);
  });
  board.features.forEach((f, i) => checkText(`features[${i}]`, f));
  board.conflicts.forEach((c, i) => checkText(`conflicts[${i}].text`, c.text));
  checkText('limits.note', board.limits.note);
  checkText('limits.driveNote', board.limits.driveNote);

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

  board.headers.forEach((h, hi) =>
    h.pins.forEach((p, pi) => {
      const off = pi * h.pitch * h.step;
      const x = h.axis === 'x' ? h.origin.x + off : h.origin.x;
      const z = h.axis === 'z' ? h.origin.z + off : h.origin.z;
      if (!inside(x, z)) add(`headers[${hi}].pins[${pi}]`, `pin lies outside the board outline: "${p.id}" at (${x}, ${z})`);
    }),
  );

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
