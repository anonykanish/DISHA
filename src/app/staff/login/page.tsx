'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ThemeToggle } from '@/components/theme-toggle';
import { store, useAppState } from '@/lib/demo/store';
import { useToast } from '@/components/ui/toast';

export default function StaffLoginPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { toast } = useToast();
  const state = useAppState();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (state.hydrated && state.staffSession) router.replace('/admin');
  }, [state.hydrated, state.staffSession, router]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (store.staffLogin(username.trim(), password)) {
      router.push('/admin');
    } else {
      toast({ title: t('staff.invalid'), variant: 'error' });
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="container-page flex h-16 items-center justify-between">
        <Logo withWordmark />
        <ThemeToggle />
      </header>
      <main className="container-page flex flex-1 items-center justify-center py-10">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-card border bg-surface p-6">
          <div>
            <h1 className="text-xl font-semibold">{t('staff.login')}</h1>
            <p className="mt-1 text-sm text-muted">{t('staff.demoHint')}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="username">{t('staff.username')}</Label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t('staff.password')}</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>

          <Button type="submit" className="w-full">
            <LogIn size={17} aria-hidden />
            {t('staff.signIn')}
          </Button>
        </form>
      </main>
    </div>
  );
}
