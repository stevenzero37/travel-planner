import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { TripsHubPage } from '../TripsHubPage';

describe('TripsHubPage', () => {
  it('renders active Bali trip and coming-soon future country cards', () => {
    render(
      <MemoryRouter>
        <TripsHubPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/峇里島跨年鬆弛之旅/)).toBeInTheDocument();
    expect(screen.getByText(/北海道春雪美食漫旅/)).toBeInTheDocument();
    expect(screen.getByText(/泰chill 夜市按摩與咖啡巡禮/)).toBeInTheDocument();

    const enterLink = screen.getByRole('link', { name: /進入行程手冊/ });
    expect(enterLink).toHaveAttribute('href', '/trip/bali-2026');

    expect(screen.getByTestId('app-version')).toHaveTextContent(/WanderNote v\d+\.\d+\.\d+/);
  });

  it('copies shareable link when clicking share button', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    Object.defineProperty(window, 'isSecureContext', { value: true, configurable: true });

    render(
      <MemoryRouter>
        <TripsHubPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /分享給旅伴/ }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('#/trip/bali-2026'));
    expect(screen.getByText(/已複製旅程網址/)).toBeInTheDocument();
  });
});
