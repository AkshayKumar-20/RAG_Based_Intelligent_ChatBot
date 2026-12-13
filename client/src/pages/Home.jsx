import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  ArrowRight, 
  Search, 
  GraduationCap, 
  Layers,
  Compass
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useTranslation } from '../i18n';

export default function Home() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const demoQuestions = t('home.demoQuestions') || [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b0f19] text-slate-800 dark:text-slate-100 transition-colors duration-200">
      
      {/* Background glowing gradients */}
      <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[350px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 text-center flex flex-col items-center">
        
        {/* Animated Feature Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
          <span>{t('home.badge')}</span>
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white max-w-4xl leading-[1.1]">
          {t('home.headline')}{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
            {t('home.headlineGradient')}
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed font-normal">
          {t('home.subhead')}
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3.5">
          <Link
            to={isAuthenticated ? "/chat" : "/login"}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/25 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Bot className="w-4 h-4" />
            <span>{t('home.ctaChat')}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {!isAuthenticated && (
            <Link
              to="/register"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-sm border border-slate-200 dark:border-slate-800 transition-all hover:scale-[1.02] shadow-sm"
            >
              <GraduationCap className="w-4 h-4 text-indigo-500" />
              <span>{t('home.ctaRegister')}</span>
            </Link>
          )}
        </div>

        {/* Interactive Demo Question Tickers */}
        <div className="mt-12 w-full max-w-3xl">
          <div className="p-4 rounded-3xl bg-white/90 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 backdrop-blur-sm shadow-xl shadow-slate-200/50 dark:shadow-none text-left">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider">
              <Search className="w-3.5 h-3.5 text-indigo-500" />
              <span>{t('home.tryAsking')}</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {Array.isArray(demoQuestions) && demoQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => navigate(isAuthenticated ? '/chat' : '/login')}
                  className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-950 hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 text-xs text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-200 transition-all flex items-center gap-1.5 text-left"
                >
                  <span>{q}</span>
                  <ArrowRight className="w-3 h-3 text-indigo-500 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* RAG Pipeline Explained Section */}
      <section className="relative py-16 border-t border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-950/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t('home.ragTitle')}
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 font-normal">
              {t('home.ragSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm mb-3">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('home.step1Title')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 font-normal leading-relaxed">
                {t('home.step1Desc')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-sm mb-3">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('home.step2Title')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 font-normal leading-relaxed">
                {t('home.step2Desc')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm mb-3">
                3
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('home.step3Title')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 font-normal leading-relaxed">
                {t('home.step3Desc')}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm mb-3">
                4
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{t('home.step4Title')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 font-normal leading-relaxed">
                {t('home.step4Desc')}
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* Key Core Features Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {t('home.featuresTitle')}
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 font-normal">
            {t('home.featuresSubtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-600/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('home.guardrailsTitle')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 font-normal leading-relaxed">
              {t('home.guardrailsDesc')}
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-500/40 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-600/15 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('home.docChatTitle')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 font-normal leading-relaxed">
              {t('home.docChatDesc')}
            </p>
          </div>

          <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-pink-300 dark:hover:border-pink-500/40 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-2xl bg-pink-50 dark:bg-pink-600/15 text-pink-600 dark:text-pink-400 flex items-center justify-center mb-4">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t('home.multilingualTitle')}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 font-normal leading-relaxed">
              {t('home.multilingualDesc')}
            </p>
          </div>

        </div>

      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 bg-white dark:bg-slate-950 text-center text-xs text-slate-500 dark:text-slate-400 transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-indigo-500" />
            <span className="font-semibold text-slate-800 dark:text-slate-200">{t('common.appName')}</span>
            <span>— {t('home.footerCopyright')}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
            <span>{t('home.footerBuiltWith')}</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
