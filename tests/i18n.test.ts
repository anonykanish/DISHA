import { describe, expect, it } from 'vitest';
import en from '@/lib/i18n/locales/en';
import hi from '@/lib/i18n/locales/hi';
import pa from '@/lib/i18n/locales/pa';
import bn from '@/lib/i18n/locales/bn';
import mr from '@/lib/i18n/locales/mr';
import ta from '@/lib/i18n/locales/ta';
import te from '@/lib/i18n/locales/te';
import { LANGUAGES } from '@/lib/i18n/languages';

// Keys that must be translated in every locale (patient-facing essentials).
const CORE_KEYS = [
  'brand.tagline',
  'common.back',
  'common.continue',
  'common.language',
  'common.getHelp',
  'landing.heroTitle',
  'landing.primaryCta',
  'onboarding.step1Title',
  'onboarding.startVisit',
  'onboarding.wheelchair',
  'dashboard.nextStop',
  'dashboard.navigate',
  'dashboard.queueTitle',
  'queue.title',
  'queue.waiting',
  'queue.estimatedWait',
  'queue.stayNearby',
  'map.title',
  'map.ground',
  'map.destination',
  'map.wheelchairMode',
  'departments.registration',
  'departments.pharmacy',
  'departments.lab',
  'facilities.entrance',
  'facilities.toilet',
  'journey.title',
  'assistant.title',
  'assistant.speak',
  'settings.title',
  'settings.wheelchair',
  'help.title',
  'errors.generic',
];

function getByPath(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') return (acc as Record<string, unknown>)[key];
    return undefined;
  }, obj);
}

const locales: Record<string, unknown> = { en, hi, pa, bn, mr, ta, te };

describe('i18n completeness', () => {
  it('supports exactly the declared languages', () => {
    expect(Object.keys(locales).sort()).toEqual(
      LANGUAGES.map((l) => l.code).sort(),
    );
  });

  for (const [code, locale] of Object.entries(locales)) {
    it(`${code} provides every core key with a non-empty value`, () => {
      for (const key of CORE_KEYS) {
        const value = getByPath(locale, key);
        expect(value, `${code} is missing "${key}"`).toBeTypeOf('string');
        expect((value as string).trim().length, `${code} has empty "${key}"`).toBeGreaterThan(0);
      }
    });
  }

  it('English is the complete source-of-truth', () => {
    expect(getByPath(en, 'departments.cardiology')).toBe('Cardiology');
    expect(getByPath(en, 'queue.missed')).toBe('Missed');
  });
});
