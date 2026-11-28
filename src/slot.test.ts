import { describe, expect, it } from 'vitest';
import { createGoogletagMock } from './create-runtime';

describe('getTargetingMap', () => {
  it('returns an empty object when no targeting has been set', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    expect(slot.getTargetingMap()).toEqual({});
  });

  it('normalizes every key to an array, mirroring getTargeting per key', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    slot.setTargeting('single', 'a');
    slot.setTargeting('multi', ['b', 'c']);

    expect(slot.getTargetingMap()).toEqual({
      single: ['a'],
      multi: ['b', 'c'],
    });
  });

  it('reflects targeting cleared via clearTargeting', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    slot.setTargeting('keep', 'x');
    slot.setTargeting('drop', 'y');
    slot.clearTargeting('drop');

    expect(slot.getTargetingMap()).toEqual({ keep: ['x'] });
  });
});

describe('getSlotId', () => {
  it('derives getAdUnitPath, getName, getDomId from the slot itself', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    const slotId = slot.getSlotId();

    expect(slotId.getAdUnitPath()).toBe('/1234/test');
    expect(slotId.getName()).toBe('/1234/test');
    expect(slotId.getDomId()).toBe('div-1');
  });

  it('getId and toString both return the ad unit path suffixed with _0', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    const slotId = slot.getSlotId();

    expect(slotId.getId()).toBe('/1234/test_0');
    expect(slotId.toString()).toBe('/1234/test_0');
  });

  it('returns methods that stay bound to the slot when destructured', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    const { getAdUnitPath, getDomId } = slot.getSlotId();

    expect(getAdUnitPath()).toBe('/1234/test');
    expect(getDomId()).toBe('div-1');
  });
});
