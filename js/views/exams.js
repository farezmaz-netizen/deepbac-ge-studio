/* =====================================================================
   مواضيع البكالوريا والحلول النموذجية وPDF — 100% داخل التطبيق!
   10 مواضيع نموذجية كاملة (20/20) بحلولها وسلّم تنقيطها لكل المواد +
   سجل متابعة دورات 2008–2026 بملاحظات محفوظة محلياً وتصدير PDF فوري
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { CORE_PAST_EXAMS, EXAM_YEARS, SUBJECT_ARCHIVE_LINKS } from '../data/exams.js';
import { IN_APP_EXAM_PAPERS } from '../data/exam-papers.js';
import { BAC_SIMULATIONS } from '../data/tutor-exercises.js';
import { buildExamPaperDoc, openDocModal, printDocumentHtml } from '../pdf.js';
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

function buildSessionTrackerDoc(subject, ex, note) {
  const units = subject.units.map(u => `<li><strong>${escapeHtml(u.title)}</strong> (${u.lessons.length} دروس)</li>`).join('');
  return `
    <div class="doc-paper">
      <div class="doc-header">
        <div class="doc-republic">الجمهورية الجزائرية الديمقراطية الشعبية — بطاقة تحضير دورة رسمية</div>
        <div class="doc-sub">سجل مراجعة ذاتية داخل التطبيق — شعبة تسيير واقتصاد</div>
        <h1 class="doc-title">بكالوريا ${ex.year} (${escapeHtml(ex.session)}) — ${escapeHtml(subject.name)}</h1>
        <div class="doc-meta"><span>المعامل: ${subject.coefficient}</span><span>الحالة: ${state.solvedExams.includes(ex.id) ? 'تم الحل ✓' : 'للمراجعة'}</span></div>
      </div>
      <section class="doc-sec">
        <h3>المحاور الرسمية للمادة في البكالوريا</h3>
        <ul>${units}</ul>
      </section>
      <section class="doc-sec">
        <h3>ملاحظاتي وحصيلة أخطائي في دورة ${ex.year}</h3>
        <div class="doc-box">${note ? escapeHtml(note) : 'مساحة فارغة لتدوين الملاحظات والعلامة التي حصلت عليها أثناء التدريب.'}</div>
        <div class="doc-answer-lines"></div>
        <div class="doc-answer-lines"></div>
      </section>
      <div class="doc-footer">مولّدة محلياً من منصة تسيير واقتصاد المتكاملة</div>
    </div>
  `;
}

export function renderExams() {
  const activeMeta = SUBJECT_ARCHIVE_LINKS.find(x => x.key === examSubj) || SUBJECT_ARCHIVE_LINKS[0];
  const subjObj = SUBJECTS.find(s => s.key === examSubj) || SUBJECTS[0];
  const paper = IN_APP_EXAM_PAPERS[examSubj];
  const sim = BAC_SIMULATIONS.find(x => x.subject === examSubj);
  const cardColor = CARD_COLORS[examSubj] || '#f59e0b';

  const hasYearList = CORE_PAST_EXAMS.some(e => e.subjectKey === examSubj);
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
      <!-- Right-side sidebar: ALL 10 subjects open IN-APP (no external links!) -->
      <aside class="db-context-sidebar" aria-label="مواد شعبة تسيير واقتصاد">
        <div style="font-size:.82rem;font-weight:900;color:#0ea5e9;padding-inline:6px;">مواضيع وحلول PDF (10 مواد)</div>
        <div style="display:flex;flex-direction:column;gap:4px;">
          ${SUBJECT_ARCHIVE_LINKS.map(item => {
            const isAct = examSubj === item.key;
            const label = item.detailed ? `${item.count} دورة` : 'نموذج + حل';
            return `
              <button class="side-subj-btn ${isAct ? 'is-active' : ''}" data-exam-subj="${item.key}">
                <span>${escapeHtml(item.name)}</span>
                <span class="badge ${isAct ? 'badge-navy' : ''}">${label}</span>
              </button>
            `;
          }).join('')}
        </div>
        <div style="margin-top:auto;padding-top:12px;border-top:1px solid var(--ap-line);font-size:.78rem;color:var(--lp-muted);text-align:center;">
          المتتبّعة كمحلولة: <strong class="ltr-num" style="color:var(--ap-navy);">${solvedCount} / ${CORE_PAST_EXAMS.length}</strong>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="db-split-main">
        <section class="pes-hero" style="--glow-color:${cardColor};">
          <div class="pes-glow"></div>
          <div style="position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
            <div>
              <span class="badge badge-cyan" style="margin-bottom:8px;">كامل داخل التطبيق · بدون روابط خارجية · جاهز PDF</span>
              <h1 style="font-size:1.7rem;font-weight:900;color:var(--ap-navy);margin-bottom:6px;">${escapeHtml(activeMeta.name)}</h1>
              <p style="font-size:.92rem;color:var(--lp-muted);">اقرأ الموضوع والحل النموذجي وسلّم التنقيط (20/20) داخل التطبيق، أو اطبعه واحفظه كملف PDF بضغطة واحدة.</p>
            </div>
            ${sim
              ? `<button class="lp-btn-primary" style="padding:10px 18px;font-size:.86rem;" data-nav="tutor/simulations">المحاكي التفاعلي بتصحيح آلي</button>`
              : `<button class="lp-btn-primary" style="padding:10px 18px;font-size:.86rem;" data-nav="tutor/practice/${examSubj}">تمارين المادة مع الأستاذ</button>`
            }
          </div>
        </section>

        <!-- Featured Complete In-App Model Exam Card (ALL 10 subjects!) -->
        ${paper ? `
          <article class="card" style="margin-bottom:18px;border-top:5px solid ${cardColor};display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <span class="badge badge-green" style="margin-bottom:6px;">✓ موضوع كامل بحله وسلّم التنقيط داخل التطبيق</span>
                <h2 style="font-size:1.18rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(paper.title)}</h2>
                <p style="font-size:.84rem;color:var(--lp-muted);margin-top:2px;">${escapeHtml(paper.sessionLabel)} · المدة: ${escapeHtml(paper.duration)} · المعامل: ${paper.coefficient} · ${paper.totalPoints} نقطة</p>
              </div>
              <span class="badge badge-amber">20 / 20</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button class="btn btn-primary btn-sm" id="paper-open-subj">فتح الموضوع</button>
              <button class="btn btn-navy btn-sm" id="paper-open-sol">فتح الحل النموذجي</button>
              <button class="btn btn-amber btn-sm" id="paper-open-pdf">${ICONS.download} معاينة وحفظ PDF كامل</button>
              <button class="btn btn-secondary btn-sm" id="paper-print-now">طباعة فورية</button>
            </div>
          </article>
        ` : ''}

        ${hasYearList ? `
          <div class="pes-filter-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
              <strong style="font-size:.84rem;color:var(--ap-navy);margin-inline-end:4px;">سجل دورات 2008–2026:</strong>
              <button class="pes-chip ${examStatus === 'all' ? 'is-active' : ''}" data-ex-status="all">الكل (${activeMeta.count})</button>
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
                  const hasNote = Boolean((state.examNotes?.[ex.id] || '').trim());
                  return `
                    <div class="pes-card" style="--card-color:${cardColor};">
                      <div class="pes-card-left">
                        <button class="pes-solved-btn ${solved ? 'is-done' : ''}" data-toggle-exam="${ex.id}" title="تعليم كمحلول">${ICONS.check}</button>
                        <div class="pes-card-year tabular">${ex.year}</div>
                        <div>
                          <strong style="display:block;font-size:.98rem;">بكالوريا ${ex.year} — ${escapeHtml(activeMeta.name)}</strong>
                          <span style="font-size:.78rem;opacity:.88;">${escapeHtml(ex.session)} ${hasNote ? '· يحتوي ملاحظات محفوظة ✓' : '· تتبّع وتحضير داخل التطبيق'}</span>
                        </div>
                      </div>
                      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                        <button class="pes-part-btn-paper" data-open-session="${ex.id}">الموضوع والملخص</button>
                        <button class="pes-part-btn-solution" data-open-sol-paper="1">الحل النموذجي</button>
                        <button class="pes-part-btn-paper" data-pdf-session="${ex.id}">${ICONS.download} PDF</button>
                      </div>
                    </div>
                  `;
                }).join('')
            }
          </div>
        ` : `
          <div class="card" style="display:flex;flex-direction:column;gap:12px;">
            <h3 style="color:var(--ap-navy);font-weight:900;">محاور امتحان ${escapeHtml(subjObj.name)} داخل التطبيق</h3>
            <p style="font-size:.86rem;color:var(--lp-muted);">يمكنك فتح النموذج الكامل بحله أعلاه، أو تصفّح جميع دروس المادة (${subjObj.units.reduce((a, u) => a + u.lessons.length, 0)} درساً مشروحاً) أو تحميلها في كتيّب PDF واحد.</p>
            <div class="grid-2">
              ${subjObj.units.map(u => `
                <div style="background:#f8fafc;border:1px solid var(--ap-line);border-radius:14px;padding:12px;">
                  <strong style="color:var(--ap-navy);font-size:.88rem;display:block;">${escapeHtml(u.title)}</strong>
                  <span style="font-size:.78rem;color:var(--lp-muted);">${u.lessons.length} دروس مشروحة بالكامل</span>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-primary btn-sm" data-nav="subject/${examSubj}">افتح دروس المادة</button>
              <button class="btn btn-secondary btn-sm" data-nav="tutor/practice/${examSubj}">تمارين الأستاذ الشامل</button>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
}

export function bindExams(root, { rerender, toast, openModal }) {
  const paper = IN_APP_EXAM_PAPERS[examSubj];
  const subjObj = SUBJECTS.find(s => s.key === examSubj) || SUBJECTS[0];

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
      toast(ok ? 'سُجّل حل الدورة (+25 XP)' : 'تم إلغاء التعليم');
      rerender();
    });
  });

  if (paper) {
    root.querySelector('#paper-open-subj')?.addEventListener('click', () => openPaperPreview(paper, 'paper', openModal));
    root.querySelector('#paper-open-sol')?.addEventListener('click', () => openPaperPreview(paper, 'solution', openModal));
    root.querySelector('#paper-open-pdf')?.addEventListener('click', () => openPaperPreview(paper, 'both', openModal));
    root.querySelector('#paper-print-now')?.addEventListener('click', () => {
      printDocumentHtml(paper.title, buildExamPaperDoc(paper, 'both'));
    });
    root.querySelectorAll('[data-open-sol-paper]').forEach(btn => {
      btn.addEventListener('click', () => openPaperPreview(paper, 'solution', openModal));
    });
  }

  root.querySelectorAll('[data-pdf-session]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = CORE_PAST_EXAMS.find(x => x.id === btn.getAttribute('data-pdf-session'));
      if (!ex) return;
      const html = buildSessionTrackerDoc(subjObj, ex, state.examNotes?.[ex.id] || '');
      openDocModal({
        title: `بطاقة تحضير بكالوريا ${ex.year} — ${subjObj.shortName}`,
        subtitle: `${ex.session} · جاهزة للحفظ كـ PDF`,
        bodyHtml: html,
        fileSlug: `bac-${ex.subjectKey}-${ex.year}`,
        openModal
      });
    });
  });

  root.querySelectorAll('[data-open-session]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ex = CORE_PAST_EXAMS.find(x => x.id === btn.getAttribute('data-open-session'));
      if (!ex) return;
      const noteVal = state.examNotes?.[ex.id] || '';
      const solved = state.solvedExams.includes(ex.id);
      const html = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
          <div>
            <span class="badge badge-cyan" style="margin-bottom:4px;">سجل داخلي · بدون خروج من التطبيق</span>
            <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.25rem;">بكالوريا ${ex.year} — ${escapeHtml(subjObj.name)}</h2>
            <p style="font-size:.84rem;color:var(--lp-muted);">${escapeHtml(ex.session)} · معامل ${subjObj.coefficient}</p>
          </div>
          <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
        </div>

        <div style="background:#f8fafc;border:1px solid var(--ap-line);border-radius:14px;padding:14px;">
          <strong style="display:block;color:var(--ap-navy);font-size:.88rem;margin-bottom:6px;">المحاور الرئيسية الواجب مراجعتها لهذه الدورة:</strong>
          <ul style="margin:0;padding-inline-start:18px;font-size:.86rem;line-height:1.75;">
            ${subjObj.units.map(u => `<li>${escapeHtml(u.title)} (${u.lessons.length} دروس)</li>`).join('')}
          </ul>
        </div>

        <div>
          <label for="session-note-box" style="display:block;font-weight:800;font-size:.86rem;color:var(--ap-navy);margin-bottom:6px;">ملاحظاتك وأخطاؤك والعلامة المتوقعة لدورة ${ex.year}:</label>
          <textarea id="session-note-box" class="textarea" rows="3" placeholder="مثال: العلامة 16.5/20 — راجع فخ التنازل في أعمال نهاية السنة...">${escapeHtml(noteVal)}</textarea>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" id="sess-save-note">حفظ الملاحظة</button>
          <button class="btn ${solved ? 'btn-navy' : 'btn-secondary'} btn-sm" id="sess-toggle-solved">${solved ? '✓ تم تعليمها كمحلولة' : 'تعليم كمحلولة (+25 XP)'}</button>
          ${paper ? `<button class="btn btn-amber btn-sm" id="sess-open-model">فتح الموضوع النموذجي وحله</button>` : ''}
          <button class="btn btn-secondary btn-sm" id="sess-print-pdf">${ICONS.download} تصدير بطاقة PDF</button>
        </div>

        ${ex.pdfUrl ? `
          <details style="border-top:1px solid var(--ap-line);padding-top:10px;font-size:.78rem;color:var(--lp-muted);">
            <summary style="cursor:pointer;font-weight:700;">خيار خارجي متقدّم (الأرشيف الرسمي المصوّر)</summary>
            <p style="margin:6px 0;">الملفات المصوّرة الرسمية محفوظة على خادم DeepBac الذي يمنع التضمين داخل تطبيقات أخرى (<code>X-Frame-Options: SAMEORIGIN</code>). يمكنك متابعة كل المراجعة والنماذج والـ PDF داخل هذا التطبيق، أو فتح النسخة المصوّرة اختيارياً في نافذة جديدة:</p>
            <a class="btn btn-secondary btn-sm" href="${ex.pdfUrl}" target="_blank" rel="noopener">فتح ملف الأرشيف الخارجي ${ICONS.external}</a>
          </details>
        ` : ''}
      `;
      openModal(html, (panel, close) => {
        panel.classList.remove('is-doc');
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
        panel.querySelector('#sess-open-model')?.addEventListener('click', () => {
          if (paper) openPaperPreview(paper, 'both', openModal);
        });
        panel.querySelector('#sess-print-pdf')?.addEventListener('click', () => {
          const currentNote = panel.querySelector('#session-note-box')?.value || '';
          openDocModal({
            title: `بطاقة تحضير بكالوريا ${ex.year} — ${subjObj.shortName}`,
            bodyHtml: buildSessionTrackerDoc(subjObj, ex, currentNote),
            fileSlug: `bac-${ex.subjectKey}-${ex.year}`,
            openModal
          });
        });
      });
    });
  });
}
