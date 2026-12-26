/* =====================================================================
   أرشيف مواضيع البكالوريا (2008–2026) — شعبة تسيير واقتصاد (branch=ge)
   الروابط المبنية على المعرّفات المؤكدة من deepbac.com للمواد الأربع الأساسية،
   وروابط PDF المباشرة المرصودة فقط (دون تخمين أي مسار غير مؤكد).
   ===================================================================== */

const GE_ENCODED = '%D8%AA%D8%B3%D9%8A%D9%8A%D8%B1%20%D9%88%D8%A7%D9%82%D8%AA%D8%B5%D8%A7%D8%AF';

function buildSequentialExams(subjectKey, startId, specialPdfMap = {}) {
  // الترتيب المرصود على deepbac.com: 2026..2018 (9 عناصر)، 2017 (موضوعان)، 2016..2008 (9 عناصر) = 20 موضوعاً
  const years = [];
  for (let y = 2026; y >= 2018; y--) years.push({ year: y, session: 'دورة جوان' });
  years.push({ year: 2017, session: 'الدورة الاستثنائية' });
  years.push({ year: 2017, session: 'دورة جوان' });
  for (let y = 2016; y >= 2008; y--) years.push({ year: y, session: 'دورة جوان' });

  return years.map((entry, idx) => {
    const id = startId + idx;
    const key = `${entry.year}-${idx}`;
    return {
      id: `${subjectKey}-${id}`,
      deepbacExamId: id,
      subjectKey,
      year: entry.year,
      session: entry.session,
      viewUrl: `https://deepbac.com/past-exams/view/${id}?subject_key=${subjectKey}&branch=${GE_ENCODED}`,
      pdfUrl: specialPdfMap[id] || null,
      archiveKey: key
    };
  });
}

export const CORE_PAST_EXAMS = [
  ...buildSequentialExams('accounting', 517, {
    517: 'https://deepbac.com/uploads/exams/exam_1792338709100_1af17eccdb4fcdc2.pdf',
    536: 'https://deepbac.com/uploads/exams/exam_1792339087350_032874657d774871.pdf'
  }),
  ...buildSequentialExams('economics', 497, {
    497: 'https://deepbac.com/uploads/exams/exam_1792337452492_94c2e6678e755c37.pdf',
    516: 'https://deepbac.com/uploads/exams/exam_1792337706166_1d6e042cf3a54dbd.pdf'
  }),
  ...buildSequentialExams('law', 537, {
    537: 'https://deepbac.com/uploads/exams/exam_1792402360204_ed10ac1cc9905ba6.pdf',
    556: 'https://deepbac.com/uploads/exams/exam_1792402639412_2112ad8c8dfb4160.pdf'
  }),
  ...buildSequentialExams('math', 618, {
    618: 'https://deepbac.com/uploads/exams/exam_1792424354114_faff8694e027785d.pdf'
  })
];

export const EXAM_YEARS = Array.from({ length: 19 }, (_, i) => 2026 - i);

export const SUBJECT_ARCHIVE_LINKS = [
  { key: 'accounting', name: 'التسيير المحاسبي والمالي', count: 20, url: 'https://deepbac.com/past-exams/accounting?branch=ge', detailed: true },
  { key: 'economics', name: 'الاقتصاد والمناجمنت', count: 20, url: 'https://deepbac.com/past-exams/economics?branch=ge', detailed: true },
  { key: 'math', name: 'الرياضيات (تسيير واقتصاد)', count: 20, url: 'https://deepbac.com/past-exams/math?branch=ge', detailed: true },
  { key: 'law', name: 'القانون', count: 20, url: 'https://deepbac.com/past-exams/law?branch=ge', detailed: true },
  { key: 'history', name: 'التاريخ والجغرافيا', count: 83, url: 'https://deepbac.com/past-exams/history?branch=ge', detailed: false },
  { key: 'philosophy', name: 'الفلسفة', count: 82, url: 'https://deepbac.com/past-exams/philosophy?branch=ge', detailed: false },
  { key: 'islamic', name: 'العلوم الإسلامية', count: 20, url: 'https://deepbac.com/past-exams/islamic?branch=ge', detailed: false },
  { key: 'arabic', name: 'اللغة العربية', count: 60, url: 'https://deepbac.com/past-exams/arabic?branch=ge', detailed: false },
  { key: 'french', name: 'اللغة الفرنسية', count: 61, url: 'https://deepbac.com/past-exams/french?branch=ge', detailed: false },
  { key: 'english', name: 'اللغة الإنجليزية', count: 61, url: 'https://deepbac.com/past-exams/english?branch=ge', detailed: false }
];
