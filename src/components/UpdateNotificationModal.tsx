import { CheckCircle2, RefreshCw, Sparkles, X } from 'lucide-react';
import type { ReleaseNote, UpdateModalMode } from '../context/AppUpdateContext';
import { APP_VERSION_INFO } from '../lib/version';

interface UpdateNotificationModalProps {
  mode: UpdateModalMode;
  notes: ReleaseNote[];
  isUpdating: boolean;
  isChecking: boolean;
  checkMessage: string | null;
  onApplyUpdate: () => Promise<void>;
  onCheckUpdates: () => Promise<void>;
  onClose: () => void;
}

export function UpdateNotificationModal({
  mode,
  notes,
  isUpdating,
  isChecking,
  checkMessage,
  onApplyUpdate,
  onCheckUpdates,
  onClose,
}: UpdateNotificationModalProps) {
  if (!mode) return null;

  const latestNote = notes[0];
  const currentNote =
    notes.find((n) => n.version === APP_VERSION_INFO.version) ?? latestNote;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="update-modal-title"
        className="relative flex max-h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#ECE4D8] bg-[#FFFDF9] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-[#7A7167] transition hover:bg-[#F3EDE3] cursor-pointer"
          aria-label="關閉更新視窗"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header */}
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--theme-primary-soft,#E6F4F1)] text-[var(--theme-primary,#0F766E)]">
          <Sparkles className="h-5 w-5" />
        </div>

        {mode === 'update-available' && latestNote && (
          <>
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              🎉 發現新版本 v{latestNote.version}
              {latestNote.date && <span className="font-normal text-emerald-600">· {latestNote.date}</span>}
            </div>
            <h2 id="update-modal-title" className="mt-2 text-lg font-bold text-[#2C2A29]">
              {latestNote.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E675F]">
              最新版本已準備就緒，以下為本次更新內容：
            </p>

            <ul className="mt-4 space-y-2 overflow-y-auto rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#3F3A35]">
              {latestNote.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--theme-primary,#0F766E)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#E2D8C8] bg-white px-4 py-2 text-xs font-semibold text-[#6E675F] transition hover:bg-[#FAF7F2] cursor-pointer"
              >
                稍後再說
              </button>
              <button
                type="button"
                onClick={onApplyUpdate}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary,#0F766E)] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isUpdating ? 'animate-spin' : ''}`} />
                {isUpdating ? '更新中...' : '立即更新並重載'}
              </button>
            </div>
          </>
        )}

        {mode === 'whats-new' && currentNote && (
          <>
            <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--theme-primary-soft,#E6F4F1)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--theme-primary,#0F766E)]">
              ✨ 已更新至 v{APP_VERSION_INFO.version}
              {currentNote.date && <span className="font-normal opacity-80">· {currentNote.date}</span>}
            </div>
            <h2 id="update-modal-title" className="mt-2 text-lg font-bold text-[#2C2A29]">
              {currentNote.title}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#6E675F]">
              WanderNote 已完成更新，來看看這次新增與改善了哪些功能：
            </p>

            <ul className="mt-4 space-y-2 overflow-y-auto rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] p-4 text-xs leading-relaxed text-[#3F3A35]">
              {currentNote.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--theme-primary,#0F766E)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--theme-primary,#0F766E)] px-6 py-2 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </>
        )}

        {mode === 'changelog' && (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="update-modal-title" className="text-lg font-bold text-[#2C2A29]">
                版本更新紀錄
              </h2>
              <span className="font-display rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5F5850]">
                {APP_VERSION_INFO.label}
              </span>
            </div>
            {APP_VERSION_INFO.buildTime && (
              <p className="mt-0.5 text-[11px] text-[#8B8176]">
                目前建置時間：{APP_VERSION_INFO.buildTime}
              </p>
            )}

            <div className="mt-4 space-y-3 overflow-y-auto pr-1">
              {notes.map((entry) => {
                const isCurrent = entry.version === APP_VERSION_INFO.version;
                return (
                  <div
                    key={entry.version}
                    className="rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display text-xs font-extrabold text-[#2C2A29]">
                          v{entry.version}
                        </span>
                        {isCurrent && (
                          <span className="rounded-full bg-[var(--theme-primary-soft,#E6F4F1)] px-2 py-0.5 text-[10px] font-bold text-[var(--theme-primary,#0F766E)]">
                            目前版本
                          </span>
                        )}
                      </div>
                      <span className="font-display text-[11px] text-[#8B8176]">{entry.date}</span>
                    </div>
                    <div className="mt-1 text-xs font-bold text-[#3F3A35]">{entry.title}</div>
                    <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#5F5850]">
                      {entry.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-primary,#0F766E)]" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {checkMessage && (
              <p className="mt-3 rounded-xl bg-[#F5EFE6] px-3 py-2 text-center text-xs font-medium text-[#5F5850]">
                {checkMessage}
              </p>
            )}

            <div className="mt-4 flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={onCheckUpdates}
                disabled={isChecking}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E2D8C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#5F5850] transition hover:border-[var(--theme-primary,#0F766E)] hover:text-[var(--theme-primary,#0F766E)] disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isChecking ? 'animate-spin' : ''}`} />
                {isChecking ? '檢查中...' : '檢查更新'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#2C2A29] px-5 py-2 text-xs font-semibold text-white transition hover:opacity-90 cursor-pointer"
              >
                關閉
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
