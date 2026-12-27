import React, { useState, useEffect } from 'react';
import { StudentRecord, StudyDoc, OfflineSavedDoc } from './types';
import { INITIAL_STUDENTS, getClientDeviceToken, isUserAdmin } from './data/students';
import { STUDY_DOCUMENTS } from './data/documents';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Catalog } from './components/Catalog';
import { LoginGateway } from './components/LoginGateway';
import { PdfViewerModal } from './components/PdfViewerModal';
import { DoubtSolverWidget } from './components/DoubtSolverWidget';
import { AdminPanel } from './components/AdminPanel';
import { LoginModal } from './components/LoginModal';
import { StudentProfileModal } from './components/StudentProfileModal';
import { OfflineDocsSection } from './components/OfflineDocsSection';
import { UploadDocModal } from './components/UploadDocModal';
import { UploadStudentsCsvModal } from './components/UploadStudentsCsvModal';
import { CheckCircle2, AlertCircle, Info, ShieldAlert, WifiOff } from 'lucide-react';
import ssdmCollegeLogo from './assets/logo';
import { AppLanguage } from './utils/language';
import { downloadAndSaveOfflineDoc, deleteOfflineDoc, formatBytes } from './utils/offlineStorage';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  // Theme state
  const [isDark, setIsDark] = useState(() => {
    return localStorage.getItem('ssdm_theme') === 'dark';
  });

  // Dynamic documents state (merging STUDY_DOCUMENTS with Admin-Uploaded Custom Documents)
  const [documents, setDocuments] = useState<StudyDoc[]>(() => {
    try {
      const saved = localStorage.getItem('ssdm_custom_documents');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const customIds = new Set(parsed.map((d: StudyDoc) => d.id));
          return [...parsed, ...STUDY_DOCUMENTS.filter((d) => !customIds.has(d.id))];
        }
      }
    } catch {}
    return STUDY_DOCUMENTS;
  });

  // Students & Auth: initialize with INITIAL_STUDENTS, then sync live with Google Apps Script
  const [students, setStudents] = useState<StudentRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ssdm_students_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: StudentRecord) => {
            const hasAdmin = isUserAdmin(s);
            return {
              ...s,
              role: hasAdmin ? 'Editor' : (s.role || 'User'),
              admin: hasAdmin ? 'Yes' : 'No',
            };
          });
        }
      }
      return INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  const [currentUser, setCurrentUser] = useState<StudentRecord | null>(() => {
    try {
      const saved = localStorage.getItem('ssdm_web_session');
      if (saved) {
        const parsed = JSON.parse(saved);
        // If mode is Unlimited, never expire; if Limited, check timestamp
        const mode = parsed.sessionMode || parsed.user?.sessionMode || 'Unlimited';
        if (mode === 'Unlimited' || (parsed.expiresAt && parsed.expiresAt > Date.now())) {
          const user = parsed.user;
          if (user) {
            const hasAdmin = isUserAdmin(user);
            return {
              ...user,
              role: hasAdmin ? 'Editor' : (user.role || 'User'),
              admin: hasAdmin ? 'Yes' : 'No',
            };
          }
        }
      }
    } catch {
      // ignore
    }
    return null;
  });

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'materials' | 'offline' | 'admin'>('materials');

  // Modals & Drawers
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<StudyDoc | null>(null);
  const [isBotOpen, setIsBotOpen] = useState(false);
  const [activeBotDoc, setActiveBotDoc] = useState<StudyDoc | null>(null);
  const [isUploadDocOpen, setIsUploadDocOpen] = useState(false);
  const [isUploadCsvOpen, setIsUploadCsvOpen] = useState(false);

  // Offline Docs
  const [offlineDocs, setOfflineDocs] = useState<OfflineSavedDoc[]>(() => {
    try {
      const saved = localStorage.getItem('ssdm_offline_docs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Live Sheet Syncing
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);

  // Terminated session message modal state
  const [sessionTerminatedMsg, setSessionTerminatedMsg] = useState<string>('');

  // Language preference state (Default: 'en', Toggle: 'mr')
  const [language, setLanguage] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('ssdm_app_language');
      if (saved === 'en' || saved === 'mr') return saved;
    } catch {}
    return 'en';
  });

  const handleToggleLanguage = () => {
    setLanguage((prev) => {
      const next: AppLanguage = prev === 'en' ? 'mr' : 'en';
      try {
        localStorage.setItem('ssdm_app_language', next);
      } catch {}
      return next;
    });
  };

  // Online / Offline network awareness
  const [isOnline, setIsOnline] = useState<boolean>(() => typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast(language === 'mr' ? 'इंटरनेट कनेक्शन पूर्ववत झाले.' : 'Internet connection restored.', 'info');
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast(language === 'mr' ? 'इंटरनेट बंद आहे. इन-ब्राउझर सेव्ह केलेल्या फाइल्स ऑफलाइन वाचू शकता.' : 'Offline mode active. You can read in-browser saved materials.', 'info');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [language]);

  // Toast feedback
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Strict Admin rights check
  const isAdmin = isUserAdmin(currentUser);

  // Redirect non-admin users if activeTab is 'admin'
  useEffect(() => {
    if (activeTab === 'admin' && !isAdmin) {
      setActiveTab('materials');
    }
  }, [activeTab, isAdmin]);

  // Apply dark mode class to document
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('ssdm_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('ssdm_theme', 'light');
    }
  }, [isDark]);

  // Persist students in local storage
  useEffect(() => {
    localStorage.setItem('ssdm_students_data', JSON.stringify(students));
  }, [students]);

  // Persist offline docs
  useEffect(() => {
    localStorage.setItem('ssdm_offline_docs', JSON.stringify(offlineDocs));
  }, [offlineDocs]);

  // Sync with live Google Sheet & load custom documents on startup
  useEffect(() => {
    fetchLiveStudentsFromSheet(false);
    fetchUploadedDocuments();
    // Background sync with Google Drive folder to catch newly uploaded files
    fetch('/api/drive/sync', { method: 'POST' })
      .then((res) => res.json())
      .then((data) => {
        if (data && data.status === 'success' && Array.isArray(data.documents)) {
          const customList: StudyDoc[] = data.documents;
          localStorage.setItem('ssdm_custom_documents', JSON.stringify(customList));
          const customIds = new Set(customList.map((d) => d.id));
          setDocuments([...customList, ...STUDY_DOCUMENTS.filter((d) => !customIds.has(d.id))]);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = `toast_${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Fetch all custom uploaded study materials from server
  const fetchUploadedDocuments = async () => {
    try {
      const res = await fetch('/api/documents');
      if (res.ok) {
        const data = await res.json();
        if (data && data.status === 'success' && Array.isArray(data.documents)) {
          const customList: StudyDoc[] = data.documents;
          localStorage.setItem('ssdm_custom_documents', JSON.stringify(customList));
          const customIds = new Set(customList.map((d) => d.id));
          setDocuments([...customList, ...STUDY_DOCUMENTS.filter((d) => !customIds.has(d.id))]);
        }
      }
    } catch (err) {
      console.warn('Live documents fetch error:', err);
    }
  };

  // 1-Click Sync from Google Drive (fetches all new files uploaded to the shared folder)
  const handleSyncDrive = async () => {
    setIsSyncingDrive(true);
    try {
      const res = await fetch('/api/drive/sync', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.status === 'success' && Array.isArray(data.documents)) {
          const customList: StudyDoc[] = data.documents;
          localStorage.setItem('ssdm_custom_documents', JSON.stringify(customList));
          const customIds = new Set(customList.map((d) => d.id));
          setDocuments([...customList, ...STUDY_DOCUMENTS.filter((d) => !customIds.has(d.id))]);
          showToast(
            data.addedCount > 0
              ? (language === 'mr'
                  ? `गुगल ड्राईव्ह सिंक पूर्ण! ${data.addedCount} नवीन अभ्यास साहित्य उपलब्ध झाले.`
                  : `Google Drive sync complete! ${data.addedCount} new study materials added.`)
              : (language === 'mr'
                  ? `गुगल ड्राईव्ह सिंक पूर्ण! सर्व अभ्यास साहित्य अद्ययावत आहेत (${data.totalCount || data.documents.length} फाइल्स).`
                  : `Google Drive sync complete! All study materials are up to date (${data.totalCount || data.documents.length} files).`),
            'success'
          );
        } else {
          showToast('Drive synced with server.', 'info');
        }
      } else {
        showToast('Google Drive sync connection issue. Retrying...', 'info');
      }
    } catch (err) {
      showToast('Drive sync failed. Please check network connection.', 'error');
    } finally {
      setIsSyncingDrive(false);
    }
  };

  const handleAddNewDocument = (newDoc: StudyDoc) => {
    setDocuments((prev) => {
      const updated = [newDoc, ...prev.filter((d) => d.id !== newDoc.id)];
      const customOnly = updated.filter((d) => !STUDY_DOCUMENTS.some((s) => s.id === d.id));
      localStorage.setItem('ssdm_custom_documents', JSON.stringify(customOnly));
      return updated;
    });
    showToast(
      language === 'mr'
        ? `अभ्यास साहित्य जोडले: ${newDoc.title}`
        : `Study material added: ${newDoc.title}`,
      'success'
    );
  };

  const handleDeleteDocument = async (id: string) => {
    setDocuments((prev) => {
      const updated = prev.filter((d) => d.id !== id);
      const customOnly = updated.filter((d) => !STUDY_DOCUMENTS.some((s) => s.id === d.id));
      localStorage.setItem('ssdm_custom_documents', JSON.stringify(customOnly));
      return updated;
    });

    try {
      await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    } catch (e) {
      console.warn('Delete document error:', e);
    }
    showToast('Document removed successfully.', 'info');
  };

  const handleBulkAddStudents = (newStudentsList: StudentRecord[]) => {
    setStudents(newStudentsList);
    localStorage.setItem('ssdm_students_data', JSON.stringify(newStudentsList));
    showToast(
      language === 'mr'
        ? `विद्यार्थी यादी अद्ययावत केली (${newStudentsList.length} विद्यार्थी).`
        : `Student roster updated successfully (${newStudentsList.length} students).`,
      'success'
    );
  };

  const fetchLiveStudentsFromSheet = async (showFeedback = true) => {
    if (showFeedback) setIsSyncing(true);
    try {
      const res = await fetch('/api/sheet/students');
      if (res.ok) {
        const data = await res.json();
        if (data && data.status === 'success' && Array.isArray(data.students) && data.students.length > 0) {
          const mapped: StudentRecord[] = data.students.map((s: any, idx: number) => {
            const sName = String(s.name || '').trim();
            const sMobile = String(s.mobile || '').replace(/\s+/g, '');
            // Check admin status from Google Sheet (Column F / admin, or role)
            const rawAdmin = String(s.admin || '').trim().toLowerCase();
            const rawRole = String(s.role || '').trim().toLowerCase();
            const isSheetAdmin = rawAdmin === 'yes' || rawAdmin === 'true' || rawAdmin === '1';
            const isEditorRole = rawRole === 'editor' || rawRole === 'admin';
            const isPralhad = sName.toLowerCase().includes('pralhad') || sMobile.includes('7666753792');
            const hasAdminRights = isSheetAdmin || isEditorRole || isPralhad;

            return {
              srNo: String(s.srNo || idx + 1),
              name: sName,
              mobile: sMobile || s.mobile,
              password: String(s.password || '').trim(),
              status: String(s.permission || s.status || 'Deny').trim() as 'Allow' | 'Deny',
              role: hasAdminRights ? 'Editor' : 'User',
              admin: hasAdminRights ? 'Yes' : 'No',
              activeSession: String(s.activeSession || '').trim(),
              sessionMode: String(s.sessionMode || 'Unlimited').trim() as 'Unlimited' | 'Limited',
            };
          });
          setStudents(mapped);

          // If current student is logged in, verify against live activeSession in Google Sheet & sync admin rights
          if (currentUser) {
            const myRecord = mapped.find(
              (s) => s.name.toLowerCase() === currentUser.name.toLowerCase()
            );
            if (myRecord) {
              const myToken = getClientDeviceToken();
              if (myRecord.activeSession && myRecord.activeSession !== myToken) {
                handleForceLogout('Your account was accessed from another device. Under Single-Device Policy, this session was terminated.');
              } else {
                // If permissions or admin status changed in the live sheet, update currentUser immediately
                if (myRecord.admin !== currentUser.admin || myRecord.role !== currentUser.role || myRecord.status !== currentUser.status) {
                  setCurrentUser(myRecord);
                  const sessionData = {
                    user: myRecord,
                    sessionMode: myRecord.sessionMode || 'Unlimited',
                    expiresAt: myRecord.sessionMode === 'Unlimited' ? null : (Date.now() + 24 * 60 * 60 * 1000),
                  };
                  localStorage.setItem('ssdm_web_session', JSON.stringify(sessionData));
                }
              }
            }
          }

          if (showFeedback) {
            showToast(`Successfully synchronized ${mapped.length} student records from Google Sheets!`, 'success');
          }
          return;
        }
      }
    } catch (err: any) {
      console.warn('Live sheet fetch error:', err);
    } finally {
      if (showFeedback) setIsSyncing(false);
    }
  };

  const handleForceLogout = (reason: string) => {
    setCurrentUser(null);
    localStorage.removeItem('ssdm_web_session');
    setSessionTerminatedMsg(reason);
    showToast(reason, 'error');
  };

  // Live session heartbeat: validates with server that this device holds the active session
  const verifyActiveSession = async () => {
    if (!currentUser) return;
    const deviceToken = getClientDeviceToken();
    try {
      const res = await fetch('/api/session/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: currentUser.name,
          token: deviceToken,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.valid === false) {
          handleForceLogout('Your account is active on another device, or your session was ended by an Administrator.');
        }
      }
    } catch {
      // Ignore transient network errors
    }
  };

  // Heartbeat interval and tab focus listeners for immediate multi-device eviction
  useEffect(() => {
    if (!currentUser) return;

    // Check immediately on load/login
    verifyActiveSession();

    // Check every 8 seconds
    const interval = setInterval(verifyActiveSession, 8000);

    // Check on window/tab focus
    const handleFocus = () => {
      verifyActiveSession();
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [currentUser]);

  const handleLoginSuccess = (student: StudentRecord) => {
    const deviceToken = getClientDeviceToken();
    const sessionMode = student.sessionMode || 'Unlimited';

    // Check if student has admin access from Sheet or isUserAdmin
    const hasAdminRights = isUserAdmin(student);
    const sanitizedRole: 'Editor' | 'User' = hasAdminRights ? 'Editor' : (student.role || 'User');
    const sanitizedAdmin: 'Yes' | 'No' = hasAdminRights ? 'Yes' : 'No';

    const updated = students.map((s) =>
      s.name.toLowerCase() === student.name.toLowerCase()
        ? { ...s, role: sanitizedRole, admin: sanitizedAdmin, activeSession: deviceToken, sessionMode: sessionMode }
        : s
    );
    setStudents(updated);

    const loggedStudent = {
      ...student,
      role: sanitizedRole,
      admin: sanitizedAdmin,
      activeSession: deviceToken,
      sessionMode: sessionMode,
    };
    setCurrentUser(loggedStudent);

    const sessionData = {
      user: loggedStudent,
      sessionMode: sessionMode,
      expiresAt: sessionMode === 'Unlimited' ? null : (Date.now() + 24 * 60 * 60 * 1000), // 24 hours if limited
    };
    localStorage.setItem('ssdm_web_session', JSON.stringify(sessionData));

    showToast(`Welcome, ${student.name}! Signed in successfully (${sessionMode} session).`, 'success');
  };

  const handleLogout = async () => {
    if (!currentUser) return;
    const name = currentUser.name;
    const token = getClientDeviceToken();

    const updated = students.map((s) =>
      s.name.toLowerCase() === name.toLowerCase() ? { ...s, activeSession: '' } : s
    );
    setStudents(updated);
    setCurrentUser(null);
    localStorage.removeItem('ssdm_web_session');

    try {
      await fetch('/api/session/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, token }),
      });
    } catch {
      // ignore
    }

    showToast('Logged out. Device lock released.', 'info');
  };

  const handleDownloadDoc = (doc: StudyDoc) => {
    const isAllowed = Boolean(
      isAdmin ||
      currentUser?.status === 'Allow' ||
      (currentUser as any)?.download === 'Allow' ||
      (currentUser as any)?.downloadAllowed === 'Allow' ||
      (currentUser as any)?.downloadAllowed === true
    );

    if (!isAllowed) {
      showToast(
        language === 'mr'
          ? 'डाऊनलोड प्रतिबंधित आहे: आपल्या खात्याला फक्त वाचण्याची परवानगी आहे.'
          : 'Download restricted: Your account has view-only permissions.',
        'error'
      );
      return;
    }
    window.open(doc.downloadUrl, '_blank');
    showToast(
      language === 'mr'
        ? `डाऊनलोड सुरू झाले: ${doc.title}`
        : `Downloading: ${doc.title}`,
      'success'
    );
  };

  const handleToggleSaveOffline = async (doc: StudyDoc) => {
    const exists = offlineDocs.some((d) => d.id === doc.id);
    if (exists) {
      setOfflineDocs((prev) => prev.filter((d) => d.id !== doc.id));
      await deleteOfflineDoc(doc.id);
      showToast(
        language === 'mr'
          ? `'${doc.title}' ऑफलाईन मेमरीमधून काढले.`
          : `Removed '${doc.title}' from in-browser storage.`,
        'info'
      );
    } else {
      showToast(
        language === 'mr'
          ? `ब्राउझरमध्ये डाऊनलोड होत आहे: ${doc.title}...`
          : `Downloading to browser: ${doc.title}...`,
        'info'
      );

      try {
        const result = await downloadAndSaveOfflineDoc(doc);
        const formattedSize = formatBytes(result.size);

        const newOffline: OfflineSavedDoc = {
          id: doc.id,
          title: doc.title,
          savedDate: Date.now(),
          category: doc.category,
          subject: doc.subject,
          downloadUrl: doc.downloadUrl,
          previewUrl: doc.previewUrl,
        };
        setOfflineDocs((prev) => [newOffline, ...prev]);

        showToast(
          language === 'mr'
            ? `ब्राउझरमध्ये सेव्ह झाले (${formattedSize})! आता इंटरनेट नसतानाही वाचता येईल.`
            : `Downloaded in browser (${formattedSize})! Ready for 100% offline study.`,
          'success'
        );
      } catch (err) {
        console.warn('Direct blob cache issue, fallback to metadata:', err);
        const newOffline: OfflineSavedDoc = {
          id: doc.id,
          title: doc.title,
          savedDate: Date.now(),
          category: doc.category,
          subject: doc.subject,
          downloadUrl: doc.downloadUrl,
          previewUrl: doc.previewUrl,
        };
        setOfflineDocs((prev) => [newOffline, ...prev]);
        showToast(
          language === 'mr'
            ? `'${doc.title}' ऑफलाईन यादीत जोडले.`
            : `Saved '${doc.title}' for offline reading.`,
          'success'
        );
      }
    }
  };

  const handleAskDocDoubt = (doc: StudyDoc) => {
    setActiveBotDoc(doc);
    setIsBotOpen(true);
  };

  // --- Admin roster operations syncing directly with Google Apps Script ---
  const handleToggleStatus = async (student: StudentRecord) => {
    const nextStatus = student.status === 'Allow' ? 'Deny' : 'Allow';
    setStudents((prev) =>
      prev.map((s) =>
        s.name.toLowerCase() === student.name.toLowerCase()
          ? { ...s, status: nextStatus }
          : s
      )
    );
    showToast(`Updated permission for ${student.name} to ${nextStatus}`, 'info');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_permission',
          name: student.name,
          permission: nextStatus,
        }),
      });
    } catch (err) {
      console.warn('Error saving toggle_permission to sheet:', err);
    }
  };

  const handleToggleRole = async (student: StudentRecord) => {
    const nextRole = student.role === 'Editor' ? 'User' : 'Editor';
    const nextAdmin = nextRole === 'Editor' ? 'Yes' : 'No';

    setStudents((prev) =>
      prev.map((s) =>
        s.name.toLowerCase() === student.name.toLowerCase()
          ? { ...s, role: nextRole, admin: nextAdmin }
          : s
      )
    );
    showToast(`Updated role for ${student.name} to ${nextRole}`, 'info');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle_admin',
          name: student.name,
          role: nextRole,
          admin: nextAdmin,
        }),
      });
    } catch (err) {
      console.warn('Error saving toggle_admin to sheet:', err);
    }
  };

  // Toggle individual session mode (Unlimited <-> Limited)
  const handleToggleSessionMode = async (student: StudentRecord) => {
    const currentMode = student.sessionMode || 'Unlimited';
    const nextMode: 'Unlimited' | 'Limited' = currentMode === 'Unlimited' ? 'Limited' : 'Unlimited';

    setStudents((prev) =>
      prev.map((s) =>
        s.name.toLowerCase() === student.name.toLowerCase()
          ? { ...s, sessionMode: nextMode }
          : s
      )
    );
    showToast(`Session mode for ${student.name} updated to ${nextMode}!`, 'info');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set_session_mode',
          name: student.name,
          mode: nextMode,
        }),
      });
    } catch (err) {
      console.warn('Error saving set_session_mode to sheet:', err);
    }
  };

  // Set all students session mode at once (Unlimited / Limited)
  const handleSetAllSessionMode = async (mode: 'Unlimited' | 'Limited') => {
    setStudents((prev) => prev.map((s) => ({ ...s, sessionMode: mode })));
    showToast(`All students session mode set to: ${mode}!`, 'success');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set_session_mode',
          name: '__ALL__',
          mode: mode,
        }),
      });
    } catch (err) {
      console.warn('Error saving all session mode to sheet:', err);
    }
  };

  // Admin resets single-device lock for a student
  const handleResetSession = async (student: StudentRecord) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.name.toLowerCase() === student.name.toLowerCase()
          ? { ...s, activeSession: '' }
          : s
      )
    );

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reset_session',
          name: student.name,
        }),
      });
    } catch (err) {
      console.warn('Error resetting session on sheet:', err);
    }

    showToast(`Device session lock cleared for ${student.name}. They can now sign in on another browser.`, 'success');
  };

  const handleAddStudent = async (newStudent: Omit<StudentRecord, 'srNo'>) => {
    const nextSr = (students.length + 1).toString();
    const studentWithSr: StudentRecord = { ...newStudent, srNo: nextSr };
    setStudents((prev) => [...prev, studentWithSr]);
    showToast(`Student ${newStudent.name} added to records!`, 'success');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add_student',
          srNo: nextSr,
          name: newStudent.name,
          password: newStudent.password,
          permission: newStudent.status,
          role: newStudent.role,
          admin: newStudent.admin,
          sessionMode: newStudent.sessionMode || 'Unlimited',
        }),
      });
    } catch (err) {
      console.warn('Error saving add_student to Google Sheet:', err);
    }
  };

  const handleEditStudent = async (updatedStudent: StudentRecord) => {
    const orig = updatedStudent.name;
    setStudents((prev) =>
      prev.map((s) => (s.srNo === updatedStudent.srNo ? updatedStudent : s))
    );
    showToast(`Changes saved for ${updatedStudent.name}`, 'success');

    try {
      await fetch('/api/sheet/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'edit_student',
          originalName: orig,
          name: updatedStudent.name,
          password: updatedStudent.password,
          permission: updatedStudent.status,
          role: updatedStudent.role,
          admin: updatedStudent.admin,
          sessionMode: updatedStudent.sessionMode || 'Unlimited',
          srNo: updatedStudent.srNo,
        }),
      });
    } catch (err) {
      console.warn('Error updating student in Google Sheet:', err);
    }
  };

  const handleDeleteStudent = async (student: StudentRecord) => {
    if (confirm(`Are you sure you want to delete ${student.name} from records and Google Sheet?`)) {
      setStudents((prev) =>
        prev
          .filter((s) => s.srNo !== student.srNo)
          .map((s, idx) => ({ ...s, srNo: (idx + 1).toString() }))
      );
      showToast(`Deleted student ${student.name}`, 'info');

      try {
        await fetch('/api/sheet/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'delete_student',
            name: student.name,
          }),
        });
      } catch (err) {
        console.warn('Error deleting student from Google Sheet:', err);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors overflow-x-hidden w-full max-w-full">
      {/* Offline Alert Banner */}
      {!isOnline && (
        <div className="bg-amber-600 dark:bg-amber-700 text-white text-xs py-2 px-4 flex items-center justify-center gap-2 font-semibold shadow-sm z-50 select-none text-center">
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>
            {language === 'mr'
              ? 'ऑफलाईन मोड सक्रिय: तुमचे इंटरनेट बंद आहे. "Saved Offline" टॅबमध्ये सेव्ह केलेल्या सर्व फाइल्स विनाइंटरनेट वाचू शकता.'
              : 'Offline Mode Active: No internet connection. In-browser saved materials can be viewed in the "Saved Offline" tab.'}
          </span>
        </div>
      )}

      {/* Top Header */}
      <Header
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onLogout={handleLogout}
        isDark={isDark}
        onToggleTheme={() => setIsDark(!isDark)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBot={() => {
          setActiveBotDoc(activeBotDoc || documents[0] || STUDY_DOCUMENTS[0]);
          setIsBotOpen(true);
        }}
        onOpenUploadDoc={isAdmin ? () => setIsUploadDocOpen(true) : undefined}
        language={language}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {/* REQUIREMENT: Show study materials, catalog, and doubt solver ONLY AFTER LOGIN */}
        {!currentUser ? (
          <LoginGateway
            students={students}
            onLoginSuccess={handleLoginSuccess}
          />
        ) : (
          <>
            {activeTab === 'materials' && (
              <>
                <Hero
                  onScrollToMaterials={() => {
                    document.getElementById('materials')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onOpenBot={() => {
                    setActiveBotDoc(activeBotDoc || documents[0] || STUDY_DOCUMENTS[0]);
                    setIsBotOpen(true);
                  }}
                />

                <Catalog
                  documents={documents}
                  currentUser={currentUser}
                  onPreviewDoc={(doc) => setPreviewDoc(doc)}
                  onAskDocDoubt={handleAskDocDoubt}
                  onDownloadDoc={handleDownloadDoc}
                  offlineDocs={offlineDocs}
                  onToggleSaveOffline={handleToggleSaveOffline}
                  onOpenUploadDoc={isAdmin ? () => setIsUploadDocOpen(true) : undefined}
                  onSyncDrive={handleSyncDrive}
                  isSyncingDrive={isSyncingDrive}
                  language={language}
                />
              </>
            )}

            {activeTab === 'offline' && (
              <OfflineDocsSection
                offlineDocs={offlineDocs}
                allDocs={documents}
                onPreviewDoc={(doc) => setPreviewDoc(doc)}
                onRemoveOffline={async (id) => {
                  setOfflineDocs((prev) => prev.filter((d) => d.id !== id));
                  await deleteOfflineDoc(id);
                  showToast(
                    language === 'mr'
                      ? 'ऑफलाईन मेमरीमधून काढले.'
                      : 'Removed from browser offline storage.',
                    'info'
                  );
                }}
                onScrollToCatalog={() => setActiveTab('materials')}
                language={language}
              />
            )}

            {activeTab === 'admin' && (
              isAdmin ? (
                <AdminPanel
                  students={students}
                  documents={documents}
                  currentUser={currentUser}
                  onToggleStatus={handleToggleStatus}
                  onToggleRole={handleToggleRole}
                  onToggleSessionMode={handleToggleSessionMode}
                  onSetAllSessionMode={handleSetAllSessionMode}
                  onResetSession={handleResetSession}
                  onAddStudent={handleAddStudent}
                  onEditStudent={handleEditStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onSyncLiveSheet={() => fetchLiveStudentsFromSheet(true)}
                  isSyncing={isSyncing}
                  onOpenUploadDoc={() => setIsUploadDocOpen(true)}
                  onOpenUploadCsv={() => setIsUploadCsvOpen(true)}
                  onDeleteDoc={handleDeleteDocument}
                  onSyncDrive={handleSyncDrive}
                  isSyncingDrive={isSyncingDrive}
                />
              ) : (
                <div className="max-w-md mx-auto my-16 p-6 bg-white dark:bg-slate-800 rounded-3xl border border-red-200 dark:border-red-900 text-center shadow-lg">
                  <div className="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-3">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Admin Access Restricted</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Only verified Faculty Administrators have permissions to view student records or modify access permissions.
                  </p>
                  <button
                    onClick={() => setActiveTab('materials')}
                    className="mt-5 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm cursor-pointer"
                  >
                    Back to Study Materials
                  </button>
                </div>
              )
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 py-8 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col items-center justify-center space-y-3">
          <img
            src={ssdmCollegeLogo}
            alt="SSDM College Logo"
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover shadow-md ring-2 ring-indigo-600/20 dark:ring-indigo-400/30 bg-white"
          />
          <div className="space-y-1">
            <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
              © 2026-2027 Shri Sant Damaji Mahavidyalaya, Mangalwedha · Faculty of Science (B.Sc SSDM)
            </p>
            <p>
              B.Sc-I, B.Sc-II, B.Sc-III Academic Notes, Syllabi & Damaji Doubt Solver 2.O
            </p>
          </div>
        </div>
      </footer>

      {/* Only render PDF Viewer and Doubt Solver when user is logged in */}
      {currentUser && (
        <>
          {/* PDF Viewer Reader Modal */}
          <PdfViewerModal
            doc={previewDoc}
            isOpen={Boolean(previewDoc)}
            onClose={() => setPreviewDoc(null)}
            currentUser={currentUser}
            onAskDocDoubt={(doc) => {
              setPreviewDoc(null);
              handleAskDocDoubt(doc);
            }}
            onDownloadDoc={handleDownloadDoc}
            isOffline={offlineDocs.some((d) => d.id === previewDoc?.id)}
            onToggleSaveOffline={handleToggleSaveOffline}
            language={language}
          />

          {/* Floating Damaji Doubt Solver 2.O AI Assistant */}
          <DoubtSolverWidget
            activeDoc={activeBotDoc || previewDoc || STUDY_DOCUMENTS[0]}
            isOpen={isBotOpen}
            onToggleOpen={() => setIsBotOpen(!isBotOpen)}
            onClose={() => setIsBotOpen(false)}
          />
        </>
      )}

      {/* Student / Faculty Login Modal (for quick re-login) */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        students={students}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Student Profile & Rights Modal */}
      <StudentProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        student={currentUser}
        onLogout={handleLogout}
        onOpenAdmin={() => setActiveTab('admin')}
      />

      {/* Admin Upload Study Material Modal */}
      <UploadDocModal
        isOpen={isUploadDocOpen}
        onClose={() => setIsUploadDocOpen(false)}
        onAddDocument={handleAddNewDocument}
        adminName={currentUser?.name || 'Faculty Admin'}
      />

      {/* Admin Bulk Upload Students CSV Modal */}
      <UploadStudentsCsvModal
        isOpen={isUploadCsvOpen}
        onClose={() => setIsUploadCsvOpen(false)}
        onBulkAddStudents={handleBulkAddStudents}
        currentCount={students.length}
      />

      {/* Toast Notification Container */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto py-2.5 px-4 rounded-xl shadow-lg border text-xs font-semibold flex items-center gap-2.5 animate-in slide-in-from-top-2 duration-150 ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-200 border-emerald-300 dark:border-emerald-800'
                : toast.type === 'error'
                ? 'bg-red-50 dark:bg-red-950/90 text-red-800 dark:text-red-200 border-red-300 dark:border-red-800'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-indigo-600 shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Session Terminated By Another Device Modal */}
      {sessionTerminatedMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-900 rounded-3xl shadow-2xl w-full max-w-md p-6 overflow-hidden">
            <div className="flex items-center gap-3 mb-4 text-rose-600 dark:text-rose-400">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 dark:bg-rose-950/60 flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                  Session Terminated
                </h3>
                <span className="text-xs text-rose-600 dark:text-rose-400 font-semibold">
                  Single-Device Policy Enforced
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
              {sessionTerminatedMsg}
            </p>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 mb-5">
              Only one active browser or device is permitted at a time. If you wish to use this browser, please sign in again.
            </div>

            <button
              onClick={() => setSessionTerminatedMsg('')}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors shadow-sm"
            >
              Understand & Return to Sign In
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
