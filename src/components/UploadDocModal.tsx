import React, { useState, useEffect } from 'react';
import { StudyDoc } from '../types';
import { X, ExternalLink, HardDrive, CheckCircle2, AlertCircle, Plus, FileText } from 'lucide-react';
import ssdmCollegeLogo from '../assets/logo';
import { MASTER_DRIVE_FOLDER_URL, MASTER_DRIVE_FOLDER_ID, UPLOAD_DESTINATIONS } from '../data/driveFolders';

interface UploadDocModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDocument: (doc: StudyDoc) => void;
  adminName?: string;
  initialDestinationId?: string;
}

export const UploadDocModal: React.FC<UploadDocModalProps> = ({
  isOpen,
  onClose,
  onAddDocument,
  adminName = 'Faculty Admin',
  initialDestinationId,
}) => {
  const [selectedDestId, setSelectedDestId] = useState<string>(initialDestinationId || MASTER_DRIVE_FOLDER_ID);
  const [directLink, setDirectLink] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('B.Sc-I');
  const [docType, setDocType] = useState<'Syllabus' | 'Notes' | 'Practical' | 'PYQ' | 'Handbook' | 'Other'>('Notes');
  const [subject, setSubject] = useState('Chemistry');
  const [customSubject, setCustomSubject] = useState('');
  const [semester, setSemester] = useState('Sem-I');
  const [topicPath, setTopicPath] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (initialDestinationId) {
      setSelectedDestId(initialDestinationId);
    }
  }, [initialDestinationId, isOpen]);

  useEffect(() => {
    const dest = UPLOAD_DESTINATIONS.find((d) => d.id === selectedDestId);
    if (dest) {
      if (dest.category !== 'Master') {
        setCategory(dest.category);
      }
      if (dest.subject && dest.subject !== 'General') {
        setSubject(dest.subject);
      }
    }
  }, [selectedDestId]);

  if (!isOpen) return null;

  const currentDest = UPLOAD_DESTINATIONS.find((d) => d.id === selectedDestId) || UPLOAD_DESTINATIONS[0];

  // Convert Google Drive view link to direct download / preview
  const formatDriveLink = (url: string) => {
    const trimmed = url.trim();
    const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/id=([a-zA-Z0-9_-]+)/);
    if (driveMatch && driveMatch[1]) {
      const fileId = driveMatch[1];
      return {
        id: fileId,
        previewUrl: `https://drive.google.com/file/d/${fileId}/preview`,
        downloadUrl: `https://drive.google.com/uc?export=download&id=${fileId}`
      };
    }
    return {
      id: `doc_${Date.now()}`,
      previewUrl: trimmed,
      downloadUrl: trimmed
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Please enter a document title.');
      return;
    }

    if (!directLink.trim()) {
      setErrorMessage('Please enter a Google Drive link or file ID.');
      return;
    }

    const finalSubject = subject === 'Other' ? (customSubject.trim() || 'General') : subject;
    setIsSubmitting(true);

    try {
      const drive = formatDriveLink(directLink);
      const docId = drive.id;
      const previewUrl = drive.previewUrl;
      const downloadUrl = drive.downloadUrl;

      const formattedPath = topicPath.trim()
        ? `${category} > ${docType} > ${finalSubject} > ${topicPath.trim()}`
        : `${category} > ${docType} > ${finalSubject}${semester ? ` > ${semester}` : ''}`;

      const targetCategory = docType === 'Syllabus' ? 'Syllabus' : (docType === 'PYQ' ? 'PYQ' : category);

      const newDoc: StudyDoc = {
        id: docId,
        title: title.trim(),
        path: formattedPath,
        category: targetCategory,
        subject: finalSubject,
        semester: semester,
        modifiedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        fileExtension: 'pdf',
        downloadUrl: downloadUrl,
        previewUrl: previewUrl,
        docType: docType,
        uploadedBy: adminName,
      };

      // Persist to backend server API
      try {
        await fetch('/api/documents', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newDoc),
        });
      } catch (err) {
        console.warn('Backend document save warning:', err);
      }

      onAddDocument(newDoc);
      setIsSubmitting(false);
      onClose();
    } catch (err: any) {
      setIsSubmitting(false);
      setErrorMessage(err.message || 'Failed to add document link. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <HardDrive className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                Add Drive Document to Portal
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Directly link files stored in your college Google Drive
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1-Click Direct Drive Upload Banner */}
        <div className="px-5 py-2.5 bg-emerald-50 dark:bg-emerald-950/30 border-b border-emerald-100 dark:border-emerald-900/40 flex items-center justify-between gap-3 text-xs">
          <span className="text-emerald-800 dark:text-emerald-300 font-medium">
            Upload files directly to the Google Drive folder?
          </span>
          <a
            href={MASTER_DRIVE_FOLDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-1 px-2.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] shrink-0 shadow-sm"
          >
            <span>Open Google Drive</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 overflow-y-auto max-h-[75vh]">
          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Document Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Document Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., BSc I Chemistry Syllabus, Thermodynamics Notes..."
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 font-medium"
            />
          </div>

          {/* Google Drive Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Google Drive Link / File URL *
            </label>
            <input
              type="text"
              required
              value={directLink}
              onChange={(e) => setDirectLink(e.target.value)}
              placeholder="https://drive.google.com/file/d/1.../view or file ID"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
            />
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
              Paste the Google Drive Share or Preview link here.
            </p>
          </div>

          {/* Folder & Document Classification Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Folder / Class *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              >
                <option value="B.Sc-I">B.Sc-I</option>
                <option value="B.Sc-II">B.Sc-II</option>
                <option value="B.Sc-III">B.Sc-III</option>
                <option value="Syllabus">Syllabus</option>
                <option value="Notes">Notes</option>
                <option value="PYQ">Question Papers (PYQ)</option>
                <option value="Practical">Practicals</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Document Type *
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as any)}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              >
                <option value="Notes">Notes</option>
                <option value="Syllabus">Syllabus</option>
                <option value="Practical">Practical Handbook</option>
                <option value="PYQ">Question Paper (PYQ)</option>
                <option value="Handbook">Chart / Reference</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Subject & Semester */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Subject *
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              >
                <option value="Chemistry">Chemistry</option>
                <option value="Physics">Physics</option>
                <option value="Botany">Botany</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Zoology">Zoology</option>
                <option value="Electronics">Electronics</option>
                <option value="General">General / All Subjects</option>
                <option value="Other">Other Subject</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/25"
              >
                <option value="Sem-I">Semester I</option>
                <option value="Sem-II">Semester II</option>
                <option value="Sem-I & II">Sem I & II (Annual)</option>
                <option value="Sem-III">Semester III</option>
                <option value="Sem-IV">Semester IV</option>
                <option value="Sem-III & IV">Sem III & IV</option>
                <option value="Sem-V">Semester V</option>
                <option value="Sem-VI">Semester VI</option>
                <option value="Sem-V & VI">Sem V & VI</option>
              </select>
            </div>
          </div>

          {subject === 'Other' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Custom Subject Name
              </label>
              <input
                type="text"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder="Enter subject name..."
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Adding...' : 'Add to Portal'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
