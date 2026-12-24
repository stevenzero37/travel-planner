import { beforeEach, describe, expect, it } from 'vitest';
import {
  computeFlightRendezvous,
  getGroupDisplayLabel,
  readSavedGroupId,
  saveGroupId,
} from '../travelerGroups';
import type { FlightPublicInfo, TravelerGroup } from '../../types/trip';

const GROUPS: TravelerGroup[] = [
  { id: 'group-an-chi', name: '安 & 琪', emoji: '🧭' },
  { id: 'group-alex-yoyo', name: 'Alex & Yoyo', emoji: '✈️' },
];

const FLIGHTS: FlightPublicInfo[] = [
  {
    id: 'outbound-ci771',
    direction: 'outbound',
    label: '去程航班',
    date: '2026/12/30 (三)',
    airline: '中華航空 China Airlines',
    flightNo: 'CI771',
    fromCode: 'TPE',
    fromCity: '桃園',
    fromTime: '09:05',
    toCode: 'DPS',
    toCity: '峇里島',
    toTime: '14:35',
    cabin: '經濟艙',
    baggage: '託運 1 件 23kg',
    groupId: 'group-an-chi',
  },
  {
    id: 'outbound-br255',
    direction: 'outbound',
    label: '去程航班',
    date: '2026/12/30 (三)',
    airline: '長榮航空 EVA Air',
    flightNo: 'BR255',
    fromCode: 'TPE',
    fromCity: '桃園',
    fromTime: '10:00',
    toCode: 'DPS',
    toCity: '峇里島',
    toTime: '15:30',
    cabin: '經濟艙',
    baggage: '託運 1 件 23kg',
    groupId: 'group-alex-yoyo',
  },
  {
    id: 'return-br256',
    direction: 'return',
    label: '回程航班',
    date: '2027/01/05 (二)',
    airline: '長榮航空 EVA Air',
    flightNo: 'BR256',
    fromCode: 'DPS',
    fromCity: '峇里島',
    fromTime: '16:40',
    toCode: 'TPE',
    toCity: '桃園',
    toTime: '21:45',
    cabin: '商務艙',
    baggage: '託運 2 件 各 32kg',
    groupId: 'group-an-chi',
  },
  {
    id: 'return-jx766',
    direction: 'return',
    label: '回程航班',
    date: '2027/01/05 (二)',
    airline: '星宇航空 STARLUX',
    flightNo: 'JX766',
    fromCode: 'DPS',
    fromCity: '峇里島',
    fromTime: '16:40',
    toCode: 'TPE',
    toCity: '桃園',
    toTime: '22:05',
    cabin: '經濟艙',
    baggage: '託運 1 件 23kg',
    groupId: 'group-alex-yoyo',
  },
];

describe('travelerGroups helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('resolves group display labels for known groups, custom labels, and shared items', () => {
    expect(getGroupDisplayLabel(GROUPS, 'group-an-chi')).toBe('🧭 安 & 琪');
    expect(getGroupDisplayLabel(GROUPS, 'group-alex-yoyo')).toBe('✈️ Alex & Yoyo');
    expect(getGroupDisplayLabel(GROUPS, undefined, 'Ken & Mia')).toBe('✈️ Ken & Mia');
    expect(getGroupDisplayLabel(GROUPS, undefined)).toBe('全團共用');
  });

  it('computes outbound arrival gap and return departure sync summary', () => {
    const summaries = computeFlightRendezvous(FLIGHTS);
    expect(summaries).toHaveLength(2);
    expect(summaries[0].direction).toBe('outbound');
    expect(summaries[0].gapMinutes).toBe(55);
    expect(summaries[0].message).toContain('CI771');
    expect(summaries[0].message).toContain('BR255');
    expect(summaries[0].message).toContain('55 分鐘');

    expect(summaries[1].direction).toBe('return');
    expect(summaries[1].gapMinutes).toBe(0);
    expect(summaries[1].message).toContain('BR256');
    expect(summaries[1].message).toContain('JX766');
    expect(summaries[1].message).toContain('同時間');
  });

  it('persists and reads selected traveler group in localStorage per trip', () => {
    expect(readSavedGroupId('bali-2026')).toBe('all');
    saveGroupId('bali-2026', 'group-alex-yoyo');
    expect(readSavedGroupId('bali-2026')).toBe('group-alex-yoyo');
  });
});
