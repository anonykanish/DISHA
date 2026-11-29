'use client';

import { useEffect, type ReactNode } from 'react';
import { store } from '@/lib/demo/store';

export function StoreProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    store.hydrate();
  }, []);

  return <>{children}</>;
}
