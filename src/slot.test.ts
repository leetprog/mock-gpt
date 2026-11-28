import { beforeEach, describe, expect, it } from 'vitest';
import { createGoogletagMock } from './create-runtime';
import { Sizes } from './size-mapping';

function makeDiv(id: string): void {
  const div = document.createElement('div');
  div.id = id;
  document.body.appendChild(div);
}

function waitFor<T>(googletag: ReturnType<typeof createGoogletagMock>, eventType: 'impressionViewable'): Promise<T> {
  return new Promise((resolve) => {
    googletag.pubads().addEventListener(eventType, (event) => resolve(event as T));
  });
}

beforeEach(() => {
  document.body.innerHTML = '';
});

describe('getOutOfPage', () => {
  it('defaults to false before any creative has rendered', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    expect(slot.getOutOfPage()).toBe(false);
  });

  it('reflects true when the creative resolver reports outOfPage', async () => {
    makeDiv('div-oop-1');
    const googletag = createGoogletagMock();
    googletag.mock.setCreativeResolver(async () => ({ html: '<p>oop</p>', size: [1, 1], outOfPage: true }));

    const pubads = googletag.pubads();
    const slot = googletag.defineSlot('/1234/test', [1, 1], 'div-oop-1')!;
    slot.addService(pubads);
    googletag.enableServices();
    googletag.display('div-oop-1');

    await waitFor(googletag, 'impressionViewable');

    expect(slot.getOutOfPage()).toBe(true);
  });

  it('resets to false on a later no-fill refresh', async () => {
    makeDiv('div-oop-2');
    const googletag = createGoogletagMock();
    const pubads = googletag.pubads();
    const slot = googletag.defineSlot('/1234/test', [1, 1], 'div-oop-2')!;
    slot.addService(pubads);
    googletag.enableServices();

    googletag.mock.setCreativeResolver(async () => ({ html: '<p>oop</p>', size: [1, 1], outOfPage: true }));
    googletag.display('div-oop-2');
    await waitFor(googletag, 'impressionViewable');
    expect(slot.getOutOfPage()).toBe(true);

    googletag.mock.setCreativeResolver(async () => ({ isEmpty: true }));
    pubads.refresh([slot]);
    await waitFor(googletag, 'impressionViewable');

    expect(slot.getOutOfPage()).toBe(false);
  });
});

describe('getSizes', () => {
  it('defaults to a single 0x0 Sizes entry before any creative has rendered', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    const sizes = slot.getSizes();

    expect(sizes).toHaveLength(1);
    expect(sizes[0]).toBeInstanceOf(Sizes);
    expect((sizes[0] as Sizes).getWidth()).toBe(0);
    expect((sizes[0] as Sizes).getHeight()).toBe(0);
  });

  it('reflects the rendered size once a creative resolves, not the requested size', async () => {
    makeDiv('div-sizes-1');
    const googletag = createGoogletagMock();
    googletag.mock.setCreativeResolver(async () => ({ html: '<p>ad</p>', size: [728, 90] }));

    const pubads = googletag.pubads();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-sizes-1')!;
    slot.addService(pubads);
    googletag.enableServices();
    googletag.display('div-sizes-1');

    await waitFor(googletag, 'impressionViewable');

    const sizes = slot.getSizes();
    expect(sizes).toHaveLength(1);
    expect((sizes[0] as Sizes).getWidth()).toBe(728);
    expect((sizes[0] as Sizes).getHeight()).toBe(90);
  });

  it('resets to a 0x0 Sizes entry on a later no-fill refresh', async () => {
    makeDiv('div-sizes-2');
    const googletag = createGoogletagMock();
    const pubads = googletag.pubads();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-sizes-2')!;
    slot.addService(pubads);
    googletag.enableServices();

    googletag.mock.setCreativeResolver(async () => ({ html: '<p>ad</p>', size: [300, 250] }));
    googletag.display('div-sizes-2');
    await waitFor(googletag, 'impressionViewable');
    expect((slot.getSizes()[0] as Sizes).getWidth()).toBe(300);

    googletag.mock.setCreativeResolver(async () => ({ isEmpty: true }));
    pubads.refresh([slot]);
    await waitFor(googletag, 'impressionViewable');

    const sizes = slot.getSizes();
    expect((sizes[0] as Sizes).getWidth()).toBe(0);
    expect((sizes[0] as Sizes).getHeight()).toBe(0);
  });

  it('returns the raw string when renderedSize is a named size like "fluid"', () => {
    const googletag = createGoogletagMock();
    const slot = googletag.defineSlot('/1234/test', [300, 250], 'div-1')!;

    slot.renderedSize = 'fluid';

    expect(slot.getSizes()).toEqual(['fluid']);
  });
});
