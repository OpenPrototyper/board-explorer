import { describe, expect, it } from 'vitest';
import { citations, formatText, groupMarks, stripMarks } from '../../src/lib/text';
import { citedKeys } from '../../src/schema/validate';

describe('one citation grammar', () => {
  const keys = ['a', 'b-2', 'guide', 'x1'];
  const samples = [
    'See {a}, then `x{y}` and {b-2}.',
    'Two at once {a}{guide} and a repeat {a}.',
    '`{a}` is code, {guide} is not.',
    'One backtick ` then {x1}.',
    'Not keys: {Guide} {a_b} { a } {-a} {a-} {a--b} {}.',
    'Code `a` then {a} then `b {guide} c` then {b-2}',
    '{{a}} and {a {guide}}',
    'Plain text.',
    '',
  ];
  it('gives formatText and the validator the same keys for the same text', () => {
    for (const s of samples) {
      const shown = formatText(s, keys).flatMap((seg) => (seg.t === 'cite' ? [seg.key] : []));
      expect(citations(s), s).toEqual(shown);
      expect(citedKeys(s), s).toEqual(shown);
    }
    expect(citations(samples[0])).toEqual(['a', 'b-2']);
  });
});

describe('formatText', () => {
  const keys = ['guide', 'sheet'];
  it('numbers citations by source order', () => {
    expect(formatText('Leave them alone {sheet}.', keys)).toEqual([
      { t: 'text', v: 'Leave them alone ' },
      { t: 'cite', key: 'sheet', n: 2 },
      { t: 'text', v: '.' },
    ]);
  });
  it('marks inline code and does not read citations inside it', () => {
    expect(formatText('Use `pinMode(34, INPUT)` {guide}', keys)).toEqual([
      { t: 'text', v: 'Use ' },
      { t: 'code', v: 'pinMode(34, INPUT)' },
      { t: 'text', v: ' ' },
      { t: 'cite', key: 'guide', n: 1 },
    ]);
  });
  it('returns one text segment for plain text and none for empty text', () => {
    expect(formatText('Reset.', keys)).toEqual([{ t: 'text', v: 'Reset.' }]);
    expect(formatText('', keys)).toEqual([]);
  });
  it('throws on an unknown key', () => {
    expect(() => formatText('x {nope}', keys)).toThrow('unknown source key "nope"');
  });
});

describe('groupMarks', () => {
  it('joins marks that sit together and hugs them to the word before', () => {
    const segs = groupMarks(formatText('Wired to A4. {a} {b} Then {c}', ['a', 'b', 'c']));
    expect(segs).toEqual([
      { t: 'text', v: 'Wired to A4.' },
      { t: 'marks', ns: [{ key: 'a', n: 1 }, { key: 'b', n: 2 }] },
      { t: 'text', v: ' Then' },
      { t: 'marks', ns: [{ key: 'c', n: 3 }] },
    ]);
  });
  it('keeps code spans and leaves text without marks alone', () => {
    expect(groupMarks(formatText('Call `f()` now.', []))).toEqual(formatText('Call `f()` now.', []));
  });
});

describe('groupMarks and stripMarks, further', () => {
  it('does not change the segments it is given', () => {
    const segs = formatText('Wired to A4. {a}', ['a']);
    const before = structuredClone(segs);
    groupMarks(segs);
    expect(segs).toEqual(before);
  });
  it('strips citations and backticks from a line, closing the gap before punctuation', () => {
    expect(stripMarks('Wired to `A4` {a} {b}. Then {c}, done.')).toBe('Wired to A4. Then, done.');
    expect(stripMarks('  Plain\n text. ')).toBe('Plain text.');
  });
});
