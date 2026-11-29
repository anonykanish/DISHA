'use client';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { HospitalMap } from '@/components/map/hospital-map';
import { Switch } from '@/components/ui/switch';
import { store, useAppState } from '@/lib/demo/store';
import { nodeById } from '@/lib/demo/data';

export default function AdminMapsPage() {
  const { t } = useTranslation();
  const state = useAppState();

  const walkEdges = useMemo(
    () => state.mapEdges.filter((e) => e.transition === 'walk'),
    [state.mapEdges],
  );

  return (
    <div className="container-page max-w-6xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.maps')}</h1>
      <p className="mt-1 text-sm text-muted">{t('map.estimateNote')}</p>

      <div className="mt-6">
        <HospitalMap />
      </div>

      <section className="mt-6 rounded-card border bg-surface p-4">
        <h2 className="text-sm font-semibold text-text">{t('admin.maps')}</h2>
        <p className="mt-1 text-xs text-muted">
          Toggle a corridor to mark it unavailable — navigation recalculates around it.
        </p>
        <ul className="mt-3 max-h-80 space-y-1 overflow-y-auto pr-1">
          {walkEdges.map((e) => {
            const a = nodeById(e.source);
            const b = nodeById(e.target);
            if (!a || !b) return null;
            return (
              <li key={e.id} className="flex items-center justify-between gap-3 rounded-md px-2 py-1.5 hover:bg-surface-2">
                <span className="text-sm text-muted">
                  {t(a.nameKey)} ↔ {t(b.nameKey)}{' '}
                  <span className="text-xs text-muted/70">({e.distance}m)</span>
                </span>
                <Switch
                  checked={e.available}
                  onCheckedChange={(v) => store.setEdgeAvailable(e.id, v)}
                  aria-label={`${t(a.nameKey)} ${t(b.nameKey)}`}
                />
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
