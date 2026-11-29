'use client';

import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { HospitalMap } from '@/components/map/hospital-map';

export default function NavigationPage() {
  const { t } = useTranslation();

  return (
    <RequireVisit>
      <div className="container-page max-w-6xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('map.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('map.estimateNote')}</p>
        <div className="mt-4">
          <HospitalMap />
        </div>
      </div>
    </RequireVisit>
  );
}
