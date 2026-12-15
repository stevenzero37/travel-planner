import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ItineraryView } from '../ItineraryView';
import { createTestEncryptedPayload, renderTripView } from '../../../test/renderTripRoute';

describe('ItineraryView', () => {
  it('displays Day 1 by default with verified Penny Lane Google Maps link', () => {
    renderTripView({ element: <ItineraryView /> });

    expect(screen.getByRole('heading', { name: /抵達峇里島/ })).toBeInTheDocument();
    const pennyLink = screen.getByRole('link', { name: /Penny Lane/ });
    expect(pennyLink).toHaveAttribute('href', 'https://maps.google.com/?cid=4059465861318954344');
  });

  it('switches days and filters items by category', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <ItineraryView /> });

    // Switch to Day 3 (has Plan A / Plan B options)
    await user.click(screen.getByRole('button', { name: /Day 3/ }));
    expect(screen.getByText(/方案 A/)).toBeInTheDocument();
    expect(screen.getByText(/方案 B/)).toBeInTheDocument();

    // Filter to food only -> hides afternoon relax options
    await user.click(screen.getByRole('button', { name: '美食餐廳' }));
    expect(screen.queryByText(/方案 A/)).not.toBeInTheDocument();
    expect(screen.getByText(/睡到自然醒 & 元旦早午餐/)).toBeInTheDocument();

    // Switch to All days view
    await user.click(screen.getByRole('button', { name: /全部總覽/ }));
    expect(screen.getByText(/烏布人氣晚餐/)).toBeInTheDocument();
  });

  it('shows locked prompt on Day 5 voucher when locked and reveals voucher when unlocked', async () => {
    const encrypted = await createTestEncryptedPayload();

    const { unmount } = renderTripView({
      element: <ItineraryView />,
      initialEntry: '/trip/bali-2026?day=5',
      encrypted,
    });
    expect(screen.getByText(/輸入夥伴通行碼可查看訂單號與憑證號/)).toBeInTheDocument();
    unmount();

    renderTripView({
      element: <ItineraryView />,
      initialEntry: '/trip/bali-2026?day=5',
      encrypted,
      preUnlock: true,
    });

    await waitFor(() => {
      expect(screen.getByText(/訂單號 ACT-BATUR-01/)).toBeInTheDocument();
      expect(screen.getByText(/憑證 VCH-BATUR-99/)).toBeInTheDocument();
    });
  });
});
