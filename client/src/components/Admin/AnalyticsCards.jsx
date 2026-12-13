import React from 'react';
import { 
  FileText, 
  Users, 
  MessageSquare, 
  ThumbsUp, 
  AlertTriangle 
} from 'lucide-react';
import { useTranslation } from '../../i18n';

export default function AnalyticsCards({ stats }) {
  const { t } = useTranslation();

  const cards = [
    {
      title: t('admin.totalDocuments'),
      value: stats?.totalDocuments ?? 0,
      sub: `${stats?.processedDocuments ?? 0} ${t('admin.indexedSearchable')}`,
      icon: FileText,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: t('admin.registeredStudents'),
      value: stats?.totalStudents ?? 0,
      sub: t('admin.activeCampusLearners'),
      icon: Users,
      color: 'from-purple-600 to-pink-600',
    },
    {
      title: t('admin.questionsAnswered'),
      value: stats?.totalQuestions ?? 0,
      sub: t('admin.totalQueriesProcessed'),
      icon: MessageSquare,
      color: 'from-indigo-600 to-violet-600',
    },
    {
      title: t('admin.feedbackSatisfaction'),
      value: `${stats?.feedbackSatisfactionRate ?? 100}%`,
      sub: `${stats?.positiveFeedbackCount ?? 0} ${t('admin.helpfulRatings')}`,
      icon: ThumbsUp,
      color: 'from-emerald-600 to-teal-600',
    },
    {
      title: t('admin.failedPendingDocs'),
      value: stats?.failedDocuments ?? 0,
      sub: t('admin.requiresReprocessing'),
      icon: AlertTriangle,
      color: 'from-amber-600 to-rose-600',
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between transition-colors"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{card.title}</span>
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-tr ${card.color} flex items-center justify-center text-white shadow-md`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>

            <div>
              <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {card.value}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-normal">
                {card.sub}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
