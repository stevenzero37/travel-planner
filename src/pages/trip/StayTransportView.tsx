import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  BedDouble,
  Car,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Lock,
  Luggage,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Ticket,
} from 'lucide-react';
import type { TripPublicData } from '../../types/trip';
import { useTripSecurity } from '../../context/TripSecurityContext';
import { buildGoogleMapsUrl, formatTwd } from '../../lib/utils';
import { CopyButton } from '../../components/CopyButton';

export function StayTransportView() {
  const { trip } = useOutletContext<{ trip: TripPublicData }>();
  const { sensitiveData, isUnlocked, openUnlockModal } = useTripSecurity();
  const [showAlternatives, setShowAlternatives] = useState(false);

  return (
    <div className="space-y-8">
      {/* Flights Section */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
            <Plane className="h-5 w-5 text-[var(--theme-primary)]" />
            航班資訊
          </h2>
          {!isUnlocked && (
            <button
              type="button"
              onClick={openUnlockModal}
              className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-white px-3 py-1 text-xs font-semibold text-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft)] cursor-pointer"
            >
              <Lock className="h-3 w-3" /> 解鎖訂位碼與機票號
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {trip.flights.map((f) => {
            const secret = sensitiveData?.flights?.[f.id];
            return (
              <div key={f.id} className="travel-card overflow-hidden">
                <div className="flex items-center justify-between border-b border-dashed border-[#E6DDD0] bg-[#FAF7F2] px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        f.direction === 'outbound'
                          ? 'bg-[var(--theme-primary-soft)] text-[var(--theme-primary)]'
                          : 'bg-[var(--theme-accent-soft)] text-[var(--theme-accent)]'
                      }`}
                    >
                      {f.label}
                    </span>
                    <span className="font-display text-xs font-semibold text-[#6E675F]">{f.date}</span>
                  </div>
                  <span className="font-display text-sm font-extrabold text-[#2C2A29]">{f.flightNo}</span>
                </div>

                <div className="p-5">
                  <div className="text-xs font-medium text-[#7A7167]">
                    {f.airline}
                    {f.aircraft ? ` · ${f.aircraft}` : ''}
                  </div>

                  {/* Boarding pass airport strip */}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div>
                      <div className="font-display text-2xl font-extrabold text-[#2C2A29]">{f.fromCode}</div>
                      <div className="text-xs text-[#6E675F]">
                        {f.fromCity} {f.fromTerminal ? `(${f.fromTerminal})` : ''}
                      </div>
                      <div className="font-display mt-1 text-sm font-bold text-[var(--theme-primary)]">
                        {f.fromTime}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col items-center">
                      <div className="flex w-full items-center gap-2">
                        <span className="h-px flex-1 bg-[#DED4C6]" />
                        <Plane className="h-4 w-4 text-[var(--theme-accent)]" />
                        <span className="h-px flex-1 bg-[#DED4C6]" />
                      </div>
                      <span className="mt-1 rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5E564E]">
                        {f.cabin}
                      </span>
                    </div>

                    <div className="text-right">
                      <div className="font-display text-2xl font-extrabold text-[#2C2A29]">{f.toCode}</div>
                      <div className="text-xs text-[#6E675F]">
                        {f.toCity} {f.toTerminal ? `(${f.toTerminal})` : ''}
                      </div>
                      <div className="font-display mt-1 text-sm font-bold text-[var(--theme-primary)]">
                        {f.toTime}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#5F5850]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] px-2.5 py-1">
                      <Luggage className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
                      {f.baggage}
                    </span>
                  </div>

                  {/* Sensitive Booking Info */}
                  {isUnlocked && secret ? (
                    <div className="mt-4 space-y-2 rounded-2xl border border-[#DCEAE7] bg-[#F4FAF8] p-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#566966]">
                          訂位代碼：<strong className="font-display text-sm text-[#0F766E]">{secret.bookingCode}</strong>
                        </span>
                        <CopyButton text={secret.bookingCode} label="複製代號" compact />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[#566966]">
                          機票號碼：<strong className="font-display text-[#2C2A29]">{secret.ticketNumber}</strong>
                        </span>
                        <CopyButton text={secret.ticketNumber} label="複製票號" compact />
                      </div>
                      {secret.passengers && (
                        <div className="text-[#566966]">旅客：{secret.passengers.join(' / ')}</div>
                      )}
                      {secret.note && <div className="text-[11px] text-[#6E675F]">{secret.note}</div>}
                    </div>
                  ) : (
                    <div className="mt-4 flex items-center justify-between rounded-2xl border border-dashed border-[#DFD5C7] bg-[#FCF9F4] px-3.5 py-2.5 text-xs text-[#7A7167]">
                      <span>🔒 訂位代碼與機票號碼已加密保護</span>
                      <button
                        type="button"
                        onClick={openUnlockModal}
                        className="font-semibold text-[var(--theme-primary)] hover:underline cursor-pointer"
                      >
                        解鎖
                      </button>
                    </div>
                  )}

                  {f.companionNote && (
                    <div className="mt-3 rounded-xl bg-[#FAF7F2] px-3 py-2 text-[11px] leading-relaxed text-[#736B62]">
                      ✈️ {f.companionNote}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Confirmed Stays */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
          <BedDouble className="h-5 w-5 text-[var(--theme-primary)]" />
          已確認住宿
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {trip.stays.map((stay) => {
            const secret = sensitiveData?.stays?.[stay.id];
            const mapHref = buildGoogleMapsUrl(stay.mapQuery ?? stay.address ?? stay.name, stay.mapUrl);
            return (
              <div key={stay.id} className="travel-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--theme-primary-soft)] px-3 py-0.5 text-xs font-bold text-[var(--theme-primary)]">
                      {stay.dateRange} · {stay.nights} 晚
                    </span>
                    <span className="rounded-full bg-[var(--theme-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--theme-accent)]">
                      {stay.region}
                    </span>
                  </div>

                  <h3 className="mt-3 text-lg font-bold text-[#2C2A29]">{stay.name}</h3>
                  {stay.style && <p className="mt-0.5 text-xs text-[#7A7167]">{stay.style}</p>}

                  {/* Check in / out */}
                  <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#4A443E]">
                    {stay.checkIn && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF7F2] px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5 text-[var(--theme-primary)]" />
                        入住 {stay.checkIn}
                      </span>
                    )}
                    {stay.checkOut && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF7F2] px-2.5 py-1">
                        <Clock className="h-3.5 w-3.5 text-[var(--theme-accent)]" />
                        退房 {stay.checkOut}
                      </span>
                    )}
                  </div>

                  {stay.address && (
                    <div className="mt-3 rounded-2xl bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#575049]">
                      <div className="font-semibold text-[#2C2A29]">地址</div>
                      <div className="mt-0.5">{stay.address}</div>
                    </div>
                  )}

                  {stay.note && <p className="mt-3 text-xs leading-relaxed text-[#6E675F]">{stay.note}</p>}

                  {/* Encrypted booking numbers & cost */}
                  {isUnlocked && secret && (
                    <div className="mt-3.5 space-y-2 rounded-2xl border border-[#DCEAE7] bg-[#F4FAF8] p-3.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#0F766E]">預訂編號</span>
                        <CopyButton text={secret.bookingNumbers.join(', ')} label="複製編號" compact />
                      </div>
                      <div className="font-display flex flex-wrap gap-1.5">
                        {secret.bookingNumbers.map((num) => (
                          <span key={num} className="rounded-lg bg-white px-2 py-0.5 font-bold text-[#2C2A29]">
                            {num}
                          </span>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[#4A5E5B]">
                        {secret.totalTwd && <span>總價：{formatTwd(secret.totalTwd)}</span>}
                        {secret.perPersonPerNightTwd && (
                          <span>每人每晚約 {formatTwd(secret.perPersonPerNightTwd)}</span>
                        )}
                      </div>
                      {secret.cancelPolicy && (
                        <div className="text-[11px] font-medium text-amber-800">📌 {secret.cancelPolicy}</div>
                      )}
                    </div>
                  )}
                </div>

                {/* Quick Actions */}
                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0E9DE] pt-4">
                  <a
                    href={mapHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--theme-primary)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Google Maps
                  </a>
                  {stay.address && <CopyButton text={stay.address} label="複製地址" />}
                  {stay.whatsappUrl && (
                    <a
                      href={stay.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {stay.whatsappLabel ?? 'WhatsApp'}
                    </a>
                  )}
                  {stay.phone && (
                    <a
                      href={`tel:${stay.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#575049]"
                    >
                      <Phone className="h-3.5 w-3.5" /> {stay.phone}
                    </a>
                  )}
                  {stay.externalLinks?.map((lk) => (
                    <a
                      key={lk.url}
                      href={lk.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#575049] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> {lk.label}
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Collapsible Alternative Stays */}
        {trip.alternativeStays.length > 0 && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowAlternatives((v) => !v)}
              className="flex w-full items-center justify-between rounded-2xl border border-[#ECE4D8] bg-white px-4 py-3 text-left text-sm font-semibold text-[#5E564E] transition hover:bg-[#FAF7F2] cursor-pointer"
            >
              <span>備選／參考住宿清單（{trip.alternativeStays.length} 間，供備查）</span>
              {showAlternatives ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            {showAlternatives && (
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {trip.alternativeStays.map((alt) => {
                  const secret = sensitiveData?.stays?.[alt.id];
                  const href =
                    alt.mapUrl ??
                    alt.externalLinks?.[0]?.url ??
                    buildGoogleMapsUrl(alt.mapQuery ?? alt.name);
                  return (
                    <div key={alt.id} className="travel-card p-4">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold text-[var(--theme-primary)]">{alt.region}</span>
                        <span className="text-[#8B8176]">{alt.dateRange}</span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-[#2C2A29]">{alt.name}</div>
                      {alt.style && <div className="mt-0.5 text-xs text-[#7A7167]">{alt.style}</div>}
                      {alt.note && <div className="mt-1 text-xs text-[#6E675F]">{alt.note}</div>}
                      {isUnlocked && secret && (
                        <div className="mt-2 rounded-xl bg-[#F4FAF8] p-2 text-[11px] text-[#0F766E]">
                          預訂編號：{secret.bookingNumbers.join(', ')}
                          {secret.pin ? ` (PIN: ${secret.pin})` : ''}
                        </div>
                      )}
                      <div className="mt-3">
                        <a
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--theme-primary)] hover:underline"
                        >
                          查看位置 / 連結 <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Confirmed Airport Transfers */}
      {trip.transfers && trip.transfers.length > 0 && (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
              <Car className="h-5 w-5 text-[var(--theme-primary)]" />
              已預訂機場接送
            </h2>
            {!isUnlocked && (
              <button
                type="button"
                onClick={openUnlockModal}
                className="inline-flex items-center gap-1 rounded-full border border-[#E6DDD0] bg-white px-3 py-1 text-xs font-semibold text-[var(--theme-primary)] hover:bg-[var(--theme-primary-soft)] cursor-pointer"
              >
                <Lock className="h-3 w-3" /> 解鎖接送訂單號
              </button>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {trip.transfers.map((tf) => {
              const secret = sensitiveData?.transfers?.[tf.id];
              return (
                <div key={tf.id} className="travel-card flex flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="rounded-full bg-[var(--theme-primary-soft)] px-2.5 py-0.5 text-xs font-bold text-[var(--theme-primary)]">
                        {tf.label}
                      </span>
                      <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 text-[11px] font-semibold text-[#5E564E]">
                        {tf.platform === tf.provider ? tf.provider : `${tf.platform} · ${tf.provider}`}
                      </span>
                    </div>

                    <div className="font-display mt-2.5 text-xs font-bold text-[#6E675F]">
                      {tf.date} · {tf.time}
                      {tf.duration ? `（${tf.duration}）` : ''}
                    </div>
                    <h3 className="mt-1 text-base font-bold text-[#2C2A29]">{tf.route}</h3>

                    {tf.vehicleNote && (
                      <div className="mt-1.5 text-xs font-medium text-[#5F5850]">🚐 車型：{tf.vehicleNote}</div>
                    )}

                    {(tf.pickupAddress || tf.dropoffAddress) && (
                      <div className="mt-3 space-y-1.5 rounded-2xl bg-[#FAF7F2] p-3 text-xs leading-relaxed text-[#575049]">
                        {tf.pickupAddress && (
                          <div>
                            <span className="font-semibold text-[#2C2A29]">上車：</span>
                            {tf.pickupAddress}
                          </div>
                        )}
                        {tf.dropoffAddress && (
                          <div>
                            <span className="font-semibold text-[#2C2A29]">下車：</span>
                            {tf.dropoffAddress}
                          </div>
                        )}
                      </div>
                    )}

                    <ul className="mt-3 space-y-1.5 text-xs leading-relaxed text-[#5F5850]">
                      {tf.waitingPolicy && (
                        <li className="flex items-start gap-1.5">
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--theme-primary)]" />
                          <span>{tf.waitingPolicy}</span>
                        </li>
                      )}
                      {tf.cancelPolicy && (
                        <li className="flex items-start gap-1.5 text-amber-800">
                          <Ticket className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{tf.cancelPolicy}</span>
                        </li>
                      )}
                    </ul>

                    {tf.note && (
                      <p className="mt-2.5 rounded-xl bg-amber-50/80 px-3 py-2 text-[11px] leading-relaxed text-amber-900">
                        ⚠️ {tf.note}
                      </p>
                    )}

                    {/* Encrypted transfer booking codes */}
                    {isUnlocked && secret ? (
                      <div className="mt-3.5 space-y-2 rounded-2xl border border-[#DCEAE7] bg-[#F4FAF8] p-3 text-xs">
                        {secret.platformBookingId && (
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-[#566966]">
                              通路單號：<strong className="font-display text-[#0F766E]">{secret.platformBookingId}</strong>
                            </span>
                            <CopyButton text={secret.platformBookingId} label="複製" compact />
                          </div>
                        )}
                        {secret.providerBookingId && (
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-[#566966]">
                              供應商號：<strong className="font-display text-[#2C2A29]">{secret.providerBookingId}</strong>
                            </span>
                            <CopyButton text={secret.providerBookingId} label="複製" compact />
                          </div>
                        )}
                        {secret.accountEmail && (
                          <div className="text-[11px] text-[#566966]">預約信箱：{secret.accountEmail}</div>
                        )}
                        {secret.totalTwd && (
                          <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] font-medium text-[#4A5E5B]">
                            <span>總價：{formatTwd(secret.totalTwd)}</span>
                            {secret.perPersonTwd && <span>每人約 {formatTwd(secret.perPersonTwd)}</span>}
                            {secret.paidBy && <span>({secret.paidBy})</span>}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-3.5 flex items-center justify-between rounded-2xl border border-dashed border-[#DFD5C7] bg-[#FCF9F4] px-3 py-2 text-xs text-[#7A7167]">
                        <span>🔒 預訂編號與金額已加密保護</span>
                        <button
                          type="button"
                          onClick={openUnlockModal}
                          className="font-semibold text-[var(--theme-primary)] hover:underline cursor-pointer"
                        >
                          解鎖
                        </button>
                      </div>
                    )}
                  </div>

                  {tf.contact && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F0E9DE] pt-3.5">
                      {tf.contact.whatsappUrl && (
                        <a
                          href={tf.contact.whatsappUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                        </a>
                      )}
                      {tf.contact.phone && (
                        <a
                          href={`tel:${tf.contact.phone}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#575049]"
                        >
                          <Phone className="h-3.5 w-3.5" /> {tf.contact.phone}
                        </a>
                      )}
                      {tf.contact.email && (
                        <a
                          href={`mailto:${tf.contact.email}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E6DDD0] bg-white px-3 py-1.5 text-xs font-medium text-[#575049] hover:border-[var(--theme-primary)] hover:text-[var(--theme-primary)]"
                        >
                          <Mail className="h-3.5 w-3.5" /> {tf.contact.email}
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Charter & Local Transport */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#2C2A29]">
          <Car className="h-5 w-5 text-[var(--theme-primary)]" />
          包車與當地交通攻略
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {trip.transportTips.map((tip) => (
            <div key={tip.id} className="travel-card p-5">
              <h3 className="text-base font-bold text-[#2C2A29]">{tip.title}</h3>
              <p className="mt-1 text-xs font-medium text-[var(--theme-primary)]">{tip.summary}</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#5F5850]">
                {tip.details.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-accent)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
              {tip.contactValue && (
                <div className="mt-3.5 flex items-center justify-between rounded-xl bg-[#FAF7F2] px-3 py-2 text-xs">
                  <span className="text-[#6E675F]">
                    {tip.contactLabel}：<strong>{tip.contactValue}</strong>
                  </span>
                  <CopyButton text={tip.contactValue} label="複製" compact />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
