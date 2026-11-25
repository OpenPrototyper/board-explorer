export type Seg = { t: 'text'; v: string } | { t: 'code'; v: string } | { t: 'cite'; key: string; n: number };

/**
 * The one citation grammar, read left to right: `code` in backticks (group 1), or a {source-key} citation (group 2).
 * A code span wins, so braces inside it are not a citation. formatText, the validator and the pin pop-ups all use it.
 * It is global: use it with matchAll or replace, which do not keep its lastIndex, never with test or exec.
 */
export const TOKEN = /`([^`]*)`|\{([a-z0-9]+(?:-[a-z0-9]+)*)\}/g;

/** Source keys cited in rich text, in order. Text inside `code` spans is ignored. */
export function citations(text: string): string[] {
  return [...text.matchAll(TOKEN)].flatMap((m) => (m[2] === undefined ? [] : [m[2]]));
}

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

/** '2026-11-24' -> '24 November 2026'. */
export function longDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`));
}

export const isPdf = (url: string): boolean => new URL(url).pathname.toLowerCase().endsWith('.pdf');
