import type { CountryThemeKey } from '../types/trip';

export interface CountryTheme {
  key: CountryThemeKey;
  label: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  sand: string;
  heroGradient: string;
  badgeBg: string;
  badgeText: string;
}

export const COUNTRY_THEMES: Record<CountryThemeKey, CountryTheme> = {
  bali: {
    key: 'bali',
    label: '熱帶海島風',
    primary: '#0F766E',
    primarySoft: '#E6F4F1',
    accent: '#E76F51',
    accentSoft: '#FDF0EB',
    sand: '#F4A261',
    heroGradient: 'linear-gradient(135deg, #0F766E 0%, #155E75 55%, #C86D51 100%)',
    badgeBg: '#E6F4F1',
    badgeText: '#0F766E',
  },
  japan: {
    key: 'japan',
    label: '和風旅帳',
    primary: '#2B4C7E',
    primarySoft: '#EBF0F8',
    accent: '#D97284',
    accentSoft: '#FCEEF1',
    sand: '#D4A373',
    heroGradient: 'linear-gradient(135deg, #2B4C7E 0%, #4A6FA5 60%, #D97284 100%)',
    badgeBg: '#EBF0F8',
    badgeText: '#2B4C7E',
  },
  thailand: {
    key: 'thailand',
    label: '暖陽泰式風',
    primary: '#B45309',
    primarySoft: '#FEF3C7',
    accent: '#047857',
    accentSoft: '#ECFDF5',
    sand: '#F59E0B',
    heroGradient: 'linear-gradient(135deg, #B45309 0%, #D97706 55%, #047857 100%)',
    badgeBg: '#FEF3C7',
    badgeText: '#B45309',
  },
  default: {
    key: 'default',
    label: '經典旅行風',
    primary: '#0F766E',
    primarySoft: '#E6F4F1',
    accent: '#E76F51',
    accentSoft: '#FDF0EB',
    sand: '#E9A84C',
    heroGradient: 'linear-gradient(135deg, #0F766E 0%, #2A9D8F 60%, #E76F51 100%)',
    badgeBg: '#E6F4F1',
    badgeText: '#0F766E',
  },
};

export function getTheme(key: CountryThemeKey): CountryTheme {
  return COUNTRY_THEMES[key] ?? COUNTRY_THEMES.default;
}
