import { describe, expect, it } from 'vitest';
import { BALI_2026_PUBLIC } from '../../data/trips/bali-2026/public';
import { applyTripChanges } from '../tripChanges';
import type { TripChangeRecord } from '../../types/trip';

describe('applyTripChanges', () => {
  it('adds a custom itinerary item and sorts the day timeline chronologically', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-1',
        trip_id: 'bali-2026',
        kind: 'itinerary_add',
        target_key: 'day-1',
        payload: {
          id: 'custom-it-1',
          time: '16:00',
          title: '海邊喝椰子水',
          category: 'relax',
          region: 'Canggu',
          description: '入住前先看海',
          recommendations: [{ name: 'Batu Bolong Beach', mapQuery: 'Pantai Batu Bolong, Canggu, Bali' }],
        },
        created_at: '2026-12-15T10:00:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    const day1Times = merged.days[0].items.map((i) => i.time);
    const idx15 = day1Times.indexOf('15:00');
    const idx16 = day1Times.indexOf('16:00');
    const idx17 = day1Times.indexOf('17:00');

    expect(idx16).toBeGreaterThan(idx15);
    expect(idx16).toBeLessThan(idx17);
    expect(merged.days[0].items[idx16].customChangeId).toBe('chg-1');
    // Does not mutate original base trip
    expect(BALI_2026_PUBLIC.days[0].items.some((i) => i.id === 'custom-it-1')).toBe(false);
  });

  it('deletes a default itinerary item via itinerary_delete change', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-del-1',
        trip_id: 'bali-2026',
        kind: 'itinerary_delete',
        target_key: 'd1-mart',
        payload: {},
        created_at: '2026-12-15T10:01:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    expect(merged.days[0].items.some((i) => i.id === 'd1-mart')).toBe(false);
  });

  it('adds and deletes recommended spots inside an itinerary item', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-spot-add',
        trip_id: 'bali-2026',
        kind: 'spot_add',
        target_key: 'd1-dinner',
        payload: {
          name: 'Luma Bali',
          note: '地中海料理',
          mapQuery: 'Luma Bali, Jl. Pantai Batu Bolong No.91, Canggu, Bali',
        },
        created_at: '2026-12-15T10:02:00Z',
      },
      {
        id: 'chg-spot-del',
        trip_id: 'bali-2026',
        kind: 'spot_delete',
        target_key: 'd1-dinner',
        payload: { name: 'Crate Cafe' },
        created_at: '2026-12-15T10:03:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    const dinner = merged.days[0].items.find((i) => i.id === 'd1-dinner')!;
    const names = dinner.recommendations?.map((r) => r.name) ?? [];
    expect(names).toContain('Luma Bali');
    expect(names).not.toContain('Crate Cafe');
  });

  it('adds and deletes explore spots', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-exp-add',
        trip_id: 'bali-2026',
        kind: 'explore_add',
        target_key: 'exp-custom-1',
        payload: {
          id: 'exp-custom-1',
          region: 'Canggu',
          category: '美食',
          name: 'Revolver Canggu',
          description: '超紅精品咖啡店',
          mapQuery: 'Revolver Canggu, Jl. Nelayan No.5, Canggu, Bali',
        },
        created_at: '2026-12-15T10:04:00Z',
      },
      {
        id: 'chg-exp-del',
        trip_id: 'bali-2026',
        kind: 'explore_delete',
        target_key: 'exp-atlas',
        payload: {},
        created_at: '2026-12-15T10:05:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    expect(merged.exploreSpots.some((s) => s.id === 'exp-custom-1' && s.customChangeId === 'chg-exp-add')).toBe(true);
    expect(merged.exploreSpots.some((s) => s.id === 'exp-atlas')).toBe(false);
  });
});
