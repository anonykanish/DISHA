'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { LanguageSelector } from '@/components/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

export function LandingHeader() {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-bg/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label="DISHA home">
          <Logo withWordmark />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          <Button asChild variant="ghost" size="sm">
            <a href="/#how-it-works">{t('nav.howItWorks')}</a>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link href="/accessibility">{t('nav.accessibility')}</Link>
          </Button>
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageSelector />
          <ThemeToggle />
          <Button asChild variant="outline" size="sm" className="ml-1 hidden sm:inline-flex">
            <Link href="/staff/login">{t('nav.staffLogin')}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
