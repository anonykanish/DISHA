'use client';

import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import { AlertTriangle, Navigation } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { currentDepartment, queuePositionFor, store, useAppState } from '@/lib/demo/store';
import { distancesFrom, makeGraph } from '@/lib/navigation/graph';
import { floorLabel } from '@/components/map/route-steps';
import type { NodeType } from '@/lib/types';

const SUGGESTED_TYPES: NodeType[] = ['toilet', 'toilet-accessible', 'water', 'waiting', 'help'];

export function SmartWait() {
  const { t } = useTranslation();
  const router = useRouter();
  const state = useAppState();
  const dept = currentDepartment(state);

  const graph = useMemo(() => makeGraph(state.mapNodes, state.mapEdges), [state.mapNodes, state.mapEdges]);

  const position = dept ? queuePositionFor(state, dept.id) : null;
  const isNearTurn =
    position?.status === 'approaching' || position?.status === 'called';

  const suggestions = useMemo(() => {
    if (!dept) return [];
    const dist = distancesFrom(graph, dept.nodeId, {
      accessible: state.wheelchairMode,
      avoidUnavailable: true,
    });
    return state.mapNodes
      .filter((n) => SUGGESTED_TYPES.includes(n.type))
      .map((n) => ({ node: n, distance: dist.get(n.id) ?? Infinity }))
      .filter((s) => Number.isFinite(s.distance))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 4);
  }, [graph, dept, state.wheelchairMode, state.mapNodes]);

  if (!dept) return null;

  return (
    <section className="rounded-card border bg-surface p-4">
      <h2 className="text-sm font-semibold text-text">{t('smartWait.title')}</h2>

      {isNearTurn ? (
        <div className="mt-3 flex items-start gap-2.5 rounded-lg bg-warning/10 p-3 text-sm text-warning">
          <AlertTriangle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <p>{t('smartWait.stayNearby')}</p>
        </div>
      ) : (
        <>
          <p className="mt-1 text-xs text-muted">{t('smartWait.subtitle')}</p>
          <ul className="mt-3 space-y-2">
            {suggestions.map(({ node, distance }) => (
              <li
                key={node.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-surface-2 px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text">{t(node.nameKey)}</p>
                  <p className="text-xs text-muted">
                    {floorLabel(node.floor, t)} · {distance} {t('map.metres')}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    store.setDestination(node.id);
                    router.push('/patient/navigation');
                  }}
                >
                  <Navigation size={15} aria-hidden />
                  {t('dashboard.navigate')}
                </Button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-muted">{t('map.estimateNote')}</p>
        </>
      )}
    </section>
  );
}
