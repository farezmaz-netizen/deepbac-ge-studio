/* =====================================================================
   مواضيع البكالوريا الرسمية PDF (2008–2026) — جميع المواد العشر (204 دورة / 408 PDF)
   مدمجة أصلياً داخل التطبيق عبر قارئ PDF.js المدمج بدون أي خروج لمواقع خارجية!
   + 10 مواضيع نموذجية تفاعلية مكتوبة داخل التطبيق وسلّم تنقيطها
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { OFFICIAL_BAC_PDFS, OFFICIAL_PDF_STATS } from '../data/official-pdfs.js';
import { IN_APP_EXAM_PAPERS } from '../data/exam-papers.js';
import { BAC_SIMULATIONS } from '../data/tutor-exercises.js';
import { buildExamPaperDoc, openDocModal, printDocumentHtml } from '../pdf.js';
import { openOfficialPdfReader } from '../pdf-reader.js?v=6.0';
import { state, toggleExamSolved, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

const CARD_COLORS = {
  accounting: '#f59e0b',
  economics: '#059669',
  math: '#2563eb',
  law: '#b45309',
  history: '#b91c1c',
  philosophy: '#6366f1',
  islamic: '#0f766e',
  arabic: '#d97706',
  french: '#db2777',
  english: '#0d9488'
};

const SUBJECT_ORDER = [
  'accounting', 'economics', 'math', 'law',
  'history', 'philosophy', 'islamic',
  'arabic', 'french', 'english'
];

let examSubj = 'accounting';
let examYear = 'all';
let examStatus = 'all';

function openPaperPreview(paper, mode, openModal) {
  const paperHtml = buildExamPaperDoc(paper, 'paper');
  const solHtml = buildExamPaperDoc(paper, 'solution');
  const bothHtml = buildExamPaperDoc(paper, 'both');
  if (mode === 'solution') {
    openDocModal({
      title: `الحل النموذجي — ${paper.title}`,
      subtitle: `${paper.sessionLabel} · المعامل ${paper.coefficient}`,
      bodyHtml: solHtml,
      altBodyHtml: paperHtml,
      primaryLabel: 'الحل النموذجي',
      altLabel: 'عرض الموضوع',
      fileSlug: `${paper.id}-solution`,
      openModal
    });
  } else if (mode === 'both') {
    openDocModal({
      title: `${paper.title} (الموضوع + الحل)`,
      subtitle: 'وثيقة A4 كاملة جاهزة للحفظ كـ PDF أو الطباعة',
      bodyHtml: bothHtml,
      altBodyHtml: paperHtml,
      primaryLabel: 'الموضوع + الحل',
      altLabel: 'الموضوع فقط',
      fileSlug: `${paper.id}-full`,
      openModal
    });
  } else {
    openDocModal({
      title: paper.title,
      subtitle: `المدة: ${paper.duration} · المعامل ${paper.coefficient} · ${paper.totalPoints} نقطة`,
      bodyHtml: paperHtml,
      altBodyHtml: solHtml,
      primaryLabel: 'الموضوع',
      altLabel: 'عرض الحل النموذجي',
      fileSlug: paper.id,
      openModal
    });
  }
}

function formatMB(bytes) {
  if (!bytes) return '';
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function triggerDirectDownload(url, fileName, toast) {
  try {
    toast('جارٍ تجهيز ملف PDF الرسمي للتحميل...');
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
    toast('تم تحميل ملف PDF الرسمي ✓');
  } catch {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.target = '_blank';
    a.rel = 'noopener';
    a.click();
  }
}

export function renderExams() {
  const orderedSubjects = SUBJECT_ORDER
    .map(k => SUBJECTS.find(s => s.key === k))
    .filter(Boolean);

  const subjObj = SUBJECTS.find(s => s.key === examSubj) || SUBJECTS[0];
  const paper = IN_APP_EXAM_PAPERS[examSubj];
  const sim = BAC_SIMULATIONS.find(x => x.subject === examSubj);
  const cardColor = CARD_COLORS[examSubj] || '#f59e0b';

  const subjExams = OFFICIAL_BAC_PDFS.filter(e => e.subjectKey === examSubj);
  const years = [...new Set(subjExams.map(e => e.year))].sort((a, b) => b - a);
  const filtered = subjExams.filter(e => {
    if (examYear !== 'all' && String(e.year) !== String(examYear)) return false;
    const solved = state.solvedExams.includes(e.id);
    if (examStatus === 'solved' && !solved) return false;
    if (examStatus === 'unsolved' && solved) return false;
    return true;
  });

  const solvedCount = state.solvedExams.filter(id => OFFICIAL_BAC_PDFS.some(e => e.id === id)).length;

  return `
    <div class="db-split-shell">
      <!-- Right-side sidebar: ALL 10 subjects with official PDF counts! -->
      <aside class="db-context-sidebar" aria-label="مواد شعبة تسيير واقتصاد">
        <div style="font-size:.82rem;font-weight:900;color:#0ea5e9;padding-inline:6px;">البكالوريات الرسمية PDF (${OFFICIAL_PDF_STATS.totalPdfs})</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${orderedSubjects.map(s => {
            const isAct = examSubj === s.key;
            const cnt = OFFICIAL_BAC_PDFS.filter(e => e.subjectKey === s.key).length;
            return `
              <button class="side-subj-btn ${isAct ? 'is-active' : ''}" data-exam-subj="${s.key}">
                <span>${escapeHtml(s.name)}</span>
                <span class="badge ${isAct ? 'badge-navy' : ''}">${cnt}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--ap-line);font-size:.78rem;color:var(--lp-muted);text-align:center;">
          المحلولة: <strong class="ltr-num" style="color:var(--ap-navy);">${solvedCount} / ${OFFICIAL_BAC_PDFS.length}</strong> دورة
        </div>
      </aside>

      <!-- Main Column -->
      <div class="db-split-main">
        <section class="pes-hero" style="--glow-color:${cardColor};">
          <div class="pes-glow"></div>
          <div style="position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div>
              <span class="badge badge-cyan" style="margin-bottom:8px;">408 ملفات PDF رسمية (2008–2026) · مدمجة أصلياً داخل التطبيق</span>
              <h1 style="font-size:1.7rem;font-weight:900;color:var(--ap-navy);margin-bottom:6px;">${escapeHtml(subjObj.name)}</h1>
              <p style="font-size:.92rem;color:var(--lp-muted);">اضغط على أي دورة لفتح <strong>الموضوع الرسمي</strong> أو <strong>الحل النموذجي</strong> بقارئ متصفحك/هاتفك الأصلي لرؤية عربية دقيقة 100%، أو أضف وثبّت ملفاتك المحمّلة في «ملفاتي».</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${sim
                ? `<button class="lp-btn-primary" style="padding:10px 16px;font-size:.84rem;" data-nav="tutor/simulations">المحاكي التفاعلي</button>`
                : `<button class="lp-btn-primary" style="padding:10px 16px;font-size:.84rem;" data-nav="tutor/practice/${examSubj}">تمارين المادة</button>`
              }
              <button class="btn btn-amber btn-sm" style="padding:10px 16px;font-size:.84rem;" data-nav="library">📂 أضف ملفاتك من الهاتف</button>
            </div>
          </div>
        </section>

        <div class="pes-filter-box">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <strong style="font-size:.84rem;color:var(--ap-navy);margin-inline-end:4px;">دورات ${escapeHtml(subjObj.shortName)}:</strong>
            <button class="pes-chip ${examStatus === 'all' ? 'is-active' : ''}" data-ex-status="all">الكل (${subjExams.length})</button>
            <button class="pes-chip ${examStatus === 'unsolved' ? 'is-active' : ''}" data-ex-status="unsolved">للمراجعة</button>
            <button class="pes-chip ${examStatus === 'solved' ? 'is-active' : ''}" data-ex-status="solved">تم حلّها ✓</button>
          </div>
          <select id="exam-year-select" class="select" style="width:auto;min-width:140px;border-radius:999px;">
            <option value="all" ${examYear === 'all' ? 'selected' : ''}>كل السنوات (${years.length})</option>
            ${years.map(y => `<option value="${y}" ${String(examYear) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:22px;">
          ${filtered.length === 0
            ? `<div class="card" style="text-align:center;color:var(--lp-muted);">لا توجد دورات مطابقة للتصفية الحالية.</div>`
            : filtered.map(ex => {
                const solved = state.solvedExams.includes(ex.id);
                const hasNote = Boolean((state.examNotes?.[ex.id] || '').trim());
                return `
                  <div class="pes-card" style="--card-color:${cardColor};">
                    <div class="pes-card-left">
                      <button class="pes-solved-btn ${solved ? 'is-done' : ''}" data-toggle-exam="${ex.id}" title="تعليم كمحلول">${ICONS.check}</button>
                      <div class="pes-card-year tabular">${ex.year}</div>
                      <div>
                        <strong style="display:block;font-size:.98rem;">بكالوريا ${ex.year} — ${escapeHtml(subjObj.shortName)}</strong>
                        <span style="font-size:.78rem;opacity:.9;">${escapeHtml(ex.session)}${ex.pages ? ` · ${ex.pages} ص` : ''}${ex.paperBytes ? ` · ${formatMB(ex.paperBytes)}` : ''}${hasNote ? ' · ملاحظة محفوظة ✓' : ''}</span>
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <button class="pes-part-btn-paper" data-open-pdf-paper="${ex.id}">الموضوع PDF</button>
                      <button class="pes-part-btn-solution" data-open-pdf-sol="${ex.id}">الحل PDF</button>
                      <button class="pes-part-btn-paper" data-dl-pdf="${ex.id}" title="تحميل الموضوع">${ICONS.download} تحميل</button>
                      <button class="pes-part-btn-paper" data-note-session="${ex.id}" title="ملاحظات الدورة">ملاحظات</button>
                    </div>
                  </div>
                `;
              }).join('')
          }
        </div>

        <!-- Also keep our original structured interactive model exam card underneath -->
        ${paper ? `
          <article class="card" style="border-top:5px solid ${cardColor};display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <span class="badge badge-green" style="margin-bottom:6px;">موضوع تدريبي إضافي مكتوب ومُصحّح (2027)</span>
                <h2 style="font-size:1.12rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(paper.title)}</h2>
                <p style="font-size:.84rem;color:var(--lp-muted);margin-top:2px;">${escapeHtml(paper.sessionLabel)} · المدة: ${escapeHtml(paper.duration)} · المعامل: ${paper.coefficient}</p>
              </div>
              <span class="badge badge-amber">20 / 20</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn btn-primary btn-sm" id="paper-open-subj">فتح الموضوع</button>
              <button class="btn btn-navy btn-sm" id="paper-open-sol">فتح الحل النموذجي</button>
              <button class="btn btn-amber btn-sm" id="paper-open-pdf">${ICONS.download} معاينة وحفظ PDF</button>
              <button class="btn btn-secondary btn-sm" id="paper-print-now">طباعة فورية</button>
            </div>
          </article>
        ` : ''}
      </div>
    </div>
  `;
}

export function bindExams(root, { rerender, toast, openModal }) {
  const paper = IN_APP_EXAM_PAPERS[examSubj];
  const subjObj = SUBJECTS.find(s => s.key === examSubj) || SUBJECTS[0];

  root.querySelectorAll('[data-exam-subj]').forEach(btn => {
    btn.addEventListener('click', () => {
      examSubj = btn.getAttribute('data-exam-subj');
      examYear = 'all';
      rerender();
    });
  });
  root.querySelectorAll('[data-ex-status]').forEach(btn => {
    btn.addEventListener('click', () => { examStatus = btn.getAttribute('data-ex-status'); rerender(); });
  });
  root.querySelector('#exam-year-select')?.addEventListener('change', (e) => { examYear = e.target.value; rerender(); });
  root.querySelectorAll('[data-toggle-exam]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ok = toggleExamSolved(btn.getAttribute('data-toggle-exam'));
      toast(ok ? 'سُجّل حل الدورة (+25 XP)' : 'تم إلغاء التعليم');
      rerender();
    });
  });

  // Official native PDF.js reader openers
  root.querySelectorAll('[data-open-pdf-paper]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = OFFICIAL_BAC_PDFS.find(x => x.id === btn.getAttribute('data-open-pdf-paper'));
      if (ex) openOfficialPdfReader({ exam: ex, subjectName: subjObj.shortName, initialKind: 'paper', openModal, toast });
    });
  });
  root.querySelectorAll('[data-open-pdf-sol]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = OFFICIAL_BAC_PDFS.find(x => x.id === btn.getAttribute('data-open-pdf-sol'));
      if (ex) openOfficialPdfReader({ exam: ex, subjectName: subjObj.shortName, initialKind: 'solution', openModal, toast });
    });
  });
  root.querySelectorAll('[data-dl-pdf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = OFFICIAL_BAC_PDFS.find(x => x.id === btn.getAttribute('data-dl-pdf'));
      if (ex) triggerDirectDownload(ex.paperUrl, `bac-${ex.subjectKey}-${ex.year}-${ex.sessionSlug}-paper.pdf`, toast);
    });
  });

  root.querySelectorAll('[data-note-session]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = OFFICIAL_BAC_PDFS.find(x => x.id === btn.getAttribute('data-note-session'));
      if (!ex) return;
      const noteVal = state.examNotes?.[ex.id] || '';
      const solved = state.solvedExams.includes(ex.id);
      const html = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <span class="badge badge-cyan" style="margin-bottom:4px;">ملاحظاتك المحفوظة محلياً</span>
            <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.2rem;">بكالوريا ${ex.year} — ${escapeHtml(subjObj.name)}</h2>
            <p style="font-size:.82rem;color:var(--lp-muted);">${escapeHtml(ex.session)}</p>
          </div>
          <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
        </div>
        <textarea id="session-note-box" class="textarea" rows="4" placeholder="اكتب علامتك، الأخطاء التي وقعت فيها، أو التمرين الذي يحتاج إعادة...">${escapeHtml(noteVal)}</textarea>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="sess-save-note">حفظ الملاحظة</button>
          <button class="btn ${solved ? 'btn-navy' : 'btn-secondary'} btn-sm" id="sess-toggle-solved">${solved ? '✓ تم تعليمها كمحلولة' : 'تعليم كمحلولة (+25 XP)'}</button>
          <button class="btn btn-amber btn-sm" id="sess-open-paper">فتح الموضوع PDF</button>
          <button class="btn btn-navy btn-sm" id="sess-open-sol">فتح الحل PDF</button>
        </div>
      `;
      openModal(html, (panel, close) => {
        panel.querySelector('#sess-save-note')?.addEventListener('click', () => {
          state.examNotes = state.examNotes || {};
          state.examNotes[ex.id] = panel.querySelector('#session-note-box')?.value || '';
          saveState();
          toast(`تم حفظ ملاحظات دورة ${ex.year}`);
          rerender();
        });
        panel.querySelector('#sess-toggle-solved')?.addEventListener('click', () => {
          const ok = toggleExamSolved(ex.id);
          toast(ok ? 'سُجّل حل الدورة (+25 XP)' : 'تم إلغاء التعليم');
          close();
          rerender();
        });
        panel.querySelector('#sess-open-paper')?.addEventListener('click', () => {
          openOfficialPdfReader({ exam: ex, subjectName: subjObj.shortName, initialKind: 'paper', openModal, toast });
        });
        panel.querySelector('#sess-open-sol')?.addEventListener('click', () => {
          openOfficialPdfReader({ exam: ex, subjectName: subjObj.shortName, initialKind: 'solution', openModal, toast });
        });
      });
    });
  });

  if (paper) {
    root.querySelector('#paper-open-subj')?.addEventListener('click', () => openPaperPreview(paper, 'paper', openModal));
    root.querySelector('#paper-open-sol')?.addEventListener('click', () => openPaperPreview(paper, 'solution', openModal));
    root.querySelector('#paper-open-pdf')?.addEventListener('click', () => openPaperPreview(paper, 'both', openModal));
    root.querySelector('#paper-print-now')?.addEventListener('click', () => {
      printDocumentHtml(paper.title, buildExamPaperDoc(paper, 'both'));
    });
  }
}
