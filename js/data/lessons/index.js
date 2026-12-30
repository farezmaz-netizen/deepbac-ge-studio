/* =====================================================================
   الفهرس الموحّد لجميع دروس السنة الثالثة ثانوي — تسيير واقتصاد (228/228)
   يدمج الشرح الأساسي مع القصص والتشبيهات اليومية والأفخاخ وسؤال التحقق السريع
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

export const FULL_LESSONS = Object.fromEntries(
  Object.entries(BASE_LESSONS).map(([id, base]) => [
    id,
    { ...base, ...(ENRICHMENTS[id] || {}) }
  ])
);

/**
 * Splits any lesson into a clear, enjoyable, interactive multi-step journey
 * (Story Hook -> Simple Steps + Trap -> Visual Table -> Worked Example + Trick -> Quick Self-Check)
 */
export function getLessonParts(lessonId, fallbackTitle) {
  const data = FULL_LESSONS[lessonId];
  if (!data) return [];
  const isLtr = lessonId.startsWith('fr-') || lessonId.startsWith('en-');

  const parts = [
    {
      label: isLtr ? (lessonId.startsWith('fr-') ? '🎬 Comprendre en 10 secondes' : '🎬 Understand it in 10 seconds') : '🎬 الفهم السريع بالخيال (في 10 ثوانٍ)',
      kind: 'hook',
      hook: data.hook || '',
      why: data.why || '',
      text: data.overview || fallbackTitle,
      isLtr
    },
    {
      label: isLtr ? (lessonId.startsWith('fr-') ? '🧩 Points clés étape par étape' : '🧩 Key points step by step') : '🧩 القواعد خطوة بخطوة (بدون تعقيد)',
      kind: 'steps',
      bullets: data.keyPoints || [],
      mistake: data.mistake || '',
      isLtr
    }
  ];

  if (data.table) {
    parts.push({
      label: isLtr ? '📊 Tableau comparatif' : '📊 الجدول والمخطط التنظيمي',
      kind: 'table',
      headers: data.table.headers,
      rows: data.table.rows,
      isLtr
    });
  }

  if (data.example || data.trick) {
    parts.push({
      label: isLtr ? (lessonId.startsWith('fr-') ? '✍️ Exemple & Astuce BAC' : '✍️ Worked Example & BAC Tip') : '✍️ مثال السبورة + حيلة 20/20',
      kind: 'example',
      example: data.example || '',
      trick: data.trick || '',
      isLtr
    });
  }

  if (data.quickCheck) {
    parts.push({
      label: isLtr ? (lessonId.startsWith('fr-') ? '⚡ Mini-test éclair' : '⚡ Instant Self-Check') : '⚡ تحدّي الـ 10 ثوانٍ (اختبر فهمك فوراً)',
      kind: 'quickCheck',
      lessonId,
      q: data.quickCheck.q,
      a: data.quickCheck.a,
      isLtr
    });
  }

  return parts;
}
