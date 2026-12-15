import { describe, expect, it, vi } from 'vitest';
import { buildGoogleMapsUrl, copyToClipboard, extractTripMapTargets, formatTwd } from '../utils';
import { BALI_2026_PUBLIC } from '../../data/trips/bali-2026/public';

describe('utils', () => {
  it('builds encoded Google Maps search URL and trims surrounding whitespace', () => {
    expect(buildGoogleMapsUrl('  Mason, Jl. Pantai Batu Bolong No.39a, Canggu, Bali  ')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Mason%2C%20Jl.%20Pantai%20Batu%20Bolong%20No.39a%2C%20Canggu%2C%20Bali',
    );
  });

  it('prefers direct verified Google Maps URL when valid', () => {
    const cidUrl = 'https://maps.google.com/?cid=4059465861318954344';
    expect(buildGoogleMapsUrl('Penny Lane', cidUrl)).toBe(cidUrl);
  });

  it('falls back to search URL when directUrl is not a valid HTTPS Google Maps URL', () => {
    expect(buildGoogleMapsUrl('Pison Ubud', 'javascript:alert(1)')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Pison%20Ubud',
    );
    expect(buildGoogleMapsUrl('Pison Ubud', 'https://evil.example.com/maps')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Pison%20Ubud',
    );
  });

  it('formats TWD currency with locale separators', () => {
    expect(formatTwd(25485)).toBe('NT$ 25,485');
    expect(formatTwd(0)).toBe('NT$ 0');
  });

  it('copies text using clipboard API when available', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(window, 'isSecureContext', {
      value: true,
      configurable: true,
    });

    const ok = await copyToClipboard('DEMO123');
    expect(ok).toBe(true);
    expect(writeText).toHaveBeenCalledWith('DEMO123');
  });

  it('extracts all map targets across itinerary, stays, and explore spots', () => {
    const targets = extractTripMapTargets(BALI_2026_PUBLIC);
    expect(targets.length).toBeGreaterThan(30);
    expect(targets.some((t) => t.source.startsWith('itinerary:'))).toBe(true);
    expect(targets.some((t) => t.source.startsWith('stay:'))).toBe(true);
    expect(targets.some((t) => t.source.startsWith('explore:'))).toBe(true);
  });
});
