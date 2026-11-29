'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LocateFixed,
  Maximize,
  Navigation,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Route } from '@/lib/navigation/graph';
import type { MapNode } from '@/lib/types';
import { speak, stopSpeaking, speechSynthesisSupported } from '@/lib/speech';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function RouteSteps({ route, nodes }: { route: Route; nodes: MapNode[] }) {
  const { t, i18n } = useTranslation();
  const [index, setIndex] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const nodeById = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  useEffect(() => {
    setIndex(0);
  }, [route.nodeIds.join(',')]);

  const step = route.steps[Math.min(index, route.steps.length - 1)];
  if (!step) return null;

  const stepNode = nodeById.get(step.nodeId);

  const text = useMemo(() => {
    const params: Record<string, string | number> = { ...step.params };
    if ('fromKey' in params) params.from = t(params.fromKey as string);
    if ('toKey' in params) params.to = t(params.toKey as string);
    if ('placeKey' in params) params.place = t(params.placeKey as string);
    return t(step.key, params);
  }, [step, t]);

  const play = () => {
    if (!speechSynthesisSupported()) {
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speak(text, i18n.language, 1, () => setSpeaking(false));
  };

  const stop = () => {
    stopSpeaking();
    setSpeaking(false);
  };

  return (
    <div className="rounded-card border bg-surface">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-primary">
            <Navigation size={16} aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold text-text">
              {t('directions.step', { n: index + 1 })} / {route.steps.length}
            </p>
            <p className="text-xs text-muted">
              {t('directions.totalDistance', { distance: route.totalDistance })}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={speaking ? stop : play} aria-label={t('assistant.speak')}>
          {speaking ? <Pause size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
        </Button>
      </div>

      <div className="flex min-h-[96px] flex-col justify-center gap-2 px-5 py-4">
        <div className="flex items-center gap-2 text-xs font-medium text-muted">
          <span className="rounded-full bg-surface-2 px-2 py-0.5">{floorLabel(stepNode?.floor ?? 0, t)}</span>
          {stepNode ? <span>{t(stepNode.nameKey)}</span> : null}
        </div>
        <p className="text-[17px] font-medium leading-snug text-text">{text}</p>
      </div>

      <div className="flex items-center justify-between border-t px-4 py-3">
        <Button
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
        >
          <ChevronLeft size={16} aria-hidden />
          {t('common.previous')}
        </Button>
        <div className="flex gap-1.5" aria-hidden>
          {route.steps.map((_, i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 w-1.5 rounded-full',
                i === index ? 'bg-primary' : 'bg-border',
              )}
            />
          ))}
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={index >= route.steps.length - 1}
          onClick={() => setIndex((i) => Math.min(route.steps.length - 1, i + 1))}
        >
          {t('common.next')}
          <ChevronRight size={16} aria-hidden />
        </Button>
      </div>
    </div>
  );
}

export function floorLabel(floor: number, t: (k: string) => string): string {
  if (floor === 0) return t('map.ground');
  if (floor === 1) return t('map.first');
  return t('map.second');
}

export function MapIconButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <Button
      variant={active ? 'secondary' : 'outline'}
      size="icon"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="h-9 w-9"
    >
      {children}
    </Button>
  );
}

export const mapControlIcons = { LocateFixed, Maximize, RotateCcw, Play };
