'use client';

import { useTranslation } from 'react-i18next';
import type { MapEdge, MapNode, NodeType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface FloorPlanProps {
  nodes: MapNode[];
  edges: MapEdge[];
  floor: number;
  routeEdges: MapEdge[];
  routeNodeIds: string[];
  currentNodeId: string | null;
  destinationNodeId: string | null;
  selectable: boolean;
  onSelectNode: (id: string) => void;
  scale: number;
  tx: number;
  ty: number;
  onPointerDown: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: React.PointerEvent<SVGSVGElement>) => void;
  onPointerUp: () => void;
  onPointerLeave: () => void;
}

function roomSize(type: NodeType): { w: number; h: number } {
  switch (type) {
    case 'entrance':
      return { w: 96, h: 44 };
    case 'registration':
    case 'department':
      return { w: 118, h: 68 };
    case 'emergency':
      return { w: 112, h: 64 };
    case 'pharmacy':
      return { w: 102, h: 62 };
    case 'lab':
    case 'radiology':
    case 'collection':
      return { w: 108, h: 62 };
    case 'help':
      return { w: 92, h: 62 };
    case 'toilet':
    case 'toilet-accessible':
    case 'water':
      return { w: 72, h: 62 };
    case 'waiting':
      return { w: 104, h: 60 };
    case 'counter':
      return { w: 104, h: 60 };
    case 'lift':
    case 'stairs':
      return { w: 40, h: 40 };
    default:
      return { w: 90, h: 56 };
  }
}

export function FloorPlan({
  nodes,
  edges,
  floor,
  routeEdges,
  routeNodeIds,
  currentNodeId,
  destinationNodeId,
  selectable,
  onSelectNode,
  scale,
  tx,
  ty,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
}: FloorPlanProps) {
  const { t } = useTranslation();
  const floorNodes = nodes.filter((n) => n.floor === floor);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const floorEdges = edges.filter(
    (e) =>
      nodeById.get(e.source)?.floor === floor &&
      nodeById.get(e.target)?.floor === floor,
  );
  const routeSet = new Set(routeEdges.map((e) => e.id));

  return (
    <svg
      viewBox="0 0 1000 640"
      preserveAspectRatio="xMidYMid meet"
      className="h-full w-full touch-none select-none"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      role="img"
      aria-label={t('map.title')}
    >
      <g
        transform={`translate(${500 + tx} ${320 + ty}) scale(${scale}) translate(-500 -320)`}
      >
        {/* Corridors (walkable edges) */}
        {floorEdges.map((e) => {
          const a = nodeById.get(e.source)!;
          const b = nodeById.get(e.target)!;
          const isRoute = routeSet.has(e.id);
          return (
            <line
              key={e.id}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              strokeWidth={isRoute ? 6 : 6}
              stroke={
                isRoute ? 'rgb(var(--primary) / 0.9)' : 'rgb(var(--border))'
              }
              strokeLinecap="round"
            />
          );
        })}

        {/* Rooms */}
        {floorNodes.map((n) => {
          const { w, h } = roomSize(n.type);
          const isLiftStairs = n.type === 'lift' || n.type === 'stairs';
          const selected = routeNodeIds.includes(n.id);
          const isCurrent = n.id === currentNodeId;
          const isDest = n.id === destinationNodeId;

          return (
            <g
              key={n.id}
              className={cn(selectable && 'cursor-pointer')}
              onClick={() => selectable && onSelectNode(n.id)}
              role={selectable ? 'button' : undefined}
              aria-label={t(n.nameKey)}
            >
              <rect
                x={n.x - w / 2}
                y={n.y - h / 2}
                width={w}
                height={h}
                rx={isLiftStairs ? 8 : 12}
                style={{
                  fill: selected
                    ? 'rgb(var(--secondary))'
                    : isCurrent
                      ? 'rgb(var(--secondary))'
                      : 'rgb(var(--surface))',
                  stroke: isCurrent
                    ? 'rgb(var(--primary))'
                    : isDest
                      ? 'rgb(var(--warning))'
                      : 'rgb(var(--border))',
                  strokeWidth: isCurrent || isDest ? 2 : 1.25,
                }}
              />
              {isLiftStairs ? (
                <LiftStairsGlyph x={n.x} y={n.y} type={n.type} />
              ) : (
                <text
                  x={n.x}
                  y={n.y + 4}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={600}
                  style={{ fill: 'rgb(var(--text))', fontFamily: 'var(--font-body)' }}
                >
                  {fitLabel(t(n.nameKey), w - 14)}
                </text>
              )}
            </g>
          );
        })}

        {/* Destination marker */}
        {destinationNodeId &&
          (() => {
            const n = nodeById.get(destinationNodeId);
            if (!n || n.floor !== floor) return null;
            return (
              <g transform={`translate(${n.x} ${n.y - 14})`}>
                <path
                  d="M0 0 C-5 -8 -10 -12 -10 -18 A10 10 0 1 1 10 -18 C10 -12 5 -8 0 0 Z"
                  style={{ fill: 'rgb(var(--warning))' }}
                />
                <circle cx="0" cy="-18" r="3" style={{ fill: '#fff' }} />
              </g>
            );
          })()}

        {/* Current location marker */}
        {currentNodeId &&
          (() => {
            const n = nodeById.get(currentNodeId);
            if (!n || n.floor !== floor) return null;
            return (
              <g transform={`translate(${n.x} ${n.y})`}>
                <circle r="12" style={{ fill: 'rgb(var(--primary) / 0.25)' }} />
                <circle r="6" style={{ fill: 'rgb(var(--primary))' }} />
                <circle r="2.5" style={{ fill: '#fff' }} />
              </g>
            );
          })()}
      </g>
    </svg>
  );
}

function LiftStairsGlyph({ x, y, type }: { x: number; y: number; type: NodeType }) {
  if (type === 'lift') {
    return (
      <g transform={`translate(${x - 8} ${y - 10})`}>
        <path d="M2 6 L8 1 L14 6" stroke="currentColor" strokeWidth="1.6" fill="none" className="text-primary" />
        <path d="M2 14 L8 9 L14 14" stroke="currentColor" strokeWidth="1.6" fill="none" className="text-primary" />
        <line x1="0" y1="0" x2="0" y2="20" stroke="currentColor" strokeWidth="1.6" className="text-muted" />
        <line x1="16" y1="0" x2="16" y2="20" stroke="currentColor" strokeWidth="1.6" className="text-muted" />
      </g>
    );
  }
  return (
    <g transform={`translate(${x - 8} ${y - 10})`} className="text-primary" stroke="currentColor" strokeWidth="1.6">
      <line x1="2" y1="4" x2="14" y2="4" />
      <line x1="2" y1="10" x2="14" y2="10" />
      <line x1="2" y1="16" x2="14" y2="16" />
    </g>
  );
}

function fitLabel(label: string, maxWidth: number): string {
  if (label.length * 7 <= maxWidth) return label;
  const chars = Math.max(4, Math.floor(maxWidth / 7));
  return `${label.slice(0, chars - 1)}…`;
}
