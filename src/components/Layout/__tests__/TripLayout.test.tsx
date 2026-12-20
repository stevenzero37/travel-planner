import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { TripLayout } from '../TripLayout';
import { ItineraryView } from '../../../pages/trip/ItineraryView';

describe('TripLayout', () => {
  it('renders Bali trip shell, opens switcher and search modal', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/trip/bali-2026']}>
        <Routes>
          <Route path="/trip/:tripId" element={<TripLayout />}>
            <Route index element={<ItineraryView />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /峇里島跨年鬆弛之旅/ })).toBeInTheDocument();
    expect(screen.getByTestId('app-version')).toHaveTextContent(/WanderNote v\d+\.\d+\.\d+/);

    // Open trip switcher dropdown
    await user.click(screen.getByRole('button', { name: /峇里島跨年鬆弛之旅/ }));
    expect(screen.getByText(/切換旅程 \/ 國家/)).toBeInTheDocument();
    expect(screen.getByText(/北海道春雪美食漫旅/)).toBeInTheDocument();

    // Open global search modal
    await user.click(screen.getByRole('button', { name: /搜尋旅途資料/ }));
    expect(screen.getByPlaceholderText(/搜尋餐廳、景點、飯店/)).toBeInTheDocument();
  });

  it('shows friendly not-found screen for unknown trip IDs', () => {
    render(
      <MemoryRouter initialEntries={['/trip/unknown-999']}>
        <Routes>
          <Route path="/trip/:tripId" element={<TripLayout />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('找不到這趟旅程')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '回到旅程總覽' })).toHaveAttribute('href', '/');
  });
});
