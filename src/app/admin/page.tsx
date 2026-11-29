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
import { StatusIndicator } from '@/components/ui/badge';
import { useAppState } from '@/lib/demo/store';
import { departmentById } from '@/lib/demo/data';

export default function AdminOverviewPage() {
  const { t } = useTranslation();
  const state = useAppState();

  const stats = useMemo(() => {
    const activeQueues = Object.values(state.queueStates).filter(
      (q) =>
        !q.paused &&
        state.queues.some(
          (tk) => tk.departmentId === q.departmentId && tk.status !== 'completed' && tk.status !== 'cancelled' && tk.status !== 'missed',
        ),
    ).length;
    return {
      visits: state.visitLog.length,
      activeQueues,
      feedback: state.feedback.length,
      openFeedback: state.feedback.filter((f) => !f.resolved).length,
    };
  }, [state]);

  const chartData = useMemo(() => {
    const counts = new Map<string, number>();
    for (const log of state.visitLog) {
      const dept = departmentById(log.departmentId);
      const name = dept ? dept.name : log.departmentId;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()].map(([name, visits]) => ({ name, visits })).slice(0, 8);
  }, [state.visitLog]);

  return (
    <div className="container-page max-w-6xl py-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl md:text-[28px]">{t('admin.overview')}</h1>
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
          {t('admin.demoNote')}
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t('admin.totalVisits')} value={String(stats.visits)} />
        <StatCard label={t('admin.activeQueues')} value={String(stats.activeQueues)} />
        <StatCard label={t('admin.feedback')} value={String(stats.feedback)} />
        <StatCard label={t('admin.announcements')} value={String(state.announcements.filter((a) => a.active).length)} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border bg-surface p-5">
          <h2 className="text-sm font-semibold text-text">{t('admin.analytics')}</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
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
                <Bar dataKey="visits" fill="rgb(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-card border bg-surface p-5">
          <h2 className="text-sm font-semibold text-text">{t('admin.feedback')}</h2>
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {state.feedback.length === 0 ? (
              <li className="text-sm text-muted">{t('common.notAvailable')}</li>
            ) : (
              state.feedback.slice(0, 8).map((f) => (
                <li key={f.id} className="rounded-lg bg-surface-2 px-3 py-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-text">{'★'.repeat(f.rating)}</span>
                    <StatusIndicator variant={f.resolved ? 'neutral' : 'info'} label={f.resolved ? t('admin.resolved') : t('admin.overview')} />
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">{f.message || t('feedback.categories.' + f.category)}</p>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border bg-surface p-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-text">{value}</p>
    </div>
  );
}
