'use client';

import Link from 'next/link';
import { Map as MapIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { StatusIndicator } from '@/components/ui/badge';
import { store, useAppState } from '@/lib/demo/store';
import { journeyStatusVariant } from '@/lib/status';
import { departmentById } from '@/lib/demo/data';
import { floorLabel } from '@/components/map/route-steps';

export default function JourneyPage() {
  const { t } = useTranslation();
  const state = useAppState();

  const steps = [...state.journey].sort((a, b) => a.order - b.order);
  const completed = steps.filter((s) => s.status === 'completed').length;
  const progress = steps.length ? Math.round((completed / steps.length) * 100) : 0;

  return (
    <RequireVisit>
      <div className="container-page max-w-2xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('journey.title')}</h1>

        {steps.length === 0 ? (
          <p className="mt-6 rounded-card border bg-surface p-6 text-muted">{t('journey.noJourney')}</p>
        ) : (
          <>
            <section className="mt-6 rounded-card border bg-surface p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-text">{t('journey.progress')}</span>
                <span className="text-muted">
                  {completed} / {steps.length}
                </span>
              </div>
              <Progress value={progress} className="mt-3" />
            </section>

            <ol className="mt-6 space-y-0">
              {steps.map((step, i) => {
                const d = departmentById(step.departmentId);
                if (!d) return null;
                const token = state.queues.find(
                  (q) => q.visitId === state.visit?.id && q.departmentId === step.departmentId,
                );
                const isLast = i === steps.length - 1;
                return (
                  <li key={step.id} className="relative flex gap-4 pb-6">
                    {!isLast ? (
                      <span className="absolute left-[9px] top-6 h-full w-px bg-border" aria-hidden />
                    ) : null}
                    <span
                      className={`relative z-10 mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                        step.status === 'completed'
                          ? 'border-primary bg-primary'
                          : step.status === 'current'
                            ? 'border-primary bg-surface'
                            : 'border-border bg-surface'
                      }`}
                      aria-hidden
                    >
                      {step.status === 'completed' ? (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      ) : null}
                    </span>

                    <div className="flex-1 rounded-card border bg-surface p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-text">{t(d.nameKey)}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            {floorLabel(d.floor, t)} · {t('dashboard.counter')} {d.counter}
                          </p>
                        </div>
                        <StatusIndicator
                          variant={journeyStatusVariant(step.status)}
                          label={t(`journey.${step.status}`)}
                        />
                      </div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm text-muted">
                          {token ? (
                            <>
                              {t('journey.queueToken')}:{' '}
                              <span className="font-semibold text-text">{token.token}</span>
                            </>
                          ) : null}
                        </span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            store.setDestination(d.nodeId);
                            window.location.href = '/patient/navigation';
                          }}
                        >
                          <MapIcon size={15} aria-hidden />
                          {t('journey.navigate')}
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
    </RequireVisit>
  );
}
