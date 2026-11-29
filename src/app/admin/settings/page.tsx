'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { store, useAppState } from '@/lib/demo/store';
import { useToast } from '@/components/ui/toast';

export default function AdminSettingsPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { toast } = useToast();
  const state = useAppState();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="container-page max-w-2xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.settings')}</h1>

      <div className="mt-6 space-y-4">
        <section className="rounded-card border bg-surface p-5">
          <h2 className="text-sm font-semibold text-text">{t('common.demo')}</h2>
          <p className="mt-2 text-sm text-muted">{t('admin.demoNote')}</p>
          <label className="mt-4 flex items-center justify-between gap-4">
            <span className="text-sm text-text">{t('common.loading')}</span>
            <Switch
              checked={state.simulationEnabled}
              onCheckedChange={(v) => store.setSimulation(v)}
              aria-label="Queue simulation"
            />
          </label>
        </section>

        <section className="rounded-card border border-error/30 bg-surface p-5">
          <h2 className="text-sm font-semibold text-error">{t('settings.resetDemo')}</h2>
          <p className="mt-2 text-sm text-muted">{t('settings.resetConfirm')}</p>
          <Button variant="danger" size="sm" className="mt-3" onClick={() => setConfirmReset(true)}>
            <Trash2 size={15} aria-hidden />
            {t('settings.resetDemo')}
          </Button>
        </section>
      </div>

      <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('settings.resetDemo')}</DialogTitle>
            <DialogDescription>{t('settings.resetConfirm')}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmReset(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                store.resetDemo();
                setConfirmReset(false);
                toast({ title: t('settings.resetDone'), variant: 'success' });
                router.push('/');
              }}
            >
              {t('common.confirm')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
