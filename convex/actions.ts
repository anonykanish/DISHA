import { v } from 'convex/values';
import { action, internalAction } from './_generated/server';
import { internal } from './_generated/api';

// Seed the demo administrator. Run once via the Convex dashboard or a script:
//   npx convex run actions:seedAdmin -- '{"username":"admin","password":"...","name":"Demo Administrator","role":"admin"}'
export const seedAdmin = action({
  args: {
    username: v.string(),
    password: v.string(),
    name: v.string(),
    role: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.runMutation(internal.auth.seedAdmin, {
      username: args.username,
      password: args.password,
      name: args.name,
      role: args.role,
    });
  },
});

// Seed the full demonstration dataset (hospital, map, departments, checkpoints).
export const seedDemo = internalAction({
  handler: async (ctx) => {
    await ctx.runMutation(internal.mutations.seedDemoData);
  },
});

// Placeholder for server-side work that needs Node APIs (e.g. exporting
// analytics CSVs, sending SMS/email when a provider is configured).
export const helloAction = action({
  args: {},
  handler: async () => {
    return { ok: true };
  },
});
