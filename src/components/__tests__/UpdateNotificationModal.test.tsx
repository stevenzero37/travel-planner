import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppUpdateProvider, LAST_SEEN_VERSION_KEY } from '../../context/AppUpdateContext';
import { APP_VERSION_INFO } from '../../lib/version';
import releaseNotes from '../../data/releaseNotes.json';
import { AppVersionFooter } from '../AppVersionFooter';
import { __setMockPwaHooks, __triggerMockNeedRefresh } from '../../test/pwaRegisterStub';

describe('AppUpdateProvider & UpdateNotificationModal', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
    __setMockPwaHooks({});
  });

  it('silently records current version on first visit without popping up modal, and opens changelog on footer click', async () => {
    const user = userEvent.setup();
    render(
      <AppUpdateProvider>
        <AppVersionFooter />
      </AppUpdateProvider>,
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem(LAST_SEEN_VERSION_KEY)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: /更新日誌/ }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/版本更新紀錄/)).toBeInTheDocument();
    expect(screen.getByText(/行程頁完整支援新增、就地修改與刪除/)).toBeInTheDocument();
  });

  it('shows whats-new modal automatically when returning user opens a newer version', async () => {
    const user = userEvent.setup();
    localStorage.setItem(LAST_SEEN_VERSION_KEY, '1.1.0');

    render(
      <AppUpdateProvider>
        <AppVersionFooter />
      </AppUpdateProvider>,
    );

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`已更新至 v${APP_VERSION_INFO.version.replace(/\./g, '\\.')}`))).toBeInTheDocument();
    expect(screen.getByText(releaseNotes[0].title)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '我知道了' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(localStorage.getItem(LAST_SEEN_VERSION_KEY)).toBe(APP_VERSION_INFO.version);
  });

  it('shows update-available modal with live fetched release notes when PWA detects a new version', async () => {
    const user = userEvent.setup();
    const updateSw = vi.fn().mockResolvedValue(undefined);
    __setMockPwaHooks({ updateSW: updateSw });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            version: '1.4.0',
            date: '2026/12/25',
            title: '聖誕行程優化版',
            highlights: ['新增景點路線時間估算', '修正手機版底部間距'],
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    render(
      <AppUpdateProvider>
        <AppVersionFooter />
      </AppUpdateProvider>,
    );

    // Simulate Service Worker finding a newer version in background
    __triggerMockNeedRefresh();

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/發現新版本 v1\.4\.0/)).toBeInTheDocument();
      expect(screen.getByText('聖誕行程優化版')).toBeInTheDocument();
      expect(screen.getByText('新增景點路線時間估算')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /立即更新/ }));
    expect(updateSw).toHaveBeenCalledWith(true);
    expect(localStorage.getItem(LAST_SEEN_VERSION_KEY)).toBe('1.4.0');
  });
});
