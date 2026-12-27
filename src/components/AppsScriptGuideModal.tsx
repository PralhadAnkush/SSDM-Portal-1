import React, { useState } from 'react';
import { X, Copy, Check, FileCode, ExternalLink, HelpCircle, AlertCircle, Sparkles, FolderSync, ShieldCheck } from 'lucide-react';

interface AppsScriptGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: 'en' | 'mr';
}

export const APPS_SCRIPT_SOURCE_CODE = `/**
 * =========================================================================
 * SSDM B.Sc Academic Portal - Google Apps Script Backend Engine
 * Handles:
 * 1. 8-Column Student Roster & Live Auth (Allow / Deny, Password, Session Lock)
 * 2. Instant Zero-Delay Google Drive Scanner (DriveApp native integration)
 * =========================================================================
 */

var MASTER_DRIVE_FOLDER_ID = "1rq7rBMW6h8khx2dzuHEUi2gLz8a8_8-L";

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) ? e.parameter.action : "get_students";
  
  if (action === "get_drive_files") {
    return handleGetDriveFiles(e);
  }
  
  return handleGetStudents();
}

function doPost(e) {
  try {
    var rawData = e.postData.contents;
    var data = JSON.parse(rawData);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var rows = sheet.getDataRange().getValues();
    
    var action = data.action;
    var targetName = (data.name || "").trim().toLowerCase();
    
    // ACTION 1: Web Login - Device Lock
    if (action === "web_login") {
      var token = data.token || "";
      var found = false;
      
      for (var i = 1; i < rows.length; i++) {
        var studentName = String(rows[i][1] || "").trim().toLowerCase();
        if (studentName === targetName) {
          found = true;
          sheet.getRange(i + 1, 7).setValue(token); // Column G: activeSession
          return createJsonResponse({ status: "success", message: "Device lock registered" });
        }
      }
      return createJsonResponse({ status: "error", message: "Student not found" });
    }
    
    // ACTION 2: Web Logout or Reset Session Lock
    if (action === "web_logout" || action === "reset_session") {
      for (var i = 1; i < rows.length; i++) {
        var studentName = String(rows[i][1] || "").trim().toLowerCase();
        if (studentName === targetName) {
          sheet.getRange(i + 1, 7).setValue(""); // Clear Column G
          return createJsonResponse({ status: "success", message: "Session lock cleared" });
        }
      }
      return createJsonResponse({ status: "error", message: "Student not found" });
    }
    
    // ACTION 3: Toggle Status (Allow / Deny)
    if (action === "toggle_status") {
      var newStatus = data.status || "Allow";
      for (var i = 1; i < rows.length; i++) {
        var studentName = String(rows[i][1] || "").trim().toLowerCase();
        if (studentName === targetName) {
          sheet.getRange(i + 1, 4).setValue(newStatus); // Column D
          return createJsonResponse({ status: "success", statusVal: newStatus });
        }
      }
      return createJsonResponse({ status: "error", message: "Student not found" });
    }
    
    // ACTION 4: Add New Student
    if (action === "add_student") {
      var nextSr = sheet.getLastRow();
      sheet.appendRow([
        nextSr,
        data.name || "",
        data.password || "",
        data.permission || "Allow",
        data.role || "User",
        data.admin || "No",
        "",
        data.sessionMode || "Unlimited"
      ]);
      return createJsonResponse({ status: "success", message: "Student added" });
    }
    
    return createJsonResponse({ status: "error", message: "Unknown action" });
  } catch (err) {
    return createJsonResponse({ status: "error", message: err.toString() });
  }
}

function handleGetStudents() {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var values = sheet.getDataRange().getValues();
    var students = [];
    
    // Row 0 is Header
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      if (!row[1]) continue; // Skip empty rows
      
      students.push({
        srNo: String(row[0] || i),
        name: String(row[1] || "").trim(),
        password: String(row[2] || "").trim(),
        status: String(row[3] || "Deny").trim(),
        role: String(row[4] || "User").trim(),
        admin: String(row[5] || "No").trim(),
        activeSession: String(row[6] || "").trim(),
        sessionMode: String(row[7] || "Unlimited").trim()
      });
    }
    
    return createJsonResponse({ status: "success", count: students.length, students: students });
  } catch (err) {
    return createJsonResponse({ status: "error", message: err.toString() });
  }
}

function handleGetDriveFiles(e) {
  try {
    var folderId = (e && e.parameter && e.parameter.folderId) ? e.parameter.folderId : MASTER_DRIVE_FOLDER_ID;
    var folder = DriveApp.getFolderById(folderId);
    var filesIter = folder.getFiles();
    var fileList = [];
    
    while (filesIter.hasNext()) {
      var file = filesIter.next();
      fileList.push({
        id: file.getId(),
        name: file.getName(),
        mimeType: file.getMimeType(),
        size: file.getSize(),
        lastUpdated: file.getLastUpdated().toISOString(),
        url: file.getUrl(),
        downloadUrl: "https://drive.google.com/uc?export=download&id=" + file.getId()
      });
    }
    
    return createJsonResponse({ status: "success", folderName: folder.getName(), count: fileList.length, files: fileList });
  } catch (err) {
    return createJsonResponse({ status: "error", message: err.toString() });
  }
}

function createJsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
`;

export const AppsScriptGuideModal: React.FC<AppsScriptGuideModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
}) => {
  const [copied, setCopied] = useState(false);
  const isMr = language === 'mr';

  if (!isOpen) return null;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SOURCE_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <FileCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight flex items-center gap-2">
                <span>{isMr ? 'Google Apps Script आणि Sheet सेटअप मार्गदर्शक' : 'Google Apps Script & Sheet Setup Guide'}</span>
                <span className="text-[10px] bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 px-2 py-0.5 rounded-full font-bold">
                  8-Column Engine
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {isMr
                  ? 'गुगल शीट आणि ड्राईव्ह या वेब ॲपशी रिअल-टाइम जोडण्यासाठीची पायरी-दर-पायरी माहिती'
                  : 'Step-by-step instructions to connect Google Sheet & Drive live with this app'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
          {/* Key Answer 1: Why Drive docs don't show immediately & how to fix */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 text-slate-800 dark:text-slate-200 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-900 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{isMr ? 'गुगल ड्राईव्हमधील नवीन फाईल्स लगेच का दिसत नाहीत? (कारण आणि उपाय)' : 'Why newly added Google Drive files do not appear immediately?'}</span>
            </div>
            <div className="text-xs space-y-1.5 pl-6 text-slate-700 dark:text-slate-300">
              <p>
                <strong>{isMr ? 'कारण:' : 'Reason:'}</strong> {isMr 
                  ? 'गुगल ड्राईव्हच्या पब्लिक फोल्डरची वेब लिंक (drive.google.com/drive/folders) गुगलच्या सर्व्हरवर अनेक तास कॅश (Cache) राहते. त्यामुळे वेब क्रॉलरला लगेच नवीन फाईल्स सापडत नाहीत.'
                  : 'Google Drive caches public folder preview pages on its global CDN servers for hours. Simple folder scraping cannot instantly detect files without authenticated Drive API.'}
              </p>
              <p>
                <strong>{isMr ? 'उपाय १ (१-क्लिक ॲड):' : 'Solution 1 (Instant Add):'}</strong> {isMr
                  ? 'कॅटलॉग किंवा ॲडमिन पॅनलमधील "+ Add Document" बटणावर क्लिक करा आणि फाईलची ड्राईव्ह लिंक पेस्ट करा. ती फाईल १ सेकंदात सर्व विद्यार्थ्यांना लगेच दिसेल!'
                  : 'Click "+ Add Document" in Catalog or Admin, paste the Drive file link, and it immediately appears for all students with zero delay!'}
              </p>
              <p>
                <strong>{isMr ? 'उपाय २ (Apps Script Native Bridge):' : 'Solution 2 (Apps Script Native Bridge):'}</strong> {isMr
                  ? 'खाली दिलेल्या Apps Script मधील handleGetDriveFiles फंक्शन थेट तुमच्या गुगल ड्राईव्हमधील सर्व फाईल्स लाईव्ह स्कॅन करते!'
                  : 'The Google Apps Script below directly queries DriveApp to fetch all folder contents with 100% real-time accuracy.'}
              </p>
            </div>
          </div>

          {/* Step by step guide */}
          <div className="space-y-3">
            <h4 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm">
              <FolderSync className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>{isMr ? 'Google Apps Script कसे वापरावे? (Step-by-Step)' : 'How to Setup and Use Google Apps Script'}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Step 1: Apps Script उघडा</span>
                <p className="text-slate-600 dark:text-slate-400">
                  तुमची Google Sheet उघडा. वरच्या मेनूमध्ये <strong>Extensions (विस्तार)</strong> &gt; <strong>Apps Script</strong> वर क्लिक करा.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Step 2: कोड पेस्ट करा</span>
                <p className="text-slate-600 dark:text-slate-400">
                  तेथील जुना कोड हटवा आणि खाली दिलेला संपूर्ण कोड कॉपी करून पेस्ट करा. <strong>Save (Ctrl+S)</strong> दाबा.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Step 3: Deploy करा (Web App)</span>
                <p className="text-slate-600 dark:text-slate-400">
                  उजव्या कोपऱ्यात <strong>Deploy</strong> &gt; <strong>New deployment</strong> वर जा. <strong>Web app</strong> निवडा.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
                <span className="font-bold text-indigo-600 dark:text-indigo-400">Step 4: Permissions (परवानग्या)</span>
                <p className="text-slate-600 dark:text-slate-400">
                  <strong>Execute as:</strong> Me निवडा आणि <strong>Who has access:</strong> <strong>Anyone (कोणीही)</strong> निवडा. नंतर Deploy वर क्लिक करा.
                </p>
              </div>
            </div>
          </div>

          {/* 8-Column Sheet Format */}
          <div className="p-3.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900/50 space-y-2">
            <span className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5 text-xs">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>{isMr ? 'Google Sheet चे ८ कॉलम्स कसे असावेत:' : 'Required 8-Column Layout in Google Sheet:'}</span>
            </span>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] text-left border-collapse">
                <thead>
                  <tr className="bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 font-bold">
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col A</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col B</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col C</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col D</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col E</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col F</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col G</th>
                    <th className="p-1.5 border border-slate-200 dark:border-slate-800">Col H</th>
                  </tr>
                </thead>
                <tbody className="text-slate-600 dark:text-slate-400 font-mono text-[10px]">
                  <tr>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Sr.</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Name</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Password</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800 text-emerald-600 font-bold">Allow / Deny</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Editor / User</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Admin</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Device Lock</td>
                    <td className="p-1.5 border border-slate-200 dark:border-slate-800">Session Mode</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {isMr
                ? '⭐ Col D मध्ये "Allow" असेल तर त्या विद्यार्थ्याला अभ्यास साहित्य डाऊनलोड करण्याची परवानगी मिळते!'
                : '⭐ When Col D has "Allow", that student is granted full download permission to download files to device storage!'}
            </p>
          </div>

          {/* Complete Apps Script Code Box with 1-Click Copy */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                <FileCode className="w-3.5 h-3.5 text-indigo-500" />
                <span>{isMr ? 'संपूर्ण Google Apps Script कोड (तयार कोड):' : 'Complete Apps Script Code:'}</span>
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? (isMr ? 'कॉपी झाले!' : 'Copied!') : (isMr ? 'कोड कॉपी करा' : 'Copy Code')}</span>
              </button>
            </div>

            <div className="relative">
              <pre className="p-4 rounded-xl bg-slate-900 text-slate-200 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-64 border border-slate-800">
                <code>{APPS_SCRIPT_SOURCE_CODE}</code>
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="py-2 px-5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
          >
            {isMr ? 'समजले / बंद करा' : 'Got it / Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
