import type { TripPublicData } from '../types/trip';

const ALLOWED_MAPS_HOSTS = new Set(['maps.google.com', 'www.google.com', 'google.com', 'maps.app.goo.gl']);

export function isAllowedGoogleMapsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol !== 'https:') return false;
    if (!ALLOWED_MAPS_HOSTS.has(parsed.hostname)) return false;
    if (
      (parsed.hostname === 'www.google.com' || parsed.hostname === 'google.com') &&
      !parsed.pathname.startsWith('/maps')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function buildGoogleMapsUrl(query: string, directUrl?: string): string {
  if (directUrl && isAllowedGoogleMapsUrl(directUrl)) {
    return directUrl.trim();
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query.trim())}`;
}

export interface TripMapTarget {
  source: string;
  name: string;
  mapQuery?: string;
  mapUrl?: string;
  resolvedUrl: string;
}

export function extractTripMapTargets(trip: TripPublicData): TripMapTarget[] {
  const targets: TripMapTarget[] = [];

  for (const day of trip.days) {
    for (const item of day.items) {
      for (const rec of item.recommendations ?? []) {
        if (rec.mapQuery || rec.mapUrl) {
          targets.push({
            source: `itinerary:day${day.day}:${item.id}`,
            name: rec.name,
            mapQuery: rec.mapQuery,
            mapUrl: rec.mapUrl,
            resolvedUrl: buildGoogleMapsUrl(rec.mapQuery ?? rec.name, rec.mapUrl),
          });
        }
      }
      for (const opt of item.options ?? []) {
        for (const spot of opt.spots ?? []) {
          if (spot.mapQuery || spot.mapUrl) {
            targets.push({
              source: `itinerary:day${day.day}:${item.id}:${opt.label}`,
              name: spot.name,
              mapQuery: spot.mapQuery,
              mapUrl: spot.mapUrl,
              resolvedUrl: buildGoogleMapsUrl(spot.mapQuery ?? spot.name, spot.mapUrl),
            });
          }
        }
      }
    }
  }

  for (const stay of [...trip.stays, ...trip.alternativeStays]) {
    if (stay.mapQuery || stay.mapUrl) {
      targets.push({
        source: `stay:${stay.id}`,
        name: stay.name,
        mapQuery: stay.mapQuery,
        mapUrl: stay.mapUrl,
        resolvedUrl: buildGoogleMapsUrl(stay.mapQuery ?? stay.address ?? stay.name, stay.mapUrl),
      });
    }
  }

  for (const spot of trip.exploreSpots) {
    if (spot.mapQuery || spot.mapUrl) {
      targets.push({
        source: `explore:${spot.id}`,
        name: spot.name,
        mapQuery: spot.mapQuery,
        mapUrl: spot.mapUrl,
        resolvedUrl: buildGoogleMapsUrl(spot.mapQuery ?? spot.name, spot.mapUrl),
      });
    }
  }

  return targets;
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const el = document.createElement('textarea');
    el.value = text;
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    return true;
  } catch {
    return false;
  }
}

export function formatTwd(amount: number): string {
  return `NT$ ${amount.toLocaleString('zh-TW')}`;
}
