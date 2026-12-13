import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  FileText, 
  ArrowLeft, 
  MessageSquare, 
  Edit2, 
  Check, 
  X, 
  Send,
  Loader2,
  Bot
} from 'lucide-react';
import DocumentStatus from '../components/Documents/DocumentStatus';
import SourceCard from '../components/Chat/SourceCard';
import { documentService } from '../services/documentService';
import { useChatStore } from '../store/chatStore';
import { useTranslation } from '../i18n';

export default function DocumentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { setDocumentFilter, setDraftMessage } = useChatStore();
  const { t } = useTranslation();

  const [document, setDocument] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState('General');

  // Document-specific direct query state
  const [directQuery, setDirectQuery] = useState('');
  const [isQueryingDirect, setIsQueryingDirect] = useState(false);
  const [directAnswer, setDirectAnswer] = useState(null);

  const loadDocument = async () => {
    setIsLoading(true);
    try {
      const data = await documentService.getDocument(id);
      setDocument(data);
      setEditName(data.name);
      setEditDesc(data.description || '');
      setEditCategory(data.category);
    } catch (e) {
      console.error('Failed to load document details:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDocument();
  }, [id]);

  const handleSaveMetadata = async () => {
    try {
      const updated = await documentService.updateDocument(id, {
        name: editName,
        description: editDesc,
        category: editCategory
      });
      setDocument(updated);
      setIsEditing(false);
    } catch (e) {
      console.error('Failed to update document:', e);
    }
  };

  const handleAskAboutDocument = () => {
    if (!document) return;
    setDocumentFilter({ id: document.id, name: document.name });
    setDraftMessage('');
    navigate('/chat');
  };

  const handleDirectQuerySubmit = async (e) => {
    e.preventDefault();
    if (!directQuery.trim()) return;
    setIsQueryingDirect(true);
    try {
      const res = await documentService.queryDocument(id, directQuery.trim());
      setDirectAnswer(res);
    } catch (e) {
      console.error('Direct query failed:', e);
    } finally {
      setIsQueryingDirect(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-xs text-slate-500 dark:text-slate-400 font-normal">
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-indigo-500 mb-2" />
        {t('common.loading')}
      </div>
    );
  }

  if (!document) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center">
        <p className="text-sm text-slate-700 dark:text-slate-300">{t('documents.noDocsFound')}</p>
        <Link to="/documents" className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline mt-2 inline-block">
          ← {t('documents.backToRepo')}
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 min-h-[calc(100vh-4rem)] transition-colors duration-200">
      
      {/* Back Link */}
      <Link
        to="/documents"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t('documents.backToRepo')}</span>
      </Link>

      {/* Main Details Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/25 shrink-0">
              <FileText className="w-7 h-7" />
            </div>

            <div className="min-w-0">
              {isEditing ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-sm font-bold text-slate-900 dark:text-white w-full"
                  />
                  <input
                    type="text"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    placeholder={t('documents.descriptionLabel')}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-300 w-full"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSaveMetadata}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" /> {t('common.save')}
                    </button>
                    <button
                      onClick={() => setIsEditing(false)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs"
                    >
                      <X className="w-3.5 h-3.5" /> {t('common.cancel')}
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {document.name}
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-2xl font-normal leading-relaxed">
                    {document.description || t('documents.noDocsDesc')}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <DocumentStatus status={document.status} />
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title={t('common.edit')}
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Metadata Badges & Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] block">{t('documents.category')}</span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-300 mt-0.5 block">{document.category}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] block">{t('documents.extractedChunks')}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">{document.chunkCount || 0} {t('dashboard.chunksPill')}</span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] block">{t('documents.formatAndSize')}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">
              {document.fileType} • {(document.fileSize / 1024).toFixed(1)} KB
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <span className="text-slate-400 dark:text-slate-500 text-[11px] block">{t('documents.uploadedBy')}</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5 block">{document.uploadedByName || t('nav.admin')}</span>
          </div>
        </div>

        {/* Document Action Trigger Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={handleAskAboutDocument}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md shadow-indigo-600/20 transition-all hover:scale-[1.01]"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{t('documents.askAboutThis')}</span>
          </button>

          <div className="text-xs text-slate-400 dark:text-slate-500">
            {t('documents.versionLabel')} {document.version} • Indexed in Pinecone / Local Vector DB
          </div>
        </div>

      </div>

      {/* Direct Document Test Q&A Module */}
      <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-500" />
            <span>{t('documents.sandboxTitle')}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">
            {t('documents.sandboxDesc', { name: document.name })}
          </p>
        </div>

        <form onSubmit={handleDirectQuerySubmit} className="flex gap-2">
          <input
            type="text"
            value={directQuery}
            onChange={(e) => setDirectQuery(e.target.value)}
            placeholder={t('documents.sandboxPlaceholder', { name: document.name })}
            className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={isQueryingDirect || !directQuery.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs transition-colors shrink-0"
          >
            {isQueryingDirect ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{t('documents.queryDocButton')}</span>
          </button>
        </form>

        {/* Direct Answer Result Box */}
        {directAnswer && (
          <div className="mt-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-indigo-300 dark:border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between text-xs text-indigo-600 dark:text-indigo-400 font-semibold">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                {t('documents.groundedAnswerTitle')}
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {t('documents.confidenceLabel')}: {Math.round((directAnswer.confidence || 0) * 100)}%
              </span>
            </div>

            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
              {directAnswer.answer}
            </p>

            {directAnswer.sources && directAnswer.sources.length > 0 && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                  {t('documents.retrievedChunksLabel')}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {directAnswer.sources.map((s, i) => (
                    <SourceCard key={i} source={s} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
