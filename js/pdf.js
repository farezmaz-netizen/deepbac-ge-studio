/* =====================================================================
   محرك التصدير والطباعة الداخلية (PDF / A4 RTL بدون نوافذ منبثقة مزعجة!)
   يعرض معاينة A4 حقيقية داخل التطبيق + زر «طباعة / حفظ كـ PDF»
   + زر «تحميل ملف HTML مستقل للطباعة» للعمل دون إنترنت 100%
   ===================================================================== */

import { escapeHtml, formatRich } from './state.js';

function renderTable(headers, rows) {
  return `
    <table class="doc-table">
      <thead><tr>${headers.map(h => `<th>${formatRich(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr>${r.map(c => `<td>${formatRich(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
  `;
}

function docHeader(title, metaItems = []) {
  return `
    <div class="doc-header">
      <div class="doc-republic">الجمهورية الجزائرية الديمقراطية الشعبية — وزارة التربية الوطنية</div>
      <div class="doc-sub">منصة تسيير واقتصاد المتكاملة · بكالوريا 2027 · وثيقة مراجعة جاهزة للطباعة (PDF)</div>
      <h1 class="doc-title">${formatRich(title)}</h1>
      ${metaItems.length ? `<div class="doc-meta">${metaItems.map(m => `<span>${formatRich(m)}</span>`).join('')}</div>` : ''}
    </div>
  `;
}

export function buildLessonDoc(subject, lesson, parts, note = '') {
  const isLtr = subject.key === 'french' || subject.key === 'english';
  const dirAttr = isLtr ? ' dir="ltr" style="direction:ltr;text-align:left;"' : '';
  const partsHtml = parts.map((p, idx) => {
    let inner = '';
    if (p.kind === 'hook') {
      inner = `
        ${p.hook ? `<div class="doc-box doc-box-tip"><strong>🎬 الفهم في 10 ثوانٍ:</strong> ${formatRich(p.hook)}</div>` : ''}
        ${p.why ? `<p><strong>🎯 الأهمية في البكالوريا:</strong> ${formatRich(p.why)}</p>` : ''}
        <p>${formatRich(p.text)}</p>
      `;
    } else if (p.kind === 'deep') {
      inner = `
        ${p.intro ? `<p>${formatRich(p.intro)}</p>` : ''}
        ${(p.sections || []).map(sec => `
          <div style="margin-top:10px;">
            <h4 style="margin:6px 0 4px;">${formatRich(sec.heading)}</h4>
            <p>${formatRich(sec.body)}</p>
            ${sec.points?.length ? `<ul>${sec.points.map(pt => `<li>${formatRich(pt)}</li>`).join('')}</ul>` : ''}
            ${sec.formula ? `<div class="doc-box doc-box-info" dir="ltr" style="font-family:monospace;"><strong>📐</strong> ${formatRich(sec.formula)}</div>` : ''}
            ${sec.table?.headers?.length ? renderTable(sec.table.headers, sec.table.rows || []) : ''}
          </div>
        `).join('')}
      `;
    } else if (p.kind === 'glossary') {
      inner = `<ul>${(p.items || []).map(g => `<li><strong>${formatRich(g.term)}:</strong> ${formatRich(g.def)}</li>`).join('')}</ul>`;
    } else if (p.kind === 'steps' || p.kind === 'overview') {
      inner = `
        ${p.text ? `<p>${formatRich(p.text)}</p>` : ''}
        ${p.bullets?.length ? `<ol>${p.bullets.map(b => `<li>${formatRich(b)}</li>`).join('')}</ol>` : ''}
        ${p.mistake ? `<div class="doc-box doc-box-warn"><strong>⚠️ فخ شائع:</strong> ${formatRich(p.mistake)}</div>` : ''}
      `;
    } else if (p.kind === 'table') {
      inner = renderTable(p.headers, p.rows);
    } else if (p.kind === 'workedExamples') {
      inner = (p.items || []).map(ex => `
        <div class="doc-box doc-box-info" style="margin-top:8px;">
          <strong>${formatRich(ex.title)}</strong>
          <p>${formatRich(ex.problem)}</p>
          <ol>${(ex.solution || []).map(st => `<li>${formatRich(st)}</li>`).join('')}</ol>
        </div>
      `).join('');
    } else if (p.kind === 'example') {
      inner = `
        ${p.example ? `<div class="doc-box doc-box-info"><strong>✍️ مثال تطبيقي:</strong> ${formatRich(p.example)}</div>` : ''}
        ${p.trick ? `<div class="doc-box doc-box-tip"><strong>💡 حيلة البكالوريا (20/20):</strong> ${formatRich(p.trick)}</div>` : ''}
      `;
    } else if (p.kind === 'checklist') {
      inner = `<ul>${(p.items || []).map(c => `<li>✅ ${formatRich(c)}</li>`).join('')}</ul>`;
    } else if (p.kind === 'miniPractice') {
      inner = (p.items || []).map((mp, mIdx) => `
        <div class="doc-box" style="margin-top:8px;">
          <strong>تطبيق ${mIdx + 1}:</strong> ${formatRich(mp.q)}
          <br/><span class="doc-ok"><strong>الحل:</strong> ${formatRich(mp.a)}</span>
        </div>
      `).join('');
    } else if (p.kind === 'mindmap') {
      inner = `<ul>${(p.branches || []).map(br => `<li><strong>${formatRich(br.label)}:</strong> ${formatRich(br.detail || '')}</li>`).join('')}</ul>`;
    } else if (p.kind === 'quickCheck') {
      inner = `<div class="doc-box"><strong>⚡ اختبر نفسك:</strong> ${formatRich(p.q)}<br/><span class="doc-ok"><strong>الجواب:</strong> ${formatRich(p.a)}</span></div>`;
    }
    return `<section class="doc-sec"${dirAttr}><h3>${idx + 1}. ${formatRich(p.label)}</h3>${inner}</section>`;
  }).join('');

  return `
    <div class="doc-paper">
      ${docHeader(lesson.title, [`المادة: ${subject.name}`, `المعامل: ${subject.coefficient}`, lesson.unitTitle || ''])}
      ${partsHtml}
      ${note ? `<section class="doc-sec"><h3>ملاحظاتي الخاصة</h3><div class="doc-box">${formatRich(note)}</div></section>` : ''}
      <div class="doc-footer">دليل بكالوريا تسيير واقتصاد (الإصدار 9.0 المطوّل) — وثيقة مولّدة محلياً داخل التطبيق</div>
    </div>
  `;
}

export function buildSubjectBookletDoc(subject, fullLessonsMap, master) {
  const isLtr = subject.key === 'french' || subject.key === 'english';
  const dirAttr = isLtr ? ' dir="ltr" style="direction:ltr;text-align:left;"' : '';
  const flatLessons = subject.units.flatMap(u => u.lessons.map(l => ({ ...l, unitTitle: u.title })));
  const body = flatLessons.map((l, idx) => {
    const d = fullLessonsMap[l.id];
    if (!d) return '';
    return `
      <section class="doc-sec doc-lesson-block"${dirAttr}>
        <h3>${idx + 1}. ${formatRich(l.title)} <small>(${formatRich(l.unitTitle)})</small></h3>
        ${d.hook ? `<div class="doc-box doc-box-tip"><strong>🎬 الفهم السريع:</strong> ${formatRich(d.hook)}</div>` : ''}
        ${d.intro ? `<p>${formatRich(d.intro)}</p>` : `<p>${formatRich(d.overview || '')}</p>`}
        ${(d.sections || []).map(sec => `
          <div>
            <h4 style="margin:6px 0 3px;">${formatRich(sec.heading)}</h4>
            <p>${formatRich(sec.body)}</p>
            ${sec.points?.length ? `<ul>${sec.points.map(pt => `<li>${formatRich(pt)}</li>`).join('')}</ul>` : ''}
            ${sec.formula ? `<div class="doc-box doc-box-info" dir="ltr" style="font-family:monospace;">${formatRich(sec.formula)}</div>` : ''}
            ${sec.table?.headers?.length ? renderTable(sec.table.headers, sec.table.rows || []) : ''}
          </div>
        `).join('')}
        ${d.glossary?.length ? `<div><strong>المصطلحات:</strong><ul>${d.glossary.map(g => `<li><strong>${formatRich(g.term)}:</strong> ${formatRich(g.def)}</li>`).join('')}</ul></div>` : ''}
        ${d.keyPoints?.length ? `<ol>${d.keyPoints.map(k => `<li>${formatRich(k)}</li>`).join('')}</ol>` : ''}
        ${d.mistake ? `<div class="doc-box doc-box-warn"><strong>⚠️ فخ شائع:</strong> ${formatRich(d.mistake)}</div>` : ''}
        ${d.table ? renderTable(d.table.headers, d.table.rows) : ''}
        ${(d.workedExamples || []).map(ex => `<div class="doc-box doc-box-info"><strong>${formatRich(ex.title)}:</strong> ${formatRich(ex.problem)}<ol>${(ex.solution || []).map(st => `<li>${formatRich(st)}</li>`).join('')}</ol></div>`).join('')}
        ${d.example ? `<div class="doc-box doc-box-info"><strong>مثال:</strong> ${formatRich(d.example)}</div>` : ''}
        ${d.trick ? `<div class="doc-box doc-box-tip"><strong>حيلة 20/20:</strong> ${formatRich(d.trick)}</div>` : ''}
        ${(d.miniPractice || []).map((mp, mIdx) => `<div class="doc-box"><strong>تطبيق ${mIdx + 1}:</strong> ${formatRich(mp.q)} — <span class="doc-ok">${formatRich(mp.a)}</span></div>`).join('')}
      </section>
    `;
  }).join('');

  const masterHtml = master ? `
    <section class="doc-sec doc-page-break">
      <h2>ملخص الأستاذ الشامل — الحيل والفخاخ (${formatRich(subject.shortName)})</h2>
      <div class="doc-box doc-box-tip"><strong>💡 حيل الأساتذة:</strong><ul>${master.tricks.map(t => `<li>${formatRich(t)}</li>`).join('')}</ul></div>
      <div class="doc-box doc-box-warn"><strong>⚠️ فخاخ البكالوريا الشائعة:</strong><ul>${master.traps.map(t => `<li>${formatRich(t)}</li>`).join('')}</ul></div>
    </section>
  ` : '';

  return `
    <div class="doc-paper">
      ${docHeader(`كتيّب المراجعة الكامل — ${subject.name}`, [`${flatLessons.length} درساً مشروحاً`, `المعامل: ${subject.coefficient}`, 'شعبة تسيير واقتصاد'])}
      ${body}
      ${masterHtml}
      <div class="doc-footer">كتيّب شامل جاهز للطباعة والحفظ كـ PDF من داخل التطبيق</div>
    </div>
  `;
}

export function buildExercisesDoc(subjectName, tutorExercises = [], quickQuizzes = []) {
  const qHtml = [];
  const solHtml = [];
  let n = 0;

  for (const ex of tutorExercises) {
    n += 1;
    qHtml.push(`
      <div class="doc-sec">
        <h3>التمرين ${n} (${escapeHtml(ex.title || ex.topic || 'تطبيق')})</h3>
        <p>${escapeHtml(ex.question || ex.prompt || '')}</p>
        ${ex.options?.length ? `<ol>${ex.options.map(o => `<li>${escapeHtml(o)}</li>`).join('')}</ol>` : '<div class="doc-answer-lines"></div>'}
      </div>
    `);
    const ans = ex.type === 'numeric'
      ? `${ex.answer}${ex.unit ? ' ' + ex.unit : ''}`
      : (ex.options?.[ex.answer ?? ex.answerIndex] ?? '');
    solHtml.push(`
      <div class="doc-sec">
        <h3>حل التمرين ${n}: <span class="doc-ok">${escapeHtml(String(ans))}</span></h3>
        ${ex.steps?.length ? `<ol>${ex.steps.map(s => `<li>${escapeHtml(s.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol>` : ''}
        ${ex.explanation ? `<p>${escapeHtml(ex.explanation)}</p>` : ''}
      </div>
    `);
  }

  for (const q of quickQuizzes) {
    n += 1;
    qHtml.push(`
      <div class="doc-sec">
        <h3>سؤال سريع ${n}</h3>
        <p>${escapeHtml(q.q)}</p>
        <ol>${q.options.map(o => `<li>${escapeHtml(o)}</li>`).join('')}</ol>
      </div>
    `);
    solHtml.push(`
      <div class="doc-sec">
        <h3>حل سؤال ${n}: <span class="doc-ok">${escapeHtml(q.options[q.answer])}</span></h3>
        <p>${escapeHtml(q.explain || '')}</p>
      </div>
    `);
  }

  return `
    <div class="doc-paper">
      ${docHeader(`سلسلة تمارين محلولة — ${subjectName}`, [`عدد التمارين والأسئلة: ${n}`, 'الورقة 1: الأسئلة', 'الورقة 2: الحل النموذجي'])}
      ${qHtml.length ? qHtml.join('') : '<p>لا توجد تمارين مسجّلة لهذه المادة حالياً.</p>'}
      <div class="doc-page-break">
        ${docHeader(`الحلول النموذجية وسلّم التحقق — ${subjectName}`, ['راجع أخطاءك بدقة قبل الانتقال للتمرين التالي'])}
        ${solHtml.join('')}
      </div>
    </div>
  `;
}

export function buildExamPaperDoc(paper, mode = 'both') {
  const isLtr = paper.subjectKey === 'french' || paper.subjectKey === 'english';
  const dirAttr = isLtr ? ' dir="ltr" style="direction:ltr;text-align:left;"' : '';
  const questionHtml = paper.parts.map(p => `
    <section class="doc-sec"${dirAttr}>
      <h3>${escapeHtml(p.title)}</h3>
      ${p.body ? `<p>${escapeHtml(p.body)}</p>` : ''}
      ${p.table ? renderTable(p.table.headers, p.table.rows) : ''}
      ${p.questions?.length ? `<ul class="doc-plain-list">${p.questions.map(q => `<li>${escapeHtml(q)}</li>`).join('')}</ul>` : ''}
    </section>
  `).join('');

  const solutionHtml = paper.solutionParts.map(p => `
    <section class="doc-sec"${dirAttr}>
      <h3>${escapeHtml(p.title)}</h3>
      ${p.table ? renderTable(p.table.headers, p.table.rows) : ''}
      ${p.steps?.length ? `<ul class="doc-plain-list">${p.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>` : ''}
    </section>
  `).join('');

  if (mode === 'paper') {
    return `
      <div class="doc-paper">
        ${docHeader(paper.title, [`المدة: ${paper.duration}`, `المعامل: ${paper.coefficient}`, `العلامة: ${paper.totalPoints} / 20`, paper.sessionLabel])}
        ${questionHtml}
        <div class="doc-footer">بالتوفيق — نموذج تدريبي متكامل داخل التطبيق</div>
      </div>
    `;
  }
  if (mode === 'solution') {
    return `
      <div class="doc-paper">
        ${docHeader(`الحل النموذجي وسلّم التنقيط — ${paper.title}`, [`المعامل: ${paper.coefficient}`, `العلامة: ${paper.totalPoints} / 20`])}
        ${solutionHtml}
        <div class="doc-footer">قارن خطواتك مع سلّم التنقيط واكتب أخطاءك في دفتر أخطائي</div>
      </div>
    `;
  }
  return `
    <div class="doc-paper">
      ${docHeader(paper.title, [`المدة: ${paper.duration}`, `المعامل: ${paper.coefficient}`, `العلامة: ${paper.totalPoints} / 20`])}
      ${questionHtml}
      <div class="doc-page-break">
        ${docHeader(`الحل النموذجي وسلّم التنقيط — ${paper.title}`, [`المعامل: ${paper.coefficient}`, `العلامة: ${paper.totalPoints} / 20`])}
        ${solutionHtml}
      </div>
    </div>
  `;
}

export function printDocumentHtml(title, docHtml) {
  let root = document.querySelector('#print-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'print-root';
    document.body.appendChild(root);
  }
  const prevTitle = document.title;
  root.innerHTML = docHtml;
  document.title = title;
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
      root.innerHTML = '';
    }, 400);
  }, 60);
}

export function downloadPrintableHtml(title, fileSlug, docHtml) {
  const full = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: "Cairo", "Tajawal", "Segoe UI", Tahoma, sans-serif; direction: rtl; background: #f1f5f9; color: #0f172a; margin: 0; padding: 20px; line-height: 1.85; }
  .toolbar { max-width: 820px; margin: 0 auto 14px; display: flex; gap: 10px; }
  .toolbar button { background: #0b3c5d; color: #fff; border: 0; padding: 10px 18px; border-radius: 10px; font-weight: 800; cursor: pointer; font-family: inherit; }
  .doc-paper { max-width: 820px; margin: 0 auto; background: #fff; padding: 32px; border-radius: 12px; box-shadow: 0 8px 30px rgba(0,0,0,.08); }
  .doc-header { border-bottom: 3px double #0b3c5d; padding-bottom: 14px; margin-bottom: 18px; text-align: center; }
  .doc-republic { font-weight: 800; color: #0b3c5d; font-size: 1rem; }
  .doc-sub { color: #475569; font-size: .82rem; margin-top: 2px; }
  .doc-title { font-size: 1.35rem; color: #0b3c5d; margin: 10px 0 6px; }
  .doc-meta { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; font-size: .82rem; color: #334155; }
  .doc-meta span { background: #f1f5f9; padding: 3px 10px; border-radius: 999px; }
  .doc-sec { margin-bottom: 16px; break-inside: avoid; }
  .doc-sec h3 { color: #0f766e; font-size: 1.02rem; margin: 0 0 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .doc-table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: .88rem; }
  .doc-table th, .doc-table td { border: 1px solid #94a3b8; padding: 7px 10px; text-align: right; }
  .doc-table th { background: #e2e8f0; color: #0b3c5d; }
  .doc-box { border: 1px solid #cbd5e1; border-radius: 10px; padding: 10px 14px; margin: 8px 0; background: #f8fafc; }
  .doc-box-info { background: #f0f9ff; border-color: #7dd3fc; }
  .doc-box-tip { background: #ecfdf5; border-color: #6ee7b7; }
  .doc-box-warn { background: #fef2f2; border-color: #fca5a5; }
  .doc-plain-list { list-style: none; padding: 0; margin: 0; }
  .doc-plain-list li { margin-bottom: 6px; }
  .doc-answer-lines { border-bottom: 1px dashed #cbd5e1; height: 64px; }
  .doc-ok { color: #047857; }
  .doc-page-break { page-break-before: always; break-before: page; margin-top: 24px; padding-top: 16px; }
  .doc-footer { border-top: 1px solid #cbd5e1; margin-top: 22px; padding-top: 8px; text-align: center; font-size: .78rem; color: #64748b; }
  @media print { body { background: #fff; padding: 0; } .toolbar { display: none; } .doc-paper { box-shadow: none; padding: 0; max-width: none; } }
</style>
</head>
<body>
  <div class="toolbar"><button onclick="window.print()">طباعة / حفظ كـ PDF</button></div>
  ${docHtml}
</body>
</html>`;
  const blob = new Blob([full], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileSlug}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function openDocModal({ title, subtitle = '', bodyHtml, fileSlug, altLabel = '', altBodyHtml = '', primaryLabel = 'الموضوع', openModal }) {
  let showingAlt = false;
  const render = () => `
    <div class="doc-modal-bar">
      <div>
        <strong style="display:block;color:var(--ap-navy);font-size:1rem;">${escapeHtml(title)}</strong>
        ${subtitle ? `<span style="font-size:.78rem;color:var(--lp-muted);">${escapeHtml(subtitle)}</span>` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        ${altBodyHtml ? `<button class="btn btn-amber btn-sm" id="doc-toggle-alt">${escapeHtml(showingAlt ? primaryLabel : altLabel)}</button>` : ''}
        <button class="btn btn-primary btn-sm" id="doc-btn-print">طباعة / حفظ PDF</button>
        <button class="btn btn-secondary btn-sm" id="doc-btn-dl">تحميل ملف</button>
        <button class="btn btn-secondary btn-sm" data-close-modal>إغلاق</button>
      </div>
    </div>
    <div id="doc-preview-body" class="doc-preview-wrap">${showingAlt ? altBodyHtml : bodyHtml}</div>
  `;

  const bind = (panel) => {
    panel.classList.add('is-doc');
    panel.querySelector('#doc-btn-print')?.addEventListener('click', () => {
      printDocumentHtml(title, showingAlt ? altBodyHtml : bodyHtml);
    });
    panel.querySelector('#doc-btn-dl')?.addEventListener('click', () => {
      downloadPrintableHtml(title, fileSlug + (showingAlt ? '-solution' : ''), showingAlt ? altBodyHtml : bodyHtml);
    });
    panel.querySelector('#doc-toggle-alt')?.addEventListener('click', () => {
      showingAlt = !showingAlt;
      panel.innerHTML = render();
      panel.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => {
        panel.classList.remove('is-doc');
        document.querySelector('#modal-backdrop')?.classList.remove('is-open');
      }));
      bind(panel);
    });
    panel.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', () => panel.classList.remove('is-doc')));
  };

  openModal(render(), (panel) => bind(panel));
}
