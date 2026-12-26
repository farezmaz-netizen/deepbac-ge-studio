/* =====================================================================
   نصائح البكالوريا — بهوية deepbac.com/psychology الأصلية
   ===================================================================== */

import { WELLNESS_SECTIONS, STUDY_CORNER_CHECKLIST } from '../data/wellness.js';
import { state, toggleStudyCorner, saveState, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

let timerSeconds = 25 * 60, timerPreset = 25, timerInterval = null, timerRunning = false;
let breathRunning = false, breathTimer = null, breathPhase = 'idle';
const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export function renderWellness() {
  return `
    <div class="db-container">
      <div class="vl-intro" style="padding-top:8px;">
        <span class="lp-kicker">البكالوريا ماراثون، ليست سباق 100 متر</span>
        <h1>نصائح البكالوريا</h1>
        <p>نظّم وقتك، ركّز وأنت تراجع، وادخل امتحان تسيير واقتصاد بهدوء وثقة.</p>
      </div>

      <div class="grid-3" style="margin-bottom:24px;">
        <div class="card" style="text-align:center;display:flex;flex-direction:column;gap:12px;">
          <h3 style="color:var(--ap-navy);font-weight:900;">مؤقت التركيز (بومودورو)</h3>
          <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
            ${[25, 45, 50, 5].map(m => `<button class="pes-chip ${timerPreset === m ? 'is-active' : ''}" style="min-height:30px;padding:3px 10px;font-size:.74rem;" data-timer-preset="${m}">${m === 5 ? 'راحة 5د' : `${m} د`}</button>`).join('')}
          </div>
          <div id="pomo-display" class="ltr-num" style="font-size:2.9rem;font-weight:900;color:var(--ap-navy);font-family:var(--font-mono);">${fmt(timerSeconds)}</div>
          <div style="display:flex;gap:8px;justify-content:center;">
            <button class="btn btn-primary btn-sm" id="pomo-toggle">${timerRunning ? 'إيقاف مؤقت' : 'ابدأ'}</button>
            <button class="btn btn-secondary btn-sm" id="pomo-reset">إعادة</button>
          </div>
        </div>

        <div class="card" style="display:flex;flex-direction:column;align-items:center;gap:12px;">
          <h3 style="color:var(--ap-navy);font-weight:900;">تنفّس هادئ (4–6)</h3>
          <div id="breath-circle" class="breath-orb ${breathPhase}">${breathPhase === 'inhale' ? 'شهيق 4ث' : breathPhase === 'exhale' ? 'زفير 6ث' : 'جاهز'}</div>
          <button class="btn btn-navy btn-sm" id="breath-toggle">${breathRunning ? 'إيقاف' : 'اضغط وتنفّس معي'}</button>
        </div>

        <div class="card" style="display:flex;flex-direction:column;gap:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="color:var(--ap-navy);font-weight:900;">جهّز ركنك</h3>
            <span class="badge badge-green ltr-num">${state.studyCorner.length} / 5</span>
          </div>
          ${STUDY_CORNER_CHECKLIST.map(it => {
            const dn = state.studyCorner.includes(it.id);
            return `<button data-corner="${it.id}" style="display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--ap-line);border-radius:10px;background:${dn ? '#ecfdf5' : '#f8fafc'};text-align:start;font-size:.82rem;">
              <span class="check-btn ${dn ? 'is-done' : ''}">${ICONS.check}</span><span>${escapeHtml(it.label)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:24px;">
        ${WELLNESS_SECTIONS.map(sec => `
          <div class="card" style="display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge badge-navy">${sec.id}</span>
              <h3 style="color:var(--ap-navy);font-weight:900;">${escapeHtml(sec.title)}</h3>
            </div>
            <p style="font-size:.84rem;color:var(--lp-muted);">${escapeHtml(sec.subtitle)}</p>
            <ul style="margin:0;padding-inline-start:18px;font-size:.88rem;line-height:1.75;color:var(--lp-text);">
              ${sec.tips.map(t => `<li>${escapeHtml(t)}</li>`).join('')}
            </ul>
            ${sec.freezeProtocol ? `
              <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:14px;padding:12px;font-size:.84rem;">
                <strong>إذا تجمّد ذهنك فجأة:</strong>
                <ol style="margin:6px 0 0;padding-inline-start:18px;">${sec.freezeProtocol.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ol>
              </div>
            ` : ''}
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h2 style="color:var(--ap-navy);font-weight:900;margin-bottom:10px;">مخطط أسبوعي مقترح لشعبة تسيير واقتصاد</h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>اليوم</th><th>المادة / الأولوية</th><th>الهدف العملي</th></tr></thead>
            <tbody>
              ${state.weeklyPlan.map((row, idx) => `
                <tr>
                  <td><strong>${escapeHtml(row.day)}</strong></td>
                  <td><input class="input" style="padding:5px 8px;font-size:.84rem;" data-ps="${idx}" value="${escapeHtml(row.slot)}" /></td>
                  <td><input class="input" style="padding:5px 8px;font-size:.84rem;" data-pf="${idx}" value="${escapeHtml(row.focus)}" /></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

export function bindWellness(root, { rerender, toast }) {
  root.querySelectorAll('[data-timer-preset]').forEach(b => b.addEventListener('click', () => {
    clearInterval(timerInterval); timerRunning = false;
    timerPreset = Number(b.getAttribute('data-timer-preset')); timerSeconds = timerPreset * 60; rerender();
  }));
  root.querySelector('#pomo-toggle')?.addEventListener('click', () => {
    if (timerRunning) { clearInterval(timerInterval); timerRunning = false; rerender(); }
    else {
      timerRunning = true;
      timerInterval = setInterval(() => {
        timerSeconds -= 1;
        const d = document.querySelector('#pomo-display');
        if (d) d.textContent = fmt(Math.max(0, timerSeconds));
        if (timerSeconds <= 0) {
          clearInterval(timerInterval); timerRunning = false; timerSeconds = timerPreset * 60;
          if (timerPreset >= 20) { state.pomodoroSessions += 1; state.xp += 20; saveState(); toast('انتهت جلسة التركيز (+20 XP)'); }
          rerender();
        }
      }, 1000);
      rerender();
    }
  });
  root.querySelector('#pomo-reset')?.addEventListener('click', () => { clearInterval(timerInterval); timerRunning = false; timerSeconds = timerPreset * 60; rerender(); });

  const step = () => {
    const c = document.querySelector('#breath-circle'); if (!breathRunning || !c) return;
    breathPhase = 'inhale'; c.className = 'breath-orb inhale'; c.textContent = 'شهيق 4ث';
    breathTimer = setTimeout(() => {
      if (!breathRunning) return;
      breathPhase = 'exhale'; const c2 = document.querySelector('#breath-circle');
      if (c2) { c2.className = 'breath-orb exhale'; c2.textContent = 'زفير 6ث'; }
      breathTimer = setTimeout(step, 6000);
    }, 4000);
  };
  root.querySelector('#breath-toggle')?.addEventListener('click', () => {
    breathRunning = !breathRunning;
    if (breathRunning) { root.querySelector('#breath-toggle').textContent = 'إيقاف'; step(); }
    else { clearTimeout(breathTimer); breathPhase = 'idle'; rerender(); }
  });
  root.querySelectorAll('[data-corner]').forEach(b => b.addEventListener('click', () => { toggleStudyCorner(b.getAttribute('data-corner')); rerender(); }));
  root.querySelectorAll('[data-ps]').forEach(i => i.addEventListener('change', (e) => { state.weeklyPlan[Number(i.dataset.ps)].slot = e.target.value; saveState(); toast('تم حفظ المخطط'); }));
  root.querySelectorAll('[data-pf]').forEach(i => i.addEventListener('change', (e) => { state.weeklyPlan[Number(i.dataset.pf)].focus = e.target.value; saveState(); toast('تم حفظ المخطط'); }));
}
