import React from 'react';
import { StudentRecord } from '../types';
import { X, User, ShieldCheck, Clock, LogOut, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { isUserAdmin } from '../data/students';

interface StudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentRecord | null;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  isOpen,
  onClose,
  student,
  onLogout,
  onOpenAdmin,
}) => {
  if (!isOpen || !student) return null;

  const isAdmin = isUserAdmin(student);
  const isAllowed = student.status === 'Allow';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-md p-6 overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-base shadow-sm shrink-0">
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight truncate">
                {student.name}
              </h3>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                <img
                  src={ssdmCollegeLogo}
                  alt="SSDM"
                  referrerPolicy="no-referrer"
                  className="w-3.5 h-3.5 rounded-full object-cover shrink-0"
                />
                <span className="truncate">Roll #{student.srNo} · B.Sc SSDM Science Faculty</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Attributes */}
        <div className="space-y-3.5 mb-6 text-xs">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Account Role:</span>
            <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              {isAdmin ? (
                <>
                  <span className="text-amber-600 dark:text-amber-400">Faculty Administrator</span>
                  <span className="text-[10px] bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 font-bold px-1.5 py-0.5 rounded">
                    Admin Rights
                  </span>
                </>
              ) : (
                <span>Student / User (Read-Only)</span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Download Permission:</span>
            <span className="font-bold flex items-center gap-1.5">
              {isAllowed ? (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Allow (Active Download Enabled)
                </span>
              ) : (
                <span className="text-slate-700 dark:text-slate-300 flex items-center gap-1 font-semibold">
                  <Eye className="w-3.5 h-3.5 text-indigo-500" />
                  View Only
                </span>
              )}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400 font-medium">Active Session:</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              Website (24h validity)
            </span>
          </div>

          {student.mobile && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400 font-medium">Registered Mobile:</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{student.mobile}</span>
            </div>
          )}
        </div>

        {/* Admin Roster Action Button - ONLY visible to verified Faculty Admins */}
        {isAdmin && (
          <div className="mb-5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/70 shadow-sm animate-in fade-in duration-150">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Admin Roster & Faculty Console</span>
              </div>
              <span className="text-[10px] bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-100 font-bold px-1.5 py-0.5 rounded">
                Admin Access
              </span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mb-3 leading-snug">
              To manage enrolled student records, grant Allow/Deny permissions, configure single-device locks, and monitor session modes, open the roster console:
            </p>
            <button
              onClick={() => {
                onOpenAdmin();
                onClose();
              }}
              className="w-full py-2.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-slate-950" />
              <span>Open Admin Roster</span>
            </button>
          </div>
        )}

        {/* Logout CTA */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            onClick={onClose}
            className="py-2 px-4 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold transition-colors"
          >
            Close
          </button>
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="py-2 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>End Session & Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};
