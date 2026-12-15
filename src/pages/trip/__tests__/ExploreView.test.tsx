import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExploreView } from '../ExploreView';
import { renderTripView } from '../../../test/renderTripRoute';

describe('ExploreView', () => {
  it('filters spots by region and category and renders verified Google Maps links', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <ExploreView />, initialEntry: '/trip/bali-2026/explore' });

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
});
