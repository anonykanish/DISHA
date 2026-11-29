'use client';

import { forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, invalid, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-11 w-full rounded-input border border-border bg-surface px-3.5 text-[15px] text-text placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-[rgb(var(--focus-ring))] focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50',
        invalid && 'border-error focus:ring-error',
        className,
      )}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
