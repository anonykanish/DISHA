'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { useTheme } from '@/components/theme-provider';
import { useLanguage } from '@/components/language-provider';
import { LANGUAGES } from '@/lib/i18n/languages';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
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

export default function SettingsPage() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage } = useLanguage();
  const state = useAppState();
  const router = useRouter();
  const { toast } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <RequireVisit>
      <div className="container-page max-w-2xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('settings.title')}</h1>

        <div className="mt-6 space-y-4">
          <section className="rounded-card border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">{t('settings.appearance')}</h2>
            <div className="mt-3">
              <Select
                value={theme}
                onValueChange={(v) => setTheme(v as 'light' | 'dark' | 'system')}
                ariaLabel={t('common.theme')}
                options={[
                  { value: 'light', label: t('common.light') },
                  { value: 'dark', label: t('common.dark') },
                  { value: 'system', label: t('common.system') },
                ]}
              />
            </div>
          </section>

          <section className="rounded-card border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">{t('settings.language')}</h2>
            <div className="mt-3">
              <Select
                value={language}
                onValueChange={(v) => setLanguage(v as (typeof LANGUAGES)[number]['code'])}
                ariaLabel={t('common.language')}
                options={LANGUAGES.map((l) => ({ value: l.code, label: `${l.native} (${l.label})` }))}
              />
            </div>
          </section>

          <section className="rounded-card border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">{t('settings.accessibility')}</h2>
            <div className="mt-3 space-y-4">
              <label className="flex items-center justify-between gap-4">
                <span className="text-sm text-text">{t('settings.wheelchair')}</span>
                <Switch
                  checked={state.wheelchairMode}
                  onCheckedChange={(v) => store.setWheelchairMode(v)}
                  aria-label={t('settings.wheelchair')}
                />
              </label>
              <label className="flex items-center justify-between gap-4">
                <span className="text-sm text-text">{t('settings.largerText')}</span>
                <Switch
                  checked={state.largerText}
                  onCheckedChange={(v) => store.setLargerText(v)}
                  aria-label={t('settings.largerText')}
                />
              </label>
            </div>
          </section>

          <section className="rounded-card border bg-surface p-5">
            <h2 className="text-sm font-semibold text-text">{t('settings.about')}</h2>
            <p className="mt-2 text-sm text-muted">{t('brand.tagline')}</p>
            <p className="mt-1 text-xs text-muted">
              {t('settings.version')}: 0.1.0 · {t('common.demoLabel')}
            </p>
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
    </RequireVisit>
  );
}
