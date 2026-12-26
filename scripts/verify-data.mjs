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

// v5.0 assertions: full 228/228 lessons + Master Tutor + 10/10 exam papers + 204 official PDF exams (408 files)
assert.equal(bundle.version, '5.0', 'Expected bundle version 5.0');
const fullLessons = bundle.fullLessons;
assert.ok(fullLessons && typeof fullLessons === 'object', 'Missing bundle.fullLessons');
const fullIds = Object.keys(fullLessons);
assert.equal(fullIds.length, 228, 'Expected 228 full lessons');
for (const id of lessonIds) {
  assert.ok(id in fullLessons, `Missing full lesson content for ${id}`);
  const d = fullLessons[id];
  assert.ok(d.overview && d.overview.length >= 20, `Empty/short overview for ${id}`);
  assert.ok(Array.isArray(d.keyPoints) && d.keyPoints.length > 0, `Missing keyPoints for ${id}`);
  assert.ok(d.trick && d.trick.length >= 10, `Missing trick for ${id}`);
  const raw = JSON.stringify(d);
  assert.ok(!raw.includes('تتطلب حساباً') && !raw.includes('هيكل فقط'), `Placeholder found in ${id}`);
}
for (const id of fullIds) {
  assert.ok(lessonIds.has(id), `Extra unknown full lesson id: ${id}`);
}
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
  simulationSubParts: simParts
});
