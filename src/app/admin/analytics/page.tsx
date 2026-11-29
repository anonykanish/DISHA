'use client';

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTranslation } from 'react-i18next';
import { useAppState } from '@/lib/demo/store';

export default function AdminAnalyticsPage() {
  const { t } = useTranslation();
  const state = useAppState();

  const queueData = useMemo(() => {
    return state.departments
      .map((d) => {
        const waiting = state.queues.filter(
          (q) => q.departmentId === d.id && (q.status === 'waiting' || q.status === 'approaching'),
        ).length;
        return { name: t(d.nameKey), waiting, avgWait: Math.round(waiting * d.averageServiceMinutes) };
      })
      .filter((d) => d.waiting > 0)
      .slice(0, 10);
  }, [state.departments, state.queues, t]);

  const totals = useMemo(() => ({
    tickets: state.queues.length,
    completed: state.queues.filter((q) => q.status === 'completed').length,
    waiting: state.queues.filter((q) => q.status === 'waiting' || q.status === 'approaching').length,
    missed: state.queues.filter((q) => q.status === 'missed').length,
  }), [state.queues]);

  return (
    <div className="container-page max-w-5xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.analytics')}</h1>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Stat label={t('admin.queues')} value={String(totals.tickets)} />
        <Stat label={t('queue.waiting')} value={String(totals.waiting)} />
        <Stat label={t('queue.completed')} value={String(totals.completed)} />
        <Stat label={t('queue.missed')} value={String(totals.missed)} />
      </div>

      <section className="mt-6 rounded-card border bg-surface p-5">
        <h2 className="text-sm font-semibold text-text">{t('queue.estimatedWait')} · {t('queue.ahead')}</h2>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={queueData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgb(var(--muted))' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'rgb(var(--muted))' }} />
              <Tooltip
                contentStyle={{
                  background: 'rgb(var(--surface))',
                  border: '1px solid rgb(var(--border))',
                  borderRadius: 8,
                  color: 'rgb(var(--text))',
                }}
              />
              <Bar dataKey="waiting" fill="rgb(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border bg-surface p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-text">{value}</p>
    </div>
  );
}
