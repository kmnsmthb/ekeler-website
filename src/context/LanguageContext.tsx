import React, { createContext, useContext, useEffect } from 'react';
import { localizedPath, splitLangPath, URL_CODE } from '../seo/site';

export type Language = 'ru' | 'uz' | 'eng';
export type LocalizedString = string | Partial<Record<Language, string>>;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (obj: LocalizedString | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/** The edge worker reads this cookie to send returning visitors to the language they chose. */
function rememberLanguage(lang: Language) {
  document.cookie = `lang=${URL_CODE[lang]}; path=/; max-age=${COOKIE_MAX_AGE}; samesite=lax; secure`;
  try {
    localStorage.setItem('app_language', lang);
  } catch {
    // localStorage unavailable (private browsing, security policy)
  }
}

/**
 * The language comes from the address: Uzbek at the root, Russian under /ru, English under /en.
 * Visitors with no saved choice are sent to their region's language by the edge worker.
 */
export const LanguageProvider: React.FC<{ initial: Language; children: React.ReactNode }> = ({ initial, children }) => {
  const language = initial;

  // Visitors who picked a language before addresses had one: carry their choice over to the cookie.
  useEffect(() => {
    if (/(?:^|;\s*)lang=/.test(document.cookie)) return;
    try {
      const saved = localStorage.getItem('app_language');
      if (saved === 'ru' || saved === 'uz' || saved === 'eng') rememberLanguage(saved);
    } catch {
      // ignore
    }
  }, []);

  const setLanguage = (lang: Language) => {
    rememberLanguage(lang);
    if (lang === language) return;
    const { path } = splitLangPath(window.location.pathname);
    window.location.assign(localizedPath(lang, path) + window.location.search + window.location.hash);
  };

  const t = (obj: LocalizedString | null | undefined): string => {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[language] || obj.ru || obj.eng || obj.uz || '';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
