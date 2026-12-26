export type SubjectGroupId = 'core' | 'humanities' | 'languages';

export interface SubjectDomain {
  name: string;
  hours: number;
  pct: number;
}

export interface LessonItem {
  id: string;
  title: string;
  parts: number;
  url?: string;
  previewKey?: keyof DeepBacPreviewsMap;
}

export interface SubjectUnit {
  title: string;
  lessons: LessonItem[];
}

export interface Subject {
  key: string;
  name: string;
  shortName: string;
  symbol: string;
  emoji: string;
  group: SubjectGroupId;
  deepbacGroup: string;
  color: string;
  hexColor: string;
  gradient: string;
  coefficient: number;
  deepbacId: number | null;
  url: string;
  lesson1Url: string;
  exercisesUrl: string;
  examsUrl: string;
  estimatedMinutes: number;
  exercisesCount: number;
  pastExamsCount: number;
  pastExamsScope: string;
  tagline: string;
  domains?: SubjectDomain[];
  units: SubjectUnit[];
}

export interface LessonPreviewTable {
  subject: string;
  lessonTitle: string;
  url: string;
  summary: string;
  tableTitle: string;
  headers: string[];
  rows: string[][];
}

export interface DeepBacPreviewsMap {
  accounting: LessonPreviewTable;
  economics: LessonPreviewTable;
  law: LessonPreviewTable;
  math: LessonPreviewTable;
}

export interface PastExamEntry {
  id: string;
  deepbacExamId: number;
  subjectKey: string;
  year: number;
  session: string;
  viewUrl: string;
  pdfUrl: string | null;
  archiveKey: string;
}

export interface QuizQuestion {
  id: string;
  subject: string;
  difficulty: 'سهل' | 'متوسط' | 'صعب' | string;
  points: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface FlashcardItem {
  id: string;
  subject: string;
  front: string;
  back: string;
}

export interface WellnessSection {
  id: string;
  title: string;
  subtitle: string;
  tips: string[];
  freezeProtocol?: string[];
}

export interface DeepBacGeBundle {
  exportedAt: string;
  source: string;
  curriculum: {
    meta: {
      stream: string;
      branchCode: string;
      bacYear: number;
      coefficientDecision: string;
      totalCoefficientsWithPE: number;
      totalCoefficientsPEExempt: number;
      stats: {
        lessons: number;
        exercises: number;
        minutes: number;
        hours: number;
        parts: number;
        subjects: number;
      };
    };
    groups: { id: string; label: string; coefSum?: number; desc?: string }[];
    subjects: Subject[];
    extraSubjects: {
      key: string;
      name: string;
      coefficient: number;
      optionalExempt?: boolean;
      bonusAbove10?: boolean;
    }[];
  };
  previews: DeepBacPreviewsMap;
  exams: {
    years: number[];
    subjectArchives: { key: string; name: string; count: number; url: string; detailed: boolean }[];
    corePastExams: PastExamEntry[];
  };
  practice: {
    quizzes: QuizQuestion[];
    flashcards: FlashcardItem[];
  };
  wellness: {
    sections: WellnessSection[];
    studyCornerChecklist: { id: string; label: string }[];
    defaultWeeklyPlan: { day: string; slot: string; focus: string }[];
  };
  designTokens: {
    brand: Record<string, string>;
    surfaces: Record<string, string>;
    status: Record<string, string>;
    subjectColors: Record<string, string>;
    fonts: { primary: string; secondary: string; fallbacks: string[] };
    radii: Record<string, number>;
    gradients: Record<string, string>;
  };
}

export interface BacMarksInput {
  [subjectKey: string]: number | '' | null | undefined;
  pe?: number | '' | null;
  peExempt?: boolean;
  tamazight?: number | '' | null;
  tamazightEnabled?: boolean;
}
