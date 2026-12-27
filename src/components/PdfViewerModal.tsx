import React, { useState, useEffect, useRef } from 'react';
import { StudyDoc, StudentRecord } from '../types';
import {
  X,
  Download,
  Sparkles,
  Bookmark,
  BookmarkCheck,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Lock,
  Expand,
  Search,
  ChevronUp,
  ChevronDown,
  FileText,
  Sliders,
  Hand
} from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { isUserAdmin } from '../data/students';
import { AppLanguage, TRANSLATIONS } from '../utils/language';
import { getOfflineDocBlob } from '../utils/offlineStorage';

interface SearchMatch {
  page: number;
  snippet: string;
  exactTerm: string;
  matchIndex: number;
}

interface PdfViewerModalProps {
  doc: StudyDoc | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser: StudentRecord | null;
  onAskDocDoubt: (doc: StudyDoc) => void;
  onDownloadDoc: (doc: StudyDoc) => void;
  isOffline: boolean;
  onToggleSaveOffline: (doc: StudyDoc) => void;
  language?: AppLanguage;
}

export const PdfViewerModal: React.FC<PdfViewerModalProps> = ({
  doc,
  isOpen,
  onClose,
  currentUser,
  onAskDocDoubt,
  onDownloadDoc,
  isOffline,
  onToggleSaveOffline,
  language = 'en',
}) => {
  const [zoom, setZoom] = useState<number>(100);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [securityNotice, setSecurityNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [viewerEngine, setViewerEngine] = useState<'drive' | 'docsViewer' | 'directStream'>('drive');
  const [offlineBlobUrl, setOfflineBlobUrl] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number | null>(null);

  // Finger Pinch-to-Zoom & Touch States
  const [touchMode, setTouchMode] = useState<'zoom' | 'scroll'>('zoom');
  const [isPinching, setIsPinching] = useState<boolean>(false);
  const [showPinchHint, setShowPinchHint] = useState<boolean>(true);

  // In-Doc Search States
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchMatches, setSearchMatches] = useState<SearchMatch[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState<number>(0);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showSearchDrawer, setShowSearchDrawer] = useState<boolean>(false);

  // Zoom preset dropdown
  const [showZoomMenu, setShowZoomMenu] = useState<boolean>(false);

  const viewerContainerRef = useRef<HTMLDivElement>(null);
  const mainScrollContainerRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const touchOverlayRef = useRef<HTMLDivElement>(null);

  const currentZoomRef = useRef<number>(zoom);
  currentZoomRef.current = zoom;
  const lastTapRef = useRef<number>(0);
  const gestureRef = useRef<{
    initialDist: number;
    startZoom: number;
    lastX: number;
    lastY: number;
  }>({ initialDist: 0, startZoom: 100, lastX: 0, lastY: 0 });

  const isAdmin = isUserAdmin(currentUser);
  const isDownloadAllowed = Boolean(
    isAdmin ||
    currentUser?.status === 'Allow' ||
    (currentUser as any)?.download === 'Allow' ||
    (currentUser as any)?.downloadAllowed === 'Allow' ||
    (currentUser as any)?.downloadAllowed === true
  );
  const t = TRANSLATIONS[language];

  // Check for offline cached binary in IndexedDB
  useEffect(() => {
    let activeBlobUrl: string | null = null;
    if (isOpen && doc?.id) {
      getOfflineDocBlob(doc.id).then((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          activeBlobUrl = url;
          setOfflineBlobUrl(url);
          setIsLoading(false);
        } else {
          setOfflineBlobUrl(null);
        }
      });
    } else {
      setOfflineBlobUrl(null);
    }

    return () => {
      if (activeBlobUrl) {
        URL.revokeObjectURL(activeBlobUrl);
      }
    };
  }, [isOpen, doc?.id]);

  // Reset zoom, active page, search & loading watchdog when doc opens or changes
  useEffect(() => {
    if (isOpen) {
      setZoom(100);
      setActivePage(1);
      setSecurityNotice(null);
      setIsLoading(true);
      setSearchQuery('');
      setSearchMatches([]);
      setCurrentMatchIndex(0);
      setIsSearchOpen(false);
      setShowSearchDrawer(false);
      setShowZoomMenu(false);
      setTouchMode('zoom');
      setIsPinching(false);
      setShowPinchHint(true);

      // Fetch document page count & cache text on server
      if (doc?.id) {
        fetch(`/api/document-search?id=${doc.id}&q=`)
          .then((r) => r.json())
          .then((data) => {
            if (data && typeof data.totalPages === 'number') {
              setTotalPages(data.totalPages);
            }
          })
          .catch(() => {});
      }

      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 3500);
      const hintTimer = setTimeout(() => {
        setShowPinchHint(false);
      }, 4500);
      return () => {
        clearTimeout(timer);
        clearTimeout(hintTimer);
      };
    }
  }, [isOpen, doc?.id, viewerEngine]);

  // Debounced In-Doc Search Query
  useEffect(() => {
    const q = searchQuery.trim();
    if (!doc?.id || !q) {
      setSearchMatches([]);
      setCurrentMatchIndex(0);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/document-search?id=${doc.id}&q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.status === 'success' && Array.isArray(data.matches)) {
            setSearchMatches(data.matches);
            setCurrentMatchIndex(data.matches.length > 0 ? 0 : -1);
            if (data.matches.length > 0) {
              setActivePage(data.matches[0].page);
            }
          }
        }
      } catch (err) {
        console.warn('In-doc search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => clearTimeout(timer);
  }, [searchQuery, doc?.id]);

  // Keyboard Shortcuts: Zoom, Search (Ctrl+F), Esc
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent Print (Ctrl+P / Cmd+P)
      if ((e.ctrlKey || e.metaKey) && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault();
        setSecurityNotice('Printing is restricted to protect academic materials.');
        setTimeout(() => setSecurityNotice(null), 3500);
        return;
      }

      // Prevent Save (Ctrl+S / Cmd+S)
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        setSecurityNotice('Direct sharing and file saving are restricted.');
        setTimeout(() => setSecurityNotice(null), 3500);
        return;
      }

      // In-Doc Search: Ctrl+F or Cmd+F
      if ((e.ctrlKey || e.metaKey) && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        setIsSearchOpen(true);
        setShowSearchDrawer(true);
        setTimeout(() => searchInputRef.current?.focus(), 50);
        return;
      }

      // Zoom In (+ / =)
      if ((e.ctrlKey || e.metaKey) && (e.key === '=' || e.key === '+')) {
        e.preventDefault();
        handleZoomIn();
        return;
      }

      // Zoom Out (-)
      if ((e.ctrlKey || e.metaKey) && e.key === '-') {
        e.preventDefault();
        handleZoomOut();
        return;
      }

      // Reset Zoom (0)
      if ((e.ctrlKey || e.metaKey) && e.key === '0') {
        e.preventDefault();
        handleResetZoom();
        return;
      }

      // Close Search on Escape (if search open), else Close Viewer
      if (e.key === 'Escape') {
        if (showSearchDrawer) {
          setShowSearchDrawer(false);
        } else if (isSearchOpen) {
          setIsSearchOpen(false);
        } else if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, zoom, isSearchOpen, showSearchDrawer]);

  // Smooth Mouse Wheel Zoom (Ctrl + Wheel)
  useEffect(() => {
    const container = mainScrollContainerRef.current;
    if (!container || !isOpen) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        if (e.deltaY < 0) {
          setZoom((prev) => Math.min(prev + 15, 300));
        } else {
          setZoom((prev) => Math.max(prev - 15, 50));
        }
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [isOpen]);

  // Touch Gesture Handler on Document Overlay (2-finger Pinch Zoom, 1-finger Pan, Double-tap)
  useEffect(() => {
    const overlay = touchOverlayRef.current;
    if (!overlay || !isOpen || touchMode !== 'zoom') return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        gestureRef.current.initialDist = dist || 1;
        gestureRef.current.startZoom = currentZoomRef.current;
        setIsPinching(true);
        setShowPinchHint(false);
        try {
          if (navigator.vibrate) navigator.vibrate(10);
        } catch (_) {}
      } else if (e.touches.length === 1) {
        const t0 = e.touches[0];
        gestureRef.current.lastX = t0.clientX;
        gestureRef.current.lastY = t0.clientY;

        // Double-tap to zoom in to 160% or reset to 100%
        const now = Date.now();
        if (now - lastTapRef.current < 320) {
          e.preventDefault();
          if (currentZoomRef.current === 100) {
            setZoom(160);
          } else {
            setZoom(100);
          }
          try {
            if (navigator.vibrate) navigator.vibrate(15);
          } catch (_) {}
          lastTapRef.current = 0;
          return;
        }
        lastTapRef.current = now;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && gestureRef.current.initialDist > 0) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const ratio = dist / gestureRef.current.initialDist;
        const targetZoom = Math.round(Math.max(50, Math.min(300, gestureRef.current.startZoom * ratio)));
        setZoom(targetZoom);
      } else if (e.touches.length === 1 && !isPinching) {
        const t0 = e.touches[0];
        const deltaX = gestureRef.current.lastX - t0.clientX;
        const deltaY = gestureRef.current.lastY - t0.clientY;
        gestureRef.current.lastX = t0.clientX;
        gestureRef.current.lastY = t0.clientY;

        if (mainScrollContainerRef.current) {
          mainScrollContainerRef.current.scrollLeft += deltaX;
          mainScrollContainerRef.current.scrollTop += deltaY;
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        setIsPinching(false);
        gestureRef.current.initialDist = 0;
      }
    };

    overlay.addEventListener('touchstart', onTouchStart, { passive: false });
    overlay.addEventListener('touchmove', onTouchMove, { passive: false });
    overlay.addEventListener('touchend', onTouchEnd, { passive: false });
    overlay.addEventListener('touchcancel', onTouchEnd, { passive: false });

    return () => {
      overlay.removeEventListener('touchstart', onTouchStart);
      overlay.removeEventListener('touchmove', onTouchMove);
      overlay.removeEventListener('touchend', onTouchEnd);
      overlay.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [isOpen, touchMode]);

  // Global Two-Finger Pinch Listener everywhere inside the modal container
  useEffect(() => {
    const viewer = viewerContainerRef.current;
    if (!viewer || !isOpen) return;

    let globalDist = 0;
    let globalStartZoom = 100;

    const onGlobalTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        globalDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        globalStartZoom = currentZoomRef.current;
        setIsPinching(true);
        setShowPinchHint(false);
      }
    };

    const onGlobalTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && globalDist > 0) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        const ratio = dist / globalDist;
        const targetZoom = Math.round(Math.max(50, Math.min(300, globalStartZoom * ratio)));
        setZoom(targetZoom);
      }
    };

    const onGlobalTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        setIsPinching(false);
        globalDist = 0;
      }
    };

    viewer.addEventListener('touchstart', onGlobalTouchStart, { passive: true });
    viewer.addEventListener('touchmove', onGlobalTouchMove, { passive: false });
    viewer.addEventListener('touchend', onGlobalTouchEnd, { passive: true });
    viewer.addEventListener('touchcancel', onGlobalTouchEnd, { passive: true });

    return () => {
      viewer.removeEventListener('touchstart', onGlobalTouchStart);
      viewer.removeEventListener('touchmove', onGlobalTouchMove);
      viewer.removeEventListener('touchend', onGlobalTouchEnd);
      viewer.removeEventListener('touchcancel', onGlobalTouchEnd);
    };
  }, [isOpen]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  if (!isOpen || !doc) return null;

  // Zoom actions
  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 20, 260));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 20, 50));
  };

  const handleResetZoom = () => {
    setZoom(100);
    setShowZoomMenu(false);
  };

  const handleFitWidth = () => {
    setZoom(125);
    setShowZoomMenu(false);
  };

  const handleSetZoomPreset = (val: number) => {
    setZoom(val);
    setShowZoomMenu(false);
  };

  // Search navigation actions
  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    const nextIdx = (currentMatchIndex + 1) % searchMatches.length;
    setCurrentMatchIndex(nextIdx);
    setActivePage(searchMatches[nextIdx].page);
  };

  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    const prevIdx = (currentMatchIndex - 1 + searchMatches.length) % searchMatches.length;
    setCurrentMatchIndex(prevIdx);
    setActivePage(searchMatches[prevIdx].page);
  };

  const handleSelectMatch = (match: SearchMatch, idx: number) => {
    setCurrentMatchIndex(idx);
    setActivePage(match.page);
  };

  const toggleNativeFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        viewerContainerRef.current?.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    } catch {
      setIsFullscreen(!isFullscreen);
    }
  };

  // Construct iframe URL with optional activePage hash for direct page navigation
  const pageHash = activePage > 1 ? `#page=${activePage}` : '';
  const viewerIframeUrl = offlineBlobUrl
    ? `${offlineBlobUrl}${pageHash}`
    : viewerEngine === 'directStream'
      ? `/api/document-blob/${doc.id}${pageHash}`
      : viewerEngine === 'docsViewer'
        ? `https://docs.google.com/viewer?srcid=${doc.id}&pid=explorer&efh=false&a=v&chrome=false&embedded=true${pageHash}`
        : `https://drive.google.com/file/d/${doc.id}/preview${pageHash}`;

  const currentMatch = searchMatches[currentMatchIndex];

  return (
    <div
      ref={viewerContainerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="fixed inset-0 z-50 flex flex-col bg-slate-950 text-white w-screen h-screen overflow-hidden select-none"
    >
      {/* Top Navigation Bar: Full page reader controls */}
      <header className="h-14 sm:h-16 px-3 sm:px-6 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2 sm:gap-3 shrink-0 backdrop-blur z-30">
        {/* Left: Document Info */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <img
            src={ssdmCollegeLogo}
            alt="SSDM Emblem"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full object-cover shrink-0 ring-1 ring-indigo-500/40 hidden sm:block bg-white"
          />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-slate-400 font-medium truncate">
              <span className="font-semibold text-indigo-400 shrink-0">{doc.category}</span>
              <span className="text-slate-600">·</span>
              <span className="truncate">{doc.subject}</span>
              {doc.semester && (
                <>
                  <span className="text-slate-600">·</span>
                  <span className="text-slate-400 shrink-0">{doc.semester}</span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm md:text-base font-bold text-white truncate max-w-[130px] sm:max-w-xs md:max-w-md lg:max-w-xl" title={doc.title}>
                {doc.title}
              </h2>
              {totalPages && (
                <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700 hidden sm:inline-block shrink-0">
                  {totalPages} {t.pageLabel}s
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: In-Doc Search & Smooth Zoom Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* In-Doc Search Trigger or Inline Search Box */}
          {!isSearchOpen ? (
            <button
              onClick={() => {
                setIsSearchOpen(true);
                setShowSearchDrawer(true);
                setTimeout(() => searchInputRef.current?.focus(), 50);
              }}
              className="flex items-center gap-1.5 py-1.5 px-2.5 sm:px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
              title="Search keywords inside this document (Ctrl + F)"
            >
              <Search className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline">{t.searchInDoc}</span>
              <span className="hidden lg:inline text-[10px] text-slate-400 bg-slate-900 px-1 py-0.2 rounded font-mono">
                Ctrl+F
              </span>
            </button>
          ) : (
            <div className="flex items-center bg-slate-800 rounded-xl border border-indigo-500/60 p-1 shadow-lg gap-1 animate-in fade-in zoom-in-95 duration-150">
              <Search className="w-3.5 h-3.5 text-indigo-400 ml-1.5 shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDrawer(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (e.shiftKey) handlePrevMatch();
                    else handleNextMatch();
                  }
                }}
                placeholder={t.searchInDoc}
                className="bg-transparent border-none text-xs text-white placeholder-slate-400 focus:outline-none w-28 sm:w-44 md:w-56 font-medium"
              />

              {/* Match Counter Badge */}
              {isSearching ? (
                <div className="w-3 h-3 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin shrink-0 mx-1" />
              ) : searchQuery.trim() ? (
                <span
                  onClick={() => setShowSearchDrawer(!showSearchDrawer)}
                  className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded cursor-pointer shrink-0 transition-colors ${
                    searchMatches.length > 0
                      ? 'bg-indigo-900/80 text-indigo-300 hover:bg-indigo-800'
                      : 'bg-red-950/80 text-red-300'
                  }`}
                  title="Click to toggle matching results list"
                >
                  {searchMatches.length > 0
                    ? `${currentMatchIndex + 1}/${searchMatches.length}`
                    : '0'}
                </span>
              ) : null}

              {/* Prev / Next Match Buttons */}
              {searchMatches.length > 0 && (
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    onClick={handlePrevMatch}
                    className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                    title={t.prevMatch}
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleNextMatch}
                    className="p-1 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                    title={t.nextMatch}
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Close Search */}
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                  setSearchMatches([]);
                  setShowSearchDrawer(false);
                }}
                className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
                title="Close Search (Esc)"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Smooth Zoom Controls */}
          <div className="flex items-center bg-slate-800/90 rounded-xl p-1 border border-slate-700/80 shadow-inner">
            <button
              onClick={handleZoomOut}
              disabled={zoom <= 50}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/80 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              title={t.zoomOut}
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>

            {/* Interactive Zoom Percentage with Quick Presets Dropdown */}
            <div className="relative">
              <span
                onClick={() => setShowZoomMenu(!showZoomMenu)}
                className="px-2 py-0.5 text-xs font-mono font-bold text-slate-200 cursor-pointer hover:text-indigo-300 min-w-[48px] text-center inline-block rounded hover:bg-slate-700/60 transition-colors"
                title="Click for Zoom Presets"
              >
                {zoom}%
              </span>

              {/* Quick Zoom Presets Menu */}
              {showZoomMenu && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-32 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1.5 z-40 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-2.5 py-1 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    {t.smoothZoom}
                  </div>
                  {[60, 75, 100, 125, 150, 175, 200, 250].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleSetZoomPreset(preset)}
                      className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer ${
                        zoom === preset ? 'text-indigo-400 font-extrabold bg-slate-800/60' : 'text-slate-300'
                      }`}
                    >
                      <span>{preset}%</span>
                      {preset === 100 && <span className="text-[10px] text-slate-500 font-normal">Default</span>}
                      {preset === 125 && <span className="text-[10px] text-slate-500 font-normal">Fit</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleZoomIn}
              disabled={zoom >= 260}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700/80 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
              title={t.zoomIn}
              aria-label="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>

            <div className="w-[1px] h-4 bg-slate-700 mx-1 hidden sm:block" />

            <button
              onClick={handleFitWidth}
              className={`hidden sm:flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                zoom === 125 ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
              title={t.fitWidth}
            >
              <Expand className="w-3.5 h-3.5" />
              <span className="text-[11px]">{t.fitWidth}</span>
            </button>

            <button
              onClick={handleResetZoom}
              className={`hidden sm:flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                zoom === 100 ? 'bg-slate-700 text-indigo-300' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }`}
              title={t.resetZoom}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="text-[11px]">100%</span>
            </button>
          </div>
        </div>

        {/* Right: Actions (Viewer Engine, AI Doubt, Download, Fullscreen, Close) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Engine Switcher */}
          <div className="hidden lg:flex items-center">
            <button
              type="button"
              onClick={() => {
                setIsLoading(true);
                setViewerEngine((prev) => (prev === 'drive' ? 'docsViewer' : prev === 'docsViewer' ? 'directStream' : 'drive'));
              }}
              className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/60 border border-indigo-500/40 text-indigo-200 text-xs font-semibold transition-all cursor-pointer"
              title={language === 'en' ? 'Click to switch viewer (Drive / Docs / Direct PDF Stream)' : 'व्ह्यूअर बदला (ड्राईव्ह / डॉक्स / थेट पीडीएफ)'}
            >
              <RotateCcw className="w-3.5 h-3.5 text-indigo-300" />
              <span>{viewerEngine === 'drive' ? t.engineDrive : viewerEngine === 'docsViewer' ? t.engineDocs : (language === 'mr' ? 'थेट पीडीएफ' : 'Direct PDF')}</span>
            </button>
          </div>

          {/* Ask AI Doubt */}
          <button
            onClick={() => onAskDocDoubt(doc)}
            className="py-1.5 px-2.5 sm:px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
            title="Ask Damaji Doubt Solver 2.O"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Ask AI</span>
          </button>

          {/* Offline Bookmark */}
          <button
            onClick={() => onToggleSaveOffline(doc)}
            className={`p-1.5 sm:p-2 rounded-lg border transition-colors cursor-pointer ${
              isOffline
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400'
                : 'border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700'
            }`}
            title={isOffline ? t.savedOffline : t.saveOffline}
          >
            {isOffline ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          </button>

          {/* Download button - Available for Admin or Students with 'Allow' status */}
          {isDownloadAllowed ? (
            <button
              onClick={() => onDownloadDoc(doc)}
              className="flex items-center gap-1.5 py-1.5 px-2.5 sm:px-3 rounded-lg border border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-indigo-600 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              title={language === 'mr' ? 'मोबाईल / संगणक स्टोरेजमध्ये डाऊनलोड करा' : 'Download PDF to Device Storage'}
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{language === 'mr' ? 'डाऊनलोड' : 'Download'}</span>
            </button>
          ) : (
            <div
              className="hidden sm:flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400 text-xs font-semibold select-none cursor-not-allowed"
              title={language === 'mr' ? 'डाऊनलोड प्रतिबंधित (फक्त पाहण्याची परवानगी)' : t.downloadLocked}
            >
              <Lock className="w-3.5 h-3.5 text-amber-500" />
              <span>{language === 'mr' ? 'लॉक' : t.downloadLocked}</span>
            </div>
          )}

          {/* Fullscreen Expand / Contract */}
          <button
            onClick={toggleNativeFullscreen}
            className="p-1.5 sm:p-2 rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
            title={isFullscreen ? "Exit Fullscreen" : "Full Screen Mode"}
            aria-label="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Close Viewer */}
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-red-950/60 hover:text-red-300 border border-slate-700 transition-colors ml-0.5 cursor-pointer"
            title="Close document viewer (Esc)"
            aria-label="Close"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </header>

      {/* Security Banner / Notice */}
      {securityNotice && (
        <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-200 px-4 py-2 text-xs flex items-center justify-center gap-2 animate-in fade-in slide-in-from-top-1 z-20">
          <Lock className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{securityNotice}</span>
        </div>
      )}

      {/* IN-DOC SEARCH RESULTS DRAWER / POPOVER */}
      {showSearchDrawer && searchQuery.trim() && (
        <div className="bg-slate-900/95 border-b border-slate-800 p-3 sm:px-6 z-25 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-2 duration-150">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs">
              <Search className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-bold text-white">
                {isSearching
                  ? t.searchingDoc
                  : searchMatches.length > 0
                    ? `${searchMatches.length} ${t.matchesFound} for "${searchQuery}"`
                    : `${t.noMatchesFound} for "${searchQuery}"`}
              </span>
              {searchMatches.length > 0 && (
                <span className="text-[11px] text-slate-400">
                  (Showing {currentMatchIndex + 1} of {searchMatches.length})
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAskDocDoubt({ ...doc, title: `${doc.title} (Topic: ${searchQuery})` })}
                className="py-1 px-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>Ask AI about &ldquo;{searchQuery}&rdquo;</span>
              </button>
              <button
                type="button"
                onClick={() => setShowSearchDrawer(false)}
                className="p-1 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
                title="Minimize search results"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Snippets Horizontal / Vertical scroll list */}
          {searchMatches.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
              {searchMatches.map((m, idx) => {
                const isSelected = idx === currentMatchIndex;
                return (
                  <button
                    key={`${m.page}-${idx}`}
                    type="button"
                    onClick={() => handleSelectMatch(m, idx)}
                    className={`flex-shrink-0 text-left p-2 rounded-xl border text-xs max-w-xs transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-950/80 border-indigo-500 text-white ring-2 ring-indigo-500/30'
                        : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {t.pageLabel} {m.page}
                      </span>
                      <span className="text-[10px] text-slate-400">#{idx + 1}</span>
                    </div>
                    <p className="line-clamp-2 text-[11px] leading-snug">
                      {m.snippet}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Full-Page Canvas Area with Smooth Zooming and Scrolling */}
      <main
        ref={mainScrollContainerRef}
        className="flex-1 overflow-auto bg-slate-950 relative flex justify-center items-start p-1 sm:p-4 select-none focus:outline-none"
        style={{ WebkitOverflowScrolling: 'touch' }}
      >
        {/* Outer scroll sizer for zoom > 100% */}
        <div
          className="flex justify-center transition-all duration-150 ease-out min-h-full"
          style={{
            width: zoom > 100 ? `${zoom}%` : '100%',
            minWidth: zoom > 100 ? `${zoom}%` : '100%',
            paddingBottom: zoom > 100 ? `${Math.round((zoom - 100) * 8)}px` : '16px',
          }}
        >
          {/* Scaled Document Canvas with Smooth Transform Scale */}
          <div
            style={{
              width: '100%',
              maxWidth: zoom <= 100 ? '1100px' : `${Math.round(1100 * (zoom / 100))}px`,
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: isPinching ? 'none' : 'transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
            className="relative flex flex-col justify-start items-center bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-800 w-full"
            onContextMenu={(e) => {
              e.preventDefault();
              setSecurityNotice('Right-click context menu is disabled for document security.');
              setTimeout(() => setSecurityNotice(null), 3500);
            }}
          >
            {/* 
              Top overlay shield to protect Google Drive popout/download buttons
            */}
            <div
              className="absolute top-0 left-0 right-0 h-13 z-30 pointer-events-auto bg-slate-900 border-b border-slate-800 flex items-center justify-between px-3 select-none shadow-md backdrop-blur-sm"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setSecurityNotice('SSDM Security: External opening & unauthorized downloading are protected.');
                setTimeout(() => setSecurityNotice(null), 3500);
              }}
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-700/80 text-[11px] font-semibold text-slate-300">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>SSDM Protected Reader</span>
                </div>
                <span className="text-xs text-slate-400 hidden md:inline truncate max-w-xs font-medium">
                  {doc.title}
                </span>
                {activePage > 1 && (
                  <span className="text-[11px] bg-indigo-900/80 text-indigo-200 border border-indigo-700/60 px-2 py-0.5 rounded-full font-bold">
                    {t.pageLabel} {activePage}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {offlineBlobUrl ? (
                  <div className="flex items-center gap-1.5 py-0.5 px-2.5 rounded-lg bg-emerald-950 border border-emerald-500/60 text-[11px] font-bold text-emerald-300">
                    <Bookmark className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>In-Browser Offline Mode (No Internet Needed)</span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsLoading(true);
                      setViewerEngine((prev) => (prev === 'drive' ? 'docsViewer' : 'drive'));
                    }}
                    className="py-0.5 px-2 rounded bg-indigo-900/80 hover:bg-indigo-700 text-indigo-200 border border-indigo-500/50 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    title={t.takingLong}
                  >
                    <RotateCcw className="w-3 h-3 text-indigo-300" />
                    <span>Switch Engine ({viewerEngine === 'drive' ? 'Docs' : 'Drive'})</span>
                  </button>
                )}

                <div className="hidden sm:flex items-center gap-1.5 py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-700/80 text-[11px] font-semibold text-amber-300">
                  <Lock className="w-3.5 h-3.5 text-amber-400" />
                  <span>Protected</span>
                </div>
              </div>
            </div>

            {/* Extra reinforced top-right corner shield */}
            <div
              className="absolute top-0 right-0 w-36 h-14 z-40 bg-slate-900 pointer-events-auto cursor-not-allowed select-none flex items-center justify-end px-3 border-b border-l border-slate-800"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setSecurityNotice('Pop-out and external download options are disabled.');
                setTimeout(() => setSecurityNotice(null), 3500);
              }}
            >
              <div className="flex items-center gap-1.5 py-1 px-2 rounded bg-slate-950/90 text-[10px] text-slate-400 font-semibold border border-slate-700">
                <Lock className="w-3 h-3 text-red-400" />
                <span>Protected</span>
              </div>
            </div>

            {/* Loading Indicator */}
            {isLoading && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/90 text-slate-300 gap-3">
                <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-xs font-semibold">{t.loadingDoc}</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsLoading(false);
                    setViewerEngine((prev) => (prev === 'drive' ? 'docsViewer' : 'drive'));
                  }}
                  className="mt-2 py-1 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  {t.takingLong}
                </button>
              </div>
            )}

            {/* Document Iframe Container */}
            <div className="w-full h-full min-h-[calc(100vh-80px)] overflow-hidden relative bg-white">
              <iframe
                key={`${doc.id}-${offlineBlobUrl ? 'offline-blob' : viewerEngine}-${activePage}`}
                src={viewerIframeUrl}
                title={doc.title}
                onLoad={() => setIsLoading(false)}
                onError={() => {
                  setIsLoading(false);
                  if (viewerEngine === 'drive' && !offlineBlobUrl) {
                    setViewerEngine('docsViewer');
                  }
                }}
                referrerPolicy="no-referrer"
                loading="eager"
                style={{
                  height: '100%',
                  width: '100%',
                  minHeight: 'calc(100vh - 80px)',
                }}
                className="w-full border-0 bg-white"
                allow="autoplay; encrypted-media; fullscreen"
              />

              {/* Touch Gesture Layer: Captures two-finger pinch to zoom, one-finger pan, and double-tap */}
              {touchMode === 'zoom' && (
                <div
                  ref={touchOverlayRef}
                  className="absolute inset-0 z-20 touch-none cursor-grab active:cursor-grabbing select-none"
                  style={{ touchAction: 'none' }}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Live Pinch HUD Indicator appearing right when 2 fingers pinch */}
      {isPinching && (
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none flex flex-col items-center justify-center px-6 py-4 bg-slate-900/95 border-2 border-indigo-500 rounded-3xl shadow-2xl backdrop-blur-xl animate-in zoom-in-95 duration-100">
          <div className="flex items-center gap-2 mb-1">
            <Hand className="w-6 h-6 text-indigo-400 animate-pulse" />
            <span className="text-3xl font-extrabold text-white font-mono tracking-tight">{zoom}%</span>
          </div>
          <span className="text-xs text-indigo-300 font-bold uppercase tracking-wider">
            {language === 'mr' ? '२ बोटांनी पिंच झूम' : 'Two-Finger Pinch Zoom'}
          </span>
          <div className="w-36 h-2 bg-slate-800 rounded-full mt-3 overflow-hidden border border-slate-700">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400"
              style={{ width: `${Math.min(100, Math.max(0, ((zoom - 50) / 250) * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Friendly Pinch Hint on mobile when first opened */}
      {showPinchHint && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-40 bg-indigo-950/95 border border-indigo-500/80 text-white px-4 py-2 rounded-2xl shadow-2xl backdrop-blur-md flex items-center gap-2.5 animate-in slide-in-from-top-3 duration-200 max-w-[92vw] text-xs">
          <Hand className="w-4 h-4 text-indigo-400 shrink-0" />
          <span className="font-medium">
            {language === 'mr'
              ? '👌 २ बोटांनी स्क्रीनवर पिंच करा (Pinch to Zoom) किंवा खालील स्लायडरने झूम करा'
              : '👌 Pinch with 2 fingers to zoom or use the slider below'}
          </span>
          <button
            onClick={() => setShowPinchHint(false)}
            className="p-1 text-slate-400 hover:text-white rounded ml-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Floating Finger Zoom & Slider Bar at bottom */}
      <div className="fixed bottom-9 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 bg-slate-900/95 border border-slate-700/90 rounded-2xl shadow-2xl backdrop-blur-lg max-w-[95vw]">
        {/* Zoom Out Button */}
        <button
          onClick={handleZoomOut}
          disabled={zoom <= 50}
          className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
          title={t.zoomOut}
          aria-label="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>

        {/* Tactile Finger Zoom Slider - slide with single finger! */}
        <div className="flex items-center gap-1.5 px-1">
          <input
            type="range"
            min="50"
            max="300"
            step="5"
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-20 sm:w-28 accent-indigo-500 cursor-pointer h-1.5 sm:h-2 bg-slate-700 rounded-lg"
            title="Slide finger to zoom"
            aria-label="Zoom slider"
          />
          <span
            onClick={handleResetZoom}
            className="px-1 text-xs font-mono font-bold text-slate-200 cursor-pointer hover:text-indigo-400 select-none text-center min-w-[42px]"
            title={t.resetZoom}
          >
            {zoom}%
          </span>
        </div>

        {/* Zoom In Button */}
        <button
          onClick={handleZoomIn}
          disabled={zoom >= 300}
          className="p-1.5 sm:p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
          title={t.zoomIn}
          aria-label="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="w-[1px] h-4 bg-slate-700 mx-0.5" />

        {/* Finger Zoom Mode vs Page Scroll Mode Switcher */}
        <button
          onClick={() => setTouchMode((prev) => (prev === 'zoom' ? 'scroll' : 'zoom'))}
          className={`flex items-center gap-1.5 py-1 px-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            touchMode === 'zoom'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700'
          }`}
          title={touchMode === 'zoom' ? 'Switch to direct page scrolling' : 'Switch to 2-finger pinch zoom & pan'}
        >
          <Hand className="w-3.5 h-3.5" />
          <span className="text-[11px] sm:text-xs">
            {touchMode === 'zoom' ? t.fingerZoomActive : t.readMode}
          </span>
        </button>

        {/* Reset 100% button */}
        <button
          onClick={handleResetZoom}
          className="hidden md:flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors cursor-pointer"
          title={t.resetZoom}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="text-[11px]">100%</span>
        </button>
      </div>

      {/* Bottom Mini Security & Status Bar */}
      <footer className="h-7 px-4 bg-slate-900 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-center gap-2">
          <img
            src={ssdmCollegeLogo}
            alt="SSDM"
            referrerPolicy="no-referrer"
            className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
          />
          <Lock className="w-3 h-3 text-emerald-400" />
          <span>SSDM Secure Student Reader · B.Sc Study Portal</span>
        </div>
        <div className="flex items-center gap-3">
          {activePage > 1 && (
            <>
              <span className="text-indigo-400 font-semibold">{t.pageLabel} {activePage}</span>
              <span className="text-slate-600">|</span>
            </>
          )}
          <span className="text-slate-400">Zoom: {zoom}%</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Sharing Disabled</span>
        </div>
      </footer>
    </div>
  );
};
