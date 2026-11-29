'use client';

import { useSyncExternalStore } from 'react';
import type {
  Announcement,
  AppNotification,
  Checkpoint,
  Department,
  FeedbackEntry,
  Hospital,
  JourneyStep,
  MapEdge,
  MapNode,
  QueueState,
  QueueTicket,
  StaffUser,
  Visit,
  VisitPurpose,
} from '@/lib/types';
import {
  CHECKPOINTS,
  DEPARTMENTS,
  HOSPITALS,
  MAP_EDGES,
  MAP_NODES,
  SEED_ANNOUNCEMENTS,
  departmentById,
} from './data';
import {
  formatToken,
  positionInQueue,
  tokenPrefixForCategory,
  type TicketPosition,
} from '@/lib/queue';

const STORAGE_KEY = 'disha-demo-state-v1';

export interface VisitLogEntry {
  id: string;
  purpose: VisitPurpose;
  departmentId: string;
  createdAt: string;
}

export interface AppState {
  hydrated: boolean;
  visit: Visit | null;
  currentLocationNodeId: string;
  destinationNodeId: string | null;
  wheelchairMode: boolean;
  largerText: boolean;
  simulationEnabled: boolean;
  hospitals: Hospital[];
  departments: Department[];
  mapNodes: MapNode[];
  mapEdges: MapEdge[];
  checkpoints: Checkpoint[];
  queues: QueueTicket[];
  queueStates: Record<string, QueueState>;
  journey: JourneyStep[];
  announcements: Announcement[];
  notifications: AppNotification[];
  feedback: FeedbackEntry[];
  staffSession: StaffUser | null;
  visitLog: VisitLogEntry[];
  seqCounters: Record<string, number>;
  notified: Record<string, number>;
}

function iso(offsetMinutes: number): string {
  return new Date(Date.now() - offsetMinutes * 60_000).toISOString();
}

function seedTickets(): QueueTicket[] {
  const mk = (
    id: string,
    visitId: string,
    departmentId: string,
    token: string,
    status: QueueTicket['status'],
    requestedAt: string,
  ): QueueTicket => ({
    id,
    visitId,
    departmentId,
    token,
    status,
    counter: departmentById(departmentId)?.counter ?? '—',
    requestedAt,
    calledAt: status === 'called' || status === 'completed' ? iso(2) : null,
  });

  return [
    mk('t-reg-1', 'seed-1', 'dept-registration', 'REG-001', 'completed', iso(160)),
    mk('t-reg-2', 'seed-2', 'dept-registration', 'REG-002', 'called', iso(70)),
    mk('t-reg-3', 'seed-3', 'dept-registration', 'REG-003', 'waiting', iso(55)),
    mk('t-reg-4', 'seed-4', 'dept-registration', 'REG-004', 'waiting', iso(40)),
    mk('t-opd-1', 'seed-5', 'dept-general-opd', 'OPD-010', 'called', iso(60)),
    mk('t-opd-2', 'seed-6', 'dept-general-opd', 'OPD-011', 'waiting', iso(35)),
    mk('t-opd-3', 'seed-7', 'dept-general-opd', 'OPD-012', 'waiting', iso(20)),
    mk('t-lab-1', 'seed-8', 'dept-lab', 'LAB-001', 'called', iso(50)),
    mk('t-lab-2', 'seed-9', 'dept-lab', 'LAB-002', 'waiting', iso(25)),
    mk('t-pha-1', 'seed-10', 'dept-pharmacy', 'PHA-005', 'called', iso(45)),
    mk('t-pha-2', 'seed-11', 'dept-pharmacy', 'PHA-006', 'waiting', iso(18)),
  ];
}

function seedQueueStates(): Record<string, QueueState> {
  const states: Record<string, QueueState> = {};
  for (const d of DEPARTMENTS) {
    states[d.id] = {
      departmentId: d.id,
      servingToken: null,
      paused: false,
      lastUpdated: iso(5),
    };
  }
  states['dept-registration'].servingToken = 'REG-002';
  states['dept-general-opd'].servingToken = 'OPD-010';
  states['dept-lab'].servingToken = 'LAB-001';
  states['dept-pharmacy'].servingToken = 'PHA-005';
  return states;
}

function seedVisitLog(): VisitLogEntry[] {
  const mk = (id: string, purpose: VisitPurpose, departmentId: string, minutes: number): VisitLogEntry => ({
    id,
    purpose,
    departmentId,
    createdAt: iso(minutes),
  });
  return [
    mk('vl-1', 'general', 'dept-general-opd', 300),
    mk('vl-2', 'lab', 'dept-lab', 260),
    mk('vl-3', 'general', 'dept-general-opd', 210),
    mk('vl-4', 'pharmacy', 'dept-pharmacy', 170),
    mk('vl-5', 'appointment', 'dept-specialist', 130),
    mk('vl-6', 'general', 'dept-general-opd', 90),
    mk('vl-7', 'lab', 'dept-lab', 60),
    mk('vl-8', 'followup', 'dept-followup', 30),
  ];
}

function createInitialState(): AppState {
  return {
    hydrated: false,
    visit: null,
    currentLocationNodeId: 'gf-entrance',
    destinationNodeId: null,
    wheelchairMode: false,
    largerText: false,
    simulationEnabled: true,
    hospitals: HOSPITALS,
    departments: DEPARTMENTS,
    mapNodes: MAP_NODES,
    mapEdges: MAP_EDGES,
    checkpoints: CHECKPOINTS,
    queues: seedTickets(),
    queueStates: seedQueueStates(),
    journey: [],
    announcements: SEED_ANNOUNCEMENTS,
    notifications: [],
    feedback: [],
    staffSession: null,
    visitLog: seedVisitLog(),
    seqCounters: {
      registration: 5,
      opd: 13,
      lab: 3,
      pharmacy: 7,
      emergency: 1,
      followup: 1,
      help: 1,
    },
    notified: {},
  };
}

function randomCode(len: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

type Listener = () => void;

class DemoStore {
  private state: AppState = createInitialState();
  private listeners = new Set<Listener>();
  private simTimer: ReturnType<typeof setInterval> | null = null;
  private simCursor = 0;

  getState = (): AppState => this.state;

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  private setState(updater: (s: AppState) => AppState): void {
    this.state = updater(this.state);
    this.persist();
    this.listeners.forEach((l) => l());
  }

  private persist(): void {
    try {
      const snapshot = JSON.stringify(this.state);
      localStorage.setItem(STORAGE_KEY, snapshot);
    } catch {
      // storage full or unavailable — demo continues in memory
    }
  }

  hydrate(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<AppState>;
      this.setState((s) => ({
        ...s,
        ...parsed,
        hydrated: true,
        hospitals: HOSPITALS,
        departments: DEPARTMENTS,
        mapNodes: MAP_NODES,
        mapEdges: MAP_EDGES,
        checkpoints: CHECKPOINTS,
      }));
    } catch {
      this.setState((s) => ({ ...s, hydrated: true }));
    }
    if (this.state.simulationEnabled) this.startSimulation();
  }

  // -- Queue simulation (demo only) -------------------------------------
  startSimulation(): void {
    if (typeof window === 'undefined' || this.simTimer) return;
    this.simTimer = setInterval(() => this.simTick(), 30_000);
  }

  stopSimulation(): void {
    if (this.simTimer) clearInterval(this.simTimer);
    this.simTimer = null;
  }

  private simTick(): void {
    this.setState((s) => {
      const active = Object.keys(s.queueStates).filter(
        (deptId) =>
          !s.queueStates[deptId].paused &&
          s.queues.some(
            (t) =>
              t.departmentId === deptId &&
              (t.status === 'waiting' || t.status === 'approaching'),
          ),
      );
      if (active.length === 0) return s;
      this.simCursor = (this.simCursor + 1) % active.length;
      return this.advanceQueue(s, active[this.simCursor]);
    });
  }

  // -- Mutations ---------------------------------------------------------
  startVisit(input: {
    hospitalId: string;
    language: string;
    purpose: VisitPurpose;
    displayName: string | null;
    wheelchairMode: boolean;
  }): Visit {
    let visit: Visit = null as unknown as Visit;
    this.setState((s) => {
      const code = randomCode(6);
      const guest = randomCode(6);
      const now = new Date().toISOString();
      visit = {
        id: `visit-${Date.now().toString(36)}`,
        visitId: `DISHA-${code}`,
        displayName: input.displayName,
        hospitalId: input.hospitalId,
        language: input.language,
        purpose: input.purpose,
        guestCode: `G-${guest}`,
        createdAt: now,
        currentNodeId: 'gf-entrance',
        wheelchairMode: input.wheelchairMode,
      };

      const steps = buildJourneyForPurpose(input.purpose, visit.id);
      const firstDept = departmentById(steps[0].departmentId)!;
      const ticket = this.makeTicket(s, visit.id, firstDept, now);
      const notif: AppNotification = {
        id: `n-${now}-welcome`,
        visitId: visit.id,
        type: 'system',
        titleKey: 'notifications.welcomeTitle',
        title: 'Welcome to DISHA',
        bodyKey: 'notifications.welcomeBody',
        body: `Your visit ${visit.visitId} is ready. Your next stop is ${firstDept.name}.`,
        read: false,
        createdAt: now,
      };

      return {
        ...s,
        visit,
        currentLocationNodeId: 'gf-entrance',
        wheelchairMode: input.wheelchairMode,
        journey: steps,
        queues: [...s.queues, ticket],
        notifications: [notif, ...s.notifications],
        visitLog: [
          ...s.visitLog,
          { id: `vl-${visit.id}`, purpose: input.purpose, departmentId: firstDept.id, createdAt: now },
        ],
      };
    });
    return visit;
  }

  private makeTicket(
    s: AppState,
    visitId: string,
    dept: Department,
    now: string,
  ): QueueTicket {
    const prefix = tokenPrefixForCategory(dept.category);
    const seq = s.seqCounters[dept.category] ?? 1;
    const ticket: QueueTicket = {
      id: `t-${visitId}-${dept.id}`,
      visitId,
      departmentId: dept.id,
      token: formatToken(prefix, seq),
      status: 'waiting',
      counter: dept.counter,
      requestedAt: now,
      calledAt: null,
    };
    return ticket;
  }

  setCurrentLocation(nodeId: string): void {
    this.setState((s) => {
      if (!s.visit) return s;
      return {
        ...s,
        currentLocationNodeId: nodeId,
        visit: { ...s.visit, currentNodeId: nodeId },
      };
    });
  }

  setDestination(nodeId: string | null): void {
    this.setState((s) => ({ ...s, destinationNodeId: nodeId }));
  }

  setEdgeAvailable(edgeId: string, available: boolean): void {
    this.setState((s) => ({
      ...s,
      mapEdges: s.mapEdges.map((e) =>
        e.id === edgeId ? { ...e, available } : e,
      ),
    }));
  }

  setWheelchairMode(on: boolean): void {
    this.setState((s) => ({ ...s, wheelchairMode: on }));
  }

  setLargerText(on: boolean): void {
    this.setState((s) => {
      document.documentElement.style.fontSize = on ? '112.5%' : '';
      return { ...s, largerText: on };
    });
  }

  setSimulation(on: boolean): void {
    this.setState((s) => ({ ...s, simulationEnabled: on }));
    if (on) this.startSimulation();
    else this.stopSimulation();
  }

  private advanceQueue(s: AppState, departmentId: string): AppState {
    const deptTickets = s.queues
      .filter((t) => t.departmentId === departmentId)
      .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
    const serving = deptTickets.find((t) => t.status === 'called');
    const nextWaiting = deptTickets.find(
      (t) => t.status === 'waiting' || t.status === 'approaching',
    );
    if (!nextWaiting) return s;

    let queues = s.queues;
    if (serving) {
      queues = queues.map((t) =>
        t.id === serving.id ? { ...t, status: 'completed' as const, calledAt: new Date().toISOString() } : t,
      );
    }
    queues = queues.map((t) =>
      t.id === nextWaiting.id
        ? { ...t, status: 'called' as const, calledAt: new Date().toISOString() }
        : t,
    );

    let state: AppState = {
      ...s,
      queues,
      queueStates: {
        ...s.queueStates,
        [departmentId]: {
          ...s.queueStates[departmentId],
          servingToken: nextWaiting.token,
          lastUpdated: new Date().toISOString(),
        },
      },
    };
    state = this.applyPositionNotifications(state, departmentId);
    return state;
  }

  callNext(departmentId: string): void {
    this.setState((s) => this.advanceQueue(s, departmentId));
  }

  markTicket(departmentId: string, status: 'completed' | 'missed' | 'cancelled'): void {
    this.setState((s) => {
      const serving = s.queues.find(
        (t) => t.departmentId === departmentId && t.status === 'called',
      );
      if (!serving) return s;
      return {
        ...s,
        queues: s.queues.map((t) =>
          t.id === serving.id ? { ...t, status } : t,
        ),
        queueStates: {
          ...s.queueStates,
          [departmentId]: {
            ...s.queueStates[departmentId],
            servingToken: null,
            lastUpdated: new Date().toISOString(),
          },
        },
      };
    });
  }

  togglePause(departmentId: string): void {
    this.setState((s) => ({
      ...s,
      queueStates: {
        ...s.queueStates,
        [departmentId]: {
          ...s.queueStates[departmentId],
          paused: !s.queueStates[departmentId].paused,
          lastUpdated: new Date().toISOString(),
        },
      },
    }));
  }

  requestRecovery(ticketId: string): void {
    this.setState((s) => {
      const ticket = s.queues.find((t) => t.id === ticketId);
      if (!ticket) return s;
      const notif: AppNotification = {
        id: `n-${Date.now()}-recovery`,
        visitId: ticket.visitId,
        type: 'queue',
        titleKey: 'notifications.recoveryTitle',
        title: 'Recovery request submitted',
        bodyKey: 'notifications.recoveryBody',
        body: 'Staff have been notified. Please wait near the department.',
        read: false,
        createdAt: new Date().toISOString(),
      };
      return {
        ...s,
        queues: s.queues.map((t) =>
          t.id === ticketId ? { ...t, status: 'waiting' as const } : t,
        ),
        notifications: [notif, ...s.notifications],
      };
    });
  }

  private applyPositionNotifications(s: AppState, departmentId: string): AppState {
    const deptTickets = s.queues
      .filter((t) => t.departmentId === departmentId)
      .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));
    const waiting = deptTickets.filter(
      (t) => t.status === 'waiting' || t.status === 'approaching',
    );

    let notifications = s.notifications;
    let notified = s.notified;

    for (const ticket of waiting) {
      const ahead = waiting.filter(
        (t) =>
          t.requestedAt < ticket.requestedAt ||
          (t.requestedAt === ticket.requestedAt && t.id < ticket.id),
      ).length;
      const prev = notified[ticket.id] ?? 0;
      if (prev < 2 && ahead <= 2) {
        notifications = [
          {
            id: `n-${Date.now()}-${ticket.id}-2`,
            visitId: ticket.visitId,
            type: 'queue',
            titleKey: 'notifications.approachingTitle',
            title: 'Almost your turn',
            bodyKey: 'notifications.twoAhead',
            body: `Only ${ahead} patients ahead — please come near the counter.`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...notifications,
        ];
        notified = { ...notified, [ticket.id]: 2 };
      } else if (prev < 5 && ahead <= 5) {
        notifications = [
          {
            id: `n-${Date.now()}-${ticket.id}-5`,
            visitId: ticket.visitId,
            type: 'queue',
            titleKey: 'notifications.fiveAheadTitle',
            title: 'Your turn is near',
            bodyKey: 'notifications.fiveAhead',
            body: `${ahead} patients are ahead of you.`,
            read: false,
            createdAt: new Date().toISOString(),
          },
          ...notifications,
        ];
        notified = { ...notified, [ticket.id]: 5 };
      }
    }

    return { ...s, notifications, notified };
  }

  completeStep(stepId: string): void {
    this.setState((s) => {
      if (!s.visit) return s;
      const step = s.journey.find((j) => j.id === stepId);
      if (!step || step.status !== 'current') return s;
      let journey = s.journey.map((j) =>
        j.id === stepId ? { ...j, status: 'completed' as const } : j,
      );
      const next = [...journey]
        .sort((a, b) => a.order - b.order)
        .find((j) => j.status === 'upcoming');
      let queues = s.queues;
      if (next) {
        journey = journey.map((j) =>
          j.id === next.id ? { ...j, status: 'current' as const } : j,
        );
        const dept = departmentById(next.departmentId);
        if (dept) {
          const now = new Date().toISOString();
          const prefix = tokenPrefixForCategory(dept.category);
          const seq = s.seqCounters[dept.category] ?? 1;
          const ticket: QueueTicket = {
            id: `t-${s.visit.id}-${dept.id}`,
            visitId: s.visit.id,
            departmentId: dept.id,
            token: formatToken(prefix, seq),
            status: 'waiting',
            counter: dept.counter,
            requestedAt: now,
            calledAt: null,
          };
          queues = [...queues, ticket];
        }
      }
      return {
        ...s,
        journey,
        queues,
        seqCounters: {
          ...s.seqCounters,
        },
      };
    });
  }

  addJourneyStep(departmentId: string): void {
    this.setState((s) => {
      if (!s.visit) return s;
      const maxOrder = s.journey.reduce((m, j) => Math.max(m, j.order), 0);
      const step: JourneyStep = {
        id: `j-${Date.now().toString(36)}`,
        visitId: s.visit.id,
        departmentId,
        status: 'upcoming',
        order: maxOrder + 1,
      };
      return { ...s, journey: [...s.journey, step] };
    });
  }

  removeJourneyStep(stepId: string): void {
    this.setState((s) => ({
      ...s,
      journey: s.journey.filter((j) => j.id !== stepId),
    }));
  }

  moveJourneyStep(stepId: string, direction: -1 | 1): void {
    this.setState((s) => {
      const steps = [...s.journey].sort((a, b) => a.order - b.order);
      const idx = steps.findIndex((j) => j.id === stepId);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= steps.length) return s;
      // only reorder upcoming steps
      if (steps[idx].status !== 'upcoming' || steps[target].status !== 'upcoming') return s;
      [steps[idx], steps[target]] = [steps[target], steps[idx]];
      const reordered = steps.map((j, i) => ({ ...j, order: i + 1 }));
      return { ...s, journey: reordered };
    });
  }

  addAnnouncement(title: string, body: string, departmentId: string | null): void {
    this.setState((s) => ({
      ...s,
      announcements: [
        {
          id: `ann-${Date.now().toString(36)}`,
          titleKey: '',
          title,
          bodyKey: '',
          body,
          departmentId,
          active: true,
          createdAt: new Date().toISOString(),
        },
        ...s.announcements,
      ],
    }));
  }

  toggleAnnouncement(id: string): void {
    this.setState((s) => ({
      ...s,
      announcements: s.announcements.map((a) =>
        a.id === id ? { ...a, active: !a.active } : a,
      ),
    }));
  }

  submitFeedback(rating: number, message: string, category: string): void {
    this.setState((s) => ({
      ...s,
      feedback: [
        {
          id: `fb-${Date.now().toString(36)}`,
          visitId: s.visit?.id ?? null,
          rating,
          message,
          category,
          createdAt: new Date().toISOString(),
          resolved: false,
        },
        ...s.feedback,
      ],
    }));
  }

  resolveFeedback(id: string): void {
    this.setState((s) => ({
      ...s,
      feedback: s.feedback.map((f) =>
        f.id === id ? { ...f, resolved: true } : f,
      ),
    }));
  }

  markNotificationsRead(ids?: string[]): void {
    this.setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) =>
        ids ? (ids.includes(n.id) ? { ...n, read: true } : n) : { ...n, read: true },
      ),
    }));
  }

  staffLogin(username: string, password: string): boolean {
    const expectedUser = process.env.NEXT_PUBLIC_DEMO_STAFF_USERNAME || 'admin';
    const expectedPass = process.env.NEXT_PUBLIC_DEMO_STAFF_PASSWORD || 'disha-demo-2024';
    if (username === expectedUser && password === expectedPass) {
      this.setState((s) => ({
        ...s,
        staffSession: {
          id: 'staff-demo',
          username: expectedUser,
          role: 'admin',
          name: 'Demo Administrator',
        },
      }));
      return true;
    }
    return false;
  }

  staffLogout(): void {
    this.setState((s) => ({ ...s, staffSession: null }));
  }

  resetDemo(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.stopSimulation();
    this.state = createInitialState();
    this.listeners.forEach((l) => l());
  }
}

function buildJourneyForPurpose(purpose: VisitPurpose, visitId: string): JourneyStep[] {
  const ids: string[] = (() => {
    switch (purpose) {
      case 'appointment':
        return ['dept-registration', 'dept-specialist', 'dept-pharmacy'];
      case 'lab':
        return ['dept-registration', 'dept-lab', 'dept-report', 'dept-pharmacy'];
      case 'pharmacy':
        return ['dept-registration', 'dept-pharmacy'];
      case 'followup':
        return ['dept-registration', 'dept-followup', 'dept-pharmacy'];
      case 'assistance':
        return ['dept-registration', 'dept-help'];
      case 'general':
      default:
        return ['dept-registration', 'dept-general-opd', 'dept-pharmacy'];
    }
  })();

  return ids.map((departmentId, i) => ({
    id: `j-${visitId}-${i}`,
    visitId,
    departmentId,
    status: i === 0 ? 'current' : 'upcoming',
    order: i + 1,
  }));
}

export const store = new DemoStore();

export function useAppState(): AppState {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}

// -- selectors -----------------------------------------------------------

export function currentJourneyStep(state: AppState): JourneyStep | null {
  return state.journey.find((j) => j.status === 'current') ?? null;
}

export function currentDepartment(state: AppState): Department | null {
  const step = currentJourneyStep(state);
  if (!step) return null;
  return departmentById(step.departmentId) ?? null;
}

export function nextStop(state: AppState): {
  department: Department;
  node: MapNode;
  ticket: QueueTicket | null;
  ahead: number;
  servingToken: string | null;
} | null {
  if (!state.visit) return null;
  const dept = currentDepartment(state);
  if (!dept) return null;
  const node = state.mapNodes.find((n) => n.id === dept.nodeId)!;
  const ticket = state.queues.find(
    (t) => t.visitId === state.visit!.id && t.departmentId === dept.id,
  ) ?? null;
  const pos = ticket
    ? positionInQueue(
        state.queues,
        dept.id,
        state.visit!.id,
        state.queueStates[dept.id]?.servingToken ?? null,
      )
    : null;
  return {
    department: dept,
    node,
    ticket,
    ahead: pos?.ahead ?? 0,
    servingToken: state.queueStates[dept.id]?.servingToken ?? null,
  };
}

export function queuePositionFor(
  state: AppState,
  departmentId: string,
): TicketPosition | null {
  if (!state.visit) return null;
  return positionInQueue(
    state.queues,
    departmentId,
    state.visit.id,
    state.queueStates[departmentId]?.servingToken ?? null,
  );
}

export function unreadCount(state: AppState): number {
  return state.notifications.filter((n) => !n.read).length;
}
