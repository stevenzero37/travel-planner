import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrepGuideView } from '../PrepGuideView';
import { renderTripView } from '../../../test/renderTripRoute';

describe('PrepGuideView', () => {
  it('renders 3 entry steps and persists interactive notice checks to localStorage', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <PrepGuideView />, initialEntry: '/trip/bali-2026/prep' });

    expect(screen.getByText(/線上申辦電子落地簽/)).toBeInTheDocument();
    expect(screen.getByText(/填寫 All Indonesia 整合入境卡/)).toBeInTheDocument();
    expect(screen.getByText(/繳交峇里島觀光稅/)).toBeInTheDocument();
    expect(screen.getByText(/已讀確認 0 \//)).toBeInTheDocument();

    // Check first notice item
    await user.click(screen.getByRole('button', { name: /生水與冰塊注意/ }));
    expect(screen.getByText(/已讀確認 1 \//)).toBeInTheDocument();
    expect(localStorage.getItem('wandernote:notices:bali-2026')).toContain('"n-water-raw":true');

    // Toggle "只看必讀重點" filter
    await user.click(screen.getByRole('button', { name: /只看必讀重點/ }));
    expect(screen.queryByText(/每天補充保健品/)).not.toBeInTheDocument();
    expect(screen.getByText(/刷牙務必使用瓶裝水/)).toBeInTheDocument();
  });
});
