'use client';

import { useTranslation } from 'react-i18next';
import { LandingHeader } from '@/components/layout/landing-header';
import { SiteFooter } from '@/components/layout/site-footer';

export default function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-dvh">
      <LandingHeader />
      <main className="container-page max-w-3xl py-14">
        <h1 className="text-3xl">{t('about.title')}</h1>
        <p className="mt-4 text-[17px] text-muted">{t('about.lead')}</p>

        <section className="mt-12">
          <h2 className="text-xl">{t('about.problemTitle')}</h2>
          <p className="mt-3 text-muted">{t('about.problemBody')}</p>
        </section>

        <section className="mt-10">
          <h2 className="text-xl">{t('about.solutionTitle')}</h2>
          <p className="mt-3 text-muted">{t('about.solutionBody')}</p>
        </section>

        <section id="privacy" className="mt-10">
          <h2 className="text-xl">{t('about.privacyTitle')}</h2>
          <p className="mt-3 text-muted">{t('about.privacyBody')}</p>
        </section>

        <section id="contact" className="mt-10">
          <h2 className="text-xl">{t('about.contactTitle')}</h2>
          <p className="mt-3 text-muted">{t('about.contactBody')}</p>
        </section>

        <p className="mt-12 rounded-card border bg-surface p-4 text-sm text-warning">
          {t('about.disclaimer')}
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
