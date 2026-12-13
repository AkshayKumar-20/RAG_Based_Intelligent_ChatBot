import React from 'react';
import { HelpCircle, FileText, Plus, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../../i18n';

export default function QueryTable({ unansweredQuestions, recentUploads, onOpenUpload }) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Unanswered Questions (Knowledge Gap Opportunities) */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400">
                <HelpCircle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('admin.unansweredTitle')}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{t('admin.unansweredSubtitle')}</p>
              </div>
            </div>

            <button
              onClick={onOpenUpload}
              className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('admin.addDocumentBtn')}</span>
            </button>
          </div>

          {!unansweredQuestions || unansweredQuestions.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
              {t('admin.noUnanswered')}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {unansweredQuestions.map((item, idx) => (
                <div key={item.id || idx} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                      "{item.question}"
                    </p>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                        {item.category || 'General'}
                      </span>
                      <span>•</span>
                      <span>
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={onOpenUpload}
                    className="shrink-0 p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-600/20 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors"
                    title={t('admin.addDocumentBtn')}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          Upload official PDFs to continuously expand CampusAI's intelligence.
        </p>
      </div>

      {/* Recent Document Ingestions */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('admin.recentIngestionsTitle')}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{t('admin.recentIngestionsSubtitle')}</p>
              </div>
            </div>

            <Link
              to="/documents"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors"
            >
              {t('admin.viewRepoLink')}
            </Link>
          </div>

          {!recentUploads || recentUploads.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 dark:text-slate-500 italic">
              {t('admin.noRecentUploads')}
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recentUploads.map((doc, idx) => (
                <div key={doc.id || idx} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/documents/${doc.id}`}
                      className="text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors line-clamp-1"
                    >
                      {doc.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-500 dark:text-slate-400">
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
                        {doc.category || 'General'}
                      </span>
                      <span>•</span>
                      <span>{doc.chunkCount || 0} {t('dashboard.chunksPill')}</span>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
                    {t('admin.activePill')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Vectors indexed and synchronized with Pinecone / local store</span>
        </div>
      </div>

    </div>
  );
}
