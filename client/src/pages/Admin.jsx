import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  RefreshCw, 
  UploadCloud, 
  Cpu, 
  Database,
  Layers,
  Sparkles
} from 'lucide-react';
import AnalyticsCards from '../components/Admin/AnalyticsCards';
import Charts from '../components/Admin/Charts';
import QueryTable from '../components/Admin/QueryTable';
import DocumentUpload from '../components/Documents/DocumentUpload';
import { adminService } from '../services/adminService';
import { useTranslation } from '../i18n';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [systemStatus, setSystemStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const { t } = useTranslation();

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsData, statusData] = await Promise.all([
        adminService.getDashboard(),
        adminService.getSystemStatus()
      ]);
      setStats(statsData);
      setSystemStatus(statusData);
    } catch (e) {
      console.error('Failed to load admin analytics:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 min-h-[calc(100vh-4rem)] transition-colors duration-200">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/30 text-purple-700 dark:text-purple-300 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('admin.controlCenter')}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-indigo-500" />
            <span>{t('admin.title')}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal">
            {t('admin.subtitle')}
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={loadData}
            className="p-2.5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors shadow-sm"
            title={t('admin.refreshButton')}
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02]"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{t('documents.uploadDocument')}</span>
          </button>
        </div>
      </div>

      {/* Upload Modal Drawer */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl animate-scale-up">
            <DocumentUpload
              onUploadSuccess={() => {
                loadData();
                setIsUploadOpen(false);
              }}
              onClose={() => setIsUploadOpen(false)}
            />
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="p-16 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2 font-normal">
          <RefreshCw className="w-5 h-5 animate-spin text-indigo-500" />
          <span>{t('common.loading')}</span>
        </div>
      ) : (
        <>
          {/* Key Metrics Cards */}
          <AnalyticsCards stats={stats} />

          {/* RAG Infrastructure Status Strip */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs shadow-sm transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-normal">{t('admin.aiModel')}</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">
                  {systemStatus?.aiProvider?.activeModel || 'gemini-1.5-flash'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-normal">{t('admin.vectorDatabase')}</span>
                <span className="font-bold text-slate-900 dark:text-white capitalize font-mono">
                  {systemStatus?.vectorDatabase?.type?.replace('_', ' ') || 'Local Store'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-normal">{t('admin.indexedVectors')}</span>
                <span className="font-bold text-slate-900 dark:text-white font-mono">
                  {stats?.processedDocuments || 0} Docs • {systemStatus?.knowledgeBase?.totalChunks || 0} Vectors
                </span>
              </div>
            </div>
          </div>

          {/* Graphical Analytics Charts */}
          <Charts stats={stats} />

          {/* Queries and Document Table */}
          <QueryTable
            unansweredQuestions={stats?.recentUnansweredQuestions}
            recentUploads={stats?.recentDocumentUploads}
            onOpenUpload={() => setIsUploadOpen(true)}
          />
        </>
      )}

    </div>
  );
}
