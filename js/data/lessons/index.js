/* =====================================================================
   الفهرس الموحّد لجميع دروس السنة الثالثة ثانوي — تسيير واقتصاد (228/228)
   ===================================================================== */

import { ACCOUNTING_LESSONS } from './accounting.js';
import { ECONOMICS_LESSONS } from './economics.js';
import { MATH_LESSONS } from './math.js';
import { LAW_LESSONS } from './law.js';
import { HUMANITIES_LESSONS } from './humanities.js';
import { LANGUAGES_LESSONS } from './languages.js';

export const FULL_LESSONS = {
  ...ACCOUNTING_LESSONS,
  ...ECONOMICS_LESSONS,
  ...MATH_LESSONS,
  ...LAW_LESSONS,
  ...HUMANITIES_LESSONS,
  ...LANGUAGES_LESSONS
};

/**
 * Splits any lesson into 3 interactive navigable reader parts
 * so the dot stepper (• • •) and Next/Prev Part buttons truly work!
 */
export function getLessonParts(lessonId, fallbackTitle) {
  const data = FULL_LESSONS[lessonId];
  if (!data) return [];
  const parts = [
    {
      label: 'الفكرة الأساسية والشرح المبسط',
      kind: 'overview',
      text: data.overview || fallbackTitle,
      bullets: data.keyPoints || []
    }
  ];
  if (data.table) {
    parts.push({
      label: 'الجدول والمخطط التنظيمي للدرس',
      kind: 'table',
      headers: data.table.headers,
      rows: data.table.rows
    });
  }
  if (data.example || data.trick) {
    parts.push({
      label: 'مثال تطبيقي + حيلة البكالوريا (20/20)',
      kind: 'example',
      example: data.example || '',
      trick: data.trick || ''
    });
  }
  return parts;
}
