/* =====================================================================
   الدروس + قارئ الدرس التفاعلي الكامل (228 / 228 درساً مشروحاً بدون أي فراغات!)
   مطابق لهوية deepbac.com مع نقاط أجزاء تفاعلية ووضع «الدرس الكامل»
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { getLessonParts, FULL_LESSONS } from '../data/lessons/index.js';
import { MASTER_LESSONS } from '../data/master-lessons.js';
import { buildLessonDoc, buildSubjectBookletDoc, openDocModal } from '../pdf.js';
import { state, toggleLesson, setLessonNote, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

const BOOK_COLORS = {
  accounting: '#f59e0b', economics: '#059669', math: '#2563eb', law: '#b45309',
  history: '#b91c1c', philosophy: '#6366f1', islamic: '#0f766e',
  arabic: '#d97706', french: '#db2777', english: '#0d9488'
};
const BOOK_ICONS = {
  accounting: '📊', economics: '📈', math: '📐', law: '⚖️',
  history: '🌍', philosophy: '🧠', islamic: '🕌',
  arabic: '📖', french: '🇫🇷', english: '🇬🇧'
};

let catFilter = 'all';
let activeLessonId = null;
let activePartIdx = 0;
let showAllParts = true; // default full-lesson view so student immediately sees ALL rich content!
let sideSearch = '';

export function renderSubjectsList() {
  const sections = [
    {
      id: 'core', title: 'المواد العلمية والتخصصية', en: 'CORE GE SUBJECTS',
      icon: '📐', iconBg: 'linear-gradient(135deg,#1a73e8,#0d47a1)', pillBg: '#e8f0fe', pillColor: '#1a73e8', shelfColor: '#1a73e8',
      items: SUBJECTS.filter(s => s.group === 'core')
    },
    {
      id: 'languages', title: 'اللغات', en: 'LANGUAGES',
      icon: '🌐', iconBg: 'linear-gradient(135deg,#388e3c,#1b5e20)', pillBg: '#e8f5e9', pillColor: '#388e3c', shelfColor: '#388e3c',
      items: SUBJECTS.filter(s => s.group === 'languages')
    },
    {
      id: 'humanities', title: 'مواد الحفظ والثقافة', en: 'HUMANITIES & MEMORY',
      icon: '📚', iconBg: 'linear-gradient(135deg,#f57c00,#bf360c)', pillBg: '#fff3e0', pillColor: '#f57c00', shelfColor: '#f57c00',
      items: SUBJECTS.filter(s => s.group === 'humanities')
    }
  ].filter(sec => catFilter === 'all' || sec.id === catFilter);

  return `
    <div class="db-container">
      <div class="vl-intro">
        <h1>دروس البكالوريا</h1>
        <p>جميع دروس شعبة تسيير واقتصاد (228 درساً كاملاً) مشروحة بالخلاصات، الجداول، القيود المحاسبية، الأمثلة المحلولة، وحيل البكالوريا 20/20.</p>
        <div class="vl-switch-wrap">
          <div class="vl-switch" role="radiogroup" aria-label="تصفية الشعبة والتصنيف">
            <span class="vl-switch-tag">⇄ الشعبة</span>
            <button class="vl-switch-btn ${catFilter === 'all' ? 'is-on' : ''}" data-cat-filter="all">تسيير واقتصاد (10)</button>
            <button class="vl-switch-btn ${catFilter === 'core' ? 'is-on' : ''}" data-cat-filter="core">الأساسية (×18)</button>
            <button class="vl-switch-btn ${catFilter === 'languages' ? 'is-on' : ''}" data-cat-filter="languages">اللغات (×7)</button>
            <button class="vl-switch-btn ${catFilter === 'humanities' ? 'is-on' : ''}" data-cat-filter="humanities">الحفظ (×8)</button>
          </div>
        </div>
      </div>

      ${sections.map(sec => `
        <section class="pe-cat-section">
          <div class="pe-cat-header">
            <div class="pe-cat-title-wrap">
              <div class="pe-cat-icon" style="background:${sec.iconBg};">${sec.icon}</div>
              <div>
                <h2>${sec.title}</h2>
                <span>${sec.en}</span>
              </div>
            </div>
            <span class="pe-cat-pill" style="background:${sec.pillBg};color:${sec.pillColor};">${sec.items.length} مواد</span>
          </div>
          <div class="pe-shelf" style="--shelf-color:${sec.shelfColor};">
            <div class="pe-shelf-row">
              ${sec.items.map(s => {
                const ls = s.units.flatMap(u => u.lessons);
                const done = ls.filter(l => state.completedLessons.includes(l.id)).length;
                return `
                  <button class="pe-book" style="--book-color:${BOOK_COLORS[s.key]};" data-nav="subject/${s.key}">
                    <div class="pe-book-top">
                      <div class="pe-book-title">${escapeHtml(s.name)}</div>
                      <div class="pe-book-icon" aria-hidden="true">${BOOK_ICONS[s.key]}</div>
                    </div>
                    <div class="pe-book-bottom">
                      <span class="pe-book-year">${ls.length} درس مشروح · ${done} مكتمل</span>
                      <span class="pe-book-coef">معامل ${s.coefficient}</span>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      `).join('')}
    </div>
  `;
}

export function bindSubjectsList(root, { rerender }) {
  root.querySelectorAll('[data-cat-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      catFilter = btn.getAttribute('data-cat-filter');
      rerender();
    });
  });
}

function renderPartContent(part) {
  if (part.kind === 'overview') {
    return `
      <div style="margin-bottom:16px;">
        <p style="font-size:1.02rem;color:#1f2937;line-height:1.95;margin-bottom:14px;">${escapeHtml(part.text)}</p>
        ${part.bullets?.length ? `
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px 18px;">
            <strong style="display:block;color:#0b3c5d;font-size:.92rem;margin-bottom:8px;">النقاط الأساسية الواجب إتقانها:</strong>
            <ul style="margin:0;padding-inline-start:20px;display:flex;flex-direction:column;gap:8px;font-size:.94rem;line-height:1.8;color:#1e293b;">
              ${part.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;
  }
  if (part.kind === 'table') {
    return `
      <div class="table-wrap" style="margin-bottom:16px;">
        <table>
          <thead><tr>${part.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${part.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }
  if (part.kind === 'example') {
    return `
      <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px;">
        ${part.example ? `
          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:16px;padding:16px 18px;">
            <strong style="display:block;color:#0369a1;font-size:.9rem;margin-bottom:6px;">✍️ مثال تطبيقي وتوضيحي</strong>
            <p style="font-size:.95rem;line-height:1.85;color:#0f172a;">${escapeHtml(part.example)}</p>
          </div>
        ` : ''}
        ${part.trick ? `
          <div style="background:#ecfdf5;border:1.5px dashed #0d9488;border-radius:16px;padding:14px 18px;">
            <strong style="display:block;color:#065f46;font-size:.88rem;margin-bottom:4px;">💡 حيلة البكالوريا الذهبية (20/20)</strong>
            <p style="font-size:.92rem;line-height:1.75;color:#064e3b;">${escapeHtml(part.trick)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }
  return '';
}

export function renderSubjectDetail(subjectKey) {
  const s = SUBJECTS.find(x => x.key === subjectKey) || SUBJECTS[0];
  state.lastSubjectKey = s.key;
  saveState();

  const flatLessons = s.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title })));
  if (!activeLessonId || !flatLessons.some(l => l.id === activeLessonId)) {
    activeLessonId = flatLessons[0].id;
    activePartIdx = 0;
  }
  const activeIdx = flatLessons.findIndex(l => l.id === activeLessonId);
  const currentLesson = flatLessons[activeIdx];
  const isDone = state.completedLessons.includes(currentLesson.id);
  const totalDone = flatLessons.filter(l => state.completedLessons.includes(l.id)).length;
  const parts = getLessonParts(currentLesson.id, currentLesson.title);
  if (activePartIdx >= parts.length) activePartIdx = 0;

  const q = sideSearch.trim().toLowerCase();
  const visibleSidebarLessons = q
    ? flatLessons.filter(l => l.title.toLowerCase().includes(q) || l.unitTitle.toLowerCase().includes(q))
    : flatLessons;
  const noteVal = state.lessonNotes[currentLesson.id] || '';
  const master = MASTER_LESSONS[s.key];

  return `
    <div class="db-split-shell">
      <!-- Right-side دليل الدروس sidebar -->
      <aside class="db-context-sidebar" aria-label="دليل الدروس">
        <div style="font-weight:900;color:var(--ap-navy);text-align:center;font-size:.98rem;">دليل الدروس</div>
        <div class="guide-head-card">
          <strong>${escapeHtml(s.shortName)}</strong>
          <span>${flatLessons.length} درساً كاملاً ومشروحاً</span>
        </div>
        <button class="btn btn-amber btn-sm" id="subject-export-pdf" style="width:100%;">${ICONS.download} كتيّب المادة PDF (${flatLessons.length} درساً)</button>
        <div class="search-wrap">
          ${ICONS.search}
          <input id="reader-side-search" class="input" type="search" value="${escapeHtml(sideSearch)}" placeholder="ابحث داخل الدروس..." />
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:.78rem;font-weight:800;color:var(--ap-muted);padding-inline:4px;">
          <span>مسار المادة</span>
          <span class="badge badge-cyan ltr-num">${totalDone} / ${flatLessons.length}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          ${visibleSidebarLessons.map(l => {
            const num = flatLessons.findIndex(x => x.id === l.id) + 1;
            const act = l.id === currentLesson.id;
            const dn = state.completedLessons.includes(l.id);
            return `
              <button class="subject-sidebar-lesson ${act ? 'is-active' : ''} ${dn ? 'is-done' : ''}" data-pick-lesson="${l.id}">
                <span class="lesson-idx-badge tabular">${dn ? '✓' : num}</span>
                <span style="flex:1;min-width:0;">
                  <strong style="display:block;font-size:.82rem;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(l.title)}</strong>
                  <span style="font-size:.72rem;color:${act ? '#0f766e' : 'var(--lp-muted)'};">${dn ? 'مكتمل ✓' : 'درس مشروح بالكامل'}</span>
                </span>
              </button>
            `;
          }).join('')}
        </div>
      </aside>

      <!-- Main Lesson Reader Area -->
      <div class="db-split-main">
        <section class="subject-reader-overview">
          <div class="reader-pill-row">
            <button class="reader-pill-amber" data-nav="subjects">← العودة إلى الدروس</button>
            <span class="reader-pill-glass">${parts.length} محاور تفاعلية</span>
            <span class="reader-pill-glass">معامل ${s.coefficient}</span>
            <span class="reader-pill-glass">${escapeHtml(currentLesson.unitTitle)}</span>
          </div>
          <h1>${escapeHtml(currentLesson.title)}</h1>
          <p>${escapeHtml(s.tagline)}</p>
        </section>

        <!-- Interactive Dot Stepper + Full/Step Toggle -->
        <div class="subject-reader-stepper-wrap" style="gap:10px;flex-wrap:wrap;">
          <div class="subject-reader-stepper" aria-label="أجزاء الدرس">
            ${parts.map((p, idx) => `
              <button class="step-dot ${!showAllParts && idx === activePartIdx ? 'is-active' : ''} ${idx < activePartIdx || showAllParts ? 'is-done' : ''}" data-pick-part="${idx}" title="${escapeHtml(p.label)}" aria-label="${escapeHtml(p.label)}"></button>
            `).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" id="toggle-all-parts">${showAllParts ? 'وضع الخطوة تلو الأخرى' : 'عرض الدرس كاملاً'}</button>
        </div>

        <article class="subject-reader-card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <div class="subject-reader-part-badge">${showAllParts ? `الدرس الكامل (${parts.length} أجزاء)` : `الجزء ${activePartIdx + 1} من ${parts.length} · ${escapeHtml(parts[activePartIdx]?.label || '')}`}</div>
              <h2 style="font-size:1.36rem;font-weight:900;color:var(--ap-ink);">${escapeHtml(currentLesson.title)}</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${isDone ? 'btn-navy' : 'btn-primary'} btn-sm" id="reader-toggle-done">${isDone ? '✓ درس مكتمل' : 'تعليم الدرس كمكتمل (+10 XP)'}</button>
              <button class="btn btn-amber btn-sm" data-nav="tutor/practice/${s.key}">تمارين ${escapeHtml(s.shortName)}</button>
            </div>
          </div>

          ${showAllParts
            ? parts.map((p, idx) => `
                <div style="margin-bottom:18px;${idx > 0 ? 'padding-top:16px;border-top:1px solid var(--ap-line);' : ''}">
                  <h3 style="font-size:1.02rem;font-weight:900;color:#0f766e;margin-bottom:10px;">${idx + 1}. ${escapeHtml(p.label)}</h3>
                  ${renderPartContent(p)}
                </div>
              `).join('')
            : `
                ${renderPartContent(parts[activePartIdx])}
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:16px;">
                  <button class="btn btn-secondary btn-sm" id="part-prev" ${activePartIdx === 0 ? 'disabled' : ''}>الجزء السابق</button>
                  <button class="btn btn-primary btn-sm" id="part-next" ${activePartIdx >= parts.length - 1 ? 'disabled' : ''}>الجزء التالي</button>
                </div>
              `
          }

          <div style="border-top:1px solid var(--ap-line);padding-top:16px;">
            <label for="reader-note-box" style="display:block;font-size:.88rem;font-weight:800;color:var(--ap-navy);margin-bottom:8px;">ملاحظاتك الخاصة على هذا الدرس (محفوظة محلياً):</label>
            <textarea id="reader-note-box" class="textarea" rows="3" placeholder="دوّن أي ملاحظة إضافية أو نقطة تريد التركيز عليها قبل الامتحان...">${escapeHtml(noteVal)}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-secondary btn-sm" id="reader-prev" ${activeIdx === 0 ? 'disabled' : ''}>الدرس السابق</button>
                <button class="btn btn-navy btn-sm" id="reader-next" ${activeIdx === flatLessons.length - 1 ? 'disabled' : ''}>الدرس التالي</button>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-amber btn-sm" id="reader-export-pdf">${ICONS.download} حفظ الدرس PDF</button>
                <button class="btn btn-primary btn-sm" id="reader-save-note">حفظ الملاحظة</button>
              </div>
            </div>
          </div>
        </article>

        ${master ? `
          <section class="card" style="margin-top:18px;display:flex;flex-direction:column;gap:14px;">
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
              <div>
                <span class="badge badge-amber" style="margin-bottom:4px;">ملخص الأستاذ الشامل — 20/20</span>
                <h3 style="color:var(--ap-navy);font-weight:900;">القواعد الذهبية وفخاخ ${escapeHtml(s.shortName)}</h3>
              </div>
              <button class="btn btn-navy btn-sm" data-nav="tutor/master">الملخص الكامل للمادة</button>
            </div>
            <div class="grid-2">
              <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:12px;">
                <strong style="color:#065f46;font-size:.86rem;display:block;margin-bottom:6px;">💡 حيل الأساتذة</strong>
                <ul style="margin:0;padding-inline-start:18px;font-size:.82rem;line-height:1.65;">${master.tricks.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
              </div>
              <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:14px;padding:12px;">
                <strong style="color:#991b1b;font-size:.86rem;display:block;margin-bottom:6px;">⚠️ فخاخ البكالوريا</strong>
                <ul style="margin:0;padding-inline-start:18px;font-size:.82rem;line-height:1.65;">${master.traps.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--ap-line);padding-top:12px;">
              <span style="font-size:.8rem;font-weight:800;color:var(--ap-navy);">أساتذة يوتيوب موثوقون:</span>
              ${master.teachers.map(t => `<a class="btn btn-secondary btn-sm" href="${t.url}" target="_blank" rel="noopener">${escapeHtml(t.name)} ↗</a>`).join('')}
            </div>
          </section>
        ` : ''}
      </div>
    </div>
  `;
}

export function bindSubjectDetail(root, { rerender, toast, openModal }) {
  root.querySelectorAll('[data-pick-lesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLessonId = btn.getAttribute('data-pick-lesson');
      activePartIdx = 0;
      rerender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  root.querySelectorAll('[data-pick-part]').forEach(btn => {
    btn.addEventListener('click', () => {
      showAllParts = false;
      activePartIdx = Number(btn.getAttribute('data-pick-part'));
      rerender();
    });
  });

  root.querySelector('#toggle-all-parts')?.addEventListener('click', () => {
    showAllParts = !showAllParts;
    rerender();
  });

  root.querySelector('#part-prev')?.addEventListener('click', () => {
    if (activePartIdx > 0) { activePartIdx -= 1; rerender(); }
  });
  root.querySelector('#part-next')?.addEventListener('click', () => {
    activePartIdx += 1; rerender();
  });

  const search = root.querySelector('#reader-side-search');
  if (search) {
    search.addEventListener('input', (e) => {
      sideSearch = e.target.value;
      const c = e.target.selectionStart;
      rerender();
      const next = root.querySelector('#reader-side-search');
      if (next) { next.focus(); next.setSelectionRange(c, c); }
    });
  }

  root.querySelector('#reader-toggle-done')?.addEventListener('click', () => {
    const done = toggleLesson(activeLessonId);
    toast(done ? 'ممتاز! تم تعليم الدرس كمكتمل (+10 XP)' : 'تم إلغاء التعليم');
    rerender();
  });

  root.querySelector('#reader-save-note')?.addEventListener('click', () => {
    setLessonNote(activeLessonId, root.querySelector('#reader-note-box')?.value || '');
    toast('تم حفظ ملاحظتك محلياً');
  });

  const s = SUBJECTS.find(x => x.key === state.lastSubjectKey) || SUBJECTS[0];
  const flat = s.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title })));
  const idx = flat.findIndex(l => l.id === activeLessonId);
  const currentLesson = flat[idx] || flat[0];

  root.querySelector('#reader-export-pdf')?.addEventListener('click', () => {
    if (!currentLesson) return;
    const parts = getLessonParts(currentLesson.id, currentLesson.title);
    const note = root.querySelector('#reader-note-box')?.value || state.lessonNotes[currentLesson.id] || '';
    openDocModal({
      title: currentLesson.title,
      subtitle: `${s.name} · جاهز للحفظ كملف PDF أو الطباعة`,
      bodyHtml: buildLessonDoc(s, currentLesson, parts, note),
      fileSlug: `lesson-${currentLesson.id}`,
      openModal
    });
  });

  root.querySelector('#subject-export-pdf')?.addEventListener('click', () => {
    openDocModal({
      title: `كتيّب المراجعة الكامل — ${s.name}`,
      subtitle: `${flat.length} درساً مشروحاً + قواعد وفخاخ الأستاذ الشامل`,
      bodyHtml: buildSubjectBookletDoc(s, FULL_LESSONS, MASTER_LESSONS[s.key]),
      fileSlug: `booklet-${s.key}`,
      openModal
    });
  });

  root.querySelector('#reader-prev')?.addEventListener('click', () => {
    if (idx > 0) { activeLessonId = flat[idx - 1].id; activePartIdx = 0; rerender(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  root.querySelector('#reader-next')?.addEventListener('click', () => {
    if (idx < flat.length - 1) { activeLessonId = flat[idx + 1].id; activePartIdx = 0; rerender(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
}
