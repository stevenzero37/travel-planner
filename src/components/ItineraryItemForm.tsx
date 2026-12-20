import React, { useId, useState } from 'react';
import { Cloud, X } from 'lucide-react';
import type { ItineraryCategory, ItineraryDay } from '../types/trip';

export interface ItineraryFormValues {
  day: number;
  time: string;
  endTime: string;
  title: string;
  category: ItineraryCategory;
  region: string;
  description: string;
  tips: string;
  spotName: string;
  spotMapInput: string;
}

const ALL_CATEGORIES: { key: ItineraryCategory; label: string }[] = [
  { key: 'food', label: '美食' },
  { key: 'sightseeing', label: '景點' },
  { key: 'activity', label: '體驗' },
  { key: 'relax', label: '放鬆' },
  { key: 'shopping', label: '購物' },
  { key: 'transport', label: '交通' },
  { key: 'stay', label: '住宿' },
  { key: 'flight', label: '航班' },
];

interface ItineraryItemFormProps {
  mode: 'add' | 'edit';
  days: ItineraryDay[];
  initialValues: Partial<ItineraryFormValues> & { day: number };
  syncMode: 'supabase' | 'local';
  isSubmitting: boolean;
  onSubmit: (values: ItineraryFormValues) => Promise<void>;
  onCancel: () => void;
}

export function ItineraryItemForm({
  mode,
  days,
  initialValues,
  syncMode,
  isSubmitting,
  onSubmit,
  onCancel,
}: ItineraryItemFormProps) {
  const uid = useId();
  const initialDayObj = days.find((d) => d.day === initialValues.day);

  const [day, setDay] = useState<number>(initialValues.day);
  const [time, setTime] = useState<string>(initialValues.time ?? '15:00');
  const [endTime, setEndTime] = useState<string>(initialValues.endTime ?? '');
  const [title, setTitle] = useState<string>(initialValues.title ?? '');
  const [category, setCategory] = useState<ItineraryCategory>(initialValues.category ?? 'food');
  const [region, setRegion] = useState<string>(initialValues.region ?? initialDayObj?.region ?? '');
  const [description, setDescription] = useState<string>(initialValues.description ?? '');
  const [tips, setTips] = useState<string>(initialValues.tips ?? '');
  const [spotName, setSpotName] = useState<string>(initialValues.spotName ?? '');
  const [spotMapInput, setSpotMapInput] = useState<string>(initialValues.spotMapInput ?? '');

  const handleDayChange = (nextDay: number) => {
    const prevDayObj = days.find((d) => d.day === day);
    const nextDayObj = days.find((d) => d.day === nextDay);
    setDay(nextDay);
    if (nextDayObj && (!region.trim() || region.trim() === prevDayObj?.region)) {
      setRegion(nextDayObj.region);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !time.trim()) return;
    await onSubmit({
      day,
      time,
      endTime,
      title,
      category,
      region,
      description,
      tips,
      spotName,
      spotMapInput,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="travel-card space-y-3.5 border-[var(--theme-primary)]/35 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#2C2A29]">
          {mode === 'add' ? `✨ 新增行程（Day ${day}）` : `✏️ 編輯行程（Day ${day}）`}
        </h3>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#7A7167]">
          <Cloud className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
          {syncMode === 'supabase' ? '即時雲端同步給旅伴' : '本機模式'}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-day`}>
            天數
          </label>
          <select
            id={`${uid}-day`}
            value={day}
            onChange={(e) => handleDayChange(Number(e.target.value))}
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          >
            {days.map((d) => (
              <option key={d.day} value={d.day}>
                Day {d.day} · {d.date} ({d.region})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-time`}>
            開始時間
          </label>
          <input
            id={`${uid}-time`}
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-end-time`}>
            結束時間（選填）
          </label>
          <div className="relative flex items-center">
            <input
              id={`${uid}-end-time`}
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 pr-8 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
            />
            {endTime && (
              <button
                type="button"
                onClick={() => setEndTime('')}
                aria-label="清除結束時間"
                className="absolute right-2 rounded-full p-0.5 text-[#8B8176] hover:bg-[#ECE4D8] hover:text-[#2C2A29] cursor-pointer"
                title="清除結束時間"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-8">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-title`}>
            行程名稱
          </label>
          <input
            id={`${uid}-title`}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：海邊喝椰子水 / 咖啡廳放空"
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-region`}>
            區域（選填）
          </label>
          <input
            id={`${uid}-region`}
            type="text"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            placeholder="例如：Canggu / Ubud"
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      </div>

      <div>
        <div className="mb-1 text-[11px] font-semibold text-[#6E675F]">分類</div>
        <div className="flex flex-wrap gap-1.5">
          {ALL_CATEGORIES.map((cat) => {
            const active = category === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[var(--theme-primary)] text-white'
                    : 'border border-[#E6DDD0] bg-[#FAF7F2] text-[#665F57] hover:bg-white'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'add' && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={spotName}
            onChange={(e) => setSpotName(e.target.value)}
            placeholder="地點名稱（選填，會自動產生 Google Maps 按鈕）"
            className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
          <input
            type="text"
            value={spotMapInput}
            onChange={(e) => setSpotMapInput(e.target.value)}
            placeholder="Google Maps 網址或精準地址（選填）"
            className="rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-desc`}>
          行程內容與備註（選填）
        </label>
        <textarea
          id={`${uid}-desc`}
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="描述活動細節、交通方式或用餐備註..."
          className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs leading-relaxed text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
        />
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-tips`}>
          貼心小提醒（選填）
        </label>
        <textarea
          id={`${uid}-tips`}
          rows={2}
          value={tips}
          onChange={(e) => setTips(e.target.value)}
          placeholder="例如：記得提早預約、防曬防蚊、攜帶現金..."
          className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs leading-relaxed text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
        />
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-[#E2D8C8] bg-white px-4 py-1.5 text-xs font-semibold text-[#6E675F] transition hover:bg-[#FAF7F2] cursor-pointer"
        >
          取消
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-[var(--theme-primary)] px-5 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? '儲存中...' : mode === 'add' ? '加入行程' : '儲存變更'}
        </button>
      </div>
    </form>
  );
}
