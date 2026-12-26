import type { BacMarksInput, DeepBacGeBundle, LessonItem, PastExamEntry, Subject } from './types';

export * from './types';

/** Official Algerian BAC rule: truncate to 2 decimals without rounding (9.996 -> 9.99). */
export function truncate2(value: number): number {
  return Math.floor((value + 1e-12) * 100) / 100;
}

export function getMention(avg: number): string {
  if (avg >= 18) return 'ممتاز';
  if (avg >= 16) return 'جيد جداً';
  if (avg >= 14) return 'جيد';
  if (avg >= 12) return 'قريب من الجيد';
  if (avg >= 10) return 'مقبول';
  return 'أقل من المعدل';
}

export function calculateBacAverage(subjects: Subject[], marks: BacMarksInput, targetAvg = 10) {
  let totalPoints = 0;
  let enteredCoef = 0;
  let totalCoef = 0;
  let remainingCoef = 0;

  for (const s of subjects) {
    totalCoef += s.coefficient;
    const raw = marks[s.key];
    if (raw !== '' && raw !== null && raw !== undefined && !Number.isNaN(Number(raw))) {
      totalPoints += Math.min(20, Math.max(0, Number(raw))) * s.coefficient;
      enteredCoef += s.coefficient;
    } else {
      remainingCoef += s.coefficient;
    }
  }

  if (!marks.peExempt) {
    totalCoef += 1;
    const pe = marks.pe;
    if (pe !== '' && pe !== null && pe !== undefined && !Number.isNaN(Number(pe))) {
      totalPoints += Math.min(20, Math.max(0, Number(pe)));
      enteredCoef += 1;
    } else {
      remainingCoef += 1;
    }
  }

  let tamazightBonus = 0;
  if (marks.tamazightEnabled && marks.tamazight !== '' && marks.tamazight != null && !Number.isNaN(Number(marks.tamazight))) {
    const tVal = Math.min(20, Math.max(0, Number(marks.tamazight)));
    if (tVal > 10) tamazightBonus = (tVal - 10) * 2;
    totalPoints += tamazightBonus;
  }

  const average = enteredCoef > 0 ? truncate2(totalPoints / enteredCoef) : null;
  const neededInRemaining = remainingCoef > 0 ? ((targetAvg * totalCoef) - totalPoints) / remainingCoef : null;

  return {
    totalPoints: truncate2(totalPoints),
    enteredCoef,
    totalCoef,
    remainingCoef,
    tamazightBonus,
    average,
    mention: average !== null ? getMention(average) : null,
    neededInRemaining: neededInRemaining !== null ? truncate2(neededInRemaining) : null
  };
}

export function calculateTva(amount: number, rate: 0.19 | 0.09, direction: 'from_ttc' | 'from_ht') {
  const ht = direction === 'from_ttc' ? amount / (1 + rate) : amount;
  const tva = ht * rate;
  const ttc = ht + tva;
  return { ht: truncate2(ht), tva: truncate2(tva), ttc: truncate2(ttc) };
}

export function calculateBreakEven(fixedCosts: number, marginRatePercent: number): number | null {
  if (marginRatePercent <= 0) return null;
  return truncate2(fixedCosts / (marginRatePercent / 100));
}

export function searchLessons(
  bundle: DeepBacGeBundle,
  query: string
): Array<LessonItem & { subjectKey: string; subjectName: string; unitTitle: string }> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results: Array<LessonItem & { subjectKey: string; subjectName: string; unitTitle: string }> = [];
  for (const s of bundle.curriculum.subjects) {
    for (const u of s.units) {
      for (const l of u.lessons) {
        if (
          l.title.toLowerCase().includes(q) ||
          u.title.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q)
        ) {
          results.push({ ...l, subjectKey: s.key, subjectName: s.name, unitTitle: u.title });
        }
      }
    }
  }
  return results;
}

export function getExamsBySubject(bundle: DeepBacGeBundle, subjectKey: string): PastExamEntry[] {
  return bundle.exams.corePastExams.filter(e => e.subjectKey === subjectKey);
}
