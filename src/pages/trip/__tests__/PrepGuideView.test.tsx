import { describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PrepGuideView } from '../PrepGuideView';
import { renderTripView } from '../../../test/renderTripRoute';
import { BALI_2026_PUBLIC } from '../../../data/trips/bali-2026/public';

describe('PrepGuideView', () => {
  it('renders 3 entry steps with official portals, source citations, and persists interactive notice checks', async () => {
    const user = userEvent.setup();
    renderTripView({ element: <PrepGuideView />, initialEntry: '/trip/bali-2026/prep' });

    expect(screen.getByText(/線上申辦電子落地簽/)).toBeInTheDocument();
    expect(screen.getByText(/填寫 All Indonesia 整合入境卡/)).toBeInTheDocument();
    expect(screen.getByText(/繳交峇里島觀光稅/)).toBeInTheDocument();

    // Official portals for all 3 entry steps
    expect(screen.getByRole('link', { name: /All Indonesia 官方網站/ })).toHaveAttribute(
      'href',
      'https://allindonesia.imigrasi.go.id/',
    );
    expect(screen.getByRole('link', { name: /Love Bali 官方網站/ })).toHaveAttribute(
      'href',
      'https://lovebali.baliprov.go.id/',
    );

    // Every single notice must declare its source
    for (const notice of BALI_2026_PUBLIC.notices) {
      expect(notice.source && notice.source.trim().length > 0).toBe(true);
    }

    // Renders official source links (CDC / BOCA)
    expect(screen.getAllByRole('link', { name: /衛福部疾管署 CDC/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /外交部領事事務局/ }).length).toBeGreaterThan(0);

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

  it('plays Indonesian phrases live via Web Speech API and links to Google Translate', async () => {
    const user = userEvent.setup();
    const cancel = vi.fn();
    const speak = vi.fn();

    class MockUtterance {
      text: string;
      lang = '';
      rate = 1;
      voice: SpeechSynthesisVoice | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }

    Object.defineProperty(window, 'speechSynthesis', {
      value: { cancel, speak, getVoices: () => [] },
      configurable: true,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });

    renderTripView({ element: <PrepGuideView />, initialEntry: '/trip/bali-2026/prep' });

    // Click live pronunciation button for Terima kasih
    await user.click(screen.getByRole('button', { name: /播放 Terima kasih 發音/ }));
    expect(speak).toHaveBeenCalledTimes(1);
    const uttered = speak.mock.calls[0][0] as MockUtterance;
    expect(uttered.text).toBe('Terima kasih');
    expect(uttered.lang).toBe('id-ID');

    // Click slow playback button
    await user.click(screen.getByRole('button', { name: /慢速播放 Terima kasih/ }));
    expect(speak).toHaveBeenCalledTimes(2);
    expect((speak.mock.calls[1][0] as MockUtterance).rate).toBeLessThan(0.8);

    // Google Translate link
    const gtLink = screen.getByRole('link', { name: /Google 翻譯 Terima kasih/ });
    expect(gtLink).toHaveAttribute(
      'href',
      'https://translate.google.com/?sl=id&tl=zh-TW&text=Terima%20kasih&op=translate',
    );
  });
});
