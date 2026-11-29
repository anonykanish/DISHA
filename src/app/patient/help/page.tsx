'use client';

import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';

export default function HelpPage() {
  const { t } = useTranslation();
  const sections = t('help.sections', { returnObjects: true }) as { title: string; body: string }[];

  return (
    <RequireVisit>
      <div className="container-page max-w-2xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('help.title')}</h1>
        <p className="mt-1 text-muted">{t('help.lead')}</p>

        <div className="mt-6 space-y-4">
          {sections.map((s, i) => (
            <section key={i} className="rounded-card border bg-surface p-5">
              <h2 className="text-base font-semibold text-text">{s.title}</h2>
              <p className="mt-2 text-sm text-muted">{s.body}</p>
            </section>
          ))}
        </div>

        <p className="mt-6 rounded-card border bg-surface p-4 text-sm text-muted">{t('help.contact')}</p>
      </div>
    </RequireVisit>
  );
}
