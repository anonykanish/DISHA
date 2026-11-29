'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Crosshair,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { FloorPlan } from '@/components/map/floor-plan';
import { RouteSteps, floorLabel } from '@/components/map/route-steps';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { computeRoute, makeGraph, type Route } from '@/lib/navigation/graph';
import { store, useAppState } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

const FLOORS = [0, 1, 2];

export function HospitalMap() {
  const { t } = useTranslation();
  const state = useAppState();

  const [floor, setFloor] = useState(0);
  const [scale, setScale] = useState(1);
  const [tx, setTx] = useState(0);
  const [ty, setTy] = useState(0);
  const [selecting, setSelecting] = useState<'start' | 'dest' | null>(null);
  const [search, setSearch] = useState('');

  const drag = useRef<{ startX: number; startY: number; tx: number; ty: number; active: boolean }>({
    startX: 0,
    startY: 0,
    tx: 0,
    ty: 0,
    active: false,
  });

  const graph = useMemo(
    () => makeGraph(state.mapNodes, state.mapEdges),
    [state.mapNodes, state.mapEdges],
  );

  const route: Route | null = useMemo(() => {
    if (!state.destinationNodeId || state.destinationNodeId === state.currentLocationNodeId) {
      return null;
    }
    return computeRoute(
      graph,
      state.currentLocationNodeId,
      state.destinationNodeId,
      { accessible: state.wheelchairMode, avoidUnavailable: true },
    );
  }, [graph, state.currentLocationNodeId, state.destinationNodeId, state.wheelchairMode]);

  useEffect(() => {
    const node = state.mapNodes.find((n) => n.id === state.currentLocationNodeId);
    if (node) setFloor(node.floor);
  }, [state.currentLocationNodeId, state.mapNodes]);

  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    drag.current = { startX: e.clientX, startY: e.clientY, tx, ty, active: true };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag.current.active) return;
    setTx(drag.current.tx + (e.clientX - drag.current.startX) / scale);
    setTy(drag.current.ty + (e.clientY - drag.current.startY) / scale);
  };
  const endDrag = () => {
    drag.current.active = false;
  };

  const zoom = (factor: number) => setScale((s) => Math.min(3, Math.max(0.6, s * factor)));
  const recenter = () => {
    setScale(1);
    setTx(0);
    setTy(0);
    const node = state.mapNodes.find((n) => n.id === state.currentLocationNodeId);
    if (node) setFloor(node.floor);
  };
  const resetRoute = () => {
    store.setDestination(null);
    setSelecting(null);
  };

  const handleNodeClick = (id: string) => {
    if (selecting === 'start') {
      store.setCurrentLocation(id);
      setSelecting(null);
    } else if (selecting === 'dest') {
      store.setDestination(id);
      setSelecting(null);
      const node = state.mapNodes.find((n) => n.id === id);
      if (node) setFloor(node.floor);
    }
  };

  const directory = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.mapNodes.filter((n) => {
      if (q) {
        const label = t(n.nameKey).toLowerCase();
        if (!label.includes(q) && !n.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [state.mapNodes, search, t]);

  return (
    <div className="space-y-4">
      {/* Controls bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-card border bg-surface p-1">
          {FLOORS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFloor(f)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                floor === f ? 'bg-secondary text-primary' : 'text-muted',
              )}
            >
              {floorLabel(f, t)}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-muted">
            {t('map.wheelchairMode')}
            <Switch
              checked={state.wheelchairMode}
              onCheckedChange={(v) => store.setWheelchairMode(v)}
              aria-label={t('map.wheelchairMode')}
            />
          </label>
        </div>
      </div>

      {/* Search + directory */}
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="relative overflow-hidden rounded-card border bg-surface">
          <div className="h-[380px] sm:h-[460px] md:h-[500px]">
            <FloorPlan
              nodes={state.mapNodes}
              edges={state.mapEdges}
              floor={floor}
              routeEdges={route?.edges ?? []}
              routeNodeIds={route?.nodeIds ?? []}
              currentNodeId={state.currentLocationNodeId}
              destinationNodeId={state.destinationNodeId}
              selectable={selecting !== null}
              onSelectNode={handleNodeClick}
              scale={scale}
              tx={tx}
              ty={ty}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
            />
          </div>

          {/* Map controls */}
          <div className="absolute right-3 top-3 flex flex-col gap-1.5">
            <MapButton label={t('map.zoomIn')} onClick={() => zoom(1.25)}>
              <Plus size={16} aria-hidden />
            </MapButton>
            <MapButton label={t('map.zoomOut')} onClick={() => zoom(0.8)}>
              <Minus size={16} aria-hidden />
            </MapButton>
            <MapButton label={t('map.recenter')} onClick={recenter}>
              <LocateFixed size={16} aria-hidden />
            </MapButton>
          </div>

          {/* Legend */}
          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-3 rounded-lg bg-surface/90 px-3 py-2 text-xs text-muted backdrop-blur">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden /> {t('map.currentLocation')}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={12} className="text-warning" aria-hidden /> {t('map.destination')}
            </span>
          </div>

          {selecting ? (
            <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-text px-3 py-1.5 text-xs font-medium text-bg">
              {selecting === 'start' ? t('map.selectStart') : t('map.selectDestination')}
              <button type="button" onClick={() => setSelecting(null)} aria-label={t('common.cancel')}>
                <X size={14} aria-hidden />
              </button>
            </div>
          ) : null}
        </div>

        {/* Directory */}
        <aside className="rounded-card border bg-surface">
          <div className="border-b p-3">
            <p className="mb-2 text-sm font-semibold text-text">{t('map.directory')}</p>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('map.searchPlaceholder')}
                className="pl-9"
                aria-label={t('map.searchPlaceholder')}
              />
            </div>
          </div>
          <ul className="max-h-[380px] overflow-y-auto p-2">
            {directory.map((n) => (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => {
                    store.setDestination(n.id);
                    setFloor(n.floor);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-surface-2',
                    state.destinationNodeId === n.id && 'bg-secondary text-primary',
                  )}
                >
                  <span className="truncate font-medium text-text">{t(n.nameKey)}</span>
                  <span className="shrink-0 text-xs text-muted">{floorLabel(n.floor, t)}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Route actions */}
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={selecting === 'start' ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setSelecting(selecting === 'start' ? null : 'start')}
        >
          <Crosshair size={16} aria-hidden />
          {t('map.selectStart')}
        </Button>
        <Button
          variant={selecting === 'dest' ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => setSelecting(selecting === 'dest' ? null : 'dest')}
        >
          <MapPin size={16} aria-hidden />
          {t('map.selectDestination')}
        </Button>
        {state.destinationNodeId ? (
          <Button variant="ghost" size="sm" onClick={resetRoute}>
            <RotateCcw size={16} aria-hidden />
            {t('map.resetRoute')}
          </Button>
        ) : null}
      </div>

      {/* Route result */}
      {state.destinationNodeId && !route ? (
        <p className="rounded-card border bg-surface p-4 text-sm text-muted">{t('map.noRoute')}</p>
      ) : null}

      {route ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-card border bg-surface px-4 py-3">
            <div className="text-sm">
              <span className="text-muted">{t('map.walkingDistance')}:</span>{' '}
              <span className="font-semibold text-text">
                {route.totalDistance} {t('map.metres')}
              </span>
            </div>
            <span className="text-xs text-muted">{t('map.estimateNote')}</span>
          </div>
          <RouteSteps route={route} nodes={state.mapNodes} />
        </div>
      ) : (
        <p className="text-sm text-muted">{t('map.chooseBoth')}</p>
      )}
    </div>
  );
}

function MapButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="outline"
      size="icon"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="h-9 w-9 bg-surface/90 shadow-sm backdrop-blur"
    >
      {children}
    </Button>
  );
}
