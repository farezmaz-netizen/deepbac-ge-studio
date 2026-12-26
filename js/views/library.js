/* =====================================================================
   مكتبتي / ملفاتي الخاصة (#library) — رفع وتثبيت وقراءة أي ملف من هاتفك!
   PDF (قارئ الهاتف الأصلي 100% دقيق للعربية) · صور (تكبير/تدوير) · نصوص · HTML · أي صيغة
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import {
  listLibraryFiles,
  getLibraryFile,
  addLibraryFile,
  updateLibraryFileMeta,
  deleteLibraryFile,
  getStorageEstimate
} from '../library-db.js';
import { escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

const CATEGORIES = [
  { id: 'all', label: 'كل التصنيفات' },
  { id: 'exam', label: 'موضوع بكالوريا' },
  { id: 'solution', label: 'حل نموذجي' },
  { id: 'summary', label: 'درس / ملخص' },
  { id: 'exercises', label: 'سلسلة تمارين' },
  { id: 'other', label: 'ملفات أخرى' }
];

const KIND_META = {
  pdf: { label: 'PDF', color: '#dc2626', bg: '#fee2e2', icon: '📄' },
  image: { label: 'صورة', color: '#059669', bg: '#d1fae5', icon: '🖼️' },
  text: { label: 'نص', color: '#2563eb', bg: '#dbeafe', icon: '📝' },
  html: { label: 'HTML', color: '#7c3aed', bg: '#ede9fe', icon: '🌐' },
  other: { label: 'ملف', color: '#475569', bg: '#e2e8f0', icon: '📎' }
};

let libCache = null;
let storageInfo = null;
let activeSubjFilter = 'all';
let activeCatFilter = 'all';
let onlyPinned = false;
let searchText = '';
let uploadSubj = 'accounting';
let uploadCat = 'exam';
let uploadPin = true;
let activeBlobUrls = [];

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function getSubjLabel(key) {
  if (key === 'general') return 'ملف عام';
  return SUBJECTS.find(s => s.key === key)?.shortName || 'ملف عام';
}

function getCatLabel(id) {
  return CATEGORIES.find(c => c.id === id)?.label || 'ملف';
}

function revokeAllBlobUrls() {
  for (const u of activeBlobUrls) {
    try { URL.revokeObjectURL(u); } catch {}
  }
  activeBlobUrls = [];
}

function trackBlobUrl(blob) {
  const url = URL.createObjectURL(blob);
  activeBlobUrls.push(url);
  return url;
}

async function openFileInReader(rec, openModal, toast, onAfterMeta) {
  revokeAllBlobUrls();
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  const blobUrl = trackBlobUrl(rec.blob);
  const km = KIND_META[rec.kind] || KIND_META.other;
  const safeName = rec.name || `${rec.title}.bin`;

  let imgZoom = 1;
  let imgRot = 0;
  let txtSize = 15;
  let pdfMode = isMobile ? 'launcher' : 'iframe'; // launcher gives 1-tap crisp native phone PDF viewer!

  const renderModal = async () => {
    let stageHtml = '';
    let extraControls = '';

    if (rec.kind === 'pdf') {
      extraControls = `
        <a class="btn btn-primary btn-sm" href="${blobUrl}" target="_blank" rel="noopener">قارئ الهاتف (100% دقيق)</a>
        <button class="btn btn-secondary btn-sm" id="lib-pdf-iframe-btn">${pdfMode === 'iframe' ? 'بطاقة الفتح' : 'عرض داخلي'}</button>
        <button class="btn btn-secondary btn-sm" id="lib-pdf-js-btn">PDF.js</button>
      `;
      if (pdfMode === 'launcher') {
        stageHtml = `
          <div class="lib-launcher-card">
            <div style="font-size:3rem;">📄</div>
            <h2>${escapeHtml(rec.title)}</h2>
            <p>لضمان <strong>قراءة عربية صحيحة 100%</strong> بدون أي تشويه أو تقطّع في الحروف على الهاتف، اضغط الزر أدناه لفتح ملف PDF بقارئ هاتفك الأصلي (Chrome / QuickLook / Drive / Adobe).</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
              <a class="btn btn-primary" href="${blobUrl}" target="_blank" rel="noopener">فتح بقارئ الهاتف الأصلي (100% دقيق)</a>
              <a class="btn btn-amber" href="${blobUrl}" download="${escapeHtml(safeName)}">${ICONS.download} حفظ نسخة للهاتف</a>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;">
              <button class="btn btn-secondary btn-sm" id="lib-try-inline">معاينة داخل التطبيق</button>
              <button class="btn btn-secondary btn-sm" id="lib-try-pdfjs">عرض بـ PDF.js (اختياري)</button>
            </div>
          </div>
        `;
      } else if (pdfMode === 'iframe') {
        stageHtml = `
          <iframe class="pdf-iframe" src="${blobUrl}#toolbar=1&view=FitH" title="${escapeHtml(rec.title)}"></iframe>
        `;
      } else {
        stageHtml = `<div id="lib-pdfjs-stage" style="width:100%;display:flex;flex-direction:column;gap:14px;align-items:center;"><div class="pdf-loading">جارٍ العرض بـ PDF.js...</div></div>`;
      }
    } else if (rec.kind === 'image') {
      extraControls = `
        <button class="btn btn-secondary btn-sm" id="lib-img-out">−</button>
        <span id="lib-img-zlbl" class="tabular" style="font-size:.76rem;font-weight:800;">${Math.round(imgZoom * 100)}%</span>
        <button class="btn btn-secondary btn-sm" id="lib-img-in">+</button>
        <button class="btn btn-secondary btn-sm" id="lib-img-rot">↻ تدوير</button>
      `;
      stageHtml = `
        <div class="lib-img-wrap">
          <img id="lib-img-el" src="${blobUrl}" alt="${escapeHtml(rec.title)}" style="transform:scale(${imgZoom}) rotate(${imgRot}deg);" />
        </div>
      `;
    } else if (rec.kind === 'text') {
      const txt = await rec.blob.text();
      extraControls = `
        <button class="btn btn-secondary btn-sm" id="lib-txt-sm">أ−</button>
        <button class="btn btn-secondary btn-sm" id="lib-txt-lg">أ+</button>
      `;
      stageHtml = `<pre id="lib-txt-el" class="lib-text-viewer" dir="auto" style="font-size:${txtSize}px;">${escapeHtml(txt)}</pre>`;
    } else if (rec.kind === 'html') {
      const htmlTxt = await rec.blob.text();
      stageHtml = `<iframe class="pdf-iframe" sandbox="" srcdoc="${escapeHtml(htmlTxt)}" title="${escapeHtml(rec.title)}" style="background:#fff;"></iframe>`;
    } else {
      stageHtml = `
        <div class="lib-launcher-card">
          <div style="font-size:3rem;">📎</div>
          <h2>${escapeHtml(rec.title)}</h2>
          <p>هذا الملف (<strong>${escapeHtml(safeName)}</strong> · <span class="ltr-num">${formatBytes(rec.size)}</span>) محفوظ ومثبّت محلياً داخل التطبيق. اضغط أدناه لفتحه بالتطبيق المناسب على هاتفك (مثل Word / PowerPoint / Excel / قارئ المستندات).</p>
          <a class="btn btn-primary" href="${blobUrl}" download="${escapeHtml(safeName)}">${ICONS.download} تحميل / فتح بتطبيق الهاتف</a>
        </div>
      `;
    }

    return `
      <div class="doc-modal-bar pdf-reader-bar">
        <div style="min-width:0;">
          <strong style="display:block;color:var(--ap-navy);font-size:.96rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${km.icon} ${escapeHtml(rec.title)}</strong>
          <span style="font-size:.74rem;color:var(--lp-muted);">${escapeHtml(getSubjLabel(rec.subject))} · ${escapeHtml(getCatLabel(rec.category))} · <span class="ltr-num">${formatBytes(rec.size)}</span>${rec.pinned ? ' · مثبّت 📌' : ''}</span>
        </div>
        <div class="pdf-toolbar-actions">
          ${extraControls}
          <a class="btn btn-amber btn-sm" href="${blobUrl}" download="${escapeHtml(safeName)}">تحميل</a>
          <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
        </div>
      </div>
      ${pdfMode === 'pdfjs' ? `<div style="background:#fef3c7;color:#78350f;font-size:.78rem;font-weight:700;padding:6px 14px;text-align:center;border-bottom:1px solid #fcd34d;">تنبيه: قد تظهر بعض الحروف العربية متباعدة في وضع PDF.js — لرؤية عربية دقيقة 100% اضغط «قارئ الهاتف (100% دقيق)» أو «عرض داخلي».</div>` : ''}
      <div class="pdf-stage" id="lib-stage">${stageHtml}</div>
    `;
  };

  const renderPdfJsPages = async (panel) => {
    const stage = panel.querySelector('#lib-pdfjs-stage');
    if (!stage) return;
    try {
      const pdfjsLib = await import('../vendor/pdfjs/pdf.min.mjs');
      pdfjsLib.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';
      const bytes = new Uint8Array(await rec.blob.arrayBuffer());
      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
      const cw = Math.max(280, (panel.querySelector('#lib-stage')?.clientWidth || 780) - 32);
      stage.innerHTML = '';
      for (let p = 1; p <= doc.numPages; p++) {
        const page = await doc.getPage(p);
        const vp1 = page.getViewport({ scale: 1 });
        const scale = Math.min(2.0, cw / vp1.width);
        const vp = page.getViewport({ scale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const wrap = document.createElement('div');
        wrap.className = 'pdf-page-wrap';
        const tag = document.createElement('div');
        tag.className = 'pdf-page-tag';
        tag.textContent = `صفحة ${p} من ${doc.numPages}`;
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(vp.width * dpr);
        canvas.height = Math.floor(vp.height * dpr);
        canvas.style.width = `${Math.floor(vp.width)}px`;
        canvas.style.height = `${Math.floor(vp.height)}px`;
        wrap.appendChild(tag);
        wrap.appendChild(canvas);
        stage.appendChild(wrap);
        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
      }
    } catch (err) {
      stage.innerHTML = `<div class="pdf-error-box"><strong>تعذّر تشغيل PDF.js</strong><p>${escapeHtml(String(err?.message || err))}</p></div>`;
    }
  };

  const attach = (panel) => {
    panel.classList.add('is-doc', 'is-pdf');
    panel.querySelector('#lib-pdf-iframe-btn')?.addEventListener('click', async () => {
      pdfMode = pdfMode === 'iframe' ? 'launcher' : 'iframe';
      panel.innerHTML = await renderModal();
      attach(panel);
    });
    panel.querySelector('#lib-pdf-js-btn')?.addEventListener('click', async () => {
      pdfMode = 'pdfjs';
      panel.innerHTML = await renderModal();
      attach(panel);
      renderPdfJsPages(panel);
    });
    panel.querySelector('#lib-try-inline')?.addEventListener('click', async () => {
      pdfMode = 'iframe';
      panel.innerHTML = await renderModal();
      attach(panel);
    });
    panel.querySelector('#lib-try-pdfjs')?.addEventListener('click', async () => {
      pdfMode = 'pdfjs';
      panel.innerHTML = await renderModal();
      attach(panel);
      renderPdfJsPages(panel);
    });
    const imgEl = panel.querySelector('#lib-img-el');
    const syncImg = () => {
      if (!imgEl) return;
      imgEl.style.transform = `scale(${imgZoom}) rotate(${imgRot}deg)`;
      const zl = panel.querySelector('#lib-img-zlbl');
      if (zl) zl.textContent = `${Math.round(imgZoom * 100)}%`;
    };
    panel.querySelector('#lib-img-in')?.addEventListener('click', () => { imgZoom = Math.min(3.5, Number((imgZoom + 0.25).toFixed(2))); syncImg(); });
    panel.querySelector('#lib-img-out')?.addEventListener('click', () => { imgZoom = Math.max(0.4, Number((imgZoom - 0.25).toFixed(2))); syncImg(); });
    panel.querySelector('#lib-img-rot')?.addEventListener('click', () => { imgRot = (imgRot + 90) % 360; syncImg(); });

    const txtEl = panel.querySelector('#lib-txt-el');
    panel.querySelector('#lib-txt-lg')?.addEventListener('click', () => { txtSize = Math.min(28, txtSize + 2); if (txtEl) txtEl.style.fontSize = `${txtSize}px`; });
    panel.querySelector('#lib-txt-sm')?.addEventListener('click', () => { txtSize = Math.max(12, txtSize - 2); if (txtEl) txtEl.style.fontSize = `${txtSize}px`; });

    panel.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => {
      revokeAllBlobUrls();
      panel.classList.remove('is-doc', 'is-pdf');
      document.querySelector('#modal-backdrop')?.classList.remove('is-open');
      onAfterMeta?.();
    }));
  };

  const initialHtml = await renderModal();
  openModal(initialHtml, (panel) => {
    attach(panel);
    if (pdfMode === 'pdfjs') renderPdfJsPages(panel);
  });
}

export function renderLibrary() {
  const items = libCache || [];
  const totalBytes = items.reduce((a, x) => a + (x.size || 0), 0);
  const pinnedCount = items.filter(x => x.pinned).length;
  const q = searchText.trim().toLowerCase();

  const filtered = items.filter(it => {
    if (onlyPinned && !it.pinned) return false;
    if (activeSubjFilter !== 'all' && it.subject !== activeSubjFilter) return false;
    if (activeCatFilter !== 'all' && it.category !== activeCatFilter) return false;
    if (q) {
      const hay = `${it.title} ${it.name} ${it.note || ''} ${getSubjLabel(it.subject)}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const estText = storageInfo?.quota
    ? `${formatBytes(totalBytes)} مضافة (متاح ${(storageInfo.quota / 1024 / 1024).toFixed(0)} MB في الجهاز)`
    : `${formatBytes(totalBytes)} محفوظة على جهازك`;

  return `
    <div class="db-split-shell">
      <!-- Right-side Library Sidebar -->
      <aside class="db-context-sidebar" aria-label="تصفية ملفاتي">
        <div style="font-weight:900;color:var(--ap-navy);text-align:center;font-size:.98rem;">مكتبة ملفاتي</div>
        <div class="guide-head-card">
          <strong>${items.length} ملف محفوظ</strong>
          <span>${pinnedCount} مثبّت · <span class="ltr-num">${formatBytes(totalBytes)}</span></span>
        </div>

        <div class="search-wrap">
          ${ICONS.search}
          <input id="lib-search-input" class="input" type="search" value="${escapeHtml(searchText)}" placeholder="ابحث في ملفاتك..." />
        </div>

        <button class="side-subj-btn ${onlyPinned ? 'is-active' : ''}" id="lib-only-pinned">
          <span>📌 الملفات المثبّتة فقط</span>
          <span class="badge ${onlyPinned ? 'badge-navy' : ''}">${pinnedCount}</span>
        </button>

        <div style="display:flex;flex-direction:column;gap:4px;">
          <div class="side-acc-head"><span>المادة</span></div>
          <button class="side-subj-btn ${activeSubjFilter === 'all' ? 'is-active' : ''}" data-lib-subj="all">
            <span>الكل</span><span class="badge">${items.length}</span>
          </button>
          ${SUBJECTS.map(s => {
            const cnt = items.filter(x => x.subject === s.key).length;
            if (!cnt && activeSubjFilter !== s.key) return '';
            return `
              <button class="side-subj-btn ${activeSubjFilter === s.key ? 'is-active' : ''}" data-lib-subj="${s.key}">
                <span>${escapeHtml(s.shortName)}</span><span class="badge">${cnt}</span>
              </button>
            `;
          }).join('')}
          ${items.some(x => x.subject === 'general') || activeSubjFilter === 'general' ? `
            <button class="side-subj-btn ${activeSubjFilter === 'general' ? 'is-active' : ''}" data-lib-subj="general">
              <span>ملف عام</span><span class="badge">${items.filter(x => x.subject === 'general').length}</span>
            </button>
          ` : ''}
        </div>

        <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--ap-line);font-size:.74rem;color:var(--lp-muted);text-align:center;">
          ${escapeHtml(estText)}
        </div>
      </aside>

      <!-- Main Column -->
      <div class="db-split-main">
        <section class="pes-hero" style="--glow-color:#06b6d4;">
          <div class="pes-glow"></div>
          <div style="position:relative;z-index:1;">
            <span class="badge badge-cyan" style="margin-bottom:8px;">IndexedDB · حفظ دائم على هاتفك أوفلاين</span>
            <h1 style="font-size:1.7rem;font-weight:900;color:var(--ap-navy);margin-bottom:6px;">ملفاتي الخاصة — أضف واقرأ برؤية عربية 100%</h1>
            <p style="font-size:.92rem;color:var(--lp-muted);">ضع هنا أي ملف محمّل على هاتفك (<strong>PDF</strong>، <strong>صور الدفتر أو المواضيع JPG/PNG</strong>، <strong>نصوص TXT/MD</strong>، <strong>HTML</strong>، أو <strong>Word/PowerPoint</strong>) ليُحفَظ ويُثبّت داخل التطبيق ويُفتح بقارئ جهازك الأصلي دون أي تشويه للخط العربي.</p>
          </div>
        </section>

        <!-- Upload & Pin Dropzone -->
        <section class="lib-upload-box" id="lib-dropzone">
          <div class="lib-upload-controls">
            <label style="font-size:.82rem;font-weight:800;color:var(--ap-navy);">
              المادة:
              <select id="lib-up-subj" class="select" style="width:auto;margin-inline-start:6px;padding:6px 10px;">
                ${SUBJECTS.map(s => `<option value="${s.key}" ${uploadSubj === s.key ? 'selected' : ''}>${escapeHtml(s.shortName)}</option>`).join('')}
                <option value="general" ${uploadSubj === 'general' ? 'selected' : ''}>ملف عام</option>
              </select>
            </label>
            <label style="font-size:.82rem;font-weight:800;color:var(--ap-navy);">
              النوع:
              <select id="lib-up-cat" class="select" style="width:auto;margin-inline-start:6px;padding:6px 10px;">
                ${CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}" ${uploadCat === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('')}
              </select>
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:.82rem;font-weight:800;color:var(--ap-navy);cursor:pointer;">
              <input type="checkbox" id="lib-up-pin" ${uploadPin ? 'checked' : ''} />
              تثبيت في الأعلى 📌
            </label>
          </div>

          <div class="lib-drop-inner">
            <div style="font-size:2.1rem;">📂</div>
            <strong style="color:var(--ap-navy);font-size:1rem;">اختر ملفات من هاتفك أو اسحبها وأفلتها هنا</strong>
            <span style="font-size:.8rem;color:var(--lp-muted);">يدعم ملفات متعددة معاً · PDF، صور JPG/PNG/WebP، TXT/MD/CSV، HTML، DOCX، PPTX، XLSX وغيرها</span>
            <label class="btn btn-primary" style="margin-top:6px;cursor:pointer;">
              + إضافة ملفات من جهازي
              <input id="lib-file-input" type="file" multiple accept=".pdf,image/*,.txt,.md,.csv,.html,.htm,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,application/pdf" style="display:none;" />
            </label>
          </div>
        </section>

        <!-- Category Filter Chips -->
        <div class="pes-filter-box" style="margin-top:16px;">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${CATEGORIES.map(c => `<button class="pes-chip ${activeCatFilter === c.id ? 'is-active' : ''}" data-lib-cat="${c.id}">${escapeHtml(c.label)}</button>`).join('')}
          </div>
          <span style="font-size:.78rem;font-weight:800;color:var(--lp-muted);">النتائج: ${filtered.length}</span>
        </div>

        <!-- Files List -->
        ${libCache === null
          ? `<div class="card" style="text-align:center;color:var(--lp-muted);">جارٍ تحميل ملفاتك المحفوظة محلياً...</div>`
          : filtered.length === 0
            ? `<div class="card" style="text-align:center;padding:34px;color:var(--lp-muted);">
                <div style="font-size:2.2rem;margin-bottom:6px;">📭</div>
                <strong style="display:block;color:var(--ap-navy);margin-bottom:4px;">لا توجد ملفات في هذا العرض بعد</strong>
                <span>استخدم زر «+ إضافة ملفات من جهازي» أعلاه لإضافة ملفاتك المحمّلة وتثبيتها داخل التطبيق.</span>
              </div>`
            : `<div class="grid-2">
                ${filtered.map(item => {
                  const km = KIND_META[item.kind] || KIND_META.other;
                  const dt = item.addedAt ? new Date(item.addedAt).toLocaleDateString('ar-DZ') : '';
                  return `
                    <article class="card lib-file-card ${item.pinned ? 'is-pinned' : ''}">
                      <div style="display:flex;align-items:flex-start;gap:12px;">
                        <div class="lib-kind-badge" style="background:${km.bg};color:${km.color};">${km.icon}<span>${km.label}</span></div>
                        <div style="flex:1;min-width:0;">
                          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:3px;">
                            ${item.pinned ? `<span class="badge badge-amber">📌 مثبّت</span>` : ''}
                            <span class="badge badge-cyan">${escapeHtml(getSubjLabel(item.subject))}</span>
                            <span class="badge">${escapeHtml(getCatLabel(item.category))}</span>
                          </div>
                          <strong style="display:block;color:var(--ap-navy);font-size:.96rem;word-break:break-word;">${escapeHtml(item.title)}</strong>
                          <span style="display:block;font-size:.74rem;color:var(--lp-muted);margin-top:2px;"><span class="ltr-num">${formatBytes(item.size)}</span>${dt ? ` · ${escapeHtml(dt)}` : ''}</span>
                          ${item.note ? `<p style="font-size:.8rem;color:#334155;background:#f8fafc;border-radius:8px;padding:6px 8px;margin-top:6px;">${escapeHtml(item.note)}</p>` : ''}
                        </div>
                      </div>
                      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid var(--ap-line);">
                        <button class="btn btn-primary btn-sm" data-lib-open="${item.id}">فتح وقراءة</button>
                        <button class="btn ${item.pinned ? 'btn-amber' : 'btn-secondary'} btn-sm" data-lib-pin="${item.id}">${item.pinned ? 'إلغاء التثبيت' : 'تثبيت 📌'}</button>
                        <button class="btn btn-secondary btn-sm" data-lib-edit="${item.id}">تعديل / ملاحظة</button>
                        <button class="btn btn-secondary btn-sm" data-lib-dl="${item.id}">${ICONS.download} تحميل</button>
                        <button class="btn btn-secondary btn-sm" style="color:#dc2626;" data-lib-del="${item.id}">حذف</button>
                      </div>
                    </article>
                  `;
                }).join('')}
              </div>`
        }
      </div>
    </div>
  `;
}

export function bindLibrary(root, { rerender, toast, openModal }) {
  const reload = async () => {
    try {
      const [items, est] = await Promise.all([listLibraryFiles(), getStorageEstimate()]);
      libCache = items;
      storageInfo = est;
      rerender();
    } catch (e) {
      libCache = [];
      toast(`تعذّر قراءة التخزين المحلي: ${e.message}`);
      rerender();
    }
  };

  if (libCache === null) {
    reload();
    return;
  }

  const handleFiles = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    let added = 0;
    for (const f of files) {
      try {
        await addLibraryFile(f, { subject: uploadSubj, category: uploadCat, pinned: uploadPin });
        added++;
      } catch (e) {
        toast(`فشل حفظ ${f.name}: ${e.message}`);
      }
    }
    if (added > 0) {
      toast(`تم تثبيت وحفظ ${added} ${added === 1 ? 'ملف' : added === 2 ? 'ملفين' : 'ملفات'} داخل جهازك ✓`);
      await reload();
    }
  };

  root.querySelector('#lib-up-subj')?.addEventListener('change', (e) => { uploadSubj = e.target.value; });
  root.querySelector('#lib-up-cat')?.addEventListener('change', (e) => { uploadCat = e.target.value; });
  root.querySelector('#lib-up-pin')?.addEventListener('change', (e) => { uploadPin = e.target.checked; });
  root.querySelector('#lib-file-input')?.addEventListener('change', (e) => handleFiles(e.target.files));

  const dz = root.querySelector('#lib-dropzone');
  if (dz) {
    ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    }));
    ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
    }));
    dz.addEventListener('drop', (e) => handleFiles(e.dataTransfer?.files));
  }

  const search = root.querySelector('#lib-search-input');
  if (search) {
    search.addEventListener('input', (e) => {
      searchText = e.target.value;
      const c = e.target.selectionStart;
      rerender();
      const next = root.querySelector('#lib-search-input');
      if (next) { next.focus(); next.setSelectionRange(c, c); }
    });
  }

  root.querySelector('#lib-only-pinned')?.addEventListener('click', () => { onlyPinned = !onlyPinned; rerender(); });
  root.querySelectorAll('[data-lib-subj]').forEach(b => b.addEventListener('click', () => {
    activeSubjFilter = b.getAttribute('data-lib-subj');
    rerender();
  }));
  root.querySelectorAll('[data-lib-cat]').forEach(b => b.addEventListener('click', () => {
    activeCatFilter = b.getAttribute('data-lib-cat');
    rerender();
  }));

  root.querySelectorAll('[data-lib-open]').forEach(b => b.addEventListener('click', async () => {
    const rec = await getLibraryFile(b.getAttribute('data-lib-open'));
    if (!rec) { toast('الملف غير موجود'); return; }
    await openFileInReader(rec, openModal, toast);
  }));

  root.querySelectorAll('[data-lib-pin]').forEach(b => b.addEventListener('click', async () => {
    const id = b.getAttribute('data-lib-pin');
    const cur = (libCache || []).find(x => x.id === id);
    if (!cur) return;
    await updateLibraryFileMeta(id, { pinned: !cur.pinned });
    toast(!cur.pinned ? 'تم تثبيت الملف في الأعلى 📌' : 'تم إلغاء التثبيت');
    await reload();
  }));

  root.querySelectorAll('[data-lib-edit]').forEach(b => b.addEventListener('click', () => {
    const id = b.getAttribute('data-lib-edit');
    const cur = (libCache || []).find(x => x.id === id);
    if (!cur) return;
    openModal(`
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
        <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.15rem;">تعديل بيانات الملف</h2>
        <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
      </div>
      <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">العنوان:<input id="lib-ed-title" class="input" value="${escapeHtml(cur.title)}" style="margin-top:4px;" /></label>
      <div class="grid-2">
        <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">المادة:
          <select id="lib-ed-subj" class="select" style="margin-top:4px;">
            ${SUBJECTS.map(s => `<option value="${s.key}" ${cur.subject === s.key ? 'selected' : ''}>${escapeHtml(s.shortName)}</option>`).join('')}
            <option value="general" ${cur.subject === 'general' ? 'selected' : ''}>ملف عام</option>
          </select>
        </label>
        <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">التصنيف:
          <select id="lib-ed-cat" class="select" style="margin-top:4px;">
            ${CATEGORIES.filter(c => c.id !== 'all').map(c => `<option value="${c.id}" ${cur.category === c.id ? 'selected' : ''}>${escapeHtml(c.label)}</option>`).join('')}
          </select>
        </label>
      </div>
      <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">ملاحظة خاصة:<textarea id="lib-ed-note" class="textarea" rows="3" style="margin-top:4px;">${escapeHtml(cur.note || '')}</textarea></label>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-primary btn-sm" id="lib-ed-save">حفظ التغييرات</button>
      </div>
    `, (panel, close) => {
      panel.querySelector('#lib-ed-save')?.addEventListener('click', async () => {
        await updateLibraryFileMeta(id, {
          title: panel.querySelector('#lib-ed-title')?.value.trim() || cur.name,
          subject: panel.querySelector('#lib-ed-subj')?.value || cur.subject,
          category: panel.querySelector('#lib-ed-cat')?.value || cur.category,
          note: panel.querySelector('#lib-ed-note')?.value || ''
        });
        toast('تم تحديث بيانات الملف ✓');
        close();
        await reload();
      });
    });
  }));

  root.querySelectorAll('[data-lib-dl]').forEach(b => b.addEventListener('click', async () => {
    const rec = await getLibraryFile(b.getAttribute('data-lib-dl'));
    if (!rec) return;
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = rec.name || rec.title;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast('جارٍ تحميل الملف...');
  }));

  root.querySelectorAll('[data-lib-del]').forEach(b => b.addEventListener('click', async () => {
    const id = b.getAttribute('data-lib-del');
    const cur = (libCache || []).find(x => x.id === id);
    if (!cur) return;
    if (!confirm(`هل تريد حذف «${cur.title}» من ملفاتك المحفوظة؟`)) return;
    await deleteLibraryFile(id);
    toast('تم حذف الملف');
    await reload();
  }));
}
