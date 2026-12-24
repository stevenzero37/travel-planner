import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  ReceiptText,
  ShieldCheck,
  Ticket,
  Wallet,
} from 'lucide-react';
import type { TripPublicData } from '../../types/trip';
import { useTripSecurity } from '../../context/TripSecurityContext';
import { formatTwd } from '../../lib/utils';
import { getGroupDisplayLabel } from '../../lib/travelerGroups';
import { CopyButton } from '../../components/CopyButton';

export function BudgetView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const { sensitiveData, isUnlocked, openUnlockModal, lock } = useTripSecurity();
  const [catFilter, setCatFilter] = useState<string>('全部');

  const expenses = sensitiveData?.expenses ?? [];

  const filteredExpenses = useMemo(() => {
    if (catFilter === '全部') return expenses;
    return expenses.filter((e) => e.category === catFilter);
  }, [expenses, catFilter]);

  const stats = useMemo(() => {
    const isFlightExpense = (e: (typeof expenses)[number]) =>
      e.category === '交通' && e.title.includes('機票');
    const allTotal = expenses.reduce((sum, e) => sum + e.totalTwd, 0);
    const sharedGroupExpenses = expenses.filter((e) => !isFlightExpense(e));
    const stayAndPlayPerPerson = sharedGroupExpenses.reduce((sum, e) => sum + e.perPersonTwd, 0);
    const flightPerPerson = expenses
      .filter(isFlightExpense)
      .reduce((sum, e) => sum + e.perPersonTwd, 0);
    return { allTotal, stayAndPlayPerPerson, flightPerPerson };
  }, [expenses]);

  if (!isUnlocked || !sensitiveData) {
    return (
      <div className="travel-card mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-[#2C2A29]">夥伴專屬：費用與預訂憑證夾</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6E675F]">
          為保護旅伴隱私，機票訂位代碼、機票號碼、飯店預訂編號、Klook 憑證與拆帳明細皆已透過
          AES-GCM 加密。請輸入夥伴通行碼即可在你的裝置解鎖查閱。
        </p>
        <button
          type="button"
          onClick={openUnlockModal}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[var(--theme-primary)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 cursor-pointer"
        >
          <KeyRound className="h-4 w-4" />
          輸入夥伴通行碼解鎖
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Unlocked status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-800">
        <span className="inline-flex items-center gap-1.5 font-semibold">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          夥伴通行碼已解鎖，所有敏感憑證皆僅在你的瀏覽器本機解密顯示
        </span>
        <button
          type="button"
          onClick={lock}
          className="rounded-full bg-white px-3 py-1 font-semibold text-emerald-700 shadow-2xs hover:bg-emerald-100 cursor-pointer"
        >
          立即重新上鎖
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="travel-card p-5">
          <div className="text-xs font-medium text-[#7A7167]">已記帳總金額（全部項目）</div>
          <div className="font-display mt-1.5 text-2xl font-extrabold text-[#2C2A29]">
            {formatTwd(stats.allTotal)}
          </div>
          <div className="mt-1 text-[11px] text-[#8B8176]">含機票、住宿、Klook 活動與機場接送</div>
        </div>

        <div className="travel-card p-5">
          <div className="text-xs font-medium text-[#7A7167]">住宿 + 體驗 + 接送（均攤參考 / 每人）</div>
          <div className="font-display mt-1.5 text-2xl font-extrabold text-[var(--theme-primary)]">
            {formatTwd(stats.stayAndPlayPerPerson)}
          </div>
          <div className="mt-1 text-[11px] text-[#8B8176]">兩間飯店 + 火山日出 + 泛舟 ATV + 機場接送</div>
        </div>

        <div className="travel-card p-5">
          <div className="text-xs font-medium text-[#7A7167]">機票分攤參考（2 人聯程 / 每人）</div>
          <div className="font-display mt-1.5 text-2xl font-extrabold text-[var(--theme-accent)]">
            {formatTwd(stats.flightPerPerson)}
          </div>
          <div className="mt-1 text-[11px] text-[#8B8176]">含 2027 春季北海道聯程票</div>
        </div>
      </div>

      {/* Voucher Wallet */}
      <section className="travel-card p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#2C2A29]">
          <Ticket className="h-5 w-5 text-[var(--theme-primary)]" />
          預訂憑證快速複製夾
        </h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {Object.entries(sensitiveData.activities).map(([key, act]) => (
            <div key={key} className="rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] p-4">
              <div className="text-xs font-semibold text-[var(--theme-primary)]">{act.date}</div>
              <div className="mt-1 text-sm font-bold text-[#2C2A29]">{act.title}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <CopyButton text={act.bookingId} label={`訂單號 ${act.bookingId}`} compact />
                <CopyButton text={act.voucherNo} label={`憑證號 ${act.voucherNo}`} compact />
              </div>
              {act.freeCancelBefore && (
                <div className="mt-2.5 text-xs font-medium text-amber-800">
                  ⏰ {act.freeCancelBefore}
                </div>
              )}
            </div>
          ))}
          {Object.entries(sensitiveData.transfers ?? {}).map(([key, tf]) => (
            <div key={`tf-${key}`} className="rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] p-4">
              <div className="text-xs font-semibold text-[var(--theme-primary)]">{tf.date} · 機場接送</div>
              <div className="mt-1 text-sm font-bold text-[#2C2A29]">{tf.title}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {tf.platformBookingId && (
                  <CopyButton text={tf.platformBookingId} label={`通路單號 ${tf.platformBookingId}`} compact />
                )}
                {tf.providerBookingId && (
                  <CopyButton text={tf.providerBookingId} label={`供應商號 ${tf.providerBookingId}`} compact />
                )}
                {tf.accountEmail && (
                  <CopyButton text={tf.accountEmail} label={`信箱 ${tf.accountEmail}`} compact />
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Expense Breakdown */}
      <section className="travel-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#2C2A29]">
            <Wallet className="h-5 w-5 text-[var(--theme-primary)]" />
            費用與拆帳明細
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {['全部', '交通', '住宿', '體驗'].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCatFilter(c)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                  catFilter === c
                    ? 'bg-[#2C2A29] text-white'
                    : 'border border-[#E6DDD0] bg-white text-[#665F57] hover:bg-[#FAF7F2]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {filteredExpenses.map((e) => (
            <div
              key={e.id}
              className="rounded-2xl border border-[#EFE8DD] bg-[#FFFDF9] p-4 transition hover:border-[#DFD5C7]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[var(--theme-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--theme-primary)]">
                      {e.category}
                    </span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#5E564E] ring-1 ring-[#E6DDD0]">
                      {e.groupId
                        ? getGroupDisplayLabel(trip.travelerGroups, e.groupId)
                        : e.title.includes('機票')
                          ? '個別組別'
                          : '全團均攤'}
                    </span>
                    {e.date && <span className="font-display text-xs text-[#7A7167]">{e.date}</span>}
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                      {e.paidBy}
                    </span>
                    {e.settledNote && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" /> {e.settledNote}
                      </span>
                    )}
                    {e.cardUsed && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F5EFE6] px-2 py-0.5 text-[11px] text-[#6E675F]">
                        <CreditCard className="h-3 w-3" /> {e.cardUsed}
                      </span>
                    )}
                  </div>
                  <div className="mt-2 text-sm font-bold text-[#2C2A29]">{e.title}</div>
                  {e.detail && <div className="mt-0.5 text-xs text-[#6E675F]">{e.detail}</div>}
                  {e.remark && (
                    <div className="mt-1.5 inline-flex items-start gap-1 text-xs text-[#7A7167]">
                      <ReceiptText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>{e.remark}</span>
                    </div>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="font-display text-base font-extrabold text-[#2C2A29]">
                    {formatTwd(e.totalTwd)}
                  </div>
                  <div className="font-display text-xs font-semibold text-[var(--theme-primary)]">
                    每人 {formatTwd(e.perPersonTwd)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sensitiveData.expenseNote && (
          <p className="mt-4 rounded-xl bg-[#FAF7F2] px-3.5 py-2.5 text-xs leading-relaxed text-[#6E675F]">
            💡 {sensitiveData.expenseNote}
          </p>
        )}
      </section>
    </div>
  );
}
