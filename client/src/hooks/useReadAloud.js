import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function useReadAloud(text, language) {
  const { i18n } = useTranslation();
  const utteranceRef = useRef(null);
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const contentKey = `${language || i18n.resolvedLanguage || 'en'}:${text || ''}`;
  const [playback, setPlayback] = useState({ key: '', status: 'idle' });
  const status = playback.key === contentKey ? playback.status : 'idle';

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setPlayback({ key: contentKey, status: 'idle' });
  }, [supported, contentKey]);

  useEffect(() => {
    if (!supported) return undefined;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    return () => window.speechSynthesis.cancel();
  }, [supported, contentKey]);

  const speak = useCallback(() => {
    if (!supported || !text?.trim()) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.trim());
    utterance.lang = language || i18n.resolvedLanguage || 'en';
    utterance.rate = 0.95;
    utterance.onend = () => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setPlayback({ key: contentKey, status: 'idle' });
    };
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return;
      utteranceRef.current = null;
      setPlayback({ key: contentKey, status: event.error === 'canceled' || event.error === 'interrupted' ? 'idle' : 'error' });
    };
    utteranceRef.current = utterance;
    setPlayback({ key: contentKey, status: 'speaking' });
    window.speechSynthesis.speak(utterance);
  }, [supported, text, language, i18n.resolvedLanguage, contentKey]);

  const pause = useCallback(() => {
    if (!supported || status !== 'speaking') return;
    window.speechSynthesis.pause();
    setPlayback({ key: contentKey, status: 'paused' });
  }, [supported, status, contentKey]);

  const resume = useCallback(() => {
    if (!supported || status !== 'paused') return;
    window.speechSynthesis.resume();
    setPlayback({ key: contentKey, status: 'speaking' });
  }, [supported, status, contentKey]);

  return { supported, status, speak, pause, resume, stop };
}
