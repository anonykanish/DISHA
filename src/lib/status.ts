import type { BadgeVariant } from '@/components/ui/badge';
import type { JourneyStatus, QueueStatus } from '@/lib/types';

export function queueStatusVariant(status: QueueStatus): BadgeVariant {
  switch (status) {
    case 'called':
    case 'approaching':
      return 'success';
    case 'missed':
      return 'error';
    case 'cancelled':
      return 'error';
    case 'completed':
      return 'neutral';
    case 'waiting':
    default:
      return 'info';
  }
}

export function journeyStatusVariant(status: JourneyStatus): BadgeVariant {
  switch (status) {
    case 'completed':
      return 'success';
    case 'current':
      return 'info';
    case 'delayed':
      return 'warning';
    case 'upcoming':
    default:
      return 'neutral';
  }
}
