/* =====================================================================
   دليل المصادر الموثوقة والشاملة لشعبة تسيير واقتصاد (بكالوريا الجزائر 2027)
   مواقع إلكترونية · قنوات يوتيوب · قنوات تيليغرام · بحث فيسبوك موجّه
   جميع الروابط مأخوذة ومتحقق منها من نتائج البحث الفعلية ودليل BacZoneDZ
   ===================================================================== */

const ytSearch = (q) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const fbSearch = (q) => `https://www.facebook.com/search/top?q=${encodeURIComponent(q)}`;

export const ANTI_DISTRACTION_RULE = [
  { step: '1', title: 'مصدر واحد للشرح', desc: 'اختر أستاذ يوتيوب واحداً ترتاح لأسلوبه في كل مادة ولا تشتت نفسك بفتح 5 شروحات لنفس الدرس.' },
  { step: '1', title: 'مصدر واحد للتطبيق', desc: 'اعتمد تطبيقك هذا (408 PDF رسمية + الأستاذ الشامل + SM-2) بدلاً من جمع 100 ملف PDF لا تُفتح أبداً.' },
  { step: '1', title: 'مجتمع واحد للأسئلة', desc: 'ادخل قناة تيليغرام واحدة للمتابعة السريعة فقط وتفادي المجموعات المليئة بالدردشة وتضييع الوقت.' }
];

export const CURATED_SOURCES = [
  // ---------- 1. المواقع الإلكترونية ----------
  { id: 'web-dzexams', platform: 'website', subject: 'all', title: 'DzExams — بنك الفروض والبكالوريات', url: 'https://www.dzexams.com/ar/bac', why: 'أكبر بنك جزائري منظم للمواضيع الفصلية والفروض والاختبارات مع الحلول لجميع المواد.', tag: 'الأكثر شمولاً', verified: true },
  { id: 'web-dzexams-eco', platform: 'website', subject: 'economics', title: 'DzExams — الاقتصاد والمناجمنت (تسيير واقتصاد)', url: 'https://www.dzexams.com/ar/bac/economie-management', why: 'صفحة مخصصة مباشرة لمواضيع وفروض الاقتصاد والمناجمنت مع الحلول النموذجية.', tag: 'مباشر للشعبة', verified: true },
  { id: 'web-dzexams-math', platform: 'website', subject: 'math', title: 'DzExams — رياضيات تسيير واقتصاد', url: 'https://www.dzexams.com/ar/bac/mathematiques/ges', why: 'مواضيع وفروض رياضيات خاصة بشعبة تسيير واقتصاد فقط.', tag: 'مباشر للشعبة', verified: true },
  { id: 'web-dzexams-acc', platform: 'website', subject: 'accounting', title: 'DzExams — التسيير المحاسبي والمالي', url: 'https://www.dzexams.com/ar/bac/comptabilite', why: 'مواضيع وفروض وملخصات المحاسبة للثالثة ثانوي.', tag: 'مباشر للشعبة', verified: true },
  { id: 'web-baczone', platform: 'website', subject: 'all', title: 'BacZoneDZ — دليل 105 قناة + غرف المراجعة', url: 'https://baczone.app/tools/youtube-channels', why: 'منصة حديثة مرتبة حسب الشعبة والمادة، تضم دليل القنوات وحاسبة المعدل الموزون وغرف التركيز.', tag: 'عصري ومرتب', verified: true },
  { id: 'web-eddirasa', platform: 'website', subject: 'all', title: 'موقع الدراسة الجزائري — بكالوريا 2027', url: 'https://eddirasa.com/ens-sec/3as/bac/', why: 'مرجع جزائري عريق للدروس، الملخصات، وأخبار التسجيلات والمقترحات الرسمية.', tag: 'موثوق وتاريخي', verified: true },
  { id: 'web-compta-31dec', platform: 'website', subject: 'accounting', title: 'منصة قيود أعمال نهاية السنة — أ. عبد الفتاح بقار', url: 'https://prof-compta-31dec.pages.dev/', why: 'منصة تفاعلية مخصصة لبكالوريا 2027 تسيير واقتصاد (دفتر يومية ذكي وحيل أعمال نهاية السنة).', tag: 'تخصصي 2027', verified: true },
  { id: 'web-bacfeljib', platform: 'website', subject: 'all', title: 'الباك في الجيب (Bac Feljib)', url: 'https://www.bac-feljib.com/', why: 'ملخصات مركزة، نصائح تنظيمية، ومواضيع لجميع شعب البكالوريا.', tag: 'ملخصات سريعة', verified: true },
  { id: 'web-elbassair', platform: 'website', subject: 'all', title: 'عيون البصائر التعليمية', url: 'https://elbassair.net/', why: 'موقع مجاني غني بفروض واختبارات ثانوية مصححة لسنوات عديدة.', tag: 'مجاني 100%', verified: true },
  { id: 'web-ency', platform: 'website', subject: 'all', title: 'Ency-Education — بنك البكالوريات التجريبية', url: 'https://www.ency-education.net/exams', why: 'مئات مواضيع البكالوريات التجريبية من مختلف الثانويات الجزائرية.', tag: 'بكالوريات تجريبية', verified: true },
  { id: 'web-madrasadz', platform: 'website', subject: 'all', title: 'مدرسة DZ — فهرس فيديوهات الأساتذة', url: 'https://madrasadz.com/videos', why: 'تجميع منظم لفيديوهات أشهر الأساتذة الجزائريين مصنفة حسب المستوى والمادة.', tag: 'فيديو مرتب', verified: true },
  { id: 'web-raji3', platform: 'website', subject: 'all', title: 'راجِع ديزاد — بنك أسئلة وأجوبة الامتحانات 2027', url: 'https://raji3dz.com/questions/', why: 'إجابات دقيقة حول قواعد المعاملات (34)، المعدل الموزون، والنظاميين والأحرار.', tag: 'إرشاد رسمي', verified: true },

  // ---------- 2. قنوات يوتيوب (متحقق منها من BacZoneDZ والبحث) ----------
  { id: 'yt-guenchouba', platform: 'youtube', subject: 'history', title: 'الأستاذ قنشوبة (@guenchouba)', url: 'https://www.youtube.com/@guenchouba/videos', why: 'أكثر من 1.1 مليون مشترك — مخططات بصرية ممتعة جداً للتاريخ والجغرافيا وحفظ التواريخ والمصطلحات.', tag: 'رابط قناة مباشر', verified: true },
  { id: 'yt-abdelftah', platform: 'youtube', subject: 'accounting', title: 'الأستاذ عبد الفتاح (المحاسبة والاقتصاد والقانون)', url: ytSearch('الأستاذ عبد الفتاح محاسبة بكالوريا تسيير واقتصاد'), why: 'مراجعات شاملة ومنهجية دقيقة في أعمال نهاية السنة والتسيير المحاسبي والمالي.', tag: 'معامل 6', verified: true },
  { id: 'yt-abachi', platform: 'youtube', subject: 'accounting', title: 'الأستاذ عباشي للمحاسبة والاقتصاد', url: ytSearch('الأستاذ عباشي للمحاسبة بكالوريا'), why: 'أفكار متدرجة وسلاسل قوية في المحاسبة ومراجعات ماراثونية شاملة للاقتصاد والمناجمنت.', tag: 'أفكار شاملة', verified: true },
  { id: 'yt-haddad', platform: 'youtube', subject: 'economics', title: 'حداد للتسيير والاقتصاد والقانون', url: ytSearch('حداد للتسيير والاقتصاد والقانون بكالوريا'), why: 'تبسيط سلس لوحدات الاقتصاد (الصرف، التجارة الخارجية، التضخم) والقانون.', tag: 'تبسيط ممتاز', verified: true },
  { id: 'yt-kherifi', platform: 'youtube', subject: 'economics', title: 'الدكتور خريفي حسام (اقتصاد وقانون)', url: ytSearch('الدكتور خريفي حسام اقتصاد قانون بكالوريا'), why: 'شرح أكاديمي عميق ومنظم مع تنبيهات دقيقة لمصطلحات الإجابة النموذجية.', tag: 'منهجية العلامة الكاملة', verified: true },
  { id: 'yt-ismahan', platform: 'youtube', subject: 'law', title: 'الأستاذة إسمهان بلقاسم بوزيدة', url: ytSearch('الأستاذة إسمهان بلقاسم بوزيدة محاسبة اقتصاد قانون'), why: 'تنظيم ممتاز للمعلومات والمقارنات في المحاسبة والاقتصاد والقانون.', tag: 'مقارنات دقيقة', verified: true },
  { id: 'yt-ecodz', platform: 'youtube', subject: 'economics', title: 'Economics DZ', url: ytSearch('Economics DZ بكالوريا تسيير واقتصاد'), why: 'دروس وتطبيقات موجهة مباشرة لشعبة تسيير واقتصاد.', tag: 'تخصصي', verified: true },
  { id: 'yt-noureddine', platform: 'youtube', subject: 'math', title: 'الأستاذ نور الدين (الرياضيات)', url: ytSearch('الأستاذ نور الدين رياضيات تسيير واقتصاد متتاليات دوال'), why: 'أكبر مرجع للرياضيات في الجزائر: جميع أفكار المتتاليات والدوال الأسية واللوغاريتمية والإحصاء.', tag: 'المرجع الأول', verified: true },
  { id: 'yt-kamal', platform: 'youtube', subject: 'math', title: 'الرياضيات بكالوريا مع كمال', url: ytSearch('الرياضيات بكالوريا مع كمال تسيير واقتصاد'), why: 'تركيز ممتاز على قوانين وتمارين شعبة تسيير واقتصاد بأسلوب واضح جداً (2026–2027).', tag: 'محدّث 2027', verified: true },
  { id: 'yt-joufer', platform: 'youtube', subject: 'math', title: 'الأستاذ جوفر / الأستاذ سليم مختارة', url: ytSearch('الأستاذ جوفر رياضيات تسيير واقتصاد بكالوريا'), why: 'شروحات مركزة وتكتيكات سريعة لحل مسائل البكالوريا وتفادي الأخطاء الحسابية.', tag: 'تكتيكات الحل', verified: true },
  { id: 'yt-bournane', platform: 'youtube', subject: 'history', title: 'الأستاذ بورنان (التاريخ والجغرافيا)', url: ytSearch('الأستاذ بورنان تاريخ وجغرافيا بكالوريا'), why: 'أسلوب مشوق في شرح الدروس والمنهجية والتواريخ والشخصيات والخرائط.', tag: 'أسلوب ممتع', verified: true },
  { id: 'yt-saidani', platform: 'youtube', subject: 'philosophy', title: 'الأستاذ خليل سعيداني (الفلسفة)', url: ytSearch('الأستاذ خليل سعيداني فلسفة تسيير واقتصاد'), why: 'تأسيس منهجية المقال الجدلي والاستقصاء بالوضع مع أقوال وأمثلة قوية.', tag: 'منهجية المقال', verified: true },
  { id: 'yt-daif', platform: 'youtube', subject: 'philosophy', title: 'الأستاذة ضيف / الفلسفة مع هواري', url: ytSearch('الأستاذة ضيف فلسفة بكالوريا'), why: 'مقالات منظمة وسهلة الحفظ والفهم لشعبة تسيير واقتصاد.', tag: 'مقالات جاهزة', verified: true },
  { id: 'yt-bousaadi', platform: 'youtube', subject: 'islamic', title: 'الأستاذة بوسعادي (العلوم الإسلامية)', url: ytSearch('الأستاذة بوسعادي علوم إسلامية بكالوريا'), why: 'مرجع أساسي لاستخراج الأحكام والفوائد وحفظ آيات وأمثلة الربا والميراث والمقاصد.', tag: 'ضمان 18+', verified: true },
  { id: 'yt-chms', platform: 'youtube', subject: 'islamic', title: 'الأستاذ شمس الدين (Dr_chms)', url: ytSearch('Dr_chms علوم إسلامية بكالوريا'), why: 'مخططات دقيقة وشرح مبسط يركز على أسئلة البكالوريا المتكررة.', tag: 'مخططات سريعة', verified: true },
  { id: 'yt-boubakr', platform: 'youtube', subject: 'arabic', title: 'الأستاذ بوبكر مبروك (الأدب العربي)', url: ytSearch('الأستاذ بوبكر مبروك لغة عربية بكالوريا'), why: 'إعراب، بلاغة، بناء فكري، وشرح منهجية النقد والتلخيص بأسلوب سلس وممتع.', tag: 'لغة عربية', verified: true },
  { id: 'yt-haygoun', platform: 'youtube', subject: 'arabic', title: 'الأستاذ حيقون أسامة (الأدب العربي)', url: ytSearch('الأستاذ حيقون أسامة بكالوريا'), why: 'تحليل ممتاز للمواضيع والأسئلة الاستنتاجية والأدوات الإعرابية.', tag: 'تحليل النصوص', verified: true },
  { id: 'yt-sally', platform: 'youtube', subject: 'french', title: 'Sally Français / أمين حمداني', url: ytSearch('Sally Français bac compte rendu objectif'), why: 'إتقان الـ Compte rendu objectif بـ 6 نقاط مضمونة مع قواعد النص الحجاجي.', tag: 'فرنسية 6 ن', verified: true },
  { id: 'yt-mansouri', platform: 'youtube', subject: 'english', title: 'Mr. Mansouri / Nasri English', url: ytSearch('Mr Mansouri bac english ethics in business'), why: 'شرح ممتع لقواعد Ethics in Business وSafety First وكتابة الفقرة النموذجية.', tag: 'إنجليزية', verified: true },
  { id: 'yt-method', platform: 'youtube', subject: 'all', title: 'Bacevolution / BAC with 18 — Lyes', url: ytSearch('BAC with 18 Lyes تنظيم الوقت بكالوريا'), why: 'تقنيات تنظيم الوقت، التغلب على التسويف، والتجارب الحقيقية للمتفوقين بمعدل 18+.', tag: 'منهجية وتحفيز', verified: true },

  // ---------- 3. قنوات ومجموعات تيليغرام (مؤكدة من البحث 2026) ----------
  { id: 'tg-guenchouba', platform: 'telegram', subject: 'history', title: 'قناة الأستاذ قنشوبة — Bac 2027', url: 'https://t.me/Guenchouba17', why: 'ملخصات PDF، مخططات، وتنبيهات المراجعات الحية في التاريخ والجغرافيا.', tag: 'قناة نشطة 2027', verified: true },
  { id: 'tg-bacfeljib', platform: 'telegram', subject: 'all', title: 'الباك في الجيب | Bac Feljib', url: 'https://t.me/bacfeljib', why: 'دروس وملخصات ونصائح وتوجيهات يومية مجانية لجميع الشعب.', tag: 'ملخصات يومية', verified: true },
  { id: 'tg-belkadi', platform: 'telegram', subject: 'accounting', title: 'قناة الأستاذة بلقاضي (تسيير واقتصاد)', url: 'https://t.me/prof_belkadi', why: 'ملفات ومراجعات مخصصة لتلاميذ شعبة تسيير واقتصاد والشعب المشتركة.', tag: 'مراجعة هادئة', verified: true },
  { id: 'tg-islem', platform: 'telegram', subject: 'arabic', title: 'BAC STORY WITH ISLEM', url: 'https://t.me/islembacdz', why: 'مراجعات وتوجيهات ومواعيد حصص مجانية في الأدب العربي والمواد الأساسية.', tag: 'نشط 2026–2027', verified: true },
  { id: 'tg-coursdz', platform: 'telegram', subject: 'all', title: 'Cours DZ — مراجع PDF وملخصات', url: 'https://t.me/coursdz23', why: 'قناة جامعة لملفات PDF وسلاسل التمارين والمواضيع الرسمية لجميع الشعب.', tag: 'مكتبة PDF', verified: true },
  { id: 'tg-coursdz-grp', platform: 'telegram', subject: 'all', title: 'مجموعة مناقشة Cours DZ Bac 2027', url: 'https://t.me/bacdz3', why: 'مجموعة مرتبطة بالقناة لتبادل الأسئلة والحلول (يُفضّل كتم الإشعارات).', tag: 'مجموعة أسئلة', verified: true },

  // ---------- 4. بحث فيسبوك موجّه (صفحات الأساتذة والمجموعات النشطة) ----------
  { id: 'fb-ge2027', platform: 'facebook', subject: 'all', title: 'مجموعات تسيير واقتصاد بكالوريا 2027 الجزائر', url: fbSearch('تسيير واقتصاد بكالوريا 2027 الجزائر'), why: 'فيسبوك يمنع الفهرسة المباشرة للمجموعات المغلقة — يفتح البحث المباشر لأحدث مجموعات دفعتك.', tag: 'بحث مباشر', verified: true },
  { id: 'fb-guenchouba', platform: 'facebook', subject: 'history', title: 'صفحة الأستاذ قنشوبة (أزيد من 400 ألف متابع)', url: fbSearch('الأستاذ قنشوبة'), why: 'مذكورة رسمياً من الأستاذ في قناته — تنشر مخططات ومقترحات التاريخ والجغرافيا.', tag: 'صفحة رسمية', verified: true },
  { id: 'fb-abachi', platform: 'facebook', subject: 'accounting', title: 'صفحة الأستاذ عباشي للمحاسبة', url: fbSearch('الأستاذ عباشي للمحاسبة'), why: 'نشر سلاسل التمارين وحلول البث المباشر وإعلانات المراجعات النهائية.', tag: 'محاسبة واقتصاد', verified: true },
  { id: 'fb-abdelftah', platform: 'facebook', subject: 'accounting', title: 'صفحة الأستاذ عبد الفتاح بقار (محاسبة)', url: fbSearch('الأستاذ عبد الفتاح بقار محاسبة'), why: 'مواضيع تجريبية وقيود أعمال نهاية السنة المحدّثة لبكالوريا 2027.', tag: 'تحديث 2027', verified: true },
  { id: 'fb-noureddine', platform: 'facebook', subject: 'math', title: 'صفحة الأستاذ نور الدين للرياضيات', url: fbSearch('الأستاذ نور الدين رياضيات بكالوريا'), why: 'ملخصات قوانين ومواعيد البثوث المباشرة في الرياضيات.', tag: 'رياضيات', verified: true }
];
