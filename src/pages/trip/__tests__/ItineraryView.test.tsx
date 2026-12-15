import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ItineraryView } from '../ItineraryView';
import { createTestEncryptedPayload, renderTripView } from '../../../test/renderTripRoute';

describe('ItineraryView', () => {
  it('displays Day 1 by default with verified Penny Lane Google Maps link and hides editing controls when locked', () => {
    renderTripView({ element: <ItineraryView /> });

    expect(screen.getByRole('heading', { name: /抵達峇里島/ })).toBeInTheDocument();
    const pennyLink = screen.getByRole('link', { name: /Penny Lane/ });
    expect(pennyLink).toHaveAttribute('href', 'https://maps.google.com/?cid=4059465861318954344');

    // Editing requires partner passcode
    expect(screen.getByRole('button', { name: /解鎖編輯行程/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /新增行程/ })).not.toBeInTheDocument();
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

  it('allows adding/deleting itinerary items and spots when unlocked with partner passcode', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderTripView({
      element: <ItineraryView />,
      encrypted,
      preUnlock: true,
    });

    // Wait for unlock to take effect
    const addBtn = await screen.findByRole('button', { name: /新增行程/ });
    await user.click(addBtn);

    // Fill simple add itinerary form
    const timeInput = screen.getByLabelText('時間');
    await user.clear(timeInput);
    await user.type(timeInput, '16:15');
    await user.type(screen.getByPlaceholderText(/例如：海邊喝椰子水/), '海邊看衝浪');
    await user.type(screen.getByPlaceholderText(/地點名稱（選填/), 'Old Mans Canggu');
    await user.click(screen.getByRole('button', { name: '加入行程' }));

    await waitFor(() => {
      expect(screen.getByText('海邊看衝浪')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Old Mans Canggu/ })).toBeInTheDocument();
    });

    // Add a spot directly to an existing itinerary item (Day 1 dinner)
    await user.click(screen.getByRole('button', { name: '新增地點到 Canggu 第一晚晚餐' }));
    await user.type(screen.getByPlaceholderText('地點名稱（如 Luma Bali）'), 'Luma Bali');
    await user.click(screen.getByRole('button', { name: '確定新增地點' }));

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Luma Bali/ })).toBeInTheDocument();
    });

    // Delete the added spot
    await user.click(screen.getByRole('button', { name: '刪除地點 Luma Bali' }));
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: /Luma Bali/ })).not.toBeInTheDocument();
    });

    // Delete the custom itinerary item
    await user.click(screen.getByRole('button', { name: '刪除行程 海邊看衝浪' }));
    await waitFor(() => {
      expect(screen.queryByText('海邊看衝浪')).not.toBeInTheDocument();
    });
  });
});
