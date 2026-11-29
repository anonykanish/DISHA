'use client';

import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/badge';
import { EmptyState } from '@/components/ui/empty-state';
import { MessageSquare } from 'lucide-react';
import { store, useAppState } from '@/lib/demo/store';

export default function AdminFeedbackPage() {
  const { t } = useTranslation();
  const state = useAppState();

  return (
    <div className="container-page max-w-3xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.feedback')}</h1>

      {state.feedback.length === 0 ? (
        <div className="mt-6">
          <EmptyState icon={MessageSquare} title={t('notifications.empty')} />
        </div>
      ) : (
        <ul className="mt-6 space-y-2">
          {state.feedback.map((f) => (
            <li key={f.id} className="rounded-card border bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-warning">{'★'.repeat(f.rating)}</span>
                  <span className="text-xs text-muted">{t(`feedback.categories.${f.category}`)}</span>
                </div>
                <StatusIndicator variant={f.resolved ? 'neutral' : 'info'} label={f.resolved ? t('admin.resolved') : t('common.demo')} />
              </div>
              {f.message ? <p className="mt-2 text-sm text-text">{f.message}</p> : null}
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-muted">
                  {new Date(f.createdAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                </span>
                {!f.resolved ? (
                  <Button variant="outline" size="sm" onClick={() => store.resolveFeedback(f.id)}>
                    <Check size={14} aria-hidden />
                    {t('admin.resolve')}
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
