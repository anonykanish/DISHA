import { v } from 'convex/values';
import { query } from './_generated/server';

export const getHospital = query({
  handler: async (ctx) => {
    return await ctx.db.query('hospitals').first();
  },
});

export const getDepartments = query({
  handler: async (ctx) => {
    return await ctx.db.query('departments').collect();
  },
});

export const getMapNodes = query({
  handler: async (ctx) => {
    return await ctx.db.query('mapNodes').collect();
  },
});

export const getMapEdges = query({
  handler: async (ctx) => {
    return await ctx.db.query('mapEdges').collect();
  },
});

export const getCheckpoints = query({
  handler: async (ctx) => {
    return await ctx.db.query('checkpoints').collect();
  },
});

export const getActiveAnnouncements = query({
  handler: async (ctx) => {
    return await ctx.db
      .query('announcements')
      .withIndex('by_active', (q) => q.eq('active', true))
      .collect();
  },
});

export const getAllAnnouncements = query({
  handler: async (ctx) => {
    return await ctx.db.query('announcements').collect();
  },
});

export const getQueueTickets = query({
  handler: async (ctx) => {
    return await ctx.db.query('queueTickets').collect();
  },
});

export const getQueueStates = query({
  handler: async (ctx) => {
    return await ctx.db.query('queueStates').collect();
  },
});

export const getVisitByGuestCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('visits')
      .withIndex('by_guest_code', (q) => q.eq('guestCode', args.code))
      .first();
  },
});

export const getVisit = query({
  args: { visitId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('visits')
      .withIndex('by_visit_id', (q) => q.eq('visitId', args.visitId))
      .first();
  },
});

export const getJourney = query({
  args: { visitId: v.id('visits') },
  handler: async (ctx, args) => {
    const steps = await ctx.db
      .query('journeySteps')
      .withIndex('by_visit', (q) => q.eq('visitId', args.visitId))
      .collect();
    return steps.sort((a, b) => a.order - b.order);
  },
});

export const getNotifications = query({
  args: { visitId: v.id('visits') },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('notifications')
      .withIndex('by_visit', (q) => q.eq('visitId', args.visitId))
      .collect();
  },
});

export const getFeedback = query({
  handler: async (ctx) => {
    return await ctx.db.query('feedback').collect();
  },
});
