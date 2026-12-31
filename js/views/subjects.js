/* =====================================================================
   الدروس + قارئ الدرس المطوّل التفاعلي (228 / 228 درساً وافياً مرتّباً رسمياً!)
   الإصدار 9.0: تمهيد قصصي + شرح مفصّل كامل + مصطلحات + أمثلة محلولة + تدريبات
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { getLessonParts, getLessonStats, FULL_LESSONS } from '../data/lessons/index.js';
import { getLessonExercises } from '../data/lesson-quiz-engine.js';
import { MASTER_LESSONS } from '../data/master-lessons.js';
import { buildLessonDoc, buildSubjectBookletDoc, openDocModal } from '../pdf.js';
import { state, toggleLesson, setLessonNote, saveState, escapeHtml, formatRich } from '../state.js';
import { ICONS } from '../icons.js';

const OFFICIAL_HOURS = {
  accounting: '135 ساعة · 5 ميادين · 17 وحدة',
  economics: '76 ساعة · 4 ميادين · 11 وحدة',
  law: '54 ساعة · 3 ميادين · 9 وحدات'
};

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
let qcRevealed = new Set();
let mpRevealed = new Set(); // revealed miniPractice item keys `${lessonId}:${idx}`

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
        <h1>موسوعة دروس البكالوريا — شرح طويل ومفصّل ووافٍ</h1>
        <p>جميع دروس شعبة تسيير واقتصاد (<strong>228 درساً</strong>) مرتّبة وفق <strong>التدرج السنوي الجزائري (الفصل 1 ← 2 ← 3)</strong>، وكل درس الآن <strong>مطوّل وشامل</strong> كحصة خصوصية كاملة: تمهيد خيالي، محاور مفصّلة، قاموس مصطلحات، أمثلة محلولة خطوة بخطوة، قائمة المصحّح، وتدريبات ذاتية بالحلول الكاملة!</p>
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
            <p>${formatRich(part.hook)}</p>
          </div>
        ` : ''}
        ${part.why ? `
          <div class="lesson-why-strip">
            <span>${part.isLtr ? '🎯 Why it matters at BAC:' : '🎯 لماذا يهمّك هذا الدرس في البكالوريا؟'}</span>
            <strong>${formatRich(part.why)}</strong>
          </div>
        ` : ''}
        <div class="lesson-summary-box">
          <strong>${part.isLtr ? '📌 In simple words:' : '📌 الفكرة الجامعة ببساطة:'}</strong>
          <p>${formatRich(part.text)}</p>
        </div>
      </div>
    `;
  }

  if (part.kind === 'deep') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:16px;">
        ${part.intro ? `<div class="lesson-deep-intro">${formatRich(part.intro)}</div>` : ''}
        ${(part.sections || []).map(sec => `
          <div class="lesson-deep-section">
            <h4 class="lesson-deep-heading">${formatRich(sec.heading)}</h4>
            <p class="lesson-deep-body">${formatRich(sec.body)}</p>
            ${sec.points?.length ? `
              <ul class="lesson-deep-points">
                ${sec.points.map(pt => `<li>${formatRich(pt)}</li>`).join('')}
              </ul>
            ` : ''}
            ${sec.formula ? `
              <div class="lesson-formula-box" dir="ltr">
                <span class="lesson-formula-label">${part.isLtr ? '📐 Key Formula / Structure' : '📐 القانون / الصيغة المرجعية'}</span>
                ${formatRich(sec.formula)}
              </div>
            ` : ''}
            ${sec.table?.headers?.length ? `
              <div class="table-wrap">
                <table>
                  <thead><tr>${sec.table.headers.map(h => `<th>${formatRich(h)}</th>`).join('')}</tr></thead>
                  <tbody>${(sec.table.rows || []).map(r => `<tr>${r.map(c => `<td>${formatRich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
                </table>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;
  }

  if (part.kind === 'glossary') {
    return `
      <div${dirAttr} class="lesson-glossary-grid">
        ${(part.items || []).map(g => `
          <div class="lesson-glossary-card">
            <strong>${formatRich(g.term)}</strong>
            <p>${formatRich(g.def)}</p>
          </div>
        `).join('')}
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
                <p>${formatRich(b)}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
        ${part.mistake ? `
          <div class="lesson-mistake-card">
            <strong>${part.isLtr ? '⚠️ #1 Common Trap (Avoid it!):' : '⚠️ انتبه! أشهر فخ يقع فيه التلاميذ:'}</strong>
            <p>${formatRich(part.mistake)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  if (part.kind === 'table') {
    return `
      <div${dirAttr} class="table-wrap">
        <table>
          <thead><tr>${part.headers.map(h => `<th>${formatRich(h)}</th>`).join('')}</tr></thead>
          <tbody>${part.rows.map(r => `<tr>${r.map(c => `<td>${formatRich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    `;
  }

  if (part.kind === 'workedExamples') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:14px;">
        ${(part.items || []).map(ex => `
          <div class="lesson-worked-card">
            <div class="lesson-worked-head">${formatRich(ex.title)}</div>
            <div class="lesson-worked-problem">
              <strong>${part.isLtr ? 'Problem / Prompt: ' : 'المعطيات / المطلوب: '}</strong>${formatRich(ex.problem)}
            </div>
            <div class="lesson-worked-sol">
              ${(ex.solution || []).map((st, sIdx) => `
                <div class="lesson-worked-step">
                  <span class="lesson-worked-step-idx tabular">${sIdx + 1}</span>
                  <span>${formatRich(st)}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (part.kind === 'example') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:12px;">
        ${part.example ? `
          <div class="lesson-board-card">
            <strong>${part.isLtr ? '✍️ Quick Blackboard Example:' : '✍️ مثال السبورة السريع:'}</strong>
            <p>${formatRich(part.example)}</p>
          </div>
        ` : ''}
        ${part.trick ? `
          <div class="lesson-trick-card">
            <strong>${part.isLtr ? '💡 Golden 20/20 Tip:' : '💡 حيلة البكالوريا الذهبية (20/20):'}</strong>
            <p>${formatRich(part.trick)}</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  if (part.kind === 'checklist') {
    return `
      <div${dirAttr} class="lesson-checklist-box">
        ${(part.items || []).map(item => `
          <div class="lesson-checklist-item">
            <span>✅</span>
            <span>${formatRich(item)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  if (part.kind === 'miniPractice') {
    return `
      <div${dirAttr} style="display:flex;flex-direction:column;gap:12px;">
        ${(part.items || []).map((mp, idx) => {
          const mpKey = `${part.lessonId}:${idx}`;
          const isOpen = mpRevealed.has(mpKey);
          return `
            <div class="lesson-practice-card">
              <div class="lesson-practice-q">
                <span class="badge badge-amber" style="margin-inline-end:6px;">${part.isLtr ? `Practice ${idx + 1}` : `تطبيق ${idx + 1}`}</span>
                ${formatRich(mp.q)}
              </div>
              ${isOpen ? `
                <div class="lesson-practice-a">
                  <strong>${part.isLtr ? '✅ Full Solution: ' : '✅ الحل النموذجي المفصّل: '}</strong>
                  ${formatRich(mp.a)}
                </div>
              ` : `
                <div>
                  <button class="btn btn-navy btn-sm" data-mp-reveal="${mpKey}">
                    ${part.isLtr ? 'Show full solution' : 'أنجزته! اعرض الحل الكامل'}
                  </button>
                </div>
              `}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  if (part.kind === 'mindmap') {
    return `
      <div${dirAttr} class="mm-wrap">
        <div class="mm-root">${formatRich(part.rootTitle)}</div>
        <div class="mm-branches">
          ${(part.branches || []).map(br => `
            <div class="mm-node" style="--mm-color:${br.color || '#0b3c5d'};">
              <strong>${formatRich(br.label)}</strong>
              ${br.detail ? `<p>${formatRich(br.detail)}</p>` : ''}
            </div>
          `).join('')}
        </div>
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
          ${isRewarded ? `<span class="badge badge-green">✓ <span class="ltr-num">+5 XP</span></span>` : ''}
        </div>
        <p class="lesson-qc-q">${formatRich(part.q)}</p>
        ${isOpen ? `
          <div class="lesson-qc-a">
            <strong>${part.isLtr ? '✅ Answer:' : '✅ الإجابة النموذجية:'}</strong>
            <p>${formatRich(part.a)}</p>
          </div>
        ` : `
          <button class="btn btn-amber btn-sm" data-qc-reveal="${part.lessonId}">
            ${part.isLtr ? 'Reveal Answer (+5 XP)' : 'فكّرتُ! اكشف الإجابة (<span class="ltr-num">+5 XP</span>)'}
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
  const stats = getLessonStats(currentLesson.id);
  const lessonExCount = getLessonExercises(currentLesson.id).length;
  const remainingMinutes = flatLessons
    .filter(l => !state.completedLessons.includes(l.id))
    .reduce((sum, l) => sum + getLessonStats(l.id).readTime, 0);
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
      <aside class="db-context-sidebar" aria-label="دليل الدروس وفق التدرج السنوي">
        <div style="font-weight:900;color:var(--ap-navy);text-align:center;font-size:.98rem;">خريطة المنهاج الرسمي</div>
        <div class="guide-head-card">
          <strong>${escapeHtml(s.shortName)}</strong>
          <span>${s.units.length} محاور/فصول · ${flatLessons.length} درساً مطوّلاً</span>
          ${OFFICIAL_HOURS[s.key] ? `<small style="display:block;font-size:.7rem;opacity:.88;margin-top:3px;">${OFFICIAL_HOURS[s.key]}</small>` : ''}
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

        <div style="display:flex;align-items:center;justify-content:space-between;font-size:.76rem;font-weight:800;color:var(--ap-muted);padding-inline:4px;gap:6px;flex-wrap:wrap;">
          <span>المتبقي: ~${remainingMinutes} د</span>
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
          <div class="lesson-meta-strip">
            <span class="lesson-meta-pill">⏱ ~${stats.readTime} دقيقة قراءة مركّزة</span>
            <span class="lesson-meta-pill">📝 ${stats.words} كلمة مشروحة</span>
            <span class="lesson-meta-pill">📚 ${stats.sections} محاور معمّقة</span>
            <span class="lesson-meta-pill">🧮 ${stats.examples} أمثلة محلولة</span>
          </div>
        </section>

        <div class="subject-reader-stepper-wrap" style="gap:10px;flex-wrap:wrap;">
          <div class="subject-reader-stepper" aria-label="خطوات الدرس">
            ${parts.map((p, idx) => `
              <button class="step-dot ${!showAllParts && idx === activePartIdx ? 'is-active' : ''} ${idx < activePartIdx || showAllParts ? 'is-done' : ''}" data-pick-part="${idx}" title="${escapeHtml(p.label)}" aria-label="${escapeHtml(p.label)}"></button>
            `).join('')}
          </div>
          <button class="btn btn-secondary btn-sm" id="toggle-all-parts">${showAllParts ? 'وضع محطة بمحطة (تركيز)' : 'عرض الدرس كاملاً'}</button>
        </div>

        <article class="subject-reader-card">
          <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
            <div>
              <div class="subject-reader-part-badge">${showAllParts ? `درس شامل ومطوّل (${parts.length} محطات تعليمية)` : `المحطة ${activePartIdx + 1} من ${parts.length} · ${escapeHtml(parts[activePartIdx]?.label || '')}`}</div>
              <h2 ${isLtrSubj ? 'dir="ltr" style="font-size:1.32rem;font-weight:900;color:var(--ap-ink);text-align:left;"' : 'style="font-size:1.32rem;font-weight:900;color:var(--ap-ink);"'}>${escapeHtml(currentLesson.title)}</h2>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn ${isDone ? 'btn-navy' : 'btn-primary'} btn-sm" id="reader-toggle-done">${isDone ? '✓ درس مكتمل' : 'فهمت الدرس! (<span class="ltr-num">+10 XP</span>)'}</button>
              <button class="btn btn-amber btn-sm" data-nav="exercises/lesson/${currentLesson.id}">✍️ تمارين هذا الدرس (${lessonExCount})</button>
              <button class="btn btn-navy btn-sm" data-nav="smart-review/${currentLesson.id}">🎯 مراجعة ذكية (0–10)</button>
              <button class="btn btn-secondary btn-sm" data-nav="assistant/${s.key}/${currentLesson.id}">🤖 اسأل المساعد</button>
            </div>
          </div>

          <div class="lesson-toc-box">
            <div class="lesson-toc-title">
              <span>🧭 فهرس الدرس السريع (انتقل مباشرة لأي محور)</span>
              <span class="badge badge-navy">${parts.length} محطات</span>
            </div>
            <div class="lesson-toc-pills">
              ${parts.map((p, idx) => `
                <button class="lesson-toc-pill ${!showAllParts && idx === activePartIdx ? 'is-active' : ''}" data-toc-jump="${idx}">
                  ${idx + 1}. ${escapeHtml(p.label.replace(/^[^\s]+\s/, ''))}
                </button>
              `).join('')}
            </div>
          </div>

          ${showAllParts
            ? parts.map((p, idx) => `
                <div class="lesson-part-section" id="lesson-sec-${idx}">
                  <h3 class="lesson-part-heading">${escapeHtml(p.label)}</h3>
                  ${renderPartContent(p)}
                </div>
              `).join('')
            : `
                <div class="lesson-part-section" id="lesson-sec-${activePartIdx}">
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

  root.querySelectorAll('[data-toc-jump]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-toc-jump'));
      if (showAllParts) {
        const target = root.querySelector(`#lesson-sec-${idx}`);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        activePartIdx = idx;
        rerender();
      }
    });
  });

  root.querySelectorAll('[data-mp-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      mpRevealed.add(btn.getAttribute('data-mp-reveal'));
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
      subtitle: `${s.name} · درس كامل ومفصّل جاهز للطباعة والحفظ كـ PDF`,
      bodyHtml: buildLessonDoc(s, currentLesson, parts, note),
      fileSlug: `lesson-${currentLesson.id}`,
      openModal
    });
  });

  root.querySelector('#subject-export-pdf')?.addEventListener('click', () => {
    openDocModal({
      title: `كتيّب المراجعة الكامل — ${s.name}`,
      subtitle: `${flat.length} درساً مطوّلاً + قواعد وفخاخ الأستاذ الشامل`,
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
