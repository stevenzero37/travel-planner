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

  it('displays Alex & Yoyo flights, rendezvous gap summary, filters by traveler group, and persists group choice', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <StayTransportView />, initialEntry: '/trip/bali-2026/stay' });

    expect(screen.getByText('BR255')).toBeInTheDocument();
    expect(screen.getByText('JX766')).toBeInTheDocument();
    expect(screen.getByText(/相差 55 分鐘/)).toBeInTheDocument();

    // Filter to Alex & Yoyo -> hides CI771, BR256, and group-an-chi exclusive TMGO transfer, keeps shared BaliCab/Batik Car
    await user.click(screen.getByRole('button', { name: /Alex & Yoyo/ }));
    expect(screen.getByText('BR255')).toBeInTheDocument();
    expect(screen.getByText('JX766')).toBeInTheDocument();
    expect(screen.queryByText('CI771')).not.toBeInTheDocument();
    expect(screen.queryByText('BR256')).not.toBeInTheDocument();
    expect(screen.getByText(/BaliCab/)).toBeInTheDocument();
    expect(screen.queryByText(/TMGO/)).not.toBeInTheDocument();
    expect(localStorage.getItem('wandernote:group:bali-2026')).toBe('group-alex-yoyo');
  });

  it('allows adding, editing, and deleting companion flights when unlocked and handles flights without encrypted voucher cleanly', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();
    const confirmSpy = globalThis.confirm;
    globalThis.confirm = () => true;

    try {
      renderTripView({
        element: <StayTransportView />,
        initialEntry: '/trip/bali-2026/stay',
        encrypted,
        preUnlock: true,
      });

      // Unlocked flight without encrypted voucher (BR255) should show neutral info instead of lock prompt
      await waitFor(() => {
        expect(screen.getAllByText(/尚無加密訂位代碼紀錄/).length).toBeGreaterThanOrEqual(2);
      });

      // Add a new companion flight
      await user.click(screen.getByRole('button', { name: /新增旅伴航班/ }));
      await user.type(screen.getByLabelText('航空公司'), '國泰航空');
      await user.type(screen.getByLabelText('班機編號'), 'CX785');
      await user.click(screen.getByRole('button', { name: '加入航班' }));

      await waitFor(() => {
        expect(screen.getByText('CX785')).toBeInTheDocument();
      });

      // Edit the newly added flight
      await user.click(screen.getByRole('button', { name: '編輯航班 CX785' }));
      const flightNoInput = screen.getByLabelText('班機編號');
      await user.clear(flightNoInput);
      await user.type(flightNoInput, 'CX789');
      await user.click(screen.getByRole('button', { name: '儲存變更' }));

      await waitFor(() => {
        expect(screen.getByText('CX789')).toBeInTheDocument();
      });

      // Delete the custom flight
      await user.click(screen.getByRole('button', { name: '刪除航班 CX789' }));
      await waitFor(() => {
        expect(screen.queryByText('CX789')).not.toBeInTheDocument();
      });
    } finally {
      globalThis.confirm = confirmSpy;
    }
  });
});
