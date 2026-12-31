/* =====================================================================
   المساعد الذكي — مستوحى من deepbac.com/ai-chat (مجاني 100% وبدون خادم!)
   يبحث ويُجيب ذكياً من مكتبة الـ 228 درساً (348,057 كلمة) + 10 ملخصات + 45 تمريناً
   مع أزرار سريعة: شرحلي بسرعة · اعطيني تمرين · صححلي حلّي · لخّصلي الدرس · منهجية الإجابة
   ومرفق صورة التمرين للمعاينة الجانبية محلياً دون رفعها لأي خادم.
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { FULL_LESSONS } from '../data/lessons/index.js';
import { MASTER_LESSONS } from '../data/master-lessons.js';
import { TUTOR_EXERCISES } from '../data/tutor-exercises.js';
import { getLessonExercises } from '../data/lesson-quiz-engine.js';
import { state, saveState, escapeHtml, formatRich } from '../state.js';

let selectedSubj = 'accounting';
let draftPhoto = null; // { name, dataUrl } local preview only
let lastReferencedLessonId = null;

export function setAssistantContext(subjectKey, lessonId = null) {
  if (subjectKey && SUBJECTS.some(s => s.key === subjectKey)) selectedSubj = subjectKey;
  if (lessonId && FULL_LESSONS[lessonId]) lastReferencedLessonId = lessonId;
}

function norm(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP = new Set(['في', 'من', 'على', 'إلى', 'عن', 'مع', 'ما', 'هو', 'هي', 'كيف', 'هل', 'هذا', 'هذه', 'التي', 'الذي', 'شرحلي', 'اشرحلي', 'اشرح', 'بسرعه', 'بسرعة', 'لخصلي', 'لخص', 'اعطيني', 'صححلي', 'منهجيه', 'الدرس', 'درس', 'ممكن', 'اريد', 'لي', 'في', 'pour', 'les', 'des', 'une', 'est', 'que', 'the', 'and', 'what', 'how', 'explain']);

function getSubjectLessons(subjKey) {
  const s = SUBJECTS.find(x => x.key === subjKey) || SUBJECTS[0];
  return s.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title, term: u.term || '', subjectKey: s.key })));
}

function findBestLesson(query, subjKey) {
  const tokens = norm(query).split(' ').filter(t => t.length >= 2 && !STOP.has(t));
  const pool = subjKey === 'all'
    ? SUBJECTS.flatMap(s => getSubjectLessons(s.key))
    : getSubjectLessons(subjKey);

  if (!tokens.length) {
    if (lastReferencedLessonId) {
      const hit = pool.find(l => l.id === lastReferencedLessonId);
      if (hit) return hit;
    }
    return pool[0];
  }

  let best = null;
  let bestScore = -1;
  for (const l of pool) {
    const d = FULL_LESSONS[l.id] || {};
    const titleN = norm(l.title);
    const glossN = norm((d.glossary || []).map(g => `${g.term} ${g.def}`).join(' '));
    const secN = norm((d.sections || []).map(s => `${s.heading} ${s.formula || ''} ${s.body}`).join(' '));
    const hookN = norm(`${d.hook || ''} ${d.overview || ''} ${d.trick || ''} ${d.mistake || ''}`);
    let score = 0;
    for (const tk of tokens) {
      if (titleN.includes(tk)) score += 10;
      if (glossN.includes(tk)) score += 5;
      if (hookN.includes(tk)) score += 3;
      if (secN.includes(tk)) score += 1.5;
    }
    if (score > bestScore) { bestScore = score; best = l; }
  }
  return bestScore > 0 ? best : pool[0];
}

function generateAnswer(userText, mode = 'auto') {
  const subjObj = SUBJECTS.find(s => s.key === selectedSubj) || SUBJECTS[0];
  const master = MASTER_LESSONS[subjObj.key];
  const qNorm = norm(userText);

  const detectedMode =
    mode !== 'auto' ? mode :
    /تمرين|سؤال|اختبر|تطبيق|exercise|exercice/.test(qNorm) ? 'exercise' :
    /صحح|تصحيح|حلي|خطا|اجابتي|correct/.test(qNorm) ? 'grade' :
    /منهجيه|الورقه|التنقيط|كيف اجيب|method/.test(qNorm) ? 'method' :
    /لخص|ملخص|زبدة|summary|resume/.test(qNorm) ? 'summary' :
    'explain';

  // Exercise mode
  if (detectedMode === 'exercise') {
    const tutorPool = TUTOR_EXERCISES.filter(e => e.subject === subjObj.key);
    const targetLesson = findBestLesson(userText, selectedSubj);
    const lessonExs = targetLesson ? getLessonExercises(targetLesson.id) : [];
    const pick = lessonExs.find(e => e.type === 'open') || lessonExs[0];
    if (pick && /هذا الدرس|درس/.test(qNorm) || !tutorPool.length) {
      lastReferencedLessonId = targetLesson.id;
      return {
        text: [
          `🎯 تمرين فوري من درس: **${targetLesson.title}**`,
          `• **السؤال:** ${pick.prompt}`,
          pick.options ? pick.options.map((o, i) => `  ${['A', 'B', 'C', 'D'][i]}. ${o}`).join('\n') : '• اكتب إجابتك في سطر جديد واضغط «صححلي حلّي» أو افتح التمرين للتصحيح الفوري!',
          `✅ **الحل النموذجي للتحقق بعد المحاولة:** ${pick.modelAnswer || pick.explain || ''}`
        ].join('\n\n'),
        lessonId: targetLesson.id,
        subjectKey: subjObj.key,
        action: { label: `افتح تمارين «${targetLesson.title}» (${lessonExs.length})`, route: `exercises/lesson/${targetLesson.id}` }
      };
    }
    const ex = tutorPool[Math.floor(Math.random() * tutorPool.length)];
    return {
      text: [
        `🎯 تمرين متدرّج في **${subjObj.shortName}** — ${ex.topic || 'تطبيقي'}`,
        `• **المطلوب:** ${ex.question || ex.prompt || ''}`,
        ex.options ? ex.options.map((o, i) => `  ${['A', 'B', 'C', 'D'][i]}. ${o}`).join('\n') : '• طبّق القانون على ورقة خارجية ثم قارن حلك بالحل النموذجي!',
        `✅ **الحل:** ${ex.type === 'numeric' ? `${ex.answer} ${ex.unit || ''}` : (ex.options?.[ex.answer ?? ex.answerIndex] || '')}`,
        ex.steps?.length ? `📌 **الخطوات:**\n${ex.steps.map(st => `  - ${st}`).join('\n')}` : ''
      ].filter(Boolean).join('\n\n'),
      subjectKey: subjObj.key,
      action: { label: 'افتح الأستاذ الشامل وتدرّب أكثر', route: `tutor/practice/${subjObj.key}` }
    };
  }

  // Methodology mode
  if (detectedMode === 'method') {
    const methLesson = getSubjectLessons(subjObj.key)[0];
    const tricks = (master?.tricks || []).slice(0, 4).map(t => `  - ${t}`).join('\n');
    const traps = (master?.traps || []).slice(0, 3).map(t => `  - ${t}`).join('\n');
    return {
      text: [
        `📋 **منهجية الإجابة في البكالوريا — ${subjObj.name} (معامل ${subjObj.coefficient})**`,
        tricks ? `💡 **أهم قواعد الحصد (20/20):**\n${tricks}` : '',
        traps ? `⚠️ **فخاخ المصحّح الأشهر:**\n${traps}` : '',
        methLesson ? `📚 يمكنك مراجعة الدرس التأسيسي الكامل: **${methLesson.title}**` : ''
      ].filter(Boolean).join('\n\n'),
      lessonId: methLesson?.id,
      subjectKey: subjObj.key,
      action: methLesson ? { label: 'افتح درس المنهجية الكامل', route: `subject/${subjObj.key}` } : null
    };
  }

  // Self-grading / correction helper mode
  if (detectedMode === 'grade') {
    const lesson = findBestLesson(userText, selectedSubj);
    const d = FULL_LESSONS[lesson.id] || {};
    lastReferencedLessonId = lesson.id;
    const refText = norm(`${d.overview || ''} ${(d.keyPoints || []).join(' ')} ${(d.glossary || []).map(g => g.term).join(' ')} ${(d.bacChecklist || []).join(' ')}`);
    const userTokens = [...new Set(norm(userText).split(' ').filter(t => t.length >= 3 && !STOP.has(t)))];
    const hits = userTokens.filter(t => refText.includes(t));
    const checklist = (d.bacChecklist || []).map(c => `  ✅ ${c}`).join('\n');
    const rubricNote = userTokens.length >= 4
      ? `🔍 **فحص أولي لنصّك:** التقطتُ **${hits.length}** كلمة مفتاحية متوافقة مع درس **«${lesson.title}»**${hits.length ? ` (${hits.slice(0, 6).join('، ')})` : ''}.`
      : `✍️ الصق خطوات حلك أو إجابتك كاملة هنا مع اسم الدرس، وسأقارنها فوراً بقائمة المصحّح وفخاخ الدرس!`;
    return {
      text: [
        rubricNote,
        checklist ? `📋 **معايير التصحيح الرسمية في «${lesson.title}»:**\n${checklist}` : '',
        d.mistake ? `⚠️ **تأكّد أنك لم تقع في هذا الفخ:** ${d.mistake}` : '',
        d.trick ? `💡 **تذكير سريع:** ${d.trick}` : ''
      ].filter(Boolean).join('\n\n'),
      lessonId: lesson.id,
      subjectKey: subjObj.key,
      action: { label: 'جرّب المراجعة الذكية بتقييم 0–10', route: `smart-review/${lesson.id}` }
    };
  }

  // Summary mode
  const lesson = findBestLesson(userText, selectedSubj);
  const d = FULL_LESSONS[lesson.id] || {};
  lastReferencedLessonId = lesson.id;

  if (detectedMode === 'summary') {
    const formulas = (d.sections || []).map(s => s.formula).filter(Boolean).slice(0, 3);
    const terms = (d.glossary || []).slice(0, 4).map(g => `  - **${g.term}:** ${g.def}`).join('\n');
    return {
      text: [
        `📝 **ملخص مركز لدرس: ${lesson.title}** (${lesson.term})`,
        d.overview ? `📌 **الزبدة:** ${d.overview}` : '',
        d.keyPoints?.length ? `🧩 **القواعد الأساسية:**\n${d.keyPoints.map(p => `  - ${p}`).join('\n')}` : '',
        formulas.length ? `📐 **أهم القوانين:**\n${formulas.map(f => `  - ${f}`).join('\n')}` : '',
        terms ? `🗂️ **مصطلحات يجب حفظها:**\n${terms}` : '',
        d.mistake ? `⚠️ **احذر:** ${d.mistake}` : ''
      ].filter(Boolean).join('\n\n'),
      lessonId: lesson.id,
      subjectKey: subjObj.key,
      action: { label: 'افتح الدرس المطوّل كاملاً', route: `subject/${subjObj.key}` }
    };
  }

  // Default: vivid explanation mode
  const firstFormula = (d.sections || []).find(s => s.formula)?.formula;
  const firstEx = d.workedExamples?.[0];
  return {
    text: [
      `💡 **شرح سريع وواضح — ${lesson.title}**`,
      d.hook ? `🎬 **تخيّلها هكذا:** ${d.hook}` : '',
      d.overview ? `📌 **ببساطة:** ${d.overview}` : '',
      firstFormula ? `📐 **القانون المرجعي:** ${firstFormula}` : '',
      firstEx ? `✍️ **مثال سريع:** ${firstEx.problem}\n  ← ${firstEx.solution?.[firstEx.solution.length - 1] || ''}` : '',
      d.mistake ? `⚠️ **انتبه لأشهر فخ:** ${d.mistake}` : '',
      d.trick ? `🏆 **حيلة 20/20:** ${d.trick}` : ''
    ].filter(Boolean).join('\n\n'),
    lessonId: lesson.id,
    subjectKey: subjObj.key,
    action: { label: `افتح الشرح الكامل (${lesson.title})`, route: `subject/${subjObj.key}` }
  };
}

function formatChatText(txt) {
  return formatRich(txt).replace(/\n/g, '<br/>');
}

export function renderAssistant() {
  const subjObj = SUBJECTS.find(s => s.key === selectedSubj) || SUBJECTS[0];
  const history = state.assistantHistory || [];

  return `
    <div class="db-container">
      <div class="vl-intro" style="padding-top:6px;">
        <span class="lp-kicker">مستوحى من المساعد الذكي في DeepBac · مجاني 100% محلياً</span>
        <h1>المساعد الذكي لشعبة تسيير واقتصاد</h1>
        <p>اسأل عن أي درس أو قانون أو مصطلح أو تمرين في المواد العشر. يعمل فوراً <strong>بدون اشتراك وبدون إنترنت</strong> عبر البحث الدلالي في كامل موسوعتنا (<strong>228 درساً · 348,057 كلمة</strong>)، مع حفظ المحادثة وخصوصية كاملة على جهازك!</p>
      </div>

      <div class="ai-shell">
        <div class="ai-top-bar">
          <div style="display:flex;align-items:center;gap:10px;">
            <span class="ai-avatar">🤖</span>
            <div>
              <strong style="display:block;font-size:.98rem;color:#fff;">مساعد تسيير واقتصاد الذكي</strong>
              <span style="font-size:.76rem;color:#99f6e4;">موجه رسمياً لمنهاج بكالوريا 2027 · يغطي 228 درساً + 45 تمريناً</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm" style="background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.25);" data-nav="smart-review">جرّب المراجعة الذكية</button>
            ${history.length ? `<button class="btn btn-sm" style="background:rgba(239,68,68,.25);color:#fee2e2;border:1px solid rgba(252,165,165,.4);" id="ai-clear-btn">مسح المحادثة</button>` : ''}
          </div>
        </div>

        <div class="ai-subject-strip" role="radiogroup" aria-label="اختر المادة">
          ${SUBJECTS.map(s => `
            <button class="term-pill ${selectedSubj === s.key ? 'is-active' : ''}" data-ai-subj="${s.key}">${escapeHtml(s.shortName)}</button>
          `).join('')}
        </div>

        <div class="ai-chat-body" id="ai-chat-body">
          ${!history.length ? `
            <div class="ai-welcome">
              <div style="font-size:2rem;margin-bottom:6px;">✨</div>
              <h3 style="color:var(--ap-navy);font-weight:900;">كيف أساعدك اليوم في ${escapeHtml(subjObj.name)}؟</h3>
              <p style="font-size:.86rem;color:var(--lp-muted);max-width:560px;margin:6px auto 14px;">اكتب سؤالك باللغة العربية أو الفرنسية أو الإنجليزية كما تسأل أستاذك، أو اضغط أحد الأزرار السريعة بالأسفل!</p>
              <div class="ai-quick-grid">
                <button class="ai-chip-btn" data-ai-prompt="explain" data-ai-text="شرحلي بسرعة أهم درس في ${escapeHtml(subjObj.shortName)}">⚡ شرحلي بسرعة</button>
                <button class="ai-chip-btn" data-ai-prompt="exercise" data-ai-text="اعطيني تمرين تطبيقي في ${escapeHtml(subjObj.shortName)}">🎯 اعطيني تمرين</button>
                <button class="ai-chip-btn" data-ai-prompt="grade" data-ai-text="صححلي حلّي وتحقق من منهجية ${escapeHtml(subjObj.shortName)}">✅ صححلي حلّي</button>
                <button class="ai-chip-btn" data-ai-prompt="summary" data-ai-text="لخّصلي الدرس الأساسي في ${escapeHtml(subjObj.shortName)}">📝 لخّصلي الدرس</button>
                <button class="ai-chip-btn" data-ai-prompt="method" data-ai-text="منهجية الإجابة في البكالوريا لمادة ${escapeHtml(subjObj.shortName)}">📋 منهجية الإجابة</button>
              </div>
            </div>
          ` : history.map(msg => `
            <div class="ai-msg ${msg.role === 'user' ? 'is-user' : 'is-bot'}">
              <div class="ai-bubble">
                ${msg.photoUrl ? `<img src="${msg.photoUrl}" alt="${escapeHtml(msg.photoName || 'صورة التمرين')}" class="ai-msg-img" />` : ''}
                <div>${formatChatText(msg.text)}</div>
                ${msg.action ? `
                  <div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="btn btn-amber btn-sm" data-ai-go="${escapeHtml(msg.action.route)}" data-ai-lesson="${escapeHtml(msg.lessonId || '')}">${escapeHtml(msg.action.label)} ←</button>
                  </div>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="ai-prompt-chips">
          <button class="ai-mini-chip" data-ai-prefix="شرحلي بسرعة: ">شرحلي بسرعة</button>
          <button class="ai-mini-chip" data-ai-prompt="exercise" data-ai-text="اعطيني تمرين في ${escapeHtml(subjObj.shortName)}">اعطيني تمرين</button>
          <button class="ai-mini-chip" data-ai-prefix="صححلي حلّي: ">صححلي حلّي</button>
          <button class="ai-mini-chip" data-ai-prefix="لخّصلي الدرس: ">لخّصلي الدرس</button>
          <button class="ai-mini-chip" data-ai-prompt="method" data-ai-text="منهجية الإجابة في ${escapeHtml(subjObj.shortName)}">منهجية الإجابة</button>
        </div>

        ${draftPhoto ? `
          <div class="ai-draft-photo">
            <img src="${draftPhoto.dataUrl}" alt="معاينة الصورة" />
            <span><strong>صورة مرفقة محلياً:</strong> ${escapeHtml(draftPhoto.name)} (اكتب اسم الدرس لمقارنة القوانين والفخاخ جنباً إلى جنب — لا تُرفع لأي خادم)</span>
            <button class="btn btn-secondary btn-sm" id="ai-remove-photo">إزالة</button>
          </div>
        ` : ''}

        <form class="ai-input-row" id="ai-chat-form">
          <label class="ai-photo-btn" title="أرفق صورة تمرين للمعاينة المحلية">
            📷
            <input type="file" id="ai-photo-input" accept="image/*" hidden />
          </label>
          <input class="input" id="ai-text-input" type="text" placeholder="اكتب سؤالك هنا… (مثال: الاهتلاك المتناقص، المتتالية الهندسية، التضخم، الالتزام...)" />
          <button class="btn btn-primary" type="submit">إرسال</button>
        </form>
      </div>
    </div>
  `;
}

export function bindAssistant(root, { rerender, toast, navigate }) {
  const chatBody = root.querySelector('#ai-chat-body');
  if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;

  root.querySelectorAll('[data-ai-subj]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedSubj = btn.getAttribute('data-ai-subj');
      rerender();
    });
  });

  const submitMessage = (rawText, mode = 'auto') => {
    const text = rawText.trim();
    if (!text && !draftPhoto) return;
    const shown = text || 'ساعدني في فهم هذا التمرين من الصورة المرفقة';
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: shown,
      photoName: draftPhoto?.name || '',
      photoUrl: draftPhoto?.dataUrl || '',
      ts: Date.now()
    };
    const reply = generateAnswer(shown, mode);
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      role: 'bot',
      text: reply.text,
      action: reply.action,
      lessonId: reply.lessonId || '',
      ts: Date.now() + 1
    };
    draftPhoto = null;
    // Strip big image dataUrls from persisted localStorage history if > 300KB to avoid quota errors
    const storedUser = userMsg.photoUrl && userMsg.photoUrl.length > 220000
      ? { ...userMsg, photoUrl: '', text: `${userMsg.text} [📷 صورة: ${userMsg.photoName}]` }
      : userMsg;
    state.assistantHistory = [...(state.assistantHistory || []), storedUser, botMsg].slice(-36);
    saveState();
    rerender();
  };

  root.querySelector('#ai-chat-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = root.querySelector('#ai-text-input');
    submitMessage(input?.value || '', 'auto');
  });

  root.querySelectorAll('[data-ai-prompt]').forEach(btn => {
    btn.addEventListener('click', () => {
      submitMessage(btn.getAttribute('data-ai-text'), btn.getAttribute('data-ai-prompt'));
    });
  });

  root.querySelectorAll('[data-ai-prefix]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = root.querySelector('#ai-text-input');
      if (input) {
        input.value = btn.getAttribute('data-ai-prefix');
        input.focus();
      }
    });
  });

  root.querySelectorAll('[data-ai-go]').forEach(btn => {
    btn.addEventListener('click', () => {
      const route = btn.getAttribute('data-ai-go');
      navigate(route);
    });
  });

  root.querySelector('#ai-photo-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      draftPhoto = { name: file.name, dataUrl: String(reader.result || '') };
      rerender();
    };
    reader.readAsDataURL(file);
  });

  root.querySelector('#ai-remove-photo')?.addEventListener('click', () => {
    draftPhoto = null;
    rerender();
  });

  root.querySelector('#ai-clear-btn')?.addEventListener('click', () => {
    state.assistantHistory = [];
    saveState();
    toast('تم مسح المحادثة');
    rerender();
  });
}
