/* =====================================================================
   الدروس + قارئ الدرس — مطابق لـ /courses و /subject/15/lesson/638
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { LESSON_PREVIEWS } from '../data/previews.js';
import { MASTER_LESSONS } from '../data/master-lessons.js';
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
        <p>دروس ملخّصة ومرتبة خصيصاً لشعبة تسيير واقتصاد. أوّل كل درس مفتوح للجميع في DeepBac، ويمكنك تتبّع إنجازك وحفظ ملاحظاتك هنا.</p>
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
                      <span class="pe-book-year">${ls.length} درس · ${done} مكتمل</span>
                      <span class="pe-book-coef">×${s.coefficient}</span>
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

export function renderSubjectDetail(subjectKey) {
  const s = SUBJECTS.find(x => x.key === subjectKey) || SUBJECTS[0];
  state.lastSubjectKey = s.key;
  saveState();

  const flatLessons = s.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title })));
  if (!activeLessonId || !flatLessons.some(l => l.id === activeLessonId)) {
    activeLessonId = flatLessons[0].id;
  }
  const activeIdx = flatLessons.findIndex(l => l.id === activeLessonId);
  const currentLesson = flatLessons[activeIdx];
  const isDone = state.completedLessons.includes(currentLesson.id);
  const totalDone = flatLessons.filter(l => state.completedLessons.includes(l.id)).length;
  const preview = currentLesson.previewKey ? LESSON_PREVIEWS[currentLesson.previewKey] : LESSON_PREVIEWS[s.key] || null;
  const q = sideSearch.trim().toLowerCase();
  const visibleSidebarLessons = q ? flatLessons.filter(l => l.title.toLowerCase().includes(q) || l.unitTitle.toLowerCase().includes(q)) : flatLessons;
  const noteVal = state.lessonNotes[currentLesson.id] || '';
  const dotCount = Math.min(currentLesson.parts, 12);

  return `
    <div class="db-split-shell">
      <!-- Right-side دليل الدروس sidebar (matching final_step_62.png!) -->
      <aside class="db-context-sidebar" aria-label="دليل الدروس">
        <div style="font-weight:900;color:var(--ap-navy);text-align:center;font-size:.98rem;">دليل الدروس</div>
        <div class="guide-head-card">
          <strong>${escapeHtml(s.shortName)}</strong>
          <span>${flatLessons.length} درساً، أوّل كل درس مفتوح</span>
        </div>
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
                  <span style="font-size:.72rem;color:${act ? '#0f766e' : 'var(--lp-muted)'};">${l.parts} أجزاء ${dn ? '· مكتمل' : '· معاينة مجانية'}</span>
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
            <span class="reader-pill-glass">${currentLesson.parts} أجزاء</span>
            <span class="reader-pill-glass">معامل ${s.coefficient}</span>
            <span class="reader-pill-glass">${escapeHtml(currentLesson.unitTitle)}</span>
          </div>
          <h1>${escapeHtml(currentLesson.title)}</h1>
          <p>${escapeHtml(s.tagline)}</p>
        </section>

        <!-- Signature DeepBac Dot Stepper -->
        <div class="subject-reader-stepper-wrap">
          <div class="subject-reader-stepper" aria-label="تقدم الأجزاء">
            ${Array.from({ length: dotCount }, (_, idx) => `
              <span class="step-dot ${idx === 0 ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"></span>
            `).join('')}
          </div>
        </div>

        <article class="subject-reader-card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
            <div>
              <div class="subject-reader-part-badge">الجزء 1 من ${currentLesson.parts} · معاينة ومنهجية</div>
              <h2 style="font-size:1.38rem;font-weight:900;color:var(--ap-ink);">${escapeHtml(currentLesson.title)}</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${isDone ? 'btn-navy' : 'btn-primary'} btn-sm" id="reader-toggle-done">${isDone ? '✓ درس مكتمل' : 'تعليم هذا الدرس كمكتمل'}</button>
              <a class="btn btn-secondary btn-sm" href="${currentLesson.url || s.lesson1Url}" target="_blank" rel="noopener">فتح في DeepBac ${ICONS.external}</a>
            </div>
          </div>

          ${preview && activeIdx === 0 ? `
            <p style="font-size:1rem;color:var(--lp-text);line-height:1.95;margin-bottom:16px;">${escapeHtml(preview.summary)}</p>
            <h3 style="font-size:1rem;font-weight:800;color:#0f766e;margin-bottom:10px;">${escapeHtml(preview.tableTitle)}</h3>
            <div class="table-wrap" style="margin-bottom:18px;">
              <table>
                <thead><tr>${preview.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
                <tbody>${preview.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
              </table>
            </div>
          ` : `
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:18px;margin-bottom:18px;">
              <p style="font-size:.96rem;color:#334155;line-height:1.85;">
                هذا الدرس يتكوّن من <strong>${currentLesson.parts} أجزاء</strong> ضمن وحدة <strong>${escapeHtml(currentLesson.unitTitle)}</strong>.
                الأجزاء الكاملة داخل منصة DeepBac تتطلب حساباً؛ يمكنك فتح الدرس مباشرة على المنصة، ثم استخدام هذا القسم لتدوين ملخصك الخاص وتعليم الدرس كمكتمل.
              </p>
              <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
                <a class="btn btn-primary btn-sm" href="${currentLesson.url || s.url}" target="_blank" rel="noopener">فتح المادة في DeepBac ${ICONS.external}</a>
                <a class="btn btn-secondary btn-sm" href="${s.exercisesUrl}" target="_blank" rel="noopener">انتقل إلى التمارين (${s.exercisesCount.toLocaleString('en-US')})</a>
              </div>
            </div>
          `}

          <div style="border-top:1px solid var(--ap-line);padding-top:16px;">
            <label for="reader-note-box" style="display:block;font-size:.88rem;font-weight:800;color:var(--ap-navy);margin-bottom:8px;">ملاحظاتك وملخصك لهذا الدرس (محفوظ محلياً):</label>
            <textarea id="reader-note-box" class="textarea" rows="4" placeholder="اكتب القوانين، التعريفات أو النقاط الصعبة التي تريد مراجعتها لاحقاً...">${escapeHtml(noteVal)}</textarea>
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
              <div style="display:flex;gap:8px;">
                <button class="btn btn-secondary btn-sm" id="reader-prev" ${activeIdx === 0 ? 'disabled' : ''}>الدرس السابق</button>
                <button class="btn btn-navy btn-sm" id="reader-next" ${activeIdx === flatLessons.length - 1 ? 'disabled' : ''}>الدرس التالي</button>
              </div>
              <button class="btn btn-primary btn-sm" id="reader-save-note">حفظ الملاحظة</button>
            </div>
          </div>
        </article>

        ${(() => {
          const master = MASTER_LESSONS[s.key];
          if (!master) return '';
          return `
            <section class="card" style="margin-top:18px;display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                <div>
                  <span class="badge badge-amber" style="margin-bottom:4px;">ملخص الأستاذ الشامل — 20/20</span>
                  <h3 style="color:var(--ap-navy);font-weight:900;">القواعد الذهبية، الحيل وفخاخ ${escapeHtml(s.shortName)}</h3>
                </div>
                <button class="btn btn-navy btn-sm" data-nav="tutor">درّب نفسك مع مصحّح الأخطاء</button>
              </div>
              <div class="grid-2">
                ${master.goldenRules.slice(0, 4).map(r => `
                  <div style="border:1px solid var(--ap-line);border-radius:14px;padding:12px;background:#f8fafc;">
                    <strong style="display:block;color:var(--ap-navy);font-size:.86rem;margin-bottom:4px;">${escapeHtml(r.title)}</strong>
                    <div style="font-size:.8rem;font-weight:800;color:#0f766e;background:#fff;border:1px solid #d5e8e5;border-radius:8px;padding:6px 8px;margin-bottom:4px;">${escapeHtml(r.formula)}</div>
                    <span style="font-size:.76rem;color:var(--lp-muted);">${escapeHtml(r.note)}</span>
                  </div>
                `).join('')}
              </div>
              <div class="grid-2">
                <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:14px;padding:12px;">
                  <strong style="color:#065f46;font-size:.86rem;display:block;margin-bottom:6px;">💡 حيل سريعة للحل</strong>
                  <ul style="margin:0;padding-inline-start:18px;font-size:.82rem;line-height:1.65;">${master.tricks.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
                </div>
                <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:14px;padding:12px;">
                  <strong style="color:#991b1b;font-size:.86rem;display:block;margin-bottom:6px;">⚠️ فخاخ متكررة في البكالوريا</strong>
                  <ul style="margin:0;padding-inline-start:18px;font-size:.82rem;line-height:1.65;">${master.traps.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
                </div>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid var(--ap-line);padding-top:12px;">
                <span style="font-size:.8rem;font-weight:800;color:var(--ap-navy);">أساتذة يوتيوب موثوقون:</span>
                ${master.teachers.map(t => `<a class="btn btn-secondary btn-sm" href="${t.url}" target="_blank" rel="noopener">${escapeHtml(t.name)} ↗</a>`).join('')}
              </div>
            </section>
          `;
        })()}
      </div>
    </div>
  `;
}

export function bindSubjectDetail(root, { rerender, toast }) {
  root.querySelectorAll('[data-pick-lesson]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLessonId = btn.getAttribute('data-pick-lesson');
      rerender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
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
    const txt = root.querySelector('#reader-note-box')?.value || '';
    setLessonNote(activeLessonId, txt);
    toast('تم حفظ ملاحظتك محلياً');
  });

  const s = SUBJECTS.find(x => x.key === state.lastSubjectKey) || SUBJECTS[0];
  const flat = s.units.flatMap(u => u.lessons);
  const idx = flat.findIndex(l => l.id === activeLessonId);
  root.querySelector('#reader-prev')?.addEventListener('click', () => {
    if (idx > 0) { activeLessonId = flat[idx - 1].id; rerender(); }
  });
  root.querySelector('#reader-next')?.addEventListener('click', () => {
    if (idx < flat.length - 1) { activeLessonId = flat[idx + 1].id; rerender(); }
  });
}
