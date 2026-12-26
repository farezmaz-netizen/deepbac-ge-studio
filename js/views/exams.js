/* =====================================================================
   مواضيع البكالوريا (2008–2026) — مطابق لـ /past-exams/accounting?branch=ge
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { CORE_PAST_EXAMS, EXAM_YEARS, SUBJECT_ARCHIVE_LINKS } from '../data/exams.js';
import { state, toggleExamSolved, escapeHtml } from '../state.js';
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

let examSubj = 'accounting';
let examYear = 'all';
let examStatus = 'all';

export function renderExams() {
  const activeMeta = SUBJECT_ARCHIVE_LINKS.find(x => x.key === examSubj) || SUBJECT_ARCHIVE_LINKS[0];
  const cardColor = CARD_COLORS[examSubj] || '#f59e0b';
  const filtered = CORE_PAST_EXAMS.filter(e => {
    if (e.subjectKey !== examSubj) return false;
    if (examYear !== 'all' && String(e.year) !== String(examYear)) return false;
    const solved = state.solvedExams.includes(e.id);
    if (examStatus === 'solved' && !solved) return false;
    if (examStatus === 'unsolved' && solved) return false;
    return true;
  });

  const solvedCount = state.solvedExams.filter(id => CORE_PAST_EXAMS.some(e => e.id === id)).length;

  return `
    <div class="db-split-shell">
      <!-- Right-side .pes-side sidebar -->
      <aside class="db-context-sidebar" aria-label="مواد شعبة تسيير واقتصاد">
        <div style="font-size:.82rem;font-weight:900;color:#0ea5e9;padding-inline:6px;">مواد شعبة تسيير واقتصاد</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${SUBJECT_ARCHIVE_LINKS.map(item => {
            const isAct = examSubj === item.key;
            if (!item.detailed) {
              return `
                <a class="side-subj-btn" href="${item.url}" target="_blank" rel="noopener">
                  <span>${escapeHtml(item.name)}</span>
                  <span class="badge">${item.count} ↗</span>
                </a>
              `;
            }
            return `
              <button class="side-subj-btn ${isAct ? 'is-active' : ''}" data-exam-subj="${item.key}">
                <span>${escapeHtml(item.name)}</span>
                <span class="badge ${isAct ? 'badge-navy' : ''}">${item.count}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--ap-line);font-size:.78rem;color:var(--lp-muted);text-align:center;">
          المحلولة: <strong class="ltr-num" style="color:var(--ap-navy);">${solvedCount} / ${CORE_PAST_EXAMS.length}</strong> موضوع
        </div>
      </aside>

      <!-- Main Column -->
      <div class="db-split-main">
        <section class="pes-hero" style="--glow-color:${cardColor};">
          <div class="pes-glow"></div>
          <div style="position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div>
              <span class="badge badge-cyan" style="margin-bottom:8px;">شعبة تسيير واقتصاد · 2008–2026</span>
              <h1 style="font-size:1.75rem;font-weight:900;color:var(--ap-navy);margin-bottom:6px;">${escapeHtml(activeMeta.name)}</h1>
              <p style="font-size:.92rem;color:var(--lp-muted);">مواضيع البكالوريا الرسمية مع الحلول النموذجية وروابط التحميل من DeepBac.</p>
            </div>
            <button class="lp-btn-primary" style="padding:10px 18px;font-size:.86rem;" data-nav="tutor/simulations">جرّب محاكي البكالوريا التفاعلي</button>
          </div>
        </section>

        <div class="pes-filter-box">
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button class="pes-chip ${examStatus === 'all' ? 'is-active' : ''}" data-ex-status="all">كل المواضيع (${activeMeta.count})</button>
            <button class="pes-chip ${examStatus === 'unsolved' ? 'is-active' : ''}" data-ex-status="unsolved">للمراجعة</button>
            <button class="pes-chip ${examStatus === 'solved' ? 'is-active' : ''}" data-ex-status="solved">تم حلّها ✓</button>
          </div>
          <select id="exam-year-select" class="select" style="width:auto;min-width:140px;border-radius:999px;">
            <option value="all" ${examYear === 'all' ? 'selected' : ''}>كل السنوات</option>
            ${EXAM_YEARS.map(y => `<option value="${y}" ${String(examYear) === String(y) ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          ${filtered.length === 0
            ? `<div class="card" style="text-align:center;color:var(--lp-muted);">لا توجد مواضيع مطابقة للتصفية الحالية.</div>`
            : filtered.map(ex => {
                const solved = state.solvedExams.includes(ex.id);
                return `
                  <div class="pes-card" style="--card-color:${cardColor};">
                    <div class="pes-card-left">
                      <button class="pes-solved-btn ${solved ? 'is-done' : ''}" data-toggle-exam="${ex.id}" title="تعليم كمحلول">${ICONS.check}</button>
                      <div class="pes-card-year tabular">${ex.year}</div>
                      <div>
                        <strong style="display:block;font-size:.98rem;">بكالوريا ${ex.year} — ${escapeHtml(activeMeta.name)}</strong>
                        <span style="font-size:.78rem;opacity:.88;">${escapeHtml(ex.session)} · شعبة تسيير واقتصاد</span>
                      </div>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      <a class="pes-part-btn-paper" href="${ex.viewUrl}" target="_blank" rel="noopener">الموضوع</a>
                      <a class="pes-part-btn-solution" href="${ex.viewUrl}" target="_blank" rel="noopener">الحل</a>
                      ${ex.pdfUrl
                        ? `<a class="pes-part-btn-paper" href="${ex.pdfUrl}" target="_blank" rel="noopener">${ICONS.download} تحميل</a>`
                        : `<a class="pes-part-btn-paper" href="${activeMeta.url}" target="_blank" rel="noopener">${ICONS.external} الأرشيف</a>`
                      }
                    </div>
                  </div>
                `;
              }).join('')
          }
        </div>
      </div>
    </div>
  `;
}

export function bindExams(root, { rerender, toast }) {
  root.querySelectorAll('[data-exam-subj]').forEach(btn => {
    btn.addEventListener('click', () => { examSubj = btn.getAttribute('data-exam-subj'); rerender(); });
  });
  root.querySelectorAll('[data-ex-status]').forEach(btn => {
    btn.addEventListener('click', () => { examStatus = btn.getAttribute('data-ex-status'); rerender(); });
  });
  root.querySelector('#exam-year-select')?.addEventListener('change', (e) => { examYear = e.target.value; rerender(); });
  root.querySelectorAll('[data-toggle-exam]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ok = toggleExamSolved(btn.getAttribute('data-toggle-exam'));
      toast(ok ? 'سُجّل حل الموضوع (+25 XP)' : 'تم إلغاء التعليم');
      rerender();
    });
  });
}
