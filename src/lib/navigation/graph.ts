import type { MapEdge, MapNode } from '@/lib/types';

export interface RouteOptions {
  /** Exclude stairs and inaccessible edges when true. */
  accessible: boolean;
  /** Exclude edges marked unavailable when true. */
  avoidUnavailable?: boolean;
}

export interface RouteStep {
  nodeId: string;
  key: string;
  params: Record<string, string | number>;
  distance: number;
  floor: number;
  transition?: 'walk' | 'lift' | 'stairs';
  turn?: 'left' | 'right' | 'straight';
}

export interface Route {
  nodeIds: string[];
  edges: MapEdge[];
  totalDistance: number;
  steps: RouteStep[];
  accessible: boolean;
}

export interface Graph {
  nodes: MapNode[];
  edges: MapEdge[];
}

export function makeGraph(nodes: MapNode[], edges: MapEdge[]): Graph {
  return { nodes, edges };
}

function normalizeAngle(a: number): number {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

function angleBetween(a: MapNode, b: MapNode): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}

function isEdgeAllowed(edge: MapEdge, opts: RouteOptions): boolean {
  if (!edge.available && opts.avoidUnavailable) return false;
  if (opts.accessible && !edge.accessible) return false;
  return true;
}

/** Shortest path via Dijkstra over the available edge set. */
export function findPath(
  graph: Graph,
  startId: string,
  endId: string,
  opts: RouteOptions,
): string[] | null {
  const nodeIds = new Set(graph.nodes.map((n) => n.id));
  if (!nodeIds.has(startId) || !nodeIds.has(endId)) return null;
  if (startId === endId) return [startId];

  const adj = new Map<string, { to: string; edge: MapEdge }[]>();
  for (const node of graph.nodes) adj.set(node.id, []);
  for (const edge of graph.edges) {
    if (!isEdgeAllowed(edge, opts)) continue;
    adj.get(edge.source)?.push({ to: edge.target, edge });
    adj.get(edge.target)?.push({ to: edge.source, edge });
  }

  const dist = new Map<string, number>();
  const prev = new Map<string, string>();
  const visited = new Set<string>();
  for (const id of nodeIds) dist.set(id, Infinity);
  dist.set(startId, 0);

  // Small graphs — a simple O(V²) Dijkstra is clear and fast enough.
  for (;;) {
    let u: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null) break;
    if (u === endId) break;
    visited.add(u);
    for (const { to, edge } of adj.get(u) ?? []) {
      if (visited.has(to)) continue;
      const nd = dist.get(u)! + edge.distance;
      if (nd < (dist.get(to) ?? Infinity)) {
        dist.set(to, nd);
        prev.set(to, u);
      }
    }
  }

  if (!Number.isFinite(dist.get(endId) ?? Infinity)) return null;

  const path: string[] = [];
  let cur: string | undefined = endId;
  while (cur) {
    path.unshift(cur);
    cur = prev.get(cur);
  }
  return path;
}

function edgeFor(graph: Graph, a: string, b: string): MapEdge | undefined {
  return graph.edges.find(
    (e) =>
      (e.source === a && e.target === b) || (e.source === b && e.target === a),
  );
}

function buildEdges(graph: Graph, nodeIds: string[]): MapEdge[] {
  const edges: MapEdge[] = [];
  for (let i = 0; i < nodeIds.length - 1; i++) {
    const edge = edgeFor(graph, nodeIds[i], nodeIds[i + 1]);
    if (edge) edges.push(edge);
  }
  return edges;
}

/** Convert a node path into human-readable, step-by-step instructions. */
export function buildRoute(
  graph: Graph,
  nodeIds: string[],
  accessible: boolean,
): Route {
  const nodes = nodeIds.map((id) => graph.nodes.find((n) => n.id === id)!);
  const edges = buildEdges(graph, nodeIds);
  const totalDistance = edges.reduce((sum, e) => sum + e.distance, 0);

  const steps: RouteStep[] = [];
  const first = nodes[0];
  const last = nodes[nodes.length - 1];

  steps.push({
    nodeId: first.id,
    key: 'directions.walkStraight',
    params: { from: first.name, fromKey: first.nameKey },
    distance: 0,
    floor: first.floor,
  });

  let lastHeading: number | null = null;

  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const node = nodes[i];
    const edge = edges[i - 1];

    if (edge.transition === 'lift') {
      steps.push({
        nodeId: node.id,
        key: 'directions.takeLift',
        params: { floor: node.floor },
        distance: edge.distance,
        floor: node.floor,
        transition: 'lift',
      });
      lastHeading = null;
      continue;
    }
    if (edge.transition === 'stairs') {
      steps.push({
        nodeId: node.id,
        key: 'directions.takeStairs',
        params: { floor: node.floor },
        distance: edge.distance,
        floor: node.floor,
        transition: 'stairs',
      });
      lastHeading = null;
      continue;
    }

    // Same-floor walking segment.
    const heading = angleBetween(prev, node);
    let turn: 'left' | 'right' | 'straight' = 'straight';
    if (lastHeading !== null) {
      const delta = normalizeAngle(heading - lastHeading);
      if (Math.abs(delta) > 0.35) turn = delta > 0 ? 'right' : 'left';
    }
    lastHeading = heading;

    if (turn === 'straight' && i > 1) {
      steps.push({
        nodeId: node.id,
        key: 'directions.walkStraightContinue',
        params: {},
        distance: edge.distance,
        floor: node.floor,
        turn: 'straight',
      });
    } else {
      steps.push({
        nodeId: node.id,
        key: turn === 'left' ? 'directions.turnLeft' : turn === 'right' ? 'directions.turnRight' : 'directions.walkStraightContinue',
        params: { to: node.name, toKey: node.nameKey },
        distance: edge.distance,
        floor: node.floor,
        turn,
      });
    }

    // Add an estimated distance note after meaningful legs.
    if (edge.distance >= 14) {
      steps.push({
        nodeId: node.id,
        key: 'directions.continueFor',
        params: { distance: edge.distance },
        distance: edge.distance,
        floor: node.floor,
        turn: 'straight',
      });
    }
  }

  steps.push({
    nodeId: last.id,
    key: 'directions.arrived',
    params: { place: last.name, placeKey: last.nameKey },
    distance: 0,
    floor: last.floor,
  });

  return { nodeIds, edges, totalDistance, steps, accessible };
}

export function computeRoute(
  graph: Graph,
  startId: string,
  endId: string,
  opts: RouteOptions,
): Route | null {
  const path = findPath(graph, startId, endId, opts);
  if (!path) return null;
  return buildRoute(graph, path, opts.accessible);
}

/** Dijkstra distance map from a source (for nearest-facility suggestions). */
export function distancesFrom(
  graph: Graph,
  sourceId: string,
  opts: RouteOptions,
): Map<string, number> {
  const dist = new Map<string, number>();
  for (const n of graph.nodes) dist.set(n.id, Infinity);
  dist.set(sourceId, 0);
  const adj = new Map<string, { to: string; edge: MapEdge }[]>();
  for (const node of graph.nodes) adj.set(node.id, []);
  for (const edge of graph.edges) {
    if (!isEdgeAllowed(edge, opts)) continue;
    adj.get(edge.source)?.push({ to: edge.target, edge });
    adj.get(edge.target)?.push({ to: edge.source, edge });
  }
  const visited = new Set<string>();
  for (;;) {
    let u: string | null = null;
    let best = Infinity;
    for (const [id, d] of dist) {
      if (!visited.has(id) && d < best) {
        best = d;
        u = id;
      }
    }
    if (u === null) break;
    visited.add(u);
    for (const { to, edge } of adj.get(u) ?? []) {
      if (visited.has(to)) continue;
      const nd = dist.get(u)! + edge.distance;
      if (nd < (dist.get(to) ?? Infinity)) dist.set(to, nd);
    }
  }
  return dist;
}
