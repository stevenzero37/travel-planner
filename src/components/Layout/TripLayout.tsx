import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useParams } from 'react-router-dom';
import {
  BedDouble,
  CalendarDays,
  ChevronDown,
  Compass,
  FileCheck2,
  Globe2,
  Lock,
  Luggage,
  Search,
  Unlock,
  Wallet,
  Clock,
  Plug,
  Coins,
} from 'lucide-react';
import { getTripById, TRIPS } from '../../data/trips';
import { getTheme } from '../../styles/themes';
import { TripSecurityProvider, useTripSecurity } from '../../context/TripSecurityContext';
import { TripEditsProvider, useTripEdits } from '../../context/TripEditsContext';
import { PasscodeModal } from '../PasscodeModal';
import { SearchModal } from '../SearchModal';
import { AppVersionFooter } from '../AppVersionFooter';

function TripShell() {
  const { effectiveTrip: trip } = useTripEdits();
  const { isUnlocked, hasEncryptedData, openUnlockModal, lock } = useTripSecurity();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const theme = getTheme(trip.summary.theme);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-primary', theme.primary);
    root.style.setProperty('--theme-primary-soft', theme.primarySoft);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-accent-soft', theme.accentSoft);
    root.style.setProperty('--theme-sand', theme.sand);
    document.title = `${trip.summary.title}｜WanderNote`;
  }, [theme, trip.summary.title]);

  const base = `/trip/${trip.summary.id}`;
  const navItems = [
    { to: base, label: '行程', icon: CalendarDays, end: true },
    { to: `${base}/stay`, label: '住行', icon: BedDouble, end: false },
    { to: `${base}/prep`, label: '攻略', icon: FileCheck2, end: false },
    { to: `${base}/explore`, label: '探索', icon: Compass, end: false },
    { to: `${base}/packing`, label: '行李', icon: Luggage, end: false },
    { to: `${base}/budget`, label: '費用', icon: Wallet, end: false },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-12">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-[#ECE4D8]/80 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              to="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--theme-primary)] text-white shadow-xs transition hover:opacity-90"
              title="回到所有旅程"
            >
              <Globe2 className="h-5 w-5" />
            </Link>

            {/* Trip Switcher */}
            <div className="relative min-w-0">
              <button
                type="button"
                onClick={() => setSwitcherOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left transition hover:bg-[#EFE8DD]/70 cursor-pointer"
              >
                <span className="text-lg leading-none">{trip.summary.coverEmoji}</span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="truncate text-sm font-bold text-[#2C2A29]">{trip.summary.title}</span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#7A7167]" />
                  </div>
                  <div className="font-display text-[11px] font-medium text-[#7A7167]">{trip.summary.dateRange}</div>
                </div>
              </button>

              {switcherOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setSwitcherOpen(false)} />
                  <div className="absolute top-full left-0 z-40 mt-2 w-72 rounded-2xl border border-[#ECE4D8] bg-[#FFFDF9] p-2 shadow-xl">
                    <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wider text-[#8C8277] uppercase">
                      切換旅程 / 國家
                    </div>
                    {TRIPS.map((t) => {
                      const active = t.summary.id === trip.summary.id;
                      const ready = Boolean(t.publicData);
                      return (
                        <button
                          key={t.summary.id}
                          type="button"
                          onClick={() => {
                            setSwitcherOpen(false);
                            if (ready) {
                              navigate(`/trip/${t.summary.id}`);
                            } else {
                              navigate('/');
                            }
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                            active ? 'bg-[var(--theme-primary-soft)]' : 'hover:bg-[#F5EFE6]'
                          }`}
                        >
                          <span className="text-xl">{t.summary.coverEmoji}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-semibold text-[#2C2A29]">{t.summary.country} · {t.summary.title}</span>
                            </div>
                            <div className="text-xs text-[#7A7167]">{t.summary.dateRange}</div>
                          </div>
                          {!ready && (
                            <span className="shrink-0 rounded-full bg-[#EFE8DD] px-2 py-0.5 text-[10px] font-medium text-[#7A7167]">
                              預告
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <div className="mt-1 border-t border-[#EFE8DD] pt-1">
                      <Link
                        to="/"
                        onClick={() => setSwitcherOpen(false)}
                        className="block rounded-xl px-2.5 py-2 text-center text-xs font-medium text-[var(--theme-primary)] hover:bg-[#F5EFE6]"
                      >
                        檢視所有旅程總覽 →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#5B534A] shadow-2xs transition hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)] cursor-pointer"
              aria-label="搜尋旅途資料"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">快速搜尋</span>
            </button>

            {hasEncryptedData && (
              <button
                type="button"
                onClick={isUnlocked ? lock : openUnlockModal}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  isUnlocked
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-[var(--theme-primary)] text-white shadow-xs hover:opacity-95'
                }`}
                title={isUnlocked ? '點擊重新上鎖敏感資訊' : '輸入夥伴通行碼解鎖訂位與拆帳'}
              >
                {isUnlocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                <span>{isUnlocked ? '已解鎖' : '夥伴解鎖'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Compact Postcard Banner */}
      <div className="mx-auto max-w-5xl px-4 pt-5">
        <div
          className="relative overflow-hidden rounded-3xl p-5 text-white shadow-sm sm:p-6"
          style={{ background: theme.heroGradient }}
        >
          <div className="pointer-events-none absolute -top-10 -right-10 h-44 w-44 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-12 left-1/3 h-36 w-36 rounded-full bg-amber-200/15 blur-2xl" />

          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/90">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 backdrop-blur-xs">
                  {trip.summary.country} · {trip.summary.destination}
                </span>
                <span className="font-display rounded-full bg-black/15 px-2.5 py-0.5">
                  {trip.summary.daysCount} 天 {trip.summary.nightsCount} 夜
                </span>
              </div>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                {trip.summary.coverEmoji} {trip.summary.title}
              </h1>
              <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/90 sm:text-sm">
                {trip.summary.tagline}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px] text-white/95 sm:justify-end">
              {trip.summary.timezone && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-xs">
                  <Clock className="h-3 w-3" /> {trip.summary.timezone}
                </span>
              )}
              {trip.summary.voltage && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-xs">
                  <Plug className="h-3 w-3" /> {trip.summary.voltage}
                </span>
              )}
              {trip.summary.currencyQuickTip && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 backdrop-blur-xs">
                  <Coins className="h-3 w-3" /> {trip.summary.currencyQuickTip}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Pill Navigation */}
        <nav className="mt-5 hidden items-center gap-1.5 rounded-2xl border border-[#ECE4D8] bg-white p-1.5 shadow-2xs md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[var(--theme-primary)] text-white shadow-xs'
                      : 'text-[#665F57] hover:bg-[#F5EFE6] hover:text-[#2C2A29]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Page Content */}
        <main className="mt-5">
          <Outlet context={{ trip }} />
        </main>

        <AppVersionFooter />
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-[#E8DFD1] bg-[#FFFDF9]/95 px-2 pt-2 backdrop-blur-md md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-6 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-medium transition ${
                    isActive ? 'text-[var(--theme-primary)] font-bold' : 'text-[#847A70]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={`flex h-7 w-10 items-center justify-center rounded-full transition ${
                        isActive ? 'bg-[var(--theme-primary-soft)]' : ''
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </div>
      </nav>

      <PasscodeModal />
      <SearchModal trip={trip} isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}

export function TripLayout() {
  const { tripId } = useParams();
  const registered = getTripById(tripId);

  if (!registered || !registered.publicData) {
    return (
      <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center p-6 text-center">
        <div className="text-5xl">🗺️</div>
        <h1 className="mt-4 text-xl font-bold text-[#2C2A29]">找不到這趟旅程</h1>
        <p className="mt-2 text-sm text-[#6E675F]">這趟旅程可能還在籌備中，先回到旅程總覽看看吧！</p>
        <Link
          to="/"
          className="mt-6 rounded-full bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white"
        >
          回到旅程總覽
        </Link>
      </div>
    );
  }

  return (
    <TripSecurityProvider tripId={registered.summary.id} encrypted={registered.encryptedSensitive}>
      <TripEditsProvider baseTrip={registered.publicData}>
        <TripShell />
      </TripEditsProvider>
    </TripSecurityProvider>
  );
}
