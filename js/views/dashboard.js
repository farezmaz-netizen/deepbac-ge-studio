/* =====================================================================
   الرئيسية — مطابقة لتصميم .lp-hero و .lp-show في deepbac.com
   مخصّصة بالكامل لشعبة تسيير واقتصاد فقط
   ===================================================================== */

import { SUBJECTS, getSubjectStats } from '../data/curriculum.js';
import { state, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

const BOOK_COLORS = {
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

const BOOK_ICONS = {
  accounting: '📊',
  economics: '📈',
  math: '📐',
  law: '⚖️',
  history: '🌍',
  philosophy: '🧠',
  islamic: '🕌',
  arabic: '📖',
  french: '🇫🇷',
  english: '🇬🇧'
};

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

  return `
    <section class="lp-hero">
      <div class="lp-hero-inner">
        <div>
          <span class="lp-kicker">منصة بكالوريا 2027 · شعبة تسيير واقتصاد فقط</span>
          <h1 class="lp-h1">كل مراجعة <span class="lp-grad">تسيير واقتصاد</span> في مكان واحد</h1>
          <p class="lp-sub">كل شيء مدمج أصلياً داخل التطبيق: 228 درساً مشروحاً، 408 ملفات PDF رسمية (2008–2026) تُفتح بقارئ الجهاز الأصلي وPDF.js، الأستاذ الشامل، <strong>مختبر الذاكرة والخيال</strong>، و43 مصدراً موثقاً.</p>
          <div class="lp-cta-row">
            <button class="lp-btn-primary" data-nav="memory">مختبر الذاكرة واللعب (جديد)</button>
            <button class="lp-btn-ghost" data-nav="exams">البكالوريات PDF (408)</button>
            ${state.errorNotebook?.length ? `<button class="btn btn-amber btn-sm" data-nav="tutor/errors">دفتر أخطائي (${state.errorNotebook.length})</button>` : ''}
          </div>
          <div class="lp-stats-strip">
            <div class="lp-stat"><strong class="tabular">228</strong><span>درساً مشروحاً + كتيّبات PDF</span></div>
            <div class="lp-stat"><strong class="tabular">408</strong><span>ملف PDF رسمي (2008–2026)</span></div>
            <div class="lp-stat"><strong class="tabular">68</strong><span>تمريناً تفاعلياً + 3 محاكيات</span></div>
            <div class="lp-stat"><strong class="tabular">34</strong><span>مجموع المعاملات</span></div>
          </div>
        </div>

        <div class="lp-show-wrap">
          <div class="lp-show-flag">بكالوريا 2027 · تسيير واقتصاد</div>
          <div class="lp-show">
            <div class="lp-show-top">
              <div>
                <div style="font-size:.78rem;color:#99f6e4;font-weight:700;">لوحة تقدّمك المحلية</div>
                <h2 style="font-size:1.25rem;font-weight:900;margin-top:2px;">تابع رحلتك نحو النجاح</h2>
                <p style="font-size:.82rem;opacity:.8;margin-top:4px;"><span class="ltr-num">${doneCount} / ${stats.lessons}</span> درس · <span class="ltr-num">${state.xp} XP</span> · ${state.solvedExams.length} موضوع محلول</p>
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
      <section class="pe-cat-section" style="margin-top:8px;">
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

      <section class="grid-2" style="margin-top:28px;">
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
          <h2 style="color:var(--ap-navy);font-size:1.12rem;font-weight:800;margin-bottom:12px;">وصول مباشر لكل أقسام التطبيق</h2>
          <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;" data-nav="exams">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;">📄</div>
              <div><strong style="font-size:.88rem;display:block;color:var(--ap-navy);">مواضيع البكالوريا</strong><span style="font-size:.74rem;color:var(--lp-muted);">2008–2026 مع الحل</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;" data-nav="tools">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;">🧮</div>
              <div><strong style="font-size:.88rem;display:block;color:var(--ap-navy);">حاسبة المعدل</strong><span style="font-size:.74rem;color:var(--lp-muted);">القرار 186 (34)</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;" data-nav="exercises/cards">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;">⚡</div>
              <div><strong style="font-size:.88rem;display:block;color:var(--ap-navy);">المراجعة الذكية</strong><span style="font-size:.74rem;color:var(--lp-muted);">26 بطاقة حفظ</span></div>
            </button>
            <button class="ex-subject-card" style="grid-template-columns:40px minmax(0,1fr);padding:12px;" data-nav="wellness">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;">🧘</div>
              <div><strong style="font-size:.88rem;display:block;color:var(--ap-navy);">نصائح البكالوريا</strong><span style="font-size:.74rem;color:var(--lp-muted);">بومودورو + تنفّس</span></div>
            </button>
            <button class="ex-subject-card" style="grid-column:1 / -1;grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#6366f1;background:linear-gradient(135deg,#eef2ff,#f0fdfa);" data-nav="memory">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#e0e7ff;">🏰</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">مختبر الذاكرة والخيال (قصور الذاكرة · SM-2 · فاينمان · لعبة 20/20)</strong><span style="font-size:.75rem;color:#4338ca;">أقوى تقنيات الذاكرة العالمية + تحديات ومكافآت يومية</span></div>
            </button>
            <button class="ex-subject-card" style="grid-column:1 / -1;grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#0f766e;background:#f0fdfa;" data-nav="memory/sources">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#ccfbf1;">🌐</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">دليل المصادر الموثوقة (43 مصدراً: مواقع · يوتيوب · تيليغرام · فيسبوك)</strong><span style="font-size:.75rem;color:#0f766e;">مع قاعدة 1+1+1 لحمايتك من التشتت</span></div>
            </button>
            <button class="ex-subject-card" style="grid-column:1 / -1;grid-template-columns:40px minmax(0,1fr);padding:12px;border-color:#06b6d4;background:#ecfeff;" data-nav="library">
              <div class="ex-icon-box" style="width:40px;height:40px;font-size:1.1rem;background:#cffafe;">📂</div>
              <div><strong style="font-size:.9rem;display:block;color:var(--ap-navy);">ملفاتي الخاصة (أضف وثبّت PDF أو صور أو أي صيغة)</strong><span style="font-size:.75rem;color:#0e7490;">حفظ دائم على هاتفك + قراءة عربية 100% دقيقة</span></div>
            </button>
          </div>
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
