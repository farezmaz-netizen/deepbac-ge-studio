/* =====================================================================
   إدارة الحالة والتخزين المحلي (localStorage) — خصوصية كاملة بدون خادم
   ===================================================================== */

import { DEFAULT_WEEKLY_PLAN } from './data/wellness.js';

const STORAGE_KEY = 'deepbac_ge_studio_v1';

const DEFAULT_STATE = {
  theme: 'light',
  bacDate: '2027-06-13',
  completedLessons: [],      // array of lesson IDs
  lessonNotes: {},           // { [lessonId]: string }
  solvedExams: [],           // array of exam IDs
  quizAnswers: {},           // { [questionId]: { selected, correct } }
  xp: 0,
  flashcardMastery: {},      // { [cardId]: 'known' | 'review' }
  studyCorner: [],           // array of checklist IDs
  dailyGoals: [
    { id: 'dg-1', text: 'مراجعة منهجية التسيير المحاسبي والمالي (×6)', done: false },
    { id: 'dg-2', text: 'حل 5 أسئلة سريعة من بنك الاختبارات المدمج', done: false },
    { id: 'dg-3', text: 'تجربة حاسبة المعدل وتحديد الهدف الدراسي', done: false }
  ],
  marks: {
    accounting: '',
    economics: '',
    math: '',
    history: '',
    arabic: '',
    law: '',
    french: '',
    english: '',
    philosophy: '',
    islamic: '',
    pe: '',
    peExempt: false,
    tamazight: '',
    tamazightEnabled: false
  },
  targetAvg: '14',
  weeklyPlan: DEFAULT_WEEKLY_PLAN,
  lastSubjectKey: 'accounting',
  pomodoroSessions: 0,
  tutorAttempts: {},         // { [exId]: { value, status: 'correct'|'wrong', feedback, timestamp } }
  errorNotebook: [],         // array of exercise IDs the student got wrong and hasn't mastered yet
  simAnswers: {},            // { [simId_partIdx]: { value, ok } }
  examNotes: {},             // { [examId]: string }
  srsState: {},              // { [cardId]: { reps, interval, ef, due } }
  palaceMastered: [],        // array of loci IDs
  customMnemonics: [],       // [{ id, title, code, story }]
  arenaHighScore: 0,
  feynmanDone: [],
  quickChecksDone: [],
  assistantHistory: [],      // [{ id, role: 'user'|'bot', text, meta?, ts }]
  smartReviewHistory: {},    // { [lessonId]: { bestScore, lastScore, attempts, lastAt } }
  lessonQuizDone: {}         // { [exerciseId]: { ok, ts } }
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      marks: { ...DEFAULT_STATE.marks, ...(parsed.marks || {}) },
      lessonNotes: { ...(parsed.lessonNotes || {}) },
      examNotes: { ...(parsed.examNotes || {}) },
      quizAnswers: { ...(parsed.quizAnswers || {}) },
      flashcardMastery: { ...(parsed.flashcardMastery || {}) },
      srsState: { ...(parsed.srsState || {}) },
      palaceMastered: Array.isArray(parsed.palaceMastered) ? parsed.palaceMastered : [],
      customMnemonics: Array.isArray(parsed.customMnemonics) ? parsed.customMnemonics : [],
      feynmanDone: Array.isArray(parsed.feynmanDone) ? parsed.feynmanDone : [],
      quickChecksDone: Array.isArray(parsed.quickChecksDone) ? parsed.quickChecksDone : [],
      assistantHistory: Array.isArray(parsed.assistantHistory) ? parsed.assistantHistory.slice(-40) : [],
      smartReviewHistory: { ...(parsed.smartReviewHistory || {}) },
      lessonQuizDone: { ...(parsed.lessonQuizDone || {}) },
      tutorAttempts: { ...(parsed.tutorAttempts || {}) },
      simAnswers: { ...(parsed.simAnswers || {}) },
      errorNotebook: Array.isArray(parsed.errorNotebook) ? parsed.errorNotebook : []
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export let state = loadState();

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  saveState();
}

export function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme || 'light');
}

export function toggleLesson(lessonId) {
  const idx = state.completedLessons.indexOf(lessonId);
  if (idx >= 0) {
    state.completedLessons.splice(idx, 1);
    state.xp = Math.max(0, state.xp - 10);
  } else {
    state.completedLessons.push(lessonId);
    state.xp += 10;
  }
  saveState();
  return idx < 0;
}

export function setLessonNote(lessonId, note) {
  const trimmed = note.trim();
  if (trimmed) state.lessonNotes[lessonId] = trimmed;
  else delete state.lessonNotes[lessonId];
  saveState();
}

export function toggleExamSolved(examId) {
  const idx = state.solvedExams.indexOf(examId);
  if (idx >= 0) {
    state.solvedExams.splice(idx, 1);
  } else {
    state.solvedExams.push(examId);
    state.xp += 25;
  }
  saveState();
  return idx < 0;
}

export function recordQuizAnswer(questionId, selected, isCorrect, points) {
  const already = state.quizAnswers[questionId];
  state.quizAnswers[questionId] = { selected, correct: isCorrect };
  if (!already && isCorrect) state.xp += points;
  saveState();
}

export function setFlashcardStatus(cardId, status) {
  state.flashcardMastery[cardId] = status;
  saveState();
}

export function toggleStudyCorner(id) {
  const idx = state.studyCorner.indexOf(id);
  if (idx >= 0) state.studyCorner.splice(idx, 1);
  else state.studyCorner.push(id);
  saveState();
}

export function exportBackupJson() {
  return JSON.stringify({ exportedAt: new Date().toISOString(), app: 'BacGE Studio', data: state }, null, 2);
}

export function importBackupJson(jsonText) {
  const parsed = JSON.parse(jsonText);
  const incoming = parsed.data || parsed;
  if (!incoming || typeof incoming !== 'object') throw new Error('Invalid backup');
  state = {
    ...structuredClone(DEFAULT_STATE),
    ...incoming,
    marks: { ...DEFAULT_STATE.marks, ...(incoming.marks || {}) },
    srsState: { ...(incoming.srsState || {}) },
    palaceMastered: Array.isArray(incoming.palaceMastered) ? incoming.palaceMastered : [],
    customMnemonics: Array.isArray(incoming.customMnemonics) ? incoming.customMnemonics : [],
    feynmanDone: Array.isArray(incoming.feynmanDone) ? incoming.feynmanDone : [],
    quickChecksDone: Array.isArray(incoming.quickChecksDone) ? incoming.quickChecksDone : [],
    assistantHistory: Array.isArray(incoming.assistantHistory) ? incoming.assistantHistory.slice(-40) : [],
    smartReviewHistory: { ...(incoming.smartReviewHistory || {}) },
    lessonQuizDone: { ...(incoming.lessonQuizDone || {}) },
    errorNotebook: Array.isArray(incoming.errorNotebook) ? incoming.errorNotebook : []
  };
  applyTheme();
  saveState();
}

export function resetAllData() {
  state = structuredClone(DEFAULT_STATE);
  applyTheme();
  saveState();
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatRich(str) {
  return escapeHtml(str).replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}
