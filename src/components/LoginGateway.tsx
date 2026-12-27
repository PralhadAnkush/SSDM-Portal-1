import React, { useState } from 'react';
import { StudentRecord } from '../types';
import { findStudentByQuery, verifyStudentPassword, getClientDeviceToken } from '../data/students';
import { Lock, User, Eye, EyeOff, ShieldAlert, Smartphone, RefreshCw, LogOut } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';

interface LoginGatewayProps {
  students: StudentRecord[];
  onLoginSuccess: (student: StudentRecord) => void;
}

export const LoginGateway: React.FC<LoginGatewayProps> = ({
  students,
  onLoginSuccess,
}) => {
  const [selectedName, setSelectedName] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isAnotherDeviceLocked, setIsAnotherDeviceLocked] = useState(false);
  const [lockedDetails, setLockedDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsAnotherDeviceLocked(false);
    setLockedDetails('');

    const cleanInputName = selectedName.trim();
    const cleanInputPass = password.trim();

    if (!cleanInputName) {
      setErrorMessage('Please enter your registered student name.');
      return;
    }

    if (!cleanInputPass) {
      setErrorMessage('Please enter your password.');
      return;
    }

    setIsSubmitting(true);

    // 1. Locate student using robust matcher
    const matched = findStudentByQuery(cleanInputName, students);

    if (!matched) {
      setIsSubmitting(false);
      setErrorMessage(`Student '${cleanInputName}' was not found in the registered roster. Please select your name from the suggestions.`);
      return;
    }

    // 2. Validate password
    const isPasswordValid = verifyStudentPassword(matched, cleanInputPass);

    if (!isPasswordValid) {
      setIsSubmitting(false);
      setErrorMessage(
        `Incorrect password for ${matched.name}. Please verify your credentials and try again.`
      );
      return;
    }

    // 3. Single Device / Browser Lock Check via Google Apps Script Engine
    const deviceToken = getClientDeviceToken();

    try {
      const serverRes = await fetch('/api/session/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: matched.name,
          password: cleanInputPass,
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
      // Local fallback: verify against local active session token
      if (matched.activeSession && matched.activeSession !== deviceToken) {
        setIsSubmitting(false);
        setIsAnotherDeviceLocked(true);
        setLockedDetails('Active session detected on another browser or device.');
        return;
      }
      setIsSubmitting(false);
      setErrorMessage('Network connection error. Unable to verify device lock with server.');
      return;
    }
  };

  const handleForceTransfer = async () => {
    const cleanInputName = selectedName.trim();
    const cleanInputPass = password.trim();
    if (!cleanInputName || !cleanInputPass) return;

    const matched = findStudentByQuery(cleanInputName, students);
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
          password: cleanInputPass,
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
          return;
        }
      }
      setIsSubmitting(false);
      setErrorMessage('Unable to transfer session. Please try again or ask an Admin.');
    } catch {
      setIsSubmitting(false);
      // Fallback
      setIsAnotherDeviceLocked(false);
      onLoginSuccess({
        ...matched,
        activeSession: deviceToken,
        sessionMode: 'Unlimited',
      });
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl p-6 sm:p-8">
        {/* College Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center mb-4">
            <img
              src={ssdmCollegeLogo || '/logo.jpg'}
              alt="SSDM College Logo"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/logo.jpg';
              }}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover shadow-xl ring-4 ring-indigo-600/20 dark:ring-indigo-400/30 bg-white"
            />
          </div>
          <span className="block text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">
            Shri Sant Damaji Mahavidyalaya, Mangalwedha
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            B.Sc Science Faculty Portal
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            Sign in to access B.Sc notes, syllabus, practical books, and Damaji Doubt Solver 2.O.
          </p>
        </div>

        {/* Single Device / Active on Another Browser Alert */}
        {isAnotherDeviceLocked && (
          <div className="mb-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-900 dark:text-rose-200 space-y-3 animate-in fade-in duration-200 shadow-sm">
            <div className="flex items-center gap-2 font-bold text-rose-700 dark:text-rose-400">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Login Blocked: Active Session on Another Browser</span>
            </div>
            <p className="leading-relaxed text-slate-700 dark:text-slate-300">
              {lockedDetails || 'This account is currently active on another browser or device.'}
            </p>
            <div className="p-3 bg-white/80 dark:bg-slate-900/80 rounded-xl border border-rose-200/80 dark:border-rose-900/60 text-[11px] space-y-1.5">
              <div className="font-semibold text-rose-900 dark:text-rose-300">
                Single-Session Security Policy:
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                If you already logged out on your other browser, click <strong>"End Other Session & Sign In Here"</strong> to release the previous lock and sign in on this device.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 border-t border-rose-200 dark:border-rose-900/60">
              <button
                type="button"
                onClick={handleForceTransfer}
                disabled={isSubmitting}
                className="py-2.5 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-slate-950 font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                <span>End Other Session & Sign In Here</span>
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1 shadow-sm cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isSubmitting ? 'animate-spin' : ''} shrink-0`} />
                <span>Retry</span>
              </button>
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400 flex items-start gap-2">
            <span className="font-bold">⚠️</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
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
                list="registered-student-names"
                value={selectedName}
                onChange={(e) => setSelectedName(e.target.value)}
                placeholder="Type or select your registered name..."
                className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition-all font-medium"
              />
              <datalist id="registered-student-names">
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
                placeholder="Enter your password..."
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-600 transition-all tracking-wider"
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
                aria-label="Toggle password visibility"
              >
                {isPasswordVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 mt-2"
          >
            <span>{isSubmitting ? 'Verifying credentials...' : 'Sign In to Portal'}</span>
          </button>
        </form>

        {/* Mobile APK Download Box */}
        <div className="mt-6 p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 truncate">
            <Smartphone className="w-4 h-4 text-indigo-600 shrink-0" />
            <div className="truncate">
              <strong className="block text-indigo-950 dark:text-indigo-200 font-bold truncate">Android Mobile App</strong>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">BscStudyMaterial.apk</span>
            </div>
          </div>
          <a
            href="https://drive.google.com/file/d/1KyV9hsPXH8PMwrfPATSCiDCrpjHxc4BW/view?usp=drive_web"
            target="_blank"
            rel="noopener noreferrer"
            className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] shrink-0 transition-colors"
          >
            Download APK
          </a>
        </div>
      </div>
    </div>
  );
};
