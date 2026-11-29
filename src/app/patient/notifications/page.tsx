'use client';

import { Bell, CheckCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { store, useAppState } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

export default function NotificationsPage() {
  const { t } = useTranslation();
  const state = useAppState();
  const notifications = state.notifications;

  return (
    <RequireVisit>
      <div className="container-page max-w-2xl py-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl md:text-[28px]">{t('notifications.title')}</h1>
          {notifications.some((n) => !n.read) ? (
            <Button variant="ghost" size="sm" onClick={() => store.markNotificationsRead()}>
              <CheckCheck size={16} aria-hidden />
              {t('notifications.markAllRead')}
            </Button>
          ) : null}
        </div>

        {notifications.length === 0 ? (
          <div className="mt-6">
            <EmptyState icon={Bell} title={t('notifications.empty')} />
          </div>
        ) : (
          <ul className="mt-6 space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={cn(
                  'rounded-card border p-4 transition-colors',
                  n.read ? 'bg-surface opacity-70' : 'bg-surface border-primary/30',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-text">{n.title}</p>
                    <p className="mt-1 text-sm text-muted">{n.body}</p>
                    <p className="mt-2 text-xs text-muted">
                      {new Date(n.createdAt).toLocaleString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                        day: 'numeric',
                        month: 'short',
                      })}
                    </p>
                  </div>
                  {!n.read ? (
                    <button
                      type="button"
                      onClick={() => store.markNotificationsRead([n.id])}
                      className="h-2 w-2 shrink-0 rounded-full bg-primary"
                      aria-label={t('notifications.markAllRead')}
                    />
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </RequireVisit>
  );
}
