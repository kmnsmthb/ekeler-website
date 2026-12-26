import React, { createContext, useContext, useEffect, useState } from 'react';
import { guessCountry, isBot, languageForCountry, visitorCountry } from '../utils/geo';

export type Language = 'ru' | 'uz' | 'eng';
export type LocalizedString = string | Partial<Record<Language, string>>;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (obj: LocalizedString | null | undefined) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function savedLanguage(): Language | null {
  try {
    const saved = localStorage.getItem('app_language');
    if (saved === 'ru' || saved === 'uz' || saved === 'eng') return saved;
  } catch {
    // localStorage unavailable (private browsing, security policy)
  }
  return null;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // A language the visitor picked always wins. Otherwise it follows where they are; search bots get Uzbek.
  const [language, setLanguageState] = useState<Language>(() => savedLanguage() ?? (isBot() ? 'uz' : languageForCountry(guessCountry())));

  useEffect(() => {
    if (savedLanguage() || isBot()) return;
    let alive = true;
    visitorCountry().then((country) => {
      if (alive && !savedLanguage()) setLanguageState(languageForCountry(country));
    });
    return () => { alive = false; };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('app_language', lang);
    } catch {
      // ignore
    }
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
