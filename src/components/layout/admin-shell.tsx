'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  BarChart3,
  Building2,
  LayoutDashboard,
  ListOrdered,
  LogOut,
  Map as MapIcon,
  Megaphone,
  MessageSquare,
  QrCode,
  Route,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSelector } from '@/components/language-selector';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { store, useAppState } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

const nav = [
  { href: '/admin', key: 'admin.overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/queues', key: 'admin.queues', icon: ListOrdered },
  { href: '/admin/departments', key: 'admin.departments', icon: Building2 },
  { href: '/admin/journeys', key: 'admin.journeys', icon: Route },
  { href: '/admin/maps', key: 'admin.maps', icon: MapIcon },
  { href: '/admin/checkpoints', key: 'admin.checkpoints', icon: QrCode },
  { href: '/admin/analytics', key: 'admin.analytics', icon: BarChart3 },
  { href: '/admin/announcements', key: 'admin.announcements', icon: Megaphone },
  { href: '/admin/feedback', key: 'admin.feedback', icon: MessageSquare },
  { href: '/admin/settings', key: 'admin.settings', icon: SettingsIcon },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const state = useAppState();
  const router = useRouter();
  const pathname = usePathname();
  const { t } = useTranslation();

  useEffect(() => {
    if (state.hydrated && !state.staffSession) {
      router.replace('/staff/login');
    }
  }, [state.hydrated, state.staffSession, router]);

  if (!state.hydrated) {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!state.staffSession) return null;

  return (
    <div className="min-h-dvh md:flex">
      <aside className="no-print sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-surface md:flex">
        <div className="flex h-16 items-center gap-2 border-b px-4">
          <Logo withWordmark />
          <span className="ml-auto rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
            Staff
          </span>
        </div>
        <nav className="flex-1 overflow-y-auto p-3" aria-label="Admin navigation">
          <ul className="space-y-1">
            {nav.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-secondary text-primary'
                        : 'text-muted hover:bg-surface-2 hover:text-text',
                    )}
                  >
                    <item.icon size={18} className="shrink-0" aria-hidden />
                    <span className="truncate">{t(item.key)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center justify-between">
            <LanguageSelector />
            <ThemeToggle />
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full justify-start text-muted"
            onClick={() => {
              store.staffLogout();
              router.push('/');
            }}
          >
            <LogOut size={16} aria-hidden />
            {t('staff.logout')}
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-40 border-b bg-bg/90 backdrop-blur md:hidden">
          <div className="flex h-14 items-center justify-between gap-2 px-4">
            <Link href="/admin" className="flex items-center gap-2">
              <Logo withWordmark />
            </Link>
            <div className="flex items-center gap-0.5">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="icon"
                aria-label={t('staff.logout')}
                onClick={() => {
                  store.staffLogout();
                  router.push('/');
                }}
              >
                <LogOut size={18} aria-hidden />
              </Button>
            </div>
          </div>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2" aria-label="Admin">
            {nav.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium',
                    active ? 'bg-secondary text-primary' : 'text-muted',
                  )}
                >
                  {t(item.key)}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
