import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

// Status/type fields use v.string() for brevity; tighten to v.union(...)
// literals if you want compile-time exhaustiveness.

export default defineSchema({
  hospitals: defineTable({
    name: v.string(),
    shortName: v.string(),
    address: v.string(),
    city: v.string(),
    floors: v.number(),
    isDemo: v.boolean(),
    demoNote: v.string(),
  }),

  departments: defineTable({
    hospitalId: v.id('hospitals'),
    nameKey: v.string(),
    name: v.string(),
    floor: v.number(),
    block: v.string(),
    counter: v.string(),
    nodeId: v.string(),
    category: v.string(),
    averageServiceMinutes: v.number(),
    active: v.boolean(),
  })
    .index('by_hospital', ['hospitalId'])
    .index('by_node', ['nodeId']),

  mapNodes: defineTable({
    hospitalId: v.id('hospitals'),
    floor: v.number(),
    x: v.number(),
    y: v.number(),
    nameKey: v.string(),
    name: v.string(),
    type: v.string(),
    accessible: v.boolean(),
  })
    .index('by_hospital_floor', ['hospitalId', 'floor'])
    .index('by_name', ['name']),

  mapEdges: defineTable({
    source: v.string(),
    target: v.string(),
    distance: v.number(),
    accessible: v.boolean(),
    available: v.boolean(),
    transition: v.string(),
  }).index('by_source', ['source']),

  checkpoints: defineTable({
    code: v.string(),
    nodeId: v.string(),
    labelKey: v.string(),
    label: v.string(),
    floor: v.number(),
  }).index('by_code', ['code']),

  visits: defineTable({
    visitId: v.string(),
    displayName: v.optional(v.string()),
    hospitalId: v.id('hospitals'),
    language: v.string(),
    purpose: v.string(),
    guestCode: v.string(),
    createdAt: v.string(),
    currentNodeId: v.string(),
    wheelchairMode: v.boolean(),
  })
    .index('by_visit_id', ['visitId'])
    .index('by_guest_code', ['guestCode']),

  queueTickets: defineTable({
    visitId: v.id('visits'),
    departmentId: v.id('departments'),
    token: v.string(),
    status: v.string(),
    counter: v.string(),
    requestedAt: v.string(),
    calledAt: v.optional(v.string()),
  })
    .index('by_visit', ['visitId'])
    .index('by_department', ['departmentId']),

  queueStates: defineTable({
    departmentId: v.id('departments'),
    servingToken: v.optional(v.string()),
    paused: v.boolean(),
    lastUpdated: v.string(),
  }).index('by_department', ['departmentId']),

  journeySteps: defineTable({
    visitId: v.id('visits'),
    departmentId: v.id('departments'),
    status: v.string(),
    order: v.number(),
    note: v.optional(v.string()),
  }).index('by_visit', ['visitId']),

  announcements: defineTable({
    title: v.string(),
    body: v.string(),
    departmentId: v.optional(v.id('departments')),
    active: v.boolean(),
    createdAt: v.string(),
  }).index('by_active', ['active']),

  notifications: defineTable({
    visitId: v.id('visits'),
    type: v.string(),
    title: v.string(),
    body: v.string(),
    read: v.boolean(),
    createdAt: v.string(),
  }).index('by_visit', ['visitId']),

  feedback: defineTable({
    visitId: v.optional(v.id('visits')),
    rating: v.number(),
    message: v.string(),
    category: v.string(),
    createdAt: v.string(),
    resolved: v.boolean(),
  }).index('by_resolved', ['resolved']),

  staff: defineTable({
    username: v.string(),
    passwordHash: v.string(),
    role: v.string(),
    name: v.string(),
  }).index('by_username', ['username']),

  sessions: defineTable({
    token: v.string(),
    staffId: v.id('staff'),
    createdAt: v.string(),
    expiresAt: v.string(),
  }).index('by_token', ['token']),

  // Atomic daily token sequences per category (e.g. OPD, LAB, PHA).
  seqCounters: defineTable({
    category: v.string(),
    value: v.number(),
  }).index('by_category', ['category']),
});
