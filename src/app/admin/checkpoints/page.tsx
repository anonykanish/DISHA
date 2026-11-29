'use client';

import { useState } from 'react';
import { Download, QrCode } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAppState } from '@/lib/demo/store';
import { generateQrDataUrl } from '@/lib/qr';
import { floorLabel } from '@/components/map/route-steps';
import type { Checkpoint } from '@/lib/types';

export default function AdminCheckpointsPage() {
  const { t } = useTranslation();
  const state = useAppState();
  const [selected, setSelected] = useState<Checkpoint | null>(null);
  const [qr, setQr] = useState<string | null>(null);

  const open = async (cp: Checkpoint) => {
    setSelected(cp);
    setQr(null);
    const dataUrl = await generateQrDataUrl(cp.code).catch(() => null);
    setQr(dataUrl);
  };

  return (
    <div className="container-page max-w-4xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.checkpoints')}</h1>
      <p className="mt-1 text-sm text-muted">{t('admin.demoNote')}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {state.checkpoints.map((cp) => (
          <div key={cp.id} className="flex items-center justify-between gap-3 rounded-card border bg-surface p-4">
            <div className="min-w-0">
              <p className="font-mono text-sm font-semibold text-text">{cp.code}</p>
              <p className="mt-0.5 text-xs text-muted">
                {t(cp.labelKey)} · {floorLabel(cp.floor, t)}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => open(cp)}>
              <QrCode size={15} aria-hidden />
              {t('admin.printCheckpoint')}
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.code}</DialogTitle>
            <DialogDescription>
              {selected ? t(selected.labelKey) : ''} · {selected ? floorLabel(selected.floor, t) : ''}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center py-2">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={selected?.code ?? 'QR code'} className="h-56 w-56 rounded-lg border bg-white p-2" />
            ) : (
              <div className="h-56 w-56 animate-pulse rounded-lg bg-surface-2" />
            )}
          </div>
          <DialogFooter>
            {qr ? (
              <Button asChild>
                <a href={qr} download={`${selected?.code}.png`}>
                  <Download size={15} aria-hidden />
                  {t('common.save')}
                </a>
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
