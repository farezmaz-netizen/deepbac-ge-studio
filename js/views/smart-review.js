/* =====================================================================
   المراجعة الذكية — مستوحاة من deepbac.com/smart-review
   3 خطوات عملية: اختر درساً أو نقاط ضعفك ← أجب بأسلوبك ← تقييم فوري من 10
   مع بيان ما أصبتَ فيه وما فاتك + الإجابة النموذجية + حفظ سجل التقدّم محلياً!
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { FULL_LESSONS } from '../data/lessons/index.js';
import { state, saveState, escapeHtml, formatRich } from '../state.js';

let srSubject = 'accounting';
let srLessonId = 'acc-4';
let session = null; // { lessonId, items: [{ q, model, userAns, evalResult }], idx, finished }

const STOP = new Set(['في', 'من', 'على', 'إلى', 'عن', 'مع', 'او', 'أو', 'ثم', 'أن', 'ان', 'إن', 'لا', 'ما', 'هي', 'هو', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'كل', 'عند', 'بين', 'بعد', 'قبل', 'حتى', 'حيث', 'لكن', 'بل', 'قد', 'لم', 'لن', 'إذا', 'اذا', 'كما', 'له', 'لها', 'به', 'بها', 'فقط', 'دائما', 'يكون', 'تكون', 'الـ', 'le', 'la', 'les', 'un', 'une', 'des', 'et', 'ou', 'de', 'du', 'en', 'est', 'sont', 'pour', 'par', 'dans', 'the', 'and', 'for', 'with', 'that', 'this', 'are', 'from']);

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s%]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractKeywords(model) {
  const words = norm(model)
    .split(' ')
    .filter(w => (w.length >= 3 || /\d/.test(w)) && !STOP.has(w));
  const unique = [...new Set(words)];
  // Prioritize numbers + longer concept words
  unique.sort((a, b) => (/\d/.test(b) ? 2 : 0) - (/\d/.test(a) ? 2 : 0) || b.length - a.length);
  return unique.slice(0, 8);
}

function stemMatch(userNorm, kw) {
  if (userNorm.includes(kw)) return true;
  if (kw.startsWith('ال') && kw.length >= 5 && userNorm.includes(kw.slice(2))) return true;
  if (kw.length >= 5 && userNorm.includes(kw.slice(0, 4))) return true;
  return false;
}

function evaluateAnswer(userAns, model) {
  const uNorm = norm(userAns);
  if (uNorm.length < 3) {
    return { score: 0, matched: [], missed: extractKeywords(model).slice(0, 5), empty: true };
  }
  const keywords = extractKeywords(model);
  if (!keywords.length) return { score: 8, matched: ['محاولة مكتوبة'], missed: [], empty: false };
  const matched = [];
  const missed = [];
  for (const kw of keywords) {
    if (stemMatch(uNorm, kw)) matched.push(kw);
    else missed.push(kw);
  }
  const ratio = matched.length / keywords.length;
  // Generous pedagogical curve so real paraphrased answers score fairly!
  const raw = ratio >= 0.72 ? 10 : ratio >= 0.55 ? 8 : ratio >= 0.38 ? 7 : ratio >= 0.25 ? 5 : ratio > 0 ? 3 : 1;
  return { score: raw, matched, missed, empty: false };
}

function buildQuestions(lessonId) {
  const d = FULL_LESSONS[lessonId];
  if (!d) return [];
  const isLtr = lessonId.startsWith('fr-') || lessonId.startsWith('en-');
  const isFr = lessonId.startsWith('fr-');
  const items = [];

  if (d.quickCheck?.q && d.quickCheck?.a) {
    items.push({ tag: isLtr ? 'Active Recall' : 'استذكار أساسي', q: d.quickCheck.q, model: d.quickCheck.a, isLtr });
  }
  if (d.glossary?.length) {
    const g = d.glossary[0];
    items.push({
      tag: isLtr ? (isFr ? 'Définition' : 'Definition') : 'تعريف ومصطلح',
      q: isLtr ? (isFr ? `Définis avec tes propres mots : « ${g.term} »` : `Define in your own words: “${g.term}”`) : `عرّف بأسلوبك الخاص المصطلح التالي: «${g.term}»`,
      model: g.def,
      isLtr
    });
  }
  if (d.mistake) {
    items.push({
      tag: isLtr ? 'Trap Check' : 'كشف الفخ',
      q: isLtr ? (isFr ? 'Quel est le piège fréquent à éviter dans cette leçon ?' : 'What is the most common mistake in this lesson?') : 'ما أشهر خطأ أو فخ يجب تجنّبه في هذا الدرس يوم البكالوريا؟',
      model: d.mistake,
      isLtr
    });
  }
  if (d.miniPractice?.[0]) {
    items.push({
      tag: isLtr ? 'Application' : 'تطبيق عملي',
      q: d.miniPractice[0].q,
      model: d.miniPractice[0].a,
      isLtr
    });
  }
  return items.map(it => ({ ...it, userAns: '', evalResult: null }));
}

export function setSmartReviewLesson(lessonId) {
  if (!lessonId || !FULL_LESSONS[lessonId]) return;
  for (const s of SUBJECTS) {
    if (s.units.some(u => u.lessons.some(l => l.id === lessonId))) {
      srSubject = s.key;
      srLessonId = lessonId;
      session = { lessonId, items: buildQuestions(lessonId), idx: 0, finished: false };
      break;
    }
  }
}

export function renderSmartReview() {
  const s = SUBJECTS.find(x => x.key === srSubject) || SUBJECTS[0];
  const sLessons = s.units.flatMap(u => u.lessons.map(l => ({ ...l, term: u.term || '' })));
  if (!sLessons.some(l => l.id === srLessonId)) srLessonId = sLessons[0].id;

  const history = state.smartReviewHistory || {};
  const reviewedCount = Object.keys(history).length;
  const weakLessons = Object.entries(history)
    .filter(([, v]) => v.lastScore < 7)
    .map(([id, v]) => {
      const owner = SUBJECTS.find(sub => sub.units.some(u => u.lessons.some(l => l.id === id)));
      const title = owner?.units.flatMap(u => u.lessons).find(l => l.id === id)?.title || id;
      return { id, title, subjectName: owner?.shortName || '', score: v.lastScore };
    })
    .slice(0, 6);

  if (session) {
    const owner = SUBJECTS.find(sub => sub.units.some(u => u.lessons.some(l => l.id === session.lessonId))) || s;
    const lessonObj = owner.units.flatMap(u => u.lessons).find(l => l.id === session.lessonId);
    const total = session.items.length;

    if (session.finished) {
      const avg = Math.round((session.items.reduce((sum, x) => sum + (x.evalResult?.score || 0), 0) / Math.max(1, total)) * 10) / 10;
      const badgeCls = avg >= 8 ? 'badge-green' : avg >= 5 ? 'badge-amber' : 'badge-rose';
      return `
        <div class="db-container">
          <div class="card" style="max-width:780px;margin-inline:auto;text-align:center;display:flex;flex-direction:column;gap:16px;">
            <span class="badge ${badgeCls}" style="align-self:center;font-size:.9rem;padding:6px 16px;">النتيجة النهائية: <span class="ltr-num">${avg} / 10</span></span>
            <h1 style="color:var(--ap-navy);font-weight:900;font-size:1.5rem;">تقرير جلستك الذكية — ${escapeHtml(lessonObj?.title || '')}</h1>
            <p style="font-size:.9rem;color:var(--lp-muted);">${avg >= 8 ? 'ممتاز جداً! استرجاعك لهذه المعلومات صلب وجاهز للبكالوريا.' : avg >= 5 ? 'مستوى جيد! راجع النقاط الصفراء والحمراء أدناه لترفع العلامة إلى 10/10.' : 'مؤشر مفيد! أعد قراءة الشرح المفصّل لهذا الدرس ثم كرّر الجلسة بعد ساعة.'}</p>
            <div style="text-align:start;display:flex;flex-direction:column;gap:10px;">
              ${session.items.map((it, i) => `
                <div style="border:1px solid var(--ap-line);border-radius:14px;padding:12px 14px;background:#f8fafc;">
                  <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:4px;">
                    <strong style="font-size:.86rem;color:var(--ap-navy);">${i + 1}. ${escapeHtml(it.tag)}</strong>
                    <span class="badge ${it.evalResult.score >= 7 ? 'badge-green' : it.evalResult.score >= 5 ? 'badge-amber' : 'badge-rose'} ltr-num">${it.evalResult.score} / 10</span>
                  </div>
                  <p style="font-size:.84rem;color:#334155;margin-bottom:6px;">${formatRich(it.q)}</p>
                  <div style="font-size:.82rem;color:#065f46;background:#ecfdf5;padding:8px 10px;border-radius:10px;"><strong>النموذجية:</strong> ${formatRich(it.model)}</div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
              <button class="btn btn-primary" id="sr-retry-btn">إعادة الجلسة</button>
              <button class="btn btn-amber" data-nav="subject/${owner.key}">افتح شرح الدرس</button>
              <button class="btn btn-secondary" id="sr-exit-btn">اختر درساً آخر</button>
            </div>
          </div>
        </div>
      `;
    }

    const cur = session.items[session.idx];
    const dirAttr = cur.isLtr ? ' dir="ltr" class="lesson-ltr"' : '';
    return `
      <div class="db-container">
        <div class="card" style="max-width:780px;margin-inline:auto;display:flex;flex-direction:column;gap:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span class="badge badge-navy">${escapeHtml(owner.shortName)} · ${escapeHtml(lessonObj?.title || '')}</span>
            <span class="badge badge-cyan ltr-num">${session.idx + 1} / ${total}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.round(((session.idx + (cur.evalResult ? 1 : 0)) / total) * 100)}%;"></div></div>
          <div${dirAttr} style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:16px;padding:16px;">
            <span class="badge badge-amber" style="margin-bottom:8px;">${escapeHtml(cur.tag)}</span>
            <h2 style="font-size:1.12rem;font-weight:900;color:var(--ap-navy);line-height:1.7;">${formatRich(cur.q)}</h2>
          </div>

          ${!cur.evalResult ? `
            <form id="sr-answer-form" style="display:flex;flex-direction:column;gap:10px;">
              <textarea class="textarea" id="sr-textarea" rows="4" ${cur.isLtr ? 'dir="ltr"' : ''} placeholder="${cur.isLtr ? 'Write your answer in your own words...' : 'اكتب إجابتك بأسلوبك الخاص هنا (لا تقلق من الحرفية — نقيّم المعنى والكلمات المفتاحية من 10)...'}">${escapeHtml(cur.userAns)}</textarea>
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">
                <button class="btn btn-secondary btn-sm" type="button" id="sr-exit-btn">← خروج</button>
                <button class="btn btn-primary" type="submit">قيّم إجابتي الآن (من 10)</button>
              </div>
            </form>
          ` : `
            <div${dirAttr} class="sr-result-box">
              <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <strong style="font-size:1rem;color:var(--ap-navy);">تقييم إجابتك الفوري</strong>
                <span class="sr-score-pill ${cur.evalResult.score >= 8 ? 'is-high' : cur.evalResult.score >= 5 ? 'is-mid' : 'is-low'} ltr-num">${cur.evalResult.score} / 10</span>
              </div>
              <div style="font-size:.84rem;color:#334155;margin-bottom:10px;"><strong>إجابتك:</strong> ${escapeHtml(cur.userAns || '(فارغة)')}</div>
              ${cur.evalResult.matched.length ? `<div style="margin-bottom:8px;font-size:.83rem;color:#065f46;"><strong>✅ نقاط أصبتَ فيها:</strong> ${cur.evalResult.matched.map(m => `<span class="badge badge-green" style="margin:2px;">${escapeHtml(m)}</span>`).join('')}</div>` : ''}
              ${cur.evalResult.missed.length ? `<div style="margin-bottom:10px;font-size:.83rem;color:#991b1b;"><strong>⚠️ كلمات ومفاهيم فاتتك:</strong> ${cur.evalResult.missed.map(m => `<span class="badge badge-rose" style="margin:2px;">${escapeHtml(m)}</span>`).join('')}</div>` : ''}
              <div style="background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:12px;padding:12px;font-size:.9rem;line-height:1.85;color:#064e3b;">
                <strong>📖 الإجابة النموذجية:</strong><br/>${formatRich(cur.model)}
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" id="sr-exit-btn">← خروج</button>
              <button class="btn btn-navy" id="sr-next-btn">${session.idx + 1 >= total ? 'عرض النتيجة النهائية' : 'السؤال التالي →'}</button>
            </div>
          `}
        </div>
      </div>
    `;
  }

  return `
    <div class="db-container">
      <div class="vl-intro" style="padding-top:6px;">
        <span class="lp-kicker">مستوحى من المراجعة الذكية في DeepBac · استرجاع نشط مجاني</span>
        <h1>المراجعة الذكية — أسئلة تُقيَّم فوراً من 10</h1>
        <p>لا تكتفِ بالقراءة السلبية! اختر أي درس من الـ <strong>228 درساً</strong>، أجب عن الأسئلة المفتوحة بأسلوبك الخاص، واحصل فوراً على <strong>علامة من 10</strong> مع بيان ما أصبتَ فيه وما نسيتَه والإجابة النموذجية الكاملة.</p>
      </div>

      <div class="grid-3" style="margin-bottom:22px;">
        <div class="card" style="text-align:center;">
          <div style="font-size:1.5rem;margin-bottom:4px;">1️⃣</div>
          <strong style="color:var(--ap-navy);">اختر درساً أو نقطة ضعف</strong>
          <p style="font-size:.82rem;color:var(--lp-muted);margin-top:4px;">مادة + درس محدد، أو أعد مراجعة الدروس الأقل من 7/10.</p>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:1.5rem;margin-bottom:4px;">2️⃣</div>
          <strong style="color:var(--ap-navy);">أجب بأسلوبك الخاص</strong>
          <p style="font-size:.82rem;color:var(--lp-muted);margin-top:4px;">أسئلة استرجاع وتعريف وفخاخ وتطبيقات عملية.</p>
        </div>
        <div class="card" style="text-align:center;">
          <div style="font-size:1.5rem;margin-bottom:4px;">3️⃣</div>
          <strong style="color:var(--ap-navy);">تقييم فوري 0–10</strong>
          <p style="font-size:.82rem;color:var(--lp-muted);margin-top:4px;">كشف النقاط الناقصة + الإجابة النموذجية + حفظ مستواك.</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="card" style="display:flex;flex-direction:column;gap:14px;">
          <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.15rem;">ابدأ جلسة مراجعة ذكية جديدة</h2>
          <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">1. اختر المادة:</label>
          <select class="select" id="sr-subj-select">
            ${SUBJECTS.map(sub => `<option value="${sub.key}" ${sub.key === srSubject ? 'selected' : ''}>${escapeHtml(sub.name)} (معامل ${sub.coefficient})</option>`).join('')}
          </select>
          <label style="font-size:.84rem;font-weight:800;color:var(--ap-navy);">2. اختر الدرس:</label>
          <select class="select" id="sr-lesson-select">
            ${sLessons.map((l, idx) => {
              const prev = history[l.id];
              return `<option value="${l.id}" ${l.id === srLessonId ? 'selected' : ''}>${idx + 1}. ${escapeHtml(l.title)}${prev ? ` [آخر نتيجة: ${prev.lastScore}/10]` : ''}</option>`;
            }).join('')}
          </select>
          <button class="btn btn-primary" id="sr-start-btn" style="align-self:flex-start;">🚀 ابدأ الجلسة الآن (4 أسئلة من 10)</button>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.12rem;">دروس تحتاج تثبيتاً (أقل من 7/10)</h2>
            <span class="badge badge-cyan ltr-num">${reviewedCount} درس مراجَع</span>
          </div>
          ${weakLessons.length ? weakLessons.map(w => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:10px 12px;">
              <div>
                <strong style="display:block;font-size:.86rem;color:#7f1d1d;">${escapeHtml(w.title)}</strong>
                <span style="font-size:.74rem;color:#991b1b;">${escapeHtml(w.subjectName)} · آخر نتيجة: ${w.score}/10</span>
              </div>
              <button class="btn btn-navy btn-sm" data-sr-quick="${w.id}">أعدها</button>
            </div>
          `).join('') : `
            <div style="background:#f0fdfa;border:1px dashed #14b8a6;border-radius:14px;padding:18px;text-align:center;color:#0f766e;font-size:.86rem;">
              ${reviewedCount ? 'رائع! كل الدروس التي راجعتها حتى الآن ≥ 7/10 🎉' : 'لا توجد دروس ضعيفة مسجّلة بعد — ابدأ أول جلسة مراجعة ذكية على اليمين!'}
            </div>
          `}
        </div>
      </div>
    </div>
  `;
}

export function bindSmartReview(root, { rerender, toast }) {
  root.querySelector('#sr-subj-select')?.addEventListener('change', (e) => {
    srSubject = e.target.value;
    const sub = SUBJECTS.find(x => x.key === srSubject) || SUBJECTS[0];
    srLessonId = sub.units[0].lessons[0].id;
    rerender();
  });

  root.querySelector('#sr-lesson-select')?.addEventListener('change', (e) => {
    srLessonId = e.target.value;
  });

  root.querySelector('#sr-start-btn')?.addEventListener('click', () => {
    session = { lessonId: srLessonId, items: buildQuestions(srLessonId), idx: 0, finished: false };
    rerender();
  });

  root.querySelectorAll('[data-sr-quick]').forEach(btn => {
    btn.addEventListener('click', () => {
      setSmartReviewLesson(btn.getAttribute('data-sr-quick'));
      rerender();
    });
  });

  root.querySelector('#sr-answer-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = root.querySelector('#sr-textarea')?.value || '';
    const cur = session.items[session.idx];
    cur.userAns = val;
    cur.evalResult = evaluateAnswer(val, cur.model);
    rerender();
  });

  root.querySelector('#sr-next-btn')?.addEventListener('click', () => {
    if (session.idx + 1 >= session.items.length) {
      session.finished = true;
      const avg = Math.round((session.items.reduce((sum, x) => sum + (x.evalResult?.score || 0), 0) / Math.max(1, session.items.length)) * 10) / 10;
      const prev = state.smartReviewHistory[session.lessonId];
      state.smartReviewHistory[session.lessonId] = {
        bestScore: Math.max(prev?.bestScore || 0, avg),
        lastScore: avg,
        attempts: (prev?.attempts || 0) + 1,
        lastAt: Date.now()
      };
      const xpGain = avg >= 7 ? 15 : 5;
      state.xp += xpGain;
      saveState();
      toast(`تم تسجيل مراجعتك الذكية: ${avg}/10 (+${xpGain} XP)`);
    } else {
      session.idx += 1;
    }
    rerender();
  });

  root.querySelector('#sr-retry-btn')?.addEventListener('click', () => {
    session = { lessonId: session.lessonId, items: buildQuestions(session.lessonId), idx: 0, finished: false };
    rerender();
  });

  root.querySelector('#sr-exit-btn')?.addEventListener('click', () => {
    session = null;
    rerender();
  });
}
