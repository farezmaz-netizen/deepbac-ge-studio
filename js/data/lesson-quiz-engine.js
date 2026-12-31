/* =====================================================================
   محرك تمارين الدروس 1:1 (مرتبط بكل درس من الـ 228 درساً!)
   يولّد أسئلة تفاعلية مصحّحة فوراً من محتوى الدرس نفسه دون اشتراك أو إنترنت:
   مطابقة المصطلحات + أسئلة الاستذكار + تحدي الفخ + تطبيقات الحل الكامل + القوانين
   ===================================================================== */

import { SUBJECTS } from './curriculum.js';
import { FULL_LESSONS } from './lessons/index.js';

const SUBJECT_OF_LESSON = {};
const LESSON_META = {};
for (const s of SUBJECTS) {
  for (const u of s.units) {
    for (const l of u.lessons) {
      SUBJECT_OF_LESSON[l.id] = s.key;
      LESSON_META[l.id] = { title: l.title, unitTitle: u.title, term: u.term || '', subjectKey: s.key, subjectName: s.shortName };
    }
  }
}

// Deterministic pseudo-random shuffle so quiz order is stable across reloads
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickDistractors(pool, excludeText, seedKey, count = 3) {
  const unique = [...new Set(pool.filter(t => t && t !== excludeText && t.length >= 4))];
  const scored = unique.map(t => ({ t, score: hashStr(`${seedKey}:${t}`) }));
  scored.sort((a, b) => a.score - b.score);
  return scored.slice(0, count).map(x => x.t);
}

const SUBJECT_GLOSSARY_POOL = {};
const SUBJECT_MISTAKE_POOL = {};
const SUBJECT_TRICK_POOL = {};
for (const s of SUBJECTS) {
  const ids = s.units.flatMap(u => u.lessons.map(l => l.id));
  SUBJECT_GLOSSARY_POOL[s.key] = [];
  SUBJECT_MISTAKE_POOL[s.key] = [];
  SUBJECT_TRICK_POOL[s.key] = [];
  for (const id of ids) {
    const d = FULL_LESSONS[id];
    if (!d) continue;
    for (const g of d.glossary || []) SUBJECT_GLOSSARY_POOL[s.key].push({ term: g.term, def: g.def, lessonId: id });
    if (d.mistake) SUBJECT_MISTAKE_POOL[s.key].push({ text: d.mistake, lessonId: id });
    if (d.trick) SUBJECT_TRICK_POOL[s.key].push({ text: d.trick, lessonId: id });
  }
}

const cache = new Map();

export function getLessonMeta(lessonId) {
  return LESSON_META[lessonId] || null;
}

export function getLessonExercises(lessonId) {
  if (cache.has(lessonId)) return cache.get(lessonId);
  const d = FULL_LESSONS[lessonId];
  if (!d) return [];
  const subj = SUBJECT_OF_LESSON[lessonId] || 'accounting';
  const isLtr = lessonId.startsWith('fr-') || lessonId.startsWith('en-');
  const isFr = lessonId.startsWith('fr-');
  const out = [];

  // 1. Glossary Term -> Definition MCQs (up to 3 per lesson)
  const gPoolDefs = (SUBJECT_GLOSSARY_POOL[subj] || []).map(x => x.def);
  const gPoolTerms = (SUBJECT_GLOSSARY_POOL[subj] || []).map(x => x.term);
  (d.glossary || []).slice(0, 3).forEach((g, idx) => {
    const distractors = pickDistractors(gPoolDefs, g.def, `${lessonId}:g:${idx}`, 3);
    if (distractors.length === 3) {
      const opts = [g.def, ...distractors]
        .map(o => ({ o, k: hashStr(`${lessonId}:opt:${idx}:${o}`) }))
        .sort((a, b) => a.k - b.k)
        .map(x => x.o);
      out.push({
        id: `${lessonId}-gl-${idx}`,
        lessonId,
        type: 'mcq',
        level: isLtr ? (isFr ? 'Notions' : 'Vocabulary') : 'تثبيت مصطلحات',
        difficulty: 'سهل',
        points: 2,
        isLtr,
        prompt: isLtr
          ? (isFr ? `Quelle est la définition exacte de « ${g.term} » ?` : `What is the exact definition of “${g.term}”?`)
          : `ما التعريف الدقيق لمصطلح «${g.term}»؟`,
        options: opts,
        answer: opts.indexOf(g.def),
        explain: `${g.term}: ${g.def}`
      });
    }
  });

  // 2. Definition -> Term MCQ (first glossary item, reverse recall!)
  if (d.glossary?.length) {
    const g = d.glossary[0];
    const distractors = pickDistractors(gPoolTerms, g.term, `${lessonId}:gr`, 3);
    if (distractors.length === 3) {
      const opts = [g.term, ...distractors]
        .map(o => ({ o, k: hashStr(`${lessonId}:ropt:${o}`) }))
        .sort((a, b) => a.k - b.k)
        .map(x => x.o);
      out.push({
        id: `${lessonId}-gr-0`,
        lessonId,
        type: 'mcq',
        level: isLtr ? (isFr ? 'Rappel inverse' : 'Reverse Recall') : 'استرجاع عكسي',
        difficulty: 'متوسط',
        points: 2,
        isLtr,
        prompt: isLtr
          ? (isFr ? `Quel concept correspond à cette définition : « ${g.def} » ?` : `Which term matches this definition: “${g.def}”?`)
          : `أيّ مصطلح يوافق التعريف التالي: «${g.def}»؟`,
        options: opts,
        answer: opts.indexOf(g.term),
        explain: isLtr
          ? (isFr ? `Il s’agit bien de « ${g.term} ».` : `The exact concept is “${g.term}”.`)
          : `الإجابة الدقيقة هي مصطلح «${g.term}».`
      });
    }
  }

  // 3. Trick identification MCQ (distinguishing the lesson's real 20/20 rule!)
  if (d.trick) {
    const otherTricks = (SUBJECT_TRICK_POOL[subj] || []).map(x => x.text);
    const distractors = pickDistractors(otherTricks, d.trick, `${lessonId}:tr`, 3);
    if (distractors.length === 3) {
      const opts = [d.trick, ...distractors]
        .map(o => ({ o, k: hashStr(`${lessonId}:topt:${o}`) }))
        .sort((a, b) => a.k - b.k)
        .map(x => x.o);
      out.push({
        id: `${lessonId}-tr-0`,
        lessonId,
        type: 'mcq',
        level: isLtr ? (isFr ? 'Astuce BAC' : 'BAC Tip') : 'حيلة 20/20',
        difficulty: 'متوسط',
        points: 3,
        isLtr,
        prompt: isLtr
          ? (isFr ? `Quelle astuce méthodologique appartient spécifiquement à cette leçon ?` : `Which exam tip applies directly to this lesson?`)
          : `أيّ قاعدة أو حيلة ذهبية تخصّ هذا الدرس مباشرةً؟`,
        options: opts,
        answer: opts.indexOf(d.trick),
        explain: d.trick
      });
    }
  }

  // 4. QuickCheck Active Recall (open prompt + self-check reveal)
  if (d.quickCheck?.q && d.quickCheck?.a) {
    out.push({
      id: `${lessonId}-qc-0`,
      lessonId,
      type: 'open',
      level: isLtr ? (isFr ? 'Question éclair' : 'Quick Recall') : 'استرجاع سريع',
      difficulty: 'متوسط',
      points: 3,
      isLtr,
      prompt: d.quickCheck.q,
      modelAnswer: d.quickCheck.a
    });
  }

  // 5. Mini-Practice Applied Exercises (up to 2 full worked exercises!)
  (d.miniPractice || []).slice(0, 2).forEach((mp, idx) => {
    out.push({
      id: `${lessonId}-mp-${idx}`,
      lessonId,
      type: 'open',
      level: isLtr ? (isFr ? `Application ${idx + 1}` : `Practice ${idx + 1}`) : `تطبيق ${idx + 1}`,
      difficulty: idx === 0 ? 'تطبيقي' : 'تحدّي BAC',
      points: 5,
      isLtr,
      prompt: mp.q,
      modelAnswer: mp.a
    });
  });

  // 6. Common Trap Check (open warning question!)
  if (d.mistake) {
    out.push({
      id: `${lessonId}-trap-0`,
      lessonId,
      type: 'open',
      level: isLtr ? (isFr ? 'Détecter le piège' : 'Spot the Trap') : 'كشف فخ البكالوريا',
      difficulty: 'فخ 20/20',
      points: 4,
      isLtr,
      prompt: isLtr
        ? (isFr ? `Quel est le piège n°1 à éviter absolument dans « ${LESSON_META[lessonId]?.title || ''} » ?` : `What is the #1 common trap to avoid in “${LESSON_META[lessonId]?.title || ''}”?`)
        : `ما أشهر فخ يقع فيه التلاميذ في درس «${LESSON_META[lessonId]?.title || ''}»؟`,
      modelAnswer: d.mistake
    });
  }

  cache.set(lessonId, out);
  return out;
}

export function getSubjectLessonExerciseCount(subjectKey) {
  const s = SUBJECTS.find(x => x.key === subjectKey);
  if (!s) return 0;
  return s.units.flatMap(u => u.lessons).reduce((sum, l) => sum + getLessonExercises(l.id).length, 0);
}

export function getTotalLessonExercisesCount() {
  return SUBJECTS.reduce((sum, s) => sum + getSubjectLessonExerciseCount(s.key), 0);
}
