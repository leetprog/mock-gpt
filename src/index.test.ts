import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Googletag } from './types/googletag';

beforeEach(() => {
  vi.resetModules();
  delete (globalThis as { googletag?: unknown }).googletag;
});

afterEach(() => {
  delete (globalThis as { googletag?: unknown }).googletag;
});

describe('cmd queue drain ordering', () => {
  it('only runs a function queued before install once the full googletag object is on the global', async () => {
    globalThis.googletag = { cmd: [] } as unknown as Googletag;
    let result = 'never ran';

    globalThis.googletag.cmd.push(() => {
      try {
        const pubads = globalThis.googletag!.pubads();
        result = typeof pubads === 'object' && pubads !== null ? 'ok' : `unexpected: ${String(pubads)}`;
      } catch (e) {
        result = `threw: ${(e as Error).message}`;
      }
    });

    await import('./index');

    expect(result).toBe('ok');
  });

  it('replaces the plain bootstrap cmd array with a CommandArray, matching real GPT', async () => {
    globalThis.googletag = { cmd: [] } as unknown as Googletag;

    await import('./index');

    expect(Array.isArray(globalThis.googletag.cmd)).toBe(false);
  });
});
