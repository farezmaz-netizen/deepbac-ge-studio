/* =====================================================================
   قارئ PDF الأصلي المدمج داخل التطبيق (PDF.js 4.10 + عارض المتصفح + أوفلاين!)
   يعرض جميع ملفات البكالوريا الرسمية (408 PDF) مباشرةً داخل التطبيق
   على الهاتف والحاسوب مع التكبير، التبديل موضوع/حل، التحميل، والحفظ أوفلاين.
   ===================================================================== */

import { escapeHtml } from './state.js';

const OFFLINE_CACHE = 'bac-ge-pdfs-offline-v1';
let pdfjsPromise = null;
let currentRenderToken = 0;

async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import('../vendor/pdfjs/pdf.min.mjs').then((mod) => {
      mod.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';
      return mod;
    });
  }
  return pdfjsPromise;
}

async function isCachedOffline(url) {
  if (!('caches' in window)) return false;
  try {
    const cache = await caches.open(OFFLINE_CACHE);
    const match = await cache.match(url);
    return Boolean(match);
  } catch {
    return false;
  }
}

async function fetchPdfBytes(url) {
  if ('caches' in window) {
    try {
      const cache = await caches.open(OFFLINE_CACHE);
      const cached = await cache.match(url);
      if (cached) {
        return { bytes: new Uint8Array(await cached.arrayBuffer()), fromCache: true };
      }
    } catch {}
  }
  const res = await fetch(url, { mode: 'cors' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return { bytes: new Uint8Array(await res.arrayBuffer()), fromCache: false };
}

async function toggleOfflineSave(url, save) {
  if (!('caches' in window)) throw new Error('المتصفح لا يدعم التخزين دون إنترنت');
  const cache = await caches.open(OFFLINE_CACHE);
  if (save) {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await cache.put(url, res);
    return true;
  } else {
    await cache.delete(url);
    return false;
  }
}

async function downloadPdfBlob(url, fileName) {
  const { bytes } = await fetchPdfBytes(url);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const blobUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
}

function formatMB(bytes) {
  if (!bytes) return '';
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

/**
 * Opens the native integrated official BAC PDF reader inside the app modal.
 */
export function openOfficialPdfReader({ exam, subjectName, initialKind = 'paper', openModal, toast }) {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
  let kind = initialKind; // 'paper' | 'solution'
  let mode = isMobile ? 'launcher' : 'iframe'; // never force PDF.js canvas on mobile where Arabic glyphs break!
  let zoom = 1.0;
  let cachedFlag = false;
  let numPages = 0;

  const currentUrl = () => (kind === 'solution' ? exam.solutionUrl : exam.paperUrl);
  const currentBytes = () => (kind === 'solution' ? exam.solutionBytes : exam.paperBytes);
  const currentFileName = () => `bac-${exam.subjectKey}-${exam.year}-${exam.sessionSlug}-${kind}.pdf`;
  const formatMeta = () => {
    const parts = [escapeHtml(exam.session)];
    if (currentBytes()) parts.push(`<span class="ltr-num">${formatMB(currentBytes())}</span>`);
    if (numPages) {
      const lbl = numPages === 2 ? 'صفحتان' : `${numPages} ${numPages >= 3 && numPages <= 10 ? 'صفحات' : 'صفحة'}`;
      parts.push(lbl);
    } else if (exam.pages && kind === 'paper') {
      const lbl = exam.pages === 2 ? 'صفحتان' : `${exam.pages} ${exam.pages >= 3 && exam.pages <= 10 ? 'صفحات' : 'صفحة'}`;
      parts.push(lbl);
    }
    if (cachedFlag) parts.push('محفوظ دون إنترنت ✓');
    return parts.join(' · ');
  };

  const renderShell = () => `
    <div class="doc-modal-bar pdf-reader-bar">
      <div style="min-width:0;">
        <strong style="display:block;color:var(--ap-navy);font-size:.98rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          بكالوريا ${exam.year} — ${escapeHtml(subjectName)} (${kind === 'solution' ? 'الحل النموذجي الرسمي' : 'الموضوع الرسمي'})
        </strong>
        <span id="pdf-meta-line" style="font-size:.75rem;color:var(--lp-muted);">${formatMeta()}</span>
      </div>
      <div class="pdf-toolbar-actions">
        <div class="pdf-seg-group" role="tablist" aria-label="التبديل بين الموضوع والحل">
          <button class="btn btn-sm ${kind === 'paper' ? 'btn-primary' : 'btn-secondary'}" id="pdf-tab-paper">الموضوع</button>
          <button class="btn btn-sm ${kind === 'solution' ? 'btn-navy' : 'btn-secondary'}" id="pdf-tab-sol">الحل الرسمي</button>
        </div>
        <a class="btn btn-primary btn-sm" href="${currentUrl()}" target="_blank" rel="noopener">قارئ الهاتف (100%)</a>
        <button class="btn btn-secondary btn-sm" id="pdf-toggle-mode" title="تبديل محرك العرض">${mode === 'canvas' ? 'عارض المتصفح' : 'PDF.js (اختياري)'}</button>
        ${mode === 'canvas' ? `
          <button class="btn btn-secondary btn-sm" id="pdf-zoom-out" aria-label="تصغير">−</button>
          <span id="pdf-zoom-lbl" class="tabular" style="font-size:.76rem;font-weight:800;min-width:38px;text-align:center;">${Math.round(zoom * 100)}%</span>
          <button class="btn btn-secondary btn-sm" id="pdf-zoom-in" aria-label="تكبير">+</button>
        ` : ''}
        <button class="btn ${cachedFlag ? 'btn-navy' : 'btn-secondary'} btn-sm" id="pdf-offline-btn">${cachedFlag ? 'محفوظ ✓' : 'حفظ أوفلاين'}</button>
        <button class="btn btn-amber btn-sm" id="pdf-dl-btn">تحميل PDF</button>
        <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
      </div>
    </div>
    ${mode === 'canvas' ? `<div style="background:#fef3c7;color:#78350f;font-size:.78rem;font-weight:700;padding:6px 14px;text-align:center;border-bottom:1px solid #fcd34d;">تنبيه: قد تظهر بعض الحروف العربية غير متصلة بشكل صحيح في وضع PDF.js — لرؤية عربية دقيقة 100% اضغط «قارئ الهاتف (100%)» أو «تحميل PDF».</div>` : ''}
    <div id="pdf-stage" class="pdf-stage">
      <div class="pdf-loading">جارٍ تجهيز وثيقة PDF الرسمية...</div>
    </div>
  `;

  const renderContent = async (panel) => {
    const token = ++currentRenderToken;
    const stage = panel.querySelector('#pdf-stage');
    if (!stage) return;

    const url = currentUrl();
    cachedFlag = await isCachedOffline(url);
    if (token !== currentRenderToken) return;

    const offBtn = panel.querySelector('#pdf-offline-btn');
    if (offBtn) {
      offBtn.textContent = cachedFlag ? 'محفوظ ✓' : 'حفظ أوفلاين';
      offBtn.className = `btn ${cachedFlag ? 'btn-navy' : 'btn-secondary'} btn-sm`;
    }

    if (mode === 'launcher') {
      let openHref = url;
      if (cachedFlag) {
        try {
          const { bytes } = await fetchPdfBytes(url);
          if (token !== currentRenderToken) return;
          openHref = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        } catch {}
      }
      stage.innerHTML = `
        <div class="lib-launcher-card">
          <div style="font-size:3rem;">📄</div>
          <h2>بكالوريا ${exam.year} — ${escapeHtml(subjectName)} (${kind === 'solution' ? 'الحل النموذجي' : 'الموضوع'})</h2>
          <p>لضمان <strong>قراءة عربية واضحة 100%</strong> بدون أي تقطّع في الحروف على هاتفك، افتح الملف مباشرةً بقارئ هاتفك الأصلي أو حمّله ثم ثبّته في تبويب «ملفاتي».</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:8px;">
            <a class="btn btn-primary" href="${openHref}" target="_blank" rel="noopener">فتح بقارئ الهاتف الأصلي (100% دقيق)</a>
            <button class="btn btn-amber" id="pdf-launch-dl">تحميل PDF إلى الهاتف</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;">
            <button class="btn btn-secondary btn-sm" id="pdf-launch-inline">معاينة داخل التطبيق</button>
            <button class="btn btn-secondary btn-sm" id="pdf-launch-js">تجربة PDF.js (اختياري)</button>
          </div>
        </div>
      `;
      stage.querySelector('#pdf-launch-dl')?.addEventListener('click', () => panel.querySelector('#pdf-dl-btn')?.click());
      stage.querySelector('#pdf-launch-inline')?.addEventListener('click', () => { mode = 'iframe'; refresh(panel); });
      stage.querySelector('#pdf-launch-js')?.addEventListener('click', () => { mode = 'canvas'; refresh(panel); });
      return;
    }

    if (mode === 'iframe') {
      if (cachedFlag) {
        try {
          const { bytes } = await fetchPdfBytes(url);
          if (token !== currentRenderToken) return;
          const blobUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          stage.innerHTML = `<iframe class="pdf-iframe" src="${blobUrl}#toolbar=1&view=FitH" title="PDF Viewer"></iframe>`;
          return;
        } catch {}
      }
      stage.innerHTML = `<iframe class="pdf-iframe" src="${url}#toolbar=1&view=FitH" title="PDF Viewer"></iframe>`;
      return;
    }

    stage.innerHTML = `<div class="pdf-loading">جارٍ فتح الملف الرسمي وعرض الصفحات...</div>`;

    try {
      const [{ bytes, fromCache }, pdfjsLib] = await Promise.all([fetchPdfBytes(url), getPdfJs()]);
      if (token !== currentRenderToken) return;
      cachedFlag = fromCache || cachedFlag;

      const doc = await pdfjsLib.getDocument({ data: bytes }).promise;
      if (token !== currentRenderToken) return;
      numPages = doc.numPages;

      const metaLine = panel.querySelector('#pdf-meta-line');
      if (metaLine) {
        metaLine.innerHTML = formatMeta();
      }

      const containerWidth = Math.max(280, (stage.clientWidth || 820) - 32);
      stage.innerHTML = '';

      for (let p = 1; p <= doc.numPages; p++) {
        if (token !== currentRenderToken) return;
        const page = await doc.getPage(p);
        const unscaled = page.getViewport({ scale: 1 });
        const baseScale = Math.min(2.2, containerWidth / unscaled.width);
        const cssScale = baseScale * zoom;
        const viewport = page.getViewport({ scale: cssScale });
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const wrap = document.createElement('div');
        wrap.className = 'pdf-page-wrap';
        const tag = document.createElement('div');
        tag.className = 'pdf-page-tag';
        tag.textContent = `صفحة ${p} من ${doc.numPages}`;
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        wrap.appendChild(tag);
        wrap.appendChild(canvas);
        stage.appendChild(wrap);

        const ctx = canvas.getContext('2d');
        ctx.scale(dpr, dpr);
        await page.render({ canvasContext: ctx, viewport }).promise;
      }
    } catch (err) {
      if (token !== currentRenderToken) return;
      stage.innerHTML = `
        <div class="pdf-error-box">
          <strong>تعذّر عرض الملف عبر PDF.js حالياً</strong>
          <p>${escapeHtml(String(err?.message || err))}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;">
            <button class="btn btn-primary btn-sm" id="pdf-retry-btn">إعادة المحاولة</button>
            <button class="btn btn-secondary btn-sm" id="pdf-try-iframe">التبديل لعارض المتصفح</button>
          </div>
        </div>
      `;
      stage.querySelector('#pdf-retry-btn')?.addEventListener('click', () => renderContent(panel));
      stage.querySelector('#pdf-try-iframe')?.addEventListener('click', () => {
        mode = 'iframe';
        refresh(panel);
      });
    }
  };

  const bindControls = (panel) => {
    panel.classList.add('is-doc', 'is-pdf');
    panel.querySelector('#pdf-tab-paper')?.addEventListener('click', () => {
      if (kind !== 'paper') { kind = 'paper'; numPages = 0; refresh(panel); }
    });
    panel.querySelector('#pdf-tab-sol')?.addEventListener('click', () => {
      if (kind !== 'solution') { kind = 'solution'; numPages = 0; refresh(panel); }
    });
    panel.querySelector('#pdf-toggle-mode')?.addEventListener('click', () => {
      mode = mode === 'canvas' ? 'iframe' : 'canvas';
      refresh(panel);
    });
    panel.querySelector('#pdf-zoom-in')?.addEventListener('click', () => {
      zoom = Math.min(2.2, Number((zoom + 0.2).toFixed(1)));
      panel.querySelector('#pdf-zoom-lbl').textContent = `${Math.round(zoom * 100)}%`;
      renderContent(panel);
    });
    panel.querySelector('#pdf-zoom-out')?.addEventListener('click', () => {
      zoom = Math.max(0.6, Number((zoom - 0.2).toFixed(1)));
      panel.querySelector('#pdf-zoom-lbl').textContent = `${Math.round(zoom * 100)}%`;
      renderContent(panel);
    });
    panel.querySelector('#pdf-offline-btn')?.addEventListener('click', async () => {
      try {
        const next = await toggleOfflineSave(currentUrl(), !cachedFlag);
        cachedFlag = next;
        toast?.(next ? 'تم حفظ ملف PDF للعمل دون إنترنت ✓' : 'أُزيل الملف من الذاكرة المحلية');
        refresh(panel);
      } catch (e) {
        toast?.(`تعذّر الحفظ: ${e.message}`);
      }
    });
    panel.querySelector('#pdf-dl-btn')?.addEventListener('click', async () => {
      try {
        toast?.('جارٍ تجهيز ملف PDF للتحميل...');
        await downloadPdfBlob(currentUrl(), currentFileName());
        toast?.('تم تحميل ملف PDF الرسمي ✓');
      } catch {
        // Fallback direct anchor
        const a = document.createElement('a');
        a.href = currentUrl();
        a.download = currentFileName();
        a.target = '_blank';
        a.rel = 'noopener';
        a.click();
      }
    });
    panel.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => {
      currentRenderToken++;
      panel.classList.remove('is-doc', 'is-pdf');
      document.querySelector('#modal-backdrop')?.classList.remove('is-open');
    }));
  };

  const refresh = (panel) => {
    panel.innerHTML = renderShell();
    bindControls(panel);
    renderContent(panel);
  };

  openModal(renderShell(), (panel) => {
    bindControls(panel);
    renderContent(panel);
  });
}
