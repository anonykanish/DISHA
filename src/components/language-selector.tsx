'use client';

import { Languages } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { LANGUAGES } from '@/lib/i18n/languages';
import {
  DropdownMenu,
  DropdownMenuCheckItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown';
import { Button } from '@/components/ui/button';

export function LanguageSelector({ variant = 'ghost' }: { variant?: 'ghost' | 'outline' }) {
  const { language, setLanguage } = useLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant={variant}
          size="sm"
          className="gap-1.5"
          aria-label="Language"
        >
          <Languages size={17} aria-hidden />
          <span className="font-medium">{LANGUAGES.find((l) => l.code === language)?.native}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="max-h-80 overflow-auto">
        <DropdownMenuLabel>Language · भाषा</DropdownMenuLabel>
        {LANGUAGES.map((l) => (
          <DropdownMenuCheckItem
            key={l.code}
            checked={language === l.code}
            onSelect={() => setLanguage(l.code)}
          >
            <span className="w-6 text-center text-sm" aria-hidden>
              {l.code.toUpperCase()}
            </span>
            <span lang={l.code}>{l.native}</span>
          </DropdownMenuCheckItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
