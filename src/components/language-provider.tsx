'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import i18n from '@/lib/i18n';
import { LANGUAGES, type LanguageCode } from '@/lib/i18n/languages';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (l: LanguageCode) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    const stored = localStorage.getItem('disha-language') as LanguageCode | null;
    const initial =
      stored && LANGUAGES.some((l) => l.code === stored) ? stored : 'en';
    setLanguageState(initial);
    void i18n.changeLanguage(initial);
  }, []);

  const setLanguage = (l: LanguageCode) => {
    setLanguageState(l);
    localStorage.setItem('disha-language', l);
    void i18n.changeLanguage(l);
    document.documentElement.lang = l;
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({ language, setLanguage }), [language]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
