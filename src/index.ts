import { createGoogletagMock } from './create-runtime';
import type { Googletag } from './types/googletag';

declare global {
  var googletag: Googletag | undefined;
}

const existing = globalThis.googletag;

// Pulled out before cmd is replaced: a pending fn may call `googletag.pubads()` etc., which
// only exists on the global once the merge below completes.
const pending = Array.isArray(existing?.cmd) ? existing.cmd.splice(0) : [];

const googletag = createGoogletagMock();

globalThis.googletag = existing ? Object.assign(existing, googletag) : googletag;

pending.forEach((fn) => globalThis.googletag!.cmd.push(fn));
