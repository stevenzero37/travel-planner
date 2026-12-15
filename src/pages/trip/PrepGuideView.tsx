import { useEffect, useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileCheck2,
  Languages,
  MessageSquareHeart,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react';
import type { LocalPhrase, TripPublicData } from '../../types/trip';
import { useLocalStorageState } from '../../lib/storage';
import {
  buildGoogleTranslateUrl,
  isSpeechSynthesisSupported,
  speakPhrase,
  stopSpeaking,
} from '../../lib/speech';

export function PrepGuideView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const [checkedNotices, setCheckedNotices] = useLocalStorageState<Record<string, boolean>>(
    `wandernote:notices:${trip.summary.id}`,
    {},
  );
  const [checkedDocs, setCheckedDocs] = useLocalStorageState<Record<string, boolean>>(
    `wandernote:entrydocs:${trip.summary.id}`,
    {},
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('全部');
  const [onlyImportant, setOnlyImportant] = useState(false);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [speechHint, setSpeechHint] = useState<string | null>(null);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const categories = useMemo(
    () => ['全部', ...Array.from(new Set(trip.notices.map((n) => n.category)))],
    [trip.notices],
  );

  const filteredNotices = useMemo(() => {
    return trip.notices.filter((n) => {
      if (selectedCategory !== '全部' && n.category !== selectedCategory) return false;
      if (onlyImportant && !n.important) return false;
      return true;
    });
  }, [trip.notices, selectedCategory, onlyImportant]);

  const checkedCount = trip.notices.filter((n) => checkedNotices[n.id]).length;

  const toggleNotice = (id: string) => {
    setCheckedNotices((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleDoc = (doc: string) => {
    setCheckedDocs((prev) => ({ ...prev, [doc]: !prev[doc] }));
  };

  const handlePlayPhrase = (phrase: LocalPhrase, slow = false) => {
    const key = `${phrase.phrase}:${slow ? 'slow' : 'normal'}`;
    if (speakingKey === key) {
      stopSpeaking();
      setSpeakingKey(null);
      return;
    }

    setSpeechHint(null);
    const ok = speakPhrase(phrase.phrase, phrase.lang ?? 'id-ID', {
      rate: slow ? 0.68 : 0.92,
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey((curr) => (curr === key ? null : curr)),
      onError: () => {
        setSpeakingKey(null);
        setSpeechHint('你的裝置目前無法使用內建語音，建議直接點擊右側「Google 翻譯」收聽發音。');
      },
    });

    if (!ok) {
      setSpeechHint('此瀏覽器不支援內建語音合成，可直接點擊「Google 翻譯」聽標準發音。');
    }
  };

  return (
    <div className="space-y-8">
      {/* Entry & Visa 3 Steps */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
            <FileCheck2 className="h-5 w-5 text-[var(--theme-primary)]" />
            入境簽證三步驟懶人包
          </h2>
          <span className="text-xs text-[#7A7167]">先辦好走自動通關省 30–60 分</span>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {trip.entrySteps.map((s) => (
            <div key={s.step} className="travel-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--theme-primary)] text-sm font-extrabold text-white">
                    {s.step}
                  </span>
                  <span className="rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--theme-accent)]">
                    {s.timing}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-[#2C2A29]">{s.title}</h3>
                {s.cost && (
                  <div className="mt-1 text-xs font-semibold text-[var(--theme-primary)]">費用：{s.cost}</div>
                )}
                <p className="mt-2 text-xs leading-relaxed text-[#5F5850]">{s.summary}</p>

                <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#6B635B]">
                  {s.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-1.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-primary)]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                {s.warning && (
                  <div className="mt-3 flex items-start gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed font-medium text-amber-900">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{s.warning}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 space-y-2.5 border-t border-[#F0E9DE] pt-3.5">
                {s.source && (
                  <div className="flex items-center gap-1 text-[11px] text-[#8B8176]">
                    <BookOpenCheck className="h-3 w-3 shrink-0" />
                    <span>出處：{s.source}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2">
                  {s.officialUrl && (
                    <a
                      href={s.officialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-[var(--theme-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                    >
                      {s.officialLabel ?? '前往官網'} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {s.guideUrl && (
                    <a
                      href={s.guideUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-[#575049] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                    >
                      {s.guideLabel ?? '教學攻略'} <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Documents Checklist */}
        <div className="travel-card mt-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#2C2A29]">📋 行前申辦必備資料清單（可勾選）</h3>
            <span className="text-xs text-[#7A7167]">紀錄於你的瀏覽器</span>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {trip.entryDocumentsChecklist.map((doc) => {
              const done = Boolean(checkedDocs[doc]);
              return (
                <button
                  key={doc}
                  type="button"
                  onClick={() => toggleDoc(doc)}
                  className={`flex items-start gap-2.5 rounded-2xl border p-3 text-left text-xs transition cursor-pointer ${
                    done
                      ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 line-through opacity-80'
                      : 'border-[#ECE4D8] bg-[#FAF7F2] text-[#3F3A35] hover:border-[var(--theme-primary)]/40'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#B4AA9E]" />
                  )}
                  <span className="leading-relaxed">{doc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Notices with Sources */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
            <ShieldAlert className="h-5 w-5 text-[var(--theme-accent)]" />
            行前與在地注意事項
          </h2>
          <span className="font-display rounded-full bg-[var(--theme-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--theme-primary)]">
            已讀確認 {checkedCount} / {trip.notices.length}
          </span>
        </div>

        {/* Filter strip */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#2C2A29] text-white'
                  : 'border border-[#E6DDD0] bg-white text-[#665F57] hover:bg-[#F5EFE6]'
              }`}
            >
              {cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyImportant((v) => !v)}
            className={`ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              onlyImportant
                ? 'bg-[var(--theme-accent)] text-white'
                : 'border border-[#E6DDD0] bg-white text-[var(--theme-accent)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" /> 只看必讀重點
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {filteredNotices.map((n) => {
            const done = Boolean(checkedNotices[n.id]);
            return (
              <div
                key={n.id}
                className={`travel-card flex flex-col justify-between p-4 transition ${
                  done ? 'opacity-70 bg-[#F7F4EE]' : 'hover:border-[var(--theme-primary)]/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleNotice(n.id)}
                  className="flex items-start gap-3 text-left cursor-pointer"
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-[#C4BAB0]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full bg-[#F5EFE6] px-2 py-0.5 text-[10px] font-semibold text-[#6E675F]">
                        {n.category}
                      </span>
                      {n.important && (
                        <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                          重點
                        </span>
                      )}
                    </div>
                    <div
                      className={`mt-1.5 text-sm font-bold text-[#2C2A29] ${
                        done ? 'line-through' : ''
                      }`}
                    >
                      {n.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#5F5850]">{n.detail}</p>
                  </div>
                </button>

                {n.source && (
                  <div className="mt-3 flex items-center justify-end border-t border-[#F2ECE2] pt-2 text-[11px] text-[#8B8176]">
                    {n.sourceUrl ? (
                      <a
                        href={n.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--theme-primary)] hover:underline"
                      >
                        <BookOpenCheck className="h-3 w-3" />
                        <span>出處：{n.source}</span>
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1">
                        <BookOpenCheck className="h-3 w-3" />
                        出處：{n.source}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Local Phrases with Live Speech + Google Translate & Useful Links */}
      <div className="grid gap-5 md:grid-cols-2">
        {trip.localPhrases.length > 0 && (
          <section className="travel-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#2C2A29]">
                <MessageSquareHeart className="h-5 w-5 text-[var(--theme-primary)]" />
                常用印尼語（Live 語音發音）
              </h3>
              <span className="text-[11px] text-[#7A7167]">
                {isSpeechSynthesisSupported() ? '點擊直接朗讀或開 Google 翻譯' : '點擊開啟 Google 翻譯收聽'}
              </span>
            </div>

            {speechHint && (
              <div className="mt-2.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {speechHint}
              </div>
            )}

            <div className="mt-3 space-y-2.5">
              {trip.localPhrases.map((p) => {
                const normalKey = `${p.phrase}:normal`;
                const slowKey = `${p.phrase}:slow`;
                const isPlayingNormal = speakingKey === normalKey;
                const isPlayingSlow = speakingKey === slowKey;
                const translateUrl = buildGoogleTranslateUrl(p.phrase, p.lang ?? 'id-ID');

                return (
                  <div
                    key={p.phrase}
                    className="rounded-2xl border border-[#EFE8DD] bg-[#FAF7F2] px-4 py-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-medium text-[#7A7167]">{p.meaning}</div>
                        <div className="font-display text-base font-bold text-[#2C2A29]">{p.phrase}</div>
                        <div className="mt-0.5 text-[11px] text-[#8A8075]">諧音：{p.pronunciation}</div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePlayPhrase(p, false)}
                          aria-label={`播放 ${p.phrase} 發音`}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            isPlayingNormal
                              ? 'bg-[var(--theme-accent)] text-white'
                              : 'bg-[var(--theme-primary)] text-white hover:opacity-90'
                          }`}
                        >
                          {isPlayingNormal ? (
                            <>
                              <Square className="h-3 w-3 fill-current" /> 停止
                            </>
                          ) : (
                            <>
                              <Volume2 className="h-3.5 w-3.5" /> 播放
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePlayPhrase(p, true)}
                          aria-label={`慢速播放 ${p.phrase}`}
                          className={`rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition cursor-pointer ${
                            isPlayingSlow
                              ? 'border-[var(--theme-accent)] bg-[var(--theme-accent-soft)] text-[var(--theme-accent)]'
                              : 'border-[#E2D8C8] bg-white text-[#5F5850] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]'
                          }`}
                          title="慢速朗讀（0.68x）"
                        >
                          0.7x
                        </button>

                        <a
                          href={translateUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Google 翻譯 ${p.phrase}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E2D8C8] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#5F5850] transition hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                          title="在 Google 翻譯開啟並聆聽發音"
                        >
                          <Languages className="h-3.5 w-3.5" />
                          <span>Google 翻譯</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {trip.usefulLinks.length > 0 && (
          <section className="travel-card p-5">
            <h3 className="text-base font-bold text-[#2C2A29]">🔗 旅平險與在地攻略連結</h3>
            <div className="mt-3 space-y-2.5">
              {trip.usefulLinks.map((lk) => (
                <a
                  key={lk.url}
                  href={lk.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#ECE4D8] bg-[#FAF7F2] px-4 py-3 transition hover:border-[var(--theme-primary)] hover:bg-white"
                >
                  <div className="min-w-0">
                    <span className="rounded-full bg-[var(--theme-primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--theme-primary)]">
                      {lk.category}
                    </span>
                    <div className="mt-1 truncate text-sm font-semibold text-[#2C2A29]">{lk.title}</div>
                    {lk.note && <div className="text-xs text-[#7A7167]">{lk.note}</div>}
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-[#8B8176]" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
