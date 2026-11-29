'use client';

import { useTranslation } from 'react-i18next';
import { Badge } from '@/components/ui/badge';
import { useAppState } from '@/lib/demo/store';

export default function AdminDepartmentsPage() {
  const { t } = useTranslation();
  const state = useAppState();

  return (
    <div className="container-page max-w-5xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.departments')}</h1>

      <div className="mt-6 overflow-x-auto rounded-card border bg-surface">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b text-xs uppercase tracking-wide text-muted">
              <th className="px-4 py-3 font-medium">{t('dashboard.department')}</th>
              <th className="px-4 py-3 font-medium">{t('map.floor')}</th>
              <th className="px-4 py-3 font-medium">{t('dashboard.block')}</th>
              <th className="px-4 py-3 font-medium">{t('dashboard.counter')}</th>
              <th className="px-4 py-3 font-medium">{t('queue.estimatedWait')}</th>
              <th className="px-4 py-3 font-medium">{t('dashboard.status')}</th>
            </tr>
          </thead>
          <tbody>
            {state.departments.map((d) => (
              <tr key={d.id} className="border-b last:border-0 hover:bg-surface-2">
                <td className="px-4 py-3 font-medium text-text">{t(d.nameKey)}</td>
                <td className="px-4 py-3 text-muted">{d.floor === 0 ? t('map.ground') : d.floor}</td>
                <td className="px-4 py-3 text-muted">{d.block}</td>
                <td className="px-4 py-3 text-muted">{d.counter}</td>
                <td className="px-4 py-3 text-muted">~{d.averageServiceMinutes} {t('queue.minutes')}</td>
                <td className="px-4 py-3">
                  <Badge variant={d.active ? 'success' : 'neutral'}>
                    {d.active ? t('appointments.active') : t('common.notAvailable')}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
