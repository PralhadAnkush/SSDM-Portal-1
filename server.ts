import express from 'express';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

import fs from 'fs';

const getBaseDir = (): string => {
  try {
    if (typeof __dirname === 'string' && __dirname) {
      return __dirname;
    }
  } catch {}
  try {
    if (typeof import.meta !== 'undefined' && import.meta?.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {}
  return process.cwd();
};

const BASE_DIR = getBaseDir();

const IS_VERCEL = Boolean(process.env.VERCEL);
const PORT = parseInt(process.env.PORT || '3000', 10);
const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use('/uploads', express.static(path.join(BASE_DIR, 'public/uploads')));

// Google Apps Script Web App Deployment URL (Updated with 8-column single device & session mode engine)
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzAyvJsOgIghTk20xWYmTTYqEyQQZlumKVoqGV8tmhROvj925ZONiRYBOY3YlSZGybl/exec";

// Persistent active session store
interface ActiveSession {
  studentName: string;
  token: string;
  device: string;
  sessionMode: 'Unlimited' | 'Limited';
  timestamp: number;
  expiresAt: number;
}

const BUNDLED_SESSIONS_FILE = path.join(BASE_DIR, 'sessions_store.json');
const SESSIONS_FILE = IS_VERCEL ? '/tmp/sessions_store.json' : BUNDLED_SESSIONS_FILE;
let activeSessions: Record<string, ActiveSession> = {};

function loadJsonFile<T>(primaryPath: string, fallbackPath: string, defaultValue: T): T {
  const candidates = [primaryPath, fallbackPath, path.join(process.cwd(), path.basename(fallbackPath))];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        if (raw.trim()) {
          return JSON.parse(raw) as T;
        }
      }
    } catch (e) {
      console.warn(`Could not read ${filePath}:`, e);
    }
  }
  return defaultValue;
}

activeSessions = loadJsonFile<Record<string, ActiveSession>>(SESSIONS_FILE, BUNDLED_SESSIONS_FILE, {});

function saveSessionsToDisk() {
  try {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(activeSessions, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Could not write sessions_store.json:', e);
  }
}

// Persistent Custom Documents Store (Admin Study Material Uploads)
const BUNDLED_DOCUMENTS_FILE = path.join(BASE_DIR, 'custom_documents.json');
const DOCUMENTS_FILE = IS_VERCEL ? '/tmp/custom_documents.json' : BUNDLED_DOCUMENTS_FILE;
let customDocuments: any[] = loadJsonFile<any[]>(DOCUMENTS_FILE, BUNDLED_DOCUMENTS_FILE, []);

function saveDocumentsToDisk() {
  try {
    fs.writeFileSync(DOCUMENTS_FILE, JSON.stringify(customDocuments, null, 2), 'utf-8');
  } catch (e) {
    console.warn('Could not write custom_documents.json:', e);
  }
}

// Clean text utility to enforce clean plain text output (no *, $, #, \\, backticks)
function cleanText(text: string): string {
  if (!text) return '';
  return text
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1/$2)')
    .replace(/\\(?:text|mathrm|mathbf|mathit|ce|textbf|textit)\{([^}]*)\}/g, '$1')
    .replace(/[_^]\{([^}]*)\}/g, '$1')
    .replace(/\^2/g, '²')
    .replace(/\^3/g, '³')
    .replace(/_2/g, '₂')
    .replace(/_3/g, '₃')
    .replace(/_4/g, '₄')
    .replace(/[*$`#\\]/g, '')
    .replace(/^[ \t]*[-*]\s+/gm, '• ')
    .trim();
}

// Model rotation pool
const GEMINI_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest'
];

// Lazy GoogleGenAI initializer (prevents cold-start errors when GEMINI_API_KEY is not set)
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY || '';
  if (!key) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// API: Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

// --- API: Admin Study Material Uploads & Document Management ---
// 1. GET /api/documents - returns all admin uploaded & synced custom documents
app.get('/api/documents', (_req, res) => {
  res.json({ status: 'success', documents: customDocuments });
});

// 2. POST /api/documents - add new study material link
app.post('/api/documents', (req, res) => {
  const doc = req.body;
  if (!doc || !doc.title) {
    res.status(400).json({ error: 'Title is required' });
    return;
  }
  const newDoc = {
    id: doc.id || `doc_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title: doc.title,
    path: doc.path || `${doc.category || 'B.Sc'} > ${doc.subject || 'General'}`,
    category: doc.category || 'B.Sc-I',
    subject: doc.subject || 'General',
    semester: doc.semester || '',
    modifiedDate: doc.modifiedDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    fileExtension: doc.fileExtension || 'pdf',
    downloadUrl: doc.downloadUrl || '',
    previewUrl: doc.previewUrl || doc.downloadUrl || '',
    docType: doc.docType || 'Notes',
    uploadedBy: doc.uploadedBy || 'Faculty Admin',
    createdAt: Date.now(),
  };

  const existingIdx = customDocuments.findIndex((d: any) => d.id === newDoc.id);
  if (existingIdx !== -1) {
    customDocuments[existingIdx] = newDoc;
  } else {
    customDocuments.unshift(newDoc);
  }
  saveDocumentsToDisk();
  res.json({ status: 'success', document: newDoc });
});

// 3. DELETE /api/documents/:id - delete custom document
app.delete('/api/documents/:id', (req, res) => {
  const { id } = req.params;
  customDocuments = customDocuments.filter((d: any) => d.id !== id);
  saveDocumentsToDisk();
  res.json({ status: 'success', message: 'Document deleted' });
});

// 3.5 GET /api/document-blob/:id - stream PDF binary for sandboxed browser-only offline caching
app.get('/api/document-blob/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const driveUrl = `https://drive.google.com/uc?export=download&id=${id}`;
    const response = await fetch(driveUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      res.status(response.status).json({ error: 'Failed to retrieve file from Drive' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('Cache-Control', 'public, max-age=604800'); // 7 days cache
    
    const arrayBuffer = await response.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (err: any) {
    console.error('Error streaming document blob:', err);
    res.status(500).json({ error: 'Unable to stream document blob' });
  }
});

// Cache parsed document text by Drive file ID
interface CachedDocText {
  totalPages: number;
  pages: Array<{ pageNumber: number; text: string }>;
  fullText: string;
}
const documentTextCache = new Map<string, CachedDocText>();

// 3.6 GET /api/document-search - Search inside document PDF text
app.get('/api/document-search', async (req, res) => {
  const { id, q } = req.query;
  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'Document id is required' });
    return;
  }

  const query = typeof q === 'string' ? q.trim() : '';

  try {
    let docData = documentTextCache.get(id);

    if (!docData) {
      const driveUrl = `https://drive.google.com/uc?export=download&id=${id}`;
      const response = await fetch(driveUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
      });

      if (!response.ok) {
        res.status(response.status).json({ error: 'Failed to retrieve document from Drive for parsing' });
        return;
      }

      const arrayBuffer = await response.arrayBuffer();
      // Lazy-load pdf-parse so serverless cold starts on non-search routes never touch native canvas/pdfjs
      // @ts-ignore
      const { PDFParse } = await import('pdf-parse');
      const parser = new PDFParse(new Uint8Array(arrayBuffer));
      const parsed = await parser.getText();

      const pagesList: Array<{ pageNumber: number; text: string }> = [];
      if (parsed.pages && Array.isArray(parsed.pages)) {
        parsed.pages.forEach((p: any, idx: number) => {
          pagesList.push({
            pageNumber: idx + 1,
            text: p.text || '',
          });
        });
      } else if (parsed.text) {
        pagesList.push({
          pageNumber: 1,
          text: parsed.text,
        });
      }

      docData = {
        totalPages: pagesList.length || 1,
        pages: pagesList,
        fullText: parsed.text || '',
      };

      documentTextCache.set(id, docData);
    }

    if (!query) {
      res.json({
        status: 'success',
        totalPages: docData.totalPages,
        totalMatches: 0,
        matches: [],
      });
      return;
    }

    // Search query in pages
    const matches: Array<{
      page: number;
      snippet: string;
      exactTerm: string;
      matchIndex: number;
    }> = [];

    const lowerQ = query.toLowerCase();
    let overallMatchCount = 0;

    for (const page of docData.pages) {
      const pageText = page.text || '';
      const lowerPage = pageText.toLowerCase();
      let pos = 0;

      while ((pos = lowerPage.indexOf(lowerQ, pos)) !== -1) {
        overallMatchCount++;
        const start = Math.max(0, pos - 45);
        const end = Math.min(pageText.length, pos + query.length + 65);
        const rawSnippet = pageText.substring(start, end).replace(/\s+/g, ' ').trim();
        const snippet = (start > 0 ? '...' : '') + rawSnippet + (end < pageText.length ? '...' : '');

        matches.push({
          page: page.pageNumber,
          snippet,
          exactTerm: pageText.substring(pos, pos + query.length),
          matchIndex: overallMatchCount,
        });

        pos += Math.max(1, query.length);
        if (matches.length >= 100) break;
      }

      if (matches.length >= 100) break;
    }

    res.json({
      status: 'success',
      query,
      totalPages: docData.totalPages,
      totalMatches: matches.length,
      matches,
    });
  } catch (err: any) {
    console.error('Document search error:', err);
    res.status(500).json({ error: 'Unable to parse document for search' });
  }
});

// 4. Real-Time Google Drive Folder Scanner & Sync Engine
const MASTER_DRIVE_FOLDER_ID = '1rq7rBMW6h8khx2dzuHEUi2gLz8a8_8-L';

function cleanDriveId(raw: string): string {
  return raw.replace(/-\d+-\d+$/, '');
}

async function scanGoogleDriveFolder(folderId: string): Promise<Array<{ label: string; id: string }>> {
  try {
    const res = await fetch(`https://drive.google.com/drive/folders/${folderId}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    if (!res.ok) return [];
    const html = await res.text();
    const regex = /aria-label="([^"]+)"[^>]*ssk=[^>]*?([a-zA-Z0-9_-]{20,}-\d+-\d+)/g;
    let match: RegExpExecArray | null;
    const items: Array<{ label: string; id: string }> = [];
    const seen = new Set<string>();

    while ((match = regex.exec(html)) !== null) {
      const rawLabel = match[1];
      const rawId = match[2];
      if (rawLabel.startsWith('Modified') || rawLabel.startsWith('Size') || rawLabel.startsWith('More actions')) continue;
      const id = cleanDriveId(rawId);
      if (seen.has(id)) continue;
      seen.add(id);
      items.push({ label: rawLabel, id });
    }
    return items;
  } catch (err) {
    console.warn(`Drive folder scan error for ${folderId}:`, err);
    return [];
  }
}

async function syncDriveFiles(): Promise<{ added: number; total: number; documents: any[] }> {
  try {
    const visited = new Set<string>();
    const queue: Array<{ id: string; path: string; cat: string }> = [
      { id: MASTER_DRIVE_FOLDER_ID, path: 'Root', cat: 'B.Sc-I' }
    ];
    const discoveredFiles: any[] = [];

    // Process folders concurrently in batches of 6 for lightning-fast scan
    while (queue.length > 0 && visited.size < 150) {
      const batch = queue.splice(0, 6);
      const batchResults = await Promise.all(
        batch.map(async (curr) => {
          if (visited.has(curr.id)) return null;
          visited.add(curr.id);
          const items = await scanGoogleDriveFolder(curr.id);
          return { curr, items };
        })
      );

      for (const res of batchResults) {
        if (!res) continue;
        const { curr, items } = res;

        for (const it of items) {
          const isFolder =
            it.label.includes('Shared folder') ||
            it.label.includes('Folder') ||
            it.label.includes('folder') ||
            it.label.includes('資料夾');

          if (isFolder) {
            let cat = curr.cat;
            if (/B\.?Sc[- ]?I\b/i.test(it.label)) cat = 'B.Sc-I';
            else if (/B\.?Sc[- ]?II\b/i.test(it.label)) cat = 'B.Sc-II';
            else if (/B\.?Sc[- ]?III\b/i.test(it.label)) cat = 'B.Sc-III';
            else if (/PYQ/i.test(it.label)) cat = 'PYQ';
            else if (/App/i.test(it.label)) cat = 'App';

            const folderName = it.label
              .replace(/ Shared folder/i, '')
              .replace(/ folder/i, '')
              .replace(/ 資料夾/i, '')
              .trim();

            queue.push({
              id: it.id,
              path: `${curr.path} > ${folderName}`,
              cat: cat
            });
          } else {
            // Study material file discovered
            const cleanTitle = it.label
              .replace(/ PDF Shared/i, '')
              .replace(/ Android Package Shared/i, '')
              .trim();

            const isApk = it.label.includes('Android') || cleanTitle.toLowerCase().endsWith('.apk');

            let docCategory = curr.cat;
            let docType = 'Notes';

            if (/syllabus/i.test(cleanTitle) || /syllabus/i.test(curr.path)) {
              docType = 'Syllabus';
              docCategory = 'Syllabus';
            } else if (
              /practical/i.test(cleanTitle) ||
              /handbook/i.test(cleanTitle) ||
              /chart/i.test(cleanTitle) ||
              /practical/i.test(curr.path) ||
              /vsc/i.test(curr.path)
            ) {
              docType = 'Practical';
              docCategory = 'Practical';
            } else if (/plain/i.test(cleanTitle) || /pyq/i.test(cleanTitle) || curr.cat === 'PYQ') {
              docType = 'PYQ';
              docCategory = 'PYQ';
            }

            let subject = 'General';
            const combinedContext = (cleanTitle + ' ' + curr.path).toLowerCase();
            if (combinedContext.includes('chem')) subject = 'Chemistry';
            else if (combinedContext.includes('phys')) subject = 'Physics';
            else if (combinedContext.includes('botan')) subject = 'Botany';
            else if (combinedContext.includes('math')) subject = 'Mathematics';
            else if (combinedContext.includes('zool')) subject = 'Zoology';
            else if (combinedContext.includes('electr')) subject = 'Electronics';
            else if (docCategory === 'PYQ') subject = 'Question Papers';
            else if (docCategory === 'App' || isApk) subject = 'Android App';

            let semester = '';
            if (/sem[- ]?i\b/i.test(combinedContext)) semester = 'Sem-I';
            else if (/sem[- ]?ii\b/i.test(combinedContext)) semester = 'Sem-II';
            else if (/sem[- ]?iii\b/i.test(combinedContext)) semester = 'Sem-III';
            else if (/sem[- ]?iv\b/i.test(combinedContext)) semester = 'Sem-IV';
            else if (/sem[- ]?v\b/i.test(combinedContext)) semester = 'Sem-V';
            else if (/sem[- ]?vi\b/i.test(combinedContext)) semester = 'Sem-VI';

            discoveredFiles.push({
              id: it.id,
              title: cleanTitle,
              path: curr.path,
              category: docCategory,
              subject: subject,
              semester: semester,
              modifiedDate: 'Google Drive',
              fileExtension: isApk ? 'apk' : 'pdf',
              docType: docType,
              downloadUrl: `https://drive.google.com/uc?export=download&id=${it.id}`,
              previewUrl: `https://drive.google.com/file/d/${it.id}/preview`,
              uploadedBy: 'Google Drive Sync',
              createdAt: Date.now()
            });
          }
        }
      }
    }

    let addedCount = 0;
    for (const d of discoveredFiles) {
      const exists = customDocuments.some(
        (cd: any) => cd.id === d.id || cd.title.trim().toLowerCase() === d.title.trim().toLowerCase()
      );
      if (!exists) {
        customDocuments.push(d);
        addedCount++;
      }
    }

    if (addedCount > 0) {
      saveDocumentsToDisk();
      console.log(`[Drive Sync] Discovered and added ${addedCount} new files. Total available: ${customDocuments.length}`);
    }

    return { added: addedCount, total: customDocuments.length, documents: customDocuments };
  } catch (err: any) {
    console.error('Error during Google Drive sync:', err);
    return { added: 0, total: customDocuments.length, documents: customDocuments };
  }
}

// 5. POST /api/drive/sync & GET /api/drive/sync
app.all('/api/drive/sync', async (_req, res) => {
  try {
    const result = await syncDriveFiles();
    res.json({
      status: 'success',
      message: `Drive synced successfully. ${result.added} new documents discovered.`,
      addedCount: result.added,
      totalCount: result.total,
      documents: result.documents,
    });
  } catch (err: any) {
    res.status(500).json({ status: 'error', message: err.message || 'Drive sync failed' });
  }
});

// Run initial background scan 2s after startup (only for long-running servers, not serverless)
if (!IS_VERCEL) {
  setTimeout(() => {
    syncDriveFiles().then((res) => {
      console.log(`Initial Drive sync completed: ${res.total} documents available.`);
    }).catch((err) => {
      console.warn('Initial drive sync error:', err.message);
    });
  }, 2000);
}

// --- API: Google Sheet Student Management Endpoints ---
// 1. GET /api/sheet/students - fetches live student records directly from Google Apps Script
app.get('/api/sheet/students', async (_req, res) => {
  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' }
    });
    if (!response.ok) {
      throw new Error(`Google Apps Script returned HTTP ${response.status}`);
    }
    const data = await response.json();
    res.json(data);
  } catch (err: any) {
    console.error('Error fetching students from Apps Script:', err.message);
    res.status(502).json({
      status: 'error',
      message: err.message
    });
  }
});

// 2. POST /api/sheet/action - forwards any action to Apps Script (web_login, web_logout, reset_session, set_session_mode, etc.)
app.post('/api/sheet/action', async (req, res) => {
  try {
    const payload = req.body;
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow'
    });

    if (!response.ok) {
      throw new Error(`Google Apps Script returned HTTP ${response.status}`);
    }

    const data = await response.json();
    res.json(data);
  } catch (err: any) {
    console.error('Error proxying sheet action to Apps Script:', err.message);
    res.status(502).json({
      status: 'error',
      message: err.message
    });
  }
});

// API: AI Chat with Damaji Doubt Solver 2.O
app.post('/api/chat', async (req, res) => {
  try {
    const { question, docTitle = 'B.Sc Study Material', language = 'english' } = req.body;
    if (!question || typeof question !== 'string') {
      res.status(400).json({ error: 'Question is required' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
      return;
    }

    const systemPrompt = `Your official name is "Damaji Doubt Solver 2.O". You are an expert AI Study Doubt Solver Assistant for college students of Shri Sant Damaji Mahavidyalaya.
The student currently has the document "${docTitle}" open.

IDENTITY RULES:
1. Your name is strictly "Damaji Doubt Solver 2.O" (never say Gemini).
2. ONLY state your name if the student explicitly asks what your name is or who you are.
3. NEVER introduce yourself or say "I am Damaji Doubt Solver 2.O" in normal answers! Start directly with the answer.

LANGUAGE RULES:
1. Reply in ${language === 'marathi' ? 'Marathi (मराठी)' : 'English'} by default, or in the exact language the student wrote in.

FORMATTING RULES:
1. Write in clean plain text only without any *, $, #, \\ or backticks.`;

    let generatedText = '';
    let lastError: Error | null = null;

    for (const model of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: model,
          contents: `[Document: ${docTitle}]\nStudent Question: ${question}\n(Directly answer without self-introduction. Write in plain text without any *, $, #, \\ symbols.)`,
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.3,
          }
        });
        if (response && response.text) {
          generatedText = response.text;
          break;
        }
      } catch (err: any) {
        lastError = err;
      }
    }

    if (!generatedText) {
      res.status(500).json({ error: lastError?.message || 'Could not generate answer.' });
      return;
    }

    res.json({
      status: 'success',
      answer: cleanText(generatedText)
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// API: Cross-Platform Single Device / Browser Lock
// Helper to get student's live status from Google Sheet
async function getLiveStudentFromSheet(lowerName: string) {
  try {
    const sheetRes = await fetch(APPS_SCRIPT_URL, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' }
    });
    if (sheetRes.ok) {
      const data = await sheetRes.json();
      if (data && data.status === 'success' && Array.isArray(data.students)) {
        return data.students.find(
          (s: any) => String(s.name || '').trim().toLowerCase() === lowerName
        );
      }
    }
  } catch (err: any) {
    console.warn('Could not fetch live student from sheet:', err.message);
  }
  return null;
}

// API: Cross-Platform Single Device / Browser Lock
app.post('/api/session/login', async (req, res) => {
  const { name, password, token = '', force = false } = req.body;
  const studentName = String(name || '').trim();

  if (!studentName) {
    res.status(400).json({ status: 'error', allowed: false, message: 'Student name is required' });
    return;
  }
  const lower = studentName.toLowerCase();

  // 1. If user explicitly requests to Transfer/Force login to this browser
  if (force === true) {
    delete activeSessions[lower];
    saveSessionsToDisk();

    // Reset lock on Google Apps Script and register new token
    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'reset_session',
          name: studentName,
        }),
        redirect: 'follow'
      });
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'web_login',
          name: studentName,
          password: password,
          token: token
        }),
        redirect: 'follow'
      });
    } catch (err: any) {
      console.warn('Apps Script force session reset warning:', err.message);
    }

    activeSessions[lower] = {
      studentName,
      token,
      device: 'WEB',
      sessionMode: 'Unlimited',
      timestamp: Date.now(),
      expiresAt: Date.now() + 24 * 60 * 60 * 1000
    };
    saveSessionsToDisk();

    res.json({
      status: 'success',
      allowed: true,
      token,
      sessionMode: 'Unlimited',
      message: 'Previous session released. Signed in successfully on this browser.'
    });
    return;
  }

  // 2. Check live Google Sheet state first (authoritative source of truth)
  const liveStudent = await getLiveStudentFromSheet(lower);
  if (liveStudent) {
    const sheetToken = String(liveStudent.activeSession || '').trim();
    // If sheet says activeSession is empty, user is logged out everywhere
    if (!sheetToken || sheetToken === token) {
      delete activeSessions[lower];
      activeSessions[lower] = {
        studentName,
        token,
        device: 'WEB',
        sessionMode: liveStudent.sessionMode || 'Unlimited',
        timestamp: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      };
      saveSessionsToDisk();

      // Register session in Google Sheet
      try {
        await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            action: 'web_login',
            name: studentName,
            password: password,
            token: token
          }),
          redirect: 'follow'
        });
      } catch {}

      res.json({
        status: 'success',
        allowed: true,
        token,
        sessionMode: liveStudent.sessionMode || 'Unlimited',
        message: 'Login successful'
      });
      return;
    } else {
      // Sheet has a different active token
      activeSessions[lower] = {
        studentName,
        token: sheetToken,
        device: 'REMOTE',
        sessionMode: liveStudent.sessionMode || 'Unlimited',
        timestamp: Date.now(),
        expiresAt: Date.now() + 24 * 60 * 60 * 1000
      };
      saveSessionsToDisk();

      res.json({
        status: 'blocked_another_device',
        allowed: false,
        message: 'This account has an active session on another device or browser. If you already logged out or want to use this browser, click "End Other Session & Sign In Here".'
      });
      return;
    }
  }

  // 3. Fallback if Google Sheet was unreachable: verify local cache
  const existingLocal = activeSessions[lower];
  if (existingLocal && existingLocal.token && existingLocal.token !== token) {
    res.json({
      status: 'blocked_another_device',
      allowed: false,
      message: 'This account is currently active on another browser or device. Under Single-Device Policy, you can click "End Other Session & Sign In Here" to switch to this device.'
    });
    return;
  }

  // Grant session locally
  activeSessions[lower] = {
    studentName,
    token,
    device: 'WEB',
    sessionMode: 'Unlimited',
    timestamp: Date.now(),
    expiresAt: Date.now() + 24 * 60 * 60 * 1000
  };
  saveSessionsToDisk();

  res.json({
    status: 'success',
    allowed: true,
    token,
    sessionMode: 'Unlimited',
    message: 'Login granted'
  });
});

// API: Verify if current client token is still the sole active device session
app.post('/api/session/verify', async (req, res) => {
  const { name, token = '' } = req.body;
  const studentName = String(name || '').trim();

  if (!studentName || !token) {
    res.json({ valid: false, reason: 'missing_credentials' });
    return;
  }
  const lower = studentName.toLowerCase();

  // 1. Verify against server's active sessions cache
  const local = activeSessions[lower];
  if (local && local.token && local.token !== token) {
    res.json({
      valid: false,
      reason: 'another_device_active',
      message: 'Active session detected on another device.'
    });
    return;
  }

  // 2. Verify against Google Apps Script live data
  try {
    const sheetRes = await fetch(APPS_SCRIPT_URL, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' }
    });
    if (sheetRes.ok) {
      const data = await sheetRes.json();
      if (data && data.status === 'success' && Array.isArray(data.students)) {
        const student = data.students.find(
          (s: any) => String(s.name || '').trim().toLowerCase() === lower
        );
        if (student) {
          const sheetToken = String(student.activeSession || '').trim();
          if (sheetToken && sheetToken !== token) {
            // Update local cache to reflect the other device
            activeSessions[lower] = {
              studentName,
              token: sheetToken,
              device: 'REMOTE',
              sessionMode: student.sessionMode || 'Unlimited',
              timestamp: Date.now(),
              expiresAt: Date.now() + 24 * 60 * 60 * 1000
            };
            saveSessionsToDisk();

            res.json({
              valid: false,
              reason: 'another_device_active',
              message: 'Active session detected on another device.'
            });
            return;
          }

          // If sheet token matches, ensure local cache is synced
          if (sheetToken === token) {
            activeSessions[lower] = {
              studentName,
              token,
              device: 'WEB',
              sessionMode: student.sessionMode || 'Unlimited',
              timestamp: Date.now(),
              expiresAt: Date.now() + 24 * 60 * 60 * 1000
            };
            saveSessionsToDisk();
          }
        }
      }
    }
  } catch (err: any) {
    // If Google Sheet is temporarily unreachable, rely on local cache
  }

  res.json({ valid: true });
});

app.post('/api/session/logout', async (req, res) => {
  const { name, token = '' } = req.body;
  const studentName = String(name || '').trim();
  const lower = studentName.toLowerCase();

  if (activeSessions[lower]) {
    delete activeSessions[lower];
    saveSessionsToDisk();
  }

  // Inform Apps Script to clear the activeSession column
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'reset_session',
        name: studentName,
        token: token
      }),
      redirect: 'follow'
    });
  } catch {}

  res.json({ status: 'success', message: 'Session released' });
});

app.get('/api/session/status', (_req, res) => {
  res.json({ status: 'success', activeSessions });
});

app.post('/api/session/reset', async (req, res) => {
  const { name } = req.body;
  const studentName = String(name || '').trim();
  const lower = studentName.toLowerCase();

  if (lower === '__all__') {
    for (const key of Object.keys(activeSessions)) {
      delete activeSessions[key];
    }
    saveSessionsToDisk();
  } else if (activeSessions[lower]) {
    delete activeSessions[lower];
    saveSessionsToDisk();
  }

  // Also reset on Apps Script
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'reset_session',
        name: studentName
      }),
      redirect: 'follow'
    });
  } catch {}

  res.json({ status: 'success', message: 'Session lock cleared' });
});

// Global API error handler so unexpected errors return clean JSON instead of plain HTML
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled Express error:', err);
  if (res.headersSent) return;
  res.status(500).json({
    status: 'error',
    message: err?.message || 'Internal server error',
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(BASE_DIR, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`B.Sc SSDM Web Portal listening on port ${PORT}`);
  });
}

if (!IS_VERCEL) {
  startServer();
}

export { app };
export default app;
