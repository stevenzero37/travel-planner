import { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { CalendarDays, Compass, ExternalLink, MapPin } from 'lucide-react';
import type { TripPublicData } from '../../types/trip';
import { buildGoogleMapsUrl } from '../../lib/utils';

export function ExploreView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const [region, setRegion] = useState('全部');
  const [category, setCategory] = useState('全部');

  const regions = useMemo(
    () => ['全部', ...Array.from(new Set(trip.exploreSpots.map((s) => s.region)))],
    [trip.exploreSpots],
  );

  const categories = useMemo(
    () => ['全部', ...Array.from(new Set(trip.exploreSpots.map((s) => s.category)))],
    [trip.exploreSpots],
  );

  const filtered = useMemo(() => {
    return trip.exploreSpots.filter((s) => {
      if (region !== '全部' && s.region !== region) return false;
      if (category !== '全部' && s.category !== category) return false;
      return true;
    });
  }, [trip.exploreSpots, region, category]);

  return (
    <div className="space-y-5">
      <div className="travel-card p-5">
        <div className="flex items-center gap-2 text-base font-bold text-[#2C2A29]">
          <Compass className="h-5 w-5 text-[var(--theme-primary)]" />
          餐廳、景點與靈感清單
        </div>
        <p className="mt-1 text-xs text-[#7A7167]">
          旅途中想臨時換餐廳、找海灘俱樂部或預約 Spa？直接依區域篩選並一鍵開啟 Google Maps。
        </p>

        {/* Region Filter */}
        <div className="mt-4 flex flex-wrap gap-2">
          {regions.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                region === r
                  ? 'bg-[var(--theme-primary)] text-white shadow-2xs'
                  : 'border border-[#E6DDD0] bg-[#FAF7F2] text-[#5F5850] hover:bg-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="no-scrollbar mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                category === c
                  ? 'bg-[#2C2A29] text-white'
                  : 'border border-[#ECE4D8] bg-white text-[#6E675F] hover:bg-[#FAF7F2]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((spot) => {
          const mapHref =
            spot.mapQuery || spot.mapUrl
              ? buildGoogleMapsUrl(spot.mapQuery ?? spot.name, spot.mapUrl)
              : undefined;

          return (
            <div key={spot.id} className="travel-card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-full bg-[var(--theme-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--theme-primary)]">
                      {spot.region}
                    </span>
                    <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E675F]">
                      {spot.category}
                    </span>
                  </div>
                  {spot.dayRef && (
                    <Link
                      to={`/trip/${trip.summary.id}?day=${spot.dayRef}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--theme-accent)] hover:opacity-85"
                    >
                      <CalendarDays className="h-3 w-3" /> Day {spot.dayRef}
                    </Link>
                  )}
                </div>

                <h3 className="mt-3 text-base font-bold text-[#2C2A29]">{spot.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F5850]">{spot.description}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F1EAE0] pt-3.5">
                {mapHref && (
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Google Maps
                  </a>
                )}
                {spot.url && (
                  <a
                    href={spot.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#575049] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> 攻略 / 詳情
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
