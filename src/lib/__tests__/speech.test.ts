import { describe, expect, it, vi, afterEach } from 'vitest';
import { buildGoogleTranslateUrl, isSpeechSynthesisSupported, speakPhrase, stopSpeaking } from '../speech';

describe('speech utilities & Google Translate links', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('builds Google Translate URL for Indonesian phrase to Traditional Chinese', () => {
    expect(buildGoogleTranslateUrl('Terima kasih', 'id-ID')).toBe(
      'https://translate.google.com/?sl=id&tl=zh-TW&text=Terima%20kasih&op=translate',
    );
    expect(buildGoogleTranslateUrl('ありがとう', 'ja-JP')).toBe(
      'https://translate.google.com/?sl=ja&tl=zh-TW&text=%E3%81%82%E3%82%8A%E3%81%8C%E3%81%A8%E3%81%86&op=translate',
    );
  });

  it('speaks phrase with matching id-ID voice and requested rate via Web Speech API', () => {
    const cancel = vi.fn();
    const speak = vi.fn();
    const mockVoice = { lang: 'id-ID', name: 'Indonesian' } as SpeechSynthesisVoice;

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
      value: { cancel, speak, getVoices: () => [mockVoice] },
      configurable: true,
    });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', {
      value: MockUtterance,
      configurable: true,
    });

    expect(isSpeechSynthesisSupported()).toBe(true);
    const ok = speakPhrase('Terima kasih', 'id-ID', { rate: 0.7 });
    expect(ok).toBe(true);
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(speak).toHaveBeenCalledTimes(1);

    const uttered = speak.mock.calls[0][0] as MockUtterance;
    expect(uttered.text).toBe('Terima kasih');
    expect(uttered.lang).toBe('id-ID');
    expect(uttered.rate).toBe(0.7);
    expect(uttered.voice).toBe(mockVoice);

    stopSpeaking();
    expect(cancel).toHaveBeenCalledTimes(2);
  });

  it('returns false gracefully when SpeechSynthesis is unavailable', () => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
    expect(isSpeechSynthesisSupported()).toBe(false);
    expect(speakPhrase('Sama-sama', 'id-ID')).toBe(false);
  });
});
