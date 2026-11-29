'use client';

// Thin wrapper around the Web Speech API with graceful fallbacks.
// Speech recognition is only requested on demand; text always works.

export function speechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function getVoices(): SpeechSynthesisVoice[] {
  if (!speechSynthesisSupported()) return [];
  return window.speechSynthesis.getVoices();
}

export function pickVoice(lang: string): SpeechSynthesisVoice | null {
  const voices = getVoices();
  const exact = voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
  if (exact) return exact;
  const base = lang.split('-')[0].toLowerCase();
  return voices.find((v) => v.lang.toLowerCase().startsWith(base)) ?? null;
}

export function speak(
  text: string,
  lang: string,
  rate = 1,
  onEnd?: () => void,
): void {
  if (!speechSynthesisSupported()) {
    onEnd?.();
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rate;
  const voice = pickVoice(lang);
  if (voice) utter.voice = voice;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking(): void {
  if (speechSynthesisSupported()) window.speechSynthesis.cancel();
}

export interface RecognitionHandle {
  stop: () => void;
  abort: () => void;
}

/** Start one-shot speech recognition, resolving with the transcript. */
export function listenOnce(
  lang: string,
  onResult: (text: string) => void,
  onUnavailable: () => void,
): RecognitionHandle | null {
  if (!speechRecognitionSupported()) {
    onUnavailable();
    return null;
  }
  const w = window as unknown as Record<string, unknown>;
  const Ctor = (w.SpeechRecognition || w.webkitSpeechRecognition) as new () => {
    lang: string;
    interimResults: boolean;
    maxAlternatives: number;
    start: () => void;
    stop: () => void;
    abort: () => void;
    onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
    onerror: () => void;
    onend: () => void;
  };
  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e) => {
    const text = e.results[0]?.[0]?.transcript ?? '';
    if (text) onResult(text);
  };
  rec.onerror = () => onUnavailable();
  try {
    rec.start();
  } catch {
    onUnavailable();
    return null;
  }
  return { stop: () => rec.stop(), abort: () => rec.abort() };
}
