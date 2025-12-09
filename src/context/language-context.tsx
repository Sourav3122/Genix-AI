"use client";

import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import en from '@/lib/locales/en.json';
import es from '@/lib/locales/es.json';
import ht from '@/lib/locales/ht.json';
import fr from '@/lib/locales/fr.json';
import hi from '@/lib/locales/hi.json';

const translations: Record<string, any> = { en, es, ht, fr, hi };

interface LanguageContextType {
  language: string;
  setLanguage: (language: string) => void;
  t: (key: string, replacements?: { [key: string]: string | number }) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState('en');

  const t = useCallback((key: string, replacements?: { [key: string]: string | number }) => {
    const keys = key.split('.');
    let translation = translations[language];
    for (const k of keys) {
      if (translation && typeof translation === 'object' && k in translation) {
        translation = translation[k];
      } else {
        return key;
      }
    }

    if (typeof translation === 'string' && replacements) {
        let result = translation;
        for (const placeholder in replacements) {
            result = result.replace(`{{${placeholder}}}`, String(replacements[placeholder]));
        }
        return result;
    }

    return typeof translation === 'string' ? translation : key;
  }, [language]);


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
