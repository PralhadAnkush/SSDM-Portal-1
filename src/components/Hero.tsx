import React from 'react';
import { Sparkles, BookOpen, Smartphone, ShieldAlert, ArrowDown } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';

interface HeroProps {
  onScrollToMaterials: () => void;
  onOpenBot: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onScrollToMaterials, onOpenBot }) => {
  return (
    <section className="relative overflow-hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Main Editorial Text */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-400 mb-4 tracking-wide">
              <img
                src={ssdmCollegeLogo}
                alt="SSDM Logo"
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover shrink-0 ring-1 ring-indigo-500/30"
              />
              <span>Academic Year 2026-2027</span>
              <span>·</span>
              <span>Solapur University Curriculum</span>
              <span>·</span>
              <span>Sant Damaji Mahavidyalaya (SSDM)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15] text-balance mb-4">
              B.Sc Science Faculty Portal & <span className="text-indigo-600 dark:text-indigo-400">Damaji Doubt Solver 2.O</span>
            </h1>

            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-2xl text-balance">
              Official academic document repository for Chemistry, Physics, Botany, Mathematics, Electronics, and Zoology.
              Featuring syllabi, practical handbooks, seminar notes, and our dedicated AI assistant to solve complex college doubts directly.
            </p>

            <div className="flex flex-wrap items-center gap-3 mb-6">
              <button
                onClick={onScrollToMaterials}
                className="py-2.5 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                Browse 35+ Study Materials
              </button>
              <button
                onClick={onOpenBot}
                className="py-2.5 px-5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white text-sm font-semibold transition-colors flex items-center gap-2 border border-slate-200 dark:border-slate-700"
              >
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Ask Damaji Doubt Solver
              </button>
            </div>

            {/* Cross-Platform Device Lock Notice */}
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-3.5 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-semibold block mb-0.5">Single-Device Active Session Rule:</strong>
                <span>
                  To prevent unauthorized simultaneous access, if your session is active on the <strong>Android App</strong>,
                  website login is restricted until you log out from your phone.
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Academic Highlights */}
          <div className="lg:col-span-5">
            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-6 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700 mb-5">
                <div className="flex items-center gap-2">
                  <img
                    src={ssdmCollegeLogo}
                    alt="SSDM Emblem"
                    referrerPolicy="no-referrer"
                    className="w-5 h-5 rounded-full object-cover shrink-0 ring-1 ring-indigo-500/30"
                  />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    SSDM Faculty Overview
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Verified Curriculum
                </span>
              </div>

              {/* Metric grid */}
              <div className="grid grid-cols-2 gap-4 mb-5">
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums block">35+</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Notes & Handbooks</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums block">21</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Enrolled Students</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums block">3 Years</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">B.Sc-I, II, III Tracks</span>
                </div>
                <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80">
                  <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 tabular-nums block">2.O</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Damaji Doubt Solver</span>
                </div>
              </div>

              {/* Direct APK Link Box */}
              <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-indigo-950 dark:text-indigo-200">Android Application</span>
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">BscStudyMaterial.apk</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
                  Have the official mobile companion with offline document scanning, local PDF viewer, and in-app doubt resolution.
                </p>
                <a
                  href="https://drive.google.com/file/d/1KyV9hsPXH8PMwrfPATSCiDCrpjHxc4BW/view?usp=drive_web"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  Download APK (Direct Drive)
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
