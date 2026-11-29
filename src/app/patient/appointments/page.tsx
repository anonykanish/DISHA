'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/badge';
import { useAppState } from '@/lib/demo/store';
import { departmentById } from '@/lib/demo/data';
import { queueStatusVariant } from '@/lib/status';

export default function AppointmentsPage() {
  const { t } = useTranslation();
  const state = useAppState();
  const visit = state.visit;

  return (
    <RequireVisit>
      <div className="container-page max-w-3xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('appointments.title')}</h1>

        {!visit ? (
          <p className="mt-6 text-muted">{t('appointments.noAppointments')}</p>
        ) : (
          <section className="mt-6 rounded-card border bg-surface p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-display text-2xl font-bold text-text">{visit.visitId}</p>
                <p className="mt-1 text-sm text-muted">
                  {visit.displayName ?? t('common.demo')} · {t(`onboarding.purpose.${visit.purpose}`)}
                </p>
              </div>
              <StatusIndicator variant="success" label={t('appointments.active')} />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t pt-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-muted">{t('onboarding.guestCredential')}</dt>
                <dd className="font-semibold text-text">{visit.guestCode}</dd>
              </div>
              <div>
                <dt className="text-muted">{t('appointments.createdAt')}</dt>
                <dd className="font-semibold text-text">{new Date(visit.createdAt).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-muted">{t('common.language')}</dt>
                <dd className="font-semibold text-text">{visit.language.toUpperCase()}</dd>
              </div>
            </dl>

            <div className="mt-5">
              <h2 className="text-sm font-semibold text-text">{t('dashboard.queueTitle')}</h2>
              <ul className="mt-3 space-y-2">
                {state.queues
                  .filter((q) => q.visitId === visit.id)
                  .map((q) => {
                    const d = departmentById(q.departmentId);
                    if (!d) return null;
                    return (
                      <li key={q.id} className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2.5">
                        <div>
                          <p className="text-sm font-medium text-text">{t(d.nameKey)}</p>
                          <p className="text-xs text-muted">{q.token}</p>
                        </div>
                        <StatusIndicator variant={queueStatusVariant(q.status)} label={t(`queue.${q.status}`)} />
                      </li>
                    );
                  })}
              </ul>
            </div>

            <Button asChild variant="outline" className="mt-5">
              <Link href="/patient/journey">
                {t('appointments.viewJourney')}
                <ArrowRight size={16} aria-hidden />
              </Link>
            </Button>
          </section>
        )}
      </div>
    </RequireVisit>
  );
}
