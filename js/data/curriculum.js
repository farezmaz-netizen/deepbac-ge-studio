/* =====================================================================
   منهاج شعبة تسيير واقتصاد (branch=ge) — البيانات المستخرجة من deepbac.com
   مُعادة الهيكلة حسب الأهمية في معدل البكالوريا (المواد الأساسية والتخصصية،
   الهوية والثقافة، واللغات).
   ملاحظة: المعاملات الرسمية مأخوذة من القرار الوزاري رقم 186 الساري
   لدورة بكالوريا 2027 (بعد إلغاء القرار 20 بالقرار 36 في سبتمبر 2026).
   ===================================================================== */

export const GROUPS = [
  { id: 'all', label: 'جميع المواد (10)' },
  { id: 'core', label: 'الأساسية والتخصصية', coefSum: 18, desc: 'أثقل وزن في المعدل: المحاسبة، الاقتصاد، الرياضيات، القانون' },
  { id: 'humanities', label: 'الهوية والثقافة', coefSum: 8, desc: 'التاريخ والجغرافيا، الفلسفة، العلوم الإسلامية' },
  { id: 'languages', label: 'اللغات', coefSum: 7, desc: 'العربية، الفرنسية، الإنجليزية' }
];

export const SUBJECTS = [
  {
    key: 'accounting',
    name: 'التسيير المحاسبي والمالي',
    shortName: 'المحاسبة',
    symbol: 'مح',
    group: 'core',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-accounting)',
    gradient: 'linear-gradient(135deg, #0c3b56 0%, #0e7490 100%)',
    coefficient: 6,
    deepbacId: 15,
    url: 'https://deepbac.com/subject/15',
    lesson1Url: 'https://deepbac.com/subject/15/lesson/638',
    exercisesUrl: 'https://deepbac.com/exercises?subject=15',
    examsUrl: 'https://deepbac.com/past-exams/accounting?branch=ge',
    estimatedMinutes: 1090,
    exercisesCount: 1870,
    pastExamsCount: 20,
    pastExamsScope: 'خاصة بالشعبة (2008–2026)',
    tagline: 'أعلى معامل في الشعبة (×6) — النظام المحاسبي المالي، التحليل المالي والمحاسبة التحليلية',
    domains: [
      { name: 'أعمال نهاية السنة – التسويات', hours: 33, pct: 24.4 },
      { name: 'إعداد الكشوف المالية وتحليلها', hours: 33, pct: 24.4 },
      { name: 'تمويل واختيار المشاريع الاستثمارية', hours: 25, pct: 18.5 },
      { name: 'حساب وتحليل التكاليف الكلية', hours: 24, pct: 17.8 },
      { name: 'التكاليف الجزئية', hours: 20, pct: 14.8 }
    ],
    units: [
      {
        title: 'المنهجية والمكتسبات القبلية',
        lessons: [
          { id: 'acc-1', title: 'منهجية امتحان البكالوريا في التسيير المحاسبي والمالي', parts: 6, url: 'https://deepbac.com/subject/15/lesson/638', previewKey: 'accounting' },
          { id: 'acc-2', title: 'مكتسبات قبلية: النظام المحاسبي المالي والقيد والرسم على القيمة المضافة', parts: 7 }
        ]
      },
      {
        title: 'أعمال نهاية السنة – التسويات',
        lessons: [
          { id: 'acc-3', title: 'تقديم أعمال نهاية السنة: الجرد المادي والمحاسبي', parts: 6 },
          { id: 'acc-4', title: 'اهتلاك التثبيتات: الطرق الثلاث ومخطط الاهتلاك', parts: 8 },
          { id: 'acc-5', title: 'خسائر قيمة التثبيتات والتنازل عنها', parts: 8 },
          { id: 'acc-6', title: 'تسوية المخزونات', parts: 7 },
          { id: 'acc-7', title: 'تسوية حسابات الزبائن', parts: 7 },
          { id: 'acc-8', title: 'القيم المنقولة للتوظيف وحالة التقارب البنكي', parts: 7 },
          { id: 'acc-9', title: 'مؤونات الخصوم غير الجارية', parts: 6 },
          { id: 'acc-10', title: 'تسوية الأعباء والمنتوجات', parts: 6 }
        ]
      },
      {
        title: 'إعداد الكشوف المالية وتحليلها',
        lessons: [
          { id: 'acc-11', title: 'ميزان المراجعة بعد الجرد وإعداد حساب النتائج والميزانية الختامية', parts: 8 },
          { id: 'acc-12', title: 'تحليل النتائج حسب الطبيعة: مستويات النتائج ونسب التحليل', parts: 7 },
          { id: 'acc-13', title: 'قدرة التمويل الذاتي والتمويل الذاتي', parts: 6 },
          { id: 'acc-14', title: 'حساب النتائج حسب الوظيفة', parts: 7 },
          { id: 'acc-15', title: 'إعداد الميزانية الوظيفية', parts: 7 },
          { id: 'acc-16', title: 'تحليل الميزانية الوظيفية: رأس المال العامل والخزينة والنسب', parts: 7 }
        ]
      },
      {
        title: 'تمويل واختيار المشاريع الاستثمارية',
        lessons: [
          { id: 'acc-17', title: 'مدخل لتمويل التثبيتات', parts: 5 },
          { id: 'acc-18', title: 'الفوائد المركبة: القيمة المكتسبة والقيمة الحالية', parts: 6 },
          { id: 'acc-19', title: 'الدفعات الثابتة: القيمة المكتسبة والقيمة الحالية', parts: 7 },
          { id: 'acc-20', title: 'القرض العادي: جدول الاستهلاك والتسجيل المحاسبي', parts: 8 },
          { id: 'acc-21', title: 'اختيار المشاريع الاستثمارية: القيمة الحالية الصافية وفترة الاسترداد', parts: 7 }
        ]
      },
      {
        title: 'حساب وتحليل التكاليف الكلية',
        lessons: [
          { id: 'acc-22', title: 'معالجة الأعباء: الأعباء المباشرة وجدول توزيع الأعباء غير المباشرة', parts: 7 },
          { id: 'acc-23', title: 'تكلفة الشراء وتكلفة الإنتاج ومسك حسابات المخزون', parts: 7 },
          { id: 'acc-24', title: 'سعر التكلفة والنتيجة التحليلية والنتيجة الصافية للمحاسبة التحليلية', parts: 7 },
          { id: 'acc-25', title: 'المنتجات الجاري إنجازها والمنتجات الوسيطة', parts: 6 }
        ]
      },
      {
        title: 'التكاليف الجزئية',
        lessons: [
          { id: 'acc-26', title: 'التكلفة المتغيرة والهامش وجدول الاستغلال التفاضلي', parts: 7 },
          { id: 'acc-27', title: 'عتبة المردودية ونقطة الصفر وهامش الأمان', parts: 7 },
          { id: 'acc-28', title: 'التكلفة المتغيرة واتخاذ القرار', parts: 6 },
          { id: 'acc-29', title: 'التحميل العقلاني للأعباء الثابتة', parts: 7 }
        ]
      },
      {
        title: 'مواضيع بكالوريا نموذجية محلولة',
        lessons: [
          { id: 'acc-30', title: 'موضوع بكالوريا نموذجي محلول 1', parts: 8 },
          { id: 'acc-31', title: 'موضوع بكالوريا نموذجي محلول 2', parts: 8 }
        ]
      }
    ]
  },

  {
    key: 'economics',
    name: 'الاقتصاد والمناجمنت',
    shortName: 'الاقتصاد',
    symbol: 'اق',
    group: 'core',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-economics)',
    gradient: 'linear-gradient(135deg, #064e3b 0%, #0d9488 100%)',
    coefficient: 5,
    deepbacId: 16,
    url: 'https://deepbac.com/subject/16',
    lesson1Url: 'https://deepbac.com/subject/16/lesson/683',
    exercisesUrl: 'https://deepbac.com/exercises?subject=16',
    examsUrl: 'https://deepbac.com/past-exams/economics?branch=ge',
    estimatedMinutes: 915,
    exercisesCount: 1570,
    pastExamsCount: 20,
    pastExamsScope: 'خاصة بالشعبة (2008–2026)',
    tagline: 'ثاني أثقل مادة تخصصية (×5) — الميكانيزمات الاقتصادية، التجارة الدولية والمناجمنت',
    domains: [
      { name: 'الميكانيزمات الاقتصادية', hours: 25, pct: 32.9 },
      { name: 'المناجمنت (علم التسيير)', hours: 23, pct: 30.3 },
      { name: 'المبادلات الدولية', hours: 14, pct: 18.4 },
      { name: 'الاختلالات الاقتصادية', hours: 14, pct: 18.4 }
    ],
    units: [
      {
        title: 'المنهجية والمكتسبات القبلية',
        lessons: [
          { id: 'eco-1', title: 'منهجية امتحان البكالوريا في الاقتصاد والمناجمنت', parts: 6, url: 'https://deepbac.com/subject/16/lesson/683', previewKey: 'economics' },
          { id: 'eco-2', title: 'مكتسبات قبلية: المتعاملون الاقتصاديون، عوامل الإنتاج، المؤسسة ووظائفها، وسائل الدفع', parts: 7 }
        ]
      },
      {
        title: 'الميكانيزمات الاقتصادية',
        lessons: [
          { id: 'eco-3', title: 'المبادلة والنقود: التعريف، الخصائص، الوظائف، الأشكال', parts: 6 },
          { id: 'eco-4', title: 'إصدار النقود والكتلة النقدية', parts: 6 },
          { id: 'eco-5', title: 'السوق: تعريفه وأنواعه وأشكاله، والسعر', parts: 6 },
          { id: 'eco-6', title: 'الطلب ومرونته', parts: 7 },
          { id: 'eco-7', title: 'العرض ومرونته', parts: 6 },
          { id: 'eco-8', title: 'سعر التوازن', parts: 6 },
          { id: 'eco-9', title: 'النظام المصرفي وأنواع البنوك', parts: 6 },
          { id: 'eco-10', title: 'العمليات المصرفية', parts: 6 }
        ]
      },
      {
        title: 'المبادلات الدولية',
        lessons: [
          { id: 'eco-11', title: 'التجارة الخارجية: التعريف، الأسباب، الأهمية، السياسة', parts: 7 },
          { id: 'eco-12', title: 'ميزان المدفوعات والمنظمة العالمية للتجارة', parts: 7 },
          { id: 'eco-13', title: 'الصرف وسوق الصرف وسعر الصرف', parts: 6 },
          { id: 'eco-14', title: 'أنظمة الصرف وسياسة سعر الصرف', parts: 6 }
        ]
      },
      {
        title: 'الاختلالات الاقتصادية',
        lessons: [
          { id: 'eco-15', title: 'البطالة: التعريف، القياس، الأسباب، الأنواع', parts: 6 },
          { id: 'eco-16', title: 'آثار البطالة وإجراءات التخفيف منها', parts: 6 },
          { id: 'eco-17', title: 'التضخم: التعريف، القياس، الأنواع، الأسباب', parts: 7 },
          { id: 'eco-18', title: 'آثار التضخم ووسائل معالجته', parts: 6 }
        ]
      },
      {
        title: 'المناجمنت (علم التسيير)',
        lessons: [
          { id: 'eco-19', title: 'القيادة: التعريف، الأساليب، العوامل المؤثرة', parts: 6 },
          { id: 'eco-20', title: 'الدافعية: نظريتا ماسلو وهرزبرغ', parts: 6 },
          { id: 'eco-21', title: 'الاتصال في المؤسسة', parts: 6 },
          { id: 'eco-22', title: 'الرقابة: المراحل، الخصائص، الأنواع، الأساليب', parts: 6 },
          { id: 'eco-23', title: 'وظيفة التمويل ومهامها', parts: 6 },
          { id: 'eco-24', title: 'مصادر التمويل وعملياته', parts: 6 }
        ]
      },
      {
        title: 'مواضيع بكالوريا نموذجية محلولة',
        lessons: [
          { id: 'eco-25', title: 'موضوع بكالوريا نموذجي محلول 1', parts: 8 },
          { id: 'eco-26', title: 'موضوع بكالوريا نموذجي محلول 2', parts: 8 }
        ]
      }
    ]
  },

  {
    key: 'math',
    name: 'الرياضيات (تسيير واقتصاد)',
    shortName: 'الرياضيات',
    symbol: '∑',
    group: 'core',
    deepbacGroup: 'المواد العلمية',
    color: 'var(--subj-math)',
    gradient: 'linear-gradient(135deg, #1e3a8a 0%, #0284c7 100%)',
    coefficient: 5,
    deepbacId: 1,
    url: 'https://deepbac.com/subject/1',
    lesson1Url: 'https://deepbac.com/subject/1/lesson/685',
    exercisesUrl: 'https://deepbac.com/exercises?subject=1',
    examsUrl: 'https://deepbac.com/past-exams/math?branch=ge',
    estimatedMinutes: 745,
    exercisesCount: 1360,
    pastExamsCount: 20,
    pastExamsScope: '20 موضوعاً خاصاً بالشعبة (101 لكل الشعب)',
    tagline: 'منهاج خاص بشعبة تسيير واقتصاد (×5) — المتتاليات، الدوال، الإحصاء والاحتمالات',
    units: [
      {
        title: 'برنامج الرياضيات لشعبة تسيير واقتصاد',
        lessons: [
          { id: 'math-1', title: 'المكتسبات القبلية (شعبة تسيير واقتصاد)', parts: 10, url: 'https://deepbac.com/subject/1/lesson/685', previewKey: 'math' },
          { id: 'math-2', title: 'المتتاليات العددية (1): العموميات، الحسابية والهندسية، الاستدلال بالتراجع', parts: 12 },
          { id: 'math-3', title: 'المتتاليات العددية (2): الرتابة والتقارب والمتتالية u(n+1)=a·u(n)+b', parts: 12 },
          { id: 'math-4', title: 'الاشتقاقية والاستمرارية على مجال', parts: 12 },
          { id: 'math-5', title: 'النهايات والمستقيمات المقاربة', parts: 11 },
          { id: 'math-6', title: 'دراسة الدوال وحلّ المسائل', parts: 12 },
          { id: 'math-7', title: 'الدوال الأصلية والحساب التكاملي', parts: 12 },
          { id: 'math-8', title: 'الدالة اللوغاريتمية النيبيرية واللوغاريتم العشري', parts: 12 },
          { id: 'math-9', title: 'الدالة الأسية والدوال القوى', parts: 12 },
          { id: 'math-10', title: 'مسائل الإيداع والتسديد ودراسة دوال لوغاريتمية وأسية', parts: 12 },
          { id: 'math-11', title: 'الإحصاء: السلاسل الإحصائية لمتغيّرين', parts: 11 },
          { id: 'math-12', title: 'الاحتمالات', parts: 12 },
          { id: 'math-13', title: 'موضوع بكالوريا نموذجي محلول (رياضيات تسيير واقتصاد)', parts: 9 }
        ]
      }
    ]
  },

  {
    key: 'law',
    name: 'القانون',
    shortName: 'القانون',
    symbol: 'ق',
    group: 'core',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-law)',
    gradient: 'linear-gradient(135deg, #78350f 0%, #b45309 100%)',
    coefficient: 2,
    deepbacId: 17,
    url: 'https://deepbac.com/subject/17',
    lesson1Url: 'https://deepbac.com/subject/17/lesson/657',
    exercisesUrl: 'https://deepbac.com/exercises?subject=17',
    examsUrl: 'https://deepbac.com/past-exams/law?branch=ge',
    estimatedMinutes: 670,
    exercisesCount: 1150,
    pastExamsCount: 20,
    pastExamsScope: 'خاصة بالشعبة (2008–2026)',
    tagline: 'المادة التخصصية الرابعة (×2) — العقود والشركات التجارية، علاقات العمل والمالية العامة',
    domains: [
      { name: 'العقود والشركات التجارية', hours: 21, pct: 38.9 },
      { name: 'علاقات العمل', hours: 17, pct: 31.5 },
      { name: 'المالية العامة', hours: 16, pct: 29.6 }
    ],
    units: [
      {
        title: 'المنهجية والمكتسبات القبلية',
        lessons: [
          { id: 'law-1', title: 'منهجية امتحان البكالوريا في القانون', parts: 6, url: 'https://deepbac.com/subject/17/lesson/657', previewKey: 'law' },
          { id: 'law-2', title: 'مكتسبات قبلية: القانون ومصادره، الحق، الشخص، العقد وأركانه، التاجر', parts: 7 }
        ]
      },
      {
        title: 'العقود والشركات التجارية',
        lessons: [
          { id: 'law-3', title: 'عقد البيع', parts: 6 },
          { id: 'law-4', title: 'عقد الشركة: التعريف والأركان', parts: 6 },
          { id: 'law-5', title: 'جزاء الإخلال بأركان عقد الشركة وانقضاؤها', parts: 6 },
          { id: 'law-6', title: 'شركة التضامن', parts: 6 },
          { id: 'law-7', title: 'شركة المساهمة', parts: 7 },
          { id: 'law-8', title: 'الشركة ذات المسؤولية المحدودة والمؤسسة ذات الشخص الوحيد', parts: 7 }
        ]
      },
      {
        title: 'علاقات العمل',
        lessons: [
          { id: 'law-9', title: 'قانون العمل وعقد العمل', parts: 6 },
          { id: 'law-10', title: 'تنظيم علاقات العمل الفردية', parts: 6 },
          { id: 'law-11', title: 'تعليق علاقة العمل وإنهاؤها', parts: 6 },
          { id: 'law-12', title: 'الاتفاقيات الجماعية للعمل', parts: 6 },
          { id: 'law-13', title: 'النزاعات الجماعية للعمل والإضراب', parts: 6 }
        ]
      },
      {
        title: 'المالية العامة',
        lessons: [
          { id: 'law-14', title: 'المالية العامة: النفقات العامة والإيرادات العامة', parts: 6 },
          { id: 'law-15', title: 'الميزانية العامة للدولة وقانون المالية', parts: 6 },
          { id: 'law-16', title: 'الضرائب والرسوم', parts: 6 },
          { id: 'law-17', title: 'الضريبة على الدخل الإجمالي IRG', parts: 7 }
        ]
      },
      {
        title: 'مواضيع بكالوريا نموذجية محلولة',
        lessons: [
          { id: 'law-18', title: 'موضوع بكالوريا نموذجي محلول 1', parts: 8 },
          { id: 'law-19', title: 'موضوع بكالوريا نموذجي محلول 2', parts: 8 }
        ]
      }
    ]
  },

  {
    key: 'history',
    name: 'التاريخ والجغرافيا',
    shortName: 'التاريخ والجغرافيا',
    symbol: 'تغ',
    group: 'humanities',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-history)',
    gradient: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 100%)',
    coefficient: 4,
    deepbacId: null,
    url: 'https://deepbac.com/modules/history-geography',
    lesson1Url: 'https://deepbac.com/modules/history-geography/lesson/54',
    exercisesUrl: 'https://deepbac.com/exercises',
    examsUrl: 'https://deepbac.com/past-exams/history?branch=ge',
    estimatedMinutes: 895,
    exercisesCount: 608,
    pastExamsCount: 83,
    pastExamsScope: 'في أرشيف المادة (2008–2026)',
    tagline: 'معامل 4 — الحرب الباردة، الثورة الجزائرية، التقدم والتخلف والقوى الاقتصادية',
    units: [
      {
        title: 'التاريخ — الوحدة الأولى: تطور العالم في ظل الثنائية القطبية',
        lessons: [
          { id: 'his-1', title: 'الوضعية 1: بروز الصراع وتشكل العالم بعد الحرب العالمية الثانية', parts: 7, url: 'https://deepbac.com/modules/history-geography/lesson/54' },
          { id: 'his-2', title: 'الوضعية 2: الأزمات الدولية في ظل الصراع بين الشرق والغرب', parts: 6 },
          { id: 'his-3', title: 'الوضعية 3: مساعي الانفراج الدولي', parts: 7 },
          { id: 'his-4', title: 'الوضعية 4: من الثنائية إلى الأحادية القطبية', parts: 7 },
          { id: 'his-5', title: 'مصطلحات وشخصيات وتواريخ الوحدة', parts: 7 }
        ]
      },
      {
        title: 'التاريخ — الوحدة الثانية: الجزائر ما بين 1945–1989',
        lessons: [
          { id: 'his-6', title: 'الوضعية 1: من تبلور الوعي الوطني إلى الثورة التحريرية', parts: 6 },
          { id: 'his-7', title: 'الوضعية 2: العمل المسلح ورد الفعل الاستعماري', parts: 7 },
          { id: 'his-8', title: 'الوضعية 3: استعادة السيادة الوطنية وبناء الدولة الجزائرية', parts: 7 },
          { id: 'his-9', title: 'الوضعية 4: تأثير الجزائر وإسهامها في حركة التحرر', parts: 6 },
          { id: 'his-10', title: 'مصطلحات وشخصيات وتواريخ الوحدة', parts: 7 }
        ]
      },
      {
        title: 'التاريخ — الوحدة الثالثة: العالم الثالث',
        lessons: [
          { id: 'his-11', title: 'الوضعية 1: العالم الثالث بين تراجع الاستعمار التقليدي واستمرارية حركات التحرر', parts: 7 },
          { id: 'his-12', title: 'الوضعية 3: فلسطين من تصفية الاستعمار التقليدي إلى الهيمنة والتواطؤ الدولي', parts: 8 },
          { id: 'his-13', title: 'مصطلحات وشخصيات وتواريخ الوحدة', parts: 7 }
        ]
      },
      {
        title: 'الجغرافيا — الوحدة الأولى: واقع الاقتصاد العالمي',
        lessons: [
          { id: 'geo-1', title: 'الوضعية 1: إشكالية التقدم والتخلف', parts: 7 },
          { id: 'geo-2', title: 'الوضعية 2: المبادلات والتنقلات في العالم', parts: 6 },
          { id: 'geo-3', title: 'مصطلحات ومفاهيم الوحدة', parts: 6 }
        ]
      },
      {
        title: 'الجغرافيا — الوحدة الثانية: القوى الاقتصادية الكبرى',
        lessons: [
          { id: 'geo-4', title: 'الوضعية 1: مصادر القوة الاقتصادية للولايات المتحدة الأمريكية', parts: 6 },
          { id: 'geo-5', title: 'الوضعية 2: ظاهرة التكتل وأثرها في قوة الاتحاد الأوروبي', parts: 6 },
          { id: 'geo-6', title: 'الوضعية 3: العلاقة بين السكان والتنمية في شرق وجنوب شرق آسيا', parts: 8 },
          { id: 'geo-7', title: 'مصطلحات ومفاهيم الوحدة', parts: 6 }
        ]
      },
      {
        title: 'الجغرافيا — الوحدة الثالثة والخرائط والرسوم البيانية',
        lessons: [
          { id: 'geo-8', title: 'الوضعية 1: الاقتصاد الجزائري في العالم', parts: 7 },
          { id: 'geo-9', title: 'الوضعية 2: الجزائر في حوض البحر الأبيض المتوسط', parts: 6 },
          { id: 'geo-10', title: 'الوضعية 3: السكان والتنمية في الهند', parts: 6 },
          { id: 'geo-11', title: 'الوضعية 4: التنمية في البرازيل', parts: 7 },
          { id: 'geo-12', title: 'مصطلحات ومفاهيم الوحدة', parts: 6 },
          { id: 'geo-13', title: 'الخرائط المقررة في البكالوريا', parts: 7 },
          { id: 'geo-14', title: 'التمثيلات البيانية والتعليق على الوثيقة', parts: 6 }
        ]
      }
    ]
  },

  {
    key: 'philosophy',
    name: 'الفلسفة',
    shortName: 'الفلسفة',
    symbol: 'ف',
    group: 'humanities',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-philosophy)',
    gradient: 'linear-gradient(135deg, #312e81 0%, #4338ca 100%)',
    coefficient: 2,
    deepbacId: 6,
    url: 'https://deepbac.com/subject/6',
    lesson1Url: 'https://deepbac.com/subject/6/lesson/16',
    exercisesUrl: 'https://deepbac.com/exercises?subject=6',
    examsUrl: 'https://deepbac.com/past-exams/philosophy?branch=ge',
    estimatedMinutes: 455,
    exercisesCount: 770,
    pastExamsCount: 82,
    pastExamsScope: 'في أرشيف المادة (2008–2026)',
    tagline: 'معامل 2 — منهجية المقالة، المشكلة والإشكالية، فلسفة العلوم والمذاهب الفلسفية',
    units: [
      {
        title: 'المنهجية ــ طرق تحرير المقالة',
        lessons: [
          { id: 'phi-1', title: 'منهجية المقالة الفلسفية', parts: 6, url: 'https://deepbac.com/subject/6/lesson/16' }
        ]
      },
      {
        title: 'الإشكالية الأولى ــ في المشكلة والإشكالية',
        lessons: [
          { id: 'phi-2', title: 'المشكلة والإشكالية', parts: 7 },
          { id: 'phi-3', title: 'الفلسفة والعلم', parts: 7 },
          { id: 'phi-4', title: 'أهمية الفلسفة: هل يمكن الاستغناء عنها؟', parts: 6 }
        ]
      },
      {
        title: 'الإشكالية الثانية ــ في فلسفة العلوم',
        lessons: [
          { id: 'phi-5', title: 'أصل المفاهيم الرياضية: العقل أم التجربة؟', parts: 7 },
          { id: 'phi-6', title: 'اليقين الرياضي: مطلق أم نسبي؟', parts: 7 },
          { id: 'phi-7', title: 'فلسفة العلوم التجريبية: ما دور الفرضية في المنهج التجريبي؟', parts: 6 },
          { id: 'phi-8', title: 'الحتمية واللاحتمية: هل مبدأ الحتمية مطلق؟', parts: 6 },
          { id: 'phi-9', title: 'المنهج التجريبي والظاهرة البيولوجية', parts: 8 },
          { id: 'phi-10', title: 'المنهج التجريبي والعلوم الإنسانية', parts: 7 },
          { id: 'phi-11', title: 'الظاهرة التاريخية: هل للتاريخ مقعد بين العلوم؟', parts: 6 },
          { id: 'phi-12', title: 'الظاهرة النفسية: هل تقبل الدراسة العلمية؟', parts: 6 }
        ]
      },
      {
        title: 'الإشكالية الثالثة ــ في المذاهب الفلسفية',
        lessons: [
          { id: 'phi-13', title: 'المذهب العقلاني والمذهب التجريبي: ما مصدر المعرفة؟', parts: 6 },
          { id: 'phi-14', title: 'المذهب البراغماتي والمذهب الوجودي: ما معيار المعرفة والحقيقة؟', parts: 6 }
        ]
      }
    ]
  },

  {
    key: 'islamic',
    name: 'العلوم الإسلامية',
    shortName: 'الإسلامية',
    symbol: 'عإ',
    group: 'humanities',
    deepbacGroup: 'مواد الحفظ',
    color: 'var(--subj-islamic)',
    gradient: 'linear-gradient(135deg, #134e4a 0%, #0f766e 100%)',
    coefficient: 2,
    deepbacId: 10,
    url: 'https://deepbac.com/subject/10',
    lesson1Url: 'https://deepbac.com/subject/10/lesson/87',
    exercisesUrl: 'https://deepbac.com/exercises?subject=10',
    examsUrl: 'https://deepbac.com/past-exams/islamic?branch=ge',
    estimatedMinutes: 720,
    exercisesCount: 480,
    pastExamsCount: 20,
    pastExamsScope: 'خاصة بالشعبة / موحدة (2008–2026)',
    tagline: 'معامل 2 — فرصة مضمونة لرفع المعدل: العقيدة، القرآن والحديث، الفقه وأصوله',
    units: [
      {
        title: 'ميدان العقيدة والفكر',
        lessons: [
          { id: 'isl-1', title: 'العقيدة الإسلامية وأثرها على الفرد والمجتمع', parts: 6, url: 'https://deepbac.com/subject/10/lesson/87' },
          { id: 'isl-2', title: 'الإسلام والرسالات السماوية ـ الدين عند الله الإسلام', parts: 6 },
          { id: 'isl-3', title: 'من الرسالات السماوية المحرَّفة ـ اليهودية', parts: 6 },
          { id: 'isl-4', title: 'من الرسالات السماوية المحرَّفة ـ النصرانية', parts: 6 },
          { id: 'isl-5', title: 'الإسلام والرسالات السماوية ـ الإسلام الرسالة الخاتمة', parts: 6 },
          { id: 'isl-6', title: 'العقل في القرآن الكريم', parts: 6 }
        ]
      },
      {
        title: 'ميدان القرآن الكريم والحديث الشريف',
        lessons: [
          { id: 'isl-7', title: 'وسائل القرآن الكريم في تثبيت العقيدة الإسلامية', parts: 6 },
          { id: 'isl-8', title: 'المساواة أمام أحكام الشريعة الإسلامية في العقوبات', parts: 6 },
          { id: 'isl-9', title: 'الصحة النفسية والجسمية في القرآن الكريم', parts: 6 },
          { id: 'isl-10', title: 'القيم في القرآن الكريم', parts: 6 },
          { id: 'isl-11', title: 'الوقف في الإسلام', parts: 6 },
          { id: 'isl-12', title: 'الحرية الشخصية ومدى ارتباطها بحقوق الآخرين', parts: 6 },
          { id: 'isl-13', title: 'خطبة الرسول صلى الله عليه وسلم في حجة الوداع', parts: 6 }
        ]
      },
      {
        title: 'ميدان الفقه وأصوله',
        lessons: [
          { id: 'isl-14', title: 'مقاصد الشريعة الإسلامية', parts: 6 },
          { id: 'isl-15', title: 'منهج الإسلام في محاربة الانحراف والجريمة', parts: 6 },
          { id: 'isl-16', title: 'من مصادر التشريع الإسلامي ـ الإجماع', parts: 6 },
          { id: 'isl-17', title: 'من مصادر التشريع الإسلامي ـ القياس', parts: 6 },
          { id: 'isl-18', title: 'من مصادر التشريع الإسلامي ـ المصلحة المرسلة', parts: 6 },
          { id: 'isl-19', title: 'من أحكام الأسرة في الإسلام ـ مدخل إلى علم الميراث', parts: 6 },
          { id: 'isl-20', title: 'من أحكام الأسرة في الإسلام ـ الورثة وطرق ميراثهم', parts: 6 },
          { id: 'isl-21', title: 'الربا وأحكامه', parts: 6 },
          { id: 'isl-22', title: 'من المعاملات المالية الجائزة ـ الصرف والمرابحة والبيع بالتقسيط', parts: 6 },
          { id: 'isl-23', title: 'من أحكام الأسرة في الإسلام ـ النسب والتبني والكفالة', parts: 6 },
          { id: 'isl-24', title: 'العلاقات الاجتماعية بين المسلمين وغيرهم', parts: 6 }
        ]
      }
    ]
  },

  {
    key: 'arabic',
    name: 'اللغة العربية وآدابها',
    shortName: 'العربية',
    symbol: 'ض',
    group: 'languages',
    deepbacGroup: 'اللغات',
    color: 'var(--subj-arabic)',
    gradient: 'linear-gradient(135deg, #881337 0%, #be123c 100%)',
    coefficient: 3,
    deepbacId: 7,
    url: 'https://deepbac.com/subject/7',
    lesson1Url: 'https://deepbac.com/subject/7/lesson/77',
    exercisesUrl: 'https://deepbac.com/exercises?subject=7',
    examsUrl: 'https://deepbac.com/past-exams/arabic?branch=ge',
    estimatedMinutes: 1110,
    exercisesCount: 773,
    pastExamsCount: 60,
    pastExamsScope: 'في أرشيف المادة (2008–2026)',
    tagline: 'أعلى معامل في اللغات (×3) — الأدب، البلاغة، القواعد، والوضعيات الإدماجية والنقدية',
    units: [
      {
        title: 'المنهجية والمكتسبات القبلية',
        lessons: [
          { id: 'ara-1', title: 'منهجية الإجابة في اختبار اللغة العربية', parts: 12, url: 'https://deepbac.com/subject/7/lesson/77' },
          { id: 'ara-2', title: 'المكتسبات القبلية في اللغة العربية', parts: 13 }
        ]
      },
      {
        title: 'الوحدات الأدبية (الشعر والنثر)',
        lessons: [
          { id: 'ara-3', title: 'الوحدة الأولى: الشعر التعليمي', parts: 10 },
          { id: 'ara-4', title: 'الوحدة الثانية: من نثر الحركة العلمية', parts: 12 },
          { id: 'ara-5', title: 'الوحدة الثالثة: النزعة الإنسانية في الشعر المهجري', parts: 10 },
          { id: 'ara-6', title: 'الوحدة الرابعة: شعر النهضة وموقفه من حضارة الغرب', parts: 11 },
          { id: 'ara-7', title: 'الوحدة الخامسة: الشاعر الملتزم وقضايا التحرر', parts: 11 },
          { id: 'ara-8', title: 'الوحدة السادسة: فلسطين في الشعر العربي المعاصر', parts: 9 },
          { id: 'ara-9', title: 'الوحدة السابعة: الثورة التحريرية الجزائرية في الشعر العربي', parts: 11 },
          { id: 'ara-10', title: 'الوحدة الثامنة: الشعر الاجتماعي وقضايا العصر', parts: 10 },
          { id: 'ara-11', title: 'الوحدة التاسعة: مظاهر ازدهار الحركة الفنية (المقالة نموذجاً)', parts: 9 },
          { id: 'ara-12', title: 'الوحدة الحادية عشرة: الفن المسرحي في المشرق', parts: 10 },
          { id: 'ara-13', title: 'الوحدة الثانية عشرة: الأدب المسرحي في الجزائر', parts: 10 }
        ]
      },
      {
        title: 'البلاغة',
        lessons: [
          { id: 'ara-14', title: 'البلاغة 1: المجاز العقلي والمجاز المرسل', parts: 5 },
          { id: 'ara-15', title: 'البلاغة 2: بلاغة التشبيه', parts: 5 },
          { id: 'ara-16', title: 'البلاغة 3: بلاغة الاستعارة (المكنية والتصريحية)', parts: 5 },
          { id: 'ara-17', title: 'البلاغة 4: الكناية وبلاغتها', parts: 5 }
        ]
      },
      {
        title: 'القواعد والإعراب',
        lessons: [
          { id: 'ara-18', title: 'القواعد 1: معاني وإعراب (إذا، إذْ، إذَنْ، حينئذٍ)', parts: 5 },
          { id: 'ara-19', title: 'القواعد 2: الخبر وأنواعه (مفرد، جملة، شبه جملة)', parts: 5 },
          { id: 'ara-20', title: 'القواعد 3: الجمل التي لها محل من الإعراب', parts: 5 },
          { id: 'ara-21', title: 'القواعد 4: الجمل التي لا محل لها من الإعراب', parts: 5 },
          { id: 'ara-22', title: 'القواعد 5: أحكام التمييز والحال', parts: 5 },
          { id: 'ara-23', title: 'القواعد 6: أحكام البدل وعطف البيان', parts: 5 },
          { id: 'ara-24', title: 'القواعد 7: معاني وإعراب (لو، لولا، لوما)', parts: 5 },
          { id: 'ara-25', title: 'القواعد 8: إعراب المتعدّي إلى أكثر من مفعول', parts: 5 }
        ]
      },
      {
        title: 'المطالعة والوضعيات',
        lessons: [
          { id: 'ara-26', title: 'المطالعة الموجّهة: نصوص وتحليلها', parts: 9 },
          { id: 'ara-27', title: 'الوضعيات الإدماجية: منهجية ونماذج محرَّرة', parts: 10 },
          { id: 'ara-28', title: 'الوضعيات النقدية: منهجية ونماذج محرَّرة', parts: 5 }
        ]
      }
    ]
  },

  {
    key: 'french',
    name: 'اللغة الفرنسية',
    shortName: 'الفرنسية',
    symbol: 'FR',
    group: 'languages',
    deepbacGroup: 'اللغات',
    color: 'var(--subj-french)',
    gradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 100%)',
    coefficient: 2,
    deepbacId: 8,
    url: 'https://deepbac.com/subject/8',
    lesson1Url: 'https://deepbac.com/subject/8/lesson/22',
    exercisesUrl: 'https://deepbac.com/exercises?subject=8',
    examsUrl: 'https://deepbac.com/past-exams/french?branch=ge',
    estimatedMinutes: 1020,
    exercisesCount: 696,
    pastExamsCount: 61,
    pastExamsScope: 'في أرشيف المادة (2008–2026)',
    tagline: 'معامل 2 — Les projets، المنهجية، أدوات اللغة، والمكتسبات القبلية',
    units: [
      {
        title: 'Les quatre projets',
        lessons: [
          { id: 'fr-1', title: 'Projet 1 — Le texte historique : définition et caractéristiques', parts: 9, url: 'https://deepbac.com/subject/8/lesson/22' },
          { id: 'fr-2', title: 'Projet 1 — Objectivité et subjectivité dans le texte historique', parts: 10 },
          { id: 'fr-3', title: 'Projet 2 — Le texte argumentatif : thèse, arguments, structure', parts: 9 },
          { id: 'fr-4', title: 'Projet 2 — Concéder et réfuter : le texte de réfutation', parts: 7 },
          { id: 'fr-5', title: 'Projet 2 — Analyser un texte argumentatif : méthode appliquée', parts: 7 },
          { id: 'fr-6', title: "Projet 3 — Le texte exhortatif : l'appel", parts: 10 }
        ]
      },
      {
        title: "Méthodologie de l'épreuve",
        lessons: [
          { id: 'fr-7', title: "L'épreuve de français au BAC : structure et gestion du temps", parts: 6 },
          { id: 'fr-8', title: "La compréhension de l'écrit : répondre aux questions", parts: 6 },
          { id: 'fr-9', title: 'La question de réflexion et la question de synthèse', parts: 6 },
          { id: 'fr-10', title: 'Le compte rendu objectif', parts: 6 },
          { id: 'fr-11', title: "La production libre : l'essai", parts: 6 },
          { id: 'fr-12', title: "Technique d'expression — La synthèse de documents", parts: 7 },
          { id: 'fr-13', title: "Technique d'expression — La lettre de motivation", parts: 7 }
        ]
      },
      {
        title: 'Outils de langue',
        lessons: [
          { id: 'fr-14', title: 'La modalisation', parts: 6 },
          { id: 'fr-15', title: 'La voix active et la voix passive', parts: 7 },
          { id: 'fr-16', title: 'Les rapports logiques', parts: 8 },
          { id: 'fr-17', title: 'La concession', parts: 6 },
          { id: 'fr-18', title: 'Le discours rapporté', parts: 7 },
          { id: 'fr-19', title: 'Les figures de style', parts: 8 },
          { id: 'fr-20', title: 'Les temps verbaux et leurs valeurs', parts: 6 }
        ]
      },
      {
        title: 'Les acquis préalables',
        lessons: [
          { id: 'fr-21', title: 'La phrase : types, formes et constituants', parts: 6 },
          { id: 'fr-22', title: 'Les fonctions dans la phrase', parts: 6 },
          { id: 'fr-23', title: 'La phrase complexe et les propositions', parts: 6 },
          { id: 'fr-24', title: 'Les pronoms et les substituts', parts: 6 },
          { id: 'fr-25', title: "La conjugaison : les temps de l'indicatif", parts: 6 },
          { id: 'fr-26', title: "Le subjonctif, l'impératif et les modes", parts: 6 },
          { id: 'fr-27', title: 'Les accords et les homophones grammaticaux', parts: 6 },
          { id: 'fr-28', title: 'La voix passive et les transformations', parts: 6 },
          { id: 'fr-29', title: 'Le lexique : former et comprendre les mots', parts: 6 },
          { id: 'fr-30', title: "L'orthographe, la ponctuation et la cohérence", parts: 6 }
        ]
      }
    ]
  },

  {
    key: 'english',
    name: 'اللغة الإنجليزية',
    shortName: 'الإنجليزية',
    symbol: 'EN',
    group: 'languages',
    deepbacGroup: 'اللغات',
    color: 'var(--subj-english)',
    gradient: 'linear-gradient(135deg, #0c4a6e 0%, #0284c7 100%)',
    coefficient: 2,
    deepbacId: 9,
    url: 'https://deepbac.com/subject/9',
    lesson1Url: 'https://deepbac.com/subject/9/lesson/27',
    exercisesUrl: 'https://deepbac.com/exercises?subject=9',
    examsUrl: 'https://deepbac.com/past-exams/english?branch=ge',
    estimatedMinutes: 625,
    exercisesCount: 1090,
    pastExamsCount: 61,
    pastExamsScope: 'في أرشيف المادة (2008–2026)',
    tagline: 'معامل 2 — Ethics in Business، الإعلانات، القواعد، والكتابة المنهجية',
    units: [
      {
        title: 'The Four Units',
        lessons: [
          { id: 'en-1', title: 'Unit 1 — Ethics in Business', parts: 10, url: 'https://deepbac.com/subject/9/lesson/27' },
          { id: 'en-2', title: 'Unit 2 — Advertising, Consumers and Safety', parts: 13 },
          { id: 'en-3', title: 'Unit 3 — Astronomy and the Solar System', parts: 12 },
          { id: 'en-4', title: 'Unit 4 — Feelings and Emotions', parts: 11 }
        ]
      },
      {
        title: 'Grammar and Text Exploration',
        lessons: [
          { id: 'en-5', title: 'Expressing Condition', parts: 6 },
          { id: 'en-6', title: "Wishes, Regrets and 'It's Time'", parts: 5 },
          { id: 'en-7', title: 'The Tenses and the Gerund', parts: 10 },
          { id: 'en-8', title: 'Modals', parts: 8 },
          { id: 'en-9', title: 'The Passive Voice', parts: 5 },
          { id: 'en-10', title: 'Cause, Result and Purpose', parts: 6 },
          { id: 'en-11', title: 'Concession, Contrast and Comparison', parts: 5 },
          { id: 'en-12', title: 'Reported Speech', parts: 5 },
          { id: 'en-13', title: 'Word Formation', parts: 9 },
          { id: 'en-14', title: 'Quantifiers and Articles', parts: 7 }
        ]
      },
      {
        title: 'Pronunciation and Writing',
        lessons: [
          { id: 'en-15', title: 'Pronunciation', parts: 7 },
          { id: 'en-16', title: 'Written Expression', parts: 6 }
        ]
      }
    ]
  }
];

export const OFFICIAL_EXTRA_SUBJECTS = [
  { key: 'pe', name: 'التربية البدنية والرياضية', coefficient: 1, optionalExempt: true },
  { key: 'tamazight', name: 'اللغة الأمازيغية (اختيارية)', coefficient: 2, bonusAbove10: true }
];

export function getAllLessonsFlat() {
  const list = [];
  for (const s of SUBJECTS) {
    for (const u of s.units) {
      for (const l of u.lessons) {
        list.push({ ...l, subjectKey: s.key, subjectName: s.name, unitTitle: u.title, coefficient: s.coefficient });
      }
    }
  }
  return list;
}

export function getSubjectStats() {
  let lessons = 0, exercises = 0, minutes = 0, parts = 0;
  for (const s of SUBJECTS) {
    exercises += s.exercisesCount;
    minutes += s.estimatedMinutes;
    for (const u of s.units) {
      lessons += u.lessons.length;
      for (const l of u.lessons) parts += l.parts;
    }
  }
  return { lessons, exercises, minutes, hours: Math.round(minutes / 60), parts, subjects: SUBJECTS.length };
}
