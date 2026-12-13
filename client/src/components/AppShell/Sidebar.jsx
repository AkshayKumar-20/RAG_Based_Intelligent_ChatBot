import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Bot, 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Settings as SettingsIcon, 
  LogOut, 
  Sun, 
  Moon, 
  Laptop, 
  Globe, 
  Menu, 
  X, 
  Shield, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { useTranslation, SUPPORTED_LANGUAGES } from '../../i18n';

export default function Sidebar({ isMobileOpen, onCloseMobile, onToggleMobile }) {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const { t, language, setLanguage } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    if (onCloseMobile) onCloseMobile();
    navigate('/login');
  };

  const navItems = [
    {
      name: t('nav.dashboard'),
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['student', 'faculty', 'parent', 'admin']
    },
    {
      name: t('nav.chat'),
      path: '/chat',
      icon: MessageSquare,
      roles: ['student', 'faculty', 'parent', 'admin']
    },
    {
      name: t('nav.documents'),
      path: '/documents',
      icon: FileText,
      roles: ['student', 'faculty', 'parent', 'admin']
    },
    {
      name: t('nav.admin') || 'Analytics & Admin',
      path: '/admin',
      icon: BarChart3,
      roles: ['admin']
    },
    {
      name: t('nav.settings'),
      path: '/settings',
      icon: SettingsIcon,
      roles: ['student', 'faculty', 'parent', 'admin']
    }
  ];

  const filteredNavItems = navItems.filter(item => 
    !item.roles || item.roles.includes(user?.role || 'student')
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-[#0c101d] text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800/80 transition-colors duration-200">
      
      {/* 1. Header & Branding */}
      <div className="p-4 sm:p-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800/80">
        <Link 
          to="/dashboard" 
          onClick={onCloseMobile}
          className="flex items-center gap-3 group min-w-0"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/25 group-hover:scale-105 transition-transform shrink-0">
            <Bot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white">
                CampusAI
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold border border-indigo-200 dark:border-indigo-500/30">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal truncate">
              College AI Portal
            </p>
          </div>
        </Link>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseMobile}
          className="md:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* 2. Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
        <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Navigation
        </div>

        {filteredNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || 
            (item.path === '/chat' && location.pathname.startsWith('/chat')) ||
            (item.path === '/documents' && location.pathname.startsWith('/documents'));

          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25 dark:shadow-indigo-900/30'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500'}`} />
                <span className="truncate">{item.name}</span>
              </div>
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 opacity-80 shrink-0" />
              )}
            </Link>
          );
        })}
      </div>

      {/* 3. System Status / RAG Pill Box */}
      <div className="px-4 py-2">
        <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-[11px] space-y-1 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              RAG Active
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">Atlas DB</span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-normal leading-relaxed">
            Verified knowledge retrieval with exact citations.
          </p>
        </div>
      </div>

      {/* 4. Footer Controls (Theme, Language, User Profile, Logout) */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800/80 space-y-3">
        
        {/* Theme and Language Row */}
        <div className="flex items-center justify-between gap-2 px-1">
          {/* Quick Theme Switcher */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-lg transition-colors ${theme === 'light' ? 'bg-white dark:bg-slate-800 text-amber-500 shadow-sm' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
              title="Light mode"
            >
              <Sun className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-lg transition-colors ${theme === 'dark' ? 'bg-white dark:bg-slate-800 text-indigo-400 shadow-sm' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
              title="Dark mode"
            >
              <Moon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`p-1.5 rounded-lg transition-colors ${theme === 'system' ? 'bg-white dark:bg-slate-800 text-purple-400 shadow-sm' : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'}`}
              title="System mode"
            >
              <Laptop className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Language Select */}
          <div className="relative">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl pl-3 pr-7 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-sm"
              title="Select application language"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code.toUpperCase()}
                </option>
              ))}
            </select>
            <Globe className="w-3 h-3 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* User Card & Logout */}
        {isAuthenticated && user && (
          <div className="flex items-center justify-between gap-2 p-2 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-indigo-600/10 dark:bg-indigo-600/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center font-bold text-xs shrink-0">
                {user.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-snug">
                  {user.name}
                </p>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium capitalize">
                  {user.role}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors shrink-0"
              title={t('nav.logout')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>

    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar (Fixed) */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed inset-y-0 left-0 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-in Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden animate-fade-in">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          {/* Drawer panel */}
          <div className="relative w-72 max-w-[85vw] h-full shadow-2xl animate-slide-in-left">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
