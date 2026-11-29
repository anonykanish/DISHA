import { cn } from '@/lib/utils';

export function Logo({
  className,
  withWordmark = false,
  wordmarkClassName,
}: {
  className?: string;
  withWordmark?: boolean;
  wordmarkClassName?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <svg
        viewBox="0 0 48 48"
        role="img"
        aria-label="DISHA logo"
        className="h-7 w-7 shrink-0"
      >
        {/* Location pin */}
        <path
          d="M24 3C14.6 3 7 10.6 7 20c0 12.2 17 25 17 25s17-12.8 17-25C41 10.6 33.4 3 24 3Z"
          style={{ fill: 'rgb(var(--primary))' }}
        />
        {/* Directional notch (navigation arrow) */}
        <path
          d="M24 3 20.6 8.5l3.4 4.2 3.4-4.2L24 3Z"
          style={{ fill: 'rgb(var(--on-primary))' }}
        />
        {/* Healthcare cross */}
        <path
          d="M20.2 16h3.6v3.6h3.6v3.6h-3.6v3.6h-3.6v-3.6h-3.6v-3.6h3.6V16Z"
          style={{ fill: 'rgb(var(--on-primary))' }}
        />
        {/* Location dot */}
        <circle
          cx="24"
          cy="36.4"
          r="1.9"
          style={{ fill: 'rgb(var(--on-primary))' }}
        />
      </svg>
      {withWordmark ? (
        <span
          className={cn(
            'font-display text-lg font-bold tracking-tight text-text',
            wordmarkClassName,
          )}
        >
          DISHA
        </span>
      ) : null}
    </span>
  );
}
