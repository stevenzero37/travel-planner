import type { FlightPublicInfo, TravelerGroup } from '../types/trip';

const GROUP_STORAGE_PREFIX = 'wandernote:group:';

export interface FlightRendezvousSummary {
  direction: 'outbound' | 'return';
  gapMinutes: number;
  message: string;
}

function parseMinutes(timeStr: string): number | null {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} 分鐘`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins === 0 ? `${hours} 小時` : `${hours} 小時 ${mins} 分鐘`;
}

export function getGroupDisplayLabel(
  groups: TravelerGroup[] | undefined,
  groupId?: string,
  groupLabel?: string,
): string {
  if (groupId && groups) {
    const found = groups.find((g) => g.id === groupId);
    if (found) {
      return found.emoji ? `${found.emoji} ${found.name}` : found.name;
    }
  }
  if (groupLabel?.trim()) {
    return `✈️ ${groupLabel.trim()}`;
  }
  return '全團共用';
}

export function collectAvailableGroups(
  baseGroups: TravelerGroup[] | undefined,
  flights: FlightPublicInfo[],
): TravelerGroup[] {
  const list: TravelerGroup[] = [...(baseGroups ?? [])];
  const existingIds = new Set(list.map((g) => g.id));

  for (const f of flights) {
    if (!f.groupId && f.groupLabel?.trim()) {
      const customId = `custom:${f.groupLabel.trim()}`;
      if (!existingIds.has(customId)) {
        existingIds.add(customId);
        list.push({ id: customId, name: f.groupLabel.trim(), emoji: '✈️' });
      }
    }
  }

  return list;
}

export function flightMatchesGroup(flight: FlightPublicInfo, selectedGroupId: string): boolean {
  if (selectedGroupId === 'all') return true;
  if (selectedGroupId.startsWith('custom:')) {
    const label = selectedGroupId.slice('custom:'.length);
    return !flight.groupId && flight.groupLabel?.trim() === label;
  }
  return !flight.groupId || flight.groupId === selectedGroupId;
}

export function computeFlightRendezvous(flights: FlightPublicInfo[]): FlightRendezvousSummary[] {
  const summaries: FlightRendezvousSummary[] = [];

  const outbound = flights
    .filter((f) => f.direction === 'outbound')
    .map((f) => ({ flight: f, mins: parseMinutes(f.toTime) }))
    .filter((x): x is { flight: FlightPublicInfo; mins: number } => x.mins !== null)
    .sort((a, b) => a.mins - b.mins);

  if (outbound.length >= 2) {
    const first = outbound[0];
    const last = outbound[outbound.length - 1];
    const gap = last.mins - first.mins;
    const message =
      gap === 0
        ? `去程集合：${first.flight.flightNo} 與 ${last.flight.flightNo} 同時間抵達 ${first.flight.toCode}（${first.flight.toTime}），可直接於機場會合！`
        : `去程集合：${first.flight.flightNo}（${first.flight.toTime} 抵 ${first.flight.toCode}）與 ${last.flight.flightNo}（${last.flight.toTime} 抵 ${last.flight.toCode}）相差 ${formatDuration(gap)}，落地後可於機場彙合。`;
    summaries.push({ direction: 'outbound', gapMinutes: gap, message });
  }

  const ret = flights
    .filter((f) => f.direction === 'return')
    .map((f) => ({ flight: f, mins: parseMinutes(f.fromTime) }))
    .filter((x): x is { flight: FlightPublicInfo; mins: number } => x.mins !== null)
    .sort((a, b) => a.mins - b.mins);

  if (ret.length >= 2) {
    const first = ret[0];
    const last = ret[ret.length - 1];
    const gap = last.mins - first.mins;
    const message =
      gap === 0
        ? `回程出發：${first.flight.flightNo}（${first.flight.fromTime}）與 ${last.flight.flightNo}（${last.flight.fromTime}）同時間起飛，可一起從飯店出發前往機場！`
        : `回程出發：${first.flight.flightNo}（${first.flight.fromTime}）與 ${last.flight.flightNo}（${last.flight.fromTime}）起飛相差 ${formatDuration(gap)}。`;
    summaries.push({ direction: 'return', gapMinutes: gap, message });
  }

  return summaries;
}

export function readSavedGroupId(tripId: string): string {
  try {
    return localStorage.getItem(`${GROUP_STORAGE_PREFIX}${tripId}`) || 'all';
  } catch {
    return 'all';
  }
}

export function saveGroupId(tripId: string, groupId: string): void {
  try {
    localStorage.setItem(`${GROUP_STORAGE_PREFIX}${tripId}`, groupId);
  } catch {
    // ignore storage errors
  }
}
