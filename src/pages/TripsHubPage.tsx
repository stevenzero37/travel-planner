import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Compass,
  Globe2,
  Luggage,
  MapPin,
  Share2,
  Sparkles,
  FileCheck2,
} from 'lucide-react';
import { TRIPS } from '../data/trips';
import { getTheme } from '../styles/themes';
import { copyToClipboard } from '../lib/utils';
import { AppVersionFooter } from '../components/AppVersionFooter';

export function TripsHubPage() {
  const [sharedId, setSharedId] = useState<string | null>(null);
  const activeTrips = TRIPS.filter((t) => Boolean(t.publicData));
  const upcomingTrips = TRIPS.filter((t) => !t.publicData);

  const handleShare = async (tripId: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/trip/${tripId}`;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setSharedId(tripId);
      setTimeout(() => setSharedId(null), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16">
      {/* Soft Editorial Header */}
      <header className="border-b border-[#ECE4D8] bg-[#FFFDF9]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0F766E] text-white shadow-xs">
              <Globe2 className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-base font-extrabold tracking-tight text-[#2C2A29]">
                WanderNote
              </div>
              <div className="text-[11px] text-[#7A7167]">輕鬆查詢・夥伴共享旅遊隨身手冊</div>
            </div>
          </div>
          <span className="rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1 text-xs font-medium text-[#6B635B]">
            支援加入手機主畫面 (PWA)
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-8">
        {/* Intro */}
        <section className="mb-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E6F4F1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
            <Sparkles className="h-3.5 w-3.5" />
            多國家擴充旅遊平台
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#2C2A29] sm:text-4xl">
            出發前與旅途中的小事，
            <span className="text-[#0F766E]">打開就查得到。</span>
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#6E675F] sm:text-base">
            把行程時間軸、機票住宿、入境簽證、在地小提醒、美食探索與個人行李清單整理成好讀的旅行手帳，一鍵分享給同行旅伴。
          </p>
        </section>

        {/* Active Trips */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-wider text-[#6E675F] uppercase">
              即將出發的旅程
            </h2>
          </div>

          <div className="grid gap-6">
            {activeTrips.map((trip) => {
              const { summary } = trip;
              const theme = getTheme(summary.theme);
              return (
                <div
                  key={summary.id}
                  className="overflow-hidden rounded-3xl border border-[#ECE4D8] bg-white shadow-sm transition hover:shadow-md"
                >
                  <div
                    className="relative p-6 text-white sm:p-8"
                    style={{ background: theme.heroGradient }}
                  >
                    <div className="pointer-events-none absolute -top-12 -right-12 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                          <span className="rounded-full bg-white/20 px-3 py-1 backdrop-blur-xs">
                            {summary.country} · {summary.countryEn}
                          </span>
                          <span className="font-display rounded-full bg-black/15 px-3 py-1">
                            {summary.dateRange}
                          </span>
                          <span className="rounded-full bg-amber-300/25 px-2.5 py-1 text-amber-50">
                            {summary.daysCount} 天 {summary.nightsCount} 夜
                          </span>
                        </div>
                        <h3 className="mt-3.5 text-2xl font-bold sm:text-3xl">
                          {summary.coverEmoji} {summary.title}
                        </h3>
                        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/90">
                          {summary.tagline}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-white/90">
                          <MapPin className="h-3.5 w-3.5" />
                          {summary.regions.map((r) => (
                            <span key={r} className="rounded-full bg-white/15 px-2.5 py-0.5">
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleShare(summary.id)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/30 cursor-pointer"
                        >
                          {sharedId === summary.id ? (
                            <>
                              <Check className="h-4 w-4" /> 已複製旅程網址
                            </>
                          ) : (
                            <>
                              <Share2 className="h-4 w-4" /> 分享給旅伴
                            </>
                          )}
                        </button>
                        <Link
                          to={`/trip/${summary.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#0F766E] shadow-sm transition hover:bg-[#FAF7F2]"
                        >
                          進入行程手冊
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Quick Jump Row */}
                  <div className="grid grid-cols-2 divide-x divide-y divide-[#F1EAE0] sm:grid-cols-4 sm:divide-y-0">
                    <Link
                      to={`/trip/${summary.id}`}
                      className="flex items-center gap-3 p-4 transition hover:bg-[#FAF7F2]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E6F4F1] text-[#0F766E]">
                        <CalendarDays className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#2C2A29]">7 天行程時間軸</div>
                        <div className="text-[11px] text-[#7A7167]">Canggu ➔ Ubud</div>
                      </div>
                    </Link>

                    <Link
                      to={`/trip/${summary.id}/prep`}
                      className="flex items-center gap-3 p-4 transition hover:bg-[#FAF7F2]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FDF0EB] text-[#E76F51]">
                        <FileCheck2 className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#2C2A29]">簽證與注意事項</div>
                        <div className="text-[11px] text-[#7A7167]">入境 3 步驟 & 叮嚀</div>
                      </div>
                    </Link>

                    <Link
                      to={`/trip/${summary.id}/explore`}
                      className="flex items-center gap-3 p-4 transition hover:bg-[#FAF7F2]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                        <Compass className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#2C2A29]">美食與景點導航</div>
                        <div className="text-[11px] text-[#7A7167]">一鍵開 Google Maps</div>
                      </div>
                    </Link>

                    <Link
                      to={`/trip/${summary.id}/packing`}
                      className="flex items-center gap-3 p-4 transition hover:bg-[#FAF7F2]"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                        <Luggage className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#2C2A29]">互動行李清單</div>
                        <div className="text-[11px] text-[#7A7167]">各自手機紀錄進度</div>
                      </div>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Future Trips / Extensibility Showcase */}
        <section className="mt-12">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-wider text-[#6E675F] uppercase">
              下一趟旅程擴充區（Coming Soon）
            </h2>
            <span className="text-xs text-[#8A8075]">新增國家只需一份資料檔即可上線</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {upcomingTrips.map((trip) => {
              const { summary } = trip;
              const theme = getTheme(summary.theme);
              return (
                <div
                  key={summary.id}
                  className="travel-card relative overflow-hidden p-5 opacity-95"
                >
                  <div
                    className="absolute top-0 right-0 left-0 h-1.5"
                    style={{ background: theme.heroGradient }}
                  />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{summary.coverEmoji}</span>
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{ backgroundColor: theme.badgeBg, color: theme.badgeText }}
                        >
                          {summary.country} · {theme.label}
                        </span>
                      </div>
                      <h3 className="mt-2.5 text-lg font-bold text-[#2C2A29]">{summary.title}</h3>
                      <p className="font-display mt-0.5 text-xs font-medium text-[#7A7167]">
                        {summary.dateRange} · {summary.destination}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium text-[#7A7167]">
                      規劃中
                    </span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#6E675F]">{summary.tagline}</p>
                </div>
              );
            })}
          </div>
        </section>

        <AppVersionFooter />
      </main>
    </div>
  );
}
