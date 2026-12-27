import React, { useState } from 'react';
import { StudentRecord, StudyDoc } from '../types';
import { Plus, Search, RefreshCw, Download, Edit2, Trash2, Eye, EyeOff, ShieldCheck, Clock, Smartphone, Monitor, Upload, FileSpreadsheet, FileText, ExternalLink, BookOpen, FileCode } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { isUserAdmin } from '../data/students';
import { AppsScriptGuideModal } from './AppsScriptGuideModal';

interface AdminPanelProps {
  students: StudentRecord[];
  documents?: StudyDoc[];
  currentUser?: StudentRecord | null;
  onToggleStatus: (student: StudentRecord) => void;
  onToggleRole: (student: StudentRecord) => void;
  onToggleSessionMode: (student: StudentRecord) => void;
  onSetAllSessionMode: (mode: 'Unlimited' | 'Limited') => void;
  onResetSession: (student: StudentRecord) => void;
  onAddStudent: (student: Omit<StudentRecord, 'srNo'>) => void;
  onEditStudent: (student: StudentRecord) => void;
  onDeleteStudent: (student: StudentRecord) => void;
  onSyncLiveSheet: () => void;
  isSyncing: boolean;
  onOpenUploadDoc: () => void;
  onOpenUploadCsv: () => void;
  onDeleteDoc?: (id: string) => void;
  onSyncDrive?: () => Promise<void>;
  isSyncingDrive?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  students,
  documents = [],
  currentUser,
  onToggleStatus,
  onToggleRole,
  onToggleSessionMode,
  onSetAllSessionMode,
  onResetSession,
  onAddStudent,
  onEditStudent,
  onDeleteStudent,
  onSyncLiveSheet,
  isSyncing,
  onOpenUploadDoc,
  onOpenUploadCsv,
  onDeleteDoc,
  onSyncDrive,
  isSyncingDrive = false,
}) => {
  const isAdminUser = isUserAdmin(currentUser);
  const [adminView, setAdminView] = useState<'students' | 'documents'>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [docSearchQuery, setDocSearchQuery] = useState('');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [isAppsScriptGuideOpen, setIsAppsScriptGuideOpen] = useState(false);

  // Form states
  const [formName, setFormName] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formStatus, setFormStatus] = useState<'Allow' | 'Deny'>('Allow');
  const [formRole, setFormRole] = useState<'Editor' | 'User'>('User');
  const [formSessionMode, setFormSessionMode] = useState<'Unlimited' | 'Limited'>('Unlimited');

  const togglePasswordReveal = (name: string) => {
    setRevealedPasswords((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const filteredStudents = students.filter((s) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      s.name.toLowerCase().includes(q) ||
      s.password.toLowerCase().includes(q) ||
      s.srNo.includes(q) ||
      s.role.toLowerCase().includes(q) ||
      (s.sessionMode || '').toLowerCase().includes(q)
    );
  });

  const handleOpenAdd = () => {
    setFormName('');
    setFormPassword('');
    setFormMobile('');
    setFormStatus('Allow');
    setFormRole('User');
    setFormSessionMode('Unlimited');
    setShowAddModal(true);
  };

  const handleOpenEdit = (student: StudentRecord) => {
    setEditingStudent(student);
    setFormName(student.name);
    setFormPassword(student.password);
    setFormMobile(student.mobile || '');
    setFormStatus(student.status);
    setFormRole(student.role);
    setFormSessionMode(student.sessionMode || 'Unlimited');
  };

  const handleSaveStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formPassword.trim()) return;

    if (editingStudent) {
      onEditStudent({
        ...editingStudent,
        name: formName.trim(),
        password: formPassword.trim(),
        mobile: formMobile.trim(),
        status: formStatus,
        role: formRole,
        admin: formRole === 'Editor' ? 'Yes' : 'No',
        sessionMode: formSessionMode,
      });
      setEditingStudent(null);
    } else {
      onAddStudent({
        name: formName.trim(),
        password: formPassword.trim(),
        mobile: formMobile.trim(),
        status: formStatus,
        role: formRole,
        admin: formRole === 'Editor' ? 'Yes' : 'No',
        sessionMode: formSessionMode,
        activeSession: '',
      });
      setShowAddModal(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Sr. No.', 'Name of Student', 'Mobile Number', 'Password of the student', 'Allow / Deny', 'Editor / User', 'Admin', 'Active Device Token', 'Session Mode'];
    const rows = students.map((s) => [
      s.srNo,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.mobile || ''}"`,
      `"${s.password}"`,
      s.status,
      s.role,
      s.admin,
      `"${s.activeSession || ''}"`,
      s.sessionMode || 'Unlimited'
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `BSc_SSDM_Student_Records_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="admin" className="py-12 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-600 dark:text-amber-400 mb-2">
              <img
                src={ssdmCollegeLogo}
                alt="SSDM"
                referrerPolicy="no-referrer"
                className="w-4 h-4 rounded-full object-cover shrink-0 ring-1 ring-amber-400/50"
              />
              <ShieldCheck className="w-4 h-4" />
              <span>SSDM Authorized Faculty Console · 8-Column Single-Device Lock & Session Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Student Records, Single-Device Lock & Session Controls
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Admin Control: Toggle Allow/Deny, manage Editor rights, control Session Duration (Unlimited / 24h Limited), and release Single-Device locks directly in Google Sheet.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={onOpenUploadDoc}
              className="py-2 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/25 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload Material</span>
            </button>

            <button
              onClick={onOpenUploadCsv}
              className="py-2 px-3.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-slate-950" />
              <span>Upload Students CSV</span>
            </button>

            <button
              onClick={handleOpenAdd}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Student</span>
            </button>

            <button
              onClick={() => onSetAllSessionMode('Unlimited')}
              className="py-2 px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Set all student sessions to Unlimited"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>All: Unlimited</span>
            </button>

            <button
              onClick={() => onSetAllSessionMode('Limited')}
              className="py-2 px-3 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Set all student sessions to 24h Limited"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>All: 24h Limited</span>
            </button>

            <button
              onClick={onSyncLiveSheet}
              disabled={isSyncing}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Sheet'}</span>
            </button>

            <button
              onClick={() => setIsAppsScriptGuideOpen(true)}
              className="py-2 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 border border-indigo-200 dark:border-indigo-800 transition-colors cursor-pointer"
              title="Google Apps Script backend code & setup guide"
            >
              <FileCode className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Apps Script Guide</span>
            </button>

            <button
              onClick={handleExportCsv}
              className="py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* View Switcher Tabs (Students vs Study Materials) */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 dark:border-slate-800 pb-3">
          <button
            type="button"
            onClick={() => setAdminView('students')}
            className={`py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              adminView === 'students'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Students Roster & Sessions ({students.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setAdminView('documents')}
            className={`py-2 px-4 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
              adminView === 'documents'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Study Materials & Notes ({documents.length})</span>
          </button>
        </div>

        {/* VIEW 1: Students Roster */}
        {adminView === 'students' && (
          <>
            {/* Search Bar */}
            <div className="mb-6 max-w-sm relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search student by name, password, or role..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* 8-Column Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4 font-mono">Sr.</th>
                <th className="py-3 px-4">Name of Student</th>
                <th className="py-3 px-4">Password</th>
                <th className="py-3 px-4">Allow / Deny</th>
                <th className="py-3 px-4">Editor / User</th>
                <th className="py-3 px-4">Admin</th>
                <th className="py-3 px-4">Single-Device Lock</th>
                <th className="py-3 px-4">Session Mode (Col H)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredStudents.map((student) => {
                const isPasswordRevealed = revealedPasswords[student.name] || false;
                const isDeviceLocked = Boolean(student.activeSession && student.activeSession.trim() !== '');
                const sessionMode = student.sessionMode || 'Unlimited';

                return (
                  <tr
                    key={student.srNo + student.name}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-400 font-semibold">
                      {student.srNo}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                      {student.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-[11px]">
                          {isPasswordRevealed ? student.password : '••••••'}
                        </span>
                        <button
                          onClick={() => togglePasswordReveal(student.name)}
                          className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
                          title="Reveal / Mask password"
                        >
                          {isPasswordRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => onToggleStatus(student)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          student.status === 'Allow'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 hover:bg-emerald-200'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 hover:bg-red-200'
                        }`}
                        title="Click to toggle Allow <-> Deny"
                      >
                        {student.status}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => onToggleRole(student)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition-colors ${
                          student.role === 'Editor'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 hover:bg-amber-200'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                        title="Click to toggle Editor <-> User"
                      >
                        {student.role}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${student.admin === 'Yes' ? 'bg-amber-100 text-amber-800' : 'text-slate-400'}`}>
                        {student.admin}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {isDeviceLocked ? (
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 rounded border border-rose-200 dark:border-rose-900/40">
                            <Monitor className="w-3 h-3" />
                            1 Device Locked
                          </span>
                          <button
                            onClick={() => onResetSession(student)}
                            className="text-[10px] bg-red-600 hover:bg-red-700 text-white font-bold px-1.5 py-0.5 rounded transition-colors"
                            title="Reset locked session so student can login on another device"
                          >
                            Reset Lock
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-400 text-[11px]">Free (Unlocked)</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => onToggleSessionMode(student)}
                        className={`px-2 py-1 rounded text-[11px] font-bold border transition-colors flex items-center gap-1 ${
                          sessionMode === 'Unlimited'
                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                        }`}
                        title="Click to toggle Unlimited <-> Limited (24h)"
                      >
                        <Clock className="w-3 h-3" />
                        <span>{sessionMode}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isAdminUser ? (
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(student)}
                            className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit details (Admin Only)"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDeleteStudent(student)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Delete student (Admin Only)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">View Only</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </>
    )}

    {/* VIEW 2: Study Materials Management */}
    {adminView === 'documents' && (
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="max-w-sm relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={docSearchQuery}
              onChange={(e) => setDocSearchQuery(e.target.value)}
              placeholder="Search materials by title, subject, semester..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {onSyncDrive && (
              <button
                type="button"
                onClick={onSyncDrive}
                disabled={isSyncingDrive}
                className="py-2 px-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-60"
                title="Sync to scan Google Drive for newly added files"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                <span>{isSyncingDrive ? 'Syncing Drive...' : 'Sync Google Drive'}</span>
              </button>
            )}

            <a
              href="https://drive.google.com/drive/folders/1rq7rBMW6h8khx2dzuHEUi2gLz8a8_8-L?usp=drive_link"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              title="Open Master Google Drive Folder"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Drive Folder</span>
            </a>

            <button
              type="button"
              onClick={onOpenUploadDoc}
              className="py-2 px-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>+ Add / Upload Document</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Document Title</th>
                <th className="py-3 px-4">Class</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Semester</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {documents
                .filter((d) => {
                  if (!docSearchQuery.trim()) return true;
                  const q = docSearchQuery.toLowerCase();
                  return (
                    d.title.toLowerCase().includes(q) ||
                    d.subject.toLowerCase().includes(q) ||
                    d.category.toLowerCase().includes(q) ||
                    (d.semester || '').toLowerCase().includes(q)
                  );
                })
                .map((doc, idx) => (
                  <tr key={doc.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-400">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white max-w-xs truncate">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                        <span className="truncate" title={doc.title}>{doc.title}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                        {doc.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">{doc.subject}</td>
                    <td className="py-3.5 px-4 text-slate-500">{doc.semester || '—'}</td>
                    <td className="py-3.5 px-4 text-slate-400 tabular-nums">{doc.modifiedDate}</td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={doc.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Download document"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <a
                          href={doc.previewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          title="Preview document"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                        {onDeleteDoc && doc.id.startsWith('doc_') && (
                          <button
                            onClick={() => onDeleteDoc(doc.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Delete uploaded material"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>

      {/* Add / Edit Student Modal */}
      {(showAddModal || editingStudent) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              {editingStudent ? `Edit Student: ${editingStudent.name}` : 'Add New Student Record'}
            </h3>

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Full Name of Student *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Anand Deshmukh"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Password of the Student *
                </label>
                <input
                  type="text"
                  required
                  value={formPassword}
                  onChange={(e) => setFormPassword(e.target.value)}
                  placeholder="e.g. 12345"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Permission
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as 'Allow' | 'Deny')}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="Allow">Allow (Active)</option>
                    <option value="Deny">Deny (View-Only)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Role
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as 'Editor' | 'User')}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                  >
                    <option value="User">User (Student)</option>
                    <option value="Editor">Editor (Staff & Admin)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Session Mode (Login Duration)
                </label>
                <select
                  value={formSessionMode}
                  onChange={(e) => setFormSessionMode(e.target.value as 'Unlimited' | 'Limited')}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white focus:outline-none"
                >
                  <option value="Unlimited">Unlimited (Never expires)</option>
                  <option value="Limited">Limited (24 Hours validity)</option>
                </select>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingStudent(null);
                  }}
                  className="py-1.5 px-3 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-1.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors shadow-sm"
                >
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Google Apps Script & Sheet Setup Guide Modal */}
      <AppsScriptGuideModal
        isOpen={isAppsScriptGuideOpen}
        onClose={() => setIsAppsScriptGuideOpen(false)}
      />
    </section>
  );
};
