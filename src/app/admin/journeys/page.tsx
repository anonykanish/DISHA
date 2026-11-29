'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Plus, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { StatusIndicator } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { store, useAppState } from '@/lib/demo/store';
import { departmentById } from '@/lib/demo/data';
import { journeyStatusVariant } from '@/lib/status';
import { Route as RouteIcon } from 'lucide-react';

export default function AdminJourneysPage() {
  const { t } = useTranslation();
  const state = useAppState();
  const [addDept, setAddDept] = useState('');

  const steps = [...state.journey].sort((a, b) => a.order - b.order);

  return (
    <div className="container-page max-w-2xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.journeys')}</h1>

      {!state.visit ? (
        <div className="mt-6">
          <EmptyState
            icon={RouteIcon}
            title={t('journey.noJourney')}
            description={t('dashboard.startPrompt')}
          />
        </div>
      ) : (
        <>
          <p className="mt-2 text-sm text-muted">
            {state.visit.visitId} · {t(`onboarding.purpose.${state.visit.purpose}`)}
          </p>

          <section className="mt-6 rounded-card border bg-surface p-4">
            <h2 className="text-sm font-semibold text-text">{t('admin.addStep')}</h2>
            <div className="mt-3 flex gap-2">
              <Select
                value={addDept}
                onValueChange={setAddDept}
                placeholder={t('dashboard.department')}
                ariaLabel={t('dashboard.department')}
                options={state.departments.map((d) => ({ value: d.id, label: t(d.nameKey) }))}
              />
              <Button
                onClick={() => {
                  if (addDept) {
                    store.addJourneyStep(addDept);
                    setAddDept('');
                  }
                }}
                disabled={!addDept}
              >
                <Plus size={16} aria-hidden />
                {t('common.add')}
              </Button>
            </div>
          </section>

          <ol className="mt-6 space-y-2">
            {steps.map((step) => {
              const d = departmentById(step.departmentId);
              if (!d) return null;
              return (
                <li key={step.id} className="flex items-center gap-3 rounded-card border bg-surface p-3">
                  <span className="w-6 text-center text-sm font-semibold text-muted">{step.order}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-text">{t(d.nameKey)}</p>
                    <StatusIndicator
                      variant={journeyStatusVariant(step.status)}
                      label={t(`journey.${step.status}`)}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex gap-1">
                    {step.status === 'current' ? (
                      <Button size="icon" variant="secondary" onClick={() => store.completeStep(step.id)} aria-label={t('admin.completeStep')}>
                        <Check size={15} aria-hidden />
                      </Button>
                    ) : null}
                    {step.status === 'upcoming' ? (
                      <>
                        <Button size="icon" variant="ghost" onClick={() => store.moveJourneyStep(step.id, -1)} aria-label={t('admin.moveUp')}>
                          <ArrowUp size={15} aria-hidden />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => store.moveJourneyStep(step.id, 1)} aria-label={t('admin.moveDown')}>
                          <ArrowDown size={15} aria-hidden />
                        </Button>
                      </>
                    ) : null}
                    {step.status !== 'completed' ? (
                      <Button size="icon" variant="ghost" onClick={() => store.removeJourneyStep(step.id)} aria-label={t('admin.removeStep')}>
                        <Trash2 size={15} aria-hidden />
                      </Button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
