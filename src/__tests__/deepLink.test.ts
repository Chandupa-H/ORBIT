/// <reference types="jest" />
import {
  buildOrbitDeepLink,
  parseOrbitDeepLink,
} from '@/utils/deepLink';

describe('ORBIT deep linking utilities', () => {
  it('builds and parses a NASA APOD deep link', () => {
    const url = buildOrbitDeepLink('nasa', 'apod', '2026-11-26');
    expect(url).toBe('orbit://item/nasa/apod/2026-11-26');

    const parsed = parseOrbitDeepLink(url);
    expect(parsed).toEqual({
      provider: 'nasa',
      type: 'apod',
      id: '2026-11-26',
    });
  });

  it('parses a Launch Library 2 UUID deep link', () => {
    const uuid = 'e47a6964-3a0c-4716-ace2-6262499aa439';
    const parsed = parseOrbitDeepLink(`orbit://item/ll2/launch/${uuid}`);
    expect(parsed).toEqual({
      provider: 'll2',
      type: 'launch',
      id: uuid,
    });
  });

  it('returns null for unsupported providers or malformed URLs', () => {
    expect(parseOrbitDeepLink('orbit://item/unknown/apod/123')).toBeNull();
    expect(parseOrbitDeepLink('https://example.com/random')).toBeNull();
  });
});
