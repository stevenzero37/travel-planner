import type {
  ExploreSpot,
  FlightPublicInfo,
  ItineraryCategory,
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

function cleanOptionalString(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function applyTripChanges(
  baseTrip: TripPublicData,
  changes: TripChangeRecord[],
): TripPublicData {
  if (changes.length === 0) return baseTrip;

  // Deep-clone only the mutable slices (days, exploreSpots & flights)
  const days: ItineraryDay[] = baseTrip.days.map((day) => ({
    ...day,
    items: day.items.map((item) => ({
      ...item,
      recommendations: item.recommendations ? item.recommendations.map((r) => ({ ...r })) : undefined,
    })),
  }));

  let exploreSpots: ExploreSpot[] = baseTrip.exploreSpots.map((s) => ({ ...s }));
  let flights: FlightPublicInfo[] = baseTrip.flights.map((f) => ({ ...f }));

  const sortFlights = (list: FlightPublicInfo[]) =>
    list.sort((a, b) => {
      if (a.direction !== b.direction) return a.direction === 'outbound' ? -1 : 1;
      return parseMinutes(a.fromTime) - parseMinutes(b.fromTime);
    });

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
          endTime: cleanOptionalString(p.endTime),
          title: p.title,
          category: p.category ?? 'sightseeing',
          region: cleanOptionalString(p.region) ?? targetDay.region,
          description: cleanOptionalString(p.description),
          recommendations: Array.isArray(p.recommendations)
            ? p.recommendations.map((r) => ({ ...r }))
            : undefined,
          tips: cleanOptionalString(p.tips),
          customChangeId: chg.id,
        };

        targetDay.items.push(newItem);
        targetDay.items.sort((a, b) => parseMinutes(a.time) - parseMinutes(b.time));
        break;
      }

      case 'itinerary_update': {
        const p = chg.payload as {
          day?: number;
          time?: string;
          endTime?: string | null;
          title?: string;
          category?: ItineraryCategory;
          region?: string | null;
          description?: string | null;
          tips?: string | null;
        };

        let sourceDay: ItineraryDay | undefined;
        let itemIndex = -1;
        for (const day of days) {
          const idx = day.items.findIndex(
            (i) => i.id === chg.target_key || i.customChangeId === chg.target_key,
          );
          if (idx !== -1) {
            sourceDay = day;
            itemIndex = idx;
            break;
          }
        }
        if (!sourceDay || itemIndex === -1) break;

        const item = sourceDay.items[itemIndex];
        if (typeof p.time === 'string' && p.time.trim()) {
          item.time = p.time.trim();
        }
        if ('endTime' in p) {
          item.endTime = cleanOptionalString(p.endTime);
        }
        if (typeof p.title === 'string' && p.title.trim()) {
          item.title = p.title.trim();
        }
        if (p.category) {
          item.category = p.category;
        }
        if ('region' in p) {
          item.region = cleanOptionalString(p.region);
        }
        if ('description' in p) {
          item.description = cleanOptionalString(p.description);
        }
        if ('tips' in p) {
          item.tips = cleanOptionalString(p.tips);
        }
        item.editedChangeId = chg.id;

        const destDay = typeof p.day === 'number' ? days.find((d) => d.day === p.day) : undefined;
        if (destDay && destDay.day !== sourceDay.day) {
          sourceDay.items.splice(itemIndex, 1);
          destDay.items.push(item);
          destDay.items.sort((a, b) => parseMinutes(a.time) - parseMinutes(b.time));
        } else {
          sourceDay.items.sort((a, b) => parseMinutes(a.time) - parseMinutes(b.time));
        }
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

      case 'spot_update': {
        const p = chg.payload as {
          matchName?: string;
          matchChangeId?: string;
          name?: string;
          note?: string | null;
          mapQuery?: string | null;
          mapUrl?: string | null;
          url?: string | null;
        };
        if (!p.name || !p.name.trim()) break;
        for (const day of days) {
          const item = day.items.find(
            (i) => i.id === chg.target_key || i.customChangeId === chg.target_key,
          );
          if (item && item.recommendations) {
            const idx = item.recommendations.findIndex((r) => {
              if (p.matchChangeId && r.customChangeId === p.matchChangeId) return true;
              if (p.matchName && r.name === p.matchName) return true;
              return false;
            });
            if (idx !== -1) {
              const existing = item.recommendations[idx];
              item.recommendations[idx] = {
                ...existing,
                name: p.name.trim(),
                note: 'note' in p ? cleanOptionalString(p.note) : existing.note,
                mapQuery: 'mapQuery' in p ? cleanOptionalString(p.mapQuery) : existing.mapQuery,
                mapUrl: 'mapUrl' in p ? cleanOptionalString(p.mapUrl) : existing.mapUrl,
                url: 'url' in p ? cleanOptionalString(p.url) : existing.url,
              };
            }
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

      case 'flight_add': {
        const p = chg.payload as unknown as Partial<FlightPublicInfo>;
        if (!p.airline || !p.flightNo || !p.fromTime || !p.toTime) break;
        const direction = p.direction === 'return' ? 'return' : 'outbound';
        flights.push({
          id: p.id || chg.target_key || `fl-${chg.id}`,
          direction,
          label: cleanOptionalString(p.label) ?? (direction === 'outbound' ? '去程航班' : '回程航班'),
          date: cleanOptionalString(p.date) ?? '',
          airline: p.airline.trim(),
          flightNo: p.flightNo.trim().toUpperCase(),
          fromCode: cleanOptionalString(p.fromCode)?.toUpperCase() ?? 'TPE',
          fromCity: cleanOptionalString(p.fromCity) ?? '',
          fromTime: p.fromTime.trim(),
          fromTerminal: cleanOptionalString(p.fromTerminal),
          toCode: cleanOptionalString(p.toCode)?.toUpperCase() ?? 'DPS',
          toCity: cleanOptionalString(p.toCity) ?? '',
          toTime: p.toTime.trim(),
          toTerminal: cleanOptionalString(p.toTerminal),
          cabin: cleanOptionalString(p.cabin) ?? '經濟艙',
          baggage: cleanOptionalString(p.baggage) ?? '依航空公司規定',
          aircraft: cleanOptionalString(p.aircraft),
          companionNote: cleanOptionalString(p.companionNote),
          groupId: cleanOptionalString(p.groupId),
          groupLabel: cleanOptionalString(p.groupLabel),
          customChangeId: chg.id,
        });
        sortFlights(flights);
        break;
      }

      case 'flight_update': {
        const p = chg.payload as Record<string, unknown>;
        const target = flights.find(
          (f) => f.id === chg.target_key || f.customChangeId === chg.target_key,
        );
        if (!target) break;

        if (p.direction === 'outbound' || p.direction === 'return') {
          target.direction = p.direction;
          if (!('label' in p)) {
            target.label = p.direction === 'outbound' ? '去程航班' : '回程航班';
          }
        }
        if (typeof p.label === 'string' && p.label.trim()) target.label = p.label.trim();
        if (typeof p.date === 'string' && p.date.trim()) target.date = p.date.trim();
        if (typeof p.airline === 'string' && p.airline.trim()) target.airline = p.airline.trim();
        if (typeof p.flightNo === 'string' && p.flightNo.trim()) {
          target.flightNo = p.flightNo.trim().toUpperCase();
        }
        if (typeof p.fromCode === 'string' && p.fromCode.trim()) {
          target.fromCode = p.fromCode.trim().toUpperCase();
        }
        if (typeof p.fromCity === 'string') target.fromCity = p.fromCity.trim();
        if (typeof p.fromTime === 'string' && p.fromTime.trim()) target.fromTime = p.fromTime.trim();
        if ('fromTerminal' in p) target.fromTerminal = cleanOptionalString(p.fromTerminal);
        if (typeof p.toCode === 'string' && p.toCode.trim()) {
          target.toCode = p.toCode.trim().toUpperCase();
        }
        if (typeof p.toCity === 'string') target.toCity = p.toCity.trim();
        if (typeof p.toTime === 'string' && p.toTime.trim()) target.toTime = p.toTime.trim();
        if ('toTerminal' in p) target.toTerminal = cleanOptionalString(p.toTerminal);
        if (typeof p.cabin === 'string' && p.cabin.trim()) target.cabin = p.cabin.trim();
        if (typeof p.baggage === 'string' && p.baggage.trim()) target.baggage = p.baggage.trim();
        if ('aircraft' in p) target.aircraft = cleanOptionalString(p.aircraft);
        if ('companionNote' in p) target.companionNote = cleanOptionalString(p.companionNote);
        if ('groupId' in p) target.groupId = cleanOptionalString(p.groupId);
        if ('groupLabel' in p) target.groupLabel = cleanOptionalString(p.groupLabel);
        target.editedChangeId = chg.id;

        sortFlights(flights);
        break;
      }

      case 'flight_delete': {
        flights = flights.filter(
          (f) => f.id !== chg.target_key && f.customChangeId !== chg.target_key,
        );
        break;
      }
    }
  }

  return {
    ...baseTrip,
    days,
    exploreSpots,
    flights,
  };
}
