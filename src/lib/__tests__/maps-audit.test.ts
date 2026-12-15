import { describe, expect, it } from 'vitest';
import { TRIPS } from '../../data/trips';
import { BALI_2026_PUBLIC } from '../../data/trips/bali-2026/public';
import { buildGoogleMapsUrl, extractTripMapTargets, isAllowedGoogleMapsUrl } from '../utils';

const BROKEN_OR_IMPRECISE_QUERIES = [
  'Penny Lane Canggu Bali',
  "Merlin's Magic Ubud Bali",
  'Varuna Warung Canggu Bali',
  'Casa Cherish Canggu Jalan Tanah Barak No.13a Bali',
  'BAKED Canggu Bali',
  'Tis Cafe Tegalalang Bali',
  'Cretya Ubud Tegalalang Bali',
];

describe('Google Maps links audit across all trips', () => {
  it('resolves Penny Lane in Day 1 itinerary and Explore view via verified Google Maps CID', () => {
    const day1Dinner = BALI_2026_PUBLIC.days[0].items.find((i) => i.id === 'd1-dinner');
    const pennyRec = day1Dinner?.recommendations?.find((r) => r.name.includes('Penny Lane'));
    expect(pennyRec).toBeDefined();

    const recHref = buildGoogleMapsUrl(pennyRec!.mapQuery ?? pennyRec!.name, pennyRec!.mapUrl);
    expect(recHref).toBe('https://maps.google.com/?cid=4059465861318954344');

    const pennyExplore = BALI_2026_PUBLIC.exploreSpots.find((s) => s.id === 'exp-penny-lane');
    expect(pennyExplore).toBeDefined();
    const exploreHref = buildGoogleMapsUrl(
      pennyExplore!.mapQuery ?? pennyExplore!.name,
      pennyExplore!.mapUrl,
    );
    expect(exploreHref).toBe('https://maps.google.com/?cid=4059465861318954344');
  });

  it('contains zero known broken or imprecise map queries', () => {
    const targets = extractTripMapTargets(BALI_2026_PUBLIC);
    for (const target of targets) {
      if (target.mapQuery) {
        expect(BROKEN_OR_IMPRECISE_QUERIES).not.toContain(target.mapQuery);
      }
    }
  });

  it('validates every map target in every registered trip produces a valid Google Maps URL', () => {
    for (const registered of TRIPS) {
      if (!registered.publicData) continue;
      const targets = extractTripMapTargets(registered.publicData);
      expect(targets.length).toBeGreaterThan(0);

      for (const target of targets) {
        expect(target.resolvedUrl.trim().length).toBeGreaterThan(0);
        expect(isAllowedGoogleMapsUrl(target.resolvedUrl)).toBe(true);

        // If using a search query without a direct verified mapUrl, require structured comma-separated precision
        // or a recognized landmark/street name
        if (!target.mapUrl && target.mapQuery) {
          expect(target.mapQuery.trim()).toBe(target.mapQuery);
          expect(target.mapQuery).toContain(',');
        }
      }
    }
  });

  it('keeps Casa Cherish address consistent between Day 1 itinerary and Stay page', () => {
    const day1Checkin = BALI_2026_PUBLIC.days[0].items.find((i) => i.id === 'd1-checkin');
    const rec = day1Checkin?.recommendations?.[0];
    const stay = BALI_2026_PUBLIC.stays.find((s) => s.id === 'casa-cherish');

    expect(rec).toBeDefined();
    expect(stay).toBeDefined();

    const day1Url = buildGoogleMapsUrl(rec!.mapQuery ?? rec!.name, rec!.mapUrl);
    const stayUrl = buildGoogleMapsUrl(stay!.mapQuery ?? stay!.address ?? stay!.name, stay!.mapUrl);
    expect(day1Url).toBe(stayUrl);
  });
});
