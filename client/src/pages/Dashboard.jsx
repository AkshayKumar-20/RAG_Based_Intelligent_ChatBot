import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  MessageSquare, 
  FileText, 
  Clock, 
  Sparkles, 
  ArrowRight, 
  Plus, 
  HelpCircle,
  Layers,
  ChevronRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';
import { adminService } from '../services/adminService';
import { useTranslation } from '../i18n';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { conversations, fetchConversations, createNewConversation, setDraftMessage } = useChatStore();
  const { t } = useTranslation();
  const [systemStatus, setSystemStatus] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchConversations();
    adminService.getSystemStatus().then(setSystemStatus).catch(() => {});
  }, []);

  const handleNewChat = async () => {
    const id = await createNewConversation();
    if (id) {
      navigate(`/chat/${id}`);
    } else {
      navigate('/chat');
    }
  };

  const handleAskPrompt = (prompt) => {
    setDraftMessage(prompt);
    navigate('/chat');
  };

  const quickPrompts = t('dashboard.popularPrompts') || [];

  const roleDisplay = user?.role
    ? user.role.charAt(0).toUpperCase() + user.role.slice(1)
    : 'Student';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 min-h-[calc(100vh-4rem)] transition-colors duration-200">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600/10 via-purple-600/5 to-slate-100 dark:from-indigo-950/40 dark:via-purple-950/20 dark:to-slate-900 border border-indigo-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-3 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{roleDisplay} Portal • Verified RAG</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('dashboard.welcomeBack')}, {user?.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-xl font-normal leading-relaxed">
              {t('dashboard.bannerDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('dashboard.startNewQuestion')}</span>
            </button>

            {user?.role === 'admin' ? (
              <Link
                to="/admin"
                className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors shadow-sm"
              >
                <ShieldCheck className="w-4 h-4 text-purple-500" />
                <span>Admin Analytics</span>
              </Link>
            ) : (
              <Link
                to="/documents"
                className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 font-semibold text-xs transition-colors shadow-sm"
              >
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>Browse Documents</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Quick Inquiry Triggers */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-indigo-500" />
            <span>{t('dashboard.popularQuestions')}</span>
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">{t('dashboard.clickToAsk')}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.isArray(quickPrompts) && quickPrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleAskPrompt(p.prompt)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 text-left transition-all hover:scale-[1.01] group shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20">
                  {p.cat}
                </span>
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 mt-2">
                  {p.title}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-1 line-clamp-2">
                  "{p.prompt}"
                </p>
              </div>

              <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                <span>{t('dashboard.askAI')}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Two Column Layout: Recent Conversations & Knowledge Base Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Recent Conversations */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-500" />
              <span>{t('dashboard.recentConversations')}</span>
            </h2>
            <Link to="/chat" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              {t('dashboard.openChatRoom')}
            </Link>
          </div>

          {conversations.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center gap-2 shadow-sm">
              <Clock className="w-8 h-8 text-slate-400" />
              <p className="text-xs text-slate-500 dark:text-slate-400 font-normal">{t('dashboard.noRecentConversations')}</p>
              <button
                onClick={handleNewChat}
                className="mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {t('dashboard.askFirstQuestion')}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
              {conversations.slice(0, 5).map((c) => (
                <Link
                  key={c.id}
                  to={`/chat/${c.id}`}
                  className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-600/20 transition-colors shrink-0">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-300 truncate">
                        {c.title}
                      </h4>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Recent'} • {c.messageCount || 0} messages
                      </p>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Knowledge Base Overview Box */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-500" />
            <span>{t('dashboard.activeKnowledgeBase')}</span>
          </h2>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.indexedDocuments')}</span>
              <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                {systemStatus?.knowledgeBase?.processedDocuments ?? 5} {t('dashboard.activePill')}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.vectorEmbeddings')}</span>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                {systemStatus?.knowledgeBase?.totalChunks ?? 14} {t('dashboard.chunksPill')}
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">Database Engine</span>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 capitalize font-mono">
                MongoDB Atlas
              </span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">{t('dashboard.supportedLanguages')}</span>
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                English, हिंदी, తెలుగు
              </span>
            </div>

            <div className="pt-2">
              <Link
                to="/chat"
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-600/15 hover:bg-indigo-100 dark:hover:bg-indigo-600/25 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-semibold text-xs transition-colors shadow-sm"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>{t('dashboard.openAssistant')}</span>
              </Link>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
