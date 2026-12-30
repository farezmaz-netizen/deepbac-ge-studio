/* =====================================================================
   الدروس + قارئ الدرس التفاعلي الممتع (228 / 228 درساً مرتّباً وفق التدرج السنوي!)
   خريطة الفصول الثلاثة + قصة خيالية في 10 ثوانٍ + خطوات واضحة + تحذير الفخ + تحدٍ فوري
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
let showAllParts = true;
let sideSearch = '';
let termFilter = 'all';
let qcRevealed = new Set(); // revealed quickCheck lesson IDs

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
        <h1>دروس البكالوريا — مرتّبة حسب المنهاج الرسمي</h1>
        <p>جميع دروس شعبة تسيير واقتصاد (228 درساً) مرتّبة وفق <strong>التدرج السنوي الجزائري (الفصل 1 ← 2 ← 3)</strong>، وبأسلوب قصصي ممتع وواضح: تشبيه خيالي في 10 ثوانٍ، قواعد خطوة بخطوة، فخاخ شائعة، مثال السبورة، واختبار فهم خاطف!</p>
        <div class="vl-switch-wrap">
          <div class="vl-switch" role="radiogroup" aria-label="تصفية الشعبة والتصنيف">
            <span class="vl-switch-tag">⇄ التصنيف</span>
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
                      <span class="pe-book-year">${s.units.length} محاور/فصول · ${ls.length} درساً (${done} مكتمل)</span>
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
  const dirAttr = part.isLtr ? ' dir="ltr" class="lesson-ltr"' : '';

  if (part.kind === 'hook') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:12px;">
        ${part.hook ? `
          <div class="lesson-story-card">
            <strong>${part.isLtr ? '🎬 Picture it in 10 seconds:' : '🎬 تخيّل الفكرة في 10 ثوانٍ:'}</strong>
            <p>${escapeHtml(part.hook)}</p>
          </div>
        ` : ''}
        ${part.why ? `
          <div class="lesson-why-strip">
            <span>${part.isLtr ? '🎯 Why it matters at BAC:' : '🎯 لماذا يهمّك هذا الدرس في البكالوريا؟'}</span>
            <strong>${escapeHtml(part.why)}</strong>
          </div>
        ` : ''}
        <div class="lesson-summary-box">
          <strong>${part.isLtr ? '📌 In simple words:' : '📌 الخلاصة الصافية ببساطة:'}</strong>
          <p>${escapeHtml(part.text)}</p>
        </div>
      </div>
    `;
  }

  if (part.kind === 'steps') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:12px;">
        ${part.bullets?.length ? `
          <div class="lesson-step-list">
            ${part.bullets.map((b, i) => `
              <div class="lesson-step-item">
                <span class="lesson-step-num tabular">${i + 1}</span>
                <p>${escapeHtml(b)}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${part.mistake ? `
          <div class="lesson-mistake-card">
            <strong>${part.isLtr ? '⚠️ #1 Common Trap (Avoid it!):' : '⚠️ انتبه! أشهر فخ يقع فيه التلاميذ:'}</strong>
            <p>${escapeHtml(part.mistake)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  if (part.kind === 'table') {
    return `
      <div${dirAttr} class="table-wrap">
        <table>
          <thead><tr>${part.headers.map(h => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${part.rows.map(r => `<tr>${r.map(c => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }

  if (part.kind === 'example') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:12px;">
        ${part.example ? `
          <div class="lesson-board-card">
            <strong>${part.isLtr ? '✍️ Blackboard Example:' : '✍️ مثال محلول على السبورة:'}</strong>
            <p>${escapeHtml(part.example)}</p>
          </div>
        ` : ''}
        ${part.trick ? `
          <div class="lesson-trick-card">
            <strong>${part.isLtr ? '💡 Golden 20/20 Tip:' : '💡 حيلة البكالوريا الذهبية (20/20):'}</strong>
            <p>${escapeHtml(part.trick)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  if (part.kind === 'quickCheck') {
    const isOpen = qcRevealed.has(part.lessonId);
    const isRewarded = state.quickChecksDone?.includes(part.lessonId);
    return `
      <div${dirAttr} class="lesson-qc-card">
        <div class="lesson-qc-head">
          <span class="badge badge-cyan">${part.isLtr ? '⚡ Instant Active Recall' : '⚡ استذكار نشط سريع'}</span>
          ${isRewarded ? `<span class="badge badge-green">✓ +5 XP</span>` : ''}
        </div>
        <p class="lesson-qc-q">${escapeHtml(part.q)}</p>
        ${isOpen ? `
          <div class="lesson-qc-a">
            <strong>${part.isLtr ? '✅ Answer:' : '✅ الإجابة النموذجية:'}</strong>
            <p>${escapeHtml(part.a)}</p>
          </div>
        ` : `
          <button class="btn btn-amber btn-sm" data-qc-reveal="${part.lessonId}">
            ${part.isLtr ? 'Reveal Answer (+5 XP)' : 'فكّرتُ! اكشف الإجابة (+5 XP)'}
          </button>
        `}
      </div>
    `;
  }

  return '';
}

export function renderSubjectDetail(subjectKey) {
  const s = SUBJECTS.find(x => x.key === subjectKey) || SUBJECTS[0];
  if (state.lastSubjectKey !== s.key) {
    termFilter = 'all';
    sideSearch = '';
  }
  state.lastSubjectKey = s.key;
  saveState();

  const flatLessons = s.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title, term: u.term || '' })));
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

  const uniqueTerms = [...new Set(s.units.map(u => u.term).filter(Boolean))];
  const q = sideSearch.trim().toLowerCase();
  const visibleUnits = s.units
    .filter(u => termFilter === 'all' || u.term === termFilter)
    .map(u => ({
      ...u,
      lessons: q
        ? u.lessons.filter(l => l.title.toLowerCase().includes(q) || u.title.toLowerCase().includes(q))
        : u.lessons
    }))
    .filter(u => u.lessons.length > 0);

  const noteVal = state.lessonNotes[currentLesson.id] || '';
  const master = MASTER_LESSONS[s.key];
  const isLtrSubj = s.key === 'french' || s.key === 'english';

  return `
    <div class="db-split-shell">
      <!-- Right-side دليل الدروس sidebar — NOW grouped cleanly by official Algerian trimester & unit! -->
      <aside class="db-context-sidebar" aria-label="دليل الدروس وفق التدرج السنوي">
        <div style="font-weight:900;color:var(--ap-navy);text-align:center;font-size:.98rem;">خريطة المنهاج الرسمي</div>
        <div class="guide-head-card">
          <strong>${escapeHtml(s.shortName)}</strong>
          <span>${s.units.length} محاور/فصول · ${flatLessons.length} درساً مرتّباً</span>
        </div>
        <button class="btn btn-amber btn-sm" id="subject-export-pdf" style="width:100%;">${ICONS.download} كتيّب المادة PDF (${flatLessons.length} درساً)</button>
        <div class="search-wrap">
          ${ICONS.search}
          <input id="reader-side-search" class="input" type="search" value="${escapeHtml(sideSearch)}" placeholder="ابحث داخل الدروس..." />
        </div>

        ${uniqueTerms.length > 1 ? `
          <div class="term-filter-row">
            <button class="term-pill ${termFilter === 'all' ? 'is-active' : ''}" data-term-filter="all">الكل</button>
            ${uniqueTerms.map(t => `<button class="term-pill ${termFilter === t ? 'is-active' : ''}" data-term-filter="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join('')}
          </div>
        ` : ''}

        <div style="display:flex;align-items:center;justify-content:space-between;font-size:.78rem;font-weight:800;color:var(--ap-muted);padding-inline:4px;">
          <span>تقدّمك في المادة</span>
          <span class="badge badge-cyan ltr-num">${totalDone} / ${flatLessons.length}</span>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${visibleUnits.map(u => {
            const unitDone = u.lessons.filter(l => state.completedLessons.includes(l.id)).length;
            return `
              <div class="unit-acc-group">
                <div class="unit-acc-head">
                  <span class="unit-acc-title">${escapeHtml(u.title)}</span>
                  <span class="unit-acc-count ltr-num">${unitDone}/${u.lessons.length}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:5px;padding-top:6px;">
                  ${u.lessons.map(l => {
                    const num = flatLessons.findIndex(x => x.id === l.id) + 1;
                    const act = l.id === currentLesson.id;
                    const dn = state.completedLessons.includes(l.id);
                    return `
                      <button class="subject-sidebar-lesson ${act ? 'is-active' : ''} ${dn ? 'is-done' : ''}" data-pick-lesson="${l.id}">
                        <span class="lesson-idx-badge tabular">${dn ? '✓' : num}</span>
                        <span style="flex:1;min-width:0;">
                          <strong ${isLtrSubj ? 'dir="ltr" style="display:block;font-size:.8rem;line-height:1.35;text-align:left;"' : 'style="display:block;font-size:.81rem;line-height:1.38;"'}>${escapeHtml(l.title)}</strong>
                        </span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </aside>

      <!-- Main Lesson Reader Area -->
      <div class="db-split-main">
        <section class="subject-reader-overview">
          <div class="reader-pill-row">
            <button class="reader-pill-amber" data-nav="subjects">← العودة إلى المواد</button>
            ${currentLesson.term ? `<span class="reader-pill-glass">📅 ${escapeHtml(currentLesson.term)}</span>` : ''}
            <span class="reader-pill-glass">الدرس ${activeIdx + 1} من ${flatLessons.length}</span>
            <span class="reader-pill-glass">معامل ${s.coefficient}</span>
          </div>
          <h1 ${isLtrSubj ? 'dir="ltr" style="text-align:left;"' : ''}>${escapeHtml(currentLesson.title)}</h1>
          <p>${escapeHtml(currentLesson.unitTitle)}</p>
        </section>

        <!-- Interactive Stepper + Full/Step Toggle -->
        <div class="subject-reader-stepper-wrap" style="gap:10px;flex-wrap:wrap;">
          <div class="subject-reader-stepper" aria-label="خطوات الدرس">
            ${parts.map((p, idx) => `
              <button class="step-dot ${!showAllParts && idx === activePartIdx ? 'is-active' : ''} ${idx < activePartIdx || showAllParts ? 'is-done' : ''}" data-pick-part="${idx}" title="${escapeHtml(p.label)}" aria-label="${escapeHtml(p.label)}"></button>
            `).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" id="toggle-all-parts">${showAllParts ? 'وضع خطوة بخطوة (تركيز)' : 'عرض الدرس كاملاً'}</button>
        </div>

        <article class="subject-reader-card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
            <div>
              <div class="subject-reader-part-badge">${showAllParts ? `رحلة الفهم الممتع (${parts.length} محطات)` : `المحطة ${activePartIdx + 1} من ${parts.length} · ${escapeHtml(parts[activePartIdx]?.label || '')}`}</div>
              <h2 ${isLtrSubj ? 'dir="ltr" style="font-size:1.32rem;font-weight:900;color:var(--ap-ink);text-align:left;"' : 'style="font-size:1.32rem;font-weight:900;color:var(--ap-ink);"'}>${escapeHtml(currentLesson.title)}</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${isDone ? 'btn-navy' : 'btn-primary'} btn-sm" id="reader-toggle-done">${isDone ? '✓ درس مكتمل' : 'فهمت الدرس! (+10 XP)'}</button>
              <button class="btn btn-amber btn-sm" data-nav="tutor/practice/${s.key}">تمارين ${escapeHtml(s.shortName)}</button>
            </div>
          </div>

          ${showAllParts
            ? parts.map((p, idx) => `
                <div class="lesson-part-section">
                  <h3 class="lesson-part-heading">${escapeHtml(p.label)}</h3>
                  ${renderPartContent(p)}
                </div>
              `).join('')
            : `
                <div class="lesson-part-section">
                  <h3 class="lesson-part-heading">${escapeHtml(parts[activePartIdx]?.label || '')}</h3>
                  ${renderPartContent(parts[activePartIdx])}
                </div>
                <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:16px;">
                  <button class="btn btn-secondary btn-sm" id="part-prev" ${activePartIdx === 0 ? 'disabled' : ''}>← المحطة السابقة</button>
                  <button class="btn btn-primary btn-sm" id="part-next" ${activePartIdx >= parts.length - 1 ? 'disabled' : ''}>المحطة التالية →</button>
                </div>
              `
          }

          <div class="lesson-bridge-strip">
            <span>🧠 <strong>ثبّت هذا الدرس للأبد:</strong> جرّب قصور الذاكرة البصرية وبطاقات التكرار المتباعد SM-2!</span>
            <button class="btn btn-navy btn-sm" data-nav="memory">افتح مختبر الذاكرة واللعب</button>
          </div>

          <div style="border-top:1px solid var(--ap-line);padding-top:16px;margin-top:14px;">
            <label for="reader-note-box" style="display:block;font-size:.88rem;font-weight:800;color:var(--ap-navy);margin-bottom:8px;">ملاحظاتك الخاصة على هذا الدرس (محفوظة محلياً):</label>
            <textarea id="reader-note-box" class="textarea" rows="3" placeholder="دوّن ملاحظة أو فكرة أعجبتك لتعود إليها ليلة البكالوريا...">${escapeHtml(noteVal)}</textarea>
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
  root.querySelectorAll('[data-term-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      termFilter = btn.getAttribute('data-term-filter');
      rerender();
    });
  });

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

  root.querySelectorAll('[data-qc-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-qc-reveal');
      qcRevealed.add(id);
      if (!state.quickChecksDone.includes(id)) {
        state.quickChecksDone.push(id);
        state.xp += 5;
        saveState();
        toast('رائع! اختبرت فهمك بنفسك (+5 XP) ⚡');
      }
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
    toast(done ? 'ممتاز! فهمت الدرس وأُنجز (+10 XP) 🎉' : 'تم إلغاء التعليم');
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
