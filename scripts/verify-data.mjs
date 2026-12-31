import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const dataDir = path.resolve(process.cwd(), 'data');
const bundle = JSON.parse(fs.readFileSync(path.join(dataDir, 'deepbac-ge-all.json'), 'utf8'));

const subjects = bundle.curriculum.subjects;
assert.equal(subjects.length, 10, 'Expected 10 GE subjects');

const coefSum = subjects.reduce((acc, s) => acc + s.coefficient, 0);
assert.equal(coefSum, 33, 'Expected base coefficient sum = 33 (34 with PE)');

const lessonIds = new Set();
let totalLessons = 0;
for (const s of subjects) {
  assert.match(s.hexColor, /^#[0-9a-fA-F]{6}$/, `Invalid hexColor for ${s.key}`);
  assert.ok(s.url.startsWith('https://deepbac.com/'), `Invalid URL for ${s.key}`);
  for (const u of s.units) {
    for (const l of u.lessons) {
      assert.ok(!lessonIds.has(l.id), `Duplicate lesson id: ${l.id}`);
      lessonIds.add(l.id);
      totalLessons += 1;
    }
  }
}
assert.equal(totalLessons, 228, 'Expected 228 lessons');

const examIds = new Set();
for (const e of bundle.exams.corePastExams) {
  assert.ok(!examIds.has(e.id), `Duplicate exam id: ${e.id}`);
  examIds.add(e.id);
  assert.ok(e.viewUrl.startsWith('https://deepbac.com/past-exams/view/'), `Bad exam viewUrl: ${e.id}`);
  if (e.pdfUrl) assert.ok(e.pdfUrl.startsWith('https://deepbac.com/uploads/exams/'), `Bad pdfUrl: ${e.id}`);
}
assert.equal(bundle.exams.corePastExams.length, 80, 'Expected 80 core past exams');
assert.equal(bundle.practice.quizzes.length, 23, 'Expected 23 built-in quizzes');
assert.equal(bundle.practice.flashcards.length, 26, 'Expected 26 built-in flashcards');
assert.equal(Object.keys(bundle.previews).length, 4, 'Expected 4 lesson previews');
assert.equal(bundle.wellness.sections.length, 6, 'Expected 6 wellness sections');

// v9.0 assertions: official curriculum order + 228/228 LONG comprehensive lessons + Master Tutor + 10/10 exam papers + 204 official PDF exams + 43 curated sources + Memory Lab
assert.equal(bundle.version, '9.0', 'Expected bundle version 9.0');
for (const s of subjects) {
  for (const u of s.units) {
    assert.ok(u.term && u.term.length > 0, `Missing term label on unit ${u.title} in ${s.key}`);
  }
}
const fullLessons = bundle.fullLessons;
assert.ok(fullLessons && typeof fullLessons === 'object', 'Missing bundle.fullLessons');
const fullIds = Object.keys(fullLessons);
assert.equal(fullIds.length, 228, 'Expected 228 full lessons');
let totalLessonChars = 0;
for (const id of lessonIds) {
  assert.ok(id in fullLessons, `Missing full lesson content for ${id}`);
  const d = fullLessons[id];
  assert.ok(d.overview && d.overview.length >= 20, `Empty/short overview for ${id}`);
  assert.ok(Array.isArray(d.keyPoints) && d.keyPoints.length > 0, `Missing keyPoints for ${id}`);
  assert.ok(d.trick && d.trick.length >= 10, `Missing trick for ${id}`);
  assert.ok(d.hook && d.hook.length >= 20, `Missing/short story hook for ${id}`);
  assert.ok(d.why && d.why.length >= 10, `Missing/short why for ${id}`);
  assert.ok(d.mistake && d.mistake.length >= 10, `Missing/short mistake for ${id}`);
  assert.ok(d.quickCheck && d.quickCheck.q && d.quickCheck.a, `Missing quickCheck for ${id}`);
  // v9.0 deep lesson assertions
  assert.ok(typeof d.readTime === 'number' && d.readTime >= 8, `Missing/low readTime for ${id}`);
  assert.ok(d.intro && d.intro.length >= 120, `Missing/short intro for ${id}`);
  assert.ok(Array.isArray(d.sections) && d.sections.length >= 3, `Expected >=3 deep sections for ${id}`);
  for (const sec of d.sections) {
    assert.ok(sec.heading && sec.body && sec.body.length >= 80, `Short section body in ${id}: ${sec.heading}`);
  }
  assert.ok(Array.isArray(d.glossary) && d.glossary.length >= 3, `Expected >=3 glossary items for ${id}`);
  assert.ok(Array.isArray(d.workedExamples) && d.workedExamples.length >= 2, `Expected >=2 workedExamples for ${id}`);
  assert.ok(Array.isArray(d.bacChecklist) && d.bacChecklist.length >= 3, `Expected >=3 bacChecklist items for ${id}`);
  assert.ok(Array.isArray(d.miniPractice) && d.miniPractice.length >= 2, `Expected >=2 miniPractice items for ${id}`);
  const raw = JSON.stringify(d);
  totalLessonChars += raw.length;
  assert.ok(raw.length >= 3000, `Lesson too short (${raw.length} chars) for ${id}`);
  assert.ok(!raw.includes('تتطلب حساباً') && !raw.includes('هيكل فقط'), `Placeholder found in ${id}`);
}
for (const id of fullIds) {
  assert.ok(lessonIds.has(id), `Extra unknown full lesson id: ${id}`);
}
console.log('AVG_LESSON_CHARS:', Math.round(totalLessonChars / fullIds.length));
assert.equal(Object.keys(bundle.masterLessons.subjects).length, 10, 'Expected 10 master lesson subjects');
assert.equal(bundle.tutor.exercises.length, 45, 'Expected 45 tutor exercises');
const simParts = bundle.tutor.bacSimulations.reduce((acc, s) => acc + s.subParts.length, 0);
assert.equal(bundle.tutor.bacSimulations.length, 3, 'Expected 3 BAC simulations');
assert.equal(simParts, 11, 'Expected 11 BAC simulation subParts');
assert.equal(Object.keys(bundle.examPapers || {}).length, 10, 'Expected 10 in-app exam papers');
for (const s of subjects) {
  const p = bundle.examPapers[s.key];
  assert.ok(p && p.parts?.length > 0 && p.solutionParts?.length > 0, `Missing examPaper parts/solution for ${s.key}`);
}
assert.equal(bundle.officialPdfs.length, 204, 'Expected 204 official PDF exam entries');
for (const item of bundle.officialPdfs) {
  assert.ok(item.paperUrl.startsWith('https://farezmaz-netizen.github.io/bac-ge-pdfs/'), `Bad paperUrl: ${item.id}`);
  assert.ok(item.solutionUrl.startsWith('https://farezmaz-netizen.github.io/bac-ge-pdfs/'), `Bad solutionUrl: ${item.id}`);
}

// Curated Sources checks
assert.ok(Array.isArray(bundle.curatedSources) && bundle.curatedSources.length === 43, 'Expected 43 curatedSources');
const platCounts = { website: 0, youtube: 0, telegram: 0, facebook: 0 };
const srcIds = new Set();
for (const src of bundle.curatedSources) {
  assert.ok(!srcIds.has(src.id), `Duplicate source id: ${src.id}`);
  srcIds.add(src.id);
  assert.ok(src.url.startsWith('https://'), `Bad source URL: ${src.id}`);
  assert.ok(src.platform in platCounts, `Unknown platform: ${src.platform}`);
  platCounts[src.platform] += 1;
}
assert.deepEqual(platCounts, { website: 12, youtube: 20, telegram: 6, facebook: 5 }, 'Unexpected platform counts');
assert.equal(bundle.antiDistractionRule?.length, 3, 'Expected 3 antiDistractionRule steps');

// Memory Lab checks
const ml = bundle.memoryLab;
assert.ok(ml && typeof ml === 'object', 'Missing bundle.memoryLab');
assert.equal(ml.palaces.length, 3, 'Expected 3 memory palaces');
const totalLoci = ml.palaces.reduce((acc, p) => acc + p.loci.length, 0);
assert.equal(totalLoci, 19, 'Expected 19 memory palace loci');
assert.equal(ml.srsDeck.length, 30, 'Expected 30 SM-2 SRS cards');
assert.equal(ml.feynmanTopics.length, 8, 'Expected 8 Feynman topics');
assert.equal(ml.mnemonicStories.length, 7, 'Expected 7 mnemonic stories');
assert.equal(ml.blurtingPrompts.length, 8, 'Expected 8 blurting prompts');
assert.equal(ml.arenaQuestions.length, 24, 'Expected 24 Arena questions');
for (const q of ml.arenaQuestions) {
  assert.equal(q.opts.length, 4, `Arena question ${q.id} must have 4 options`);
  assert.ok(q.ans >= 0 && q.ans <= 3, `Arena question ${q.id} invalid ans`);
}

console.log('ALL_DATA_CHECKS_PASSED', {
  version: bundle.version,
  subjects: subjects.length,
  lessons: totalLessons,
  fullLessons: fullIds.length,
  examPapers: Object.keys(bundle.examPapers).length,
  officialPdfExams: bundle.officialPdfs.length,
  officialPdfFiles: bundle.officialPdfs.length * 2,
  coefWithPE: coefSum + 1,
  corePastExams: bundle.exams.corePastExams.length,
  quizzes: bundle.practice.quizzes.length,
  flashcards: bundle.practice.flashcards.length,
  masterSubjects: Object.keys(bundle.masterLessons.subjects).length,
  tutorExercises: bundle.tutor.exercises.length,
  simulations: bundle.tutor.bacSimulations.length,
  simulationSubParts: simParts,
  curatedSources: bundle.curatedSources.length,
  platformCounts: platCounts,
  memoryPalaces: ml.palaces.length,
  memoryLoci: totalLoci,
  srsCards: ml.srsDeck.length,
  feynmanTopics: ml.feynmanTopics.length,
  mnemonicStories: ml.mnemonicStories.length,
  blurtingPrompts: ml.blurtingPrompts.length,
  arenaQuestions: ml.arenaQuestions.length
});
