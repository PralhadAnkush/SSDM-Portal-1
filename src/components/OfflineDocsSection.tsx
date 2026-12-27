import React from 'react';
import { OfflineSavedDoc, StudyDoc } from '../types';
import { Bookmark, Eye, Trash2, BookOpen, ShieldCheck, WifiOff } from 'lucide-react';
import { AppLanguage } from '../utils/language';

interface OfflineDocsSectionProps {
  offlineDocs: OfflineSavedDoc[];
  allDocs: StudyDoc[];
  onPreviewDoc: (doc: StudyDoc) => void;
  onRemoveOffline: (id: string) => void;
  onScrollToCatalog: () => void;
  language?: AppLanguage;
}

export const OfflineDocsSection: React.FC<OfflineDocsSectionProps> = ({
  offlineDocs,
  allDocs,
  onPreviewDoc,
  onRemoveOffline,
  onScrollToCatalog,
  language = 'en',
}) => {
  return (
    <section className="py-12 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Security & Offline Sandbox Callout */}
        <div className="mb-6 p-4 rounded-2xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1">
            <strong className="block text-indigo-950 dark:text-indigo-200 font-bold">
              {language === 'mr'
                ? 'सुरक्षित इन-ब्राउझर ऑफलाईन साठवणूक (In-Browser Protected Sandbox)'
                : 'In-Browser Protected Sandboxed Storage'}
            </strong>
            <p>
              {language === 'mr'
                ? 'येथील सर्व दस्तऐवज थेट तुमच्या ब्राउझरच्या खाजगी डेटाबेसमध्ये (IndexedDB) सेव्ह झाले आहेत. ते मोबाईलच्या सामान्य फोल्डरमध्ये जात नाहीत आणि बाहेर कोणालाही शेअर किंवा लीक करता येत नाहीत. तुमचा डेटा/इंटरनेट पूर्णपणे बंद असला तरीही तुम्ही हे साहित्य कधीही उघडून वाचू शकता.'
                : 'These study documents are securely cached inside your browser\'s private sandbox (IndexedDB). They cannot be exported to phone folders or shared externally, and will load smoothly even when you have zero internet connection.'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-1">
              <Bookmark className="w-4 h-4" />
              <span>
                {language === 'mr' ? 'ऑफलाईन अभ्यास यादी' : 'Offline Study Reading List'}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {language === 'mr'
                ? `ऑफलाईन सेव्ह केलेले साहित्य (${offlineDocs.length})`
                : `Saved Offline Documents (${offlineDocs.length})`}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {language === 'mr'
                ? 'इंटरनेट नसतानाही थेट ब्राउझरमधून वाचण्यासाठी उपलब्ध.'
                : 'Available for immediate in-browser reading with zero internet.'}
            </p>
          </div>

          <button
            onClick={onScrollToCatalog}
            className="py-1.5 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{language === 'mr' ? 'सर्व साहित्य पहा' : 'Browse All Materials'}</span>
          </button>
        </div>

        {offlineDocs.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
            <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">
              {language === 'mr' ? 'अद्याप कोणतेही साहित्य ऑफलाईन सेव्ह केलेले नाही' : 'No offline documents saved yet'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto mb-4">
              {language === 'mr'
                ? 'कोणत्याही नोट्स किंवा सिलॅबस कार्डवरील बुकमार्क बटणावर क्लिक करून ते ऑफलाईन वाचनासाठी ब्राउझरमध्ये सेव्ह करा.'
                : 'Click the bookmark icon on any document card to download it into your browser for instant offline reading.'}
            </p>
            <button
              onClick={onScrollToCatalog}
              className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              {language === 'mr' ? 'अभ्यास साहित्य शोधा' : 'Explore Study Materials'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offlineDocs.map((item) => {
              const matchedStudyDoc = allDocs.find((d) => d.id === item.id) || {
                id: item.id,
                title: item.title,
                category: item.category,
                subject: item.subject,
                path: 'Offline Saved',
                modifiedDate: 'In-Browser Cache',
                fileExtension: 'pdf',
                downloadUrl: item.downloadUrl,
                previewUrl: item.previewUrl,
              };

              return (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 hover:border-indigo-400 dark:hover:border-indigo-500 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2 font-medium">
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {item.category} · {item.subject}
                      </span>
                      <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold px-1.5 py-0.5 rounded border border-emerald-300/60 dark:border-emerald-800 flex items-center gap-1">
                        <WifiOff className="w-3 h-3" />
                        <span>100% Offline Ready</span>
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug mb-3">
                      {item.title}
                    </h3>
                  </div>

                  <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onPreviewDoc(matchedStudyDoc)}
                      className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{language === 'mr' ? 'वाचा (Open)' : 'Open & Read'}</span>
                    </button>

                    <button
                      onClick={() => onRemoveOffline(item.id)}
                      className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      title={language === 'mr' ? 'ऑफलाईन मेमरीमधून काढा' : 'Remove from browser offline storage'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
