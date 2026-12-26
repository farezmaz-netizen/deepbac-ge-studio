# دليل استخراج وربط بيانات وتصميم تطبيق DeepBac (تسيير واقتصاد)

يجمع هذا المستند كل ما تم استخراجه من التطبيق المُعاد هيكلته لتسهيل **ربطه مباشرةً بأي تطبيق جديد** (ويب، React/Next.js، Flutter، Android/Kotlin، أو قاعدة بيانات مثل Firestore).

> [!NOTE]
> المصدر هو الفهرس والمحتوى العام لـ `deepbac.com` لشعبة تسيير واقتصاد (`branch=ge`) مع الأدوات المحلية التي بنيناها. صفحة `/dashboard` الشخصية في الموقع الأصلي والأجزاء المقفلة من الدروس (2..N) غير متاحة بدون تسجيل دخول وليست ضمن هذا الاستخراج.

---

## 1. جرد حزمة الاستخراج

- **الأرشيف الكامل (ZIP — 124 KB):** `/home/antigravity/deepbac-ge-export.zip`
- **مجلد البيانات المنظّمة (JSON):** `/home/antigravity/deepbac-ge-export/data/`

| الملف | الحجم | المحتوى |
| :--- | :--- | :--- |
| `deepbac-ge-all.json` | 135 KB | ملف موحّد يجمع كل البيانات + التصميم + المعاملات |
| `curriculum.json` | 59 KB | 10 مواد، **228 درساً**، **1,614 جزءاً**، توزيع الميادين الساعي، الألوان، المعاملات (34 / 33 للمعفى) |
| `exams.json` | 32 KB | **80 موضوع بكالوريا** (2008–2026، بما فيها دورتا 2017) + 7 روابط PDF مباشرة + 10 روابط أرشيف |
| `practice.json` | 22 KB | **23 سؤال اختيار متعدد** بتصحيح وشرح + **26 بطاقة حفظ** |
| `previews.json` | 7.5 KB | 4 جداول منهجية ومعاينات الجزء الأول (المحاسبة، الاقتصاد، القانون، الرياضيات) |
| `wellness.json` | 7.0 KB | الأقسام الستة لنصائح البكالوريا + قائمة تجهيز الركن (5 عناصر) + المخطط الأسبوعي (7 أيام) |
| `design-tokens.json` | 1.7 KB | كل ألوان DeepBac، التدرجات، الخطوط (`Cairo`, `Tajawal`)، ونصف الأقطار |

- **مجلد الشيفرة الكاملة (PWA + HTML المستقل):** `/home/antigravity/deepbac-ge-export/app/`
  - واجهة الويب التقدمية الكاملة (`index.html`, `manifest.webmanifest`, `sw.js`, `css/*`, `js/*`, `icons/icon.svg`)
  - النسخة المستقلة بملف واحد (`bac-ge-studio-standalone.html`)

---

## 2. هيكل بيانات `deepbac-ge-all.json`

```text
{
  exportedAt, source,
  curriculum: {
    meta: { stream, branchCode, bacYear, coefficientDecision, totalCoefficientsWithPE, totalCoefficientsPEExempt, stats },
    groups: [ { id, label, coefSum?, desc? } ],
    subjects: [
      {
        key, name, shortName, symbol, emoji, group, color, hexColor, gradient,
        coefficient, deepbacId, url, lesson1Url, exercisesUrl, examsUrl,
        estimatedMinutes, exercisesCount, pastExamsCount, tagline,
        domains?: [ { name, hours, pct } ],
        units: [ { title, lessons: [ { id, title, parts, url?, previewKey? } ] } ]
      }
    ],
    extraSubjects: [ { key, name, coefficient, optionalExempt?, bonusAbove10? } ]
  },
  previews: { accounting, economics, law, math },
  exams: { years, subjectArchives, corePastExams },
  practice: { quizzes, flashcards },
  wellness: { sections, studyCornerChecklist, defaultWeeklyPlan },
  designTokens: { brand, surfaces, status, subjectColors, fonts, radii, gradients }
}
```

### المعاملات الرسمية المضمّنة (القرار 186 — دورة 2027)
- التسيير المحاسبي والمالي `6` · الاقتصاد والمناجمنت `5` · الرياضيات `5` · التاريخ والجغرافيا `4` · اللغة العربية `3` · القانون `2` · الفلسفة `2` · اللغة الفرنسية `2` · اللغة الإنجليزية `2` · العلوم الإسلامية `2` · التربية البدنية `1` (تُحذف للمعفى) · الأمازيغية اختيارية (تُضاف النقاط فوق 10 × 2 دون تغيير المجموع).
- **ملاحظة الحساب:** يُقتطع المعدل عند رقمين بعد الفاصلة دون تقريب (`9.996 → 9.99`).

---

## 3. أمثلة الربط بتطبيقك الجديد

### أ) React / Next.js / Vite (TypeScript)
انسخ مجلد `data/` إلى `src/data/` ثم استورد البيانات مباشرةً:

```ts
import curriculum from './data/curriculum.json';
import exams from './data/exams.json';
import practice from './data/practice.json';
import tokens from './data/design-tokens.json';

export const coreSubjects = curriculum.subjects.filter(s => s.group === 'core');
export const accountingExams = exams.corePastExams.filter(e => e.subjectKey === 'accounting');
export const quizzes = practice.quizzes;
export const primaryNavy = tokens.brand.navy; // #0b3c5d
```

### ب) Flutter / Dart (Android & iOS)
ضع `deepbac-ge-all.json` داخل `assets/data/` وأضفه في `pubspec.yaml`:

```dart
import 'dart:convert';
import 'package:flutter/services.dart' show rootBundle;

Future<Map<String, dynamic>> loadDeepBacGeData() async {
  final raw = await rootBundle.loadString('assets/data/deepbac-ge-all.json');
  return jsonDecode(raw) as Map<String, dynamic>;
}
```

### ج) روابط `deepbac.com` الخارجية المستخدمة
- كتالوج المادة: `https://deepbac.com/subject/<deepbacId>` (والتاريخ والجغرافيا: `/modules/history-geography`)
- الدرس الأول المجاني: مخزّن في `subject.lesson1Url`
- تمارين المادة: `https://deepbac.com/exercises?subject=<deepbacId>`
- أرشيف مواضيع الشعبة: `https://deepbac.com/past-exams/<subjectKey>?branch=ge`
- عارض الموضوع والحل: `https://deepbac.com/past-exams/view/<id>?subject_key=<key>&branch=تسيير%20واقتصاد`

---

## 4. الخطوة التالية لربطه بتطبيقك الجديد

لأربطه لك مباشرةً داخل مشروعك الجديد:
1. أرسل **رابط أو اسم مستودع GitHub** الخاص بتطبيقك الجديد (حسابك `farezmaz-netizen` متصل هنا)، أو **ارفع ملفات المشروع** هنا.
2. حدّد التقنية المستخدمة في تطبيقك الجديد (مثل `Flutter`، `React Native`، `Next.js`، `Android/Kotlin`، أو `HTML/JS`)، وسأقوم بدمج البيانات والشاشات والهوية البصرية مباشرةً داخل مشروعك.
3. كما يمكنني **إنشاء مستودع GitHub جديد** ورفع هذه الحزمة كاملةً إليه حتى لا تضيع منك مجدداً.
