'use client';

import Link from 'next/link';
import { ArrowRight, AudioLines, Languages, MapPin, QrCode, Timer, Accessibility as AccessibilityIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LandingHeader } from '@/components/layout/landing-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { HeroIllustration } from '@/components/landing/hero-illustration';
import { Button } from '@/components/ui/button';

const featureIcons = [MapPin, Timer, Languages, QrCode, AccessibilityIcon, AudioLines];

export default function LandingPage() {
  const { t } = useTranslation();
  const steps = t('landing.steps', { returnObjects: true }) as { title: string; desc: string }[];
  const features = t('landing.features', { returnObjects: true }) as { title: string; desc: string }[];
  const accPoints = t('landing.accessibilityPoints', { returnObjects: true }) as string[];

  return (
    <div className="min-h-dvh">
      <LandingHeader />

      {/* Hero */}
      <section className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-primary">
            {t('brand.message')}
          </p>
          <h1 className="text-[32px] leading-tight md:text-[40px]">
            {t('landing.heroTitle')}
          </h1>
          <p className="mt-4 max-w-xl text-[17px] text-muted">
            {t('landing.heroDescription')}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/onboarding">
                {t('landing.primaryCta')}
                <ArrowRight size={18} aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/demo">{t('landing.secondaryCta')}</Link>
            </Button>
          </div>
          <p className="mt-5 max-w-md text-xs text-muted">{t('landing.demoDisclaimer')}</p>
        </div>
        <HeroIllustration className="w-full" />
      </section>

      {/* How it works */}
      <section id="how-it-works" className="border-t bg-surface">
        <div className="container-page py-14 md:py-16">
          <h2 className="text-2xl md:text-[28px]">{t('landing.howTitle')}</h2>
          <p className="mt-1 text-muted">{t('landing.howSubtitle')}</p>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="font-display text-4xl font-bold leading-none text-primary/25">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-text">{step.title}</h3>
                  <p className="mt-1 text-sm text-muted">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section className="container-page py-14 md:py-16">
        <h2 className="text-2xl md:text-[28px]">{t('landing.featureTitle')}</h2>
        <div className="mt-8 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => {
            const Icon = featureIcons[i % featureIcons.length];
            return (
              <div key={i} className="border-t-2 border-border pt-4">
                <Icon size={22} className="text-primary" aria-hidden />
                <h3 className="mt-3 text-base font-semibold text-text">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Accessibility */}
      <section className="border-t bg-surface">
        <div className="container-page grid gap-8 py-14 md:grid-cols-2 md:py-16">
          <div>
            <h2 className="text-2xl md:text-[28px]">{t('landing.accessibilityTitle')}</h2>
            <p className="mt-4 text-muted">{t('landing.accessibilityBody')}</p>
          </div>
          <ul className="space-y-3">
            {accPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-text">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
