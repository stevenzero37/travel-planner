import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PackingView } from '../PackingView';
import { renderTripView } from '../../../test/renderTripRoute';

describe('PackingView', () => {
  it('tracks packing progress, filters unchecked items, and supports custom items', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <PackingView />, initialEntry: '/trip/bali-2026/packing' });

    expect(screen.getByText('0%')).toBeInTheDocument();

    // Check passport
    await user.click(screen.getByRole('button', { name: /護照（效期 6 個月以上）/ }));
    expect(screen.getByText(/^1 \//)).toBeInTheDocument();
    expect(localStorage.getItem('wandernote:packing:bali-2026')).toContain('"pk-passport":true');

    // Toggle "只顯示尚未打包" -> passport disappears
    await user.click(screen.getByLabelText(/只顯示尚未打包/));
    expect(screen.queryByText(/護照（效期 6 個月以上）/)).not.toBeInTheDocument();

    // Add custom item
    const input = screen.getByPlaceholderText(/例如：Insta360/);
    await user.type(input, 'Insta360 運動相機');
    await user.click(screen.getByRole('button', { name: /新增/ }));
    expect(screen.getByText('Insta360 運動相機')).toBeInTheDocument();

    // Delete custom item
    await user.click(screen.getByTitle('刪除自訂項目'));
    expect(screen.queryByText('Insta360 運動相機')).not.toBeInTheDocument();

    // Reset all checks
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await user.click(screen.getByTitle('重置所有勾選'));
    expect(screen.getByText('0%')).toBeInTheDocument();
  });
});
