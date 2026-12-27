import React, { useState } from 'react';
import { StudentRecord } from '../types';
import { findStudentByQuery, verifyStudentPassword, getClientDeviceToken } from '../data/students';
import { X, Lock, User, Eye, EyeOff, ShieldAlert, RefreshCw, LogOut } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: StudentRecord[];
  onLoginSuccess: (student: StudentRecord) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  students,
  onLoginSuccess,
}) => {
  const [studentName, setStudentName] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAnotherDeviceLocked, setIsAnotherDeviceLocked] = useState(false);
  const [lockedDetails, setLockedDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsAnotherDeviceLocked(false);
    setLockedDetails('');

    const cleanName = studentName.trim();
    const cleanPass = password.trim();

    if (!cleanName || !cleanPass) {
      setErrorMessage('Please enter both student name and password.');
      return;
    }

    setIsSubmitting(true);

    const matched = findStudentByQuery(cleanName, students);
    if (!matched) {
      setIsSubmitting(false);
      setErrorMessage(`Student '${cleanName}' was not found in the registered student list.`);
      return;
    }

    const isPasswordValid = verifyStudentPassword(matched, cleanPass);
    if (!isPasswordValid) {
      setIsSubmitting(false);
      setErrorMessage(
        `Incorrect password for ${matched.name}. Please check your credentials.`
      );
      return;
    }

    const deviceToken = getClientDeviceToken();

    try {
      const serverRes = await fetch('/api/session/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: matched.name,
          password: cleanPass,
          token: deviceToken
        }),
      });

      if (serverRes.ok) {
        const sData = await serverRes.json();
        if (sData.status === 'blocked_another_device' || sData.status === 'blocked_by_app' || sData.allowed === false) {
          setIsSubmitting(false);
          setIsAnotherDeviceLocked(true);
          setLockedDetails(sData.message || 'Active session found on another browser or device.');
          return;
        }
        if (sData.status === 'success' && sData.allowed === true) {
          setIsSubmitting(false);
          onLoginSuccess({
            ...matched,
            activeSession: deviceToken,
            sessionMode: sData.sessionMode || matched.sessionMode || 'Unlimited'
          });
          onClose();
          return;
        }
        setIsSubmitting(false);
        setErrorMessage(sData.message || 'Unable to log in. Please try again.');
        return;
      } else {
        let serverMsg = '';
        try {
          const errData = await serverRes.json();
          serverMsg = errData?.message || errData?.error || '';
        } catch {}
        setIsSubmitting(false);
        setErrorMessage(
          serverMsg ||
            `Server connection error (HTTP ${serverRes.status}). Please try again.`
        );
        return;
      }
    } catch {
      if (matched.activeSession && matched.activeSession !== deviceToken) {
        setIsSubmitting(false);
        setIsAnotherDeviceLocked(true);
        setLockedDetails('Active session detected on another browser or device.');
        return;
      }
      setIsSubmitting(false);
      setErrorMessage('Network error. Unable to verify device session.');
      return;
    }
  };

  const handleForceTransfer = async () => {
    const cleanName = studentName.trim();
    const cleanPass = password.trim();
    if (!cleanName || !cleanPass) return;

    const matched = findStudentByQuery(cleanName, students);
    if (!matched) return;

    setIsSubmitting(true);
    setErrorMessage('');
    const deviceToken = getClientDeviceToken();

    try {
      const serverRes = await fetch('/api/session/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: matched.name,
          password: cleanPass,
          token: deviceToken,
          force: true,
        }),
      });

      if (serverRes.ok) {
        const sData = await serverRes.json();
        if (sData.allowed === true || sData.status === 'success') {
          setIsSubmitting(false);
          setIsAnotherDeviceLocked(false);
          onLoginSuccess({
            ...matched,
            activeSession: deviceToken,
            sessionMode: sData.sessionMode || matched.sessionMode || 'Unlimited',
          });
          onClose();
          return;
        }
      }
      setIsSubmitting(false);
      setErrorMessage('Unable to transfer session. Please try again.');
    } catch {
      setIsSubmitting(false);
      setIsAnotherDeviceLocked(false);
      onLoginSuccess({
        ...matched,
        activeSession: deviceToken,
        sessionMode: 'Unlimited',
      });
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-md p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <div className="flex items-center gap-3">
            <img
              src={ssdmCollegeLogo || '/logo.jpg'}
              alt="SSDM College Logo"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/logo.jpg';
              }}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-indigo-600/30 shadow-md shrink-0 bg-white"
            />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Student Sign In
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Sant Damaji Mahavidyalaya B.Sc Portal
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Another Device Lock Banner */}
        {isAnotherDeviceLocked && (
          <div className="mb-4 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-900 dark:text-rose-200 space-y-3 animate-in fade-in duration-200">
            <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-400">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Login Blocked: Active on Another Device / Browser</span>
            </div>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              {lockedDetails || 'This account is currently active on another browser or device.'}
            </p>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-rose-200/80 dark:border-rose-900/60 text-[11px] space-y-1.5">
              <span className="font-semibold block text-rose-900 dark:text-rose-300">Single-Device Security Policy:</span>
              <p className="text-slate-600 dark:text-slate-300">
                If you logged out on your other device, click below to transfer and sign in here:
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-rose-200 dark:border-rose-900/60">
              <button
                type="button"
                onClick={handleForceTransfer}
                disabled={isSubmitting}
                className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>End Other Session & Sign In Here</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors shrink-0 flex items-center justify-center gap-1 shadow-sm cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isSubmitting ? 'animate-spin' : ''} shrink-0`} />
                <span>Retry Login</span>
              </button>
            </div>
          </div>
        )}

        {/* Generic Error */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Student Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                list="student-names-list-modal"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Select or enter registered name..."
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition-all font-medium"
              />
              <datalist id="student-names-list-modal">
                {students.map((s) => (
                  <option key={s.name} value={s.name} />
                ))}
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={isPasswordVisible ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition-all tracking-wider"
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
              >
                {isPasswordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all mt-2"
          >
            {isSubmitting ? 'Verifying credentials...' : 'Sign In to Portal'}
          </button>
        </form>
      </div>
    </div>
  );
};
