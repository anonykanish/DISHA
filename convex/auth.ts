import { v } from 'convex/values';
import { action, internalMutation, internalQuery } from './_generated/server';
import { internal } from './_generated/api';
import { scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';

// ---------------------------------------------------------------------------
// Minimal custom password auth (session tokens). Replace with @convex-dev/auth
// or OAuth before any real-world deployment. Passwords are hashed with scrypt.
// ---------------------------------------------------------------------------

function hashPassword(password: string, salt: string): string {
  return scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const actual = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export const seedAdmin = internalMutation({
  args: { username: v.string(), password: v.string(), name: v.string(), role: v.string() },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query('staff')
      .withIndex('by_username', (q) => q.eq('username', args.username))
      .first();
    if (existing) return;
    const salt = randomBytes(16).toString('hex');
    await ctx.db.insert('staff', {
      username: args.username,
      passwordHash: `${salt}:${hashPassword(args.password, salt)}`,
      role: args.role,
      name: args.name,
    });
  },
});

export const staffLogin = action({
  args: { username: v.string(), password: v.string() },
  handler: async (ctx, args): Promise<{ token: string } | null> => {
    const staff = await ctx.runQuery(internal.auth.getStaffByUsername, {
      username: args.username,
    });
    if (!staff) return null;
    const [salt, hash] = staff.passwordHash.split(':');
    if (!verifyPassword(args.password, salt, hash)) return null;

    const token = randomBytes(32).toString('hex');
    await ctx.runMutation(internal.auth.createSession, {
      token,
      staffId: staff._id,
    });
    return { token };
  },
});

export const getStaffByUsername = internalQuery({
  args: { username: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query('staff')
      .withIndex('by_username', (q) => q.eq('username', args.username))
      .first();
  },
});

export const createSession = internalMutation({
  args: { token: v.string(), staffId: v.id('staff') },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.insert('sessions', {
      token: args.token,
      staffId: args.staffId,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 1000 * 60 * 60 * 12).toISOString(),
    });
  },
});

export const signOut = internalMutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query('sessions')
      .withIndex('by_token', (q) => q.eq('token', args.token))
      .first();
    if (session) await ctx.db.delete(session._id);
  },
});

/** Shared helper used by business mutations to authorise staff actions. */
export async function requireStaff(
  ctx: { db: any },
  token: string,
): Promise<{ _id: any; username: string; role: string; name: string }> {
  const session = await ctx.db
    .query('sessions')
    .withIndex('by_token', (q) => q.eq('token', token))
    .first();
  if (!session || new Date(session.expiresAt).getTime() < Date.now()) {
    throw new Error('Not authenticated');
  }
  const staff = await ctx.db.get(session.staffId);
  if (!staff) throw new Error('Not authenticated');
  return staff;
}
