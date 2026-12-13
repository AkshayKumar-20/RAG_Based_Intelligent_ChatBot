import React, { useState, useRef, useEffect } from 'react';
import { ArrowUp, X, FileText } from 'lucide-react';
import LanguageSelector from './LanguageSelector';
import { useChatStore } from '../../store/chatStore';
import { useTranslation } from '../../i18n';

export default function ChatInput({ onSendMessage, disabled }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);

  const { documentFilter, setDocumentFilter, draftMessage, setDraftMessage } = useChatStore();
  const { t } = useTranslation();

  // Sync draft message from store
  useEffect(() => {
    if (draftMessage) {
      setInput(draftMessage);
      setDraftMessage('');
      if (textareaRef.current) {
        textareaRef.current.focus();
      }
    }
  }, [draftMessage]);

  // Auto-resize textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [input]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || disabled) return;
    onSendMessage(input.trim());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const placeholderText = documentFilter
    ? t('chat.askRestrictedPlaceholder', { docName: documentFilter.name })
    : t('chat.askPlaceholder');

  return (
    <div className="w-full space-y-2">
      
      {/* Active Document Filter Pill Bar */}
      {documentFilter && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-500/30 text-xs text-indigo-700 dark:text-indigo-300 animate-fade-in shadow-sm">
          <div className="flex items-center gap-1.5 min-w-0">
            <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="font-normal text-[11px] text-slate-500 dark:text-slate-400">{t('chat.restrictedToDoc')}</span>
            <strong className="truncate font-semibold text-[11px] text-indigo-800 dark:text-indigo-200">{documentFilter.name}</strong>
          </div>
          <button
            onClick={() => setDocumentFilter(null)}
            className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors shrink-0"
            title={t('chat.clearFilter')}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Input Card */}
      <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg shadow-slate-200/50 dark:shadow-black/40 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
        
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholderText}
          disabled={disabled}
          className="w-full bg-transparent px-4 pt-3.5 pb-2 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none resize-none leading-relaxed min-h-[46px] max-h-[130px]"
        />

        {/* Action Controls Footer */}
        <div className="px-3 pb-2.5 pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
          
          {/* Segmented Language Selector in Chat Input */}
          <div className="flex items-center gap-2">
            <LanguageSelector />
            <span className="hidden lg:inline-block text-[10px] text-slate-400 dark:text-slate-500">
              Enter ↵ to send • Shift+Enter for newline
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Clean Send Button (Upward Arrow) */}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!input.trim() || disabled}
              title="Send message"
              aria-label="Send message"
              className="w-8 h-8 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-35 disabled:hover:bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/25 transition-all hover:scale-105 active:scale-95 shrink-0"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>

        </div>

      </div>

      {/* Grounded RAG Disclaimer */}
      <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-normal">
        {t('chat.disclaimer')}
      </p>

    </div>
  );
}
