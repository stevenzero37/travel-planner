export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}

export function buildGoogleTranslateUrl(
  phrase: string,
  sourceLang = 'id-ID',
  targetLang = 'zh-TW',
): string {
  const sl = sourceLang.split('-')[0].toLowerCase() || 'id';
  return `https://translate.google.com/?sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(targetLang)}&text=${encodeURIComponent(phrase.trim())}&op=translate`;
}

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.speechSynthesis !== 'undefined' &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakPhrase(phrase: string, lang = 'id-ID', options: SpeakOptions = {}): boolean {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.();
    return false;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const utterance = new window.SpeechSynthesisUtterance(phrase);
  utterance.lang = lang;
  utterance.rate = options.rate ?? 0.92;

  const voices = typeof synth.getVoices === 'function' ? synth.getVoices() : [];
  const lowerLang = lang.toLowerCase();
  const baseLang = lowerLang.split('-')[0];
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase() === lowerLang) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(baseLang));
  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  utterance.onend = () => options.onEnd?.();
  utterance.onerror = () => options.onError?.();

  options.onStart?.();
  synth.speak(utterance);
  return true;
}
