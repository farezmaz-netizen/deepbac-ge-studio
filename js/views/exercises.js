/* =====================================================================
   التمارين 1:1 والمراجعة — يشمل تمارين كل درس (228/228 ≈ 1,800+ تمرين فوري!)
   + الاختبار المدمج + بطاقات الحفظ + بنك المواد الكامل مع تصدير PDF
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { PRACTICE_QUIZZES, FLASHCARDS } from '../data/practice.js';
import { TUTOR_EXERCISES, BAC_SIMULATIONS } from '../data/tutor-exercises.js';
import {
  getLessonExercises,
  getLessonMeta,
  getSubjectLessonExerciseCount,
  getTotalLessonExercisesCount
} from '../data/lesson-quiz-engine.js';
import { buildExercisesDoc, openDocModal } from '../pdf.js';
import { state, recordQuizAnswer, setFlashcardStatus, saveState, escapeHtml, formatRich } from '../state.js';
import { ICONS } from '../icons.js';

const SUBJ_ICON = {
  accounting: '📊', economics: '📈', math: '📐', law: '⚖️',
  history: '🌍', philosophy: '🧠', islamic: '🕌',
  arabic: '📖', french: '🇫🇷', english: '🇬🇧'
};

let activeTab = 'bank'; // bank | quiz | cards | lesson
let quizSubject = 'all';
let quizIndex = 0;
let cardSubject = 'all';
let cardIndex = 0;
let cardFlipped = false;
let activeLessonQuizId = 'acc-4';
let lessonQuizRevealed = new Set();

export function setExercisesTab(tab, param2 = '') {
  if (tab === 'lesson' && param2) {
    activeTab = 'lesson';
    activeLessonQuizId = param2;
  } else if (['quiz', 'cards', 'bank', 'lesson'].includes(tab)) {
    activeTab = tab;
  }
}

export function renderExercises() {
  const quizzes = PRACTICE_QUIZZES.filter(q => quizSubject === 'all' || q.subject === quizSubject);
  const currentQuiz = quizzes[quizIndex % quizzes.length] || quizzes[0];
  const savedAns = currentQuiz ? state.quizAnswers[currentQuiz.id] : null;
  const quizSubjObj = SUBJECTS.find(s => s.key === currentQuiz?.subject) || SUBJECTS[0];

  const cards = FLASHCARDS.filter(c => cardSubject === 'all' || c.subject === cardSubject);
  const currentCard = cards[cardIndex % cards.length] || cards[0];
  const cardStatus = currentCard ? state.flashcardMastery[currentCard.id] : null;
  const knownCards = Object.values(state.flashcardMastery).filter(s => s === 'known').length;

  const totalLessonEx = getTotalLessonExercisesCount();
  const lMeta = getLessonMeta(activeLessonQuizId);
  const lExs = getLessonExercises(activeLessonQuizId);
  const lDoneCount = lExs.filter(e => state.lessonQuizDone?.[e.id]).length;
  const lOwner = SUBJECTS.find(s => s.key === lMeta?.subjectKey) || SUBJECTS[0];

  const groups = [
    { label: 'المواد العلمية والتخصصية', count: 4, items: SUBJECTS.filter(s => s.group === 'core') },
    { label: 'اللغات', count: 3, items: SUBJECTS.filter(s => s.group === 'languages') },
    { label: 'مواد الحفظ', count: 3, items: SUBJECTS.filter(s => s.group === 'humanities') }
  ];

  return `
    <div class="db-split-shell">
      <aside class="db-context-sidebar" aria-label="قائمة التمارين">
        <button class="side-subj-btn ${activeTab === 'bank' ? 'is-active' : ''}" data-ex-tab="bank" style="background:#f8fafc;border:1px solid var(--ap-line);padding:10px 12px;">
          <span style="display:flex;align-items:center;gap:10px;">
            <span style="width:32px;height:32px;border-radius:10px;background:#ccfbf1;display:grid;place-items:center;">🏠</span>
            <span><strong style="display:block;font-size:.86rem;color:var(--ap-navy);">بنك التمارين الشامل</strong><span style="font-size:.72rem;color:var(--lp-muted);">${(totalLessonEx + TUTOR_EXERCISES.length + PRACTICE_QUIZZES.length).toLocaleString('en-US')} تمريناً + ${FLASHCARDS.length} بطاقة</span></span>
          </span>
        </button>

        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn ${activeTab === 'quiz' ? 'btn-primary' : 'btn-secondary'} btn-sm" style="flex:1;" data-ex-tab="quiz">اختبار</button>
          <button class="btn ${activeTab === 'cards' ? 'btn-primary' : 'btn-secondary'} btn-sm" style="flex:1;" data-ex-tab="cards">بطاقات</button>
          <button class="btn ${activeTab === 'lesson' ? 'btn-primary' : 'btn-secondary'} btn-sm" style="flex:1;" data-ex-tab="lesson">بالدرس</button>
        </div>

        ${groups.map(g => `
          <div style="display:flex;flex-direction:column;gap:4px;">
            <div class="side-acc-head">
              <span>${g.label}</span>
              <span class="badge">${g.count}</span>
            </div>
            ${g.items.map(s => {
              const realCount = getSubjectLessonExerciseCount(s.key)
                + TUTOR_EXERCISES.filter(x => x.subject === s.key).length
                + PRACTICE_QUIZZES.filter(x => x.subject === s.key).length;
              const isAct = (activeTab === 'quiz' && quizSubject === s.key)
                || (activeTab === 'cards' && cardSubject === s.key)
                || (activeTab === 'lesson' && lMeta?.subjectKey === s.key);
              return `
                <button class="side-subj-btn ${isAct ? 'is-active' : ''}" data-side-subj="${s.key}">
                  <span style="display:flex;align-items:center;gap:9px;min-width:0;">
                    <span style="width:30px;height:30px;border-radius:9px;background:#ecfdf5;display:grid;place-items:center;font-size:.95rem;flex-shrink:0;">${SUBJ_ICON[s.key]}</span>
                    <span style="min-width:0;">
                      <strong style="display:block;font-size:.82rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(s.shortName)}</strong>
                      <span style="font-size:.7rem;color:var(--lp-muted);">${realCount.toLocaleString('en-US')} تمرين فعلي</span>
                    </span>
                  </span>
                </button>
              `;
            }).join('')}
          </div>
        `).join('')}
      </aside>

      <div class="db-split-main">
        ${activeTab === 'lesson' ? `
          <section class="ex-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <button class="btn btn-sm" style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);color:#fff;" data-nav="subject/${lOwner.key}">→ العودة للدرس</button>
              <button class="btn btn-sm" style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);color:#fff;" data-nav="smart-review/${activeLessonQuizId}">اختبار ذكي (0–10)</button>
            </div>
            <div class="ex-banner-inner">
              <div style="font-size:.8rem;color:#99f6e4;font-weight:700;">${escapeHtml(lMeta?.subjectName || '')} · ${escapeHtml(lMeta?.term || '')}</div>
              <h1 style="font-size:1.35rem;font-weight:900;margin-top:2px;">تمارين الدرس: ${escapeHtml(lMeta?.title || '')}</h1>
              <p style="font-size:.84rem;opacity:.88;margin-top:4px;">${lExs.length} تمارين مصحّحة فوراً ومرتبطة مباشرةً بهذا الدرس · أنجزتَ <span class="ltr-num">${lDoneCount} / ${lExs.length}</span></p>
            </div>
          </section>

          <div class="card" style="margin-bottom:16px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label for="ex-lesson-picker" style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">اختر درساً من ${escapeHtml(lOwner.shortName)}:</label>
            <select class="select" id="ex-lesson-picker" style="flex:1;min-width:220px;">
              ${lOwner.units.flatMap(u => u.lessons).map((l, idx) => `<option value="${l.id}" ${l.id === activeLessonQuizId ? 'selected' : ''}>${idx + 1}. ${escapeHtml(l.title)}</option>`).join('')}
            </select>
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            ${lExs.map((ex, i) => {
              const saved = state.lessonQuizDone?.[ex.id];
              const isOpen = lessonQuizRevealed.has(ex.id) || Boolean(saved);
              const dirAttr = ex.isLtr ? ' dir="ltr" class="lesson-ltr"' : '';
              return `
                <article class="ex-player-card"${dirAttr}>
                  <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                    <span class="badge badge-navy">${i + 1} / ${lExs.length} · ${escapeHtml(ex.level)}</span>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <span class="ex-pill-easy">${escapeHtml(ex.difficulty)}</span>
                      <span class="ex-pill-pts">★ ${ex.points} ن</span>
                    </div>
                  </div>
                  <div class="ex-question-box">
                    <p>${formatRich(ex.prompt)}</p>
                  </div>
                  ${ex.type === 'mcq' ? `
                    <div style="display:flex;flex-direction:column;gap:8px;">
                      ${ex.options.map((opt, oi) => {
                        let cls = '';
                        if (saved) {
                          if (oi === ex.answer) cls = 'is-correct';
                          else if (oi === saved.pick && !saved.ok) cls = 'is-wrong';
                        }
                        return `
                          <button class="ex-option ${cls}" data-lq-pick="${ex.id}:${oi}" ${saved ? 'disabled' : ''}>
                            <span class="ex-option-letter">${['A', 'B', 'C', 'D'][oi]}</span>
                            <span>${formatRich(opt)}</span>
                          </button>
                        `;
                      }).join('')}
                    </div>
                    ${saved ? `
                      <div style="margin-top:12px;padding:11px 14px;border-radius:12px;border:1px solid ${saved.ok ? '#10b981' : '#ef4444'};background:${saved.ok ? '#ecfdf5' : '#fef2f2'};font-size:.86rem;">
                        <strong>${saved.ok ? '✅ إجابة صحيحة! أحسنت' : '❌ إجابة غير دقيقة — التفسير:'}</strong>
                        <p style="margin-top:4px;">${formatRich(ex.explain)}</p>
                      </div>
                    ` : ''}
                  ` : `
                    ${isOpen ? `
                      <div style="background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:12px;padding:12px 14px;font-size:.9rem;line-height:1.85;color:#064e3b;">
                        <strong>✅ الحل النموذجي:</strong> ${formatRich(ex.modelAnswer)}
                      </div>
                    ` : `
                      <button class="btn btn-amber btn-sm" data-lq-reveal="${ex.id}">فكّرتُ! اكشف الحل النموذجي (<span class="ltr-num">+${ex.points} XP</span>)</button>
                    `}
                  `}
                </article>
              `;
            }).join('')}
          </div>
        ` : ''}

        ${activeTab === 'quiz' ? `
          <section class="ex-banner">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
              <button class="btn btn-sm" style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);color:#fff;" data-ex-tab="bank">→ العودة لبنك التمارين</button>
              <button class="btn btn-sm" style="background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.26);color:#fff;" data-quiz-subj="all">عرض كل المواد (${PRACTICE_QUIZZES.length})</button>
            </div>
            <div class="ex-banner-inner">
              <div style="font-size:.8rem;color:#99f6e4;font-weight:700;">${escapeHtml(quizSubjObj.name)}</div>
              <h1 style="font-size:1.35rem;font-weight:900;margin-top:2px;">اختبار سريع مصحّح — شعبة تسيير واقتصاد</h1>
              <p style="font-size:.84rem;opacity:.85;margin-top:2px;">مصحّح فوراً مع الشرح ويعمل بدون إنترنت</p>
            </div>
          </section>

          ${currentQuiz ? `
            <article class="ex-player-card">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
                <div>
                  <div style="font-size:.78rem;color:#0f766e;font-weight:800;">تمرين ${(quizIndex % quizzes.length) + 1} من ${quizzes.length}</div>
                  <h2 style="font-size:1.25rem;font-weight:900;color:#0f172a;">اختيار متعدد</h2>
                </div>
                <div style="display:flex;gap:8px;align-items:center;">
                  <span class="ex-pill-easy">${escapeHtml(currentQuiz.difficulty)}</span>
                  <span class="ex-pill-pts">★ ${currentQuiz.points} نقطة</span>
                </div>
              </div>

              <div class="ex-question-box">
                <small>السؤال</small>
                <p>${escapeHtml(currentQuiz.question)}</p>
              </div>

              <div style="font-size:.82rem;font-weight:800;color:#0f766e;margin-bottom:8px;">الإجابة</div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${currentQuiz.options.map((opt, idx) => {
                  const letters = ['A', 'B', 'C', 'D'];
                  let cls = '';
                  if (savedAns) {
                    if (idx === currentQuiz.answer) cls = 'is-correct';
                    else if (idx === savedAns.selected && !savedAns.correct) cls = 'is-wrong';
                  }
                  return `
                    <button class="ex-option ${cls}" data-quiz-pick="${idx}" ${savedAns ? 'disabled' : ''}>
                      <span class="ex-option-letter">${letters[idx]}</span>
                      <span>${escapeHtml(opt)}</span>
                    </button>
                  `;
                }).join('')}
              </div>

              ${savedAns ? `
                <div style="margin-top:16px;padding:14px 16px;border-radius:14px;border:1px solid ${savedAns.correct ? '#10b981' : '#ef4444'};background:${savedAns.correct ? '#ecfdf5' : '#fef2f2'};font-size:.9rem;">
                  <strong>${savedAns.correct ? 'إجابة صحيحة! أحسنت 👏' : 'إجابة غير دقيقة — التفسير:'}</strong>
                  <p style="margin-top:4px;color:#1f2937;">${escapeHtml(currentQuiz.explanation)}</p>
                </div>
              ` : ''}

              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid #e2e8f0;">
                <button class="btn btn-secondary btn-sm" id="quiz-prev">السؤال السابق</button>
                <div style="display:flex;gap:8px;">
                  ${savedAns ? `<button class="btn btn-secondary btn-sm" id="quiz-reset-one">إعادة المحاولة</button>` : ''}
                  <button class="btn btn-primary btn-sm" id="quiz-next">السؤال التالي</button>
                </div>
              </div>
            </article>
          ` : ''}
        ` : ''}

        ${activeTab === 'cards' ? `
          <section class="ex-svh">
            <div>
              <h1 style="font-size:1.35rem;font-weight:900;">بطاقات الحفظ السريع</h1>
              <p style="font-size:.84rem;opacity:.88;">قوانين المحاسبة، مرونات الاقتصاد، تعديلات القانون وتواريخ التاريخ</p>
            </div>
            <span class="reader-pill-amber ltr-num">${knownCards} / ${FLASHCARDS.length} متقنة</span>
          </section>

          <div class="ex-player-card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;font-size:.82rem;">
              <span class="badge badge-cyan ltr-num">${(cardIndex % cards.length) + 1} / ${cards.length}</span>
              <span class="badge ${cardStatus === 'known' ? 'badge-green' : cardStatus === 'review' ? 'badge-amber' : ''}">${cardStatus === 'known' ? 'متقنة ✓' : cardStatus === 'review' ? 'تحتاج مراجعة' : 'اضغط لقلب البطاقة'}</span>
            </div>
            <div class="flash-stage">
              <div class="flash-inner ${cardFlipped ? 'is-flipped' : ''}" id="flashcard-flip-btn">
                <div class="flash-face">
                  <span class="badge badge-navy">${escapeHtml(SUBJECTS.find(s => s.key === currentCard.subject)?.name || '')}</span>
                  <h2 style="font-size:1.28rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(currentCard.front)}</h2>
                </div>
                <div class="flash-face flash-back">
                  <span class="badge badge-green">الإجابة / القانون</span>
                  <p style="font-size:1.02rem;font-weight:700;line-height:1.85;white-space:pre-line;color:#0f172a;">${escapeHtml(currentCard.back)}</p>
                </div>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-top:18px;">
              <button class="btn btn-secondary btn-sm" id="card-prev">السابقة</button>
              <div style="display:flex;gap:8px;">
                <button class="btn btn-secondary btn-sm" id="card-review">أحتاج مراجعة</button>
                <button class="btn btn-primary btn-sm" id="card-known">أعرفها جيداً ✓</button>
              </div>
              <button class="btn btn-secondary btn-sm" id="card-next">التالية</button>
            </div>
          </div>
        ` : ''}

        ${activeTab === 'bank' ? `
          <section class="ex-svh">
            <div>
              <h1 style="font-size:1.4rem;font-weight:900;">بنك التمارين الفوري (1:1 مع كل درس!)</h1>
              <p style="font-size:.86rem;opacity:.88;">${totalLessonEx.toLocaleString('en-US')} تمرين درس مرتبط بالـ 228 درساً + ${TUTOR_EXERCISES.length} تمرين أستاذ بتشخيص الأخطاء + ${PRACTICE_QUIZZES.length} اختباراً سريعاً + ${FLASHCARDS.length} بطاقة + ${BAC_SIMULATIONS.length} محاكيات (مجاني 100% وأوفلاين)</p>
            </div>
            <button class="reader-pill-amber" data-nav="smart-review">المراجعة الذكية (0–10)</button>
          </section>

          <div class="grid-2">
            ${SUBJECTS.map(s => {
              const lExCount = getSubjectLessonExerciseCount(s.key);
              const tCount = TUTOR_EXERCISES.filter(x => x.subject === s.key).length;
              const qCount = PRACTICE_QUIZZES.filter(x => x.subject === s.key).length;
              const cCount = FLASHCARDS.filter(x => x.subject === s.key).length;
              const firstLessonId = s.units[0].lessons[0].id;
              return `
                <div class="ex-subject-card" style="grid-template-columns:46px minmax(0,1fr);align-items:start;">
                  <div class="ex-icon-box">${SUBJ_ICON[s.key]}</div>
                  <div style="min-width:0;display:flex;flex-direction:column;gap:8px;">
                    <div>
                      <strong style="display:block;color:var(--ap-navy);font-size:.98rem;">${escapeHtml(s.name)}</strong>
                      <span style="font-size:.76rem;color:var(--lp-muted);">${lExCount} تمرين درس · ${tCount} أستاذ · ${qCount} اختبار · ${cCount} بطاقة</span>
                      <div class="progress-track" style="margin-top:6px;height:5px;"><div class="progress-fill" style="width:100%;"></div></div>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:6px;">
                      <button class="btn btn-primary btn-sm" data-open-lesson-quiz="${firstLessonId}">تمارين الدروس (${lExCount})</button>
                      <button class="btn btn-navy btn-sm" data-nav="tutor/practice/${s.key}">الأستاذ (${tCount})</button>
                      <button class="btn btn-secondary btn-sm" data-bank-quiz="${s.key}">اختبار</button>
                      <button class="btn btn-amber btn-sm" data-bank-pdf="${s.key}">${ICONS.download} PDF</button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

export function bindExercises(root, { rerender, toast, openModal }) {
  root.querySelectorAll('[data-open-lesson-quiz]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLessonQuizId = btn.getAttribute('data-open-lesson-quiz');
      activeTab = 'lesson';
      rerender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  root.querySelector('#ex-lesson-picker')?.addEventListener('change', (e) => {
    activeLessonQuizId = e.target.value;
    rerender();
  });

  root.querySelectorAll('[data-lq-pick]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [id, pickStr] = btn.getAttribute('data-lq-pick').split(':');
      const pick = Number(pickStr);
      const ex = getLessonExercises(activeLessonQuizId).find(x => x.id === id);
      if (!ex) return;
      const ok = pick === ex.answer;
      if (!state.lessonQuizDone[id]) {
        state.lessonQuizDone[id] = { ok, pick, ts: Date.now() };
        if (ok) state.xp += ex.points;
        saveState();
      }
      toast(ok ? `ممتاز! إجابة صحيحة (+${ex.points} XP)` : 'راجع التفسير أسفل السؤال');
      rerender();
    });
  });

  root.querySelectorAll('[data-lq-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-lq-reveal');
      const ex = getLessonExercises(activeLessonQuizId).find(x => x.id === id);
      lessonQuizRevealed.add(id);
      if (ex && !state.lessonQuizDone[id]) {
        state.lessonQuizDone[id] = { ok: true, ts: Date.now() };
        state.xp += ex.points;
        saveState();
        toast(`رائع! (+${ex.points} XP)`);
      }
      rerender();
    });
  });

  root.querySelectorAll('[data-bank-quiz]').forEach(btn => {
    btn.addEventListener('click', () => {
      quizSubject = btn.getAttribute('data-bank-quiz');
      quizIndex = 0;
      activeTab = 'quiz';
      rerender();
    });
  });

  root.querySelectorAll('[data-bank-pdf]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-bank-pdf');
      const s = SUBJECTS.find(x => x.key === k) || SUBJECTS[0];
      const tList = TUTOR_EXERCISES.filter(x => x.subject === k);
      const qList = PRACTICE_QUIZZES.filter(x => x.subject === k);
      openDocModal({
        title: `سلسلة تمارين وحلول — ${s.name}`,
        subtitle: `${tList.length + qList.length} تمريناً وسؤالاً مع صفحة الحلول النموذجية`,
        bodyHtml: buildExercisesDoc(s.name, tList, qList),
        fileSlug: `exercises-${k}`,
        openModal
      });
    });
  });

  root.querySelectorAll('[data-ex-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-ex-tab');
      cardFlipped = false;
      rerender();
    });
  });

  root.querySelectorAll('[data-side-subj]').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.getAttribute('data-side-subj');
      if (activeTab === 'cards') { cardSubject = k; cardIndex = 0; cardFlipped = false; }
      else if (activeTab === 'lesson') {
        const sub = SUBJECTS.find(x => x.key === k);
        if (sub) activeLessonQuizId = sub.units[0].lessons[0].id;
      } else { activeTab = 'quiz'; quizSubject = k; quizIndex = 0; }
      rerender();
    });
  });

  root.querySelectorAll('[data-quiz-subj]').forEach(btn => {
    btn.addEventListener('click', () => {
      quizSubject = btn.getAttribute('data-quiz-subj');
      quizIndex = 0;
      rerender();
    });
  });

  const quizzes = PRACTICE_QUIZZES.filter(q => quizSubject === 'all' || q.subject === quizSubject);
  const currentQuiz = quizzes[quizIndex % quizzes.length];

  root.querySelectorAll('[data-quiz-pick]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!currentQuiz) return;
      const pick = Number(btn.getAttribute('data-quiz-pick'));
      const ok = pick === currentQuiz.answer;
      recordQuizAnswer(currentQuiz.id, pick, ok, currentQuiz.points);
      toast(ok ? `إجابة صحيحة! +${currentQuiz.points} XP` : 'راجع التفسير أسفل السؤال');
      rerender();
    });
  });

  root.querySelector('#quiz-prev')?.addEventListener('click', () => { quizIndex = (quizIndex - 1 + quizzes.length) % quizzes.length; rerender(); });
  root.querySelector('#quiz-next')?.addEventListener('click', () => { quizIndex = (quizIndex + 1) % quizzes.length; rerender(); });
  root.querySelector('#quiz-reset-one')?.addEventListener('click', () => {
    if (currentQuiz) { delete state.quizAnswers[currentQuiz.id]; localStorage.setItem('deepbac_ge_studio_v1', JSON.stringify(state)); rerender(); }
  });

  const flipEl = root.querySelector('#flashcard-flip-btn');
  if (flipEl) flipEl.addEventListener('click', () => { cardFlipped = !cardFlipped; flipEl.classList.toggle('is-flipped', cardFlipped); });

  const cards = FLASHCARDS.filter(c => cardSubject === 'all' || c.subject === cardSubject);
  const currentCard = cards[cardIndex % cards.length];
  root.querySelector('#card-prev')?.addEventListener('click', () => { cardIndex = (cardIndex - 1 + cards.length) % cards.length; cardFlipped = false; rerender(); });
  root.querySelector('#card-next')?.addEventListener('click', () => { cardIndex = (cardIndex + 1) % cards.length; cardFlipped = false; rerender(); });
  root.querySelector('#card-known')?.addEventListener('click', () => { if (!currentCard) return; setFlashcardStatus(currentCard.id, 'known'); cardIndex = (cardIndex + 1) % cards.length; cardFlipped = false; toast('متقنة ✓'); rerender(); });
  root.querySelector('#card-review')?.addEventListener('click', () => { if (!currentCard) return; setFlashcardStatus(currentCard.id, 'review'); cardIndex = (cardIndex + 1) % cards.length; cardFlipped = false; toast('أُضيفت للمراجعة'); rerender(); });
}
