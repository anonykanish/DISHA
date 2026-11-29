'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LandingHeader } from '@/components/layout/landing-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { Button } from '@/components/ui/button';

export default function DemoPage() {
  const { t } = useTranslation();
  const bullets = t('demo.bullets', { returnObjects: true }) as string[];

  return (
    <div className="min-h-dvh">
      <LandingHeader />
      <main className="container-page max-w-3xl py-14">
        <h1 className="text-3xl">{t('demo.title')}</h1>
        <p className="mt-4 text-[17px] text-muted">{t('demo.lead')}</p>

        <Button asChild size="lg" className="mt-8">
          <Link href="/onboarding">
            {t('demo.start')}
            <ArrowRight size={18} aria-hidden />
          </Link>
        </Button>

        <h2 className="mt-12 text-lg">{t('demo.whatYoullSee')}</h2>
        <ul className="mt-4 space-y-3">
          {bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-3 text-sm text-text">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
              {b}
            </li>
          ))}
        </ul>
      </main>
      <SiteFooter />
    </div>
  );
}
