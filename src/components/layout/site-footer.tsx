'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';

export function SiteFooter() {
  const { t } = useTranslation();
  return (
    <footer className="no-print border-t bg-surface">
      <div className="container-page py-10">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-3">
            <Logo withWordmark />
            <p className="max-w-xs text-sm text-muted">{t('brand.tagline')}</p>
          </div>
          <FooterCol
            heading={t('nav.howItWorks')}
            links={[
              { label: t('landing.footer.about'), href: '/about' },
              { label: t('nav.accessibility'), href: '/accessibility' },
              { label: t('nav.demo'), href: '/demo' },
            ]}
          />
          <FooterCol
            heading={t('landing.footer.contact')}
            links={[
              { label: t('landing.footer.privacy'), href: '/about#privacy' },
              { label: t('landing.footer.contact'), href: '/about#contact' },
              { label: t('nav.staffLogin'), href: '/staff/login' },
            ]}
          />
          <div className="space-y-2 text-sm text-muted">
            <p className="font-semibold text-text">{t('landing.footer.disclaimer')}</p>
            <p>{t('landing.footer.rights')}</p>
            <p className="text-xs">{t('landing.demoDisclaimer')}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({
  heading,
  links,
}: {
  heading: string;
  links: { label: string; href: string }[];
}) {
  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-text">{heading}</h3>
      <ul className="space-y-1.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted transition-colors hover:text-text">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
