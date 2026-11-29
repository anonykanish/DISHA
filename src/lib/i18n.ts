'use client';

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './i18n/locales/en';
import hi from './i18n/locales/hi';
import pa from './i18n/locales/pa';
import bn from './i18n/locales/bn';
import mr from './i18n/locales/mr';
import ta from './i18n/locales/ta';
import te from './i18n/locales/te';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
  pa: { translation: pa },
  bn: { translation: bn },
  mr: { translation: mr },
  ta: { translation: ta },
  te: { translation: te },
} as const;

i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  supportedLngs: ['en', 'hi', 'pa', 'bn', 'mr', 'ta', 'te'],
  interpolation: { escapeValue: false },
  returnNull: false,
  returnEmptyString: false,
  react: { useSuspense: false },
});

export default i18n;
