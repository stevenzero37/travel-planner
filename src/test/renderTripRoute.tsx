import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import { TripSecurityProvider } from '../context/TripSecurityContext';
import { TripEditsProvider, useTripEdits } from '../context/TripEditsContext';
import { PasscodeModal } from '../components/PasscodeModal';
import { BALI_2026_PUBLIC } from '../data/trips/bali-2026/public';
import { encryptJson } from '../lib/crypto';
import { LocalTripEditsRepository } from '../lib/tripEditsRepo';
import type { EncryptedPayload, TripPublicData, TripSensitiveData } from '../types/trip';

export const TEST_PASSCODE = 'test-pass-123';

export const SAMPLE_SENSITIVE_DATA: TripSensitiveData = {
  flights: {
    'outbound-ci771': {
      bookingCode: 'DEMOOUT',
      ticketNumber: '0001112223334',
      passengers: ['TEST/ALICE', 'TEST/BOB'],
    },
    'return-br256': {
      bookingCode: 'DEMORET',
      ticketNumber: '0005556667778',
      passengers: ['TEST/ALICE', 'TEST/BOB'],
    },
  },
  stays: {
    'casa-cherish': {
      bookingNumbers: ['HOTEL-1001'],
      totalTwd: 24000,
      perNightTwd: 8000,
      perPersonPerNightTwd: 2000,
      cancelPolicy: '測試可免費取消政策',
    },
    'titik-dua': {
      bookingNumbers: ['HOTEL-2002'],
      totalTwd: 20000,
      perNightTwd: 6667,
      perPersonPerNightTwd: 1667,
      cancelPolicy: '測試不可退款',
    },
  },
  activities: {
    'batur-sunrise': {
      title: '測試火山日出行程',
      date: '2027/01/03 (Day 5)',
      bookingId: 'ACT-BATUR-01',
      voucherNo: 'VCH-BATUR-99',
      totalTwd: 2800,
      perPersonTwd: 700,
    },
    'ayung-atv': {
      title: '測試泛舟 ATV 行程',
      date: '2027/01/04 (Day 6)',
      bookingId: 'ACT-ATV-02',
      voucherNo: 'VCH-ATV-88',
      freeCancelBefore: '2027-01-03 09:30 前免費取消',
      totalTwd: 7200,
      perPersonTwd: 1800,
    },
  },
  transfers: {
    'dps-arrival': {
      title: '去程峇里島接機（BaliCab）',
      date: '12/30 15:30',
      platformBookingId: 'BK-DEMO-111',
      providerBookingId: 'PROV-DEMO-222',
      totalTwd: 310,
      perPersonTwd: 78,
      paidBy: 'B 已付款',
    },
    'dps-departure': {
      title: '回程峇里島送機（Batik Car）',
      date: '1/5 11:30',
      platformBookingId: 'KLK-DEMO-333',
      totalTwd: 516,
      perPersonTwd: 129,
      paidBy: 'B 已付款',
    },
    'tpe-arrival': {
      title: '返台桃園接機（TMGO）',
      date: '1/5 22:00~',
      accountEmail: 'demo@example.com',
      totalTwd: 888,
      perPersonTwd: 222,
      paidBy: 'A 已付款',
    },
  },
  expenses: [
    {
      id: 'e1',
      category: '交通',
      date: '12/30',
      title: '測試機票費用',
      totalTwd: 30000,
      perPersonTwd: 15000,
      paidBy: 'A 已付款',
    },
    {
      id: 'e2',
      category: '住宿',
      date: '12/30-1/2',
      title: '測試 Villa 費用',
      totalTwd: 24000,
      perPersonTwd: 6000,
      paidBy: 'B 已付款',
      settledNote: 'A 已結清 ✓',
      cardUsed: '測試卡',
    },
    {
      id: 'e3',
      category: '體驗',
      date: '1/3',
      title: '測試火山日出費用',
      totalTwd: 2800,
      perPersonTwd: 700,
      paidBy: 'B 已付款',
    },
    {
      id: 'e4',
      category: '交通',
      date: '12/30',
      title: '測試機場接送（BaliCab）',
      totalTwd: 310,
      perPersonTwd: 78,
      paidBy: 'B 已付款',
    },
  ],
  expenseNote: '測試費用備註',
};

export async function createTestEncryptedPayload(): Promise<EncryptedPayload> {
  return encryptJson(SAMPLE_SENSITIVE_DATA, TEST_PASSCODE);
}

interface RenderTripOptions {
  element: React.ReactElement;
  initialEntry?: string;
  trip?: TripPublicData;
  encrypted?: EncryptedPayload;
  preUnlock?: boolean;
}

function TripOutletBridge() {
  const { effectiveTrip } = useTripEdits();
  return (
    <>
      <Outlet context={{ trip: effectiveTrip }} />
      <PasscodeModal />
    </>
  );
}

export function renderTripView({
  element,
  initialEntry = '/trip/bali-2026',
  trip = BALI_2026_PUBLIC,
  encrypted,
  preUnlock = false,
}: RenderTripOptions) {
  if (preUnlock) {
    sessionStorage.setItem(`wandernote:pass:${trip.summary.id}`, TEST_PASSCODE);
  }

  const localRepo = new LocalTripEditsRepository();

  function Wrapper() {
    return (
      <TripSecurityProvider tripId={trip.summary.id} encrypted={encrypted}>
        <TripEditsProvider baseTrip={trip} repo={localRepo}>
          <TripOutletBridge />
        </TripEditsProvider>
      </TripSecurityProvider>
    );
  }

  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/trip/:tripId" element={<Wrapper />}>
          <Route index element={element} />
          <Route path="*" element={element} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
