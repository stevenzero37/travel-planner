import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BudgetView } from '../BudgetView';
import {
  createTestEncryptedPayload,
  renderTripView,
  TEST_PASSCODE,
} from '../../../test/renderTripRoute';

describe('BudgetView & PasscodeModal', () => {
  it('locks sensitive data until valid passcode is entered, rejects invalid passcode, and can re-lock', async () => {
    const user = userEvent.setup();
    const encrypted = await createTestEncryptedPayload();

    renderTripView({
      element: <BudgetView />,
      initialEntry: '/trip/bali-2026/budget',
      encrypted,
    });

    // Locked initially
    expect(screen.getByText(/夥伴專屬：費用與預訂憑證夾/)).toBeInTheDocument();
    expect(screen.queryByText(/測試 Villa 費用/)).not.toBeInTheDocument();

    // Open modal & enter wrong passcode
    await user.click(screen.getByRole('button', { name: /輸入夥伴通行碼解鎖/ }));
    const input = screen.getByPlaceholderText('請輸入通行碼');
    await user.type(input, 'wrong-code');
    await user.click(screen.getByRole('button', { name: /解鎖夥伴資訊/ }));

    await waitFor(() => {
      expect(screen.getByText(/通行碼不正確/)).toBeInTheDocument();
    });

    // Enter correct test passcode
    await user.clear(input);
    await user.type(input, TEST_PASSCODE);
    await user.click(screen.getByRole('button', { name: /解鎖夥伴資訊/ }));

    await waitFor(() => {
      expect(screen.getByText('測試 Villa 費用')).toBeInTheDocument();
      expect(screen.getByText(/訂單號 ACT-BATUR-01/)).toBeInTheDocument();
      expect(screen.getByText(/通路單號 BK-DEMO-111/)).toBeInTheDocument();
      // Flight KPI should only include flight (NT$ 15,000), while shared KPI includes transfer (NT$ 6,778)
      expect(screen.getByText('NT$ 15,000')).toBeInTheDocument();
      expect(screen.getByText('NT$ 6,778')).toBeInTheDocument();
    });

    // Filter expenses by 住宿
    await user.click(screen.getByRole('button', { name: '住宿' }));
    expect(screen.getByText('測試 Villa 費用')).toBeInTheDocument();
    expect(screen.queryByText('測試機票費用')).not.toBeInTheDocument();

    // Re-lock immediately hides sensitive details
    await user.click(screen.getByRole('button', { name: '立即重新上鎖' }));
    expect(screen.getByText(/夥伴專屬：費用與預訂憑證夾/)).toBeInTheDocument();
  });
});
