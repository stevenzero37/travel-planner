import type {
  ExploreSpot,
  ItineraryDay,
  ItineraryItem,
  SpotLink,
  TripChangeRecord,
  TripPublicData,
} from '../types/trip';

function parseMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return 24 * 60 + 99;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function applyTripChanges(
  baseTrip: TripPublicData,
  changes: TripChangeRecord[],
): TripPublicData {
  if (changes.length === 0) return baseTrip;

  // Deep-clone only the mutable slices (days & exploreSpots)
  const days: ItineraryDay[] = baseTrip.days.map((day) => ({
    ...day,
    items: day.items.map((item) => ({
      ...item,
      recommendations: item.recommendations ? item.recommendations.map((r) => ({ ...r })) : undefined,
    })),
  }));

  let exploreSpots: ExploreSpot[] = baseTrip.exploreSpots.map((s) => ({ ...s }));

  const ordered = [...changes].sort((a, b) => a.created_at.localeCompare(b.created_at));

  for (const chg of ordered) {
    switch (chg.kind) {
      case 'itinerary_add': {
        const dayMatch = chg.target_key.match(/^day-(\d+)$/);
        const dayNum = dayMatch ? Number(dayMatch[1]) : 1;
        const targetDay = days.find((d) => d.day === dayNum);
        if (!targetDay) break;

        const p = chg.payload as unknown as Partial<ItineraryItem>;
        if (!p.title || !p.time) break;

        const newItem: ItineraryItem = {
          id: p.id || `custom-${chg.id}`,
          time: p.time,
          endTime: p.endTime,
          title: p.title,
          category: p.category ?? 'sightseeing',
          region: p.region ?? targetDay.region,
          description: p.description,
          recommendations: Array.isArray(p.recommendations)
            ? p.recommendations.map((r) => ({ ...r }))
            : undefined,
          tips: p.tips,
          customChangeId: chg.id,
        };

        targetDay.items.push(newItem);
        targetDay.items.sort((a, b) => parseMinutes(a.time) - parseMinutes(b.time));
        break;
      }

      case 'itinerary_delete': {
        for (const day of days) {
          day.items = day.items.filter(
            (i) => i.id !== chg.target_key && i.customChangeId !== chg.target_key,
          );
        }
        break;
      }

      case 'spot_add': {
        const p = chg.payload as unknown as Partial<SpotLink>;
        if (!p.name) break;
        for (const day of days) {
          const item = day.items.find((i) => i.id === chg.target_key);
          if (item) {
            const list = item.recommendations ?? [];
            list.push({
              name: p.name,
              note: p.note,
              mapQuery: p.mapQuery,
              mapUrl: p.mapUrl,
              url: p.url,
              customChangeId: chg.id,
            });
            item.recommendations = list;
            break;
          }
        }
        break;
      }

      case 'spot_delete': {
        const spotName = typeof chg.payload.name === 'string' ? chg.payload.name : '';
        const spotChangeId =
          typeof chg.payload.customChangeId === 'string' ? chg.payload.customChangeId : '';
        for (const day of days) {
          const item = day.items.find((i) => i.id === chg.target_key);
          if (item && item.recommendations) {
            item.recommendations = item.recommendations.filter((r) => {
              if (spotChangeId && r.customChangeId === spotChangeId) return false;
              if (spotName && r.name === spotName) return false;
              return true;
            });
            break;
          }
        }
        break;
      }

      case 'explore_add': {
        const p = chg.payload as unknown as Partial<ExploreSpot>;
        if (!p.name || !p.region || !p.category) break;
        exploreSpots.unshift({
          id: p.id || chg.target_key || `exp-${chg.id}`,
          region: p.region,
          category: p.category,
          name: p.name,
          description: p.description ?? '',
          mapQuery: p.mapQuery,
          mapUrl: p.mapUrl,
          url: p.url,
          dayRef: p.dayRef,
          customChangeId: chg.id,
        });
        break;
      }

      case 'explore_delete': {
        exploreSpots = exploreSpots.filter(
          (s) => s.id !== chg.target_key && s.customChangeId !== chg.target_key,
        );
        break;
      }
    }
  }

  return {
    ...baseTrip,
    days,
    exploreSpots,
  };
}
