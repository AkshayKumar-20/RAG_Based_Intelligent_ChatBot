import React, { useState, useEffect } from 'react';
import { FileText, Plus, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import DocumentList from '../components/Documents/DocumentList';
import DocumentUpload from '../components/Documents/DocumentUpload';
import { documentService } from '../services/documentService';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../i18n';

export default function Documents() {
  const { user } = useAuthStore();
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState(null);
  const { t } = useTranslation();

  const loadDocuments = async () => {
    setIsLoading(true);
    try {
      const data = await documentService.getDocuments();
      setDocuments(data);
    } catch (e) {
      console.error('Failed to load documents:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleReprocess = async (id) => {
    try {
      await documentService.reprocessDocument(id);
      setBannerMsg({ type: 'success', text: t('documents.reprocessSuccess') });
      loadDocuments();
    } catch (err) {
      setBannerMsg({ type: 'error', text: t('documents.failedBanner') });
    }
  };

  const handleDelete = async (id) => {
    try {
      await documentService.deleteDocument(id);
      setBannerMsg({ type: 'success', text: t('documents.deleteSuccess') });
      loadDocuments();
    } catch (err) {
      setBannerMsg({ type: 'error', text: t('documents.failedBanner') });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 min-h-[calc(100vh-4rem)] transition-colors duration-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-indigo-500" />
            <span>{t('documents.title')}</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal">
            {t('documents.subtitle')}
          </p>
        </div>

        {user?.role === 'admin' && (
          <button
            onClick={() => setIsUploadOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.02] shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('documents.uploadDocument')}</span>
          </button>
        )}
      </div>

      {/* Notification Banner */}
      {bannerMsg && (
        <div className={`p-3.5 rounded-2xl text-xs flex items-center justify-between gap-2 shadow-sm ${
          bannerMsg.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 text-emerald-700 dark:text-emerald-300'
            : 'bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-700 dark:text-rose-300'
        }`}>
          <div className="flex items-center gap-2">
            {bannerMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{bannerMsg.text}</span>
          </div>
          <button onClick={() => setBannerMsg(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">✕</button>
        </div>
      )}

      {/* Upload Modal Drawer */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-xl animate-scale-up">
            <DocumentUpload
              onUploadSuccess={() => {
                loadDocuments();
                setIsUploadOpen(false);
              }}
              onClose={() => setIsUploadOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Document List View */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2 font-normal">
          <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
          <span>{t('common.loading')}</span>
        </div>
      ) : (
        <DocumentList
          documents={documents}
          onOpenUpload={() => setIsUploadOpen(true)}
          onReprocess={handleReprocess}
          onDelete={handleDelete}
        />
      )}

    </div>
  );
}
