/* =====================================================================
   إثراء الشرح القصصي والتفاعلي: العربية (28) + الفرنسية (30) + الإنجليزية (16) = 74 درساً
   ===================================================================== */

export const ENRICH_LANGUAGES = {
  // ---------------- اللغة العربية (28 درساً) ----------------
  'ara-1': {
    hook: 'ورقة العربية مثل مباراة من شوطين: الشوط الأول «فهم النص» (البناء الفكري 12 ن)، والشوط الثاني «تشريح اللغة» (البناء اللغوي 8 ن). اقرأ الأسئلة قبل القصيدة كمحقق يعرف ماذا يبحث عنه!',
    why: 'معامل 3 — أعلى معامل بين اللغات (أقوى من الفرنسية والإنجليزية مجتمعتين/إلا بـ 1)!',
    mistake: 'نسخ أبيات الشعر كما هي في سؤال التلخيص أو شرح الفكرة — المصحح يبحث عن أسلوبك الخاص!',
    quickCheck: { q: 'ما الأركان الثلاثة المطلوبة لتحليل الصورة البيانية كاملةً؟', a: '1) تسمية النوع، 2) شرحها وذكر أركانها، 3) بيان سرّ بلاغتها.' }
  },
  'ara-2': {
    hook: 'تخيّل النص كقلادة لؤلؤ: الخيط الرفيع الذي يربط كل كلمة بما قبلها هو «الاتساق» (الضمائر وحروف العطف)، وتماسك معنى القلادة ككل هو «الانسجام» (الوحدة العضوية)!',
    why: 'سؤال مظاهر الاتساق والانسجام يتكرر في كل بكالوريا عربية تقريباً.',
    mistake: 'الخلط بين «وحدة البيت» (شعر تقليدي/منفى) و«الوحدة العضوية» (شعر مهجري/حديث).',
    quickCheck: { q: 'أعطِ مثالين عن أدوات الاتساق القبلية.', a: 'الضمائر (الهاء، هو، هم) وأسماء الإشارة والأسماء الموصولة.' }
  },
  'ara-3': {
    hook: 'في عصر الضعف، كان الشعراء كمعلمين يلقنون الأخلاق والنحو بالوزن والقافية ليسهل حفظها — شعر «مباشر يخاطب العقل» لا يرقص بالعاطفة والخيال!',
    why: 'الوحدة 1 الرسمية (الفصل الأول).',
    mistake: 'وصف الشعر التعليمي بالعاطفة الجياشة والخيال المحلّق! الصواب: تقريرية ومباشرة وعقلانية.',
    quickCheck: { q: 'ما النمط الغالب في الشعر التعليمي؟', a: 'النمط الإيعازي (الإرشادي) أو الحجاجي.' }
  },
  'ara-4': {
    hook: 'عندما يكتب ابن خلدون في التاريخ والعمران، يجمع بين «دقة العالم» و«جمال الأديب» — فسمّي ذلك «النثر العلمي المتأدب»!',
    why: 'الوحدة 2 الرسمية — يظهر بالتناوب مع الشعر التعليمي في موضوع النثر.',
    mistake: 'الخلط بين النثر العلمي البحت (بلا زخرف) والعلمي المتأدب (فيه بعض المحسنات والتصوير اللطيف).',
    quickCheck: { q: 'ما أبرز رواد النثر العلمي المتأدب في عصر الضعف؟', a: 'ابن خلدون (المقدمة)، القزويني، والنويري.' }
  },
  'ara-5': {
    hook: 'شعراء غادروا أوطانهم إلى أمريكا (إيليا أبو ماضي، جبران): وسط صخب المصانع اشتاقوا للطبيعة والمحبة الإنسانية، فكتبوا شعراً سهلاً متفائلاً يدعو لاحتضان الإنسان أخاه الإنسان!',
    why: 'الوحدة 3 الرسمية — الأكثر حضورًا بين المدارس الحديثة في البكالوريا.',
    mistake: 'نسيان «النزعة الإنسانية والتأملية» و«الوحدة العضوية» في خصائص الرابطة القلمية!',
    quickCheck: { q: 'ماذا يعني وجود «الطبيعة» + «دعوة للتفاؤل والمحبة» في قصيدة؟', a: 'مؤشر واضح لشعر المهجر (النزعة الإنسانية والمدرسة الرومانسية).' }
  },
  'ara-6': {
    hook: 'البارودي وشوقي وحافظ أحسّوا أن القصيدة العربية كادت تنام، فأيقظوها بجزالة اللغة وقوة الإيقاع القديم، وأخذوا من الغرب «علمه» ورفضوا «تذويب هويتهم»!',
    why: 'الوحدة 4 الرسمية — يختتم الفصل الأول.',
    mistake: 'الخلط بين مدرسة الإحياء/البعث (تتمسك بشكل القصيدة القديمة) والمهجر (تميل للتجديد وبساطة اللفظ).',
    quickCheck: { q: 'ما أبرز خاصية شكلية تميّز قصيدة الإحياء والبعث؟', a: 'التزام وحدة البيت والبحر الواحد والقافية الموحّدة مع جزالة الألفاظ.' }
  },
  'ara-7': {
    hook: 'الشاعر الملتزم ليس متفرجاً في المدرج يشاهد المباراة! هو لاعب ينزل إلى الميدان بقلمه، يتكلم بضمير «نحن» ويدافع عن الحرية وكرامة أمته.',
    why: 'الوحدة 5 الرسمية (مطلع الفصل الثاني) — سؤال تعريف «الالتزام» ثابت تقريباً!',
    mistake: 'نسيان ربط الالتزام بـ «اقتراح الحل والمشاركة الفاعلة» (ليس مجرد بكاء وشكوى!).',
    quickCheck: { q: 'أي ضمير يغلب على شعر الالتزام ولماذا؟', a: 'ضمير الجماعة «نحن» دلالةً على اندماج الشاعر في قضايا أمته.' }
  },
  'ara-8': {
    hook: 'القصيدة الفلسطينية تحوّلت إلى خريطة رموز: «الزيتون» = صمود وجذور، «الفجر» = حرية قادمة، «القيد» = احتلال — والنزعة فيها قومية عربية وإنسانية!',
    why: 'الوحدة 6 الرسمية — من أغنى الوحدات في موضوعات الشعر.',
    mistake: 'إغفال التمييز بين النزعة الوطنية (شاعر فلسطيني) والقومية (شاعر عربي آخر يدعم فلسطين).',
    quickCheck: { q: 'إلامَ يرمز توظيف «الزيتون» و«الفجر» في الشعر المعاصر؟', a: 'الزيتون: التجذر والسلام المقاوم | الفجر: الحرية والانبعاث.' }
  },
  'ara-9': {
    hook: 'الأوراس ودماء الشهداء ونوفمبر أشعلت أقلام مفدي زكريا وسليمان العيسى ونزار قباني — كلهم وقّعوا بأبياتهم خلود الثورة الجزائرية!',
    why: 'الوحدة 7 الرسمية — تتكرر بكثرة في البكالوريا.',
    mistake: 'الخلط بين النزعة الوطنية (شاعر جزائري مثل مفدي زكريا) والقومية (شاعر سوري/مصري/عراقي مثل سليمان العيسى)!',
    quickCheck: { q: 'ما اسم القصيدة الملحمية الخالدة لمفدي زكريا عن تاريخ وثورة الجزائر؟', a: 'إلياذة الجزائر.' }
  },
  'ara-10': {
    hook: 'الشاعر الاجتماعي يحمل «عدسة مكبّرة» يضعها على آلام الحي: الفقر، الجهل، البطالة، والظلم الطبقي — ليهزّ الضمائر ويدعو للتكافل والإصلاح!',
    why: 'الوحدة 8 الرسمية (ختام الفصل الثاني).',
    mistake: 'الخلط بين القضية الاجتماعية (الفقر/الجهل) والقضية السياسية (الثورة/الاستعمار).',
    quickCheck: { q: 'ما النزعة الغالبة في الشعر الاجتماعي؟', a: 'النزعة الإصلاحية (الاجتماعية).' }
  },
  'ara-11': {
    hook: 'المقالة الحديثة مثل «وجبة فكرية متكاملة» بثلاثة أطباق: مقدمة تمهّد ← عرض يحجّج بالأدلة ← خاتمة تحسم! وعند البشير الإبراهيمي تأتي بلغة عربية فخمة وسجع متوازن!',
    why: 'الوحدة 9 الرسمية — الأكثر حضوراً في موضوع النثر بالبكالوريا.',
    mistake: 'إغفال خصائص مدرسة الإبراهيمي (الصنعة اللفظية الجميلة + النزعة الإصلاحية الوطنية).',
    quickCheck: { q: 'ما المنهجية الهيكلية لفن المقالة؟', a: 'مقدمة ← عرض (أفكار + حجج) ← خاتمة.' }
  },
  'ara-12': {
    hook: 'المسرحية ليست قصة تُقرأ في هدوء، بل «حياة وصراع وحوار» يتفجر فوق خشبة المسرح أمام أعين الجمهور (توفيق الحكيم وسعد الله ونوس)!',
    why: 'الوحدة 11 الرسمية (الوحدة 10: القصة القصيرة خاصة بالأدبيين).',
    mistake: 'ذكر «الراوي السردي» كسمة رئيسية — المحرّك الأول للمسرحية هو «الحوار والصراع الدرامي»!',
    quickCheck: { q: 'ما الفارق الفني الأبرز بين المسرحية والمقالة؟', a: 'اعتماد المسرحية على الحوار والشخصيات والصراع الدرامي والتمثيل.' }
  },
  'ara-13': {
    hook: 'المسرح الجزائري (كاتب ياسين، قسنطيني، كاكي، علولة) وُلد في قلب المعركة: استخدم الخشبة لتوعية الشعب، فضح الاستعمار، ونقد آفات المجتمع بلسان قريب من الناس!',
    why: 'الوحدة 12 الرسمية (خاتمة برنامج الأدب لشعبة تسيير واقتصاد).',
    mistake: 'نسيان ربط المسرح الجزائري بالواقع الاجتماعي والنضال الوطني.',
    quickCheck: { q: 'اذكر رائدَين للمسرح الجزائري.', a: 'عبد القادر علولة، ولد عبد الرحمن كاكي، كاتب ياسين، أو رشيد قسنطيني.' }
  },
  'ara-14': {
    hook: 'في المجاز المرسل لا يوجد تشبيه — هناك «علاقة ذكية» مثل إطلاق الجزء وإرادة الكل («ألقى الخطيب كلمةً» أي خطبة كاملة!)! وفي العقلي نسند الفعل لصاحب السبب («بنى الأمير المدينة» = أمر ببنائها!).',
    why: 'من أكثر الصور البيانية وروداً كفخ في البناء اللغوي!',
    mistake: 'تسمية المجاز المرسل استعارة! ابحث أولاً: هل توجد علاقة «مشابهة»؟ إن لا ⇒ مجاز!',
    quickCheck: { q: 'ما نوع المجاز في: «شربتُ ماءَ النيل»؟', a: 'مجاز مرسل علاقته الكلية (أطلق الكل وأراد بعض الماء فقط).' }
  },
  'ara-15': {
    hook: 'التشبيه يشبه «صورتين جنباً إلى جنب»! كلما حذفت الأداة ووجه الشبه صار أقوى وأجمل — حتى يصل لقمته: «العلمُ نورٌ» (تشبيه بليغ!).',
    why: 'سؤال مضمون في البناء اللغوي (نوع + شرح + بلاغة).',
    mistake: 'الخلط بين التشبيه البليغ والاستعارة — في البليغ الطرفان (المشبه والمشبه به) حاضران معاً!',
    quickCheck: { q: 'ما نوع التشبيه في: «الوقت كالسيف»؟', a: 'تشبيه مجمل (وُجدت الأداة وغاب وجه الشبه).' }
  },
  'ara-16': {
    hook: 'الاستعارة تشبيه «اختفى أحد طرفيه»! اسأل نفسك سؤال المحقق: من الباقي في الجملة؟ المشبَّه فقط ⇒ مكنية («ابتسم الزهرُ»)! المشبَّه به فقط ⇒ تصريحية («رأيتُ أسداً يخطب»)!',
    why: 'الأشهر إطلاقاً في تاريخ بكالوريا العربية!',
    mistake: 'عدم ذكر سرّ البلاغة (التشخيص لإنسان / التجسيم لمادي / التوضيح والتقوية).',
    quickCheck: { q: 'ما نوع الاستعارة في: «عضّنا الدهر بنابه»؟', a: 'استعارة مكنية (شبّه الدهر بحيوان مفترس وحذف المشبه به).' }
  },
  'ara-17': {
    hook: 'الكناية تقول الحقيقة بـ «لباقة وتلميح»: بدلاً من أن تقول «فلان كريم جداً»، تقول «كثير الرماد»! وجمالها أنها تحتمل المعنى الحقيقي واللازم معاً.',
    why: 'آخر أداة في سلسلة الصور البيانية (سهلة جداً وضمان نقاط كاملة).',
    mistake: 'عدم تحديد نوع الكناية بدقة: عن صفة أم عن موصوف أم عن نسبة.',
    quickCheck: { q: 'ما نوع الكناية في «لغة الضاد»؟', a: 'كناية عن موصوف (اللغة العربية).' }
  },
  'ara-18': {
    hook: 'احفظ «مفتاح إذا» السحري: إذا تبعها فعل ⇒ ظرفية شرطية | إذا تبعها جملة اسمية مفاجئة (فإذا المطر…) ⇒ فجائية! وتذكّر: الاسم المرفوع بعد إذا الشرطية = فاعل لفعل محذوف!',
    why: 'أكثر درس إعراب تكراراً في بكالوريا العربية!',
    mistake: 'إعراب الاسم المرفوع بعد «إذا» الشرطية مبتدأ! الصحيح: فاعل لفعل محذوف يفسره المذكور.',
    quickCheck: { q: 'كيف يُعرب الاسم «الشمس» في: «إذا الشمسُ كُوِّرت»؟', a: 'نائب فاعل مرفوع لفعل محذوف يفسره الفعل المبني للمجهول بعده!' }
  },
  'ara-19': {
    hook: 'الخبر هو «القطعة التي تُتم المعنى» بعد المبتدأ: إما كلمة واحدة (مفرد)، أو مشهد كامل (جملة اسمية/فعلية فيها رابط يعود للمبتدأ!)، أو جار ومجرور/ظرف (شبه جملة).',
    why: 'أساس إعراب الجمل في البكالوريا.',
    mistake: 'نسيان الضمير الرابط العائد على المبتدأ عندما يكون الخبر جملة.',
    quickCheck: { q: 'أين الخبر في: «الجزائرُ تاريخُها عظيمٌ» وما نوعه؟', a: '«تاريخُها عظيمٌ» — جملة اسمية في محل رفع خبر.' }
  },
  'ara-20': {
    hook: 'اختبار ذهبي واحد لمعرفة هل للجملة محل أم لا: «هل أستطيع استبدالها بكلمة واحدة (مفرد)؟» إن نعم ⇒ لها محل! وتذكّر القاعدة الشعرية: بعد النكرات صفات، وبعد المعارف أحوال!',
    why: 'سؤال «بيّن محل ما بين قوسين» حاضر في 100% من امتحانات البكالوريا.',
    mistake: 'نسيان أن الجملة بعد الظروف («إذا»، «إذ»، «حيث»، «يوم») دائماً في محل جر مضاف إليه!',
    quickCheck: { q: 'ما محل الجملة في: «شاهدتُ التلميذَ (يبتسمُ)»؟', a: 'في محل نصب حال (لأن «التلميذَ» معرفة).' }
  },
  'ara-21': {
    hook: 'أشهر فخ في البكالوريا كلها: جملة جواب الشرط بعد «إذا» أو «لو» أو «لولا» ⇒ **لا محل لها من الإعراب دائماً**! ومعها الابتدائية وصلة الموصول والاعتراضية وجواب القسم!',
    why: 'يتكرر في أغلبيه أسئلة الإعراب بالبكالوريا!',
    mistake: 'الخلط بين جملة «فعل الشرط» بعد إذا (في محل جر مضاف إليه!) و«جواب الشرط» (لا محل لها!).',
    quickCheck: { q: 'ما محل جملة «نجحَ» في: «إذا اجتهدتَ (نجحتَ)»؟', a: 'جملة جواب شرط غير جازم — لا محل لها من الإعراب.' }
  },
  'ara-22': {
    hook: 'اسأل سؤالين فقط لتفصل بينهما في ثانية: إذا أجابت الكلمة عن «كيف كانت حالته؟» فهي **حال**! وإذا أجابت عن «من أي جهة / ماذا ازداد؟» فهي **تمييز**!',
    why: 'سؤال كلاسيكي في البناء اللغوي (خاصةً بعد أفعل التفضيل والأعداد).',
    mistake: 'إعراب الاسم المنصوب بعد «أكثر/أفضل/ازداد» حالاً! هو غالباً «تمييز» منصوب.',
    quickCheck: { q: 'ميّز بين الحال والتمييز: «حضرَ سعيداً» / «أنا أكثرُ منكَ مالاً».', a: '«سعيداً» حال (كيف حضر؟) | «مالاً» تمييز (أكثر من أي جهة؟).' }
  },
  'ara-23': {
    hook: 'خدعة البكالوريا المجانية: كل اسم جامد معرّف بـ «أل» يأتي بعد اسم الإشارة («هذا الكتابُ»، «تلك الثورةُ») يُعرب **بدلاً مطابقاً** (أو عطف بيان)!',
    why: 'نقطة كاملة سهلة تتكرر سنوياً في البكالوريا.',
    mistake: 'إعراب المعرّف بـ «أل» بعد اسم الإشارة نعتاً أو خبراً! (البدل يطابق اسم الإشارة في الإعراب!).',
    quickCheck: { q: 'أعرب «الأرضَ» في: «زرتُ هذه الأرضَ الطيبةَ».', a: 'بدل مطابق (أو عطف بيان) منصوب وعلامة نصبه الفتحة.' }
  },
  'ara-24': {
    hook: 'فرق لطيف لا يُنسى: «لو» صديقة الفعل (تدل على امتناع لامتناع)، أما «لولا/لوما» فصديقة الاسم المرفوع (ومبتدؤها خبره محذوف وجوباً تقديره **موجود**!)!',
    why: 'حاضر جداً في أسئلة الإعراب والمعاني النحوية.',
    mistake: 'إعراب الاسم المرفوع بعد «لولا» فاعلاً! الصحيح: مبتدأ مرفوع خبره محذوف وجوباً تقديره موجود.',
    quickCheck: { q: 'أعرب «العلمُ» في: «لولا العلمُ لسادَ الجهلُ».', a: 'مبتدأ مرفوع وعلامة رفعه الضمة وخبره محذوف وجوباً تقديره «موجود».' }
  },
  'ara-25': {
    hook: 'هناك أفعال «طماعة» لا تشبع بمفعول به واحد — تريد اثنين! احذف الفعل والفاعل: إن بقي مبتدأ وخبر مفهوم فهي من أخوات ظنّ، وإلا فمن باب «أعطى ومنح»!',
    why: 'يُكمل خريطة القواعد المقررة للشعبة.',
    mistake: 'الخلط بين «رأى» البصرية (بالعين ⇒ مفعول واحد وحال) و«رأى» القلبية (باليقين/الفكر ⇒ مفعولان!).',
    quickCheck: { q: 'أعرب «القمرَ مضيئاً» في: «رأيتُ القمرَ مضيئاً».', a: 'رأى بصرية ⇒ «القمرَ» مفعول به، و«مضيئاً» حال منصوب.' }
  },
  'ara-26': {
    hook: 'اقرأ كصياد يصطاد الكلمات المفتاحية بالقلم! هذه الحصة تقوي رصيدك اللغوي للوضعية الإدماجية والتلخيص.',
    why: 'تدريب عملي يرفع سلاسة أسلوبك في التعبير.',
    mistake: 'القراءة السلبية بلا تسطير الأفكار الرئيسية لكل فقرة.',
    quickCheck: { q: 'ما أفضل طريقة لتلخيص نص في البناء الفكري؟', a: 'احتفظ بالأفكار الجوهرية بـ 1/3 حجم النص وبأسلوبك الشخصي وتخلّص من الأمثلة والتكرار.' }
  },
  'ara-27': {
    hook: 'الوضعية الإدماجية مثل «طبق مرتب»: مقدمة جذابة + فقرتان بالنمط المطلوب + خاتمة جامعة، ورشّة من الصور البيانية وأدوات القواعد المطلوبة!',
    why: 'قد تحسم لك الفرق بين 13 و17/20 في العربية.',
    mistake: 'الكتابة بالعامية أو تجاهل التوظيف النحوي/البلاغي المطلوب في التعليمة!',
    quickCheck: { q: 'ما أهم خطوتين في آخر 5 دقائق من الوضعية؟', a: 'تشكيل أواخر الكلمات المطلوبة وتفقد الهمزات وعلامات الترقيم.' }
  },
  'ara-28': {
    hook: 'الوضعية النقدية (في الأدبي/اختيارية أحياناً): 8–12 سطراً تذكر فيها «تعريف الظاهرة + خصائصها + رائديها + شاهدين» بأسلوب نقدي رزين.',
    why: 'تُقوّي تحكمك في تاريخ الأدب ومصطلحاته.',
    mistake: 'الخلط بين الشعراء والرواد (لا تنسب بيتاً لشاعر آخر!).',
    quickCheck: { q: 'ما العناصر الأربع الأساسية في فقرة نقدية ناجحة؟', a: 'تعريف الظاهرة، خصائصها، روادها، ومثال أو شاهد موثوق.' }
  },

  // ---------------- اللغة الفرنسية (30 درساً) ----------------
  'fr-21': { hook: 'Imagine une phrase comme une voiture : son « type » est son modèle (déclarative, interrogative, impérative, exclamative) et sa « forme » est sa couleur (affirmative/négative, active/passive) !', why: 'Première brique avant d’aborder les textes du BAC.', mistake: 'Confondre le « type » et la « forme » de phrase !', quickCheck: { q: 'Une phrase négative et passive peut-elle être déclarative ?', a: 'Oui ! Le type et la forme se cumulent librement.' } },
  'fr-22': { hook: 'Chaque mot dans la phrase a un « métier » : le sujet fait l’action, le COD répond à « qui/quoi ? » directement, le COI passe par une préposition (« à/de ») !', why: 'Indispensable pour réussir la voix passive et les pronoms relatifs.', mistake: 'Confondre un COI et un complément circonstanciel.', quickCheck: { q: 'Quelle question pose-t-on pour repérer un COD ?', a: 'Qui ? ou Quoi ? juste après le verbe.' } },
  'fr-23': { hook: 'Compte les verbes conjugués = tu connais immédiatement le nombre de wagons (propositions) dans le train de la phrase complexe !', why: 'Clé pour comprendre les subordonnées au BAC.', mistake: 'Confondre « que » complétive (après un verbe) et « que » relative (après un nom).', quickCheck: { q: 'Combien de propositions y a-t-il dans : « Il pense que tu réussiras si tu révises. » ?', a: '3 propositions (3 verbes conjugués : pense, réussiras, révises).' } },
  'fr-24': { hook: 'Les pronoms sont des « remplaçants de foot » : ils évitent la répétition tout en gardant le sens fluide ! Lis toujours la phrase précédente pour savoir qui ils remplacent.', why: 'Question « À qui/quoi renvoient les pronoms soulignés ? » garantie au BAC !', mistake: 'Deviner sans relire les deux lignes qui précèdent le pronom !', quickCheck: { q: 'Que remplace « en » vs « y » ?', a: '« en » remplace « de + chose/quantité » ; « y » remplace « à/dans + lieu ou chose ».' } },
  'fr-25': { hook: 'Maîtriser les temps de l’indicatif, c’est comme régler une montre : passé simple/composé (action terminée), imparfait (décor/habitude), futur (projet) !', why: 'Base de la compréhension et du compte rendu.', mistake: 'Écrire les verbes du compte rendu au passé au lieu du présent de narration !', quickCheck: { q: 'Quel temps décrit l’arrière-plan ou une action répétée dans le passé ?', a: 'L’imparfait.' } },
  'fr-26': { hook: 'Le subjonctif est le mode du « cœur et du doute » (il faut que, bien que…). L’impératif est le mode du « capitaine qui donne un ordre ou un conseil » (idéal pour l’appel !).', why: 'Directement testé avec « bien que » (Projet 2) et l’appel (Projet 3).', mistake: 'Laisser un « s » à l’impératif des verbes en -er (« Parles » ❌ → « Parle ! » ✅).', quickCheck: { q: 'Complète : « Il faut que vous _____ (être) prêts. »', a: 'soyez.' } },
  'fr-27': { hook: 'Fais le « test magique » des homophones : remplace « a » par « avait », « est » par « était », « ou » par « ou bien » ! En 30 secondes tu sauves tes points d’orthographe.', why: 'Évite de perdre 1 à 2 points faciles en production écrite.', mistake: 'Ne pas relire sa copie une fois uniquement pour traquer ces homophones.', quickCheck: { q: 'Comment distinguer « ces » et « ses » ?', a: '« ces » montre (ceux-là) ; « ses » marque la possession (les siens).' } },
  'fr-28': { hook: 'La transformation passive est un jeu de miroir : l’objet passe devant, le verbe « être » enfile le costume du même temps, et « par » introduit l’ancien sujet !', why: 'Transformation classique très fréquente au BAC (1 à 1.5 pt).', mistake: 'Écrire « par on » quand le sujet actif est « on » ! Il disparaît au passif.', quickCheck: { q: 'Transforme : « On a respecté la loi. »', a: '« La loi a été respectée. » (attention à l’accord avec « la loi » !).' } },
  'fr-29': { hook: 'Les mots sont des briques Lego : un préfixe devant change le sens (juste → injuste), un suffixe derrière change la nature (informer → information) !', why: 'Aide à déduire le sens de mots inconnus sans dictionnaire.', mistake: 'Donner un synonyme d’une autre classe grammaticale (verbe au lieu de nom).', quickCheck: { q: 'Quel est le contraire de « légal » avec un préfixe ?', a: 'illégal.' } },
  'fr-30': { hook: 'Une belle copie aérée (alinéa + paragraphes courts + virgules claires) met immédiatement le correcteur de bonne humeur !', why: 'Qualité rédactionnelle de la production écrite (6 pts).', mistake: 'Écrire un seul bloc géant de 15 lignes sans point ni alinéa.', quickCheck: { q: 'Quelle est la règle d’or pour chaque paragraphe ?', a: 'Une idée principale = un paragraphe clair avec un connecteur logique en tête.' } },
  'fr-1': { hook: 'Le texte historique est une « machine à remonter le temps » : dates précises, lieux réels, témoins et récits au passé pour informer et préserver la mémoire !', why: 'Trimestre 1 — Projet 1 tombe très souvent au BAC !', mistake: 'Confondre « informer » (historique) avec « inciter à agir » (appel).', quickCheck: { q: 'Cite deux indices immédiats du texte historique.', a: 'Dates précises, lieux réels, noms propres, temps du passé (passé simple/composé/imparfait).' } },
  'fr-2': { hook: 'Imagine un journaliste neutre (caméra fixe = objectif) vs un journaliste passionné qui dit « héroïque ! » ou « barbare ! » (subjectif) — un seul adjectif évaluatif trahit la subjectivité !', why: 'Question quasi systématique sur le Projet 1 au BAC.', mistake: 'Dire « l’auteur est subjectif parce qu’il parle de la guerre » — il faut citer un indice précis (adjectif/adverbe/pronom) !', quickCheck: { q: '« Un combat héroïque » relève-t-il de l’objectivité ou de la subjectivité ?', a: 'De la subjectivité (adjectif mélioratif/évaluatif).' } },
  'fr-20': { hook: 'Le « présent historique » est un effet cinéma : il raconte 1954 au présent pour te faire sentir que la bataille se joue devant tes yeux !', why: 'Question de valeur des temps très fréquente dans le Projet 1.', mistake: 'Dire que le présent exprime toujours « maintenant » alors qu’il actualise souvent le passé !', quickCheck: { q: 'Quelle est la valeur du présent dans : « Le 1er novembre 1954, la révolution éclate. » ?', a: 'Présent de narration (présent historique) pour rendre le fait vivant.' } },
  'fr-15': { hook: 'Au passif, c’est « celui qui subit l’action » qui passe sur le devant de la scène (très utilisé par les historiens pour rester neutres !).', why: 'Outil clé du texte historique et question grammaticale classique.', mistake: 'Oublier d’accorder le participe passé avec le nouveau sujet passif !', quickCheck: { q: 'Transforme : « Les soldats libèrent la ville. »', a: '« La ville est libérée par les soldats. »' } },
  'fr-14': { hook: 'La modalisation est le « curseur de certitude » de l’auteur : sûr (sans doute), prudent (semble, peut-être), ou non confirmé (conditionnel journalistique) !', why: 'Permet de repérer la position implicite de l’auteur.', mistake: 'Prendre une phrase au conditionnel journalistique pour un fait prouvé à 100% !', quickCheck: { q: 'Quelle valeur exprime le conditionnel dans « Selon la presse, le contrat serait signé » ?', a: 'Une information incertaine / non confirmée.' } },
  'fr-3': { hook: 'Le texte argumentatif est un « plaidoyer d’avocat » : il défend une idée (thèse) avec des preuves (arguments) et des histoires concrètes (exemples) !', why: 'Trimestre 2 — Projet 2 indispensable pour la compréhension et l’essai.', mistake: 'Confondre le « thème » (un mot) avec la « thèse » (une phrase d’opinion complète) !', quickCheck: { q: 'Que déclarent « en effet / par exemple / tel que » ?', a: 'Ils annoncent un exemple ou une illustration, pas l’argument principal.' } },
  'fr-4': { hook: 'Concéder puis réfuter, c’est dire : « D’accord, tu as un bon point (Certes…)… MAIS voici pourquoi j’ai quand même raison ! » Une stratégie brillante qui convainc !', why: 'Le schéma « Certes… mais… » est le piège star du Projet 2 !', mistake: 'Croire que l’auteur adopte l’idée qui suit « Certes » alors qu’il va la réfuter juste après !', quickCheck: { q: 'Cite deux articulateurs de concession et deux de réfutation.', a: 'Concession : certes, bien que | Réfutation : mais, cependant, pourtant, toutefois.' } },
  'fr-5': { hook: 'Pour décoder n’importe quel texte argumentatif en 2 minutes, pose deux questions : « De quoi parle-t-il ? » (thème) et « Que veut-il nous faire croire ? » (thèse/visée) !', why: 'Méthode directe pour décrocher 12/14 en compréhension.', mistake: 'Recopier un paragraphe entier quand on demande de dégager un argument.', quickCheck: { q: 'Quelle différence entre « convaincre » et « persuader » ?', a: 'Convaincre fait appel à la raison/logique ; persuader fait appel aux sentiments/émotions.' } },
  'fr-16': { hook: 'Les rapports logiques sont la « colle » de la pensée : Cause (pourquoi ?), Conséquence (résultat ?), But (objectif ?), Opposition (contraste ?).', why: 'Question de reformulation et de choix de connecteur très fréquente.', mistake: 'Utiliser « grâce à » pour une cause négative ! (Positif = grâce à | Négatif = à cause de).', quickCheck: { q: 'Remplace « parce que » par une locution suivie d’un nom (cause positive).', a: '« grâce à » + nom.' } },
  'fr-17': { hook: 'Règle béton : « Bien que » demande un verbe au **subjonctif** ! « Malgré » n’aime QUE les **noms** (jamais un verbe conjugué ni « malgré que ») !', why: 'Classique absolu des examens de français.', mistake: 'Écrire « malgré il pleut » ❌ → « malgré la pluie » ou « bien qu’il pleuve » ✅ !', quickCheck: { q: 'Choisis : « _____ ses efforts, il a échoué. »', a: 'Malgré (suivi d’un nom).' } },
  'fr-18': { hook: 'Quand le verbe introducteur est au **passé** (« Il a dit que… »), tous les temps reculent d’un cran vers le passé, et « demain » devient « le lendemain » !', why: 'Transformation directe/indirecte classique (1 à 2 points).', mistake: 'Changer les temps alors que le verbe introducteur est au PRÉSENT (« Il dit que »)!', quickCheck: { q: 'Au discours indirect : Il a déclaré : « Je réussirai demain. »', a: 'Il a déclaré qu’il réussirait le lendemain.' } },
  'fr-19': { hook: 'Reconnaître une figure de style en 1 seconde : y a-t-il « comme/tel » ? ⇒ Comparaison ! Sinon image directe ⇒ Métaphore ! Objet qui parle/pleure ⇒ Personnification !', why: 'Aide aussi pour interpréter l’intention de l’auteur.', mistake: 'Confondre antithèse (mots contraires séparés) et oxymore (collés côte à côte).', quickCheck: { q: 'Quelle figure est : « Cette guerre est un soleil noir » ?', a: 'Métaphore + oxymore (« soleil noir »).' } },
  'fr-6': { hook: 'L’appel (Projet 3) est un « mégaphone citoyen » en 3 étapes : (1) Constat d’alerte, (2) Il faut agir (arguments), (3) Agissez maintenant ! (Impératif + nous/vous).', why: 'Trimestre 3 — souvent tombé dans les sujets BAC récents.', mistake: 'Oublier la présence de l’impératif ou de « devoir/falloir » comme marques de l’exhortation.', quickCheck: { q: 'Quelle est la visée communicative d’un texte exhortatif ?', a: 'Sensibiliser le lecteur et l’inciter à agir concrètement.' } },
  'fr-7': { hook: 'Ton chrono magique (2h30) : 15 min lecture + 75 min compréhension (14 pts) + 45 min production (6 pts) + 15 min chasse aux fautes !', why: 'Évite la panique et garantit de finir le compte rendu proprement.', mistake: 'Passer 2 heures sur les questions et bâcler la rédaction qui vaut 6 points !', quickCheck: { q: 'Combien de points vaut la production écrite au BAC de français ?', a: '6 points sur 20.' } },
  'fr-8': { hook: 'Lis la consigne comme un code : « Relevez » = recopie exactement ! « Reformulez / expliquez avec vos propres mots » = INTERDICTION de recopier !', why: 'Sauve des points précieux dans la compréhension de l’écrit.', mistake: 'Donner 4 éléments quand la question demande exactement 2 !', quickCheck: { q: 'Comment présenter une citation relevée du texte ?', a: 'Courte et entre guillemets (« … »).' } },
  'fr-9': { hook: 'Formule éclair pour la question de réflexion (3–4 lignes) : Avis clair + connecteur (d’abord/en effet) + un argument solide + un exemple bref !', why: 'Dernière question de la compréhension (2 à 3 pts).', mistake: 'Répondre simplement « Oui, je suis d’accord » sans justifier.', quickCheck: { q: 'Une réponse nuancée (« Oui, cependant… ») est-elle appréciée ?', a: 'Oui ! Elle montre un esprit critique mûr.' } },
  'fr-10': { hook: 'Le compte rendu objectif est le **6/6 le plus rentable** du BAC : une accroche type + résumé à la 3e personne (« L’auteur… Il… ») + ZÉRO avis personnel !', why: 'Rapporter 4 à 6 points sûrs même si ton niveau en français est moyen !', mistake: 'Écrire « Je pense que » ou « Selon moi » (interdit dans un compte rendu objectif !).', quickCheck: { q: 'Quel pronom dois-tu utiliser exclusivement dans un compte rendu objectif ?', a: 'La 3e personne (Il / Elle / L’auteur).' } },
  'fr-11': { hook: 'Pour l’essai libre, pense comme un architecte : Introduction (thème + question) → 2 paragraphes (Idée + Exemple) → Conclusion courte et propre !', why: 'Option alternative au compte rendu objectif (6 pts).', mistake: 'Écrire des phrases kilométriques sans ponctuation.', quickCheck: { q: 'Cite 3 articulateurs pour structurer ton essai.', a: 'En premier lieu / Par ailleurs / En conclusion.' } },
  'fr-12': { hook: 'La synthèse de documents croise 2 ou 3 textes en les regroupant par « idées communes » — jamais un résumé séparé texte 1 puis texte 2 !', why: 'Technique d’expression utile pour approfondir ta compréhension.', mistake: 'Donner son avis personnel dans la synthèse (elle reste neutre et objective).', quickCheck: { q: 'Comment introduire une idée partagée par deux auteurs ?', a: '« À l’instar de X, Y souligne que… »' } },
  'fr-13': { hook: 'La lettre de motivation suit le trio gagnant : « VOUS (l’organisme) / MOI (mes atouts) / NOUS (ce qu’on accomplira ensemble) » sur un ton formel !', why: 'Technique écrite officielle utile aussi après le BAC.', mistake: 'Utiliser un ton familier ou parler uniquement de ses besoins financiers.', quickCheck: { q: 'Par quelle formule termine-t-on une lettre formelle ?', a: '« Veuillez agréer, Monsieur/Madame, l’expression de mes salutations distinguées. »' } },

  // ---------------- اللغة الإنجليزية (16 درساً) ----------------
  'en-1': { hook: 'Picture a detective fighting bribery, smuggling, fake goods, and money laundering — that’s **Ethics in Business**, the #1 BAC unit for Gestion & Économie!', why: 'Term 1 — appears more often than any other unit in GE BAC exams!', mistake: 'Using casual words instead of formal BAC vocabulary (eradicate, curb, transparency, accountability).', quickCheck: { q: 'What is « giving money secretly to get an unfair advantage » called?', a: 'Bribery (or corruption).' } },
  'en-5': { hook: 'Think of **« Provided that / As long as »** like a green traffic light: you pass (Future) ONLY IF the condition happens (Present) — NEVER put « will » right after them!', why: 'Core grammar point in Term 1 & BAC Text Exploration.', mistake: 'Writing « Unless he doesn’t… »! (« Unless » already means « if not »!).', quickCheck: { q: 'Fix: « As long as people will obey laws, society progresses. »', a: '« As long as people obey laws, society will progress. »' } },
  'en-6': { hook: 'The **« It’s high time »** alarm clock pushes the verb back into **Past Simple**! And **I wish** shifts: Present regret → Past Simple | Past regret → had + PP!', why: 'One of the MOST repeated BAC grammar items every single year!', mistake: 'Writing Present tense after « It’s high time authorities… » (must be fought, NOT fight!).', quickCheck: { q: 'Complete: « It is high time governments _____ (fight) tax evasion. »', a: 'fought (Past Simple!).' } },
  'en-13': { hook: 'Word Formation is a **Lego box**: add a prefix to flip meaning (legal → illegal, honest → dishonest), add a suffix to switch role (corrupt → corruption)!', why: 'Guaranteed table/gap-fill task worth 1.5–2 pts in Text Exploration!', mistake: 'Forgetting the exact spelling rule: il- before L, ir- before R, im- before M/P!', quickCheck: { q: 'Give the opposite of: responsible / legal / polite.', a: 'irresponsible / illegal / impolite.' } },
  'en-2': { hook: 'Term 2 jumps into **Safety First**: flashy ads lure us to junk food, causing obesity and overspending — learn to spot deceptive ads & defend consumer rights!', why: 'Second most frequent unit for GE BAC exams.', mistake: 'Writing only pros or only cons without giving balanced advice in essays.', quickCheck: { q: 'Name two effects of excessive junk food advertising.', a: 'Obesity / health problems and wasteful consumer spending.' } },
  'en-8': { hook: 'Modals act like road signs: **must** = red compulsory, **mustn’t** = NO entry (forbidden!), **don’t have to** = optional side-road!', why: 'Very common in paraphrasing / rewriting sentences.', mistake: 'Adding « to » after modals like « must to go » (always bare infinitive except « ought to »!).', quickCheck: { q: 'Difference between « mustn’t » and « don’t have to »?', a: 'Mustn’t = forbidden | Don’t have to = not necessary (optional).' } },
  'en-10': { hook: 'Always check RIGHT AFTER the blank: **Full sentence (S+V)** → because / so that / although! **Just a Noun or V-ing** → because of / due to / despite!', why: 'Fastest 1-second trick to score 100% on linkers!', mistake: 'Putting a full clause right after « due to » or « because of ».', quickCheck: { q: 'Pick: « _____ strict rules, fraud fell. » (Because / Due to)', a: 'Due to (followed by a noun phrase).' } },
  'en-11': { hook: 'Concession shows a surprise contrast: **Although** takes (S+V), while **Despite / In spite of** takes (Noun/V-ing). NEVER write « despite of »!', why: 'Classic sentence-combining BAC task.', mistake: 'Writing « despite of » — delete « of » with « despite »!', quickCheck: { q: 'Combine using « Despite »: « The laws are strict. Smuggling exists. »', a: '« Despite the strict laws, smuggling still exists. »' } },
  'en-14': { hook: 'Quick filter: can you count it with plural -s? **Yes** → many / few (coins). **No** → much / little (money, water, information)!', why: 'Frequent gap-fill check in Text Exploration.', mistake: 'Putting « the » before general abstract nouns (« The corruption harms » ❌ → « Corruption harms » ✅).', quickCheck: { q: 'Choose: « We have very _____ time left. » (few / little)', a: 'little (time is uncountable).' } },
  'en-3': { hook: 'Term 3 blasts off to **Astronomy**: planets, orbits, satellites, and debating whether space missions are worth their huge cost!', why: 'Third official unit for scientific & GE streams.', mistake: 'Mixing up comparative (-er / more) and superlative (-est / the most).', quickCheck: { q: 'Use « large » in the superlative for Jupiter.', a: 'Jupiter is the largest planet in the solar system.' } },
  'en-4': { hook: 'Easy trick for feelings adjectives: **-ed** = how a person feels (« I am bored »), **-ing** = what causes it (« The movie is boring »)!', why: 'Fourth official unit (light review at year end).', mistake: 'Saying « I am boring » when you mean « I feel bored »!', quickCheck: { q: 'Choose: « The exam result was _____ (surprised / surprising). »', a: 'surprising (the thing causing the feeling).' } },
  'en-7': { hook: 'Think of prepositions (« in, of, without, by, after ») as **V-ing magnets**: whatever verb follows them immediately gets **-ing** (Gerund)!', why: 'Key accuracy rule for grammar & writing.', mistake: 'Writing « without to study » ❌ → « without studying » ✅!', quickCheck: { q: 'Fix: « He succeeded by work hard. »', a: '« He succeeded by working hard. »' } },
  'en-9': { hook: 'Passive Voice formula: **Object + BE (same tense!) + Past Participle**. Check the tense of the original verb FIRST so « to be » matches!', why: 'Appears in almost every BAC rewrite exercise.', mistake: 'Using « is + PP » when the original verb was Past Simple (« was + PP »)!', quickCheck: { q: 'Passive: « Inspectors discovered fake medicines. »', a: '« Fake medicines were discovered by inspectors. »' } },
  'en-12': { hook: 'In Reported Speech, push the verb **one step into the past** (present → past, will → would), and in questions use **normal word order** (NO do/does/did)!', why: 'Guaranteed high-value rewrite item in BAC.', mistake: 'Keeping question inversion in reported questions (« He asked where did I go » ❌).', quickCheck: { q: 'Report: « Do you like accounting? » → She asked me…', a: 'She asked me if/whether I liked accounting.' } },
  'en-15': { hook: '**Touch your throat!** Voiceless end sounds (p, t, k, f, s…) don’t vibrate → final **-s = /s/**, final **-ed = /t/**! Vibrating sounds → /z/ or /d/!', why: 'Super easy 1-point gift at the end of Text Exploration!', mistake: 'Mixing /ɪd/ (ONLY after **t** and **d**!) with /t/ or /d/.', quickCheck: { q: 'Classify final -ed: worked / wanted / played.', a: 'worked = /t/ | wanted = /ɪd/ | played = /d/.' } },
  'en-16': { hook: 'A sharp, tidy **4-paragraph essay (120–150 words)** with linkers (« Firstly, Moreover, Consequently, In conclusion ») beats a messy 2-page rant every time!', why: 'Worth 6/20 points — 30% of your entire English mark!', mistake: 'Translating Arabic sentences word-for-word instead of using simple clear English!', quickCheck: { q: 'What are the 3 key parts of every body paragraph?', a: 'Topic sentence + Supporting explanation/example + Concluding link.' } }
};
