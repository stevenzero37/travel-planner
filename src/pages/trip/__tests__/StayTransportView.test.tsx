import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StayTransportView } from '../StayTransportView';
import { createTestEncryptedPayload, renderTripView } from '../../../test/renderTripRoute';

describe('StayTransportView', () => {
  it('renders flights, confirmed stays, WhatsApp contact, and toggles alternative stays', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <StayTransportView />, initialEntry: '/trip/bali-2026/stay' });

    expect(screen.getByText('CI771')).toBeInTheDocument();
    expect(screen.getByText('BR256')).toBeInTheDocument();
    expect(screen.getByText('Casa Cherish Canggu 2BR Villa')).toBeInTheDocument();
    expect(screen.getByText('Titik Dua Ubud')).toBeInTheDocument();

    const waLink = screen.getByRole('link', { name: /聯絡 Villa 經理 Ressy/ });
    expect(waLink).toHaveAttribute('href', 'https://wa.me/6285121355761');

    // Alternative stays are collapsed initially
    expect(screen.queryByText(/Potato Head Suites/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /備選／參考住宿清單/ }));
    expect(screen.getByText(/Potato Head Suites/)).toBeInTheDocument();
  });

  it('reveals encrypted flight booking codes and hotel reservation numbers when unlocked', async () => {
    const encrypted = await createTestEncryptedPayload();
    renderTripView({
      element: <StayTransportView />,
      initialEntry: '/trip/bali-2026/stay',
      encrypted,
      preUnlock: true,
    });

    await waitFor(() => {
      expect(screen.getByText('DEMOOUT')).toBeInTheDocument();
      expect(screen.getByText('DEMORET')).toBeInTheDocument();
      expect(screen.getByText('HOTEL-1001')).toBeInTheDocument();
      expect(screen.getByText('HOTEL-2002')).toBeInTheDocument();
      expect(screen.getByText(/BK-DEMO-111/)).toBeInTheDocument();
      expect(screen.getByText(/PROV-DEMO-222/)).toBeInTheDocument();
      expect(screen.getByText(/KLK-DEMO-333/)).toBeInTheDocument();
    });
  });

  it('renders confirmed airport transfer cards with provider contacts and policies', () => {
    renderTripView({ element: <StayTransportView />, initialEntry: '/trip/bali-2026/stay' });

    expect(screen.getByRole('heading', { name: /已預訂機場接送/ })).toBeInTheDocument();
    expect(screen.getByText(/BaliCab/)).toBeInTheDocument();
    expect(screen.getByText(/Batik Car/)).toBeInTheDocument();
    expect(screen.getByText(/TMGO/)).toBeInTheDocument();
    expect(screen.getByText(/等候 45 分鐘/)).toBeInTheDocument();
    expect(screen.getByText(/等候 70 分鐘/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /WhatsApp/i })).toHaveAttribute(
      'href',
      'https://wa.me/6281139601533',
    );
  });
});
