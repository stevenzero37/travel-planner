import React, { useMemo, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  BedDouble,
  Car,
  CheckCircle2,
  Compass,
  ExternalLink,
  Lightbulb,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Plane,
  Plus,
  ShoppingBag,
  Sparkles,
  Ticket,
  Trash2,
  Utensils,
  Waves,
  X,
} from 'lucide-react';
import type { ItineraryCategory, ItineraryItem, SpotLink, TripPublicData } from '../../types/trip';
import { useTripSecurity } from '../../context/TripSecurityContext';
import { useTripEdits } from '../../context/TripEditsContext';
import { buildGoogleMapsUrl, formatTwd } from '../../lib/utils';
import { getGroupDisplayLabel } from '../../lib/travelerGroups';
import { CopyButton } from '../../components/CopyButton';
import { ItineraryItemForm, type ItineraryFormValues } from '../../components/ItineraryItemForm';

const CATEGORY_META: Record<
  ItineraryCategory,
  { label: string; color: string; bg: string; icon: typeof Compass }
> = {
  flight: { label: '航班', color: '#1D4ED8', bg: '#EFF6FF', icon: Plane },
  transport: { label: '交通', color: '#0369A1', bg: '#F0F9FF', icon: Car },
  stay: { label: '住宿', color: '#7C3AED', bg: '#F5F3FF', icon: BedDouble },
  food: { label: '美食', color: '#C2410C', bg: '#FFF7ED', icon: Utensils },
  activity: { label: '體驗', color: '#0F766E', bg: '#E6F4F1', icon: Waves },
  sightseeing: { label: '景點', color: '#047857', bg: '#ECFDF5', icon: Compass },
  relax: { label: '放鬆', color: '#BE185D', bg: '#FDF2F8', icon: Sparkles },
  shopping: { label: '購物', color: '#B45309', bg: '#FEF3C7', icon: ShoppingBag },
};

const FILTER_GROUPS: { key: string; label: string; categories?: ItineraryCategory[] }[] = [
  { key: 'all', label: '全部行程' },
  { key: 'food', label: '美食餐廳', categories: ['food'] },
  { key: 'play', label: '景點與體驗', categories: ['activity', 'sightseeing'] },
  { key: 'relax', label: '放鬆與逛街', categories: ['relax', 'shopping'] },
  { key: 'move', label: '航班與住宿', categories: ['flight', 'transport', 'stay'] },
];

interface ActionNotice {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ItineraryView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialDay = searchParams.get('day') ? Number(searchParams.get('day')) : 1;
  const [selectedDay, setSelectedDay] = useState<number | 'all'>(
    Number.isFinite(initialDay) && initialDay >= 1 && initialDay <= trip.days.length ? initialDay : 1,
  );
  const [filterKey, setFilterKey] = useState('all');
  const { sensitiveData, isUnlocked, openUnlockModal } = useTripSecurity();
  const {
    syncMode,
    isSyncing,
    syncError,
    clearSyncError,
    addItineraryItem,
    updateItineraryItem,
    deleteItineraryItem,
    addSpotToItem,
    updateSpotInItem,
    deleteSpotFromItem,
  } = useTripEdits();

  // Add / Edit itinerary form states (mutually exclusive)
  const [addFormLocation, setAddFormLocation] = useState<'top' | number | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<ActionNotice | null>(null);

  // Inline Add Spot state per itinerary item
  const [spotFormItemId, setSpotFormItemId] = useState<string | null>(null);
  const [inlineSpotName, setInlineSpotName] = useState('');
  const [inlineSpotNote, setInlineSpotNote] = useState('');
  const [inlineSpotMap, setInlineSpotMap] = useState('');

  // Inline Edit Spot state per itinerary item
  const [editingSpot, setEditingSpot] = useState<{ itemId: string; spot: SpotLink } | null>(null);
  const [editSpotName, setEditSpotName] = useState('');
  const [editSpotNote, setEditSpotNote] = useState('');
  const [editSpotMap, setEditSpotMap] = useState('');

  const activeFilter = FILTER_GROUPS.find((f) => f.key === filterKey);

  const visibleDays = useMemo(() => {
    const days = selectedDay === 'all' ? trip.days : trip.days.filter((d) => d.day === selectedDay);
    if (!activeFilter?.categories) return days;
    return days
      .map((d) => ({
        ...d,
        items: d.items.filter((i) => activeFilter.categories!.includes(i.category)),
      }))
      .filter((d) => d.items.length > 0);
  }, [trip.days, selectedDay, activeFilter]);

  const closeAllInlineForms = () => {
    setAddFormLocation(null);
    setEditingItemId(null);
    setSpotFormItemId(null);
    setEditingSpot(null);
  };

  const selectDay = (val: number | 'all') => {
    setSelectedDay(val);
    setActionNotice(null);
    closeAllInlineForms();
    if (typeof val === 'number') {
      searchParams.set('day', String(val));
    } else {
      searchParams.delete('day');
    }
    setSearchParams(searchParams, { replace: true });
  };

  const openTopAddForm = () => {
    if (addFormLocation === 'top') {
      setAddFormLocation(null);
      return;
    }
    closeAllInlineForms();
    setAddFormLocation('top');
  };

  const openDayQuickAddForm = (dayNum: number) => {
    if (addFormLocation === dayNum) {
      setAddFormLocation(null);
      return;
    }
    closeAllInlineForms();
    setAddFormLocation(dayNum);
  };

  const startEditingItem = (itemId: string) => {
    closeAllInlineForms();
    setEditingItemId(itemId);
  };

  const startAddingSpot = (itemId: string) => {
    if (spotFormItemId === itemId) {
      setSpotFormItemId(null);
      return;
    }
    setEditingSpot(null);
    setSpotFormItemId(itemId);
    setInlineSpotName('');
    setInlineSpotNote('');
    setInlineSpotMap('');
  };

  const startEditingSpot = (itemId: string, spot: SpotLink) => {
    setSpotFormItemId(null);
    setEditingSpot({ itemId, spot });
    setEditSpotName(spot.name);
    setEditSpotNote(spot.note ?? '');
    setEditSpotMap(spot.mapUrl ?? spot.mapQuery ?? '');
  };

  const handleAddItinerary = async (values: ItineraryFormValues) => {
    try {
      await addItineraryItem({
        day: values.day,
        time: values.time,
        endTime: values.endTime || undefined,
        title: values.title,
        category: values.category,
        region: values.region || undefined,
        description: values.description || undefined,
        tips: values.tips || undefined,
        spotName: values.spotName || undefined,
        spotMapInput: values.spotMapInput || undefined,
      });
      setAddFormLocation(null);

      if (typeof selectedDay === 'number' && values.day !== selectedDay) {
        setActionNotice({
          message: `已將「${values.title.trim()}」新增至 Day ${values.day}`,
          actionLabel: `前往 Day ${values.day}`,
          onAction: () => selectDay(values.day),
        });
      } else if (activeFilter?.categories && !activeFilter.categories.includes(values.category)) {
        setActionNotice({
          message: `已新增「${values.title.trim()}」，目前因「${activeFilter.label}」篩選而隱藏`,
          actionLabel: '切換全部行程',
          onAction: () => {
            setFilterKey('all');
            setActionNotice(null);
          },
        });
      } else {
        setActionNotice(null);
      }
    } catch {
      // Error surfaced via syncError banner
    }
  };

  const handleUpdateItinerary = async (
    item: ItineraryItem,
    originalDay: number,
    values: ItineraryFormValues,
  ) => {
    try {
      await updateItineraryItem({
        itemId: item.id,
        day: values.day,
        time: values.time,
        endTime: values.endTime,
        title: values.title,
        category: values.category,
        region: values.region,
        description: values.description,
        tips: values.tips,
      });
      setEditingItemId(null);

      if (typeof selectedDay === 'number' && values.day !== originalDay) {
        setActionNotice({
          message: `已將「${values.title.trim()}」移至 Day ${values.day}`,
          actionLabel: `前往 Day ${values.day}`,
          onAction: () => selectDay(values.day),
        });
      } else if (activeFilter?.categories && !activeFilter.categories.includes(values.category)) {
        setActionNotice({
          message: `已儲存「${values.title.trim()}」，目前因「${activeFilter.label}」篩選而隱藏`,
          actionLabel: '切換全部行程',
          onAction: () => {
            setFilterKey('all');
            setActionNotice(null);
          },
        });
      } else {
        setActionNotice(null);
      }
    } catch {
      // Error surfaced via syncError banner
    }
  };

  const handleDeleteItinerary = async (item: ItineraryItem) => {
    if (!window.confirm(`確定要刪除「${item.title}」這筆行程嗎？`)) return;
    try {
      await deleteItineraryItem(item);
      if (editingItemId === item.id) {
        setEditingItemId(null);
      }
    } catch {
      // handled in context
    }
  };

  const handleAddInlineSpot = async (e: React.FormEvent, itemId: string) => {
    e.preventDefault();
    if (!inlineSpotName.trim()) return;
    try {
      await addSpotToItem({
        itemId,
        name: inlineSpotName,
        note: inlineSpotNote,
        mapInput: inlineSpotMap,
      });
      setInlineSpotName('');
      setInlineSpotNote('');
      setInlineSpotMap('');
      setSpotFormItemId(null);
    } catch {
      // handled in context
    }
  };

  const handleUpdateInlineSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSpot || !editSpotName.trim()) return;
    try {
      await updateSpotInItem({
        itemId: editingSpot.itemId,
        originalSpot: editingSpot.spot,
        name: editSpotName,
        note: editSpotNote,
        mapInput: editSpotMap,
      });
      setEditingSpot(null);
    } catch {
      // handled in context
    }
  };

  const handleDeleteSpot = async (itemId: string, spot: SpotLink) => {
    if (!window.confirm(`確定要移除地點「${spot.name}」嗎？`)) return;
    try {
      await deleteSpotFromItem(itemId, spot);
      if (editingSpot?.itemId === itemId && editingSpot.spot.name === spot.name) {
        setEditingSpot(null);
      }
    } catch {
      // handled in context
    }
  };

  const renderItemCard = (item: ItineraryItem, dayNum: number) => {
    const meta = CATEGORY_META[item.category];
    const Icon = meta.icon;
    const activityVoucher = item.bookingRefKey ? sensitiveData?.activities?.[item.bookingRefKey] : undefined;
    const transferVoucher = item.transferRefKey ? sensitiveData?.transfers?.[item.transferRefKey] : undefined;
    const isAddingSpotHere = spotFormItemId === item.id;
    const isEditingSpotHere = editingSpot?.itemId === item.id;
    const isEditingThisItem = isUnlocked && editingItemId === item.id;

    return (
      <div key={item.id} className="relative pl-6 sm:pl-8">
        {/* Timeline vertical dot */}
        <span
          className="absolute top-5 left-0 flex h-3.5 w-3.5 items-center justify-center rounded-full ring-4 ring-[#FAF7F2]"
          style={{ backgroundColor: meta.color }}
        />

        {isEditingThisItem ? (
          <ItineraryItemForm
            mode="edit"
            days={trip.days}
            initialValues={{
              day: dayNum,
              time: item.time,
              endTime: item.endTime ?? '',
              title: item.title,
              category: item.category,
              region: item.region ?? '',
              description: item.description ?? '',
              tips: item.tips ?? '',
            }}
            syncMode={syncMode}
            isSubmitting={isSyncing}
            onSubmit={(values) => handleUpdateItinerary(item, dayNum, values)}
            onCancel={() => setEditingItemId(null)}
          />
        ) : (
          <div className="travel-card p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display rounded-lg bg-[#F5EFE6] px-2.5 py-1 text-xs font-bold text-[#3F3A35]">
                  {item.time}
                  {item.endTime ? ` – ${item.endTime}` : ''}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: meta.bg, color: meta.color }}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {meta.label}
                </span>
                {item.region && (
                  <span className="text-xs font-medium text-[#8B8176]">{item.region}</span>
                )}
                {item.customChangeId ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    旅伴新增
                  </span>
                ) : item.editedChangeId ? (
                  <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                    已修改
                  </span>
                ) : null}
              </div>

              {isUnlocked && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEditingItem(item.id)}
                    disabled={isSyncing}
                    aria-label={`編輯行程 ${item.title}`}
                    className="rounded-full p-1.5 text-[#9B9186] transition hover:bg-[var(--theme-primary-soft)] hover:text-[var(--theme-primary)] cursor-pointer"
                    title="編輯此行程"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteItinerary(item)}
                    disabled={isSyncing}
                    aria-label={`刪除行程 ${item.title}`}
                    className="rounded-full p-1.5 text-[#9B9186] transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                    title="刪除此行程"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <h3 className="mt-2.5 text-base font-bold text-[#2C2A29] sm:text-lg">{item.title}</h3>
            {item.description && (
              <p className="mt-1.5 text-sm leading-relaxed text-[#5F5850]">{item.description}</p>
            )}

            {/* Multi-group flight overview strip on Day 1 / Day 7 flight cards */}
            {item.category === 'flight' && (() => {
              const dir =
                dayNum === 1 ? 'outbound' : dayNum === trip.days.length ? 'return' : undefined;
              const sameDirFlights = dir ? trip.flights.filter((f) => f.direction === dir) : [];
              if (sameDirFlights.length < 2) return null;
              return (
                <div className="mt-3.5 rounded-2xl border border-[#DCEAE7] bg-[#F4FAF8] p-3 text-xs">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-[#0F766E]">
                      ✈️ 同日全團班機（{sameDirFlights.length} 組）
                    </span>
                    <Link
                      to={`/trip/${trip.summary.id}/stay`}
                      className="font-semibold text-[var(--theme-primary)] hover:underline"
                    >
                      查看全部登機證 →
                    </Link>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {sameDirFlights.map((fl) => (
                      <div
                        key={fl.id}
                        className="rounded-xl border border-[#DCEAE7] bg-white px-3 py-2 text-[#3F3A35]"
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-semibold">
                            {getGroupDisplayLabel(trip.travelerGroups, fl.groupId, fl.groupLabel)}
                          </span>
                          <span className="font-display font-extrabold text-[var(--theme-primary)]">
                            {fl.flightNo}
                          </span>
                        </div>
                        <div className="font-display mt-0.5 text-[11px] text-[#6E675F]">
                          {fl.fromCode} {fl.fromTime} ➔ {fl.toCode} {fl.toTime} · {fl.cabin}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Options (e.g., Day 3 Plan A / Plan B) */}
            {item.options && item.options.length > 0 && (
              <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                {item.options.map((opt) => (
                  <div
                    key={opt.label}
                    className="rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] p-3.5"
                  >
                    <div className="inline-block rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--theme-accent)]">
                      {opt.label}
                    </div>
                    <div className="mt-1.5 text-sm font-bold text-[#2C2A29]">{opt.title}</div>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B635B]">{opt.detail}</p>
                    {opt.spots && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {opt.spots.map((s) => (
                          <a
                            key={s.name}
                            href={buildGoogleMapsUrl(s.mapQuery ?? s.name, s.mapUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E2D8C8] bg-white px-2.5 py-1 text-xs font-medium text-[var(--theme-primary)] hover:border-[var(--theme-primary)]"
                          >
                            <MapPin className="h-3 w-3" />
                            {s.name}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Recommendations / Map Chips (+ Inline Add/Edit/Delete when unlocked) */}
            {((item.recommendations && item.recommendations.length > 0) || isUnlocked) && (
              <div className="mt-3.5">
                <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#8C8277]">
                  推薦地點 / 一鍵開啟 Google Maps
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {(item.recommendations ?? []).map((rec) => (
                    <div
                      key={`${rec.name}-${rec.customChangeId ?? 'base'}`}
                      className="inline-flex items-center gap-1"
                    >
                      <a
                        href={buildGoogleMapsUrl(rec.mapQuery ?? rec.name, rec.mapUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#E4DACB] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#2C2A29] transition hover:border-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft)] hover:text-[var(--theme-primary)]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                        <span>{rec.name}</span>
                        {rec.note && <span className="text-[11px] text-[#83796F]">· {rec.note}</span>}
                      </a>
                      {rec.url && (
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-[#E4DACB] bg-white p-1.5 text-[#6E675F] hover:text-[var(--theme-primary)]"
                          title="查看攻略"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {isUnlocked && (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditingSpot(item.id, rec)}
                            disabled={isSyncing}
                            aria-label={`編輯地點 ${rec.name}`}
                            className="rounded-full p-1 text-[#A49A8E] hover:bg-[var(--theme-primary-soft)] hover:text-[var(--theme-primary)] cursor-pointer"
                            title={`編輯 ${rec.name}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSpot(item.id, rec)}
                            disabled={isSyncing}
                            aria-label={`刪除地點 ${rec.name}`}
                            className="rounded-full p-1 text-[#A49A8E] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            title={`移除 ${rec.name}`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  ))}

                  {isUnlocked && (
                    <button
                      type="button"
                      onClick={() => startAddingSpot(item.id)}
                      aria-label={`新增地點到 ${item.title}`}
                      className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--theme-primary)]/60 bg-white px-3 py-1.5 text-xs font-semibold text-[var(--theme-primary)] transition hover:bg-[var(--theme-primary-soft)] cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> 地點
                    </button>
                  )}
                </div>

                {/* Inline edit-spot form */}
                {isUnlocked && isEditingSpotHere && editingSpot && (
                  <form
                    onSubmit={handleUpdateInlineSpot}
                    className="mt-2.5 flex flex-col gap-2 rounded-2xl border border-[var(--theme-primary)]/40 bg-[#FAF7F2] p-3 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      aria-label="地點名稱"
                      value={editSpotName}
                      onChange={(e) => setEditSpotName(e.target.value)}
                      placeholder="地點名稱"
                      required
                      className="flex-1 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <input
                      type="text"
                      aria-label="地點短註解"
                      value={editSpotNote}
                      onChange={(e) => setEditSpotNote(e.target.value)}
                      placeholder="短註解（選填）"
                      className="sm:w-36 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <input
                      type="text"
                      aria-label="地點地圖連結"
                      value={editSpotMap}
                      onChange={(e) => setEditSpotMap(e.target.value)}
                      placeholder="Google Maps 網址或地址（選填）"
                      className="flex-1 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        disabled={isSyncing}
                        aria-label="儲存地點變更"
                        className="rounded-xl bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        儲存
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingSpot(null)}
                        className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#6E675F] cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  </form>
                )}

                {/* Minimal inline add-spot form */}
                {isUnlocked && isAddingSpotHere && (
                  <form
                    onSubmit={(e) => handleAddInlineSpot(e, item.id)}
                    className="mt-2.5 flex flex-col gap-2 rounded-2xl border border-[#E4DACB] bg-[#FAF7F2] p-3 sm:flex-row sm:items-center"
                  >
                    <input
                      type="text"
                      value={inlineSpotName}
                      onChange={(e) => setInlineSpotName(e.target.value)}
                      placeholder="地點名稱（如 Luma Bali）"
                      required
                      className="flex-1 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <input
                      type="text"
                      value={inlineSpotNote}
                      onChange={(e) => setInlineSpotNote(e.target.value)}
                      placeholder="短註解（選填）"
                      className="sm:w-32 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <input
                      type="text"
                      value={inlineSpotMap}
                      onChange={(e) => setInlineSpotMap(e.target.value)}
                      placeholder="Google Maps 網址或地址（選填）"
                      className="flex-1 rounded-xl border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        disabled={isSyncing}
                        aria-label="確定新增地點"
                        className="rounded-xl bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                      >
                        新增
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpotFormItemId(null)}
                        className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#6E675F] cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* External Links */}
            {item.links && item.links.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {item.links.map((lk) => (
                  <a
                    key={lk.url}
                    href={lk.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--theme-primary)] transition hover:opacity-85"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {lk.label}
                  </a>
                ))}
              </div>
            )}

            {/* Vendor Contact Strip (e.g., Sunrise Jeep Tour / Airport Transfer Provider) */}
            {item.vendorContact && (
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[#3F3A35]">📞 {item.vendorContact.name}</span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.vendorContact.whatsappUrl && (
                    <a
                      href={item.vendorContact.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp 聯絡
                    </a>
                  )}
                  {item.vendorContact.phone && (
                    <CopyButton text={item.vendorContact.phone} label={item.vendorContact.phone} compact />
                  )}
                  {item.vendorContact.email && (
                    <a
                      href={`mailto:${item.vendorContact.email}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#E2D8C8] bg-white px-2.5 py-1 text-xs font-medium text-[#575049] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                    >
                      <Mail className="h-3.5 w-3.5" /> {item.vendorContact.email}
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Encrypted Activity Voucher Block */}
            {item.bookingRefKey && (
              <div className="mt-3.5 rounded-2xl border border-dashed border-[#D6CBB9] bg-[#FCF9F3] p-3">
                {isUnlocked && activityVoucher ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--theme-primary)]">
                        <Ticket className="h-4 w-4" /> 已預訂憑證資訊
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        <CopyButton text={activityVoucher.bookingId} label={`訂單號 ${activityVoucher.bookingId}`} compact />
                        <CopyButton text={activityVoucher.voucherNo} label={`憑證 ${activityVoucher.voucherNo}`} compact />
                      </div>
                    </div>
                    {activityVoucher.freeCancelBefore && (
                      <div className="text-xs font-medium text-amber-800">
                        ⏰ 取消期限：{activityVoucher.freeCancelBefore}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6E675F]">
                      <Lock className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                      此行程已預訂完成，輸入夥伴通行碼可查看訂單號與憑證號
                    </span>
                    <button
                      type="button"
                      onClick={openUnlockModal}
                      className="rounded-full bg-[var(--theme-primary)] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      解鎖查看
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Encrypted Transfer Booking Block */}
            {item.transferRefKey && (
              <div className="mt-3.5 rounded-2xl border border-dashed border-[#D6CBB9] bg-[#FCF9F3] p-3">
                {isUnlocked && transferVoucher ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--theme-primary)]">
                        <Car className="h-4 w-4" /> 已預訂接送憑證資訊
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {transferVoucher.platformBookingId && (
                          <CopyButton
                            text={transferVoucher.platformBookingId}
                            label={`訂單號 ${transferVoucher.platformBookingId}`}
                            compact
                          />
                        )}
                        {transferVoucher.providerBookingId && (
                          <CopyButton
                            text={transferVoucher.providerBookingId}
                            label={`供應商號 ${transferVoucher.providerBookingId}`}
                            compact
                          />
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5F5850]">
                      {transferVoucher.totalTwd && (
                        <span>
                          費用：{formatTwd(transferVoucher.totalTwd)}
                          {transferVoucher.perPersonTwd ? `（每人 ${formatTwd(transferVoucher.perPersonTwd)}）` : ''}
                        </span>
                      )}
                      {transferVoucher.accountEmail && <span>預約信箱：{transferVoucher.accountEmail}</span>}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#6E675F]">
                      <Lock className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                      此機場接送已預訂完成，輸入夥伴通行碼可查看預訂編號與費用
                    </span>
                    <button
                      type="button"
                      onClick={openUnlockModal}
                      className="rounded-full bg-[var(--theme-primary)] px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                    >
                      解鎖查看
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Tips */}
            {item.tips && (
              <div className="mt-3.5 flex items-start gap-2 rounded-2xl bg-amber-50/80 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <span>{item.tips}</span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Sync error banner if any */}
      {syncError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>⚠️ 同步提醒：{syncError}</span>
          <button type="button" onClick={clearSyncError} className="font-semibold underline cursor-pointer">
            關閉
          </button>
        </div>
      )}

      {/* Action feedback notice (e.g. moved to another day / hidden by filter) */}
      {actionNotice && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {actionNotice.message}
          </span>
          <div className="flex items-center gap-2">
            {actionNotice.actionLabel && actionNotice.onAction && (
              <button
                type="button"
                onClick={actionNotice.onAction}
                className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                {actionNotice.actionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={() => setActionNotice(null)}
              className="font-semibold text-emerald-700 underline cursor-pointer"
            >
              關閉
            </button>
          </div>
        </div>
      )}

      {/* Horizontal Day Selector */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => selectDay('all')}
          className={`shrink-0 rounded-2xl border px-4 py-2.5 text-left transition cursor-pointer ${
            selectedDay === 'all'
              ? 'border-[var(--theme-primary)] bg-[var(--theme-primary)] text-white shadow-xs'
              : 'border-[#ECE4D8] bg-white text-[#4A443E] hover:border-[var(--theme-primary)]/40'
          }`}
        >
          <div className="text-xs font-bold">全部總覽</div>
          <div className={`text-[11px] ${selectedDay === 'all' ? 'text-white/85' : 'text-[#8B8176]'}`}>
            {trip.days.length} 天完整清單
          </div>
        </button>

        {trip.days.map((d) => {
          const active = selectedDay === d.day;
          return (
            <button
              key={d.day}
              type="button"
              onClick={() => selectDay(d.day)}
              className={`shrink-0 rounded-2xl border px-3.5 py-2 text-left transition cursor-pointer ${
                active
                  ? 'border-[var(--theme-primary)] bg-[var(--theme-primary)] text-white shadow-xs'
                  : 'border-[#ECE4D8] bg-white text-[#4A443E] hover:border-[var(--theme-primary)]/40'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="font-display text-xs font-extrabold">Day {d.day}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F5EFE6] text-[#6E675F]'
                  }`}
                >
                  {d.region}
                </span>
              </div>
              <div className={`font-display mt-0.5 text-xs ${active ? 'text-white/90' : 'text-[#7A7167]'}`}>
                {d.date} ({d.weekday})
              </div>
            </button>
          );
        })}
      </div>

      {/* Category Filter + Passcode-Gated Add Itinerary Action */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {FILTER_GROUPS.map((fg) => {
            const active = filterKey === fg.key;
            return (
              <button
                key={fg.key}
                type="button"
                onClick={() => setFilterKey(fg.key)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#2C2A29] text-white'
                    : 'border border-[#E6DDD0] bg-white text-[#665F57] hover:bg-[#F5EFE6]'
                }`}
              >
                {fg.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          {isUnlocked ? (
            <button
              type="button"
              onClick={openTopAddForm}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary)] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {addFormLocation === 'top' ? '收合表單' : '新增行程'}
            </button>
          ) : (
            <button
              type="button"
              onClick={openUnlockModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#665F57] transition hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" /> 解鎖編輯行程
            </button>
          )}
        </div>
      </div>

      {/* Top Collapsible Add Itinerary Form (Only when unlocked) */}
      {isUnlocked && addFormLocation === 'top' && (
        <ItineraryItemForm
          key={`add-top-${selectedDay}`}
          mode="add"
          days={trip.days}
          initialValues={{ day: typeof selectedDay === 'number' ? selectedDay : 1 }}
          syncMode={syncMode}
          isSubmitting={isSyncing}
          onSubmit={handleAddItinerary}
          onCancel={() => setAddFormLocation(null)}
        />
      )}

      {/* Day Sections */}
      {visibleDays.length === 0 ? (
        <div className="travel-card p-10 text-center text-sm text-[#7A7167]">
          這一天沒有符合此分類的行程項目，切換「全部行程」看看吧！
        </div>
      ) : (
        <div className="space-y-8">
          {visibleDays.map((day) => (
            <section key={day.day}>
              <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display rounded-full bg-[var(--theme-primary-soft)] px-3 py-0.5 text-xs font-bold text-[var(--theme-primary)]">
                      Day {day.day} · {day.date} ({day.weekday})
                    </span>
                    <span className="rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--theme-accent)]">
                      {day.region}
                    </span>
                  </div>
                  <h2 className="mt-1.5 text-xl font-bold text-[#2C2A29]">{day.title}</h2>
                  {day.highlight && <p className="mt-0.5 text-xs text-[#7A7167]">{day.highlight}</p>}
                </div>

                {isUnlocked && selectedDay === 'all' && (
                  <button
                    type="button"
                    onClick={() => openDayQuickAddForm(day.day)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E2D8C8] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--theme-primary)] transition hover:border-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft)] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {addFormLocation === day.day ? '收合表單' : `新增 Day ${day.day} 行程`}
                  </button>
                )}
              </div>

              {isUnlocked && addFormLocation === day.day && (
                <div className="mb-4">
                  <ItineraryItemForm
                    key={`add-day-${day.day}`}
                    mode="add"
                    days={trip.days}
                    initialValues={{ day: day.day }}
                    syncMode={syncMode}
                    isSubmitting={isSyncing}
                    onSubmit={handleAddItinerary}
                    onCancel={() => setAddFormLocation(null)}
                  />
                </div>
              )}

              {day.items.length === 0 ? (
                <div className="travel-card p-8 text-center text-sm text-[#7A7167]">
                  <p>這一天目前還沒有安排行程。</p>
                  {isUnlocked && (
                    <button
                      type="button"
                      onClick={() => openDayQuickAddForm(day.day)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary)] px-4 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" /> 新增 Day {day.day} 行程
                    </button>
                  )}
                </div>
              ) : (
                <div className="relative space-y-4 before:absolute before:top-6 before:bottom-6 before:left-[6px] before:w-[2px] before:bg-[#E7DED0]">
                  {day.items.map((item) => renderItemCard(item, day.day))}
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Wishlist / Activity Links */}
      {trip.wishlist.length > 0 && (
        <section className="travel-card p-5">
          <h3 className="text-sm font-bold text-[#2C2A29]">✨ 想玩的清單 & 行程參考連結</h3>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {trip.wishlist.map((w) => (
              <a
                key={w.url}
                href={w.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] px-4 py-3 transition hover:border-[var(--theme-primary)] hover:bg-white"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-semibold text-[#2C2A29]">{w.title}</span>
                    {w.tag && (
                      <span className="shrink-0 rounded-full bg-[var(--theme-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--theme-primary)]">
                        {w.tag}
                      </span>
                    )}
                  </div>
                  {w.note && <div className="mt-0.5 text-xs text-[#7A7167]">{w.note}</div>}
                </div>
                <ExternalLink className="h-4 w-4 shrink-0 text-[#8B8176]" />
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
