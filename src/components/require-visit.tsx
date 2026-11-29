'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAppState } from '@/lib/demo/store';
import { Skeleton } from '@/components/ui/skeleton';

export function RequireVisit({ children }: { children: React.ReactNode }) {
  const state = useAppState();
  const router = useRouter();

  useEffect(() => {
    if (state.hydrated && !state.visit) {
      router.replace('/onboarding');
    }
  }, [state.hydrated, state.visit, router]);

  if (!state.hydrated) {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!state.visit) return null;
  return <>{children}</>;
}
