import { Sparkles } from 'lucide-react';
import { APP_VERSION_INFO } from '../lib/version';
import { useAppUpdate } from '../context/AppUpdateContext';

export function AppVersionFooter() {
  const { hasPendingUpdate, openChangelog } = useAppUpdate();

  return (
    <footer
      data-testid="app-version"
      className="mt-10 flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 border-t border-[#ECE4D8]/80 pt-4 text-center text-[11px] text-[#9A9084]"
    >
      <span className="font-display font-medium">
        WanderNote {APP_VERSION_INFO.label}
      </span>
      {APP_VERSION_INFO.buildTime && <span>· 更新於 {APP_VERSION_INFO.buildTime}</span>}
      <button
        type="button"
        onClick={openChangelog}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
          hasPendingUpdate
            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
            : 'border border-[#E4DACB] bg-white/80 text-[#6E675F] hover:border-[var(--theme-primary,#0F766E)] hover:text-[var(--theme-primary,#0F766E)]'
        }`}
      >
        <Sparkles className="h-3 w-3" />
        {hasPendingUpdate ? '發現新版本！點此更新' : '更新日誌'}
      </button>
    </footer>
  );
}
