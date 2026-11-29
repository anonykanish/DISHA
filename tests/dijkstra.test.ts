import { describe, expect, it } from 'vitest';
import { MAP_EDGES, MAP_NODES } from '@/lib/demo/data';
import {
  buildRoute,
  computeRoute,
  findPath,
  makeGraph,
} from '@/lib/navigation/graph';

const graph = makeGraph(MAP_NODES, MAP_EDGES);

describe('Dijkstra navigation', () => {
  it('finds a path between two ground-floor nodes', () => {
    const path = findPath(graph, 'gf-entrance', 'gf-pharmacy', {
      accessible: true,
      avoidUnavailable: true,
    });
    expect(path).not.toBeNull();
    expect(path![0]).toBe('gf-entrance');
    expect(path![path!.length - 1]).toBe('gf-pharmacy');
  });

  it('returns null for an unknown node', () => {
    const path = findPath(graph, 'gf-entrance', 'does-not-exist', {
      accessible: true,
      avoidUnavailable: true,
    });
    expect(path).toBeNull();
  });

  it('routes across floors using the lift in wheelchair mode', () => {
    const route = computeRoute(graph, 'gf-entrance', 'f2-cardiology', {
      accessible: true,
      avoidUnavailable: true,
    });
    expect(route).not.toBeNull();
    expect(route!.edges.every((e) => e.accessible)).toBe(true);
    expect(route!.edges.some((e) => e.transition === 'lift')).toBe(true);
    expect(route!.edges.every((e) => e.transition !== 'stairs')).toBe(true);
  });

  it('respects unavailable corridors when told to avoid them', () => {
    // Break the only bridge between the ground floor and the rest of the map.
    const blocked = MAP_EDGES.map((e) =>
      e.transition === 'lift' ? { ...e, available: false } : e,
    );
    const blockedGraph = makeGraph(MAP_NODES, blocked);
    const path = findPath(blockedGraph, 'gf-entrance', 'f2-cardiology', {
      accessible: true,
      avoidUnavailable: true,
    });
    expect(path).toBeNull();
  });

  it('builds step-by-step instructions ending with arrival', () => {
    const route = computeRoute(graph, 'gf-entrance', 'gf-registration', {
      accessible: true,
      avoidUnavailable: true,
    });
    expect(route).not.toBeNull();
    const steps = route!.steps;
    expect(steps[0].key).toBe('directions.walkStraight');
    expect(steps[steps.length - 1].key).toBe('directions.arrived');
    expect(route!.totalDistance).toBeGreaterThan(0);
  });

  it('buildRoute keeps total distance equal to the sum of its edges', () => {
    const path = findPath(graph, 'gf-entrance', 'f1-report', {
      accessible: false,
      avoidUnavailable: true,
    });
    const route = buildRoute(graph, path!, false);
    const sum = route.edges.reduce((acc, e) => acc + e.distance, 0);
    expect(route.totalDistance).toBe(sum);
  });
});
