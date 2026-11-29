'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { RequireVisit } from '@/components/require-visit';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { store } from '@/lib/demo/store';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

const CATEGORIES = ['navigation', 'queue', 'language', 'accessibility', 'other'];

export default function FeedbackPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState('navigation');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = () => {
    if (rating === 0) return;
    store.submitFeedback(rating, message.trim(), category);
    setSubmitted(true);
    toast({ title: t('feedback.thanks'), variant: 'success' });
  };

  return (
    <RequireVisit>
      <div className="container-page max-w-xl py-6">
        <h1 className="text-2xl md:text-[28px]">{t('feedback.title')}</h1>
        <p className="mt-1 text-muted">{t('feedback.subtitle')}</p>

        {submitted ? (
          <div className="mt-6 rounded-card border bg-surface p-8 text-center">
            <p className="text-lg font-semibold text-text">{t('feedback.thanks')}</p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => {
                setSubmitted(false);
                setRating(0);
                setMessage('');
              }}
            >
              {t('feedback.title')}
            </Button>
          </div>
        ) : (
          <div className="mt-6 space-y-5 rounded-card border bg-surface p-6">
            <div>
              <p className="text-sm font-medium text-text">{t('feedback.rating')}</p>
              <div className="mt-2 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`${n}`}
                    className="rounded-md p-1"
                  >
                    <Star
                      size={28}
                      className={cn(
                        'transition-colors',
                        n <= rating ? 'fill-warning text-warning' : 'text-border',
                      )}
                      aria-hidden
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-text">{t('feedback.category')}</p>
              <Select
                value={category}
                onValueChange={setCategory}
                ariaLabel={t('feedback.category')}
                options={CATEGORIES.map((c) => ({ value: c, label: t(`feedback.categories.${c}`) }))}
              />
            </div>

            <div>
              <label htmlFor="feedback-message" className="mb-2 block text-sm font-medium text-text">
                {t('feedback.message')}
              </label>
              <textarea
                id="feedback-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full rounded-input border bg-surface px-3.5 py-3 text-[15px] text-text placeholder:text-muted/80 focus:outline-none focus:ring-2 focus:ring-[rgb(var(--focus-ring))]"
              />
            </div>

            <Button className="w-full" onClick={submit} disabled={rating === 0}>
              {t('feedback.submit')}
            </Button>
          </div>
        )}
      </div>
    </RequireVisit>
  );
}
