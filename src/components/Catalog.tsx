import React, { useState, useMemo } from 'react';
import { StudyDoc, StudentRecord, OfflineSavedDoc } from '../types';
import {
  Search,
  X,
  FileText,
  Download,
  Eye,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  Filter,
  Layers,
  ExternalLink,
  Folder,
  Plus,
  RefreshCw,
  Lock,
} from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { isUserAdmin } from '../data/students';
import { MASTER_DRIVE_FOLDER_URL } from '../data/driveFolders';
import { AppLanguage, TRANSLATIONS } from '../utils/language';

interface CatalogProps {
  documents: StudyDoc[];
  currentUser: StudentRecord | null;
  onPreviewDoc: (doc: StudyDoc) => void;
  onAskDocDoubt: (doc: StudyDoc) => void;
  onDownloadDoc: (doc: StudyDoc) => void;
  offlineDocs: OfflineSavedDoc[];
  onToggleSaveOffline: (doc: StudyDoc) => void;
  onOpenUploadDoc?: (destinationId?: string) => void;
  onSyncDrive?: () => Promise<void>;
  isSyncingDrive?: boolean;
  language?: AppLanguage;
}

// Smart multi-folder matcher ensuring all documents (uploaded & synced from Google Drive) appear in relevant categories
export function matchesCategory(doc: StudyDoc, catId: string, offlineDocs: OfflineSavedDoc[]): boolean {
  if (catId === 'ALL') return true;
  if (catId === 'OFFLINE') return offlineDocs.some((o) => o.id === doc.id);

  const titleLow = (doc.title || '').toLowerCase();
  const pathLow = (doc.path || '').toLowerCase();
  const catLow = (doc.category || '').toLowerCase();
  const subLow = (doc.subject || '').toLowerCase();

  if (catId === 'Syllabus') {
    return (
      catLow === 'syllabus' ||
      titleLow.includes('syllabus') ||
      pathLow.includes('syllabus') ||
      subLow.includes('syllabus')
    );
  }

  if (catId === 'Notes') {
    return (
      catLow === 'notes' ||
      titleLow.includes('note') ||
      pathLow.includes('notes') ||
      pathLow.includes('note') ||
      (!titleLow.includes('syllabus') &&
        !titleLow.includes('pyq') &&
        !pathLow.includes('practical') &&
        !titleLow.includes('question paper') &&
        !titleLow.includes('handbook'))
    );
  }

  if (catId === 'B.Sc-I') {
    return (
      doc.category === 'B.Sc-I' ||
      pathLow.includes('b.sc-i') ||
      pathLow.includes('b.sc.i') ||
      pathLow.includes('bsc-i') ||
      titleLow.includes('bsc i') ||
      titleLow.includes('b.sc.i') ||
      titleLow.includes('b.sc_i')
    );
  }

  if (catId === 'B.Sc-II') {
    return (
      doc.category === 'B.Sc-II' ||
      pathLow.includes('b.sc-ii') ||
      pathLow.includes('b.sc.ii') ||
      pathLow.includes('bsc-ii') ||
      titleLow.includes('bsc ii') ||
      titleLow.includes('part-ii') ||
      titleLow.includes('b.sc.ii')
    );
  }

  if (catId === 'B.Sc-III') {
    return (
      doc.category === 'B.Sc-III' ||
      pathLow.includes('b.sc-iii') ||
      pathLow.includes('b.sc.iii') ||
      pathLow.includes('bsc-iii') ||
      titleLow.includes('bsc iii') ||
      titleLow.includes('part-iii') ||
      titleLow.includes('b.sc.iii')
    );
  }

  if (catId === 'PYQ') {
    return (
      doc.category === 'PYQ' ||
      catLow.includes('question') ||
      subLow.includes('question') ||
      titleLow.includes('pyq') ||
      titleLow.includes('question paper') ||
      titleLow.includes('plain') ||
      titleLow.includes('paper')
    );
  }

  if (catId === 'Practical') {
    return (
      catLow === 'practical' ||
      pathLow.includes('practical') ||
      titleLow.includes('practical') ||
      titleLow.includes('handbook') ||
      pathLow.includes('handbook') ||
      titleLow.includes('chart')
    );
  }

  if (catId === 'App') {
    return (
      doc.category === 'App' ||
      doc.fileExtension === 'apk' ||
      titleLow.includes('.apk') ||
      titleLow.includes('app')
    );
  }

  return doc.category === catId;
}

export const Catalog: React.FC<CatalogProps> = ({
  documents,
  currentUser,
  onPreviewDoc,
  onAskDocDoubt,
  onDownloadDoc,
  offlineDocs,
  onToggleSaveOffline,
  onOpenUploadDoc,
  onSyncDrive,
  isSyncingDrive = false,
  language = 'en',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSubject, setSelectedSubject] = useState<string>('ALL');
  const [selectedDriveFolder, setSelectedDriveFolder] = useState<string>('ALL');

  const isAdmin = isUserAdmin(currentUser);
  const isDownloadAllowed = Boolean(
    isAdmin ||
    currentUser?.status === 'Allow' ||
    (currentUser as any)?.download === 'Allow' ||
    (currentUser as any)?.downloadAllowed === 'Allow' ||
    (currentUser as any)?.downloadAllowed === true
  );
  const t = TRANSLATIONS[language];

  const categories = [
    { id: 'ALL', label: t.allDocs, count: documents.length },
    { id: 'Syllabus', label: t.syllabus, count: documents.filter(d => matchesCategory(d, 'Syllabus', offlineDocs)).length },
    { id: 'Notes', label: t.notes, count: documents.filter(d => matchesCategory(d, 'Notes', offlineDocs)).length },
    { id: 'B.Sc-I', label: t.bScI, count: documents.filter(d => matchesCategory(d, 'B.Sc-I', offlineDocs)).length },
    { id: 'B.Sc-II', label: t.bScII, count: documents.filter(d => matchesCategory(d, 'B.Sc-II', offlineDocs)).length },
    { id: 'B.Sc-III', label: t.bScIII, count: documents.filter(d => matchesCategory(d, 'B.Sc-III', offlineDocs)).length },
    { id: 'PYQ', label: t.pyq, count: documents.filter(d => matchesCategory(d, 'PYQ', offlineDocs)).length },
    { id: 'Practical', label: t.practicals, count: documents.filter(d => matchesCategory(d, 'Practical', offlineDocs)).length },
    { id: 'App', label: t.app, count: documents.filter(d => matchesCategory(d, 'App', offlineDocs)).length },
    { id: 'OFFLINE', label: t.offlineSaved, count: offlineDocs.length },
  ];

  const subjects = ['ALL', 'Chemistry', 'Physics', 'Botany', 'Mathematics', 'Zoology', 'Question Papers'];

  const driveFolderPills = [
    { id: 'ALL', label: t.allFolders },
    { id: 'B.Sc-I', label: 'B.Sc-I Shared Folder' },
    { id: 'B.Sc-II', label: 'B.Sc-II Shared Folder' },
    { id: 'B.Sc-III', label: 'B.Sc-III Shared Folder' },
    { id: 'PYQ', label: 'PYQ Shared Folder' },
    { id: 'Android App', label: 'Android App Folder' },
  ];

  // Real-time filtering by category matcher, folder, subject, and search query
  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      // 1. Category tab filter using smart matcher
      if (!matchesCategory(doc, selectedCategory, offlineDocs)) {
        return false;
      }

      // 2. Drive Folder pill filter
      if (selectedDriveFolder !== 'ALL') {
        const pathLow = (doc.path || '').toLowerCase();
        const folderLow = selectedDriveFolder.toLowerCase();
        if (!pathLow.includes(folderLow) && !doc.category.toLowerCase().includes(folderLow)) {
          return false;
        }
      }

      // 3. Subject filter
      if (selectedSubject !== 'ALL' && doc.subject !== selectedSubject) {
        return false;
      }

      // 4. Real-time Search Query matching across Title, Subject, Category, Semester, and Path
      if (searchQuery.trim()) {
        const qTerms = searchQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const searchableText = `${doc.title} ${doc.subject} ${doc.category} ${doc.path} ${doc.semester || ''} ${doc.modifiedDate}`.toLowerCase();
        // Every term must be present
        return qTerms.every((term) => searchableText.includes(term));
      }

      return true;
    });
  }, [documents, selectedCategory, selectedDriveFolder, selectedSubject, searchQuery, offlineDocs]);

  return (
    <section id="materials" className="py-8 bg-slate-50 dark:bg-slate-900/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header with 1-Click Compact Actions */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-1.5">
              <img
                src={ssdmCollegeLogo}
                alt="SSDM"
                referrerPolicy="no-referrer"
                className="w-4 h-4 rounded-full object-cover shrink-0 ring-1 ring-indigo-500/40"
              />
              <Layers className="w-4 h-4" />
              <span>{t.libraryBadge} · {documents.length}+ Verified Documents</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {t.catalogHeading}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              {t.catalogSubheading}
            </p>
          </div>

          {/* 1-Click Header Action Buttons: Compact, No Wasted Space */}
          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto shrink-0">
            {onSyncDrive && (
              <button
                type="button"
                onClick={onSyncDrive}
                disabled={isSyncingDrive}
                className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 active:scale-[0.99] text-white dark:text-slate-900 font-bold text-xs shadow-sm transition-all cursor-pointer disabled:opacity-60"
                title={t.syncDrive}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                <span>{isSyncingDrive ? t.syncing : t.syncDrive}</span>
              </button>
            )}

            {/* REQUIREMENT: Open Drive is restricted to Admin only (not shown to students) */}
            {isAdmin && (
              <a
                href={MASTER_DRIVE_FOLDER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs shadow-sm transition-all"
                title="Open Google Drive Master Folder (Admin Only)"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{t.openDrive}</span>
              </a>
            )}

            {isAdmin && onOpenUploadDoc && (
              <button
                type="button"
                onClick={() => onOpenUploadDoc()}
                className="inline-flex items-center gap-1.5 py-2 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
                title="Add Google Drive material link or file"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.uploadAddFile}</span>
              </button>
            )}
          </div>
        </div>

        {/* Real-Time Search Bar Card */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 shadow-sm mb-6">
          <div className="relative">
            <Search className="w-5 h-5 text-indigo-600 dark:text-indigo-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-11 pr-10 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition-all font-medium"
              autoComplete="off"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                title="Clear search"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* REQUIREMENT: Removed Quick keywords. Clean Active Results Counter only */}
          <div className="flex items-center justify-between gap-3 mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400 font-medium">
            <div>
              {t.showingDocs} <strong className="text-slate-900 dark:text-white font-bold tabular-nums">{filteredDocs.length}</strong> {t.of}{' '}
              <span className="tabular-nums">{documents.length}</span> {t.documents}
            </div>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-indigo-600 dark:text-indigo-400 hover:underline text-xs font-semibold cursor-pointer"
              >
                {t.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Category & Folder Filter Controls */}
        <div className="space-y-3 mb-6">
          {/* Main Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200/80 dark:border-slate-700/80'
                  }`}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>

          {/* Drive Folders Pill Filter */}
          <div className="flex items-center gap-2 text-xs overflow-x-auto pb-1 scrollbar-none">
            <span className="text-slate-400 font-medium flex items-center gap-1 shrink-0">
              <Folder className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.driveFolders}</span>
            </span>
            <div className="flex items-center gap-1.5">
              {driveFolderPills.map((f) => {
                const isActive = selectedDriveFolder === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setSelectedDriveFolder(f.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-slate-950 font-bold shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Subject Filter Pills */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-medium flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>{t.subject}</span>
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
              {subjects.map((sub) => {
                const isActive = selectedSubject === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubject(sub)}
                    className={`px-2.5 py-1 rounded-lg transition-colors whitespace-nowrap text-xs ${
                      isActive
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold'
                        : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {sub === 'ALL' ? t.allSubjects : sub}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Empty State vs Document Grid */}
        {filteredDocs.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.noDocsTitle}</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto mb-4">
              {t.noDocsDesc}
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('ALL');
                  setSelectedDriveFolder('ALL');
                  setSelectedSubject('ALL');
                }}
                className="py-1.5 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
              >
                {t.resetFilters}
              </button>
              {onSyncDrive && (
                <button
                  onClick={onSyncDrive}
                  disabled={isSyncingDrive}
                  className="py-1.5 px-3.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                  <span>{t.syncGoogleDrive}</span>
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDocs.map((doc) => {
              const isOffline = offlineDocs.some((o) => o.id === doc.id);

              return (
                <div
                  key={doc.id}
                  className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/80 p-5 shadow-sm hover:shadow-md hover:border-indigo-400 dark:hover:border-indigo-500 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Unboxed Metadata */}
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2 font-medium">
                      <div className="flex items-center gap-1.5 truncate">
                        <span className="font-semibold text-indigo-600 dark:text-indigo-400">{doc.category}</span>
                        <span>·</span>
                        <span>{doc.subject}</span>
                        {doc.semester && (
                          <>
                            <span>·</span>
                            <span>{doc.semester}</span>
                          </>
                        )}
                      </div>
                      <span className="text-[11px] shrink-0">{doc.modifiedDate}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug mb-2">
                      {doc.title}
                    </h3>

                    {/* Hierarchy Path from Google Drive */}
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate mb-4 flex items-center gap-1">
                      <Folder className="w-3 h-3 text-amber-500 shrink-0" />
                      <span className="truncate">{doc.path}</span>
                    </p>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      <button
                        onClick={() => onPreviewDoc(doc)}
                        className="py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title={t.view}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{t.view}</span>
                      </button>

                      <button
                        onClick={() => onAskDocDoubt(doc)}
                        className="py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                        title="Ask Damaji Doubt Solver 2.O about this document"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{t.askAi}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      {/* Offline Save: In-browser local storage for zero-internet access */}
                      <button
                        onClick={() => onToggleSaveOffline(doc)}
                        className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                          isOffline
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-600'
                            : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                        }`}
                        title={
                          isOffline
                            ? (language === 'mr' ? 'ब्राउझरमध्ये सेव्ह आहे (ऑफलाईन पहा)' : 'Saved in Browser (Offline)')
                            : (language === 'mr' ? 'ब्राउझरमध्ये ऑफलाईन सेव्ह करा' : 'Save Offline in Browser')
                        }
                      >
                        {isOffline ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                      </button>

                      {/* Download button - Available for Admin or Students with 'Allow' status in Sheet */}
                      {isDownloadAllowed ? (
                        <button
                          onClick={() => onDownloadDoc(doc)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                          title={
                            language === 'mr'
                              ? 'मोबाईल किंवा संगणक स्टोरेजमध्ये डाऊनलोड करा'
                              : 'Download to Mobile / PC Storage'
                          }
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div
                          className="p-1.5 rounded-lg border border-transparent text-slate-400 cursor-not-allowed"
                          title={
                            language === 'mr'
                              ? 'डाऊनलोड प्रतिबंधित (फक्त पाहण्याची परवानगी)'
                              : t.downloadLocked
                          }
                        >
                          <Lock className="w-3.5 h-3.5 text-amber-500/80 dark:text-amber-400/80" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
