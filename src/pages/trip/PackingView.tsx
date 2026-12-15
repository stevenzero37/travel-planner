import React, { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  Luggage,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { PackingItem, TripPublicData } from '../../types/trip';
import { useLocalStorageState } from '../../lib/storage';

const CARRY_STYLE: Record<string, string> = {
  隨身: 'bg-sky-50 text-sky-700',
  託運: 'bg-amber-50 text-amber-800',
  '隨身+託運': 'bg-violet-50 text-violet-700',
  當地買: 'bg-emerald-50 text-emerald-700',
};

export function PackingView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const [checkedMap, setCheckedMap] = useLocalStorageState<Record<string, boolean>>(
    `wandernote:packing:${trip.summary.id}`,
    {},
  );
  const [customItems, setCustomItems] = useLocalStorageState<PackingItem[]>(
    `wandernote:packing-custom:${trip.summary.id}`,
    [],
  );

  const [selectedCategory, setSelectedCategory] = useState('全部');
  const [onlyUnchecked, setOnlyUnchecked] = useState(false);
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('個人新增');
  const [newCarry, setNewCarry] = useState<PackingItem['carryType']>('隨身');

  const allItems = useMemo(() => [...trip.packingItems, ...customItems], [trip.packingItems, customItems]);

  const categories = useMemo(
    () => ['全部', ...Array.from(new Set(allItems.map((i) => i.category)))],
    [allItems],
  );

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((item) => {
      if (selectedCategory !== '全部' && item.category !== selectedCategory) return false;
      if (onlyUnchecked && checkedMap[item.id]) return false;
      if (q && !`${item.name} ${item.category} ${item.note ?? ''}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allItems, selectedCategory, onlyUnchecked, checkedMap, search]);

  const grouped = useMemo(() => {
    const map = new Map<string, PackingItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const packedCount = allItems.filter((i) => checkedMap[i.id]).length;
  const percent = allItems.length > 0 ? Math.round((packedCount / allItems.length) * 100) : 0;

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const item: PackingItem = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      name: trimmed,
      carryType: newCarry,
    };
    setCustomItems((prev) => [...prev, item]);
    setNewName('');
  };

  const removeCustom = (id: string) => {
    setCustomItems((prev) => prev.filter((i) => i.id !== id));
    setCheckedMap((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const resetAll = () => {
    if (window.confirm('確定要清空這趟旅程的所有打包勾選狀態嗎？')) {
      setCheckedMap({});
    }
  };

  return (
    <div className="space-y-5">
      {/* Progress Card */}
      <div className="travel-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
              <Luggage className="h-5 w-5 text-[var(--theme-primary)]" />
              個人互動行李清單
            </h2>
            <p className="mt-0.5 text-xs text-[#7A7167]">
              勾選紀錄只存在你的手機／瀏覽器，每位旅伴都能獨立管理自己的打包進度。
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="font-display text-xl font-extrabold text-[var(--theme-primary)]">
                {percent}%
              </div>
              <div className="text-[11px] text-[#7A7167]">
                {packedCount} / {allItems.length} 項完成
              </div>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full border border-[#E6DDD0] p-2 text-[#7A7167] hover:bg-[#F5EFE6] hover:text-[#2C2A29] cursor-pointer"
              title="重置所有勾選"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE8DD]">
          <div
            className="h-full rounded-full bg-[var(--theme-primary)] transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        {/* Search & Filters */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9B9186]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜尋行李項目（如 蓮蓬頭、護照、轉接頭）..."
              className="w-full rounded-2xl border border-[#E6DDD0] bg-[#FAF7F2] py-2 pr-3 pl-9 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#5F5850] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={onlyUnchecked}
              onChange={(e) => setOnlyUnchecked(e.target.checked)}
              className="h-4 w-4 rounded accent-[var(--theme-primary)]"
            />
            只顯示尚未打包
          </label>
        </div>

        <div className="no-scrollbar mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#2C2A29] text-white'
                  : 'border border-[#E6DDD0] bg-white text-[#665F57] hover:bg-[#FAF7F2]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Add Custom Item */}
      <form onSubmit={handleAddCustom} className="travel-card p-4">
        <div className="text-xs font-bold text-[#2C2A29]">＋ 自訂新增個人物品</div>
        <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="例如：Insta360、隱眼備用一副、頸枕..."
            className="flex-1 rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none"
          >
            {['個人新增', '文件/卡類', '衣飾', '海灘/玩水裝備', '電子用品', '衛生/沐浴用品', '藥品與保健'].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ),
            )}
          </select>
          <select
            value={newCarry}
            onChange={(e) => setNewCarry(e.target.value as PackingItem['carryType'])}
            className="rounded-xl border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none"
          >
            <option value="隨身">隨身</option>
            <option value="託運">託運</option>
            <option value="隨身+託運">隨身+託運</option>
            <option value="當地買">當地買</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--theme-primary)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> 新增
          </button>
        </div>
      </form>

      {/* Grouped Checklist */}
      {grouped.length === 0 ? (
        <div className="travel-card p-10 text-center text-sm text-[#7A7167]">
          {onlyUnchecked ? '🎉 太棒了！這個分類已全部打包完成！' : '沒有符合搜尋條件的行李項目'}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {grouped.map(([cat, items]) => {
            const catDone = items.filter((i) => checkedMap[i.id]).length;
            return (
              <div key={cat} className="travel-card p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between border-b border-[#F1EAE0] pb-2.5">
                  <h3 className="text-sm font-bold text-[#2C2A29]">{cat}</h3>
                  <span className="font-display text-xs font-semibold text-[#7A7167]">
                    {catDone}/{items.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {items.map((item) => {
                    const done = Boolean(checkedMap[item.id]);
                    const isCustom = item.id.startsWith('custom-');
                    return (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 transition ${
                          done ? 'bg-[#F6F3ED] opacity-70' : 'hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleItem(item.id)}
                          className="flex flex-1 items-start gap-2.5 text-left cursor-pointer"
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2B8AC]" />
                          )}
                          <div className="min-w-0">
                            <div
                              className={`text-sm text-[#2C2A29] ${
                                done ? 'line-through text-[#857C72]' : 'font-medium'
                              }`}
                            >
                              {item.name}
                            </div>
                            {item.note && (
                              <div className="text-[11px] text-[#8B8176]">{item.note}</div>
                            )}
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {item.carryType && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                CARRY_STYLE[item.carryType] ?? 'bg-[#F5EFE6] text-[#6E675F]'
                              }`}
                            >
                              {item.carryType}
                            </span>
                          )}
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => removeCustom(item.id)}
                              className="rounded-lg p-1 text-[#A69C91] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                              title="刪除自訂項目"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
