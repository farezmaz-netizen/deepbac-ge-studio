/* =====================================================================
   الفهرس الموحّد لجميع دروس السنة الثالثة ثانوي — تسيير واقتصاد (228/228)
   الإصدار 9.0: يدمج الشرح الأساسي + القصص والتشبيهات + الشرح المطوّل الوافي
   ===================================================================== */

import { ACCOUNTING_LESSONS } from './accounting.js';
import { ECONOMICS_LESSONS } from './economics.js';
import { MATH_LESSONS } from './math.js';
import { LAW_LESSONS } from './law.js';
import { HUMANITIES_LESSONS } from './humanities.js';
import { LANGUAGES_LESSONS } from './languages.js';

import { ENRICH_ACC_ECO } from './enrich-acc-eco.js';
import { ENRICH_MATH_LAW } from './enrich-math-law.js';
import { ENRICH_HUMANITIES } from './enrich-humanities.js';
import { ENRICH_LANGUAGES } from './enrich-languages.js';

import { DEEP_ACCOUNTING } from './deep-accounting.js';
import { DEEP_ECONOMICS } from './deep-economics.js';
import { DEEP_MATH } from './deep-math.js';
import { DEEP_LAW } from './deep-law.js';
import { DEEP_HISTORY } from './deep-history.js';
import { DEEP_PHILOSOPHY } from './deep-philosophy.js';
import { DEEP_ISLAMIC } from './deep-islamic.js';
import { DEEP_ARABIC } from './deep-arabic.js';
import { DEEP_FRENCH } from './deep-french.js';
import { DEEP_ENGLISH } from './deep-english.js';

const BASE_LESSONS = {
  ...ACCOUNTING_LESSONS,
  ...ECONOMICS_LESSONS,
  ...MATH_LESSONS,
  ...LAW_LESSONS,
  ...HUMANITIES_LESSONS,
  ...LANGUAGES_LESSONS
};

const ENRICHMENTS = {
  ...ENRICH_ACC_ECO,
  ...ENRICH_MATH_LAW,
  ...ENRICH_HUMANITIES,
  ...ENRICH_LANGUAGES
};

const DEEP_LESSONS = {
  ...DEEP_ACCOUNTING,
  ...DEEP_ECONOMICS,
  ...DEEP_MATH,
  ...DEEP_LAW,
  ...DEEP_HISTORY,
  ...DEEP_PHILOSOPHY,
  ...DEEP_ISLAMIC,
  ...DEEP_ARABIC,
  ...DEEP_FRENCH,
  ...DEEP_ENGLISH
};

export const FULL_LESSONS = Object.fromEntries(
  Object.entries(BASE_LESSONS).map(([id, base]) => [
    id,
    { ...base, ...(ENRICHMENTS[id] || {}), ...(DEEP_LESSONS[id] || {}) }
  ])
);

function countWords(val) {
  if (!val) return 0;
  if (typeof val === 'string') return val.trim().split(/\s+/).filter(Boolean).length;
  if (Array.isArray(val)) return val.reduce((sum, item) => sum + countWords(item), 0);
  if (typeof val === 'object') return Object.values(val).reduce((sum, item) => sum + countWords(item), 0);
  return 0;
}

export function getLessonStats(lessonId) {
  const data = FULL_LESSONS[lessonId];
  if (!data) return { words: 0, readTime: 5, sections: 0, examples: 0 };
  const words = countWords({
    hook: data.hook,
    why: data.why,
    overview: data.overview,
    intro: data.intro,
    sections: data.sections,
    glossary: data.glossary,
    keyPoints: data.keyPoints,
    mistake: data.mistake,
    table: data.table,
    workedExamples: data.workedExamples,
    example: data.example,
    trick: data.trick,
    bacChecklist: data.bacChecklist,
    miniPractice: data.miniPractice,
    quickCheck: data.quickCheck
  });
  const readTime = data.readTime || Math.max(8, Math.round(words / 110));
  return {
    words,
    readTime,
    sections: data.sections?.length || 0,
    examples: (data.workedExamples?.length || 0) + (data.example ? 1 : 0)
  };
}

/**
 * Builds a complete, long-form, master-teacher lesson journey:
 * Story Hook -> Deep Intro & Sections -> Glossary -> Core Rules & Trap -> Table ->
 * Full Worked Examples -> Classic Tip -> BAC Rubric Checklist -> Interactive Mini-Practice -> Quick Recall
 */
export function getLessonParts(lessonId, fallbackTitle) {
  const data = FULL_LESSONS[lessonId];
  if (!data) return [];
  const isLtr = lessonId.startsWith('fr-') || lessonId.startsWith('en-');
  const isFr = lessonId.startsWith('fr-');

  const parts = [
    {
      id: 'hook',
      label: isLtr ? (isFr ? '🎬 Comprendre en 10 secondes' : '🎬 Understand it in 10 seconds') : '🎬 تمهيد ممتع بالخيال (في 10 ثوانٍ)',
      kind: 'hook',
      hook: data.hook || '',
      why: data.why || '',
      text: data.overview || fallbackTitle,
      isLtr
    }
  ];

  if (data.intro || data.sections?.length) {
    parts.push({
      id: 'deep',
      label: isLtr ? (isFr ? '📚 Cours complet et détaillé' : '📚 Full Detailed Lesson') : '📚 الشرح المفصّل والوافي (محاور الدرس الكاملة)',
      kind: 'deep',
      intro: data.intro || '',
      sections: data.sections || [],
      isLtr
    });
  }

  if (data.glossary?.length) {
    parts.push({
      id: 'glossary',
      label: isLtr ? (isFr ? '🗂️ Lexique et notions clés' : '🗂️ Key Terms & Vocabulary') : '🗂️ قاموس المصطلحات والمفاهيم الأساسية',
      kind: 'glossary',
      items: data.glossary,
      isLtr
    });
  }

  parts.push({
    id: 'steps',
    label: isLtr ? (isFr ? '🧩 Résumé des règles & piège' : '🧩 Rules Summary & Trap') : '🧩 زبدة القواعد خطوة بخطوة + فخ البكالوريا',
    kind: 'steps',
    bullets: data.keyPoints || [],
    mistake: data.mistake || '',
    isLtr
  });

  if (data.table) {
    parts.push({
      id: 'table',
      label: isLtr ? (isFr ? '📊 Tableau synthétique' : '📊 Summary Table') : '📊 الجدول التنظيمي الجامع',
      kind: 'table',
      headers: data.table.headers,
      rows: data.table.rows,
      isLtr
    });
  }

  if (data.workedExamples?.length) {
    parts.push({
      id: 'worked',
      label: isLtr ? (isFr ? '🧮 Exemples corrigés pas à pas' : '🧮 Step-by-Step Worked Examples') : '🧮 أمثلة محلولة بالتفصيل الكامل (خطوة بخطوة)',
      kind: 'workedExamples',
      items: data.workedExamples,
      isLtr
    });
  }

  if (data.example || data.trick) {
    parts.push({
      id: 'example',
      label: isLtr ? (isFr ? '💡 Exemple rapide & astuce BAC' : '💡 Quick Example & 20/20 Tip') : '💡 مثال السبورة السريع + حيلة 20/20',
      kind: 'example',
      example: data.example || '',
      trick: data.trick || '',
      isLtr
    });
  }

  if (data.bacChecklist?.length) {
    parts.push({
      id: 'checklist',
      label: isLtr ? (isFr ? '📋 Grille de réussite BAC' : '📋 BAC Marking Checklist') : '📋 قائمة تدقيق المصحّح في البكالوريا',
      kind: 'checklist',
      items: data.bacChecklist,
      isLtr
    });
  }

  if (data.miniPractice?.length) {
    parts.push({
      id: 'practice',
      label: isLtr ? (isFr ? '✍️ Entraînement corrigé' : '✍️ Practice & Full Solutions') : '✍️ تدرّب بنفسك (مع الحلول المفصّلة)',
      kind: 'miniPractice',
      lessonId,
      items: data.miniPractice,
      isLtr
    });
  }

  if (data.sections?.length || data.glossary?.length) {
    parts.push({
      id: 'mindmap',
      label: isLtr ? (isFr ? '🗺️ Carte mentale de la leçon' : '🗺️ Visual Mind Map') : '🗺️ الخريطة الذهنية للدرس',
      kind: 'mindmap',
      rootTitle: fallbackTitle,
      branches: [
        ...(data.sections || []).map(sec => ({
          label: sec.heading.replace(/^\d+[\.\-]\s*/, ''),
          detail: sec.formula || (sec.points?.[0] || '').slice(0, 75),
          color: '#0b3c5d'
        })),
        ...(data.glossary?.length ? [{
          label: isLtr ? (isFr ? 'Notions clés' : 'Key terms') : 'أهم المصطلحات',
          detail: data.glossary.slice(0, 3).map(g => g.term).join(' · '),
          color: '#0d9488'
        }] : []),
        ...(data.mistake ? [{
          label: isLtr ? (isFr ? 'Piège à éviter' : 'Trap to avoid') : 'فخ الامتحان',
          detail: data.mistake.slice(0, 85),
          color: '#b91c1c'
        }] : []),
        ...(data.trick ? [{
          label: isLtr ? (isFr ? 'Astuce 20/20' : '20/20 Tip') : 'حيلة 20/20',
          detail: data.trick.slice(0, 85),
          color: '#b45309'
        }] : [])
      ],
      isLtr
    });
  }

  if (data.quickCheck) {
    parts.push({
      id: 'quick',
      label: isLtr ? (isFr ? '⚡ Mini-test éclair' : '⚡ Instant Self-Check') : '⚡ تحدّي الـ 10 ثوانٍ (اختبر فهمك فوراً)',
      kind: 'quickCheck',
      lessonId,
      q: data.quickCheck.q,
      a: data.quickCheck.a,
      isLtr
    });
  }

  return parts;
}
