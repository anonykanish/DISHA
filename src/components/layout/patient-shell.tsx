'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  CalendarDays,
  HelpCircle,
  LayoutDashboard,
  ListOrdered,
  Map as MapIcon,
  MessageSquare,
  Mic,
  Route,
  Settings as SettingsIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { LanguageSelector } from '@/components/language-selector';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip';
import { unreadCount, useAppState } from '@/lib/demo/store';
import { cn } from '@/lib/utils';

const mainNav = [
  { href: '/patient', labelKey: 'dashboard.greeting', icon: LayoutDashboard, short: 'Home' },
  { href: '/patient/navigation', labelKey: 'map.title', icon: MapIcon, short: 'Map' },
  { href: '/patient/queue', labelKey: 'queue.title', icon: ListOrdered, short: 'Queue' },
  { href: '/patient/journey', labelKey: 'journey.title', icon: Route, short: 'My Visit' },
  { href: '/patient/assistant', labelKey: 'assistant.title', icon: Mic, short: 'Voice' },
  { href: '/patient/appointments', labelKey: 'appointments.title', icon: CalendarDays, short: 'Visits' },
];

const secondaryNav = [
  { href: '/patient/notifications', labelKey: 'notifications.title', icon: Bell },
  { href: '/patient/feedback', labelKey: 'feedback.title', icon: MessageSquare },
  { href: '/patient/help', labelKey: 'help.title', icon: HelpCircle },
  { href: '/patient/settings', labelKey: 'settings.title', icon: SettingsIcon },
];

const mobileNav = [
  { href: '/patient', icon: LayoutDashboard, short: 'Home' },
  { href: '/patient/navigation', icon: MapIcon, short: 'Map' },
  { href: '/patient/queue', icon: ListOrdered, short: 'Queue' },
  { href: '/patient/journey', icon: Route, short: 'Visit' },
  { href: '/patient/settings', icon: SettingsIcon, short: 'Settings' },
];

export function PatientShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useTranslation();
  const state = useAppState();
  const hospital = state.hospitals[0];
  const unread = unreadCount(state);

  return (
    <TooltipProvider>
      <div className="min-h-dvh md:flex">
        {/* Desktop sidebar */}
        <aside className="no-print sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r bg-surface md:flex">
          <div className="flex h-16 items-center gap-2 border-b px-4">
            <Link href="/patient" className="flex items-center gap-2" aria-label="DISHA home">
              <Logo withWordmark />
            </Link>
          </div>
          <nav className="flex-1 overflow-y-auto p-3" aria-label="Patient navigation">
            <ul className="space-y-1">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    active={
                      item.href === '/patient'
                        ? pathname === '/patient'
                        : pathname.startsWith(item.href)
                    }
                    icon={item.icon}
                    label={item.labelKey === 'dashboard.greeting' ? 'Home' : t(item.labelKey)}
                  />
                </li>
              ))}
            </ul>
            <div className="my-3 h-px bg-border" />
            <ul className="space-y-1">
              {secondaryNav.map((item) => (
                <li key={item.href}>
                  <NavLink
                    href={item.href}
                    active={pathname.startsWith(item.href)}
                    icon={item.icon}
                    label={t(item.labelKey)}
                    badge={item.href === '/patient/notifications' ? unread : 0}
                  />
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t p-3">
            <div className="flex items-center justify-between">
              <LanguageSelector />
              <ThemeToggle />
            </div>
            <p className="mt-3 px-1 text-xs text-muted">{hospital?.shortName}</p>
          </div>
        </aside>

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile top header */}
          <header className="no-print sticky top-0 z-40 flex h-16 items-center justify-between gap-2 border-b bg-bg/90 px-4 backdrop-blur md:hidden">
            <Link href="/patient" className="flex items-center gap-2">
              <Logo withWordmark />
            </Link>
            <div className="flex items-center gap-0.5">
              <LanguageSelector />
              <ThemeToggle />
              <Tooltip content={t('notifications.title')}>
                <Button asChild variant="ghost" size="icon" className="relative">
                  <Link href="/patient/notifications" aria-label={t('notifications.title')}>
                    <Bell size={18} aria-hidden />
                    {unread > 0 ? (
                      <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white">
                        {unread}
                      </span>
                    ) : null}
                  </Link>
                </Button>
              </Tooltip>
            </div>
          </header>

          <main className="flex-1 pb-20 md:pb-0">{children}</main>

          {/* Mobile bottom navigation */}
          <nav
            className="no-print fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t bg-surface md:hidden"
            aria-label="Main"
          >
            {mobileNav.map((item) => {
              const active =
                item.href === '/patient'
                  ? pathname === '/patient'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium',
                    active ? 'text-primary' : 'text-muted',
                  )}
                >
                  <item.icon size={20} aria-hidden />
                  {item.short}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </TooltipProvider>
  );
}

function NavLink({
  href,
  active,
  icon: Icon,
  label,
  badge = 0,
}: {
  href: string;
  active: boolean;
  icon: typeof MapIcon;
  label: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
        active ? 'bg-secondary text-primary' : 'text-muted hover:bg-surface-2 hover:text-text',
      )}
    >
      <Icon size={18} className="shrink-0" aria-hidden />
      <span className="truncate">{label}</span>
      {badge > 0 ? (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1.5 text-[11px] font-bold text-white">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}
