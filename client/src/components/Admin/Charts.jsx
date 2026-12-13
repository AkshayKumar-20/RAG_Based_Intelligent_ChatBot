import React from 'react';
import { BarChart3, PieChart, TrendingUp, ThumbsUp, ThumbsDown } from 'lucide-react';
import { useTranslation } from '../../i18n';

export default function Charts({ stats }) {
  const { t } = useTranslation();
  const categories = stats?.mostAskedCategories || [];
  const maxCategoryCount = Math.max(...categories.map(c => c.count), 1);

  const posCount = stats?.positiveFeedbackCount || 0;
  const negCount = stats?.negativeFeedbackCount || 0;
  const totalFeedback = posCount + negCount;
  const posPct = totalFeedback > 0 ? Math.round((posCount / totalFeedback) * 100) : 100;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Category Query Frequency Breakdown */}
      <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors">
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <BarChart3 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('admin.mostQueriedTitle')}</h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{t('admin.mostQueriedSubtitle')}</p>
              </div>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{categories.length} {t('admin.categoriesActive')}</span>
          </div>

          {categories.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-slate-500 py-8 text-center italic">{t('admin.noInquiries')}</p>
          ) : (
            <div className="space-y-3.5 pt-2">
              {categories.map((cat, i) => {
                const percentage = Math.round((cat.count / maxCategoryCount) * 100);
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-slate-700 dark:text-slate-300 font-semibold">{cat.category}</span>
                      <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">{cat.count} {t('admin.questionsCount')}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                        style={{ width: `${Math.max(percentage, 5)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
            <span>Admissions, Fees & Hostel remain highest student inquiries</span>
          </span>
        </div>
      </div>

      {/* Answer Quality & Student Feedback Satisfaction */}
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <PieChart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('admin.feedbackRatioTitle')}</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal">{t('admin.feedbackRatioSubtitle')}</p>
            </div>
          </div>

          <div className="my-6 flex flex-col items-center justify-center">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <div className="w-28 h-28 rounded-full border-4 border-slate-100 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-950/80 shadow-inner">
                <div className="flex flex-col items-center">
                  <span className="text-2xl font-extrabold text-slate-900 dark:text-white">{posPct}%</span>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase">{t('chat.feedbackPositive')}</span>
                </div>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-3 mt-4 text-center">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20">
                <div className="flex items-center justify-center gap-1 text-emerald-700 dark:text-emerald-400 text-xs font-bold">
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{posCount}</span>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('admin.positive')}</span>
              </div>

              <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20">
                <div className="flex items-center justify-center gap-1 text-rose-700 dark:text-rose-400 text-xs font-bold">
                  <ThumbsDown className="w-3.5 h-3.5" />
                  <span>{negCount}</span>
                </div>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">{t('admin.negative')}</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center">
          Feedback informs automatic threshold re-calibration.
        </p>
      </div>

    </div>
  );
}
