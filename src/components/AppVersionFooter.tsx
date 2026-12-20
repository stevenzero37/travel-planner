import { APP_VERSION_INFO } from '../lib/version';

export function AppVersionFooter() {
  return (
    <footer
      data-testid="app-version"
      className="mt-10 border-t border-[#ECE4D8]/80 pt-4 text-center text-[11px] text-[#9A9084]"
    >
      <span className="font-display font-medium">
        WanderNote {APP_VERSION_INFO.label}
      </span>
      {APP_VERSION_INFO.buildTime && (
        <span className="ml-1.5">· 更新於 {APP_VERSION_INFO.buildTime}</span>
      )}
    </footer>
  );
}
