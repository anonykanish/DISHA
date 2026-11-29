'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageSelector } from '@/components/language-selector';
import { useLanguage } from '@/components/language-provider';
import { LANGUAGES, type LanguageCode } from '@/lib/i18n/languages';
import { generateQrDataUrl } from '@/lib/qr';
import { store, useAppState } from '@/lib/demo/store';
import type { Visit, VisitPurpose } from '@/lib/types';
import { cn } from '@/lib/utils';

const PURPOSES: VisitPurpose[] = [
  'general',
  'appointment',
  'lab',
  'pharmacy',
  'followup',
  'assistance',
];

export default function OnboardingPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { setLanguage } = useLanguage();
  const state = useAppState();

  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [hospitalId, setHospitalId] = useState('');
  const [purpose, setPurpose] = useState<VisitPurpose>('general');
  const [name, setName] = useState('');
  const [wheelchair, setWheelchair] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<Visit | null>(null);
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    if (state.hospitals[0] && !hospitalId) setHospitalId(state.hospitals[0].id);
  }, [state.hospitals, hospitalId]);

  const stepTitles = [
    t('onboarding.step1Title'),
    t('onboarding.step2Title'),
    t('onboarding.step3Title'),
    t('onboarding.step4Title'),
  ];

  const selectLanguage = (code: LanguageCode) => {
    setLang(code);
    setLanguage(code);
  };

  const generate = async () => {
    setGenerating(true);
    const visit = store.startVisit({
      hospitalId,
      language: lang,
      purpose,
      displayName: name.trim() || null,
      wheelchairMode: wheelchair,
    });
    const dataUrl = await generateQrDataUrl(visit.visitId).catch(() => null);
    setResult(visit);
    setQr(dataUrl);
    setGenerating(false);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-40 border-b bg-bg/90 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Logo withWordmark />
          <div className="flex items-center gap-1">
            <LanguageSelector />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container-page flex flex-1 flex-col py-8">
        {/* Progress indicator */}
        <div className="mx-auto w-full max-w-xl">
          <p className="text-sm font-medium text-muted">
            {t('onboarding.step', { current: step + 1, total: 4 })}
          </p>
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {stepTitles.map((_, i) => (
              <span
                key={i}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-colors',
                  i <= step ? 'bg-primary' : 'bg-surface-2',
                )}
              />
            ))}
          </div>

          <div className="mt-8">
            {step === 0 && (
              <StepShell title={t('onboarding.step1Title')} subtitle={t('onboarding.step1Subtitle')}>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => selectLanguage(l.code)}
                      className={cn(
                        'flex flex-col items-start gap-0.5 rounded-card border bg-surface p-4 text-left transition-colors hover:border-primary/50',
                        lang === l.code && 'border-primary ring-1 ring-primary',
                      )}
                    >
                      <span className="text-lg font-semibold text-text" lang={l.code}>
                        {l.native}
                      </span>
                      <span className="text-sm text-muted">{l.label}</span>
                      {lang === l.code ? (
                        <span className="mt-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[rgb(var(--on-primary))]">
                          <Check size={13} aria-hidden />
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 1 && (
              <StepShell title={t('onboarding.step2Title')} subtitle={t('onboarding.step2Subtitle')}>
                <div className="space-y-3">
                  {state.hospitals.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => setHospitalId(h.id)}
                      className={cn(
                        'flex w-full items-center justify-between gap-4 rounded-card border bg-surface p-4 text-left transition-colors hover:border-primary/50',
                        hospitalId === h.id && 'border-primary ring-1 ring-primary',
                      )}
                    >
                      <div>
                        <p className="font-semibold text-text">{h.name}</p>
                        <p className="text-sm text-muted">{h.address}, {h.city}</p>
                        <p className="mt-1 text-xs font-medium text-warning">
                          {t('onboarding.hospitalDemoNote')}
                        </p>
                      </div>
                      {hospitalId === h.id ? (
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[rgb(var(--on-primary))]">
                          <Check size={13} aria-hidden />
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 2 && (
              <StepShell title={t('onboarding.step3Title')} subtitle={t('onboarding.step3Subtitle')}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {PURPOSES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPurpose(p)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-card border bg-surface p-4 text-left transition-colors hover:border-primary/50',
                        purpose === p && 'border-primary ring-1 ring-primary',
                      )}
                    >
                      <span className="font-medium text-text">{t(`onboarding.purpose.${p}`)}</span>
                      {purpose === p ? (
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[rgb(var(--on-primary))]">
                          <Check size={13} aria-hidden />
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </StepShell>
            )}

            {step === 3 && (
              <StepShell title={t('onboarding.step4Title')} subtitle={t('onboarding.step4Subtitle')}>
                {!result ? (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="display-name">{t('onboarding.displayName')}</Label>
                      <Input
                        id="display-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('onboarding.displayNamePlaceholder')}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-card border bg-surface p-4">
                      <span className="text-sm font-medium text-text">{t('onboarding.wheelchair')}</span>
                      <Switch checked={wheelchair} onCheckedChange={setWheelchair} aria-label={t('onboarding.wheelchair')} />
                    </div>

                    <p className="text-xs text-muted">{t('onboarding.secureNote')}</p>

                    <Button className="w-full" size="lg" onClick={generate} disabled={generating}>
                      {generating ? (
                        <>
                          <Loader2 size={18} className="animate-spin" aria-hidden />
                          {t('onboarding.generate')}
                        </>
                      ) : (
                        t('onboarding.continueGuest')
                      )}
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex flex-col items-center gap-4 rounded-card border bg-surface p-6 text-center sm:flex-row sm:text-left">
                      {qr ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={qr} alt={t('onboarding.visitId')} className="h-32 w-32 rounded-lg border bg-white p-2" />
                      ) : null}
                      <div className="space-y-2 text-left">
                        <p className="text-xs uppercase tracking-wide text-muted">{t('onboarding.visitId')}</p>
                        <p className="font-display text-2xl font-bold text-text">{result.visitId}</p>
                        <p className="text-sm text-muted">
                          {t('onboarding.guestCredential')}: <span className="font-semibold text-text">{result.guestCode}</span>
                        </p>
                        {result.displayName ? (
                          <p className="text-sm text-muted">{result.displayName}</p>
                        ) : null}
                      </div>
                    </div>
                    <Button className="w-full" size="lg" onClick={() => router.push('/patient')}>
                      {t('onboarding.startVisit')}
                      <ArrowRight size={18} aria-hidden />
                    </Button>
                  </div>
                )}
              </StepShell>
            )}
          </div>

          {/* Navigation buttons */}
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || generating}
            >
              <ArrowLeft size={16} aria-hidden />
              {t('common.back')}
            </Button>
            {step < 3 ? (
              <Button onClick={() => setStep((s) => Math.min(3, s + 1))}>
                {t('common.continue')}
                <ArrowRight size={16} aria-hidden />
              </Button>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
}

function StepShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl md:text-[28px]">{title}</h1>
      <p className="mt-1 text-muted">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
