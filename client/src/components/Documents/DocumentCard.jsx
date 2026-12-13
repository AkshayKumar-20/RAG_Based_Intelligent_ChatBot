import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FileText, 
  Trash2, 
  RefreshCw, 
  MessageSquare, 
  Info, 
  Layers, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import DocumentStatus from './DocumentStatus';
import { useChatStore } from '../../store/chatStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n';

export default function DocumentCard({ doc, onReprocess, onDelete }) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setDocumentFilter, setDraftMessage } = useChatStore();
  const { t } = useTranslation();
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const handleAskAboutDocument = () => {
    setDocumentFilter({ id: doc.id, name: doc.name });
    setDraftMessage('');
    navigate('/chat');
  };

  const handleReprocess = async () => {
    setIsProcessingAction(true);
    await onReprocess(doc.id);
    setIsProcessingAction(false);
  };

  const handleDelete = async () => {
    if (window.confirm(t('documents.deleteConfirm', { name: doc.name }))) {
      await onDelete(doc.id);
    }
  };

  const formattedDate = doc.createdAt 
    ? new Date(doc.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
    : '';

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 transition-all p-5 flex flex-col justify-between shadow-sm hover:shadow-md group">
      
      <div>
        {/* Top Badges Row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/25">
            {doc.category || 'General'}
          </span>
          <DocumentStatus status={doc.status} />
        </div>

        {/* Title and Description */}
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform">
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <Link 
              to={`/documents/${doc.id}`}
              className="text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors line-clamp-1"
              title={doc.name}
            >
              {doc.name}
            </Link>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 font-normal leading-relaxed">
              {doc.description || t('documents.noDocsDesc')}
            </p>
          </div>
        </div>

        {/* Error message callout if failed */}
        {doc.status === 'FAILED' && doc.errorMessage && (
          <div className="mt-3 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px] flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{doc.errorMessage}</span>
          </div>
        )}

        {/* Metadata stats pill row */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80">
          <span className="flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <strong className="text-slate-700 dark:text-slate-200">{doc.chunkCount || 0}</strong> {t('dashboard.chunksPill')}
          </span>
          <span>•</span>
          <span className="font-mono text-[11px]">{(doc.fileSize / 1024).toFixed(0)} KB ({doc.fileType})</span>
          <span>•</span>
          <span className="flex items-center gap-1 text-[11px]">
            <Calendar className="w-3 h-3 text-slate-400 dark:text-slate-500" />
            {formattedDate}
          </span>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
        
        {/* Ask AI CTA */}
        {doc.status === 'PROCESSED' ? (
          <button
            onClick={handleAskAboutDocument}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white border border-indigo-200 dark:border-indigo-500/30 transition-all shadow-sm"
            title={t('documents.askAboutThis')}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{t('documents.askAboutThis')}</span>
          </button>
        ) : (
          <div className="text-[11px] text-slate-400 italic">{t('common.processing')}</div>
        )}

        {/* Secondary controls */}
        <div className="flex items-center gap-1">
          <Link
            to={`/documents/${doc.id}`}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={t('common.viewDetails')}
          >
            <Info className="w-4 h-4" />
          </Link>

          {user?.role === 'admin' && (
            <>
              <button
                onClick={handleReprocess}
                disabled={isProcessingAction}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                title={t('documents.reprocess')}
              >
                <RefreshCw className={`w-4 h-4 ${isProcessingAction ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={handleDelete}
                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title={t('common.delete')}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

      </div>

    </div>
  );
}
