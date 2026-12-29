/* =====================================================================
   مختبر الذاكرة والخيال والتدريس الحديث (#memory)
   1) قصر الذاكرة التفاعلي  2) التكرار المتباعد SM-2  3) معلم فاينمان
   4) القصص والشفرات العجيبة  5) العصر الذهني Blurting  6) لعبة أسطورة 20/20
   7) دليل المصادر الشاملة (مواقع · يوتيوب · تيليغرام · فيسبوك)
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { CURATED_SOURCES, ANTI_DISTRACTION_RULE } from '../data/curated-sources.js';
import {
  MEMORY_PALACES,
  SRS_DECK,
  FEYNMAN_TOPICS,
  MNEMONIC_STORIES,
  BLURTING_PROMPTS,
  ARENA_QUESTIONS
} from '../data/memory-lab.js';
import { state, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

let memTab = 'palace'; // palace | srs | feynman | stories | blurt | arena | sources

// Palace state
let activePalaceId = MEMORY_PALACES[0].id;
let activeLocusId = MEMORY_PALACES[0].loci[0].id;
let blindMode = false;
let blindRevealed = false;

// SM-2 state
let srsSubj = 'all';
let srsFlipped = false;

// Feynman state
let feyIdx = 0;
let feyResult = null;
let feyDraft = '';

// Stories state
let flippedStories = new Set();

// Blurting state
let blurtIdx = 0;
let blurtSecs = 300;
let blurtTimer = null;
let blurtRunning = false;
let blurtReveal = false;
let blurtDraft = '';
let blurtChecked = new Set();

// Arena game state
let arenaActive = false;
let arenaEnded = false;
let arenaDeck = [];
let arenaIdx = 0;
let arenaScore = 0;
let arenaLives = 3;
let arenaCombo = 0;
let arenaTimer = null;
let arenaSecs = 30;
let arenaUsed50 = false;
let arenaUsedHint = false;
let arenaHiddenOpts = new Set();
let arenaShowHint = false;
let arenaFeedback = null; // { ok, correctIdx }
let arenaNewRecord = false;

// Sources state
let srcPlatform = 'all';
let srcSubj = 'all';

export function setMemoryTab(tab) {
  if (['palace', 'srs', 'feynman', 'stories', 'blurt', 'arena', 'sources'].includes(tab)) {
    memTab = tab;
  }
}

export function stopMemoryTimers() {
  if (blurtTimer) { clearInterval(blurtTimer); blurtTimer = null; }
  if (arenaTimer) { clearInterval(arenaTimer); arenaTimer = null; }
  blurtRunning = false;
}

const stopTimers = stopMemoryTimers;

function subjLabel(key) {
  if (key === 'all') return 'شامل لكل المواد';
  return SUBJECTS.find(s => s.key === key)?.shortName || key;
}

function spawnConfetti() {
  const wrap = document.createElement('div');
  wrap.className = 'confetti-burst';
  const colors = ['#1ecad3', '#ffb300', '#10b981', '#ec4899', '#6366f1', '#f97316'];
  for (let i = 0; i < 36; i++) {
    const p = document.createElement('i');
    p.style.left = `${10 + Math.random() * 80}%`;
    p.style.background = colors[i % colors.length];
    p.style.animationDelay = `${Math.random() * 0.35}s`;
    p.style.transform = `rotate(${Math.random() * 360}deg)`;
    wrap.appendChild(p);
  }
  document.body.appendChild(wrap);
  setTimeout(() => wrap.remove(), 2200);
}

// ---------- SM-2 Core Algorithm ----------
function getSrsEntry(id) {
  return state.srsState[id] || { reps: 0, interval: 0, ef: 2.5, due: 0 };
}

function previewSrsInterval(entry, quality) {
  if (quality < 3) return 'إعادة اليوم';
  let reps = entry.reps || 0;
  let interval = entry.interval || 0;
  const ef = entry.ef || 2.5;
  if (reps === 0) interval = 1;
  else if (reps === 1) interval = 6;
  else interval = Math.max(1, Math.round(interval * ef));
  return interval === 1 ? 'غداً (1 يوم)' : `بعد ${interval} أيام`;
}

function applySrsReview(id, quality) {
  const cur = getSrsEntry(id);
  let { reps = 0, interval = 0, ef = 2.5 } = cur;
  if (quality < 3) {
    reps = 0;
    interval = 1;
  } else {
    if (reps === 0) interval = 1;
    else if (reps === 1) interval = 6;
    else interval = Math.max(1, Math.round(interval * ef));
    reps += 1;
    state.xp += quality === 5 ? 8 : 5;
  }
  ef = Math.max(1.3, Number((ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2)));
  const due = quality < 3 ? Date.now() + 60 * 1000 : Date.now() + interval * 86400000;
  state.srsState[id] = { reps, interval, ef, due };
  saveState();
}

function getRank(score) {
  if (score >= 400) return { title: 'أسطورة البكالوريا 20/20', icon: '👑' };
  if (score >= 250) return { title: 'خبير المحاسبة الذهبي', icon: '🏆' };
  if (score >= 140) return { title: 'فارس الاقتصاد والمناجمنت', icon: '⚔️' };
  if (score >= 60) return { title: 'بطل المراجعة الذكية', icon: '🚀' };
  return { title: 'مبتدئ طموح', icon: '🌱' };
}

function renderPalaceTab() {
  const palace = MEMORY_PALACES.find(p => p.id === activePalaceId) || MEMORY_PALACES[0];
  const locus = palace.loci.find(l => l.id === activeLocusId) || palace.loci[0];
  const totalLoci = MEMORY_PALACES.reduce((a, p) => a + p.loci.length, 0);
  const masteredCount = state.palaceMastered.length;
  const isMastered = state.palaceMastered.includes(locus.id);

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${MEMORY_PALACES.map(p => `
            <button class="pes-chip ${p.id === palace.id ? 'is-active' : ''}" data-pick-palace="${p.id}">${p.emoji} ${escapeHtml(p.name)}</button>
          `).join('')}
        </div>
        <span class="badge badge-green ltr-num">${masteredCount} / ${totalLoci} محطة متقنة</span>
      </div>

      <section class="palace-hero" style="background:${palace.theme};">
        <div>
          <span class="reader-pill-glass">تقنية أبطال الذاكرة العالميين (Method of Loci)</span>
          <h2 style="font-size:1.35rem;font-weight:900;margin-top:8px;">${palace.emoji} ${escapeHtml(palace.name)}</h2>
          <p style="font-size:.9rem;opacity:.92;margin-top:4px;">${escapeHtml(palace.intro)}</p>
        </div>
        <button class="btn ${blindMode ? 'btn-amber' : 'btn-secondary'} btn-sm" id="palace-blind-toggle">
          ${blindMode ? 'إلغاء الاختبار الأعمى' : '🙈 اختبار أعمى للذاكرة'}
        </button>
      </section>

      <div class="palace-map">
        ${palace.loci.map((l, idx) => {
          const act = l.id === locus.id;
          const dn = state.palaceMastered.includes(l.id);
          return `
            <button class="palace-node ${act ? 'is-active' : ''} ${dn ? 'is-done' : ''}" data-pick-locus="${l.id}">
              <span class="palace-step-num">${dn ? '✓' : idx + 1}</span>
              <span class="palace-node-ico">${l.icon}</span>
              <strong>${escapeHtml(l.room)}</strong>
            </button>
          `;
        }).join('')}
      </div>

      <article class="card palace-stage-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="palace-big-ico">${locus.icon}</div>
            <div>
              <span class="badge badge-cyan">${escapeHtml(locus.room)}</span>
              <h3 style="color:var(--ap-navy);font-weight:900;font-size:1.18rem;margin-top:3px;">${escapeHtml(locus.label)}</h3>
            </div>
          </div>
          <button class="btn ${isMastered ? 'btn-navy' : 'btn-primary'} btn-sm" id="palace-mark-btn">
            ${isMastered ? '✓ محفورة في ذاكرتي' : 'حفرت الصورة! (+10 XP)'}
          </button>
        </div>

        <div class="palace-scene-box">
          <strong>🎬 المشهد الخيالي (أغمض عينيك 5 ثوانٍ وتخيّله!):</strong>
          <p>${escapeHtml(locus.image)}</p>
        </div>

        ${(!blindMode || blindRevealed) ? `
          <div class="palace-rule-box">
            <strong>📌 القاعدة الرسمية المرتبطة بالمحطة:</strong>
            <p>${escapeHtml(locus.rule)}</p>
          </div>
        ` : `
          <div style="text-align:center;padding:18px;background:#f8fafc;border:2px dashed #94a3b8;border-radius:16px;">
            <p style="font-size:.9rem;color:#475569;margin-bottom:10px;">تذكّر القاعدة انطلاقاً من المشهد أعلاه قبل الكشف!</p>
            <button class="btn btn-amber btn-sm" id="palace-reveal-btn">اكشف القاعدة الرسمية</button>
          </div>
        `}
      </article>
    </div>
  `;
}

function renderSrsTab() {
  const now = Date.now();
  const pool = SRS_DECK.filter(c => srsSubj === 'all' || c.subject === srsSubj);
  const dueCards = pool.filter(c => getSrsEntry(c.id).due <= now);
  const masteredCards = SRS_DECK.filter(c => (getSrsEntry(c.id).reps || 0) >= 2).length;
  const card = dueCards[0] || null;
  const entry = card ? getSrsEntry(card.id) : null;

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div class="pes-filter-box">
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button class="pes-chip ${srsSubj === 'all' ? 'is-active' : ''}" data-srs-subj="all">الكل (${SRS_DECK.length})</button>
          ${SUBJECTS.map(s => `<button class="pes-chip ${srsSubj === s.key ? 'is-active' : ''}" data-srs-subj="${s.key}">${escapeHtml(s.shortName)}</button>`).join('')}
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="badge badge-amber">مستحقة الآن: ${dueCards.length}</span>
          <span class="badge badge-green ltr-num">راسخة: ${masteredCards} / ${SRS_DECK.length}</span>
        </div>
      </div>

      ${card ? `
        <div class="srs-card-wrap">
          <div class="srs-card ${srsFlipped ? 'is-flipped' : ''}" id="srs-flip-area">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span class="badge badge-cyan">${escapeHtml(subjLabel(card.subject))}</span>
              <span style="font-size:.76rem;color:var(--lp-muted);font-weight:700;">خوارزمية SM-2 · معامل السهولة ${(entry.ef || 2.5).toFixed(2)}</span>
            </div>
            <div class="srs-question">${escapeHtml(card.front)}</div>
            ${srsFlipped ? `
              <div class="srs-answer">${escapeHtml(card.back)}</div>
            ` : `
              <button class="btn btn-primary" id="srs-reveal-btn" style="margin-top:16px;">أظهر الإجابة وقيّم تذكّرك</button>
            `}
          </div>

          ${srsFlipped ? `
            <div class="srs-rating-grid">
              <button class="srs-rate is-again" data-srs-q="0"><strong>نسيتها</strong><span>${previewSrsInterval(entry, 0)}</span></button>
              <button class="srs-rate is-hard" data-srs-q="3"><strong>صعبة</strong><span>${previewSrsInterval(entry, 3)}</span></button>
              <button class="srs-rate is-good" data-srs-q="4"><strong>جيدة</strong><span>${previewSrsInterval(entry, 4)}</span></button>
              <button class="srs-rate is-easy" data-srs-q="5"><strong>سهلة جداً</strong><span>${previewSrsInterval(entry, 5)}</span></button>
            </div>
          ` : ''}
        </div>
      ` : `
        <div class="card" style="text-align:center;padding:38px;">
          <div style="font-size:3rem;">🎉</div>
          <h3 style="color:var(--ap-navy);font-weight:900;margin:8px 0 4px;">أنهيت جميع البطاقات المستحقة اليوم!</h3>
          <p style="color:var(--lp-muted);font-size:.9rem;margin-bottom:14px;">خوارزمية SM-2 حفظت مواعيد مراجعتك القادمة تلقائياً لتصل للبكالوريا بذاكرة فولاذية.</p>
          <button class="btn btn-secondary btn-sm" id="srs-reset-due">إعادة تدريب كل البطاقات الآن</button>
        </div>
      `}
    </div>
  `;
}

function renderFeynmanTab() {
  const topic = FEYNMAN_TOPICS[feyIdx % FEYNMAN_TOPICS.length];
  const doneCount = state.feynmanDone.length;

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div class="pes-filter-box">
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${FEYNMAN_TOPICS.map((t, i) => `
            <button class="pes-chip ${i === feyIdx ? 'is-active' : ''}" data-fey-idx="${i}">
              ${state.feynmanDone.includes(t.id) ? '✓ ' : ''}${escapeHtml(t.title)}
            </button>
          `).join('')}
        </div>
        <span class="badge badge-green ltr-num">${doneCount} / ${FEYNMAN_TOPICS.length} متقن</span>
      </div>

      <article class="card" style="border-top:5px solid #6366f1;">
        <span class="badge badge-cyan" style="margin-bottom:6px;">تقنية فاينمان: إن لم تستطع تبسيطها، لم تفهمها بعد!</span>
        <h2 style="font-size:1.25rem;font-weight:900;color:var(--ap-navy);">${escapeHtml(topic.title)}</h2>
        <p style="font-size:.94rem;color:#334155;margin:6px 0 12px;">🎤 <strong>التحدي:</strong> ${escapeHtml(topic.prompt)}</p>

        <textarea id="fey-textarea" class="textarea" rows="5" placeholder="اشرح الفكرة هنا بأسلوبك البسيط وكأنك أستاذ يشرحها لأخيه الصغير...">${escapeHtml(feyDraft)}</textarea>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
          <button class="btn btn-primary" id="fey-check-btn">قيّم شرحي كأستاذ (+20 XP)</button>
          <button class="btn btn-secondary btn-sm" id="fey-show-analogy">أظهر تشبيه الأستاذ الممتع</button>
        </div>

        ${feyResult ? `
          <div class="tutor-verdict ${feyResult.pct >= 60 ? 'is-ok' : 'is-close'}" style="margin-top:14px;">
            <div class="tutor-verdict-head">
              <span class="tutor-avatar">ف</span>
              <div>
                <strong>نتيجة التبسيط والمفاهيم: ${feyResult.pct}% (${feyResult.found.length} / ${topic.keywords.length} مفاهيم أساسية)</strong>
                <p>${escapeHtml(feyResult.msg)}</p>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${feyResult.found.map(k => `<span class="badge badge-green">✓ ${escapeHtml(k)}</span>`).join('')}
              ${feyResult.missing.map(k => `<span class="badge badge-rose">مفقود: ${escapeHtml(k)}</span>`).join('')}
            </div>
            <div class="palace-scene-box" style="margin-top:6px;">
              <strong>💡 تشبيه الأستاذ المبسّط (للتثبيت الأبدي):</strong>
              <p>${escapeHtml(topic.analogy)}</p>
            </div>
          </div>
        ` : ''}
      </article>
    </div>
  `;
}

function renderStoriesTab() {
  const allStories = [
    ...state.customMnemonics.map(m => ({ ...m, custom: true })),
    ...MNEMONIC_STORIES
  ];
  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <section class="card" style="background:linear-gradient(135deg,#fffbeb,#fef3c7);border-color:#fcd34d;">
        <h3 style="color:#92400e;font-weight:900;margin-bottom:8px;">✨ اصنع شفرتك أو قصتك الخيالية الخاصة!</h3>
        <form id="custom-mn-form" style="display:flex;flex-direction:column;gap:8px;">
          <div class="grid-2">
            <input id="mn-title" class="input" placeholder="عنوان القاعدة (مثلاً: شروط عقد البيع)" required />
            <input id="mn-code" class="input" placeholder="الشفرة أو الاختصار (مثلاً: ر-م-س-ش)" required />
          </div>
          <textarea id="mn-story" class="textarea" rows="2" placeholder="اكتب قصة مضحكة أو خيالية لا تُنسى تربط عناصر الدرس..." required></textarea>
          <div><button class="btn btn-amber btn-sm" type="submit">حفظ القصة في ذاكرتي (+10 XP)</button></div>
        </form>
      </section>

      <div class="grid-2">
        ${allStories.map(m => {
          const isOpen = flippedStories.has(m.id);
          return `
            <article class="card mn-card ${m.custom ? 'is-custom' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
                <div>
                  <span class="badge ${m.custom ? 'badge-amber' : 'badge-cyan'}">${m.custom ? 'قصتك الخاصة ✨' : escapeHtml(subjLabel(m.subject))}</span>
                  <h3 style="color:var(--ap-navy);font-weight:900;font-size:1rem;margin-top:4px;">${escapeHtml(m.title)}</h3>
                </div>
                ${m.custom ? `<button class="btn btn-secondary btn-sm" data-del-mn="${m.id}" style="color:#dc2626;">حذف</button>` : ''}
              </div>
              <div class="mn-code-pill">${escapeHtml(m.code)}</div>
              ${isOpen
                ? `<p style="font-size:.9rem;line-height:1.8;color:#1e293b;background:#f8fafc;border-radius:12px;padding:12px;">${escapeHtml(m.story)}</p>`
                : `<button class="btn btn-primary btn-sm" data-flip-mn="${m.id}">اكشف القصة الخيالية 🎬</button>`
              }
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderBlurtTab() {
  const prompt = BLURTING_PROMPTS[blurtIdx % BLURTING_PROMPTS.length];
  const mins = String(Math.floor(blurtSecs / 60)).padStart(2, '0');
  const secs = String(blurtSecs % 60).padStart(2, '0');
  const pct = Math.round((blurtChecked.size / prompt.checklist.length) * 100);

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;flex-wrap:wrap;gap:6px;">
        ${BLURTING_PROMPTS.map((p, i) => `
          <button class="pes-chip ${i === blurtIdx ? 'is-active' : ''}" data-blurt-idx="${i}">${escapeHtml(p.title)}</button>
        `).join('')}
      </div>

      <article class="card" style="border-top:5px solid #06b6d4;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;">
          <div>
            <span class="badge badge-cyan" style="margin-bottom:4px;">تقنية العصر الذهني (Blurting Method — الاستذكار النشط!)</span>
            <h2 style="color:var(--ap-navy);font-weight:900;font-size:1.2rem;">${escapeHtml(prompt.title)}</h2>
          </div>
          <div class="blurt-clock tabular">${mins}:${secs}</div>
        </div>

        <p style="font-size:.88rem;color:#475569;margin-bottom:10px;">أغلق كل الملخصات! اكتب في 5 دقائق كل قانون أو تاريخ أو رقم تتذكره حول هذا المحور، ثم اضغط «كشف القائمة» لمقارنة ذاكرتك!</p>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <button class="btn btn-primary btn-sm" id="blurt-toggle-timer">${blurtRunning ? 'إيقاف مؤقت' : 'ابدأ العدّاد (5 دقائق)'}</button>
          <button class="btn btn-secondary btn-sm" id="blurt-reset-timer">إعادة ضبط</button>
          <button class="btn btn-amber btn-sm" id="blurt-reveal-btn">انتهيت — أظهر قائمة التحقق</button>
        </div>

        <textarea id="blurt-text" class="textarea" rows="5" placeholder="فرّغ كل ما في ذاكرتك هنا بسرعة دون خوف من الأخطاء...">${escapeHtml(blurtDraft)}</textarea>

        ${blurtReveal ? `
          <div style="margin-top:16px;padding:14px;background:#f0fdf4;border:1.5px solid #86efac;border-radius:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="color:#166534;">علّم العناصر التي تذكّرتها فعلاً:</strong>
              <span class="badge badge-green ltr-num">${pct}% تذكّر</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${prompt.checklist.map((item, idx) => `
                <label style="display:flex;align-items:center;gap:8px;font-size:.9rem;cursor:pointer;">
                  <input type="checkbox" data-blurt-chk="${idx}" ${blurtChecked.has(idx) ? 'checked' : ''} />
                  <span>${escapeHtml(item)}</span>
                </label>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </article>
    </div>
  `;
}

function renderArenaTab() {
  const rank = getRank(state.arenaHighScore || 0);
  if (!arenaActive && !arenaEnded) {
    return `
      <section class="arena-lobby">
        <div style="font-size:3.5rem;">🎮</div>
        <h2 style="font-size:1.8rem;font-weight:900;">تحدي «أسطورة البكالوريا 20/20»</h2>
        <p style="max-width:560px;opacity:.92;line-height:1.8;">لعبة سرعة وحماس تجمع أهم فخاخ وأرقام شعبة تسيير واقتصاد! لديك <strong>3 قلوب ❤️❤️❤️</strong> و<strong>30 ثانية</strong> لكل سؤال، مع <strong>مضاعف كومبو حتى ×4</strong> ووسيلتي مساعدة: <strong>حذف إجابتين (50:50)</strong> و<strong>تلميح الأستاذ</strong>!</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin:10px 0;">
          <span class="reader-pill-amber">أعلى نتيجة: ${state.arenaHighScore || 0} نقطة</span>
          <span class="reader-pill-glass">${rank.icon} رتبتك: ${escapeHtml(rank.title)}</span>
        </div>
        <button class="lp-btn-primary" id="arena-start-btn" style="font-size:1rem;padding:13px 28px;">ابدأ التحدي الآن!</button>
      </section>
    `;
  }

  if (arenaEnded) {
    const newBest = arenaNewRecord;
    const endRank = getRank(arenaScore);
    return `
      <section class="arena-lobby">
        <div style="font-size:3.5rem;">${arenaLives > 0 ? '🏆' : '💪'}</div>
        <h2 style="font-size:1.7rem;font-weight:900;">${arenaLives > 0 ? 'أسطوري! أنهيت الجولة!' : 'جولة قوية — حاول مجدداً!'}</h2>
        <div style="font-size:2.4rem;font-weight:900;color:#fcd34d;" class="tabular">${arenaScore} نقطة</div>
        <p>${newBest ? '🎉 رقم قياسي جديد محفوظ في جهازك!' : `أعلى رقم مسجّل: ${state.arenaHighScore || 0}`} · رتبتك: ${endRank.icon} <strong>${escapeHtml(endRank.title)}</strong></p>
        <button class="lp-btn-primary" id="arena-start-btn">العب جولة جديدة</button>
      </section>
    `;
  }

  const q = arenaDeck[arenaIdx];
  const pctTime = Math.max(0, Math.round((arenaSecs / 30) * 100));
  const mult = Math.min(4, 1 + Math.floor(arenaCombo / 2));

  return `
    <article class="card arena-play">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="font-size:1.15rem;">${'❤️'.repeat(arenaLives)}${'🤍'.repeat(3 - arenaLives)}</span>
          <span class="badge badge-navy tabular">سؤال ${arenaIdx + 1} / ${arenaDeck.length}</span>
          <span class="badge badge-cyan">${escapeHtml(subjLabel(q.s))}</span>
        </div>
        <div style="display:flex;align-items:center;gap:8px;">
          ${arenaCombo >= 2 ? `<span class="badge badge-amber">🔥 كومبو ×${mult}</span>` : ''}
          <strong class="tabular" style="font-size:1.1rem;color:var(--ap-navy);">${arenaScore} نقطة</strong>
        </div>
      </div>

      <div class="arena-time-track"><div class="arena-time-fill ${arenaSecs <= 8 ? 'is-low' : ''}" style="width:${pctTime}%;"></div></div>
      <div style="text-align:center;font-size:.78rem;font-weight:800;color:${arenaSecs <= 8 ? '#dc2626' : '#475569'};margin:4px 0 12px;" class="tabular">⏱ ${arenaSecs} ثانية متبقية</div>

      <div class="ex-question-box" style="margin-bottom:14px;">
        <p style="font-size:1.08rem;font-weight:800;color:#0f172a;">${escapeHtml(q.q)}</p>
      </div>

      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <button class="btn btn-secondary btn-sm" id="arena-50-btn" ${arenaUsed50 || arenaFeedback ? 'disabled' : ''}>حذف إجابتين (50:50)</button>
        <button class="btn btn-amber btn-sm" id="arena-hint-btn" ${arenaUsedHint || arenaFeedback ? 'disabled' : ''}>💡 تلميح الأستاذ</button>
      </div>
      ${arenaShowHint ? `<div class="tutor-hint-box" style="margin-bottom:12px;">💡 ${escapeHtml(q.hint)}</div>` : ''}

      <div class="grid-2">
        ${q.opts.map((opt, idx) => {
          if (arenaHiddenOpts.has(idx)) return `<div style="opacity:.25;border:1px dashed #cbd5e1;border-radius:14px;padding:12px;text-align:center;">— محذوف —</div>`;
          let cls = '';
          if (arenaFeedback) {
            if (idx === arenaFeedback.correctIdx) cls = 'is-correct';
            else if (idx === arenaFeedback.pickedIdx && !arenaFeedback.ok) cls = 'is-wrong';
          }
          return `<button class="ex-option ${cls}" data-arena-pick="${idx}" ${arenaFeedback ? 'disabled' : ''}><span>${escapeHtml(opt)}</span></button>`;
        }).join('')}
      </div>

      ${arenaFeedback ? `
        <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-top:12px;border-top:1px solid var(--ap-line);">
          <strong style="color:${arenaFeedback.ok ? '#047857' : '#b91c1c'};">${arenaFeedback.ok ? `ممتاز! +${arenaFeedback.pts} نقطة 🔥` : `أخطأت! التذكير: ${escapeHtml(q.hint)}`}</strong>
          <button class="btn btn-primary btn-sm" id="arena-next-btn">${arenaIdx + 1 >= arenaDeck.length || arenaLives <= 0 ? 'عرض النتيجة' : 'السؤال التالي ←'}</button>
        </div>
      ` : ''}
    </article>
  `;
}

function renderSourcesTab() {
  const countByPlat = (id) => id === 'all' ? CURATED_SOURCES.length : CURATED_SOURCES.filter(x => x.platform === id).length;
  const platforms = [
    { id: 'all', label: `الكل (${countByPlat('all')})` },
    { id: 'website', label: `🌐 مواقع (${countByPlat('website')})` },
    { id: 'youtube', label: `▶️ يوتيوب (${countByPlat('youtube')})` },
    { id: 'telegram', label: `✈️ تيليغرام (${countByPlat('telegram')})` },
    { id: 'facebook', label: `📘 فيسبوك (${countByPlat('facebook')})` }
  ];
  const filtered = CURATED_SOURCES.filter(s => {
    if (srcPlatform !== 'all' && s.platform !== srcPlatform) return false;
    if (srcSubj !== 'all' && s.subject !== 'all' && s.subject !== srcSubj) return false;
    return true;
  });
  const platBadge = {
    website: { lbl: 'موقع', bg: '#dbeafe', col: '#1d4ed8' },
    youtube: { lbl: 'يوتيوب', bg: '#fee2e2', col: '#b91c1c' },
    telegram: { lbl: 'تيليغرام', bg: '#e0f2fe', col: '#0369a1' },
    facebook: { lbl: 'فيسبوك', bg: '#ede9fe', col: '#5b21b6' }
  };

  return `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <section class="card" style="background:linear-gradient(135deg,#0b3c5d,#0f766e);color:#fff;border:0;">
        <h3 style="font-size:1.1rem;font-weight:900;margin-bottom:10px;">🎯 قاعدة «1 + 1 + 1» لاستعمال المصادر بدون تشتت</h3>
        <div class="grid-3">
          ${ANTI_DISTRACTION_RULE.map(r => `
            <div style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:12px;">
              <strong style="color:#5eead4;font-size:.9rem;display:block;margin-bottom:4px;">${r.step}. ${escapeHtml(r.title)}</strong>
              <p style="font-size:.82rem;opacity:.92;line-height:1.6;">${escapeHtml(r.desc)}</p>
            </div>
          `).join('')}
        </div>
      </section>

      <div class="pes-filter-box">
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${platforms.map(p => `<button class="pes-chip ${srcPlatform === p.id ? 'is-active' : ''}" data-src-plat="${p.id}">${p.label}</button>`).join('')}
        </div>
        <select id="src-subj-select" class="select" style="width:auto;min-width:150px;border-radius:999px;">
          <option value="all" ${srcSubj === 'all' ? 'selected' : ''}>كل المواد</option>
          ${SUBJECTS.map(s => `<option value="${s.key}" ${srcSubj === s.key ? 'selected' : ''}>${escapeHtml(s.shortName)}</option>`).join('')}
        </select>
      </div>

      <div class="grid-2">
        ${filtered.map(src => {
          const pb = platBadge[src.platform];
          return `
            <article class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
              <div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                  <span class="badge" style="background:${pb.bg};color:${pb.col};">${pb.lbl}</span>
                  <span class="badge badge-cyan">${escapeHtml(subjLabel(src.subject))}</span>
                  <span class="badge badge-amber">${escapeHtml(src.tag)}</span>
                </div>
                <strong style="color:var(--ap-navy);font-size:.98rem;display:block;">${escapeHtml(src.title)}</strong>
                <p style="font-size:.82rem;color:#475569;margin-top:4px;line-height:1.65;">${escapeHtml(src.why)}</p>
              </div>
              <div>
                <a class="btn btn-primary btn-sm" href="${src.url}" target="_blank" rel="noopener">فتح المصدر ${ICONS.external}</a>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderMemory() {
  const tabs = [
    { id: 'palace', label: '🏰 قصر الذاكرة' },
    { id: 'srs', label: '🧠 التكرار SM-2' },
    { id: 'feynman', label: '🎤 علّم فاينمان' },
    { id: 'stories', label: '✨ القصص والشفرات' },
    { id: 'blurt', label: '⏱️ العصر الذهني' },
    { id: 'arena', label: '🎮 لعبة 20/20' },
    { id: 'sources', label: '🌐 المصادر الشاملة' }
  ];

  let body = '';
  if (memTab === 'palace') body = renderPalaceTab();
  else if (memTab === 'srs') body = renderSrsTab();
  else if (memTab === 'feynman') body = renderFeynmanTab();
  else if (memTab === 'stories') body = renderStoriesTab();
  else if (memTab === 'blurt') body = renderBlurtTab();
  else if (memTab === 'arena') body = renderArenaTab();
  else body = renderSourcesTab();

  return `
    <div class="db-container">
      <section class="ex-banner" style="margin-bottom:16px;background:linear-gradient(135deg,#0b3c5d 0%,#0f766e 55%,#4f46e5 100%);">
        <span class="reader-pill-glass" style="margin-bottom:8px;">أقوى تقنيات التدريس والذاكرة العالمية · متعة وخيال وتفاعل حقيقي</span>
        <h1 style="font-size:clamp(1.45rem,2.6vw,2rem);font-weight:900;">مختبر الذاكرة والخيال والمصادر</h1>
        <p style="font-size:.9rem;opacity:.92;margin-top:4px;">قصور الذاكرة البصرية · خوارزمية SM-2 للتكرار المتباعد · تقنية فاينمان · القصص العجيبة · العصر الذهني · تحدي أسطورة 20/20 · ودليل المصادر الموثوقة (${CURATED_SOURCES.length} مصدراً).</p>
      </section>

      <div class="mem-tabs">
        ${tabs.map(t => `<button class="mem-tab-btn ${memTab === t.id ? 'is-active' : ''}" data-mem-tab="${t.id}">${t.label}</button>`).join('')}
      </div>

      ${body}
    </div>
  `;
}

export function bindMemory(root, { rerender, toast }) {
  root.querySelectorAll('[data-mem-tab]').forEach(b => b.addEventListener('click', () => {
    stopTimers();
    memTab = b.getAttribute('data-mem-tab');
    rerender();
  }));

  // Palace bindings
  root.querySelectorAll('[data-pick-palace]').forEach(b => b.addEventListener('click', () => {
    activePalaceId = b.getAttribute('data-pick-palace');
    const p = MEMORY_PALACES.find(x => x.id === activePalaceId) || MEMORY_PALACES[0];
    activeLocusId = p.loci[0].id;
    blindRevealed = false;
    rerender();
  }));
  root.querySelectorAll('[data-pick-locus]').forEach(b => b.addEventListener('click', () => {
    activeLocusId = b.getAttribute('data-pick-locus');
    blindRevealed = false;
    rerender();
  }));
  root.querySelector('#palace-blind-toggle')?.addEventListener('click', () => {
    blindMode = !blindMode;
    blindRevealed = false;
    rerender();
  });
  root.querySelector('#palace-reveal-btn')?.addEventListener('click', () => {
    blindRevealed = true;
    rerender();
  });
  root.querySelector('#palace-mark-btn')?.addEventListener('click', () => {
    const idx = state.palaceMastered.indexOf(activeLocusId);
    if (idx >= 0) {
      state.palaceMastered.splice(idx, 1);
      toast('أُلغيت علامة الإتقان');
    } else {
      state.palaceMastered.push(activeLocusId);
      state.xp += 10;
      spawnConfetti();
      toast('صورة ذهنية محفورة للأبد! (+10 XP)');
    }
    saveState();
    rerender();
  });

  // SM-2 bindings
  root.querySelectorAll('[data-srs-subj]').forEach(b => b.addEventListener('click', () => {
    srsSubj = b.getAttribute('data-srs-subj');
    srsFlipped = false;
    rerender();
  }));
  root.querySelector('#srs-reveal-btn')?.addEventListener('click', () => {
    srsFlipped = true;
    rerender();
  });
  root.querySelectorAll('[data-srs-q]').forEach(b => b.addEventListener('click', () => {
    const now = Date.now();
    const pool = SRS_DECK.filter(c => srsSubj === 'all' || c.subject === srsSubj);
    const card = pool.find(c => getSrsEntry(c.id).due <= now);
    if (!card) return;
    const q = Number(b.getAttribute('data-srs-q'));
    applySrsReview(card.id, q);
    srsFlipped = false;
    toast(q >= 4 ? 'ممتاز! جُدولت المراجعة القادمة بنجاح' : 'ستُعاد لك قريباً لتثبيتها في ذاكرتك');
    rerender();
  }));
  root.querySelector('#srs-reset-due')?.addEventListener('click', () => {
    for (const c of SRS_DECK) {
      if (srsSubj === 'all' || c.subject === srsSubj) {
        if (state.srsState[c.id]) state.srsState[c.id].due = 0;
      }
    }
    saveState();
    rerender();
  });

  // Feynman bindings
  root.querySelectorAll('[data-fey-idx]').forEach(b => b.addEventListener('click', () => {
    feyIdx = Number(b.getAttribute('data-fey-idx'));
    feyResult = null;
    feyDraft = '';
    rerender();
  }));
  root.querySelector('#fey-textarea')?.addEventListener('input', (e) => { feyDraft = e.target.value; });
  root.querySelector('#fey-check-btn')?.addEventListener('click', () => {
    const topic = FEYNMAN_TOPICS[feyIdx % FEYNMAN_TOPICS.length];
    const txt = (root.querySelector('#fey-textarea')?.value || '').trim();
    feyDraft = txt;
    if (txt.length < 10) { toast('اكتب شرحاً أطول قليلاً أولاً'); return; }
    const lower = txt.toLowerCase();
    const found = topic.keywords.filter(k => lower.includes(k.toLowerCase()));
    const missing = topic.keywords.filter(k => !lower.includes(k.toLowerCase()));
    const pct = Math.round((found.length / topic.keywords.length) * 100);
    const msg = pct >= 70
      ? 'رائع! شرحك واضح ومتماسك كأستاذ حقيقي! 🎉'
      : pct >= 40
        ? 'بداية ممتازة! أضف المفاهيم المفقودة ليصبح شرحك كاملاً.'
        : 'أعد القراءة بتشبيه الأستاذ أدناه وحاول صياغتها بكلماتك البسيطة!';
    feyResult = { pct, found, missing, msg };
    if (pct >= 40 && !state.feynmanDone.includes(topic.id)) {
      state.feynmanDone.push(topic.id);
      state.xp += 20;
      spawnConfetti();
      toast('أتقنت تحدي فاينمان! (+20 XP)');
      saveState();
    }
    rerender();
  });
  root.querySelector('#fey-show-analogy')?.addEventListener('click', () => {
    const topic = FEYNMAN_TOPICS[feyIdx % FEYNMAN_TOPICS.length];
    feyResult = {
      pct: 100,
      found: topic.keywords,
      missing: [],
      msg: 'اطّلع على تشبيه الأستاذ وحاول لاحقاً إعادة الشرح بدونه!'
    };
    rerender();
  });

  // Stories bindings
  root.querySelectorAll('[data-flip-mn]').forEach(b => b.addEventListener('click', () => {
    flippedStories.add(b.getAttribute('data-flip-mn'));
    rerender();
  }));
  root.querySelector('#custom-mn-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = root.querySelector('#mn-title')?.value.trim();
    const code = root.querySelector('#mn-code')?.value.trim();
    const story = root.querySelector('#mn-story')?.value.trim();
    if (!title || !code || !story) return;
    const id = `cm-${Date.now()}`;
    state.customMnemonics.unshift({ id, title, code, story, subject: 'general' });
    state.xp += 10;
    flippedStories.add(id);
    saveState();
    toast('حُفظت قصتك الخيالية محلياً (+10 XP)');
    rerender();
  });
  root.querySelectorAll('[data-del-mn]').forEach(b => b.addEventListener('click', () => {
    const id = b.getAttribute('data-del-mn');
    state.customMnemonics = state.customMnemonics.filter(x => x.id !== id);
    saveState();
    toast('تم حذف القصة');
    rerender();
  }));

  // Blurting bindings
  root.querySelectorAll('[data-blurt-idx]').forEach(b => b.addEventListener('click', () => {
    stopTimers();
    blurtIdx = Number(b.getAttribute('data-blurt-idx'));
    blurtSecs = 300;
    blurtReveal = false;
    blurtDraft = '';
    blurtChecked = new Set();
    rerender();
  }));
  root.querySelector('#blurt-text')?.addEventListener('input', (e) => { blurtDraft = e.target.value; });
  root.querySelector('#blurt-toggle-timer')?.addEventListener('click', () => {
    if (blurtRunning) {
      stopTimers();
      rerender();
      return;
    }
    blurtRunning = true;
    blurtTimer = setInterval(() => {
      if (blurtSecs <= 1) {
        blurtSecs = 0;
        stopTimers();
        blurtReveal = true;
        toast('انتهى الوقت! قارن ما كتبته بالقائمة الرسمية');
        rerender();
        return;
      }
      blurtSecs -= 1;
      const clk = root.querySelector('.blurt-clock');
      if (clk) clk.textContent = `${String(Math.floor(blurtSecs / 60)).padStart(2, '0')}:${String(blurtSecs % 60).padStart(2, '0')}`;
    }, 1000);
    rerender();
  });
  root.querySelector('#blurt-reset-timer')?.addEventListener('click', () => {
    stopTimers();
    blurtSecs = 300;
    rerender();
  });
  root.querySelector('#blurt-reveal-btn')?.addEventListener('click', () => {
    stopTimers();
    blurtReveal = true;
    rerender();
  });
  root.querySelectorAll('[data-blurt-chk]').forEach(chk => chk.addEventListener('change', () => {
    const idx = Number(chk.getAttribute('data-blurt-chk'));
    if (chk.checked) blurtChecked.add(idx);
    else blurtChecked.delete(idx);
    rerender();
  }));

  // Arena Game bindings
  const startArenaTimer = () => {
    if (arenaTimer) clearInterval(arenaTimer);
    arenaSecs = 30;
    arenaTimer = setInterval(() => {
      if (!arenaActive || arenaFeedback) return;
      arenaSecs -= 1;
      const fill = root.querySelector('.arena-time-fill');
      if (fill) {
        fill.style.width = `${Math.max(0, Math.round((arenaSecs / 30) * 100))}%`;
        fill.classList.toggle('is-low', arenaSecs <= 8);
      }
      const lbl = fill?.parentElement?.nextElementSibling;
      if (lbl) lbl.textContent = `⏱ ${Math.max(0, arenaSecs)} ثانية متبقية`;
      if (arenaSecs <= 0) {
        clearInterval(arenaTimer);
        arenaTimer = null;
        arenaLives -= 1;
        arenaCombo = 0;
        arenaFeedback = { ok: false, pickedIdx: -1, correctIdx: arenaDeck[arenaIdx].ans, pts: 0 };
        rerender();
      }
    }, 1000);
  };

  root.querySelector('#arena-start-btn')?.addEventListener('click', () => {
    arenaDeck = [...ARENA_QUESTIONS].sort(() => Math.random() - 0.5).slice(0, 12);
    arenaIdx = 0;
    arenaScore = 0;
    arenaLives = 3;
    arenaCombo = 0;
    arenaUsed50 = false;
    arenaUsedHint = false;
    arenaHiddenOpts = new Set();
    arenaShowHint = false;
    arenaFeedback = null;
    arenaActive = true;
    arenaEnded = false;
    arenaNewRecord = false;
    rerender();
    startArenaTimer();
  });

  root.querySelector('#arena-50-btn')?.addEventListener('click', () => {
    if (arenaUsed50 || arenaFeedback) return;
    const q = arenaDeck[arenaIdx];
    const wrongs = [0, 1, 2, 3].filter(i => i !== q.ans).sort(() => Math.random() - 0.5).slice(0, 2);
    arenaHiddenOpts = new Set(wrongs);
    arenaUsed50 = true;
    rerender();
  });

  root.querySelector('#arena-hint-btn')?.addEventListener('click', () => {
    if (arenaUsedHint || arenaFeedback) return;
    arenaShowHint = true;
    arenaUsedHint = true;
    rerender();
  });

  root.querySelectorAll('[data-arena-pick]').forEach(b => b.addEventListener('click', () => {
    if (arenaFeedback) return;
    if (arenaTimer) { clearInterval(arenaTimer); arenaTimer = null; }
    const pick = Number(b.getAttribute('data-arena-pick'));
    const q = arenaDeck[arenaIdx];
    const ok = pick === q.ans;
    let pts = 0;
    if (ok) {
      arenaCombo += 1;
      const mult = Math.min(4, 1 + Math.floor(arenaCombo / 2));
      pts = 20 * mult + Math.max(0, Math.floor(arenaSecs / 3));
      arenaScore += pts;
      state.xp += 10;
      if (arenaCombo >= 3) spawnConfetti();
    } else {
      arenaLives -= 1;
      arenaCombo = 0;
    }
    arenaFeedback = { ok, pickedIdx: pick, correctIdx: q.ans, pts };
    saveState();
    rerender();
  }));

  root.querySelector('#arena-next-btn')?.addEventListener('click', () => {
    if (arenaLives <= 0 || arenaIdx + 1 >= arenaDeck.length) {
      arenaActive = false;
      arenaEnded = true;
      if (arenaScore > (state.arenaHighScore || 0)) {
        state.arenaHighScore = arenaScore;
        arenaNewRecord = true;
        spawnConfetti();
      }
      saveState();
      rerender();
      return;
    }
    arenaIdx += 1;
    arenaHiddenOpts = new Set();
    arenaShowHint = false;
    arenaFeedback = null;
    rerender();
    startArenaTimer();
  });

  // Sources bindings
  root.querySelectorAll('[data-src-plat]').forEach(b => b.addEventListener('click', () => {
    srcPlatform = b.getAttribute('data-src-plat');
    rerender();
  }));
  root.querySelector('#src-subj-select')?.addEventListener('change', (e) => {
    srcSubj = e.target.value;
    rerender();
  });
}
