import { cn } from '@/lib/utils';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral'
  | 'info';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-secondary text-primary',
  success: 'bg-secondary text-primary',
  warning: 'bg-warning/15 text-warning',
  error: 'bg-error/15 text-error',
  neutral: 'bg-surface-2 text-muted',
  info: 'bg-primary/10 text-primary',
};

export function StatusIndicator({
  variant = 'neutral',
  label,
  pulse = false,
  className,
}: {
  variant?: BadgeVariant;
  label: string;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
        variantClasses[variant],
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full bg-current',
          pulse && 'animate-pulse-dot',
        )}
        aria-hidden
      />
      {label}
    </span>
  );
}

export function Badge({
  variant = 'neutral',
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
