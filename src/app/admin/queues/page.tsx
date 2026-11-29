'use client';

import { Check, Pause, Play, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/badge';
import { store, useAppState } from '@/lib/demo/store';

export default function AdminQueuesPage() {
  const { t } = useTranslation();
  const state = useAppState();

  return (
    <div className="container-page max-w-5xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.queues')}</h1>
      <p className="mt-1 text-sm text-muted">{t('admin.demoNote')}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {state.departments.map((dept) => {
          const qs = state.queueStates[dept.id];
          const tickets = state.queues.filter((q) => q.departmentId === dept.id);
          const waiting = tickets.filter((q) => q.status === 'waiting' || q.status === 'approaching').length;
          const serving = tickets.find((q) => q.status === 'called');

          return (
            <section key={dept.id} className="rounded-card border bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-text">{t(dept.nameKey)}</h2>
                  <p className="text-xs text-muted">
                    {t('dashboard.counter')} {dept.counter} · {t('map.floor')} {dept.floor}
                  </p>
                </div>
                {qs.paused ? (
                  <StatusIndicator variant="warning" label={t('queue.paused')} />
                ) : (
                  <StatusIndicator variant="success" label={t('queue.resumed')} pulse />
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-center">
                <div className="rounded-lg bg-surface-2 px-3 py-2">
                  <p className="text-xs text-muted">{t('queue.serving')}</p>
                  <p className="text-lg font-bold text-text">{serving?.token ?? '—'}</p>
                </div>
                <div className="rounded-lg bg-surface-2 px-3 py-2">
                  <p className="text-xs text-muted">{t('queue.ahead')}</p>
                  <p className="text-lg font-bold text-text">{waiting}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={() => store.callNext(dept.id)} disabled={qs.paused}>
                  <Play size={14} aria-hidden />
                  {t('admin.callNext')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => store.markTicket(dept.id, 'completed')} disabled={!serving}>
                  <Check size={14} aria-hidden />
                  {t('admin.markComplete')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => store.markTicket(dept.id, 'missed')} disabled={!serving}>
                  <X size={14} aria-hidden />
                  {t('admin.markMissed')}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => store.togglePause(dept.id)}
                >
                  {qs.paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
                  {qs.paused ? t('admin.resumeQueue') : t('admin.pauseQueue')}
                </Button>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
