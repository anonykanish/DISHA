// Shared domain types for DISHA. These mirror the Convex schema so the demo
// store and the Convex backend expose the same shape.

export type VisitPurpose =
  | 'general'
  | 'appointment'
  | 'lab'
  | 'pharmacy'
  | 'followup'
  | 'assistance';

export type QueueStatus =
  | 'waiting'
  | 'approaching'
  | 'called'
  | 'completed'
  | 'missed'
  | 'cancelled';

export type JourneyStatus = 'completed' | 'current' | 'upcoming' | 'delayed';

export type NodeType =
  | 'entrance'
  | 'registration'
  | 'department'
  | 'pharmacy'
  | 'lab'
  | 'radiology'
  | 'help'
  | 'toilet'
  | 'toilet-accessible'
  | 'water'
  | 'waiting'
  | 'lift'
  | 'stairs'
  | 'counter'
  | 'emergency'
  | 'collection';

export type TransitionType = 'walk' | 'lift' | 'stairs';

export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  address: string;
  city: string;
  floors: number;
  isDemo: boolean;
  demoNote: string;
}

export interface Department {
  id: string;
  hospitalId: string;
  nameKey: string; // i18n key
  name: string; // English fallback
  floor: number;
  block: string;
  counter: string;
  nodeId: string;
  category: string;
  averageServiceMinutes: number;
  active: boolean;
}

export interface MapNode {
  id: string;
  hospitalId: string;
  floor: number;
  x: number;
  y: number;
  nameKey: string;
  name: string;
  type: NodeType;
  accessible: boolean;
}

export interface MapEdge {
  id: string;
  source: string;
  target: string;
  distance: number; // metres, estimated for the demonstration map
  accessible: boolean;
  available: boolean;
  transition: TransitionType;
}

export interface Checkpoint {
  id: string;
  code: string;
  nodeId: string;
  labelKey: string;
  label: string;
  floor: number;
}

export interface Visit {
  id: string;
  visitId: string; // human-readable secure visit id, e.g. DISHA-8F3K
  displayName: string | null;
  hospitalId: string;
  language: string;
  purpose: VisitPurpose;
  guestCode: string; // guest access credential
  createdAt: string;
  currentNodeId: string;
  wheelchairMode: boolean;
}

export interface QueueTicket {
  id: string;
  visitId: string;
  departmentId: string;
  token: string; // e.g. OPD-024
  status: QueueStatus;
  counter: string;
  requestedAt: string;
  calledAt: string | null;
}

export interface QueueState {
  departmentId: string;
  servingToken: string | null;
  paused: boolean;
  lastUpdated: string;
}

export interface JourneyStep {
  id: string;
  visitId: string;
  departmentId: string;
  status: JourneyStatus;
  order: number;
  note?: string;
}

export interface Announcement {
  id: string;
  titleKey: string;
  title: string;
  bodyKey: string;
  body: string;
  departmentId: string | null;
  active: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  visitId: string;
  type: 'queue' | 'journey' | 'announcement' | 'system';
  titleKey: string;
  title: string;
  bodyKey: string;
  body: string;
  read: boolean;
  createdAt: string;
}

export interface FeedbackEntry {
  id: string;
  visitId: string | null;
  rating: number;
  message: string;
  category: string;
  createdAt: string;
  resolved: boolean;
}

export interface StaffUser {
  id: string;
  username: string;
  role: 'staff' | 'admin';
  name: string;
}

export interface FacilitySuggestion {
  nodeId: string;
  reasonKey: string;
}
