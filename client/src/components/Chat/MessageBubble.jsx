import React, { useState } from 'react';
import { 
  Bot, 
  User, 
  ThumbsUp, 
  ThumbsDown, 
  Copy, 
  BookOpen, 
  CheckCircle,
  Send,
  X,
  RotateCcw,
  Check,
  Volume2,
  VolumeX
} from 'lucide-react';
import SourceCard from './SourceCard';
import ReactMarkdown from 'react-markdown';
import { chatService } from '../../services/chatService';
import { useChatStore } from '../../store/chatStore';
import { useTranslation } from '../../i18n';

export default function MessageBubble({ message, isLastAssistantMessage }) {
  const isUser = message.role === 'user';
  const { regenerateLastMessage, isSendingMessage } = useChatStore();
  const { t } = useTranslation();

  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState(null); // 'pos' | 'neg' | null
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReadAloud = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel(); // Stop any other speech
    // Clean markdown characters from text for natural pronunciation
    const cleanText = message.content
      .replace(/[#*_`~[\]]/g, '')
      .replace(/\n+/g, ' ')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    // Language selection
    const lang = message.language || 'English';
    const targetPrefix = (lang === 'Hindi' || lang === 'hi') ? 'hi' : (lang === 'Telugu' || lang === 'te') ? 'te' : 'en';
    if (lang === 'Hindi' || lang === 'hi') {
      utterance.lang = 'hi-IN';
    } else if (lang === 'Telugu' || lang === 'te') {
      utterance.lang = 'te-IN';
    } else {
      utterance.lang = 'en-IN';
    }

    try {
      const voices = window.speechSynthesis.getVoices();
      const matchingVoice = voices.find(v => v.lang.toLowerCase().startsWith(targetPrefix));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
    } catch (e) {}

    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
    setIsSpeaking(true);
  };

  const handleFeedback = async (rating) => {
    setFeedbackGiven(rating);
    if (rating === 'neg') {
      setShowCommentBox(true);
    } else {
      setShowCommentBox(false);
      try {
        await chatService.submitFeedback(message.id, 1, '');
      } catch (err) {
        console.error('Feedback submission failed:', err);
      }
    }
  };

  const submitNegativeComment = async (e) => {
    e.preventDefault();
    setIsSubmittingFeedback(true);
    try {
      await chatService.submitFeedback(message.id, 0, commentText);
      setShowCommentBox(false);
    } catch (err) {
      console.error('Feedback comment failed:', err);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <div className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in group`}>
      
      {/* Assistant Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-indigo-500/20 mt-1">
          <Bot className="w-4 h-4" />
        </div>
      )}

      {/* Bubble Container */}
      <div className={`max-w-2xl sm:max-w-3xl flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* User / Assistant Header label */}
        <div className="flex items-center gap-2 mb-1 px-1">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {isUser ? t('nav.student') : t('common.appName')}
          </span>
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            {message.createdAt ? new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
          </span>
        </div>

        {/* Message Content Card */}
        <div
          className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed transition-colors shadow-sm ${
            isUser
              ? 'bg-indigo-600 text-white rounded-br-none shadow-md shadow-indigo-600/20 whitespace-pre-wrap'
              : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/90 text-slate-800 dark:text-slate-100 rounded-bl-none'
          }`}
        >
          {isUser ? (
            message.content
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none text-xs sm:text-sm">
              <ReactMarkdown
                components={{
                  h1: ({ node, ...props }) => (
                    <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-2.5 mb-1.5 pb-1 border-b border-slate-200 dark:border-slate-800" {...props} />
                  ),
                  h2: ({ node, ...props }) => (
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-2.5 mb-1" {...props} />
                  ),
                  h3: ({ node, ...props }) => (
                    <h3 className="text-xs sm:text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-2 mb-1" {...props} />
                  ),
                  p: ({ node, ...props }) => (
                    <p className="mb-2 last:mb-0 leading-relaxed text-slate-700 dark:text-slate-200" {...props} />
                  ),
                  ul: ({ node, ...props }) => (
                    <ul className="my-2 ml-4 list-disc space-y-1 text-slate-700 dark:text-slate-200" {...props} />
                  ),
                  ol: ({ node, ...props }) => (
                    <ol className="my-2 ml-4 list-decimal space-y-1 text-slate-700 dark:text-slate-200" {...props} />
                  ),
                  li: ({ node, ...props }) => (
                    <li className="pl-0.5 leading-relaxed" {...props} />
                  ),
                  strong: ({ node, ...props }) => (
                    <strong className="font-semibold text-slate-900 dark:text-white" {...props} />
                  ),
                  table: ({ node, ...props }) => (
                    <div className="overflow-x-auto my-2.5 rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-xs" {...props} />
                    </div>
                  ),
                  th: ({ node, ...props }) => (
                    <th className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/80 font-semibold text-left text-slate-700 dark:text-slate-200" {...props} />
                  ),
                  td: ({ node, ...props }) => (
                    <td className="px-3 py-1.5 border-t border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300" {...props} />
                  ),
                  code: ({ node, inline, ...props }) => (
                    inline ? (
                      <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-mono text-[11px]" {...props} />
                    ) : (
                      <pre className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-950 overflow-x-auto text-[11px] font-mono my-2"><code {...props} /></pre>
                    )
                  )
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Verified Source Cards for Assistant Messages */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="w-full mt-3 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              <span>{t('chat.sourcesFound')} ({message.sources.length})</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {message.sources.map((source, index) => (
                <SourceCard key={index} source={source} />
              ))}
            </div>
          </div>
        )}

        {/* Action Controls for Assistant Messages */}
        {!isUser && (
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
            
            {/* Copy Button */}
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 transition-colors text-[11px]"
              title={t('chat.copyAnswer')}
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{t('common.copied')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>{t('common.copy')}</span>
                </>
              )}
            </button>

            {/* Read Aloud Button */}
            <button
              onClick={handleReadAloud}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg border transition-colors text-[11px] ${
                isSpeaking
                  ? 'bg-indigo-50 dark:bg-indigo-600/20 text-indigo-600 dark:text-indigo-300 border-indigo-300 dark:border-indigo-500/40 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-slate-800'
              }`}
              title={isSpeaking ? 'Stop speech' : 'Read aloud with speech synthesis'}
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                  <span className="text-indigo-600 dark:text-indigo-400 font-semibold">Stop</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3 h-3" />
                  <span>Read Aloud</span>
                </>
              )}
            </button>

            {/* Regenerate Button (on last assistant message) */}
            {isLastAssistantMessage && (
              <button
                onClick={regenerateLastMessage}
                disabled={isSendingMessage}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200 dark:border-slate-800 transition-colors text-[11px] disabled:opacity-50"
                title={t('chat.regenerate')}
              >
                <RotateCcw className="w-3 h-3" />
                <span>{t('chat.regenerate')}</span>
              </button>
            )}

            {/* Thumbs Up / Down Feedback */}
            <div className="flex items-center gap-1 pl-1 border-l border-slate-200 dark:border-slate-800">
              <button
                onClick={() => handleFeedback('pos')}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedbackGiven === 'pos'
                    ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15'
                    : 'text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={t('chat.feedbackPositive')}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => handleFeedback('neg')}
                className={`p-1.5 rounded-lg transition-colors ${
                  feedbackGiven === 'neg'
                    ? 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/15'
                    : 'text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                title={t('chat.feedbackNegative')}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {feedbackGiven && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1 ml-1">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                <span>{t('chat.feedbackThanks')}</span>
              </span>
            )}
          </div>
        )}

        {/* Negative Feedback Comment Drawer */}
        {!isUser && showCommentBox && (
          <form onSubmit={submitNegativeComment} className="w-full mt-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-semibold text-[11px]">
              <span>{t('chat.wasHelpful')}</span>
              <button
                type="button"
                onClick={() => setShowCommentBox(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t('chat.feedbackCommentPlaceholder')}
              className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCommentBox(false)}
                className="px-3 py-1 rounded-lg text-[11px] text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                disabled={isSubmittingFeedback}
                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-indigo-600 text-white font-semibold text-[11px] hover:bg-indigo-500 disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{t('chat.submitFeedback')}</span>
              </button>
            </div>
          </form>
        )}

      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-600/20 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0 mt-1">
          <User className="w-4 h-4" />
        </div>
      )}

    </div>
  );
}
