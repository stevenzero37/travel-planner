import type { EncryptedPayload, RegisteredTrip } from '../../types/trip';
import { BALI_2026_PUBLIC } from './bali-2026/public';
import baliSensitiveEnc from './bali-2026/sensitive.enc.json';

export const TRIPS: RegisteredTrip[] = [
  {
    summary: BALI_2026_PUBLIC.summary,
    publicData: BALI_2026_PUBLIC,
    encryptedSensitive: baliSensitiveEnc as EncryptedPayload,
  },
  {
    summary: {
      id: 'japan-2027',
      country: '日本',
      countryEn: 'Japan',
      destination: '北海道札幌 & 小樽（籌備中）',
      title: '北海道春雪美食漫旅',
      dateRange: '2027/03/27 – 2027/04/04',
      daysCount: 9,
      nightsCount: 8,
      status: 'coming-soon',
      theme: 'japan',
      coverEmoji: '🗾',
      regions: ['札幌', '小樽', '登別'],
      tagline: '未來擴充示範：複製旅程資料範本並於註冊表新增，即可自動切換和風旅帳配色與專屬行程頁！',
      currencyCode: 'JPY',
      timezone: 'GMT+9（比台灣快 1 小時）',
      voltage: '100V 雙扁插（與台灣相容）',
    },
  },
  {
    summary: {
      id: 'thailand-next',
      country: '泰國',
      countryEn: 'Thailand',
      destination: '曼谷 & 清邁（規劃靈感）',
      title: '泰chill 夜市按摩與咖啡巡禮',
      dateRange: '待定 Coming Soon',
      daysCount: 6,
      nightsCount: 5,
      status: 'coming-soon',
      theme: 'thailand',
      coverEmoji: '🐘',
      regions: ['曼谷', '清邁'],
      tagline: '預留泰國暖陽配色主題與完整模組架構，未來規劃新旅程只需新增一份設定檔。',
      currencyCode: 'THB',
      timezone: 'GMT+7（比台灣慢 1 小時）',
      voltage: '220V 雙孔/三孔（大多相容台灣插頭）',
    },
  },
];

export function getTripById(tripId: string | undefined): RegisteredTrip | undefined {
  if (!tripId) return undefined;
  return TRIPS.find((t) => t.summary.id === tripId);
}

export function getActiveTrips(): RegisteredTrip[] {
  return TRIPS.filter((t) => t.publicData !== undefined);
}
