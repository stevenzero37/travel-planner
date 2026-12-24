import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { SearchModal } from '../SearchModal';
import { BALI_2026_PUBLIC } from '../../data/trips/bali-2026/public';

describe('SearchModal', () => {
  it('searches across itinerary, stays, notices, explore spots, and packing list', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <MemoryRouter>
        <SearchModal trip={BALI_2026_PUBLIC} isOpen={true} onClose={onClose} />
      </MemoryRouter>,
    );

    // Click hot keyword
    await user.click(screen.getByRole('button', { name: '蓮蓬頭' }));
    expect(screen.getByText(/旅行蓮蓬頭與濾芯/)).toBeInTheDocument();

    // Search for non-existent term
    const input = screen.getByPlaceholderText(/搜尋餐廳、景點、飯店/);
    await user.clear(input);
    await user.type(input, '不存在的地點XYZ');
    expect(screen.getByText(/找不到與「不存在的地點XYZ」相符的旅途資料/)).toBeInTheDocument();

    // Search airport transfer & Plan A spots
    await user.clear(input);
    await user.type(input, 'BaliCab');
    expect(screen.getAllByRole('button', { name: /BaliCab/ }).length).toBeGreaterThanOrEqual(2);

    await user.clear(input);
    await user.type(input, 'Tukad Cepung');
    expect(screen.getAllByRole('button', { name: /Tukad Cepung/ }).length).toBeGreaterThan(0);

    // Search companion flight
    await user.clear(input);
    await user.type(input, 'BR255');
    expect(screen.getAllByRole('button', { name: /BR255/ }).length).toBeGreaterThan(0);

    // Search Penny Lane and click result closes modal
    await user.clear(input);
    await user.type(input, 'Penny Lane');
    const results = screen.getAllByText(/Penny Lane/);
    await user.click(results[0]);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
