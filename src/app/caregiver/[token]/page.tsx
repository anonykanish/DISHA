'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusIndicator } from '@/components/ui/badge';
import { currentDepartment, queuePositionFor, store, useAppState } from '@/lib/demo/store';
import { estimatedWaitMinutes } from '@/lib/queue';
import { queueStatusVariant } from '@/lib/status';
import { floorLabel } from '@/components/map/route-steps';

export default function CaregiverPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const { t } = useTranslation();
  const state = useAppState();
  const [code, setCode] = useState('');

  const token = params?.token ? decodeURIComponent(params.token) : '';
  const visit = state.visit;
  const matched =
    visit && (visit.guestCode === token || visit.visitId === token || visit.id === token)
      ? visit
      : null;

  const dept = matched ? currentDepartment(state) : null;
  const pos = dept ? queuePositionFor(state, dept.id) : null;
  const ticket = matched && dept
    ? state.queues.find((q) => q.visitId === matched.id && q.departmentId === dept.id)
    : null;
  const wait = pos && dept ? estimatedWaitMinutes(pos.ahead, dept.averageServiceMinutes) : 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-page flex h-16 items-center justify-between">
        <Logo withWordmark />
      </header>

      <main className="container-page flex flex-1 flex-col py-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center gap-2 text-primary">
            <HeartHandshake size={22} aria-hidden />
            <h1 className="text-2xl">{t('caregiver.title')}</h1>
          </div>
          <p className="text-muted">{t('caregiver.subtitle')}</p>

          {!matched ? (
            <form
              className="mt-6 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (code.trim()) router.push(`/caregiver/${encodeURIComponent(code.trim())}`);
              }}
            >
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t('caregiver.tokenPlaceholder')}
                aria-label={t('caregiver.tokenPlaceholder')}
              />
              <Button type="submit">{t('caregiver.viewVisit')}</Button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="rounded-card border bg-surface p-5">
                <p className="text-xs uppercase tracking-wide text-muted">{t('onboarding.visitId')}</p>
                <p className="font-display text-2xl font-bold text-text">{matched.visitId}</p>
                {matched.displayName ? <p className="mt-1 text-sm text-muted">{matched.displayName}</p> : null}
              </div>

              {dept ? (
                <div className="rounded-card border bg-surface p-5">
                  <h2 className="text-sm font-semibold text-text">{t('caregiver.nextStop')}</h2>
                  <p className="mt-2 font-display text-xl font-bold text-text">{t(dept.nameKey)}</p>
                  <p className="mt-1 text-sm text-muted">
                    {floorLabel(dept.floor, t)} · {t('dashboard.counter')} {dept.counter}
                  </p>
                  <Button
                    className="mt-4"
                    onClick={() => {
                      store.setDestination(dept.nodeId);
                      router.push('/patient/navigation');
                    }}
                  >
                    {t('dashboard.navigate')}
                    <ArrowRight size={16} aria-hidden />
                  </Button>
                </div>
              ) : null}

              {ticket && pos ? (
                <div className="rounded-card border bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-text">{t('caregiver.queue')}</h2>
                    <StatusIndicator variant={queueStatusVariant(ticket.status)} label={t(`queue.${ticket.status}`)} />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-xs text-muted">{t('queue.token')}</p>
                      <p className="text-lg font-bold text-text">{ticket.token}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">{t('queue.ahead')}</p>
                      <p className="text-lg font-bold text-text">{pos.ahead}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted">{t('queue.estimatedWait')}</p>
                      <p className="text-lg font-bold text-text">{wait} {t('queue.minutes')}</p>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          )}

          {token && !matched ? (
            <p className="mt-4 rounded-card border bg-surface p-4 text-sm text-warning">{t('caregiver.invalid')}</p>
          ) : null}
        </div>
      </main>
    </div>
  );
}
