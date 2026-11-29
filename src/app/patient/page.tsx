'use client';

import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  Droplets,
  HelpCircle,
  Map as MapIcon,
  Mic,
  Route as RouteIcon,
  Search,
  Volume2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SmartWait } from '@/components/smart-wait';
import { Button } from '@/components/ui/button';
import { StatusIndicator } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { currentDepartment, nextStop, useAppState } from '@/lib/demo/store';
import { estimatedWaitMinutes } from '@/lib/queue';
import { queueStatusVariant } from '@/lib/status';
import { speak, speechSynthesisSupported } from '@/lib/speech';
import { departmentById } from '@/lib/demo/data';

export default function PatientDashboard() {
  const { t, i18n } = useTranslation();
  const state = useAppState();

  if (!state.hydrated) {
    return (
      <div className="container-page max-w-5xl py-6">
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!state.visit) {
    return (
      <div className="container-page max-w-2xl py-10">
        <h1 className="text-2xl">{t('dashboard.noActiveVisit')}</h1>
        <p className="mt-2 text-muted">{t('dashboard.startPrompt')}</p>
        <Button asChild className="mt-6">
          <Link href="/onboarding">{t('dashboard.startNow')}</Link>
        </Button>
      </div>
    );
  }

  const stop = nextStop(state);
  const dept = stop?.department ?? null;
  const wait = stop && dept ? estimatedWaitMinutes(stop.ahead, dept.averageServiceMinutes) : 0;
  const announcements = state.announcements.filter((a) => a.active).slice(0, 3);
  const journeyPreview = [...state.journey].sort((a, b) => a.order - b.order).slice(0, 4);

  const speakNext = () => {
    if (!stop || !speechSynthesisSupported()) return;
    const text = `${t('dashboard.nextStop')}: ${t(stop.department.nameKey)}, ${t(stop.node.nameKey)}`;
    speak(text, i18n.language);
  };

  return (
    <div className="container-page max-w-5xl py-6">
      <header className="mb-6">
        <h1 className="text-2xl md:text-[28px]">
          {state.visit.displayName
            ? `${t('dashboard.greeting').replace('you', state.visit.displayName)}`
            : t('dashboard.greeting')}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {state.hospitals[0]?.name} · {state.visit.visitId}
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {/* Next stop */}
          <section className="rounded-card border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('dashboard.nextStop')}</h2>
              {stop?.ticket ? (
                <StatusIndicator
                  variant={queueStatusVariant(stop.ticket.status)}
                  label={t(`queue.${stop.ticket.status}`)}
                  pulse={stop.ticket.status === 'waiting'}
                />
              ) : null}
            </div>

            {dept ? (
              <>
                <p className="mt-3 font-display text-2xl font-bold text-text">{t(dept.nameKey)}</p>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-4">
                  <InfoItem label={t('dashboard.floor')} value={`${dept.floor === 0 ? t('map.ground') : dept.floor}`} />
                  <InfoItem label={t('dashboard.block')} value={dept.block} />
                  <InfoItem label={t('dashboard.counter')} value={dept.counter} />
                  {stop?.ticket ? (
                    <InfoItem label={t('dashboard.yourToken')} value={stop.ticket.token} />
                  ) : null}
                </dl>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button asChild>
                    <Link href="/patient/navigation">
                      <MapIcon size={17} aria-hidden />
                      {t('dashboard.navigate')}
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={speakNext}>
                    <Volume2 size={17} aria-hidden />
                    {t('dashboard.speak')}
                  </Button>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">{t('journey.noJourney')}</p>
            )}
          </section>

          {/* Queue */}
          {stop?.ticket ? (
            <section className="rounded-card border bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">{t('dashboard.queueTitle')}</h2>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/patient/queue">
                    {t('common.viewAll')}
                    <ArrowRight size={15} aria-hidden />
                  </Link>
                </Button>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                <QueueMetric label={t('dashboard.nowServing')} value={stop.servingToken ?? '—'} />
                <QueueMetric label={t('dashboard.ahead')} value={String(stop.ahead)} />
                <QueueMetric label={t('dashboard.wait')} value={`${wait} ${t('queue.minutes')}`} />
              </div>
              <p className="mt-3 text-xs text-muted">
                {t('queue.estimateNote')} · {t('dashboard.lastUpdated')}: {new Date(state.queueStates[dept?.id ?? '']?.lastUpdated ?? Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </section>
          ) : null}

          {/* Journey preview */}
          <section className="rounded-card border bg-surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('dashboard.journeyTitle')}</h2>
              <Button asChild variant="ghost" size="sm">
                <Link href="/patient/journey">
                  {t('common.viewAll')}
                  <ArrowRight size={15} aria-hidden />
                </Link>
              </Button>
            </div>
            <ol className="mt-4 space-y-3">
              {journeyPreview.map((step) => {
                const d = departmentById(step.departmentId);
                if (!d) return null;
                return (
                  <li key={step.id} className="flex items-center gap-3">
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                        step.status === 'completed'
                          ? 'bg-primary'
                          : step.status === 'current'
                            ? 'animate-pulse-dot bg-primary'
                            : 'bg-border'
                      }`}
                      aria-hidden
                    />
                    <span className="text-sm text-text">{t(d.nameKey)}</span>
                    <span className="ml-auto text-xs capitalize text-muted">{t(`journey.${step.status}`)}</span>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          <SmartWait />

          <section className="rounded-card border bg-surface p-4">
            <h2 className="text-sm font-semibold">{t('dashboard.quickActions')}</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <QuickAction href="/patient/navigation" icon={MapIcon} label={t('dashboard.findDepartment')} />
              <QuickAction href="/patient/journey" icon={RouteIcon} label={t('dashboard.myVisit')} />
              <QuickAction href="/patient/facilities" icon={Droplets} label={t('dashboard.findFacilities')} />
              <QuickAction href="/patient/assistant" icon={Mic} label={t('dashboard.voiceAssist')} />
            </div>
          </section>

          <section className="rounded-card border bg-surface p-4">
            <h2 className="text-sm font-semibold">{t('dashboard.announcements')}</h2>
            <ul className="mt-3 space-y-3">
              {announcements.length === 0 ? (
                <li className="text-sm text-muted">{t('common.notAvailable')}</li>
              ) : (
                announcements.map((a) => (
                  <li key={a.id}>
                    <p className="text-sm font-medium text-text">{a.title}</p>
                    <p className="text-xs text-muted">{a.body}</p>
                  </li>
                ))
              )}
            </ul>
          </section>

          <Button asChild variant="outline" className="w-full">
            <Link href="/patient/help">
              <HelpCircle size={17} aria-hidden />
              {t('dashboard.getHelp')}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 font-semibold text-text">{value}</dd>
    </div>
  );
}

function QueueMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-bold text-text">{value}</p>
    </div>
  );
}

function QuickAction({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof MapIcon;
  label: string;
}) {
  return (
    <Button asChild variant="secondary" className="h-auto flex-col gap-1.5 py-3">
      <Link href={href}>
        <Icon size={20} aria-hidden />
        <span className="text-xs font-medium">{label}</span>
      </Link>
    </Button>
  );
}
