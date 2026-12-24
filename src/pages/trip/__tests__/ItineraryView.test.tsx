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
    expect(screen.queryByRole('button', { name: /^編輯行程/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^刪除行程/ })).not.toBeInTheDocument();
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
    const timeInput = screen.getByLabelText('開始時間');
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

  it('edits existing itinerary time, content, tips, and moves item across days when unlocked', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();

    renderTripView({
      element: <ItineraryView />,
      encrypted,
      preUnlock: true,
    });

    // Edit Day 1 dinner inline
    const editBtn = await screen.findByRole('button', { name: '編輯行程 Canggu 第一晚晚餐' });
    await user.click(editBtn);

    const startTimeInput = screen.getByLabelText('開始時間');
    await user.clear(startTimeInput);
    await user.type(startTimeInput, '16:30');

    const endTimeInput = screen.getByLabelText('結束時間（選填）');
    await user.type(endTimeInput, '18:15');

    const titleInput = screen.getByLabelText('行程名稱');
    await user.clear(titleInput);
    await user.type(titleInput, 'Canggu 夕陽提早晚餐');

    const descInput = screen.getByLabelText('行程內容與備註（選填）');
    await user.clear(descInput);
    await user.type(descInput, '改吃海景早晚餐並看日落');

    const tipsInput = screen.getByLabelText('貼心小提醒（選填）');
    await user.type(tipsInput, '記得先用 WhatsApp 訂位');

    await user.click(screen.getByRole('button', { name: '儲存變更' }));

    await waitFor(() => {
      expect(screen.getByText('Canggu 夕陽提早晚餐')).toBeInTheDocument();
      expect(screen.getByText('16:30 – 18:15')).toBeInTheDocument();
      expect(screen.getByText('改吃海景早晚餐並看日落')).toBeInTheDocument();
      expect(screen.getByText('記得先用 WhatsApp 訂位')).toBeInTheDocument();
    });

    // Move the updated item from Day 1 to Day 2
    await user.click(screen.getByRole('button', { name: '編輯行程 Canggu 夕陽提早晚餐' }));
    await user.selectOptions(screen.getByLabelText('天數'), '2');
    await user.click(screen.getByRole('button', { name: '儲存變更' }));

    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'Canggu 夕陽提早晚餐' })).not.toBeInTheDocument();
      expect(screen.getByText(/已將「Canggu 夕陽提早晚餐」移至 Day 2/)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: '前往 Day 2' }));
    expect(screen.getByText('Canggu 夕陽提早晚餐')).toBeInTheDocument();
  });

  it('supports editing spots inline and quick-adding to any day in All Days overview', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();

    renderTripView({
      element: <ItineraryView />,
      encrypted,
      preUnlock: true,
    });

    // Inline edit Penny Lane spot on Day 1 dinner
    const editSpotBtn = await screen.findByRole('button', { name: '編輯地點 Penny Lane' });
    await user.click(editSpotBtn);

    const spotNameInput = screen.getByLabelText('地點名稱');
    await user.clear(spotNameInput);
    await user.type(spotNameInput, 'Penny Lane Canggu');
    const spotNoteInput = screen.getByLabelText('地點短註解');
    await user.clear(spotNoteInput);
    await user.type(spotNoteInput, '招牌浮誇漢堡');

    await user.click(screen.getByRole('button', { name: '儲存地點變更' }));

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /Penny Lane Canggu/ })).toBeInTheDocument();
      expect(screen.getByText(/招牌浮誇漢堡/)).toBeInTheDocument();
    });

    // Switch to All Days overview and quick-add directly into Day 4
    await user.click(screen.getByRole('button', { name: /全部總覽/ }));
    const quickAddDay4 = screen.getByRole('button', { name: /新增 Day 4 行程/ });
    await user.click(quickAddDay4);

    const timeInput = screen.getByLabelText('開始時間');
    await user.clear(timeInput);
    await user.type(timeInput, '14:30');
    await user.type(screen.getByLabelText('行程名稱'), '烏布精品咖啡小憩');
    await user.click(screen.getByRole('button', { name: '加入行程' }));

    await waitFor(() => {
      expect(screen.getByText('烏布精品咖啡小憩')).toBeInTheDocument();
    });
  });

  it('displays Day 5 Plan A spots, Krisna vendor contact, and Day 7 updated 11:30 transfer & encrypted codes', async () => {
    const encrypted = await createTestEncryptedPayload();

    const { unmount } = renderTripView({
      element: <ItineraryView />,
      initialEntry: '/trip/bali-2026?day=5',
      encrypted,
      preUnlock: true,
    });

    expect(screen.getByText(/Krisna Bali Trekking Tour/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /WhatsApp 聯絡/ })).toHaveAttribute(
      'href',
      'https://wa.me/6281937607222',
    );
    expect(screen.getByRole('link', { name: /Tukad Cepung 瀑布/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Penglipuran 傳統村落/ })).toBeInTheDocument();
    expect(screen.getByText('13:30')).toBeInTheDocument();
    unmount();

    renderTripView({
      element: <ItineraryView />,
      initialEntry: '/trip/bali-2026?day=7',
      encrypted,
      preUnlock: true,
    });

    expect(screen.getByText('11:30')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Batik Car/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /TMGO/ })).toBeInTheDocument();
    expect(screen.getByText(/同日全團班機/)).toBeInTheDocument();
    expect(screen.getByText('JX766')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/訂單號 KLK-DEMO-333/)).toBeInTheDocument();
    });
  });
});
