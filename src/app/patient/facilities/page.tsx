'use client';

import { useRouter } from 'next/navigation';
import { Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { SmartWait } from '@/components/smart-wait';
import { Button } from '@/components/ui/button';
import { store, useAppState } from '@/lib/demo/store';
import { floorLabel } from '@/components/map/route-steps';
import type { NodeType } from '@/lib/types';

const FACILITY_TYPES: NodeType[] = [
  'entrance',
  'toilet',
  'toilet-accessible',
  'water',
  'waiting',
  'lift',
  'stairs',
  'help',
];

export default function FacilitiesPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const state = useAppState();

  const facilities = state.mapNodes.filter((n) => FACILITY_TYPES.includes(n.type));
  const floors = [0, 1, 2];

  return (
    <RequireVisit>
      <div className="container-page max-w-3xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('dashboard.findFacilities')}</h1>

        <div className="mt-6 space-y-4">
          <SmartWait />

          {floors.map((floor) => {
            const items = facilities.filter((n) => n.floor === floor);
            if (items.length === 0) return null;
            return (
              <section key={floor} className="rounded-card border bg-surface p-4">
                <h2 className="text-sm font-semibold text-text">{floorLabel(floor, t)}</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {items.map((n) => (
                    <li
                      key={n.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2.5"
                    >
                      <span className="text-sm font-medium text-text">{t(n.nameKey)}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          store.setDestination(n.id);
                          router.push('/patient/navigation');
                        }}
                      >
                        <Navigation size={15} aria-hidden />
                        {t('dashboard.navigate')}
                      </Button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </RequireVisit>
  );
}
