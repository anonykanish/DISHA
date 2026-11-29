'use client';

import { useTranslation } from 'react-i18next';
import { LandingHeader } from '@/components/layout/landing-header';
import { SiteFooter } from '@/components/layout/site-footer';

export default function AccessibilityPage() {
  const { t } = useTranslation();
  const sections = t('accessibility.sections', { returnObjects: true }) as { title: string; body: string }[];

  return (
    <div className="min-h-dvh">
      <LandingHeader />
      <main className="container-page max-w-3xl py-14">
        <h1 className="text-3xl">{t('accessibility.title')}</h1>
        <p className="mt-4 text-[17px] text-muted">{t('accessibility.lead')}</p>

        <div className="mt-10 space-y-6">
          {sections.map((s, i) => (
            <section key={i} className="border-t border-border pt-6">
              <h2 className="text-lg">{s.title}</h2>
              <p className="mt-2 text-muted">{s.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-12 rounded-card border bg-surface p-4 text-sm text-muted">
          {t('accessibility.note')}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
