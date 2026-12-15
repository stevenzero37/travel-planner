import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExploreView } from '../ExploreView';
import { createTestEncryptedPayload, renderTripView } from '../../../test/renderTripRoute';

describe('ExploreView', () => {
  it('filters spots by region and category, renders verified Google Maps links, and gates editing when locked', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <ExploreView />, initialEntry: '/trip/bali-2026/explore' });

    // Locked state shows unlock prompt instead of add button
    expect(screen.getByRole('button', { name: /解鎖編輯探索清單/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /新增探索地點/ })).not.toBeInTheDocument();

    // Both Canggu and Ubud visible initially
    expect(screen.getByText('Penny Lane')).toBeInTheDocument();
    expect(screen.getByText('Pison Ubud')).toBeInTheDocument();

    // Filter to Ubud -> hides Canggu spots
    await user.click(screen.getByRole('button', { name: 'Ubud' }));
    expect(screen.queryByText('Penny Lane')).not.toBeInTheDocument();
    expect(screen.getByText('Pison Ubud')).toBeInTheDocument();

    // Filter to Canggu + 美食 -> shows Penny Lane with verified CID URL
    await user.click(screen.getByRole('button', { name: 'Canggu' }));
    await user.click(screen.getByRole('button', { name: '美食' }));

    const pennyHeading = screen.getByText('Penny Lane');
    const pennyCard = pennyHeading.closest('.travel-card')!;
    const mapsLink = pennyCard.querySelector('a[href*="maps.google.com"]');
    expect(mapsLink).toHaveAttribute('href', 'https://maps.google.com/?cid=4059465861318954344');
  });

  it('allows adding and deleting explore spots when unlocked with partner passcode', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderTripView({
      element: <ExploreView />,
      initialEntry: '/trip/bali-2026/explore',
      encrypted,
      preUnlock: true,
    });

    const addBtn = await screen.findByRole('button', { name: /新增探索地點/ });
    await user.click(addBtn);

    await user.type(screen.getByPlaceholderText(/地點名稱（如 Revolver/), 'Revolver Canggu');
    await user.type(screen.getByPlaceholderText(/一句話介紹特色/), '超人氣澳式精品咖啡');
    await user.click(screen.getByRole('button', { name: '加入探索清單' }));

    await waitFor(() => {
      expect(screen.getByText('Revolver Canggu')).toBeInTheDocument();
      expect(screen.getByText('超人氣澳式精品咖啡')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: '刪除探索地點 Revolver Canggu' }));
    await waitFor(() => {
      expect(screen.queryByText('Revolver Canggu')).not.toBeInTheDocument();
    });
  });
});
