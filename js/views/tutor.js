/* =====================================================================
   «الأستاذ الشامل» — مصحّح الحلول الذكي، دفتر أخطائي، محاكي البكالوريا،
   ونخبة أساتذة اليوتيوب (100% بدون إنترنت، بدقة رياضية وقانونية مدققة)
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { MASTER_LESSONS, VERIFIED_DIRECTORY_LINKS } from '../data/master-lessons.js';
import { DIFFICULTY_TIERS, TUTOR_EXERCISES, BAC_SIMULATIONS } from '../data/tutor-exercises.js';
import { buildExercisesDoc, openDocModal } from '../pdf.js';
import { state, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

let tutorTab = 'practice';   // practice | simulations | errors | master | teachers
let subjFilter = 'all';
let tierFilter = 'all';
let currentExId = null;
let showHint = false;
let masterSubj = 'accounting';

const TIER_META = {
  very_easy: { label: 'سهل جداً', bg: '#dcfce7', color: '#166534' },
  easy: { label: 'سهل', bg: '#d1fae5', color: '#065f46' },
  medium: { label: 'متوسط', bg: '#e0f2fe', color: '#075985' },
  hard: { label: 'صعب', bg: '#fef3c7', color: '#92400e' },
  trap: { label: 'فخ 20/20', bg: '#fee2e2', color: '#991b1b' }
};

export function setTutorTab(tab) {
  if (['practice', 'simulations', 'errors', 'master', 'teachers'].includes(tab)) tutorTab = tab;
}

export function setTutorSubject(key) {
  if (key === 'all' || SUBJECTS.some(s => s.key === key)) {
    subjFilter = key;
    currentExId = null;
    showHint = false;
  }
}

function parseArabicNumber(raw) {
  const normalized = String(raw ?? '')
    .trim()
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[٫,]/g, '.')
    .replace(/−/g, '-')
    .replace(/\s+/g, '');
  if (!normalized) return NaN;
  return Number(normalized);
}

function diagnoseNumeric(ex, rawValue) {
  const val = parseArabicNumber(rawValue);
  if (Number.isNaN(val)) {
    return { status: 'invalid', title: 'أدخل رقماً صالحاً أولاً', message: 'اكتب نتيجتك الرقمية (مثلاً: 120000 أو -0.5) ثم اضغط «تحقّق مع الأستاذ».' };
  }
  const tol = ex.tolerance ?? 0.5;
  if (Math.abs(val - ex.answer) <= tol) {
    return {
      status: 'correct',
      title: 'ممتاز! إجابة صحيحة 100% — علامة كاملة 👏',
      message: `حلك (${val}${ex.unit ? ' ' + ex.unit : ''}) يطابق الحل النموذجي الدقيق (${ex.answer}${ex.unit ? ' ' + ex.unit : ''}).`
    };
  }
  // Check exact known common-mistake traps!
  if (Array.isArray(ex.mistakes)) {
    for (const m of ex.mistakes) {
      const mTol = m.tol ?? Math.max(tol, Math.abs(m.match) * 0.005);
      if (Math.abs(val - m.match) <= mTol) {
        return {
          status: 'trap',
          title: 'شخّص الأستاذ خطأً شائعاً في حلّك!',
          message: m.reason
        };
      }
    }
  }
  // Opposite sign hint
  if (val !== 0 && Math.abs(-val - ex.answer) <= tol) {
    return {
      status: 'trap',
      title: 'انتبه للإشارة (+ / −)!',
      message: `القيمة العددية صحيحة تماماً، لكنك عكست الإشارة! كتبت (${val}) والصحيح (${ex.answer}).`
    };
  }
  // Close rounding hint
  if (Math.abs(val - ex.answer) <= Math.max(tol * 6, Math.abs(ex.answer) * 0.04)) {
    return {
      status: 'close',
      title: 'قريب جداً من الصواب — راجع التقريب أو خطوة أخيرة',
      message: `أنت قريب جداً! نتيجتك (${val}) قريبة من (${ex.answer}). راجع الأرقام العشرية أو وحدة القياس في الخطوات أدناه.`
    };
  }
  return {
    status: 'wrong',
    title: 'إجابة غير دقيقة — لنراجع الفكرة معاً بهدوء',
    message: `كتبت (${val}${ex.unit ? ' ' + ex.unit : ''})، بينما الحل الصحيح هو (${ex.answer}${ex.unit ? ' ' + ex.unit : ''}). اقرأ خطوات الحل النموذجي وحيلة الأستاذ بالأسفل، ثم أعد المحاولة من دفتر أخطائك.`
  };
}

function diagnoseMcq(ex, pickedIdx) {
  if (pickedIdx === ex.answer) {
    return {
      status: 'correct',
      title: 'ممتاز! اختيار صائب وفهم سليم 👏',
      message: ex.trick ? `حيلة للتثبيت: ${ex.trick}` : 'إجابتك مطابقة للتصحيح النموذجي.'
    };
  }
  const customReason = ex.wrongFeedback?.[pickedIdx];
  return {
    status: 'trap',
    title: 'لماذا هذا الاختيار غير صحيح؟ (شرح الأستاذ)',
    message: customReason || 'راجع القاعدة الأساسية وخطوات الحل النموذجي بالأسفل لتفادي هذا الخطأ في البكالوريا.'
  };
}

function getFilteredExercises() {
  return TUTOR_EXERCISES.filter(ex => {
    if (tutorTab === 'errors') return state.errorNotebook.includes(ex.id);
    if (subjFilter !== 'all' && ex.subject !== subjFilter) return false;
    if (tierFilter !== 'all' && ex.tier !== tierFilter) return false;
    return true;
  });
}

function renderExerciseCard(ex, list) {
  const s = SUBJECTS.find(x => x.key === ex.subject) || SUBJECTS[0];
  const tm = TIER_META[ex.tier] || TIER_META.medium;
  const attempt = state.tutorAttempts[ex.id] || null;
  const idx = list.findIndex(x => x.id === ex.id);
  const inErrorBook = state.errorNotebook.includes(ex.id);

  return `
    <article class="ex-player-card">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="font-size:.78rem;color:#0f766e;font-weight:800;">تمرين ${idx + 1} من ${list.length} · ${escapeHtml(s.shortName)} · ${escapeHtml(ex.topic)}</div>
          <h2 style="font-size:1.22rem;font-weight:900;color:#0f172a;">${ex.type === 'numeric' ? 'مسألة تطبيقية بتحقق رقمي' : 'اختيار متعدد بتشخيص كل خطأ'}</h2>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <span style="background:${tm.bg};color:${tm.color};font-size:.75rem;font-weight:800;padding:4px 11px;border-radius:999px;">${tm.label}</span>
          <span class="ex-pill-pts">★ ${ex.points} نقطة</span>
          ${inErrorBook ? `<span class="badge badge-rose">في دفتر أخطائي</span>` : ''}
        </div>
      </div>

      <div class="ex-question-box">
        <small>السؤال</small>
        <p>${escapeHtml(ex.question)}</p>
      </div>

      ${ex.hint ? `
        <div style="margin-bottom:14px;">
          <button class="btn btn-secondary btn-sm" id="tutor-hint-btn">${showHint ? 'إخفاء التلميح' : '💡 أحتاج تلميحاً من الأستاذ'}</button>
          ${showHint ? `<div class="tutor-hint-box">${escapeHtml(ex.hint)}</div>` : ''}
        </div>
      ` : ''}

      ${ex.type === 'numeric' ? `
        <form id="tutor-numeric-form" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <div style="flex:1;min-width:190px;display:flex;align-items:center;gap:8px;">
            <input id="tutor-numeric-input" class="input tabular" style="font-size:1.05rem;font-weight:800;padding:10px 14px;" type="text" inputmode="decimal"
              value="${escapeHtml(attempt?.value ?? '')}" placeholder="اكتب نتيجتك الرقمية هنا..." />
            ${ex.unit ? `<span class="badge badge-navy" style="font-size:.82rem;padding:8px 12px;">${escapeHtml(ex.unit)}</span>` : ''}
          </div>
          <button class="btn btn-navy" type="submit">تحقّق من حلّي مع الأستاذ</button>
        </form>
      ` : `
        <div style="font-size:.82rem;font-weight:800;color:#0f766e;margin-bottom:8px;">اختر الإجابة التي تراها صحيحة:</div>
        <div style="display:flex;flex-direction:column;gap:9px;">
          ${ex.options.map((opt, oIdx) => {
            const letters = ['A', 'B', 'C', 'D'];
            let cls = '';
            if (attempt) {
              if (oIdx === ex.answer) cls = 'is-correct';
              else if (oIdx === Number(attempt.value) && attempt.status !== 'correct') cls = 'is-wrong';
            }
            return `
              <button class="ex-option ${cls}" data-tutor-mcq="${oIdx}">
                <span class="ex-option-letter">${letters[oIdx]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          }).join('')}
        </div>
      `}

      ${attempt ? `
        <div class="tutor-verdict ${attempt.status === 'correct' ? 'is-ok' : attempt.status === 'close' ? 'is-close' : 'is-trap'}">
          <div class="tutor-verdict-head">
            <span class="tutor-avatar">أ</span>
            <div>
              <strong>${escapeHtml(attempt.title)}</strong>
              <p>${escapeHtml(attempt.message)}</p>
            </div>
          </div>

          ${ex.trick ? `<div class="tutor-trick-strip"><strong>حيلة البكالوريا (20/20):</strong> ${escapeHtml(ex.trick)}</div>` : ''}

          <div class="tutor-steps-box">
            <strong>الحل النموذجي المرتب خطوة بخطوة:</strong>
            <ol>
              ${ex.steps.map(st => `<li>${escapeHtml(st.replace(/^\d+\.\s*/, ''))}</li>`).join('')}
            </ol>
          </div>
        </div>
      ` : ''}

      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:18px;padding-top:14px;border-top:1px solid #e2e8f0;">
        <button class="btn btn-secondary btn-sm" id="tutor-prev">التمرين السابق</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${attempt ? `<button class="btn btn-secondary btn-sm" id="tutor-retry">أعد المحاولة</button>` : ''}
          <button class="btn btn-primary btn-sm" id="tutor-next">التمرين التالي</button>
        </div>
      </div>
    </article>
  `;
}

export function renderTutor() {
  const masteredCount = TUTOR_EXERCISES.filter(e => state.tutorAttempts[e.id]?.status === 'correct').length;
  const masteryPct = Math.round((masteredCount / TUTOR_EXERCISES.length) * 100);
  const errorCount = state.errorNotebook.length;
  const list = getFilteredExercises();

  if (tutorTab === 'practice' || tutorTab === 'errors') {
    if (!currentExId || !list.some(x => x.id === currentExId)) {
      currentExId = list[0]?.id || null;
    }
  }
  const activeEx = list.find(x => x.id === currentExId) || list[0] || null;
  const masterObj = MASTER_LESSONS[masterSubj] || MASTER_LESSONS.accounting;

  return `
    <div class="db-container">
      <section class="ex-banner" style="margin-bottom:18px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
          <div>
            <span class="reader-pill-glass" style="margin-bottom:8px;">مصحّح أخطاء ذكي + شروحات وحيل 20/20 · 100% بدون إنترنت</span>
            <h1 style="font-size:clamp(1.45rem,2.6vw,2rem);font-weight:900;">الأستاذ الشامل — شعبة تسيير واقتصاد</h1>
            <p style="font-size:.9rem;opacity:.88;margin-top:4px;">اكتب حلّك الرقمي أو اختر إجابتك، وسيشخّص الأستاذ موضع خطئك بدقة ويشرحه لك خطوة بخطوة مع حيل البكالوريا.</p>
          </div>
          <div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:12px 18px;text-align:center;min-width:150px;">
            <div style="font-size:.74rem;opacity:.85;">نسبة الإتقان نحو 20/20</div>
            <strong class="tabular" style="font-size:1.7rem;display:block;color:#fde047;">${masteryPct}%</strong>
            <span class="ltr-num" style="font-size:.74rem;">${masteredCount} / ${TUTOR_EXERCISES.length}</span>
          </div>
        </div>
      </section>

      <div class="vl-switch-wrap" style="margin-bottom:18px;">
        <div class="vl-switch">
          <button class="vl-switch-btn ${tutorTab === 'practice' ? 'is-on' : ''}" data-tut-tab="practice">بنك التمارين (${TUTOR_EXERCISES.length})</button>
          <button class="vl-switch-btn ${tutorTab === 'simulations' ? 'is-on' : ''}" data-tut-tab="simulations">محاكي البكالوريا (${BAC_SIMULATIONS.length})</button>
          <button class="vl-switch-btn ${tutorTab === 'errors' ? 'is-on' : ''}" data-tut-tab="errors">دفتر أخطائي (${errorCount})</button>
          <button class="vl-switch-btn ${tutorTab === 'master' ? 'is-on' : ''}" data-tut-tab="master">ملخصات 20/20</button>
          <button class="vl-switch-btn ${tutorTab === 'teachers' ? 'is-on' : ''}" data-tut-tab="teachers">نخبة أساتذة اليوتيوب</button>
        </div>
      </div>

      ${(tutorTab === 'practice' || tutorTab === 'errors') ? `
        ${tutorTab === 'practice' ? `
          <div class="pes-filter-box">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button class="pes-chip ${subjFilter === 'all' ? 'is-active' : ''}" data-tut-subj="all">كل المواد</button>
              ${SUBJECTS.map(s => `<button class="pes-chip ${subjFilter === s.key ? 'is-active' : ''}" data-tut-subj="${s.key}">${escapeHtml(s.shortName)}</button>`).join('')}
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
              ${DIFFICULTY_TIERS.map(t => `<button class="pes-chip ${tierFilter === t.id ? 'is-active' : ''}" style="min-height:32px;padding:4px 11px;font-size:.78rem;" data-tut-tier="${t.id}">${t.label}</button>`).join('')}
              <button class="btn btn-amber btn-sm" id="tutor-export-pdf">${ICONS.download} تصدير PDF محلول</button>
            </div>
          </div>
        ` : `
          <div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.1rem;">دفتر أخطائي الشخصي</h2>
              <p style="font-size:.84rem;color:var(--lp-muted);">كل سؤال تخطئ فيه يُسجَّل هنا تلقائياً ويختفي فور حله بشكل صحيح!</p>
            </div>
            ${errorCount > 0 ? `<span class="badge badge-rose">${errorCount} أسئلة بحاجة لإعادة</span>` : `<span class="badge badge-green">ممتاز! دفتر أخطائك فارغ 🎉</span>`}
          </div>
        `}

        ${activeEx ? `
          <div class="db-split-shell" style="min-height:auto;gap:18px;align-items:start;">
            <aside class="card" style="padding:12px;display:flex;flex-direction:column;gap:6px;max-height:560px;overflow-y:auto;">
              <div style="font-size:.78rem;font-weight:800;color:var(--ap-navy);padding:4px 6px;">قائمة التمارين (${list.length})</div>
              ${list.map((ex, i) => {
                const st = state.tutorAttempts[ex.id]?.status;
                const act = ex.id === activeEx.id;
                const tm = TIER_META[ex.tier] || TIER_META.medium;
                return `
                  <button class="subject-sidebar-lesson ${act ? 'is-active' : ''} ${st === 'correct' ? 'is-done' : ''}" style="padding:8px;" data-pick-tut="${ex.id}">
                    <span class="lesson-idx-badge tabular" style="width:26px;height:26px;font-size:.72rem;">${st === 'correct' ? '✓' : st ? '!' : i + 1}</span>
                    <span style="flex:1;min-width:0;">
                      <strong style="display:block;font-size:.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(ex.topic)}</strong>
                      <span style="font-size:.68rem;color:${tm.color};">${tm.label} · ${ex.type === 'numeric' ? 'رقمي' : 'MCQ'}</span>
                    </span>
                  </button>
                `;
              }).join('')}
            </aside>
            <div style="min-width:0;">${renderExerciseCard(activeEx, list)}</div>
          </div>
        ` : `<div class="card" style="text-align:center;padding:42px;color:var(--lp-muted);">${tutorTab === 'errors' ? 'لا توجد أخطاء مسجلة حالياً! حل المزيد من التمارين لاكتشاف نقاط ضعفك وتقويتها.' : 'لا توجد تمارين مطابقة للتصفية الحالية.'}</div>`}
      ` : ''}

      ${tutorTab === 'simulations' ? `
        <div style="display:flex;flex-direction:column;gap:18px;">
          ${BAC_SIMULATIONS.map(sim => {
            const s = SUBJECTS.find(x => x.key === sim.subject);
            return `
              <article class="card" style="border-top:5px solid #0b3c5d;">
                <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
                  <div>
                    <span class="badge badge-cyan" style="margin-bottom:6px;">${escapeHtml(s?.name || '')} · ${sim.duration}</span>
                    <h2 style="font-size:1.18rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(sim.title)}</h2>
                  </div>
                  <span class="ex-pill-pts">★ ${sim.totalPoints} نقاط</span>
                </div>
                <div class="ex-question-box" style="margin-top:8px;">
                  <small>نص التمرين</small>
                  <p style="font-size:.96rem;font-weight:600;line-height:1.8;">${escapeHtml(sim.statement)}</p>
                </div>
                <div style="display:flex;flex-direction:column;gap:12px;">
                  ${sim.subParts.map((sp, pIdx) => {
                    const key = `${sim.id}_${pIdx}`;
                    const saved = state.simAnswers[key];
                    return `
                      <div style="border:1px solid var(--ap-line);border-radius:14px;padding:12px;background:${saved ? (saved.ok ? '#ecfdf5' : '#fef2f2') : '#f8fafc'};">
                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                          <label style="font-weight:800;font-size:.88rem;color:var(--ap-navy);flex:1;min-width:200px;">${escapeHtml(sp.label)}</label>
                          <div style="display:flex;gap:8px;align-items:center;">
                            <input class="input tabular" style="width:130px;padding:6px 10px;" type="text" inputmode="decimal" data-sim-in="${key}" value="${escapeHtml(saved?.value ?? '')}" placeholder="الجواب..." />
                            <button class="btn btn-navy btn-sm" data-sim-check="${sim.id}" data-sim-idx="${pIdx}">تحقّق</button>
                          </div>
                        </div>
                        ${saved ? `<div style="font-size:.84rem;margin-top:8px;color:${saved.ok ? '#065f46' : '#991b1b'};"><strong>${saved.ok ? '✓ صحيح!' : `✗ القيمة الصحيحة هي ${sp.target}:`}</strong> ${escapeHtml(sp.explanation)}</div>` : ''}
                      </div>
                    `;
                  }).join('')}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : ''}

      ${tutorTab === 'master' ? `
        <div class="pes-filter-box">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${SUBJECTS.map(s => `<button class="pes-chip ${masterSubj === s.key ? 'is-active' : ''}" data-master-subj="${s.key}">${escapeHtml(s.shortName)} (×${s.coefficient})</button>`).join('')}
          </div>
        </div>
        <div class="card" style="display:flex;flex-direction:column;gap:18px;">
          <div>
            <span class="badge badge-amber" style="margin-bottom:6px;">دليل العلامة الكاملة 20/20</span>
            <h2 style="font-size:1.38rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(masterObj.subjectName)}</h2>
            <p style="font-size:.92rem;color:var(--lp-muted);margin-top:4px;">${escapeHtml(masterObj.targetTip)}</p>
          </div>
          <div>
            <h3 style="font-size:1rem;font-weight:900;color:#0f766e;margin-bottom:10px;">القواعد والقوانين الذهبية</h3>
            <div class="grid-2">
              ${masterObj.goldenRules.map(r => `
                <div style="border:1px solid var(--ap-line);border-radius:16px;padding:14px;background:#f8fafc;">
                  <strong style="display:block;color:var(--ap-navy);font-size:.9rem;margin-bottom:4px;">${escapeHtml(r.title)}</strong>
                  <div style="background:#fff;border:1px solid #d5e8e5;border-radius:10px;padding:8px 10px;font-weight:800;font-size:.84rem;color:#0f766e;margin-bottom:6px;line-height:1.6;">${escapeHtml(r.formula)}</div>
                  <p style="font-size:.8rem;color:var(--lp-muted);line-height:1.55;">${escapeHtml(r.note)}</p>
                </div>
              `).join('')}
            </div>
          </div>
          <div class="grid-2">
            <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;padding:16px;">
              <h3 style="color:#065f46;font-weight:900;font-size:.96rem;margin-bottom:8px;">💡 حيل الأساتذة لتسريع الحل</h3>
              <ul style="margin:0;padding-inline-start:18px;font-size:.86rem;line-height:1.75;">${masterObj.tricks.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
            </div>
            <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:16px;padding:16px;">
              <h3 style="color:#991b1b;font-weight:900;font-size:.96rem;margin-bottom:8px;">⚠️ فخاخ البكالوريا (تجنّبها!)</h3>
              <ul style="margin:0;padding-inline-start:18px;font-size:.86rem;line-height:1.75;">${masterObj.traps.map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
            </div>
          </div>
        </div>
      ` : ''}

      ${tutorTab === 'teachers' ? `
        <div class="card" style="margin-bottom:16px;">
          <h2 style="color:var(--ap-navy);font-weight:900;margin-bottom:6px;">نخبة أساتذة اليوتيوب والمصادر الموثوقة (بكالوريا الجزائر)</h2>
          <p style="font-size:.88rem;color:var(--lp-muted);margin-bottom:10px;">شاهد شرح فكرة محددة واحدة فقط، ثم أغلق الفيديو وحل التمارين مباشرةً هنا لتثبيت الفهم. (القائمة منتقاة من دليل BacZoneDZ والمصادر المعروفة لشعبة تسيير واقتصاد.)</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
            <button class="btn btn-navy btn-sm" data-nav="memory/sources">🌐 افتح الدليل الشامل (43 مصدراً: مواقع · يوتيوب · تيليغرام · فيسبوك)</button>
            ${VERIFIED_DIRECTORY_LINKS.map(l => `<a class="btn btn-secondary btn-sm" href="${l.url}" target="_blank" rel="noopener">${escapeHtml(l.label)} ${ICONS.external}</a>`).join('')}
          </div>
        </div>
        <div class="grid-2">
          ${SUBJECTS.map(s => {
            const m = MASTER_LESSONS[s.key];
            if (!m) return '';
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:10px;">
                <h3 style="color:var(--ap-navy);font-weight:900;">${escapeHtml(s.name)} <span class="badge badge-amber">×${s.coefficient}</span></h3>
                ${m.teachers.map(t => `
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--ap-line);border-radius:12px;background:#f8fafc;">
                    <div style="min-width:0;">
                      <strong style="display:block;font-size:.88rem;color:var(--ap-navy);">${escapeHtml(t.name)}</strong>
                      <span style="font-size:.76rem;color:var(--lp-muted);">${escapeHtml(t.note)}</span>
                    </div>
                    <a class="btn btn-primary btn-sm" href="${t.url}" target="_blank" rel="noopener">بحث يوتيوب ↗</a>
                  </div>
                `).join('')}
              </div>
            `;
          }).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

export function bindTutor(root, { rerender, toast, openModal }) {
  root.querySelectorAll('[data-tut-tab]').forEach(b => b.addEventListener('click', () => {
    tutorTab = b.getAttribute('data-tut-tab'); showHint = false; currentExId = null; rerender();
  }));
  root.querySelectorAll('[data-tut-subj]').forEach(b => b.addEventListener('click', () => {
    subjFilter = b.getAttribute('data-tut-subj'); currentExId = null; showHint = false; rerender();
  }));
  root.querySelectorAll('[data-tut-tier]').forEach(b => b.addEventListener('click', () => {
    tierFilter = b.getAttribute('data-tut-tier'); currentExId = null; showHint = false; rerender();
  }));
  root.querySelectorAll('[data-pick-tut]').forEach(b => b.addEventListener('click', () => {
    currentExId = b.getAttribute('data-pick-tut'); showHint = false; rerender();
  }));
  root.querySelectorAll('[data-master-subj]').forEach(b => b.addEventListener('click', () => {
    masterSubj = b.getAttribute('data-master-subj'); rerender();
  }));

  const list = getFilteredExercises();
  const ex = list.find(x => x.id === currentExId) || list[0];

  root.querySelector('#tutor-export-pdf')?.addEventListener('click', () => {
    const label = subjFilter === 'all' ? 'كل مواد تسيير واقتصاد' : (SUBJECTS.find(x => x.key === subjFilter)?.name || subjFilter);
    openDocModal({
      title: `سلسلة تمارين الأستاذ الشامل — ${label}`,
      subtitle: `${list.length} تمريناً مع الحلول النموذجية المفصّلة`,
      bodyHtml: buildExercisesDoc(label, list, []),
      fileSlug: `tutor-${subjFilter}-${tierFilter}`,
      openModal
    });
  });

  root.querySelector('#tutor-hint-btn')?.addEventListener('click', () => { showHint = !showHint; rerender(); });

  const saveOutcome = (exercise, value, verdict) => {
    if (verdict.status === 'invalid') { toast(verdict.title); return; }
    const wasCorrect = state.tutorAttempts[exercise.id]?.status === 'correct';
    state.tutorAttempts[exercise.id] = { value, ...verdict, timestamp: Date.now() };
    if (verdict.status === 'correct') {
      state.errorNotebook = state.errorNotebook.filter(id => id !== exercise.id);
      if (!wasCorrect) state.xp += exercise.points * 2;
      toast(`إجابة صحيحة! +${wasCorrect ? 0 : exercise.points * 2} XP`);
    } else {
      if (!state.errorNotebook.includes(exercise.id)) state.errorNotebook.push(exercise.id);
      toast('شخّص الأستاذ الخطأ وأُضيف التمرين لدفتر أخطائك');
    }
    saveState();
    rerender();
  };

  root.querySelector('#tutor-numeric-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!ex) return;
    const raw = root.querySelector('#tutor-numeric-input')?.value ?? '';
    saveOutcome(ex, raw, diagnoseNumeric(ex, raw));
  });

  root.querySelectorAll('[data-tutor-mcq]').forEach(b => b.addEventListener('click', () => {
    if (!ex) return;
    const pick = Number(b.getAttribute('data-tutor-mcq'));
    saveOutcome(ex, pick, diagnoseMcq(ex, pick));
  }));

  root.querySelector('#tutor-retry')?.addEventListener('click', () => {
    if (!ex) return;
    delete state.tutorAttempts[ex.id];
    showHint = false;
    saveState();
    rerender();
  });

  const idx = list.findIndex(x => x.id === currentExId);
  root.querySelector('#tutor-prev')?.addEventListener('click', () => {
    if (list.length) { currentExId = list[(idx - 1 + list.length) % list.length].id; showHint = false; rerender(); }
  });
  root.querySelector('#tutor-next')?.addEventListener('click', () => {
    if (list.length) { currentExId = list[(idx + 1) % list.length].id; showHint = false; rerender(); }
  });

  // BAC Simulations verification
  root.querySelectorAll('[data-sim-check]').forEach(btn => btn.addEventListener('click', () => {
    const simId = btn.getAttribute('data-sim-check');
    const pIdx = Number(btn.getAttribute('data-sim-idx'));
    const sim = BAC_SIMULATIONS.find(x => x.id === simId);
    const sp = sim?.subParts[pIdx];
    if (!sp) return;
    const key = `${simId}_${pIdx}`;
    const raw = root.querySelector(`[data-sim-in="${key}"]`)?.value ?? '';
    const val = parseArabicNumber(raw);
    if (Number.isNaN(val)) { toast('أدخل رقماً للتحقق'); return; }
    const ok = Math.abs(val - sp.target) <= sp.tol;
    const prevOk = state.simAnswers[key]?.ok;
    state.simAnswers[key] = { value: raw, ok };
    if (ok && !prevOk) state.xp += 15;
    saveState();
    toast(ok ? 'صحيح! (+15 XP)' : 'راجع الشرح أسفل السؤال');
    rerender();
  }));
}
