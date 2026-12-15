import React, { useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  CalendarDays,
  Cloud,
  Compass,
  ExternalLink,
  Lock,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import type { ExploreSpot, TripPublicData } from '../../types/trip';
import { useTripSecurity } from '../../context/TripSecurityContext';
import { useTripEdits } from '../../context/TripEditsContext';
import { buildGoogleMapsUrl } from '../../lib/utils';

const EXPLORE_CATEGORIES: ExploreSpot['category'][] = [
  '美食',
  '海灘俱樂部',
  'Spa 放鬆',
  '景點',
  '購物',
  '體驗活動',
  '攻略文章',
];

export function ExploreView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const { isUnlocked, openUnlockModal } = useTripSecurity();
  const {
    syncMode,
    isSyncing,
    syncError,
    clearSyncError,
    addExploreSpot,
    deleteExploreSpot,
  } = useTripEdits();

  const [region, setRegion] = useState('全部');
  const [category, setCategory] = useState('全部');

  // Simple Add Explore Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newRegion, setNewRegion] = useState(trip.summary.regions[0] ?? 'Canggu');
  const [newCategory, setNewCategory] = useState<ExploreSpot['category']>('美食');
  const [newDesc, setNewDesc] = useState('');
  const [newMap, setNewMap] = useState('');
  const [newUrl, setNewUrl] = useState('');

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

  const handleAddSpot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await addExploreSpot({
        name: newName,
        region: newRegion,
        category: newCategory,
        description: newDesc || '旅伴推薦必訪口袋名單',
        mapInput: newMap,
        url: newUrl,
      });
      setNewName('');
      setNewDesc('');
      setNewMap('');
      setNewUrl('');
      setShowAddForm(false);
    } catch {
      // handled via syncError
    }
  };

  const handleDeleteSpot = async (spot: ExploreSpot) => {
    if (!window.confirm(`確定要刪除探索地點「${spot.name}」嗎？`)) return;
    try {
      await deleteExploreSpot(spot);
    } catch {
      // handled via syncError
    }
  };

  return (
    <div className="space-y-5">
      {syncError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          <span>⚠️ 同步提醒：{syncError}</span>
          <button type="button" onClick={clearSyncError} className="font-semibold underline cursor-pointer">
            關閉
          </button>
        </div>
      )}

      <div className="travel-card p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-base font-bold text-[#2C2A29]">
              <Compass className="h-5 w-5 text-[var(--theme-primary)]" />
              餐廳、景點與靈感清單
            </div>
            <p className="mt-1 text-xs text-[#7A7167]">
              旅途中想臨時換餐廳、找海灘俱樂部或預約 Spa？直接依區域篩選並一鍵開啟 Google Maps。
            </p>
          </div>

          {isUnlocked ? (
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary)] px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-90 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {showAddForm ? '收合表單' : '新增探索地點'}
            </button>
          ) : (
            <button
              type="button"
              onClick={openUnlockModal}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3.5 py-1.5 text-xs font-semibold text-[#665F57] transition hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] cursor-pointer"
            >
              <Lock className="h-3.5 w-3.5" /> 解鎖編輯探索清單
            </button>
          )}
        </div>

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

      {/* Simple Add Explore Spot Form */}
      {isUnlocked && showAddForm && (
        <form onSubmit={handleAddSpot} className="travel-card space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#2C2A29]">✨ 新增探索口袋名單</h3>
            <span className="inline-flex items-center gap-1 text-[11px] text-[#7A7167]">
              <Cloud className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
              {syncMode === 'supabase' ? '即時雲端同步給旅伴' : '本機模式'}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="地點名稱（如 Revolver Canggu）"
              required
              className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
            <input
              type="text"
              value={newRegion}
              onChange={(e) => setNewRegion(e.target.value)}
              list="explore-regions-list"
              placeholder="區域（如 Canggu / Ubud）"
              required
              className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
            <datalist id="explore-regions-list">
              {trip.summary.regions.map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as ExploreSpot['category'])}
              className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            >
              {EXPLORE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="一句話介紹特色（如：超好喝手沖咖啡、夕陽必去）"
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />

          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={newMap}
              onChange={(e) => setNewMap(e.target.value)}
              placeholder="Google Maps 網址或地址（選填，未填自動以店名搜尋）"
              className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
            <input
              type="url"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="攻略文章或 IG 連結（選填）"
              className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-full border border-[#E2D8C8] bg-white px-4 py-1.5 text-xs font-semibold text-[#6E675F] cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={isSyncing}
              className="rounded-full bg-[var(--theme-primary)] px-5 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {isSyncing ? '儲存中...' : '加入探索清單'}
            </button>
          </div>
        </form>
      )}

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
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--theme-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--theme-primary)]">
                      {spot.region}
                    </span>
                    <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#6E675F]">
                      {spot.category}
                    </span>
                    {spot.customChangeId && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        旅伴新增
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {spot.dayRef && (
                      <Link
                        to={`/trip/${trip.summary.id}?day=${spot.dayRef}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--theme-accent)] hover:opacity-85"
                      >
                        <CalendarDays className="h-3 w-3" /> Day {spot.dayRef}
                      </Link>
                    )}
                    {isUnlocked && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSpot(spot)}
                        disabled={isSyncing}
                        aria-label={`刪除探索地點 ${spot.name}`}
                        className="rounded-full p-1 text-[#A49A8E] transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        title="刪除此探索地點"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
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
