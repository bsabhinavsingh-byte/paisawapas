'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { LANGS, translate } from '@/lib/i18n';
import type { Lang } from '@/lib/types';

interface LangContextValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, ...args: (string | number)[]) => string;
}

const LangContext = createContext<LangContextValue | null>(null);

const STORAGE_KEY = 'pw.lang';

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>('en');

  // Read the stored preference after mount rather than during render: the
  // server has no idea what the user picked, and mismatching would hydrate
  // English over Hindi for a beat.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'hi') {
      setLangState(stored);
      document.documentElement.lang = stored;
    }
  }, []);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
    document.documentElement.lang = l;
  }, []);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      t: (key, ...args) => translate(lang, key, ...args)
    }),
    [lang, setLang]
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside <LangProvider>');
  return ctx;
}

export function LangToggle() {
  const { lang, setLang } = useLang();

  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-navy-200" role="group" aria-label="Language">
      {LANGS.map((l) => (
        <button
          key={l.id}
          type="button"
          onClick={() => setLang(l.id)}
          aria-pressed={lang === l.id}
          className={
            lang === l.id
              ? 'bg-navy-800 px-3 py-1.5 text-sm font-medium text-white'
              : 'bg-white px-3 py-1.5 text-sm font-medium text-navy-600 hover:bg-navy-50'
          }
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
