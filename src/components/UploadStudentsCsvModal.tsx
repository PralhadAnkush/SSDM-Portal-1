import React, { useState, useRef } from 'react';
import { StudentRecord } from '../types';
import { X, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Users, Download } from 'lucide-react';

interface UploadStudentsCsvModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBulkAddStudents: (students: StudentRecord[]) => void;
  currentCount: number;
}

export const UploadStudentsCsvModal: React.FC<UploadStudentsCsvModalProps> = ({
  isOpen,
  onClose,
  onBulkAddStudents,
  currentCount,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedStudents, setParsedStudents] = useState<StudentRecord[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const parseCsvText = (text: string) => {
    try {
      const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
      if (lines.length < 2) {
        setErrorMessage('The CSV file appears to be empty or has no data rows.');
        return;
      }

      // Read header
      const headerLine = lines[0].toLowerCase();
      const rows = lines.slice(1);

      const parsed: StudentRecord[] = [];
      let nextSr = currentCount + 1;

      for (let i = 0; i < rows.length; i++) {
        const rawRow = rows[i].trim();
        if (!rawRow) continue;

        // Simple CSV split with quote handling
        const values: string[] = [];
        let inQuotes = false;
        let currentValue = '';

        for (let ch = 0; ch < rawRow.length; ch++) {
          const char = rawRow[ch];
          if (char === '"' || char === "'") {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            values.push(currentValue.trim());
            currentValue = '';
          } else {
            currentValue += char;
          }
        }
        values.push(currentValue.trim());

        // Parse fields
        // Typical format: [Sr, Name, Mobile, Password, Status, Role, Admin, Session]
        // or: [Name, Password, Mobile, ...]
        if (values.length >= 2) {
          let name = '';
          let password = '';
          let mobile = '';
          let status: 'Allow' | 'Deny' = 'Allow';
          let role: 'Editor' | 'User' = 'User';
          let admin: 'Yes' | 'No' = 'No';
          let sessionMode: 'Unlimited' | 'Limited' = 'Unlimited';

          // Detect columns by length or header order
          if (values.length >= 4 && isNaN(Number(values[0])) === false) {
            // First column is Sr. No
            name = values[1];
            mobile = values[2] || '';
            password = values[3] || name.split(' ')[0] || '123456';
            if (values[4]) status = values[4].toLowerCase().includes('deny') ? 'Deny' : 'Allow';
            if (values[5]) role = values[5].toLowerCase().includes('editor') ? 'Editor' : 'User';
            if (values[6]) admin = values[6].toLowerCase().includes('yes') ? 'Yes' : 'No';
            if (values[8]) sessionMode = values[8].toLowerCase().includes('limited') ? 'Limited' : 'Unlimited';
          } else {
            // First column is Name
            name = values[0];
            password = values[1] || name.split(' ')[0] || '123456';
            mobile = values[2] || '';
            if (values[3]) status = values[3].toLowerCase().includes('deny') ? 'Deny' : 'Allow';
          }

          if (name.trim()) {
            parsed.push({
              srNo: String(nextSr++),
              name: name.replace(/^["']|["']$/g, '').trim(),
              password: password.replace(/^["']|["']$/g, '').trim(),
              mobile: mobile.replace(/^["']|["']$/g, '').trim(),
              status,
              role,
              admin,
              sessionMode,
              activeSession: '',
            });
          }
        }
      }

      if (parsed.length === 0) {
        setErrorMessage('Could not find valid student rows. Please check CSV format.');
      } else {
        setParsedStudents(parsed);
        setErrorMessage('');
      }
    } catch (err: any) {
      setErrorMessage(`Failed to parse CSV: ${err.message}`);
    }
  };

  const handleFileChange = (selected: File) => {
    setFile(selected);
    setErrorMessage('');
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      parseCsvText(content);
    };
    reader.readAsText(selected);
  };

  const handleDownloadSampleCsv = () => {
    const sample = `Sr. No.,Name of Student,Mobile Number,Password of the student,Allow / Deny,Editor / User,Admin,Active Device Token,Session Mode\n1,Prashant Patil,9876543210,Prashant@123,Allow,User,No,,Unlimited\n2,Snehal More,9876543211,Snehal@123,Allow,User,No,,Unlimited\n3,Vikas Shinde,9876543212,Vikas@123,Allow,User,No,,Limited`;
    const blob = new Blob([sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'SSDM_Students_Upload_Sample.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleImport = () => {
    if (parsedStudents.length === 0) {
      setErrorMessage('No students to import.');
      return;
    }
    setIsProcessing(true);
    onBulkAddStudents(parsedStudents);
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                Bulk Upload Student Records (CSV)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload CSV or Excel file with Student Names, Passwords & Mobile
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-xs text-red-600 dark:text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Sample CSV Download Bar */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-3 text-xs">
            <div>
              <strong className="block text-slate-800 dark:text-slate-200 font-semibold">
                CSV Template Format
              </strong>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Columns: Sr. No., Name, Mobile, Password, Allow/Deny, Editor/User, Session Mode
              </span>
            </div>
            <button
              type="button"
              onClick={handleDownloadSampleCsv}
              className="py-1.5 px-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[11px] flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Sample CSV</span>
            </button>
          </div>

          {/* Upload Drop Zone */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.txt"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileChange(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-400 rounded-2xl p-6 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all"
          >
            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Upload className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  {file ? file.name : 'Click to choose or drop student CSV file here'}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Supported format: .csv, comma-separated values
                </span>
              </div>
            </div>
          </div>

          {/* Parsed Preview Table */}
          {parsedStudents.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>Found {parsedStudents.length} Students in CSV</span>
                </span>
                <span className="text-slate-500 text-[11px]">Previewing first 5</span>
              </div>

              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden max-h-48 overflow-y-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold sticky top-0">
                    <tr>
                      <th className="p-2">#</th>
                      <th className="p-2">Student Name</th>
                      <th className="p-2">Password</th>
                      <th className="p-2">Mobile</th>
                      <th className="p-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {parsedStudents.slice(0, 10).map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-2 font-mono">{s.srNo}</td>
                        <td className="p-2 font-semibold">{s.name}</td>
                        <td className="p-2 font-mono">{s.password}</td>
                        <td className="p-2 font-mono">{s.mobile || '—'}</td>
                        <td className="p-2">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            s.status === 'Allow' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-red-100 text-red-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={parsedStudents.length === 0 || isProcessing}
            onClick={handleImport}
            className="py-2.5 px-5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Users className="w-4 h-4 text-slate-950" />
            <span>Import {parsedStudents.length} Students to Roster</span>
          </button>
        </div>
      </div>
    </div>
  );
};
