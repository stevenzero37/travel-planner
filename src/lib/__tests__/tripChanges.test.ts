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

  it('updates an existing itinerary item fields, clears optional fields, and re-sorts chronologically', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-upd-1',
        trip_id: 'bali-2026',
        kind: 'itinerary_update',
        target_key: 'd1-dinner',
        payload: {
          day: 1,
          time: '16:15',
          endTime: '18:00',
          title: '提早吃 Canggu 夕陽晚餐',
          category: 'relax',
          region: 'Batu Bolong',
          description: '改去海邊吃早晚餐看夕陽',
          tips: '建議 16:00 前到比較好找位子',
        },
        created_at: '2026-12-15T10:10:00Z',
      },
      {
        id: 'chg-upd-2',
        trip_id: 'bali-2026',
        kind: 'itinerary_update',
        target_key: 'd1-flight',
        payload: {
          day: 1,
          time: '09:05',
          endTime: null,
          title: '飛往峇里島（中華航空 CI771）',
          category: 'flight',
          region: 'TPE ➔ DPS',
          description: null,
          tips: null,
        },
        created_at: '2026-12-15T10:11:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    const day1 = merged.days[0];
    const times = day1.items.map((i) => i.time);
    expect(times.indexOf('16:15')).toBeGreaterThan(times.indexOf('15:00'));
    expect(times.indexOf('16:15')).toBeLessThan(times.indexOf('17:00'));

    const updatedDinner = day1.items.find((i) => i.id === 'd1-dinner')!;
    expect(updatedDinner.title).toBe('提早吃 Canggu 夕陽晚餐');
    expect(updatedDinner.endTime).toBe('18:00');
    expect(updatedDinner.category).toBe('relax');
    expect(updatedDinner.region).toBe('Batu Bolong');
    expect(updatedDinner.description).toBe('改去海邊吃早晚餐看夕陽');
    expect(updatedDinner.tips).toBe('建議 16:00 前到比較好找位子');
    expect(updatedDinner.recommendations?.length).toBeGreaterThan(0);

    const updatedFlight = day1.items.find((i) => i.id === 'd1-flight')!;
    expect(updatedFlight.endTime).toBeUndefined();
    expect(updatedFlight.description).toBeUndefined();
    expect(updatedFlight.tips).toBeUndefined();

    // Base trip remains immutable
    expect(BALI_2026_PUBLIC.days[0].items.find((i) => i.id === 'd1-dinner')?.time).toBe('19:00');
  });

  it('moves an itinerary item to another day and still supports later deletion', () => {
    const moveChanges: TripChangeRecord[] = [
      {
        id: 'chg-move-1',
        trip_id: 'bali-2026',
        kind: 'itinerary_update',
        target_key: 'd1-dinner',
        payload: {
          day: 2,
          time: '12:30',
          title: 'Day 2 中午改吃 Canggu 人氣餐廳',
          category: 'food',
        },
        created_at: '2026-12-15T10:20:00Z',
      },
    ];

    const moved = applyTripChanges(BALI_2026_PUBLIC, moveChanges);
    expect(moved.days[0].items.some((i) => i.id === 'd1-dinner')).toBe(false);
    const day2Times = moved.days[1].items.map((i) => i.time);
    expect(day2Times.indexOf('12:30')).toBeGreaterThan(day2Times.indexOf('11:00'));
    expect(day2Times.indexOf('12:30')).toBeLessThan(day2Times.indexOf('14:00'));

    const deletedAfterMove = applyTripChanges(BALI_2026_PUBLIC, [
      ...moveChanges,
      {
        id: 'chg-del-after-move',
        trip_id: 'bali-2026',
        kind: 'itinerary_delete',
        target_key: 'd1-dinner',
        payload: {},
        created_at: '2026-12-15T10:25:00Z',
      },
    ]);
    expect(deletedAfterMove.days[1].items.some((i) => i.id === 'd1-dinner')).toBe(false);
  });

  it('updates a custom itinerary item and safely ignores orphaned updates after deletion', () => {
    const addChange: TripChangeRecord = {
      id: 'chg-add-c1',
      trip_id: 'bali-2026',
      kind: 'itinerary_add',
      target_key: 'day-1',
      payload: {
        id: 'custom-it-99',
        time: '16:00',
        title: '原本自訂行程',
        category: 'activity',
      },
      created_at: '2026-12-15T10:00:00Z',
    };
    const updateChange: TripChangeRecord = {
      id: 'chg-upd-c1',
      trip_id: 'bali-2026',
      kind: 'itinerary_update' as TripChangeRecord['kind'],
      target_key: 'custom-it-99',
      payload: {
        day: 1,
        time: '18:00',
        title: '更新後自訂行程',
        category: 'food',
      },
      created_at: '2026-12-15T10:05:00Z',
    };

    const merged = applyTripChanges(BALI_2026_PUBLIC, [addChange, updateChange]);
    const item = merged.days[0].items.find((i) => i.id === 'custom-it-99')!;
    expect(item.title).toBe('更新後自訂行程');
    expect(item.time).toBe('18:00');
    expect(item.customChangeId).toBe('chg-add-c1');

    // If original add change is deleted, orphaned update should not throw or recreate item
    const orphaned = applyTripChanges(BALI_2026_PUBLIC, [updateChange]);
    expect(orphaned.days[0].items.some((i) => i.id === 'custom-it-99')).toBe(false);
  });

  it('updates an existing spot in place and switches cleanly between mapUrl and mapQuery', () => {
    const changes: TripChangeRecord[] = [
      {
        id: 'chg-spot-upd',
        trip_id: 'bali-2026',
        kind: 'spot_update',
        target_key: 'd1-dinner',
        payload: {
          matchName: 'Penny Lane',
          name: 'Penny Lane Canggu',
          note: '必點漢堡與奶昔',
          mapUrl: null,
          mapQuery: 'Penny Lane, Jl. Munduk Catu No.9, Canggu, Bali',
        },
        created_at: '2026-12-15T10:30:00Z',
      },
    ];

    const merged = applyTripChanges(BALI_2026_PUBLIC, changes);
    const dinner = merged.days[0].items.find((i) => i.id === 'd1-dinner')!;
    const idx = dinner.recommendations?.findIndex((r) => r.name === 'Penny Lane Canggu');
    expect(idx).toBe(1); // Keeps original position
    expect(dinner.recommendations?.[1].note).toBe('必點漢堡與奶昔');
    expect(dinner.recommendations?.[1].mapUrl).toBeUndefined();
    expect(dinner.recommendations?.[1].mapQuery).toBe('Penny Lane, Jl. Munduk Catu No.9, Canggu, Bali');
  });

  it('adds, updates, and deletes companion flights via flight_add, flight_update, and flight_delete', () => {
    const addChg: TripChangeRecord = {
      id: 'chg-fl-add',
      trip_id: 'bali-2026',
      kind: 'flight_add',
      target_key: 'custom-fl-1',
      payload: {
        id: 'custom-fl-1',
        direction: 'outbound',
        label: '去程航班',
        date: '2026/12/30 (三)',
        airline: '星宇航空 STARLUX',
        flightNo: 'JX765',
        fromCode: 'TPE',
        fromCity: '桃園',
        fromTime: '08:30',
        fromTerminal: 'T2 第二航廈',
        toCode: 'DPS',
        toCity: '峇里島',
        toTime: '14:00',
        toTerminal: '國際航廈',
        cabin: '經濟艙',
        baggage: '託運 1 件 23kg',
        groupLabel: 'Ken & Mia',
      },
      created_at: '2026-12-24T10:00:00Z',
    };

    const added = applyTripChanges(BALI_2026_PUBLIC, [addChg]);
    const customFlight = added.flights.find((f) => f.id === 'custom-fl-1')!;
    expect(customFlight).toBeDefined();
    expect(customFlight.flightNo).toBe('JX765');
    expect(customFlight.customChangeId).toBe('chg-fl-add');
    expect(added.flights[0].id).toBe('custom-fl-1'); // 08:30 sorts before 09:05

    const updChg: TripChangeRecord = {
      id: 'chg-fl-upd',
      trip_id: 'bali-2026',
      kind: 'flight_update',
      target_key: 'custom-fl-1',
      payload: {
        fromTime: '11:00',
        toTime: '16:30',
        fromTerminal: null,
        cabin: '豪華經濟艙',
      },
      created_at: '2026-12-24T10:05:00Z',
    };

    const updated = applyTripChanges(BALI_2026_PUBLIC, [addChg, updChg]);
    const updatedFlight = updated.flights.find((f) => f.id === 'custom-fl-1')!;
    expect(updatedFlight.fromTime).toBe('11:00');
    expect(updatedFlight.fromTerminal).toBeUndefined();
    expect(updatedFlight.cabin).toBe('豪華經濟艙');
    expect(updatedFlight.editedChangeId).toBe('chg-fl-upd');

    const delChg: TripChangeRecord = {
      id: 'chg-fl-del',
      trip_id: 'bali-2026',
      kind: 'flight_delete',
      target_key: 'custom-fl-1',
      payload: {},
      created_at: '2026-12-24T10:10:00Z',
    };

    const deleted = applyTripChanges(BALI_2026_PUBLIC, [addChg, updChg, delChg]);
    expect(deleted.flights.some((f) => f.id === 'custom-fl-1')).toBe(false);
  });
});
