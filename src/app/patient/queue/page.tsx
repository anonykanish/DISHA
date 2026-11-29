'use client';

import { RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { SmartWait } from '@/components/smart-wait';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/badge';
import { currentDepartment, queuePositionFor, store, useAppState } from '@/lib/demo/store';
import { estimatedWaitMinutes } from '@/lib/queue';
import { queueStatusVariant } from '@/lib/status';
import { useToast } from '@/components/ui/toast';

export default function QueuePage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const state = useAppState();
  const dept = currentDepartment(state);

  const position = dept ? queuePositionFor(state, dept.id) : null;
  const ticket = state.queues.find(
    (q) => q.visitId === state.visit?.id && dept && q.departmentId === dept.id,
  );
  const wait = position && dept ? estimatedWaitMinutes(position.ahead, dept.averageServiceMinutes) : 0;

  return (
    <RequireVisit>
      <div className="container-page max-w-3xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('queue.title')}</h1>

        {!dept || !ticket ? (
          <p className="mt-6 rounded-card border bg-surface p-6 text-muted">{t('queue.noQueue')}</p>
        ) : (
          <div className="mt-6 space-y-4">
            <section className="rounded-card border bg-surface p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-muted">{t(dept.nameKey)}</p>
                  <p className="mt-1 font-display text-3xl font-bold text-text">{ticket.token}</p>
                </div>
                <StatusIndicator
                  variant={queueStatusVariant(ticket.status)}
                  label={t(`queue.${ticket.status}`)}
                  pulse={ticket.status === 'waiting'}
                />
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted">{t('queue.serving')}</p>
                  <p className="mt-1 text-xl font-bold text-text">{position?.servingToken ?? '—'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">{t('queue.ahead')}</p>
                  <p className="mt-1 text-xl font-bold text-text">{position?.ahead ?? 0}</p>
                </div>
                <div>
                  <p className="text-xs text-muted">{t('queue.estimatedWait')}</p>
                  <p className="mt-1 text-xl font-bold text-text">
                    {wait} {t('queue.minutes')}
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-2 gap-4 border-t pt-4 text-sm">
                <div>
                  <dt className="text-muted">{t('dashboard.counter')}</dt>
                  <dd className="font-semibold text-text">{ticket.counter}</dd>
                </div>
                <div>
                  <dt className="text-muted">{t('dashboard.lastUpdated')}</dt>
                  <dd className="font-semibold text-text">
                    {new Date(state.queueStates[dept.id]?.lastUpdated ?? Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-muted">{t('queue.estimateNote')}</p>

              {ticket.status === 'missed' ? (
                <div className="mt-5 rounded-lg border border-error/30 bg-error/10 p-4">
                  <h2 className="text-sm font-semibold text-error">{t('queue.missedTitle')}</h2>
                  <p className="mt-1 text-sm text-muted">{t('queue.missedBody')}</p>
                  <Button
                    variant="danger"
                    size="sm"
                    className="mt-3"
                    onClick={() => {
                      store.requestRecovery(ticket.id);
                      toast({ title: t('queue.recovered'), variant: 'success' });
                    }}
                  >
                    <RotateCcw size={15} aria-hidden />
                    {t('queue.requestRecovery')}
                  </Button>
                </div>
              ) : null}
            </section>

            <SmartWait />
          </div>
        )}
      </div>
    </RequireVisit>
  );
}
