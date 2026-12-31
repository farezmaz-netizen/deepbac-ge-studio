/* =====================================================================
   الرئيسية — الإصدار 10.0: تكامل شامل مع ميزات deepbac.com
   6 أدوات متكاملة + مسار الـ 3 خطوات + مقارنة التقليدي vs منصتنا + FAQ
   ===================================================================== */

import { SUBJECTS, getSubjectStats } from '../data/curriculum.js';
import { getTotalLessonExercisesCount } from '../data/lesson-quiz-engine.js';
import { TUTOR_EXERCISES } from '../data/tutor-exercises.js';
import { PRACTICE_QUIZZES } from '../data/practice.js';
import { state, saveState, escapeHtml } from '../state.js';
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

const FAQ_ITEMS = [
  {
    q: 'هل التطبيق مجاني حقاً ويعمل بدون اشتراك أو بطاقة بنكية؟',
    a: 'نعم 100%! جميع الـ 228 درساً المطوّلة (348,057 كلمة)، وتمارين كل درس، والمساعد الذكي، والمراجعة الذكية بتقييم 0–10، وجميع البكالوريات الرسمية (408 ملفات PDF) مفتوحة بالكامل مجاناً دون أي حظر أو اشتراك.'
  },
  {
    q: 'هل يعمل التطبيق بدون إنترنت؟',
    a: 'نعم! جميع الدروس والتمارين والمساعد الذكي والمراجعة الذكية وحاسبة المعدل ومكتبة «ملفاتي» مخزّنة ومخبّأة محلياً داخل متصفحك وتعمل أوفلاين. فقط فتح ملفات PDF الرسمية من المستودع السحابي يحتاج اتصالاً لأول مرة ثم يمكنك حفظها محلياً.'
  },
  {
    q: 'أين تُحفظ ملاحظاتي وتقدّمي وملفاتي المرفوعة؟',
    a: 'تُحفظ محلياً فقط على جهازك (localStorage و IndexedDB)، ولا تُرفع بياناتك أو صور تمارينك إلى أي خادم خارجي. كما يمكنك تصدير نسخة احتياطية JSON من حاسبة المعدل/الأدوات في أي وقت.'
  },
  {
    q: 'هل المحتوى مطابق للبرنامج الرسمي لبكالوريا 2027 (شعبة تسيير واقتصاد)؟',
    a: 'نعم، جرى ترتيب الدروس الـ 228 وفق التدرج السنوي الجزائري الرسمي (تأسيس ← الفصل 1 ← الفصل 2 ← الفصل 3 ← مراجعة نهائية)، واعتماد مجموع معاملات 34 (مع التربية البدنية أو 33 معفى) وفق القرار 186، وأحدث القوانين (قانون 23-08 للإضراب و25-08 للأمومة 150 يوماً).'
  },
  {
    q: 'كيف يعمل المساعد الذكي والمراجعة الذكية دون خادم ذكاء اصطناعي مدفوع؟',
    a: 'المساعد الذكي يبحث دلالياً داخل كامل موسوعتنا (348,057 كلمة عبر 228 درساً و10 ملخصات و45 تمريناً) ليقدّم لك تشبيهاً سريعاً أو قانوناً أو مثالاً أو تمريناً أو منهجية فوراً. والمراجعة الذكية تقارن إجابتك المفتوحة بالكلمات المفتاحية والمفاهيم الأساسية للإجابة النموذجية وتمنحك علامة من 10 مع بيان ما فاتك!'
  }
];

function getCountdownParts(targetDateStr) {
  const target = new Date(`${targetDateStr}T08:00:00+01:00`).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins: Math.floor((diff % 3600000) / 60000)
  };
}

export function renderDashboard() {
  const stats = getSubjectStats();
  const doneCount = state.completedLessons.length;
  const pct = stats.lessons ? Math.round((doneCount / stats.lessons) * 100) : 0;
  const r = 39;
  const circ = 2 * Math.PI * r;
  const off = circ - (pct / 100) * circ;
  const cd = getCountdownParts(state.bacDate || '2027-06-13');
  const coreSubjects = SUBJECTS.filter(s => s.group === 'core');
  const lastSubj = SUBJECTS.find(s => s.key === state.lastSubjectKey) || SUBJECTS[0];
  const goalsDone = state.dailyGoals.filter(g => g.done).length;
  const totalInteractiveEx = getTotalLessonExercisesCount() + TUTOR_EXERCISES.length + PRACTICE_QUIZZES.length;
  const srReviewed = Object.keys(state.smartReviewHistory || {}).length;

  return `
    <section class="lp-hero">
      <div class="lp-hero-inner">
        <div>
          <span class="lp-kicker">الإصدار 10.0 · بكالوريا 2027 · شعبة تسيير واقتصاد</span>
          <h1 class="lp-h1">كل مراجعة <span class="lp-grad">تسيير واقتصاد</span> في مكان واحد</h1>
          <p class="lp-sub">منصة مجانية متكاملة تعمل دون إنترنت: <strong>228 درساً مطوّلاً ووافياً (348,057 كلمة)</strong> مع خرائط ذهنية، <strong>${totalInteractiveEx.toLocaleString('en-US')} تمريناً فورياً</strong>، <strong>408 ملفات PDF رسمية (2008–2026)</strong>، <strong>المساعد الذكي</strong>، <strong>المراجعة الذكية (0–10)</strong>، ومختبر الذاكرة والخيال.</p>
          <div class="lp-cta-row">
            <button class="lp-btn-primary" data-nav="assistant">🤖 جرّب المساعد الذكي</button>
            <button class="lp-btn-ghost" data-nav="smart-review">🎯 المراجعة الذكية (0–10)</button>
            <button class="lp-btn-ghost" data-nav="subjects">الدروس المطوّلة (228)</button>
            ${state.errorNotebook?.length ? `<button class="btn btn-amber btn-sm" data-nav="tutor/errors">دفتر أخطائي (${state.errorNotebook.length})</button>` : ''}
          </div>
          <div class="lp-stats-strip">
            <div class="lp-stat"><strong class="tabular">228</strong><span>درساً مطوّلاً (348k كلمة)</span></div>
            <div class="lp-stat"><strong class="tabular">${totalInteractiveEx.toLocaleString('en-US')}</strong><span>تمريناً تفاعلياً 1:1</span></div>
            <div class="lp-stat"><strong class="tabular">408</strong><span>ملف PDF رسمي (2008–2026)</span></div>
            <div class="lp-stat"><strong class="tabular">34</strong><span>مجموع المعاملات</span></div>
          </div>
        </div>

        <div class="lp-show-wrap">
          <div class="lp-show-flag">بكالوريا 2027 · تسيير واقتصاد</div>
          <div class="lp-show">
            <div class="lp-show-top">
              <div>
                <div style="font-size:.78rem;color:#99f6e4;font-weight:700;">لوحة تقدّمك المحلية</div>
                <h2 style="font-size:1.25rem;font-weight:900;margin-top:2px;">تابع رحلتك نحو 20/20</h2>
                <p style="font-size:.82rem;opacity:.8;margin-top:4px;"><span class="ltr-num">${doneCount} / ${stats.lessons}</span> درس · <span class="ltr-num">${state.xp} XP</span> · ${srReviewed} مراجعة ذكية · ${state.solvedExams.length} بكالوريا</p>
              </div>
              <div class="lp-ring-wrap">
                <svg viewBox="0 0 96 96">
                  <circle cx="48" cy="48" r="${r}" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="8"></circle>
                  <circle cx="48" cy="48" r="${r}" fill="none" stroke="#1ecad3" stroke-width="8" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"></circle>
                </svg>
                <div class="lp-ring-label"><strong class="tabular">${pct}%</strong><span>مكتمل</span></div>
              </div>
            </div>

            <div class="lp-countdown">
              <div class="lp-cd-box"><strong class="tabular">${cd.days}</strong><span>يوم</span></div>
              <div class="lp-cd-box"><strong class="tabular">${cd.hours}</strong><span>ساعة</span></div>
              <div class="lp-cd-box"><strong class="tabular">${cd.mins}</strong><span>دقيقة</span></div>
            </div>

            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
              <button class="vj-cta" style="padding:9px 18px;font-size:.86rem;" data-nav="subject/${lastSubj.key}">أكمل: ${escapeHtml(lastSubj.shortName)}</button>
              <label style="font-size:.76rem;opacity:.85;display:inline-flex;align-items:center;gap:6px;">
                الموعد:
                <input type="date" id="bac-date-input" value="${escapeHtml(state.bacDate)}" style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.24);border-radius:8px;color:#fff;padding:3px 7px;font-size:.74rem;" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="db-container">
      <!-- 6 Integrated Tools Grid (mirroring deepbac.com) -->
      <section class="pe-cat-section" style="margin-top:10px;">
        <div class="pe-cat-header">
          <div class="pe-cat-title-wrap">
            <div class="pe-cat-icon" style="background:linear-gradient(135deg,#0d9488,#0b3c5d);">🧰</div>
            <div>
              <h2>كل ما تراجع به، في مكان واحد</h2>
              <span>ستّ أدوات متكاملة تعمل معاً ومرتّبة حسب مادتك وشعبتك</span>
            </div>
          </div>
        </div>
        <div class="grid-3">
          <button class="tool-showcase-card" data-nav="subjects">
            <span class="tool-sc-icon">📚</span>
            <strong>دروس مطوّلة ووافية (228)</strong>
            <p>مرتّبة رسمياً (فصل 1 ← 2 ← 3) مع خرائط ذهنية، قوانين، مصطلحات، وأمثلة محلولة كاملة.</p>
          </button>
          <button class="tool-showcase-card" data-nav="exercises">
            <span class="tool-sc-icon">✍️</span>
            <strong>تمارين مصحّحة فوراً 1:1</strong>
            <p>بعد كل درس تمارينه الخاصة (${totalInteractiveEx.toLocaleString('en-US')} تمريناً) مع التصحيح الفوري والشرح.</p>
          </button>
          <button class="tool-showcase-card" data-nav="exams">
            <span class="tool-sc-icon">📄</span>
            <strong>مواضيع البكالوريا (408 PDF)</strong>
            <p>جميع دورات 2008–2026 مع الحلول الرسمية تُفتح بقارئ جهازك الأصلي أو PDF.js.</p>
          </button>
          <button class="tool-showcase-card" data-nav="assistant">
            <span class="tool-sc-icon">🤖</span>
            <strong>المساعد الذكي المحلي</strong>
            <p>شرح سريع، تمرين فوري، تصحيح حلّ، ملخّص، ومنهجية — مع إرفاق صورة التمرين محلياً.</p>
          </button>
          <button class="tool-showcase-card" data-nav="smart-review">
            <span class="tool-sc-icon">🎯</span>
            <strong>المراجعة الذكية (0–10)</strong>
            <p>أسئلة مفتوحة تُقيَّم من 10 مع كشف النقاط الناقصة وإعادة تركيز المراجعة على نقاط ضعفك.</p>
          </button>
          <button class="tool-showcase-card" data-nav="wellness">
            <span class="tool-sc-icon">🧘</span>
            <strong>نصائح البكالوريا</strong>
            <p>مؤقت بومودورو، تنفّس 4–6، بروتوكول يوم الامتحان، تجهيز ركنك، ومخطط أسبوعي.</p>
          </button>
        </div>
      </section>

      <!-- 3-Step Workflow -->
      <section class="lp-flow-card">
        <div style="text-align:center;margin-bottom:16px;">
          <span class="badge badge-cyan">طريقة المراجعة المنهجية</span>
          <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.3rem;margin-top:6px;">درس، تمرين، ثم موضوع بكالوريا</h2>
        </div>
        <div class="grid-3">
          <div class="lp-flow-step">
            <span class="lp-flow-num">1</span>
            <strong>اقرأ الدرس المطوّل</strong>
            <p>شرح وافٍ بالخيال والقوانين والخريطة الذهنية، وتقدّمك محفوظ محلياً.</p>
          </div>
          <div class="lp-flow-step">
            <span class="lp-flow-num">2</span>
            <strong>حلّ تمارينه واختبر نفسك</strong>
            <p>انتقل مباشرة من الدرس إلى تمارينه الخاصة ثم قيّم فهمك في المراجعة الذكية (0–10).</p>
          </div>
          <div class="lp-flow-step">
            <span class="lp-flow-num">3</span>
            <strong>تدرّب على البكالوريات</strong>
            <p>حلّ مواضيع 2008–2026 الرسمية (PDF) وتحقق من الحل النموذجي وسلّم التنقيط.</p>
          </div>
        </div>
      </section>

      <!-- Core Subjects Shelf -->
      <section class="pe-cat-section" style="margin-top:24px;">
        <div class="pe-cat-header">
          <div class="pe-cat-title-wrap">
            <div class="pe-cat-icon" style="background:linear-gradient(135deg,#1a73e8,#0d47a1);">💼</div>
            <div>
              <h2>المواد الأساسية والتخصصية</h2>
              <span>Core GE Subjects · 18 / 34 معاملاً (53% من المعدل)</span>
            </div>
          </div>
          <button class="btn btn-secondary btn-sm" data-nav="subjects">عرض المواد العشر</button>
        </div>
        <div class="pe-shelf" style="--shelf-color:#1a73e8;">
          <div class="pe-shelf-row" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr));">
            ${coreSubjects.map(s => {
              const ls = s.units.flatMap(u => u.lessons);
              const done = ls.filter(l => state.completedLessons.includes(l.id)).length;
              return `
                <button class="pe-book" style="--book-color:${BOOK_COLORS[s.key]};" data-nav="subject/${s.key}">
                  <div class="pe-book-top">
                    <div class="pe-book-title">${escapeHtml(s.name)}</div>
                    <div class="pe-book-icon" aria-hidden="true">${BOOK_ICONS[s.key]}</div>
                  </div>
                  <div class="pe-book-bottom">
                    <span class="pe-book-year"><span class="ltr-num">${done} / ${ls.length}</span> درس</span>
                    <span class="pe-book-coef">معامل ${s.coefficient}</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </section>

      <!-- Traditional vs Our Platform Comparison -->
      <section class="grid-2" style="margin-top:24px;">
        <div class="card" style="background:#fef2f2;border-color:#fecaca;">
          <h3 style="color:#991b1b;font-weight:900;margin-bottom:10px;">✗ طرق المراجعة التقليدية</h3>
          <ul style="margin:0;padding-inline-start:18px;font-size:.88rem;line-height:1.9;color:#7f1d1d;">
            <li>ملخصات متفرقة ومختصرة جداً بلا أمثلة محلولة كافية.</li>
            <li>تشتت التركيز بين عشرات القنوات والمجموعات والروابط.</li>
            <li>غياب المنهجية الرسمية وتصحيح الأخطاء خطوة بخطوة.</li>
            <li>قراءة سلبية دون استرجاع نشط أو تقييم ذاتي.</li>
          </ul>
        </div>
        <div class="card" style="background:#ecfdf5;border-color:#a7f3d0;">
          <h3 style="color:#065f46;font-weight:900;margin-bottom:10px;">✓ مع منصّة تسيير واقتصاد المتكاملة</h3>
          <ul style="margin:0;padding-inline-start:18px;font-size:.88rem;line-height:1.9;color:#064e3b;">
            <li>مسار موحّد ومرتّب رسمياً (228 درساً · 348 ألف كلمة!).</li>
            <li>كل شيء في مكان واحد: دروس + تمارين 1:1 + 408 PDF + ملفاتي.</li>
            <li>مساعد ذكي ومراجعة ذكية (0–10) ومختبر ذاكرة عالمي مجاناً.</li>
            <li>خصوصية كاملة وتعمل بدون إنترنت وبدون أي اشتراك!</li>
          </ul>
        </div>
      </section>

      <!-- Daily Goals + Extra Power Tools -->
      <section class="grid-2" style="margin-top:24px;">
        <div class="card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
            <div>
              <h2 style="color:var(--ap-navy);font-size:1.12rem;font-weight:800;">أهداف اليوم</h2>
              <p style="font-size:.82rem;color:var(--lp-muted);">تُحفظ تلقائياً في متصفحك</p>
            </div>
            <span class="badge badge-green ltr-num">${goalsDone} / ${state.dailyGoals.length}</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
            ${state.dailyGoals.map(g => `
              <div data-goal-toggle="${escapeHtml(g.id)}" style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--ap-line);border-radius:12px;background:${g.done ? '#ecfdf5' : '#f8fafc'};cursor:pointer;">
                <span class="check-btn ${g.done ? 'is-done' : ''}">${ICONS.check}</span>
                <span style="flex:1;font-size:.88rem;font-weight:600;${g.done ? 'text-decoration:line-through;opacity:.65;' : ''}">${escapeHtml(g.text)}</span>
                <button data-goal-delete="${escapeHtml(g.id)}" aria-label="حذف" style="color:#94a3b8;padding:2px;">×</button>
              </div>
            `).join('')}
          </div>
          <form id="add-goal-form" style="display:flex;gap:8px;">
            <input class="input" id="new-goal-input" type="text" placeholder="أضف هدفاً جديداً..." />
            <button class="btn btn-navy btn-sm" type="submit">إضافة</button>
          </form>
        </div>

        <div class="card">
          <h2 style="color:var(--ap-navy);font-size:1.12rem;font-weight:800;margin-bottom:12px;">أدوات إضافية حصرية</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#6366f1;background:linear-gradient(135deg,#eef2ff,#f0fdfa);" data-nav="memory">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#e0e7ff;">🏰</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">مختبر الذاكرة والخيال (قصور · SM-2 · فاينمان · لعبة 20/20)</strong><span style="font-size:.75rem;color:#4338ca;">أقوى تقنيات الحفظ العالمية مع نقاط XP</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#0f766e;background:#f0fdfa;" data-nav="memory/sources">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#ccfbf1;">🌐</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">دليل المصادر الموثوقة (43 مصدراً)</strong><span style="font-size:.75rem;color:#0f766e;">مواقع · يوتيوب · تيليغرام · فيسبوك + قاعدة 1+1+1</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#06b6d4;background:#ecfeff;" data-nav="library">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#cffafe;">📂</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">مكتبة «ملفاتي» الخاصة (PDF · صور · أي صيغة)</strong><span style="font-size:.75rem;color:#0e7490;">حفظ دائم على جهازك وقراءة عربية 100% دقيقة</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;" data-nav="tools">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;">🧮</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">حاسبة المعدل (القرار 186) + النسخ الاحتياطي</strong><span style="font-size:.75rem;color:var(--lp-muted);">مجموع المعاملات 34 (أو 33 معفى) + حساب TVA/SR</span></div>
            </button>
          </div>
        </div>
      </section>

      <!-- FAQ Accordion -->
      <section class="card" style="margin-top:24px;">
        <div style="text-align:center;margin-bottom:14px;">
          <span class="badge badge-navy">أسئلة شائعة</span>
          <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.25rem;margin-top:6px;">كل ما تحتاج معرفته عن المنصة</h2>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${FAQ_ITEMS.map(item => `
            <details class="faq-item">
              <summary>${escapeHtml(item.q)}</summary>
              <p>${escapeHtml(item.a)}</p>
            </details>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

export function bindDashboard(root, { rerender, toast }) {
  root.querySelector('#bac-date-input')?.addEventListener('change', (e) => {
    state.bacDate = e.target.value || '2027-06-13';
    saveState();
    toast('تم تحديث تاريخ الامتحان');
    rerender();
  });

  root.querySelectorAll('[data-goal-toggle]').forEach(el => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-goal-delete]')) return;
      const g = state.dailyGoals.find(x => x.id === el.getAttribute('data-goal-toggle'));
      if (g) { g.done = !g.done; saveState(); rerender(); }
    });
  });

  root.querySelectorAll('[data-goal-delete]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.dailyGoals = state.dailyGoals.filter(x => x.id !== btn.getAttribute('data-goal-delete'));
      saveState();
      rerender();
    });
  });

  root.querySelector('#add-goal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#new-goal-input');
    const text = input.value.trim();
    if (!text) return;
    state.dailyGoals.push({ id: `dg-${Date.now()}`, text, done: false });
    saveState();
    toast('تمت إضافة هدف جديد');
    rerender();
  });
}
