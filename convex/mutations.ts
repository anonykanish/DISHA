import { v } from 'convex/values';
import { mutation } from './_generated/server';
import { requireStaff } from './auth';

function code(len: number): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function tokenPrefix(category: string): string {
  switch (category) {
    case 'registration': return 'REG';
    case 'pharmacy': return 'PHA';
    case 'lab': return 'LAB';
    case 'emergency': return 'EMG';
    case 'followup': return 'FLW';
    case 'help': return 'HLP';
    default: return 'OPD';
  }
}

export const seedDemoData = mutation({
  handler: async (ctx) => {
    const existing = await ctx.db.query('hospitals').first();
    if (existing) return;

    const hospitalId = await ctx.db.insert('hospitals', {
      name: 'Disha Demo Government Hospital',
      shortName: 'Disha Demo Hospital',
      address: '1 Demonstration Road, Civil Lines',
      city: 'Demo City',
      floors: 3,
      isDemo: true,
      demoNote: 'A fictional hospital for demonstration only.',
    });

    const deptSeed: [string, string, number, string, string, string, string, number][] = [
      // [id, nameKey, floor, block, counter, nodeId, category, avgMinutes]
      ['dept-registration', 'departments.registration', 0, 'Block A', 'C1', 'gf-registration', 'registration', 4],
      ['dept-general-opd', 'departments.generalOpd', 0, 'Block A', 'C2–C4', 'gf-general-opd', 'opd', 10],
      ['dept-emergency', 'departments.emergency', 0, 'Block B', 'C5', 'gf-emergency', 'emergency', 15],
      ['dept-pharmacy', 'departments.pharmacy', 0, 'Block B', 'C6', 'gf-pharmacy', 'pharmacy', 5],
      ['dept-help', 'departments.helpDesk', 0, 'Block A', 'H1', 'gf-help', 'help', 6],
      ['dept-lab', 'departments.lab', 1, 'Block C', 'L1', 'f1-lab', 'lab', 8],
      ['dept-blood', 'departments.bloodSample', 1, 'Block C', 'L2', 'f1-blood', 'lab', 6],
      ['dept-radiology', 'departments.radiology', 1, 'Block C', 'R1', 'f1-radiology', 'lab', 12],
      ['dept-xray', 'departments.xray', 1, 'Block C', 'R2', 'f1-xray', 'lab', 12],
      ['dept-report', 'departments.reportCollection', 1, 'Block C', 'R3', 'f1-report', 'lab', 4],
      ['dept-specialist', 'departments.specialistOpd', 2, 'Block D', 'S1', 'f2-specialist', 'opd', 10],
      ['dept-cardiology', 'departments.cardiology', 2, 'Block D', 'S2', 'f2-cardiology', 'opd', 14],
      ['dept-ortho', 'departments.orthopaedics', 2, 'Block D', 'S3', 'f2-ortho', 'opd', 12],
      ['dept-ent', 'departments.ent', 2, 'Block D', 'S4', 'f2-ent', 'opd', 10],
      ['dept-followup', 'departments.followup', 2, 'Block D', 'S5', 'f2-followup', 'followup', 8],
    ];

    const deptIds = new Map<string, any>();
    for (const [id, nameKey, floor, block, counter, nodeId, category, avg] of deptSeed) {
      const name = nameKey.split('.').pop() ?? nameKey;
      const docId = await ctx.db.insert('departments', {
        hospitalId,
        nameKey,
        name,
        floor,
        block,
        counter,
        nodeId,
        category,
        averageServiceMinutes: avg,
        active: true,
      });
      deptIds.set(id, docId);
    }

    const nodeSeed: [string, number, number, number, string, string, boolean][] = [
      ['gf-entrance', 0, 560, 610, 'facilities.entrance', 'entrance', true],
      ['gf-waiting', 0, 560, 490, 'facilities.waiting', 'waiting', true],
      ['gf-registration', 0, 620, 320, 'departments.registration', 'registration', true],
      ['gf-general-opd', 0, 790, 320, 'departments.generalOpd', 'department', true],
      ['gf-emergency', 0, 770, 500, 'departments.emergency', 'emergency', true],
      ['gf-pharmacy', 0, 900, 500, 'departments.pharmacy', 'pharmacy', true],
      ['gf-help', 0, 440, 320, 'departments.helpDesk', 'help', true],
      ['gf-water', 0, 280, 320, 'facilities.water', 'water', true],
      ['gf-toilet-acc', 0, 110, 320, 'facilities.toiletAccessible', 'toilet-accessible', true],
      ['gf-lift', 0, 180, 120, 'facilities.lift', 'lift', true],
      ['gf-stairs', 0, 320, 120, 'facilities.stairs', 'stairs', false],
      ['f1-lift', 1, 180, 120, 'facilities.lift', 'lift', true],
      ['f1-stairs', 1, 320, 120, 'facilities.stairs', 'stairs', false],
      ['f1-lab', 1, 110, 320, 'departments.lab', 'lab', true],
      ['f1-blood', 1, 280, 320, 'departments.bloodSample', 'lab', true],
      ['f1-radiology', 1, 450, 320, 'departments.radiology', 'radiology', true],
      ['f1-xray', 1, 620, 320, 'departments.xray', 'radiology', true],
      ['f1-report', 1, 790, 320, 'departments.reportCollection', 'collection', true],
      ['f1-waiting', 1, 560, 490, 'facilities.waiting', 'waiting', true],
      ['f1-toilet', 1, 790, 490, 'facilities.toilet', 'toilet', true],
      ['f2-lift', 2, 180, 120, 'facilities.lift', 'lift', true],
      ['f2-stairs', 2, 320, 120, 'facilities.stairs', 'stairs', false],
      ['f2-specialist', 2, 300, 320, 'departments.specialistOpd', 'department', true],
      ['f2-cardiology', 2, 480, 320, 'departments.cardiology', 'department', true],
      ['f2-ortho', 2, 660, 320, 'departments.orthopaedics', 'department', true],
      ['f2-ent', 2, 840, 320, 'departments.ent', 'department', true],
      ['f2-followup', 2, 560, 490, 'departments.followup', 'counter', true],
      ['f2-waiting', 2, 360, 490, 'facilities.waiting', 'waiting', true],
    ];
    for (const [id, floor, x, y, nameKey, type, accessible] of nodeSeed) {
      await ctx.db.insert('mapNodes', {
        hospitalId,
        floor,
        x,
        y,
        nameKey,
        name: nameKey.split('.').pop() ?? nameKey,
        type,
        accessible,
      });
    }

    const edgeSeed: [string, string, number, string, boolean][] = [
      ['gf-entrance', 'gf-waiting', 12, 'walk', true],
      ['gf-waiting', 'gf-registration', 18, 'walk', true],
      ['gf-waiting', 'gf-emergency', 22, 'walk', true],
      ['gf-waiting', 'gf-pharmacy', 34, 'walk', true],
      ['gf-registration', 'gf-general-opd', 26, 'walk', true],
      ['gf-registration', 'gf-help', 22, 'walk', true],
      ['gf-help', 'gf-water', 18, 'walk', true],
      ['gf-water', 'gf-toilet-acc', 20, 'walk', true],
      ['gf-help', 'gf-stairs', 24, 'walk', true],
      ['gf-stairs', 'gf-lift', 22, 'walk', true],
      ['gf-lift', 'gf-toilet-acc', 26, 'walk', true],
      ['gf-general-opd', 'gf-emergency', 24, 'walk', true],
      ['gf-general-opd', 'gf-pharmacy', 30, 'walk', true],
      ['f1-lift', 'f1-stairs', 22, 'walk', true],
      ['f1-lift', 'f1-lab', 26, 'walk', true],
      ['f1-stairs', 'f1-blood', 24, 'walk', true],
      ['f1-lab', 'f1-blood', 18, 'walk', true],
      ['f1-blood', 'f1-radiology', 18, 'walk', true],
      ['f1-radiology', 'f1-xray', 18, 'walk', true],
      ['f1-xray', 'f1-report', 18, 'walk', true],
      ['f1-xray', 'f1-waiting', 24, 'walk', true],
      ['f1-report', 'f1-toilet', 20, 'walk', true],
      ['f2-lift', 'f2-stairs', 22, 'walk', true],
      ['f2-lift', 'f2-specialist', 24, 'walk', true],
      ['f2-stairs', 'f2-specialist', 20, 'walk', true],
      ['f2-specialist', 'f2-cardiology', 18, 'walk', true],
      ['f2-cardiology', 'f2-ortho', 18, 'walk', true],
      ['f2-ortho', 'f2-ent', 18, 'walk', true],
      ['f2-specialist', 'f2-waiting', 22, 'walk', true],
      ['f2-ortho', 'f2-followup', 24, 'walk', true],
      ['gf-lift', 'f1-lift', 8, 'lift', true],
      ['f1-lift', 'f2-lift', 8, 'lift', true],
      ['gf-stairs', 'f1-stairs', 6, 'stairs', false],
      ['f1-stairs', 'f2-stairs', 6, 'stairs', false],
    ];
    for (const [source, target, distance, transition, accessible] of edgeSeed) {
      await ctx.db.insert('mapEdges', {
        source,
        target,
        distance,
        accessible,
        available: true,
        transition,
      });
    }

    const cpSeed: [string, string, string, number][] = [
      ['DISHA-GF-ENTRANCE', 'gf-entrance', 'facilities.entrance', 0],
      ['DISHA-GF-REGISTRATION', 'gf-registration', 'departments.registration', 0],
      ['DISHA-GF-OPD', 'gf-general-opd', 'departments.generalOpd', 0],
      ['DISHA-GF-PHARMACY', 'gf-pharmacy', 'departments.pharmacy', 0],
      ['DISHA-GF-HELP', 'gf-help', 'departments.helpDesk', 0],
      ['DISHA-GF-LIFT', 'gf-lift', 'facilities.lift', 0],
      ['DISHA-F1-LAB', 'f1-lab', 'departments.lab', 1],
      ['DISHA-F1-RADIOLOGY', 'f1-radiology', 'departments.radiology', 1],
      ['DISHA-F1-REPORT', 'f1-report', 'departments.reportCollection', 1],
      ['DISHA-F1-LIFT', 'f1-lift', 'facilities.lift', 1],
      ['DISHA-F2-SPECIALIST', 'f2-specialist', 'departments.specialistOpd', 2],
      ['DISHA-F2-CARDIOLOGY', 'f2-cardiology', 'departments.cardiology', 2],
      ['DISHA-F2-FOLLOWUP', 'f2-followup', 'departments.followup', 2],
      ['DISHA-F2-LIFT', 'f2-lift', 'facilities.lift', 2],
    ];
    for (const [code, nodeId, labelKey, floor] of cpSeed) {
      await ctx.db.insert('checkpoints', {
        code,
        nodeId,
        labelKey,
        label: labelKey.split('.').pop() ?? labelKey,
        floor,
      });
    }

    const now = new Date().toISOString();
    await ctx.db.insert('announcements', { title: 'Registration hours', body: 'Registration counters open from 8:00 AM to 5:00 PM.', departmentId: deptIds.get('dept-registration'), active: true, createdAt: now });
    await ctx.db.insert('announcements', { title: 'Wheelchair assistance', body: 'Wheelchair assistance is available at the help desk on the ground floor.', departmentId: undefined, active: true, createdAt: now });
    await ctx.db.insert('announcements', { title: 'Pharmacy timings', body: 'The pharmacy closes at 6:00 PM.', departmentId: deptIds.get('dept-pharmacy'), active: true, createdAt: now });

    for (const category of ['registration', 'opd', 'lab', 'pharmacy', 'emergency', 'followup', 'help']) {
      await ctx.db.insert('seqCounters', { category, value: 1 });
    }
  },
});

export const startVisit = mutation({
  args: {
    hospitalId: v.id('hospitals'),
    language: v.string(),
    purpose: v.string(),
    displayName: v.optional(v.string()),
    wheelchairMode: v.boolean(),
  },
  handler: async (ctx, args) => {
    const visitId = `DISHA-${code(6)}`;
    const guestCode = `G-${code(6)}`;
    const now = new Date().toISOString();

    const visitDocId = await ctx.db.insert('visits', {
      visitId,
      displayName: args.displayName,
      hospitalId: args.hospitalId,
      language: args.language,
      purpose: args.purpose,
      guestCode,
      createdAt: now,
      currentNodeId: 'gf-entrance',
      wheelchairMode: args.wheelchairMode,
    });

    const journey: [string, string][] = (() => {
      switch (args.purpose) {
        case 'appointment': return [['dept-registration', 'departments.registration'], ['dept-specialist', 'departments.specialistOpd'], ['dept-pharmacy', 'departments.pharmacy']];
        case 'lab': return [['dept-registration', 'departments.registration'], ['dept-lab', 'departments.lab'], ['dept-report', 'departments.reportCollection'], ['dept-pharmacy', 'departments.pharmacy']];
        case 'pharmacy': return [['dept-registration', 'departments.registration'], ['dept-pharmacy', 'departments.pharmacy']];
        case 'followup': return [['dept-registration', 'departments.registration'], ['dept-followup', 'departments.followup'], ['dept-pharmacy', 'departments.pharmacy']];
        case 'assistance': return [['dept-registration', 'departments.registration'], ['dept-help', 'departments.helpDesk']];
        default: return [['dept-registration', 'departments.registration'], ['dept-general-opd', 'departments.generalOpd'], ['dept-pharmacy', 'departments.pharmacy']];
      }
    })();

    // resolve department doc ids
    const allDepts = await ctx.db.query('departments').collect();
    const findDept = (nodeId: string) => allDepts.find((d) => d.nodeId === nodeId);

    for (let i = 0; i < journey.length; i++) {
      const [deptNodeId] = journey[i];
      const dept = findDept(deptNodeId);
      if (!dept) continue;
      await ctx.db.insert('journeySteps', {
        visitId: visitDocId,
        departmentId: dept._id,
        status: i === 0 ? 'current' : 'upcoming',
        order: i + 1,
      });
    }

    const firstDept = findDept(journey[0][0]);
    if (firstDept) {
      await issueTicket(ctx, visitDocId, firstDept, now);
    }

    await ctx.db.insert('notifications', {
      visitId: visitDocId,
      type: 'system',
      title: 'Welcome to DISHA',
      body: `Your visit ${visitId} is ready.`,
      read: false,
      createdAt: now,
    });

    return { visitId, guestCode };
  },
});

async function issueTicket(ctx: any, visitDocId: any, dept: any, now: string) {
  const prefix = tokenPrefix(dept.category);
  let counter = await ctx.db
    .query('seqCounters')
    .withIndex('by_category', (q: any) => q.eq('category', dept.category))
    .first();
  const seq = counter?.value ?? 1;
  if (counter) {
    await ctx.db.patch(counter._id, { value: seq + 1 });
  } else {
    await ctx.db.insert('seqCounters', { category: dept.category, value: seq + 1 });
  }
  const token = `${prefix}-${String(seq).padStart(3, '0')}`;
  await ctx.db.insert('queueTickets', {
    visitId: visitDocId,
    departmentId: dept._id,
    token,
    status: 'waiting',
    counter: dept.counter,
    requestedAt: now,
  });
  const state = await ctx.db
    .query('queueStates')
    .withIndex('by_department', (q: any) => q.eq('departmentId', dept._id))
    .first();
  if (!state) {
    await ctx.db.insert('queueStates', { departmentId: dept._id, servingToken: undefined, paused: false, lastUpdated: now });
  }
}

export const callNext = mutation({
  args: { token: v.string(), departmentId: v.id('departments') },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    const now = new Date().toISOString();
    const tickets = await ctx.db
      .query('queueTickets')
      .withIndex('by_department', (q) => q.eq('departmentId', args.departmentId))
      .collect();
    tickets.sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));

    const serving = tickets.find((t) => t.status === 'called');
    const nextWaiting = tickets.find((t) => t.status === 'waiting' || t.status === 'approaching');
    if (!nextWaiting) return;

    if (serving) await ctx.db.patch(serving._id, { status: 'completed', calledAt: now });
    await ctx.db.patch(nextWaiting._id, { status: 'called', calledAt: now });

    const state = await ctx.db
      .query('queueStates')
      .withIndex('by_department', (q) => q.eq('departmentId', args.departmentId))
      .first();
    if (state) {
      await ctx.db.patch(state._id, { servingToken: nextWaiting.token, lastUpdated: now });
    }
  },
});

export const markTicket = mutation({
  args: { token: v.string(), departmentId: v.id('departments'), status: v.string() },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    const tickets = await ctx.db
      .query('queueTickets')
      .withIndex('by_department', (q) => q.eq('departmentId', args.departmentId))
      .collect();
    const serving = tickets.find((t) => t.status === 'called');
    if (serving) await ctx.db.patch(serving._id, { status: args.status });
  },
});

export const togglePause = mutation({
  args: { token: v.string(), departmentId: v.id('departments') },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    const state = await ctx.db
      .query('queueStates')
      .withIndex('by_department', (q) => q.eq('departmentId', args.departmentId))
      .first();
    if (state) {
      await ctx.db.patch(state._id, { paused: !state.paused, lastUpdated: new Date().toISOString() });
    }
  },
});

export const completeStep = mutation({
  args: { token: v.string(), stepId: v.id('journeySteps'), visitId: v.id('visits') },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    const step = await ctx.db.get(args.stepId);
    if (!step || step.status !== 'current') return;
    await ctx.db.patch(args.stepId, { status: 'completed' });

    const steps = await ctx.db
      .query('journeySteps')
      .withIndex('by_visit', (q) => q.eq('visitId', args.visitId))
      .collect();
    const next = steps.sort((a, b) => a.order - b.order).find((s) => s.status === 'upcoming');
    if (!next) return;
    await ctx.db.patch(next._id, { status: 'current' });

    const dept = await ctx.db.get(next.departmentId);
    if (dept) await issueTicket(ctx, args.visitId, dept, new Date().toISOString());
  },
});

export const submitFeedback = mutation({
  args: { visitId: v.optional(v.id('visits')), rating: v.number(), message: v.string(), category: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.insert('feedback', {
      visitId: args.visitId,
      rating: args.rating,
      message: args.message,
      category: args.category,
      createdAt: new Date().toISOString(),
      resolved: false,
    });
  },
});

export const resolveFeedback = mutation({
  args: { token: v.string(), feedbackId: v.id('feedback') },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    await ctx.db.patch(args.feedbackId, { resolved: true });
  },
});

export const addAnnouncement = mutation({
  args: { token: v.string(), title: v.string(), body: v.string(), departmentId: v.optional(v.id('departments')) },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    await ctx.db.insert('announcements', {
      title: args.title,
      body: args.body,
      departmentId: args.departmentId,
      active: true,
      createdAt: new Date().toISOString(),
    });
  },
});

export const toggleAnnouncement = mutation({
  args: { token: v.string(), id: v.id('announcements') },
  handler: async (ctx, args) => {
    await requireStaff(ctx, args.token);
    const doc = await ctx.db.get(args.id);
    if (doc) await ctx.db.patch(args.id, { active: !doc.active });
  },
});

export const setCurrentLocation = mutation({
  args: { visitId: v.id('visits'), nodeId: v.string() },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.visitId, { currentNodeId: args.nodeId });
  },
});

export const requestRecovery = mutation({
  args: { ticketId: v.id('queueTickets') },
  handler: async (ctx, args) => {
    const ticket = await ctx.db.get(args.ticketId);
    if (ticket) await ctx.db.patch(args.ticketId, { status: 'waiting' });
  },
});

export const markNotificationsRead = mutation({
  args: { visitId: v.id('visits') },
  handler: async (ctx, args) => {
    const notifs = await ctx.db
      .query('notifications')
      .withIndex('by_visit', (q) => q.eq('visitId', args.visitId))
      .collect();
    for (const n of notifs) {
      if (!n.read) await ctx.db.patch(n._id, { read: true });
    }
  },
});
