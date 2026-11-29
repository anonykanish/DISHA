import { cronJobs } from 'convex/server';
import { internal } from './_generated/api';

// Daily housekeeping: reset daily queue token sequences and purge old
// notifications. Adjust the schedule/crontab for real deployments.
export default cronJobs({
  dailyReset: {
    name: 'daily-reset',
    schedule: { kind: 'cron', crontab: '0 0 * * *' },
    handler: async (ctx) => {
      const counters = await ctx.db.query('seqCounters').collect();
      for (const c of counters) {
        await ctx.db.patch(c._id, { value: 1 });
      }

      const cutoff = new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString();
      const old = await ctx.db
        .query('notifications')
        .filter((q) => q.lt(q.field('createdAt'), cutoff))
        .collect();
      for (const n of old) {
        await ctx.db.delete(n._id);
      }
    },
  },
});

export { internal };
