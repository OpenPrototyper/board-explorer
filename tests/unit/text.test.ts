import { describe, expect, it } from 'vitest';
import { formatText } from '../../src/lib/text';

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
