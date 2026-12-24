export type CountryThemeKey = 'bali' | 'japan' | 'thailand' | 'default';

export type ItineraryCategory =
  | 'flight'
  | 'stay'
  | 'food'
  | 'activity'
  | 'sightseeing'
  | 'transport'
  | 'relax'
  | 'shopping';

export interface SpotLink {
  name: string;
  note?: string;
  mapQuery?: string;
  mapUrl?: string;
  url?: string;
  tag?: string;
  customChangeId?: string;
}

export interface VendorContact {
  name: string;
  phone?: string;
  whatsappUrl?: string;
  email?: string;
}

export interface ItineraryItem {
  id: string;
  time: string;
  endTime?: string;
  title: string;
  category: ItineraryCategory;
  region?: string;
  description?: string;
  recommendations?: SpotLink[];
  options?: { label: string; title: string; detail: string; spots?: SpotLink[] }[];
  links?: { label: string; url: string }[];
  bookingRefKey?: string;
  transferRefKey?: string;
  vendorContact?: VendorContact;
  tips?: string;
  customChangeId?: string;
  editedChangeId?: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  weekday: string;
  region: string;
  title: string;
  highlight?: string;
  items: ItineraryItem[];
}

export interface TravelerGroup {
  id: string;
  name: string;
  shortName?: string;
  emoji?: string;
}

export interface FlightPublicInfo {
  id: string;
  direction: 'outbound' | 'return';
  label: string;
  date: string;
  airline: string;
  flightNo: string;
  fromCode: string;
  fromCity: string;
  fromTime: string;
  fromTerminal?: string;
  toCode: string;
  toCity: string;
  toTime: string;
  toTerminal?: string;
  cabin: string;
  baggage: string;
  aircraft?: string;
  companionNote?: string;
  groupId?: string;
  groupLabel?: string;
  customChangeId?: string;
  editedChangeId?: string;
}

export interface StayPublicInfo {
  id: string;
  confirmed: boolean;
  dateRange: string;
  nights: number;
  region: string;
  name: string;
  style?: string;
  address?: string;
  phone?: string;
  whatsappUrl?: string;
  whatsappLabel?: string;
  checkIn?: string;
  checkOut?: string;
  mapUrl?: string;
  mapQuery?: string;
  externalLinks?: { label: string; url: string }[];
  note?: string;
  approxPriceNote?: string;
}

export interface TransferPublicInfo {
  id: string;
  date: string;
  time: string;
  label: string;
  route: string;
  platform: string;
  provider: string;
  duration?: string;
  vehicleNote?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
  waitingPolicy?: string;
  cancelPolicy?: string;
  contact?: VendorContact;
  note?: string;
  groupId?: string;
}

export interface TransportTip {
  id: string;
  title: string;
  summary: string;
  details: string[];
  contactLabel?: string;
  contactValue?: string;
  url?: string;
}

export interface EntryStep {
  step: number;
  title: string;
  timing: string;
  cost?: string;
  summary: string;
  highlights: string[];
  source?: string;
  warning?: string;
  officialUrl?: string;
  officialLabel?: string;
  guideUrl?: string;
  guideLabel?: string;
}

export interface PrepNoticeItem {
  id: string;
  category: string;
  title: string;
  detail: string;
  important?: boolean;
  source?: string;
  sourceUrl?: string;
}

export interface ExploreSpot {
  id: string;
  region: string;
  category: '景點' | '美食' | '海灘俱樂部' | 'Spa 放鬆' | '購物' | '體驗活動' | '攻略文章';
  name: string;
  description: string;
  mapQuery?: string;
  mapUrl?: string;
  url?: string;
  dayRef?: number;
  customChangeId?: string;
}

export interface PackingItem {
  id: string;
  category: string;
  name: string;
  carryType?: '隨身' | '託運' | '隨身+託運' | '當地買';
  note?: string;
}

export interface UsefulLink {
  category: string;
  title: string;
  note?: string;
  url: string;
}

export interface LocalPhrase {
  meaning: string;
  phrase: string;
  pronunciation: string;
  lang?: string;
}

export type TripChangeKind =
  | 'itinerary_add'
  | 'itinerary_update'
  | 'itinerary_delete'
  | 'spot_add'
  | 'spot_update'
  | 'spot_delete'
  | 'explore_add'
  | 'explore_delete'
  | 'flight_add'
  | 'flight_update'
  | 'flight_delete';

export interface TripChangeRecord {
  id: string;
  trip_id: string;
  kind: TripChangeKind;
  target_key: string;
  payload: Record<string, unknown>;
  created_at: string;
}

export interface TripSummary {
  id: string;
  country: string;
  countryEn: string;
  destination: string;
  title: string;
  dateRange: string;
  daysCount: number;
  nightsCount: number;
  status: 'upcoming' | 'planning' | 'completed' | 'coming-soon';
  theme: CountryThemeKey;
  coverEmoji: string;
  regions: string[];
  tagline: string;
  currencyCode?: string;
  currencyQuickTip?: string;
  timezone?: string;
  voltage?: string;
}

export interface TripPublicData {
  summary: TripSummary;
  travelerGroups?: TravelerGroup[];
  days: ItineraryDay[];
  wishlist: { title: string; note?: string; url: string; tag?: string }[];
  flights: FlightPublicInfo[];
  stays: StayPublicInfo[];
  alternativeStays: StayPublicInfo[];
  transfers?: TransferPublicInfo[];
  transportTips: TransportTip[];
  entrySteps: EntryStep[];
  entryDocumentsChecklist: string[];
  notices: PrepNoticeItem[];
  localPhrases: LocalPhrase[];
  usefulLinks: UsefulLink[];
  exploreSpots: ExploreSpot[];
  packingItems: PackingItem[];
}

export interface ExpenseItem {
  id: string;
  category: '交通' | '住宿' | '體驗' | '其他';
  date?: string;
  title: string;
  detail?: string;
  totalTwd: number;
  perPersonTwd: number;
  paidBy: string;
  settledNote?: string;
  cardUsed?: string;
  remark?: string;
  groupId?: string;
}

export interface TripSensitiveData {
  flights: Record<
    string,
    {
      bookingCode: string;
      ticketNumber: string;
      passengers?: string[];
      note?: string;
    }
  >;
  stays: Record<
    string,
    {
      bookingNumbers: string[];
      pin?: string;
      totalLocal?: string;
      totalTwd?: number;
      perNightTwd?: number;
      perPersonPerNightTwd?: number;
      cancelPolicy?: string;
      guestName?: string;
    }
  >;
  activities: Record<
    string,
    {
      title: string;
      date: string;
      bookingId: string;
      voucherNo: string;
      freeCancelBefore?: string;
      totalTwd?: number;
      perPersonTwd?: number;
    }
  >;
  transfers?: Record<
    string,
    {
      title: string;
      date: string;
      platformBookingId?: string;
      providerBookingId?: string;
      accountEmail?: string;
      totalTwd?: number;
      perPersonTwd?: number;
      paidBy?: string;
    }
  >;
  expenses: ExpenseItem[];
  expenseNote?: string;
}

export interface EncryptedPayload {
  version: 1;
  algorithm: 'AES-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface RegisteredTrip {
  summary: TripSummary;
  publicData?: TripPublicData;
  encryptedSensitive?: EncryptedPayload;
}
