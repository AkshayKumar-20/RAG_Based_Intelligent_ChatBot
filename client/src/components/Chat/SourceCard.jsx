import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronUp, BookmarkCheck, Percent } from 'lucide-react';
import { useTranslation } from '../../i18n';

export default function SourceCard({ source }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useTranslation();

  const title = source.documentTitle || 'Official College Document';
  const category = source.category || 'General';
  const page = source.pageNumber;
  const section = source.sectionTitle;
  const similarity = source.similarityScore ? Math.round(source.similarityScore * 100) : null;
  const text = source.textSnippet || '';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 shadow-sm transition-all hover:border-indigo-400/50 dark:hover:border-indigo-500/40 text-xs overflow-hidden">
      
      {/* Header Bar */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-3 cursor-pointer select-none flex items-start justify-between gap-2.5 bg-slate-50/70 dark:bg-slate-900/60 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-colors"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <h4 className="font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
              {title}
            </h4>
            <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-medium border border-indigo-200 dark:border-indigo-500/20">
                {category}
              </span>
              {page && (
                <span className="font-mono">
                  {t('chat.page')} {page}
                </span>
              )}
              {similarity !== null && (
                <>
                  <span>•</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-0.5">
                    <BookmarkCheck className="w-2.5 h-2.5" />
                    {similarity}% {t('chat.similarity')}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors shrink-0"
          aria-label={isExpanded ? t('chat.collapseSource') : t('chat.expandSource')}
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Excerpt Snippet */}
      {isExpanded && text && (
        <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-950/60 text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed animate-fade-in font-normal">
          {section && (
            <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">
              {t('chat.section')}: {section}
            </div>
          )}
          <p className="whitespace-pre-wrap font-sans">{text}</p>
        </div>
      )}

    </div>
  );
}
