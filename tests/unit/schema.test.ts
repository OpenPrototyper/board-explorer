import { describe, expect, it } from 'vitest';
import mini from '../fixtures/mini-board.json';
import { boardSchema } from '../../src/schema/board';

describe('boardSchema', () => {
  it('accepts the minimal board', () => {
    expect(boardSchema.safeParse(mini).success).toBe(true);
  });
  it('rejects an unknown category', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].category = 'purple';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a source url that is not https', () => {
    const bad = structuredClone(mini) as any;
    bad.sources[0].url = 'http://example.com/x';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects ids that are not url-safe', () => {
    const bad = structuredClone(mini) as any;
    bad.headers[0].pins[0].id = 'VCC 1';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
  it('rejects a checkedOn that is not a date', () => {
    const bad = structuredClone(mini) as any;
    bad.checkedOn = 'yesterday';
    expect(boardSchema.safeParse(bad).success).toBe(false);
  });
});
