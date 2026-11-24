export type Seg = { t: 'text'; v: string } | { t: 'code'; v: string } | { t: 'cite'; key: string; n: number };

// Same grammar as citedKeys in schema/validate.ts: `code` first, then {lowercase-key}.
const TOKEN = /`([^`]*)`|\{([a-z0-9]+(?:-[a-z0-9]+)*)\}/g;

export function formatText(text: string, sourceKeys: string[]): Seg[] {
  const segs: Seg[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) segs.push({ t: 'text', v: text.slice(last, m.index) });
    if (m[1] !== undefined) {
      segs.push({ t: 'code', v: m[1] });
    } else {
      const i = sourceKeys.indexOf(m[2]);
      if (i < 0) throw new Error(`unknown source key "${m[2]}"`);
      segs.push({ t: 'cite', key: m[2], n: i + 1 });
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) segs.push({ t: 'text', v: text.slice(last) });
  return segs;
}
