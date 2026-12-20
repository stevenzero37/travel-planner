import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { useTripSecurity } from '../context/TripSecurityContext';

export function PasscodeModal() {
  const { isModalOpen, closeUnlockModal, unlock } = useTripSecurity();
  const [passcode, setPasscode] = useState('');
  const [remember, setRemember] = useState(true);
  const [showText, setShowText] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('請輸入夥伴通行碼');
      return;
    }
    setLoading(true);
    setError('');
    const ok = await unlock(passcode, remember);
    setLoading(false);
    if (!ok) {
      setError('通行碼不正確，請向同行旅伴確認後再試一次');
    } else {
      setPasscode('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      onClick={closeUnlockModal}
    >
      <div
        className="relative w-full max-w-sm rounded-3xl border border-[#ECE4D8] bg-[#FFFDF9] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeUnlockModal}
          className="absolute top-4 right-4 rounded-full p-2 text-[#7A7167] hover:bg-[#F3EDE3] cursor-pointer"
          aria-label="關閉"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]">
          <KeyRound className="h-6 w-6" />
        </div>

        <h2 className="text-lg font-bold text-[#2C2A29]">夥伴專屬通行碼</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#6E675F]">
          輸入通行碼即可在你的裝置解鎖檢視機票訂位碼、住宿預訂編號、Klook 憑證與拆帳明細，並開啟行程與探索清單的新增、編輯與刪除權限。
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="relative">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#9B9186]" />
            <input
              type={showText ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                setError('');
              }}
              placeholder="請輸入通行碼"
              autoFocus
              className="w-full rounded-2xl border border-[#E2D8C8] bg-white py-3 pr-11 pl-10 text-sm text-[#2C2A29] outline-none transition focus:border-[var(--theme-primary)] focus:ring-2 focus:ring-[var(--theme-primary)]/15"
            />
            <button
              type="button"
              onClick={() => setShowText((v) => !v)}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-[#8A8075] hover:bg-[#F5EFE6] cursor-pointer"
              aria-label={showText ? '隱藏密碼' : '顯示密碼'}
            >
              {showText ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">{error}</p>}

          <label className="flex items-center gap-2 text-xs text-[#6E675F] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-[#D4C9B8] accent-[var(--theme-primary)]"
            />
            在這台裝置記住解鎖狀態（隨時可點右上角重新上鎖）
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--theme-primary)] py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            {loading ? '解密中...' : '解鎖夥伴資訊'}
          </button>
        </form>
      </div>
    </div>
  );
}
