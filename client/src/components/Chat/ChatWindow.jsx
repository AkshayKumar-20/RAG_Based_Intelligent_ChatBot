import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Sparkles, 
  ShieldAlert, 
  BookOpen, 
  Layers,
  Trash2,
  Plus,
  History,
  HelpCircle,
  X,
  FileCheck
} from 'lucide-react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import SuggestedQuestions from './SuggestedQuestions';
import ConversationSidebar from './ConversationSidebar';
import { useChatStore } from '../../store/chatStore';
import { useTranslation } from '../../i18n';

export default function ChatWindow({ conversationId, onSelectConversation }) {
  const { 
    messages, 
    isSendingMessage, 
    sendMessage, 
    conversations, 
    currentConversationId,
    documentFilter,
    setDocumentFilter,
    clearMessages,
    createNewConversation
  } = useChatStore();

  const { t } = useTranslation();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const activeConv = conversations.find(c => c.id === currentConversationId);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSendingMessage]);

  const handleSend = (text) => {
    if (!text || !text.trim()) return;
    sendMessage(text.trim());
  };

  const handleClearChat = () => {
    if (window.confirm('Are you sure you want to clear the messages in this chat?')) {
      clearMessages();
    }
  };

  const handleNewChat = async () => {
    const id = await createNewConversation();
    if (id && onSelectConversation) {
      onSelectConversation(id);
    }
  };

  // Find index of last assistant message for regenerate button
  let lastAssistantMsgIdx = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'assistant') {
      lastAssistantMsgIdx = i;
      break;
    }
  }

  // Exact 5 suggested questions required by specification
  const emptyStateTopics = [
    'What are the admission requirements for B.Tech CSE?',
    'What is the annual tuition fee for AI & Data Science?',
    'What are the hostel curfew timings and mess schedules?',
    'What is the minimum attendance requirement for semester exams?',
    'What are the placement eligibility criteria and top recruiters?'
  ];

  return (
    <div className="flex h-[calc(100vh-3.5rem)] md:h-screen w-full overflow-hidden bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 transition-colors duration-200 relative">
      
      {/* Collapsible Conversation History Slide-Over Drawer */}
      <ConversationSidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        onSelectConversation={onSelectConversation}
      />

      {/* Main Chat Interface Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-transparent relative">
        
        {/* Top Chat Bar */}
        <div className="h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white/80 dark:bg-[#0c101d]/80 backdrop-blur-md shrink-0 shadow-xs z-10">
          
          <div className="flex items-center gap-2.5 min-w-0">
            {/* History Drawer Toggle Button */}
            <button
              onClick={() => setIsHistoryOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-700/80 transition-all"
              title="View conversation history"
            >
              <History className="w-3.5 h-3.5 text-indigo-500" />
              <span>History</span>
              {conversations.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 rounded-full text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold">
                  {conversations.length}
                </span>
              )}
            </button>

            <div className="h-4 w-px bg-slate-200 dark:border-slate-800" />

            <div className="flex items-center gap-2 truncate">
              <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                {activeConv?.title || 'CampusAI Chat Assistant'}
              </span>

              {documentFilter && (
                <div className="hidden sm:flex items-center gap-1.5 text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/40 truncate max-w-[200px]">
                  <span className="truncate">{documentFilter.name}</span>
                  <button
                    onClick={() => setDocumentFilter(null)}
                    className="hover:text-rose-600 dark:hover:text-rose-400"
                    title="Clear filter"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons & status indicator */}
          <div className="flex items-center gap-2">
            
            {/* Clear New Chat Button */}
            <button
              onClick={handleNewChat}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition-all"
              title="Start a new chat"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>

            {/* Clear Messages in Current Chat */}
            {messages.length > 0 && (
              <button
                onClick={handleClearChat}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                title="Clear current messages"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />

            <span className="flex items-center gap-1.5 text-[11px] bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/50 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>RAG Active</span>
            </span>
          </div>

        </div>

        {/* Message Thread Area */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
          
          {/* Empty State Landing Area */}
          {messages.length === 0 ? (
            <div className="max-w-3xl mx-auto py-8 sm:py-12 px-4 flex flex-col items-center text-center animate-fade-in">
              
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 mb-3">
                <Bot className="w-8 h-8" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                CampusAI
              </h1>

              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed font-normal">
                Ask any question regarding official college notices, regulations, or handbooks. All answers cite verified sources.
              </p>

              {/* Three Clean Compact Informational Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full my-7 text-left">
                
                {/* 1. Document Ingestion Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-bold mb-1.5">
                      <BookOpen className="w-4 h-4" />
                      <span>Document Ingestion</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                      Admins upload official PDFs, Word docs, and handbooks for admissions, fees, hostel, and exams.
                    </p>
                  </div>
                </div>

                {/* 2. Hallucination Guardrails Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 text-xs font-bold mb-1.5">
                      <ShieldAlert className="w-4 h-4" />
                      <span>Hallucination Guardrails</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                      If an inquiry falls outside uploaded college records, CampusAI clearly states that information is unavailable rather than fabricating false regulations.
                    </p>
                  </div>
                </div>

                {/* 3. Verified Sources Card */}
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-1.5">
                      <FileCheck className="w-4 h-4" />
                      <span>Verified Sources</span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed font-normal">
                      The LLM synthesizes an accurate response with exact source document names, pages, and citations.
                    </p>
                  </div>
                </div>

              </div>

              {/* Suggested Topics List */}
              <div className="w-full text-left">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Suggested Topics</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {emptyStateTopics.map((topic, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSend(topic)}
                      className="text-left text-xs px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-200 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center gap-2 shadow-xs"
                    >
                      <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{topic}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-4">
              {messages.map((msg, index) => (
                <MessageBubble 
                  key={msg.id || index} 
                  message={msg}
                  isLastAssistantMessage={index === lastAssistantMsgIdx}
                />
              ))}

              {/* Generating Animation Skeleton */}
              {isSendingMessage && (
                <div className="flex gap-3.5 py-4 justify-start animate-fade-in">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-md shadow-indigo-600/20 animate-pulse">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="flex flex-col max-w-[80%] items-start">
                    <div className="flex items-center gap-2 mb-1 text-[11px] text-slate-500 dark:text-slate-400 font-medium px-1">
                      <span>CampusAI</span>
                      <span>•</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-mono animate-pulse">
                        Grounded RAG synthesis...
                      </span>
                    </div>
                    <div className="rounded-2xl px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-3 shadow-sm">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 animate-bounce" style={{ animationDelay: '0ms' }} />
                        <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 animate-bounce" style={{ animationDelay: '150ms' }} />
                        <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                      <span>Thinking & verifying official citations...</span>
                    </div>
                  </div>
                </div>
              )}

              {/* In-thread contextual follow-up suggestions */}
              {messages.length > 0 && !isSendingMessage && (
                <div className="pt-3 pb-1 border-t border-slate-200 dark:border-slate-800/80">
                  <SuggestedQuestions 
                    onSelectQuestion={handleSend} 
                    lastMessage={messages[messages.length - 1]}
                  />
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}

        </div>

        {/* Input Bar Area */}
        <div className="p-4 bg-white/80 dark:bg-[#0c101d]/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shrink-0">
          <div className="max-w-4xl mx-auto">
            <ChatInput 
              onSendMessage={handleSend} 
              disabled={isSendingMessage} 
            />
          </div>
        </div>

      </div>

    </div>
  );
}
