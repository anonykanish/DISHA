'use client';

import { useState } from 'react';
import { Megaphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { store, useAppState } from '@/lib/demo/store';

export default function AdminAnnouncementsPage() {
  const { t } = useTranslation();
  const state = useAppState();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [dept, setDept] = useState('all');

  const publish = () => {
    if (!title.trim() || !body.trim()) return;
    store.addAnnouncement(title.trim(), body.trim(), dept === 'all' ? null : dept);
    setTitle('');
    setBody('');
    setDept('all');
  };

  return (
    <div className="container-page max-w-3xl py-6">
      <h1 className="text-2xl md:text-[28px]">{t('admin.announcements')}</h1>

      <section className="mt-6 rounded-card border bg-surface p-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-text">
          <Megaphone size={16} className="text-primary" aria-hidden />
          {t('admin.addAnnouncement')}
        </h2>
        <div className="mt-3 space-y-3">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('admin.announcements')}
            aria-label={t('admin.announcements')}
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={2}
            placeholder={t('feedback.message')}
            aria-label={t('feedback.message')}
            className="w-full rounded-input border bg-surface px-3.5 py-2.5 text-[15px] text-text placeholder:text-muted/80 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--focus-ring))]"
          />
          <div className="flex gap-2">
            <Select
              value={dept}
              onValueChange={setDept}
              ariaLabel={t('dashboard.department')}
              options={[
                { value: 'all', label: t('common.demoLabel') },
                ...state.departments.map((d) => ({ value: d.id, label: t(d.nameKey) })),
              ]}
            />
            <Button onClick={publish} disabled={!title.trim() || !body.trim()}>
              {t('admin.publish')}
            </Button>
          </div>
        </div>
      </section>

      <ul className="mt-6 space-y-2">
        {state.announcements.map((a) => (
          <li key={a.id} className="flex items-start justify-between gap-3 rounded-card border bg-surface p-4">
            <div>
              <p className="font-semibold text-text">{a.title}</p>
              <p className="mt-1 text-sm text-muted">{a.body}</p>
              <p className="mt-2 text-xs text-muted">
                {new Date(a.createdAt).toLocaleString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
              </p>
            </div>
            <Switch
              checked={a.active}
              onCheckedChange={() => store.toggleAnnouncement(a.id)}
              aria-label={t('admin.announcements')}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
