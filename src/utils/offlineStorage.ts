import { StudyDoc } from '../types';

const DB_NAME = 'ssdm_offline_store_v1';
const DB_VERSION = 1;
const STORE_NAME = 'offline_documents';

export interface StoredOfflineDoc {
  id: string;
  title: string;
  path: string;
  category: string;
  subject: string;
  semester?: string;
  modifiedDate: string;
  blob: Blob;
  savedAt: number;
  size: number;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported on this device.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event: IDBVersionChangeEvent) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error || new Error('Failed to open offline database.'));
    };
  });
}

/**
 * Downloads the PDF directly into browser's private sandboxed IndexedDB memory.
 * The file is NEVER written to the device Downloads folder, cannot be leaked or shared externally.
 */
export async function downloadAndSaveOfflineDoc(doc: StudyDoc): Promise<{ success: boolean; size: number }> {
  try {
    // 1. Fetch binary stream via our safe proxy endpoint
    const res = await fetch(`/api/document-blob/${doc.id}`);
    if (!res.ok) {
      throw new Error(`Server returned HTTP ${res.status}`);
    }

    const blob = await res.blob();
    const size = blob.size;

    // 2. Write to IndexedDB
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      const record: StoredOfflineDoc = {
        id: doc.id,
        title: doc.title,
        path: doc.path,
        category: doc.category,
        subject: doc.subject,
        semester: doc.semester,
        modifiedDate: doc.modifiedDate,
        blob: blob,
        savedAt: Date.now(),
        size: size,
      };

      const putRequest = store.put(record);

      putRequest.onsuccess = () => {
        resolve({ success: true, size });
      };

      putRequest.onerror = () => {
        reject(putRequest.error || new Error('Failed to save to browser storage'));
      };
    });
  } catch (err: any) {
    console.error('Failed to download & save document offline:', err);
    throw err;
  }
}

/**
 * Retrieves the sandboxed Blob from IndexedDB
 */
export async function getOfflineDocBlob(docId: string): Promise<Blob | null> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get(docId);

      request.onsuccess = () => {
        const result = request.result as StoredOfflineDoc | undefined;
        if (result && result.blob) {
          resolve(result.blob);
        } else {
          resolve(null);
        }
      };

      request.onerror = () => {
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

/**
 * Checks whether this document is fully cached in browser IndexedDB
 */
export async function isDocStoredOffline(docId: string): Promise<boolean> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const countRequest = store.count(docId);

      countRequest.onsuccess = () => {
        resolve(countRequest.result > 0);
      };

      countRequest.onerror = () => {
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

/**
 * Deletes a document from browser's IndexedDB
 */
export async function deleteOfflineDoc(docId: string): Promise<boolean> {
  try {
    const db = await openDb();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const delRequest = store.delete(docId);

      delRequest.onsuccess = () => {
        resolve(true);
      };

      delRequest.onerror = () => {
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}

/**
 * Formats bytes to human-readable string (KB, MB)
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
