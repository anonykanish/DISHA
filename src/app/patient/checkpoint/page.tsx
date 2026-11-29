'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppState, store } from '@/lib/demo/store';
import { useToast } from '@/components/ui/toast';
import { floorLabel } from '@/components/map/route-steps';

export default function CheckpointPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const state = useAppState();
  const [code, setCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const applyCode = (raw: string) => {
    const normalized = raw.trim().toUpperCase();
    const cp = state.checkpoints.find((c) => c.code === normalized);
    if (!cp) {
      toast({ title: t('checkpoints.invalid'), variant: 'error' });
      return;
    }
    store.setCurrentLocation(cp.nodeId);
    toast({ title: t('checkpoints.updated'), description: t(cp.labelKey), variant: 'success' });
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    streamRef.current = null;
    setScanning(false);
  };

  const startScan = async () => {
    setCameraError(null);
    const w = window as unknown as Record<string, unknown>;
    const Detector = w.BarcodeDetector as
      | (new (opts?: { formats: string[] }) => { detect: (src: CanvasImageSource) => Promise<{ rawValue: string }[]> })
      | undefined;

    if (!navigator.mediaDevices?.getUserMedia || !Detector) {
      setCameraError(t('errors.camera'));
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanning(true);

      const detector = new Detector({ formats: ['qr_code'] });
      const video = document.createElement('video');
      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();
      videoRef.current = video;

      const tick = async () => {
        if (!streamRef.current) return;
        if (video.readyState < 2) {
          requestAnimationFrame(tick);
          return;
        }
        try {
          const results = await detector.detect(video);
          if (results.length > 0 && results[0]?.rawValue) {
            applyCode(results[0].rawValue);
            stopCamera();
            return;
          }
        } catch {
          // detection frame failed — keep trying
        }
        requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setCameraError(t('errors.camera'));
    }
  };

  useEffect(() => () => stopCamera(), []);

  const current = state.mapNodes.find((n) => n.id === state.currentLocationNodeId);

  return (
    <RequireVisit>
      <div className="container-page max-w-xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('checkpoints.title')}</h1>

        <div className="mt-6 space-y-4">
          {current ? (
            <div className="flex items-center gap-3 rounded-card border bg-surface p-4">
              <MapPin size={20} className="text-primary" aria-hidden />
              <div>
                <p className="text-xs text-muted">{t('map.currentLocation')}</p>
                <p className="font-semibold text-text">
                  {t(current.nameKey)} · {floorLabel(current.floor, t)}
                </p>
              </div>
            </div>
          ) : null}

          <div className="rounded-card border bg-surface p-5">
            <Button variant="outline" className="w-full" onClick={scanning ? stopCamera : startScan}>
              <Camera size={17} aria-hidden />
              {scanning ? t('common.cancel') : t('checkpoints.scan')}
            </Button>
            {cameraError ? <p className="mt-2 text-sm text-warning">{cameraError}</p> : null}
          </div>

          <div className="rounded-card border bg-surface p-5">
            <p className="mb-2 text-sm font-medium text-text">{t('checkpoints.manual')}</p>
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder={t('checkpoints.manualPlaceholder')}
                aria-label={t('checkpoints.manualPlaceholder')}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && code.trim()) {
                    applyCode(code);
                    setCode('');
                  }
                }}
              />
              <Button
                onClick={() => {
                  applyCode(code);
                  setCode('');
                }}
                disabled={!code.trim()}
              >
                <CheckCircle2 size={16} aria-hidden />
                {t('checkpoints.check')}
              </Button>
            </div>
          </div>

          <div className="rounded-card border bg-surface p-5">
            <p className="mb-2 text-sm font-semibold text-text">{t('common.demoLabel')}</p>
            <ul className="space-y-1">
              {state.checkpoints.slice(0, 6).map((cp) => (
                <li key={cp.id} className="flex items-center justify-between text-sm">
                  <span className="font-mono text-xs text-muted">{cp.code}</span>
                  <span className="text-muted">{t(cp.labelKey)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </RequireVisit>
  );
}
