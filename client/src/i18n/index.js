import { create } from 'zustand';
import en from './en';
import hi from './hi';
import te from './te';

export const translations = {
  English: en,
  Hindi: hi,
  Telugu: te,
};

export const SUPPORTED_LANGUAGES = [
  { code: 'English', label: 'English', nativeLabel: 'English' },
  { code: 'Hindi', label: 'हिंदी', nativeLabel: 'हिंदी (Hindi)' },
  { code: 'Telugu', label: 'తెలుగు', nativeLabel: 'తెలుగు (Telugu)' },
];

const getStoredLanguage = () => {
  try {
    const saved = localStorage.getItem('campusai_language');
    if (saved && translations[saved]) {
      return saved;
    }
  } catch (e) {
    // fallback
  }
  return 'English';
};

export const useLanguageStore = create((set, get) => ({
  language: getStoredLanguage(),
  setLanguage: (newLang) => {
    let target = newLang;
    if (newLang === 'en' || newLang === 'English') target = 'English';
    else if (newLang === 'hi' || newLang === 'Hindi') target = 'Hindi';
    else if (newLang === 'te' || newLang === 'Telugu') target = 'Telugu';

    if (!translations[target]) target = 'English';

    try {
      localStorage.setItem('campusai_language', target);
      document.documentElement.lang = target === 'Hindi' ? 'hi' : target === 'Telugu' ? 'te' : 'en';
    } catch (e) {}

    set({ language: target });
  },
}));

// Helper to look up nested key like 'home.ragTitle'
export function translateKey(lang, keyPath, params = {}) {
  const dict = translations[lang] || translations.English;
  const keys = keyPath.split('.');
  
  let current = dict;
  for (const k of keys) {
    if (current && typeof current === 'object' && k in current) {
      current = current[k];
    } else {
      current = null;
      break;
    }
  }

  // Fallback to English if key missing in target language
  if (current === null || current === undefined) {
    let fallback = translations.English;
    for (const k of keys) {
      if (fallback && typeof fallback === 'object' && k in fallback) {
        fallback = fallback[k];
      } else {
        fallback = keyPath;
        break;
      }
    }
    current = fallback;
  }

  // If array or object, return as-is
  if (typeof current !== 'string') {
    return current;
  }

  // Replace {paramName} placeholders
  let result = current;
  for (const [param, val] of Object.entries(params)) {
    result = result.replace(new RegExp(`\\{${param}\\}`, 'g'), String(val));
  }

  return result;
}

export function useTranslation() {
  const { language, setLanguage } = useLanguageStore();

  const t = (keyPath, params) => {
    return translateKey(language, keyPath, params);
  };

  return {
    t,
    language,
    setLanguage,
    languages: SUPPORTED_LANGUAGES,
    isHindi: language === 'Hindi',
    isTelugu: language === 'Telugu',
    isEnglish: language === 'English',
  };
}
