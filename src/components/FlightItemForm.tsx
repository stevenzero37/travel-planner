import React, { useId, useState } from 'react';
import { Cloud, ShieldAlert } from 'lucide-react';
import type { TravelerGroup } from '../types/trip';
import type { FlightMutationInput } from '../context/TripEditsContext';

interface FlightItemFormProps {
  mode: 'add' | 'edit';
  groups: TravelerGroup[];
  initialValues?: Partial<FlightMutationInput>;
  syncMode: 'supabase' | 'local';
  isSubmitting: boolean;
  onSubmit: (values: FlightMutationInput) => Promise<void>;
  onCancel: () => void;
}

const CUSTOM_GROUP_OPTION = '__custom__';

export function FlightItemForm({
  mode,
  groups,
  initialValues,
  syncMode,
  isSubmitting,
  onSubmit,
  onCancel,
}: FlightItemFormProps) {
  const uid = useId();
  const initialHasCustomLabel = Boolean(!initialValues?.groupId && initialValues?.groupLabel);
  const defaultGroupSelect = initialHasCustomLabel
    ? CUSTOM_GROUP_OPTION
    : initialValues?.groupId ?? groups[0]?.id ?? '';

  const [direction, setDirection] = useState<'outbound' | 'return'>(
    initialValues?.direction ?? 'outbound',
  );
  const [groupSelect, setGroupSelect] = useState<string>(defaultGroupSelect);
  const [customGroupLabel, setCustomGroupLabel] = useState<string>(initialValues?.groupLabel ?? '');
  const [date, setDate] = useState<string>(
    initialValues?.date ?? (direction === 'outbound' ? '2026/12/30 (三)' : '2027/01/05 (二)'),
  );
  const [airline, setAirline] = useState<string>(initialValues?.airline ?? '');
  const [flightNo, setFlightNo] = useState<string>(initialValues?.flightNo ?? '');
  const [fromCode, setFromCode] = useState<string>(
    initialValues?.fromCode ?? (direction === 'outbound' ? 'TPE' : 'DPS'),
  );
  const [fromCity, setFromCity] = useState<string>(
    initialValues?.fromCity ?? (direction === 'outbound' ? '桃園' : '峇里島'),
  );
  const [fromTime, setFromTime] = useState<string>(initialValues?.fromTime ?? '10:00');
  const [fromTerminal, setFromTerminal] = useState<string>(initialValues?.fromTerminal ?? '');
  const [toCode, setToCode] = useState<string>(
    initialValues?.toCode ?? (direction === 'outbound' ? 'DPS' : 'TPE'),
  );
  const [toCity, setToCity] = useState<string>(
    initialValues?.toCity ?? (direction === 'outbound' ? '峇里島' : '桃園'),
  );
  const [toTime, setToTime] = useState<string>(initialValues?.toTime ?? '15:30');
  const [toTerminal, setToTerminal] = useState<string>(initialValues?.toTerminal ?? '');
  const [cabin, setCabin] = useState<string>(initialValues?.cabin ?? '經濟艙');
  const [baggage, setBaggage] = useState<string>(initialValues?.baggage ?? '託運 1 件 23kg');
  const [aircraft, setAircraft] = useState<string>(initialValues?.aircraft ?? '');

  const handleDirectionChange = (next: 'outbound' | 'return') => {
    setDirection(next);
    if (mode === 'add') {
      if (next === 'outbound' && fromCode === 'DPS' && toCode === 'TPE') {
        setFromCode('TPE');
        setFromCity('桃園');
        setToCode('DPS');
        setToCity('峇里島');
      } else if (next === 'return' && fromCode === 'TPE' && toCode === 'DPS') {
        setFromCode('DPS');
        setFromCity('峇里島');
        setToCode('TPE');
        setToCity('桃園');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!airline.trim() || !flightNo.trim() || !fromTime.trim() || !toTime.trim()) return;
    const isCustom = groupSelect === CUSTOM_GROUP_OPTION;
    await onSubmit({
      direction,
      date,
      airline,
      flightNo,
      fromCode,
      fromCity,
      fromTime,
      fromTerminal: fromTerminal || undefined,
      toCode,
      toCity,
      toTime,
      toTerminal: toTerminal || undefined,
      cabin,
      baggage,
      aircraft: aircraft || undefined,
      groupId: !isCustom && groupSelect ? groupSelect : undefined,
      groupLabel: isCustom ? customGroupLabel || undefined : undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="travel-card space-y-3.5 border-[var(--theme-primary)]/35 p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-[#2C2A29]">
          {mode === 'add' ? '✈️ 新增旅伴航班' : `✏️ 編輯航班 ${initialValues?.flightNo ?? ''}`}
        </h3>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#7A7167]">
          <Cloud className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
          {syncMode === 'supabase' ? '即時雲端同步給旅伴' : '本機模式'}
        </span>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-dir`}>
            航程方向
          </label>
          <select
            id={`${uid}-dir`}
            value={direction}
            onChange={(e) => handleDirectionChange(e.target.value as 'outbound' | 'return')}
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          >
            <option value="outbound">去程航班</option>
            <option value="return">回程航班</option>
          </select>
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-group`}>
            旅伴組別
          </label>
          <select
            id={`${uid}-group`}
            value={groupSelect}
            onChange={(e) => setGroupSelect(e.target.value)}
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          >
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.emoji ? `${g.emoji} ` : ''}
                {g.name}
              </option>
            ))}
            <option value={CUSTOM_GROUP_OPTION}>＋ 自訂新旅伴組別</option>
            <option value="">全團共用</option>
          </select>
        </div>

        <div className="sm:col-span-4">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-date`}>
            日期
          </label>
          <input
            id={`${uid}-date`}
            type="text"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            placeholder="例如：2026/12/30 (三)"
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      </div>

      {groupSelect === CUSTOM_GROUP_OPTION && (
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-custom-group`}>
            自訂旅伴組別名稱
          </label>
          <input
            id={`${uid}-custom-group`}
            type="text"
            value={customGroupLabel}
            onChange={(e) => setCustomGroupLabel(e.target.value)}
            placeholder="例如：Ken & Mia"
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-12">
        <div className="sm:col-span-6">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-airline`}>
            航空公司
          </label>
          <input
            id={`${uid}-airline`}
            type="text"
            value={airline}
            onChange={(e) => setAirline(e.target.value)}
            placeholder="例如：長榮航空 EVA Air"
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-fno`}>
            班機編號
          </label>
          <input
            id={`${uid}-fno`}
            type="text"
            value={flightNo}
            onChange={(e) => setFlightNo(e.target.value)}
            placeholder="例如：BR255"
            required
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs uppercase text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>

        <div className="sm:col-span-3">
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-aircraft`}>
            機型（選填）
          </label>
          <input
            id={`${uid}-aircraft`}
            type="text"
            value={aircraft}
            onChange={(e) => setAircraft(e.target.value)}
            placeholder="例如：A330-300"
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      </div>

      {/* Departure / Arrival */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] p-3">
          <div className="text-[11px] font-bold text-[#5F5850]">出發資訊</div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              aria-label="出發機場代碼"
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value)}
              placeholder="代碼 TPE"
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs uppercase text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
            <input
              type="text"
              aria-label="出發城市"
              value={fromCity}
              onChange={(e) => setFromCity(e.target.value)}
              placeholder="城市 桃園"
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
            <input
              type="time"
              aria-label="出發時間"
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
          </div>
          <input
            type="text"
            aria-label="出發航廈"
            value={fromTerminal}
            onChange={(e) => setFromTerminal(e.target.value)}
            placeholder="出發航廈（選填，例如 T2 第二航廈）"
            className="w-full rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
          />
        </div>

        <div className="space-y-2 rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] p-3">
          <div className="text-[11px] font-bold text-[#5F5850]">抵達資訊</div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              aria-label="抵達機場代碼"
              value={toCode}
              onChange={(e) => setToCode(e.target.value)}
              placeholder="代碼 DPS"
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs uppercase text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
            <input
              type="text"
              aria-label="抵達城市"
              value={toCity}
              onChange={(e) => setToCity(e.target.value)}
              placeholder="城市 峇里島"
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
            <input
              type="time"
              aria-label="抵達時間"
              value={toTime}
              onChange={(e) => setToTime(e.target.value)}
              required
              className="rounded-xl border border-[#E2D8C8] bg-white px-2 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
            />
          </div>
          <input
            type="text"
            aria-label="抵達航廈"
            value={toTerminal}
            onChange={(e) => setToTerminal(e.target.value)}
            placeholder="抵達航廈（選填，例如 國際航廈）"
            className="w-full rounded-xl border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)]"
          />
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-cabin`}>
            艙等
          </label>
          <input
            id={`${uid}-cabin`}
            type="text"
            value={cabin}
            onChange={(e) => setCabin(e.target.value)}
            placeholder="例如：經濟艙"
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-[#6E675F]" htmlFor={`${uid}-baggage`}>
            託運行李額度
          </label>
          <input
            id={`${uid}-baggage`}
            type="text"
            value={baggage}
            onChange={(e) => setBaggage(e.target.value)}
            placeholder="例如：託運 1 件 23kg"
            className="w-full rounded-xl border border-[#E2D8C8] bg-[#FAF7F2] px-3 py-2 text-xs text-[#2C2A29] outline-none focus:border-[var(--theme-primary)] focus:bg-white"
          />
        </div>
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-amber-50/75 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>此表單僅同步公開航班資訊；訂位代碼與機票號碼屬敏感個資，請透過加密檔（sensitive.enc.json）管理。</span>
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
          {isSubmitting ? '儲存中...' : mode === 'add' ? '加入航班' : '儲存變更'}
        </button>
      </div>
    </form>
  );
}
