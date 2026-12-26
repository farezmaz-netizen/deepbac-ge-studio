/* =====================================================================
   تخزين دائم لملفات الطالب على الهاتف والحاسوب (IndexedDB)
   يدعم PDF والصور والنصوص وHTML وأي صيغة ملفات أخرى بأحجام كبيرة
   وتبقى محفوظة ومثبّتة داخل التطبيق حتى بعد الإغلاق أو بدون إنترنت!
   ===================================================================== */

const DB_NAME = 'deepbac_ge_library_v1';
const DB_VERSION = 1;
const STORE_NAME = 'files';

function openDb() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('المتصفح لا يدعم IndexedDB لتثبيت الملفات محلياً'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('addedAt', 'addedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('تعذّر فتح قاعدة البيانات المحلية'));
  });
}

function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
  } catch {}
}

export function detectFileKind(name = '', mime = '') {
  const lower = String(name).toLowerCase();
  const m = String(mime).toLowerCase();
  if (m === 'application/pdf' || lower.endsWith('.pdf')) return 'pdf';
  if (m.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/.test(lower)) return 'image';
  if (m === 'text/html' || /\.(html?|xhtml)$/.test(lower)) return 'html';
  if (m.startsWith('text/') || /\.(txt|md|markdown|csv|log|json|xml)$/.test(lower)) return 'text';
  return 'other';
}

export async function listLibraryFiles() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => {
      const items = (req.result || []).sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (b.addedAt || 0) - (a.addedAt || 0);
      });
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function getLibraryFile(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function addLibraryFile(file, meta = {}) {
  requestPersistentStorage();
  const db = await openDb();
  const buffer = await file.arrayBuffer();
  const mimeType = file.type || (detectFileKind(file.name, '') === 'pdf' ? 'application/pdf' : 'application/octet-stream');
  const blob = new Blob([buffer], { type: mimeType });
  const record = {
    id: `lib-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: file.name || 'ملف',
    title: (meta.title || '').trim() || (file.name || 'ملف بدون عنوان'),
    mimeType,
    kind: detectFileKind(file.name, mimeType),
    size: file.size || blob.size,
    subject: meta.subject || 'general',
    category: meta.category || 'summary',
    pinned: Boolean(meta.pinned),
    note: (meta.note || '').trim(),
    addedAt: Date.now(),
    blob
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error || new Error('فشل حفظ الملف على الجهاز'));
  });
}

export async function updateLibraryFileMeta(id, patch = {}) {
  const existing = await getLibraryFile(id);
  if (!existing) return null;
  const updated = { ...existing, ...patch, id: existing.id, blob: existing.blob };
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(updated);
    tx.oncomplete = () => resolve(updated);
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteLibraryFile(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getStorageEstimate() {
  try {
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      return { usage: est.usage || 0, quota: est.quota || 0 };
    }
  } catch {}
  return null;
}
