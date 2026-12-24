import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Compass, Hotel, Luggage, Plane, Search, ShieldAlert, X } from 'lucide-react';
import type { TripPublicData } from '../types/trip';
import { getGroupDisplayLabel } from '../lib/travelerGroups';

interface SearchModalProps {
  trip: TripPublicData;
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  section: string;
  title: string;
  subtitle: string;
  to: string;
  kind: 'itinerary' | 'flight' | 'stay' | 'notice' | 'explore' | 'packing';
}

export function SearchModal({ trip, isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const base = `/trip/${trip.summary.id}`;
    const found: SearchResult[] = [];

    for (const day of trip.days) {
      for (const item of day.items) {
        const recText = item.recommendations?.map((r) => `${r.name} ${r.note ?? ''}`).join(' ') ?? '';
        const optText = item.options?.map((o) => `${o.title} ${o.detail}`).join(' ') ?? '';
        const vendorText = item.vendorContact
          ? `${item.vendorContact.name} ${item.vendorContact.phone ?? ''} ${item.vendorContact.email ?? ''}`
          : '';
        const hay = `${day.date} ${day.region} ${item.title} ${item.description ?? ''} ${recText} ${optText} ${vendorText} ${item.tips ?? ''}`.toLowerCase();
        if (hay.includes(q)) {
          found.push({
            id: `it-${item.id}`,
            section: `Day ${day.day} · ${day.date} (${day.region})`,
            title: `${item.time} ${item.title}`,
            subtitle: item.description ?? recText,
            to: `${base}?day=${day.day}`,
            kind: 'itinerary',
          });
        }
      }
    }

    for (const fl of trip.flights) {
      const groupName = getGroupDisplayLabel(trip.travelerGroups, fl.groupId, fl.groupLabel);
      const hay = `${fl.flightNo} ${fl.airline} ${fl.date} ${fl.label} ${fl.fromCode} ${fl.fromCity} ${fl.fromTerminal ?? ''} ${fl.toCode} ${fl.toCity} ${fl.toTerminal ?? ''} ${fl.cabin} ${fl.aircraft ?? ''} ${groupName}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `fl-${fl.id}`,
          section: `${fl.label} · ${groupName}`,
          title: `${fl.flightNo} ${fl.airline}（${fl.fromCode} ${fl.fromTime} ➔ ${fl.toCode} ${fl.toTime}）`,
          subtitle: `${fl.date} · ${fl.cabin} · ${fl.baggage}`,
          to: `${base}/stay`,
          kind: 'flight',
        });
      }
    }

    for (const stay of [...trip.stays, ...trip.alternativeStays]) {
      const hay = `${stay.name} ${stay.region} ${stay.address ?? ''} ${stay.note ?? ''}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `st-${stay.id}`,
          section: stay.confirmed ? '已確認住宿' : '備選住宿',
          title: stay.name,
          subtitle: `${stay.dateRange} · ${stay.region}`,
          to: `${base}/stay`,
          kind: 'stay',
        });
      }
    }

    for (const tf of trip.transfers ?? []) {
      const hay = `${tf.date} ${tf.time} ${tf.label} ${tf.route} ${tf.platform} ${tf.provider} ${tf.vehicleNote ?? ''} ${tf.pickupAddress ?? ''} ${tf.dropoffAddress ?? ''} ${tf.waitingPolicy ?? ''} ${tf.contact?.name ?? ''} ${tf.contact?.phone ?? ''}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `tf-${tf.id}`,
          section: `已預訂機場接送 · ${tf.date} ${tf.time}`,
          title: `${tf.label}（${tf.platform} / ${tf.provider}）`,
          subtitle: tf.route,
          to: `${base}/stay`,
          kind: 'stay',
        });
      }
    }

    for (const spot of trip.exploreSpots) {
      const hay = `${spot.name} ${spot.region} ${spot.category} ${spot.description}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `ex-${spot.id}`,
          section: `探索 · ${spot.region} ${spot.category}`,
          title: spot.name,
          subtitle: spot.description,
          to: `${base}/explore`,
          kind: 'explore',
        });
      }
    }

    for (const notice of trip.notices) {
      const hay = `${notice.category} ${notice.title} ${notice.detail}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `no-${notice.id}`,
          section: `注意事項 · ${notice.category}`,
          title: notice.title,
          subtitle: notice.detail,
          to: `${base}/prep`,
          kind: 'notice',
        });
      }
    }

    for (const item of trip.packingItems) {
      const hay = `${item.category} ${item.name} ${item.note ?? ''}`.toLowerCase();
      if (hay.includes(q)) {
        found.push({
          id: `pk-${item.id}`,
          section: `行李清單 · ${item.category}`,
          title: item.name,
          subtitle: item.carryType ?? '打包項目',
          to: `${base}/packing`,
          kind: 'packing',
        });
      }
    }

    return found.slice(0, 24);
  }, [query, trip]);

  if (!isOpen) return null;

  const iconFor = (kind: SearchResult['kind']) => {
    switch (kind) {
      case 'itinerary':
        return <CalendarDays className="h-4 w-4" />;
      case 'flight':
        return <Plane className="h-4 w-4" />;
      case 'stay':
        return <Hotel className="h-4 w-4" />;
      case 'notice':
        return <ShieldAlert className="h-4 w-4" />;
      case 'explore':
        return <Compass className="h-4 w-4" />;
      case 'packing':
        return <Luggage className="h-4 w-4" />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-16 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#ECE4D8] bg-[#FFFDF9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-[#EFE8DD] px-4 py-3.5">
          <Search className="h-5 w-5 text-[var(--theme-primary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋餐廳、景點、飯店、防蚊液、簽證、行李..."
            autoFocus
            className="flex-1 bg-transparent text-sm text-[#2C2A29] outline-none placeholder:text-[#9D9388]"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#7A7167] hover:bg-[#F3EDE3] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="p-4 text-center">
              <p className="text-xs font-medium text-[#8B8176]">試試搜尋熱門關鍵字</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {['跨年', '火山', '泛舟', 'La Brisa', 'Spa', '換匯', '蓮蓬頭', 'Titik Dua'].map((kw) => (
                  <button
                    key={kw}
                    type="button"
                    onClick={() => setQuery(kw)}
                    className="rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1 text-xs text-[#595149] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] cursor-pointer"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#8B8176]">找不到與「{query}」相符的旅途資料</p>
          ) : (
            <div className="space-y-1.5">
              {results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    navigate(r.to);
                    onClose();
                    setQuery('');
                  }}
                  className="flex w-full items-start gap-3 rounded-2xl p-3 text-left transition hover:bg-[#F5EFE6] cursor-pointer"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]">
                    {iconFor(r.kind)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-medium text-[var(--theme-primary)]">{r.section}</div>
                    <div className="truncate text-sm font-semibold text-[#2C2A29]">{r.title}</div>
                    {r.subtitle && <div className="line-clamp-1 text-xs text-[#736B62]">{r.subtitle}</div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
