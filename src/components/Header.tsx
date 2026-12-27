import React from 'react';
import { StudentRecord } from '../types';
import { BookOpen, User, LogOut, Moon, Sun, Smartphone, ShieldCheck, Upload, ExternalLink, Globe } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { isUserAdmin } from '../data/students';
import { AppLanguage, TRANSLATIONS } from '../utils/language';

interface HeaderProps {
  currentUser: StudentRecord | null;
  onOpenLogin: () => void;
  onOpenProfile: () => void;
  onLogout: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  activeTab: 'materials' | 'offline' | 'admin';
  setActiveTab: (tab: 'materials' | 'offline' | 'admin') => void;
  onOpenBot: () => void;
  onOpenUploadDoc?: () => void;
  language?: AppLanguage;
  onToggleLanguage?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenLogin,
  onOpenProfile,
  onLogout,
  isDark,
  onToggleTheme,
  activeTab,
  setActiveTab,
  onOpenBot,
  onOpenUploadDoc,
  language = 'en',
  onToggleLanguage,
}) => {
  const isAdmin = isUserAdmin(currentUser);
  const t = TRANSLATIONS[language];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors overflow-x-hidden">
      {/* Top University strip */}
      <div className="bg-slate-900 text-slate-300 text-xs py-1 px-3 sm:px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 overflow-hidden">
          <div className="flex items-center gap-2 truncate min-w-0 text-[11px] sm:text-xs">
            <img
              src={ssdmCollegeLogo}
              alt="SSDM Emblem"
              referrerPolicy="no-referrer"
              className="w-4 h-4 rounded-full object-cover shrink-0 ring-1 ring-amber-400/50"
            />
            <span className="font-semibold text-amber-400 truncate">Shri Sant Damaji Mahavidyalaya</span>
            <span className="text-slate-500 hidden md:inline">·</span>
            <span className="truncate hidden md:inline text-slate-400">Faculty of Science (B.Sc SSDM)</span>
          </div>
          <a
            href="https://drive.google.com/file/d/1KyV9hsPXH8PMwrfPATSCiDCrpjHxc4BW/view?usp=drive_web"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-amber-300 hover:text-amber-200 font-medium shrink-0 transition-colors text-[11px] sm:text-xs"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Download Android App</span>
            <span className="sm:hidden font-semibold">App</span>
          </a>
        </div>
      </div>

      {/* Main Top Bar adhering to Top Bar Contract */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Single Brand element wordmark */}
        <button
          onClick={() => setActiveTab('materials')}
          className="flex items-center gap-2.5 sm:gap-3 text-left group focus:outline-none shrink-0"
        >
          <img
            src={ssdmCollegeLogo}
            alt="SSDM College Logo"
            referrerPolicy="no-referrer"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover ring-2 ring-indigo-600/30 dark:ring-indigo-400/40 shadow-sm group-hover:scale-105 transition-transform shrink-0 bg-white"
          />
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-tight tracking-tight whitespace-nowrap">
              B.Sc SSDM
            </span>
            <span className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap hidden sm:block">
              Science Faculty & AI Doubt Solver
            </span>
          </div>
        </button>

        {/* Zone 2: 4-5 concise single-line text links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            onClick={() => setActiveTab('materials')}
            className={`whitespace-nowrap transition-colors hover:text-indigo-600 dark:hover:text-indigo-400 ${
              activeTab === 'materials' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
            }`}
          >
            {t.navMaterials}
          </button>
          <button
            onClick={() => setActiveTab('offline')}
            className={`whitespace-nowrap transition-colors hover:text-indigo-600 dark:hover:text-indigo-400 ${
              activeTab === 'offline' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : ''
            }`}
          >
            {t.navOffline}
          </button>
          <button
            onClick={onOpenBot}
            className="whitespace-nowrap transition-colors hover:text-indigo-600 dark:hover:text-indigo-400 text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1.5"
          >
            <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400"></span>
            {t.navDoubtSolver}
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => setActiveTab('admin')}
                className={`whitespace-nowrap transition-colors hover:text-amber-600 dark:hover:text-amber-400 ${
                  activeTab === 'admin' ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-amber-600'
                }`}
              >
                {t.navAdmin}
              </button>
              {onOpenUploadDoc && (
                <button
                  onClick={onOpenUploadDoc}
                  className="whitespace-nowrap transition-colors bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1 rounded-lg text-xs flex items-center gap-1 shadow-sm cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{t.uploadMaterial}</span>
                </button>
              )}
            </>
          )}
        </nav>

        {/* Zone 3: Profile, Language Switcher, Theme & Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={onToggleTheme}
            className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Language Switcher: Right next to Profile (English / मराठी) */}
          {onToggleLanguage && (
            <button
              type="button"
              onClick={onToggleLanguage}
              className="flex items-center gap-1.5 py-1 px-2 sm:px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer shadow-2xs"
              title={language === 'en' ? 'Switch to Marathi (मराठी भाषेत बदला)' : 'Switch to English'}
              aria-label="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <span className={language === 'en' ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium'}>
                  EN
                </span>
                <span className="text-slate-300 dark:text-slate-600 font-light">|</span>
                <span className={language === 'mr' ? 'text-indigo-600 dark:text-indigo-400 font-extrabold' : 'text-slate-400 dark:text-slate-500 font-medium'}>
                  मराठी
                </span>
              </div>
            </button>
          )}

          {currentUser ? (
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                onClick={onOpenProfile}
                title={`Profile: ${currentUser.name}`}
                className="flex items-center gap-1.5 sm:gap-2 py-1 sm:py-1.5 px-2 sm:px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-medium transition-colors max-w-[130px] sm:max-w-[200px]"
              >
                <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <span className="truncate font-semibold max-w-[65px] sm:max-w-[120px]">{currentUser.name}</span>
                {isAdmin && (
                  <span className="hidden sm:inline-block text-[10px] bg-amber-500 text-slate-950 font-extrabold px-1.5 py-0.2 rounded uppercase shrink-0">
                    {t.adminBadge}
                  </span>
                )}
              </button>
              <button
                onClick={onLogout}
                className="p-1.5 sm:p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shrink-0"
                title={t.logout}
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenLogin}
              className="py-1.5 sm:py-2 px-3 sm:px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors whitespace-nowrap"
            >
              {t.signIn}
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
