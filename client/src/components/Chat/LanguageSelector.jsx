import React from 'react';
import { Globe } from 'lucide-react';
import { useTranslation, SUPPORTED_LANGUAGES } from '../../i18n';
import { useChatStore } from '../../store/chatStore';

export default function LanguageSelector({ compact = false }) {
  const { language, setLanguage } = useTranslation();
  const { setLanguage: setChatStoreLanguage } = useChatStore();

  const handleSelect = (langCode) => {
    setLanguage(langCode);
    setChatStoreLanguage(langCode);
  };

  return (
    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 shadow-inner">
      <div className="pl-1.5 pr-0.5 text-slate-400 dark:text-slate-500 flex items-center">
        <Globe className="w-3.5 h-3.5" />
      </div>

      <div className="flex items-center gap-0.5">
        {SUPPORTED_LANGUAGES.map((lang) => {
          const isSelected = language === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                isSelected
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-300 shadow-sm border border-slate-200/60 dark:border-slate-700/60'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
              }`}
              title={`Switch to ${lang.name}`}
            >
              {lang.nativeLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
