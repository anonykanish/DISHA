import type { QueueTicket, QueueStatus } from '@/lib/types';

export function tokenPrefixForCategory(category: string): string {
  switch (category) {
    case 'registration':
      return 'REG';
    case 'pharmacy':
      return 'PHA';
    case 'lab':
      return 'LAB';
    case 'emergency':
      return 'EMG';
    case 'followup':
      return 'FLW';
    case 'help':
      return 'HLP';
    case 'opd':
    default:
      return 'OPD';
  }
}

export function formatToken(prefix: string, seq: number): string {
  return `${prefix}-${String(seq).padStart(3, '0')}`;
}

/** Estimated wait in minutes: people ahead × average service duration. */
export function estimatedWaitMinutes(ahead: number, avgServiceMinutes: number): number {
  if (ahead <= 0) return 0;
  // Accounts for the currently-serving patient approximately.
  return Math.max(1, Math.round(ahead * avgServiceMinutes));
}

export interface TicketPosition {
  ticket: QueueTicket;
  ahead: number;
  servingToken: string | null;
  status: QueueStatus;
}

/** Compute a patient's position in a single department queue. */
export function positionInQueue(
  tickets: QueueTicket[],
  departmentId: string,
  visitId: string,
  servingToken: string | null,
): TicketPosition | null {
  const deptTickets = tickets
    .filter((t) => t.departmentId === departmentId)
    .sort((a, b) => a.requestedAt.localeCompare(b.requestedAt));

  const mine = deptTickets.find((t) => t.visitId === visitId);
  if (!mine) return null;

  const waiting = deptTickets.filter((t) => t.status === 'waiting' || t.status === 'approaching');
  const ahead = waiting.filter(
    (t) =>
      t.requestedAt < mine.requestedAt ||
      (t.requestedAt === mine.requestedAt && t.id < mine.id),
  ).length;

  return { ticket: mine, ahead, servingToken, status: mine.status };
}
