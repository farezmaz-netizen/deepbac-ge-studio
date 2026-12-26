/* =====================================================================
   حاسبة المعدل الرسمية (القرار 186) + الحاسبة المالية + النسخ الاحتياطي
   مصمّمة بنفس هوية DeepBac
   ===================================================================== */

import { SUBJECTS } from '../data/curriculum.js';
import { state, saveState, exportBackupJson, importBackupJson, resetAllData, escapeHtml } from '../state.js';
import { ICONS } from '../icons.js';

let activeToolTab = 'gpa';

const truncate2 = (n) => Math.floor((n + 1e-12) * 100) / 100;
const getMention = (a) => a >= 18 ? ['ممتاز', 'badge-green'] : a >= 16 ? ['جيد جداً', 'badge-green'] : a >= 14 ? ['جيد', 'badge-cyan'] : a >= 12 ? ['قريب من الجيد', 'badge-amber'] : a >= 10 ? ['مقبول', 'badge-amber'] : ['أقل من المعدل', 'badge-rose'];

function computeGpa() {
  const m = state.marks;
  let pts = 0, ent = 0, tot = 0, rem = 0;
  for (const s of SUBJECTS) {
    tot += s.coefficient;
    const raw = m[s.key];
    if (raw !== '' && raw != null && !Number.isNaN(Number(raw))) {
      pts += Math.min(20, Math.max(0, Number(raw))) * s.coefficient;
      ent += s.coefficient;
    } else rem += s.coefficient;
  }
  if (!m.peExempt) {
    tot += 1;
    if (m.pe !== '' && !Number.isNaN(Number(m.pe))) { pts += Math.min(20, Math.max(0, Number(m.pe))); ent += 1; }
    else rem += 1;
  }
  let bonus = 0;
  if (m.tamazightEnabled && m.tamazight !== '' && !Number.isNaN(Number(m.tamazight))) {
    const tv = Math.min(20, Math.max(0, Number(m.tamazight)));
    if (tv > 10) bonus = (tv - 10) * 2;
    pts += bonus;
  }
  const avg = ent > 0 ? truncate2(pts / ent) : null;
  const target = Number(state.targetAvg);
  const need = !Number.isNaN(target) && target > 0 && rem > 0 ? ((target * tot) - pts) / rem : null;
  return { pts, ent, tot, rem, bonus, avg, need };
}

export function renderTools() {
  const res = computeGpa();
  const mention = res.avg !== null ? getMention(res.avg) : null;

  return `
    <div class="db-container">
      <div class="vl-intro" style="padding-top:8px;">
        <h1>حاسبة المعدل والأدوات</h1>
        <p>معاملات بكالوريا 2027 الرسمية لشعبة تسيير واقتصاد (مجموع المعاملات 34 / 33 للمعفى)، بالإضافة إلى حاسبات مالية جاهزة.</p>
        <div class="vl-switch-wrap">
          <div class="vl-switch">
            <button class="vl-switch-btn ${activeToolTab === 'gpa' ? 'is-on' : ''}" data-tool-tab="gpa">حاسبة المعدل (34)</button>
            <button class="vl-switch-btn ${activeToolTab === 'finance' ? 'is-on' : ''}" data-tool-tab="finance">الحاسبة المالية و TVA</button>
            <button class="vl-switch-btn ${activeToolTab === 'backup' ? 'is-on' : ''}" data-tool-tab="backup">نسخ احتياطي</button>
          </div>
        </div>
      </div>

      ${activeToolTab === 'gpa' ? `
        <div style="display:grid;grid-template-columns:minmax(0,1.6fr) minmax(280px,1fr);gap:20px;align-items:start;" class="gpa-grid">
          <div class="card">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
              <h2 style="font-size:1.1rem;font-weight:800;color:var(--ap-navy);">نقاط المواد (من 20)</h2>
              <button class="btn btn-secondary btn-sm" id="clear-marks-btn">مسح النقاط</button>
            </div>
            <div class="calc-row" style="font-size:.76rem;color:var(--lp-muted);font-weight:800;">
              <span>المادة</span><span style="text-align:center;">المعامل</span><span style="text-align:center;">النقطة</span><span class="calc-pts" style="text-align:center;">المجموع</span>
            </div>
            ${[...SUBJECTS].sort((a, b) => b.coefficient - a.coefficient).map(s => {
              const val = state.marks[s.key];
              const pts = val !== '' && !Number.isNaN(Number(val)) ? (Math.min(20, Math.max(0, Number(val))) * s.coefficient).toFixed(2) : '—';
              return `
                <div class="calc-row">
                  <span style="font-weight:700;">${escapeHtml(s.name)}</span>
                  <span style="text-align:center;"><span class="badge badge-amber">×${s.coefficient}</span></span>
                  <input class="input tabular" style="text-align:center;padding:5px 8px;" type="number" min="0" max="20" step="0.25" data-mark-key="${s.key}" value="${escapeHtml(val)}" placeholder="0–20" />
                  <span class="calc-pts tabular" style="text-align:center;color:var(--lp-muted);">${pts}</span>
                </div>
              `;
            }).join('')}
            <div class="calc-row">
              <label style="display:flex;align-items:center;gap:8px;font-weight:700;">
                التربية البدنية
                <span style="font-size:.74rem;font-weight:600;color:var(--lp-muted);"><input type="checkbox" id="pe-exempt-chk" ${state.marks.peExempt ? 'checked' : ''}/> معفى</span>
              </label>
              <span style="text-align:center;"><span class="badge">×1</span></span>
              <input class="input tabular" style="text-align:center;padding:5px 8px;" type="number" min="0" max="20" step="0.25" data-mark-key="pe" value="${escapeHtml(state.marks.pe)}" ${state.marks.peExempt ? 'disabled' : ''} placeholder="0–20" />
              <span class="calc-pts tabular" style="text-align:center;color:var(--lp-muted);">${state.marks.peExempt ? 'معفى' : (state.marks.pe !== '' ? Number(state.marks.pe).toFixed(2) : '—')}</span>
            </div>
            <div class="calc-row">
              <label style="display:flex;align-items:center;gap:8px;font-weight:700;">
                الأمازيغية (فوق 10 فقط)
                <span style="font-size:.74rem;font-weight:600;color:var(--lp-muted);"><input type="checkbox" id="tam-enabled-chk" ${state.marks.tamazightEnabled ? 'checked' : ''}/> مسجل</span>
              </label>
              <span style="text-align:center;"><span class="badge badge-cyan">×2+</span></span>
              <input class="input tabular" style="text-align:center;padding:5px 8px;" type="number" min="0" max="20" step="0.25" data-mark-key="tamazight" value="${escapeHtml(state.marks.tamazight)}" ${!state.marks.tamazightEnabled ? 'disabled' : ''} placeholder="0–20" />
              <span class="calc-pts tabular" style="text-align:center;color:#0891b2;">+${res.bonus.toFixed(2)}</span>
            </div>
          </div>

          <aside style="display:flex;flex-direction:column;gap:16px;">
            <div class="lp-show" style="text-align:center;align-items:center;">
              <span style="font-size:.82rem;opacity:.85;">المعدل المقتطع (دون تقريب)</span>
              <div class="ltr-num tabular" style="font-size:2.9rem;font-weight:900;line-height:1.1;">${res.avg !== null ? res.avg.toFixed(2) : '—'}<span style="font-size:1.1rem;opacity:.75;"> / 20</span></div>
              ${mention ? `<span class="badge ${mention[1]}">${mention[0]}</span>` : ''}
              <div style="font-size:.82rem;opacity:.86;">المجموع: <strong class="tabular">${res.pts.toFixed(2)}</strong> · المعاملات: <strong class="ltr-num">${res.ent} / ${res.tot}</strong></div>
            </div>

            <div class="card">
              <h3 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">محاكي الهدف</h3>
              <label style="display:flex;align-items:center;gap:10px;font-size:.88rem;margin-bottom:10px;">
                المعدل المستهدف:
                <input id="target-avg-input" class="input tabular" style="width:90px;text-align:center;" type="number" min="10" max="20" step="0.5" value="${escapeHtml(state.targetAvg)}" />
              </label>
              <p style="font-size:.88rem;color:var(--lp-muted);line-height:1.65;">
                ${res.rem > 0 && res.need !== null
                  ? `تحتاج إلى معدل <strong class="ltr-num" style="color:var(--ap-navy);">${Math.max(0, res.need).toFixed(2)} / 20</strong> في المواد المتبقية (${res.rem} معاملاً).`
                  : 'اترك بعض المواد فارغة لحساب النقطة المطلوبة فيها.'}
              </p>
            </div>
          </aside>
        </div>
      ` : ''}

      ${activeToolTab === 'finance' ? `
        <div class="grid-2">
          <div class="card">
            <h3 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">حاسبة TVA (19% / 9%)</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
              <input id="fin-tva-amount" class="input tabular" style="flex:1;min-width:110px;" type="number" value="1190" />
              <select id="fin-tva-rate" class="select" style="width:auto;"><option value="0.19">19%</option><option value="0.09">9%</option></select>
              <select id="fin-tva-dir" class="select" style="width:auto;"><option value="from_ttc">TTC ← HT</option><option value="from_ht">HT ← TTC</option></select>
            </div>
            <div id="fin-tva-out" style="background:#f1f7f6;border-radius:12px;padding:12px;font-size:.9rem;line-height:1.85;"></div>
          </div>
          <div class="card">
            <h3 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">عتبة المردودية (SR)</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
              <input id="fin-cf" class="input tabular" type="number" value="200000" placeholder="CF (دج)" />
              <input id="fin-tmcv" class="input tabular" type="number" value="40" placeholder="TMCV %" />
            </div>
            <div id="fin-sr-out" style="background:#f1f7f6;border-radius:12px;padding:12px;font-size:.9rem;line-height:1.85;"></div>
          </div>
          <div class="card">
            <h3 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">نسبة التطوّر ومعامل الضرب CM</h3>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
              <input id="fin-v0" class="input tabular" type="number" value="200" placeholder="V0" />
              <input id="fin-v1" class="input tabular" type="number" value="230" placeholder="V1" />
            </div>
            <div id="fin-evo-out" style="background:#f1f7f6;border-radius:12px;padding:12px;font-size:.9rem;line-height:1.85;"></div>
          </div>
          <div class="card">
            <h3 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">الفائدة المركبة Cn = C0(1+i)ⁿ</h3>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;">
              <input id="fin-c0" class="input tabular" type="number" value="100000" />
              <input id="fin-rate" class="input tabular" type="number" value="8" />
              <input id="fin-n" class="input tabular" type="number" value="5" />
            </div>
            <div id="fin-comp-out" style="background:#f1f7f6;border-radius:12px;padding:12px;font-size:.9rem;line-height:1.85;"></div>
          </div>
        </div>
      ` : ''}

      ${activeToolTab === 'backup' ? `
        <div class="card" style="max-width:640px;margin-inline:auto;">
          <h2 style="color:var(--ap-navy);font-weight:800;margin-bottom:8px;">إدارة النسخ الاحتياطي المحلي</h2>
          <p style="font-size:.9rem;color:var(--lp-muted);margin-bottom:16px;">احفظ تقدّمك وملاحظاتك وعلاماتك في ملف JSON لنقله إلى جهاز آخر أو استعادته لاحقاً.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px;">
            <button class="btn btn-primary" id="export-backup-btn">${ICONS.download} تصدير نسخة احتياطية</button>
            <label class="btn btn-secondary" style="cursor:pointer;">${ICONS.upload} استيراد نسخة<input type="file" id="import-backup-input" accept="application/json" style="display:none;" /></label>
          </div>
          <button class="btn btn-sm" style="background:#fee2e2;color:#991b1b;" id="reset-all-btn">${ICONS.trash} إعادة تعيين البيانات</button>
        </div>
      ` : ''}
    </div>
    <style>@media(max-width:900px){.gpa-grid{grid-template-columns:minmax(0,1fr)!important;}}</style>
  `;
}

export function bindTools(root, { rerender, toast }) {
  root.querySelectorAll('[data-tool-tab]').forEach(b => b.addEventListener('click', () => { activeToolTab = b.getAttribute('data-tool-tab'); rerender(); }));
  root.querySelectorAll('[data-mark-key]').forEach(i => i.addEventListener('change', (e) => { state.marks[i.getAttribute('data-mark-key')] = e.target.value; saveState(); rerender(); }));
  root.querySelector('#pe-exempt-chk')?.addEventListener('change', (e) => { state.marks.peExempt = e.target.checked; saveState(); rerender(); });
  root.querySelector('#tam-enabled-chk')?.addEventListener('change', (e) => { state.marks.tamazightEnabled = e.target.checked; saveState(); rerender(); });
  root.querySelector('#target-avg-input')?.addEventListener('change', (e) => { state.targetAvg = e.target.value; saveState(); rerender(); });
  root.querySelector('#clear-marks-btn')?.addEventListener('click', () => {
    SUBJECTS.forEach(s => { state.marks[s.key] = ''; });
    state.marks.pe = ''; state.marks.tamazight = '';
    saveState(); toast('تم مسح النقاط'); rerender();
  });

  if (activeToolTab === 'finance') {
    const upd = () => {
      const a = Number(root.querySelector('#fin-tva-amount').value || 0), r = Number(root.querySelector('#fin-tva-rate').value), d = root.querySelector('#fin-tva-dir').value;
      const ht = d === 'from_ttc' ? a / (1 + r) : a;
      root.querySelector('#fin-tva-out').innerHTML = `<span class="ltr-num">HT</span>: <strong>${ht.toFixed(2)} دج</strong> · <span class="ltr-num">TVA</span>: <strong>${(ht * r).toFixed(2)} دج</strong> · <span class="ltr-num">TTC</span>: <strong style="color:#0f766e;">${(ht * (1 + r)).toFixed(2)} دج</strong>`;
      const cf = Number(root.querySelector('#fin-cf').value || 0), tm = Number(root.querySelector('#fin-tmcv').value || 0) / 100;
      root.querySelector('#fin-sr-out').innerHTML = tm > 0 ? `SR = <strong style="color:#0f766e;">${(cf / tm).toFixed(2)} دج</strong>` : 'أدخل نسبة > 0';
      const v0 = Number(root.querySelector('#fin-v0').value || 0), v1 = Number(root.querySelector('#fin-v1').value || 0);
      root.querySelector('#fin-evo-out').innerHTML = v0 ? `CM = <strong>${(v1 / v0).toFixed(4)}</strong> · نسبة التطوّر = <strong>${(((v1 - v0) / v0) * 100).toFixed(2)}%</strong>` : 'أدخل V0 غير معدوم';
      const c0 = Number(root.querySelector('#fin-c0').value || 0), i = Number(root.querySelector('#fin-rate').value || 0) / 100, n = Number(root.querySelector('#fin-n').value || 1);
      const cn = c0 * Math.pow(1 + i, n);
      root.querySelector('#fin-comp-out').innerHTML = `Cn = <strong style="color:#0f766e;">${cn.toFixed(2)} دج</strong> · الفائدة = <strong>${(cn - c0).toFixed(2)} دج</strong>`;
    };
    ['#fin-tva-amount','#fin-tva-rate','#fin-tva-dir','#fin-cf','#fin-tmcv','#fin-v0','#fin-v1','#fin-c0','#fin-rate','#fin-n'].forEach(s => root.querySelector(s)?.addEventListener('input', upd));
    upd();
  }

  root.querySelector('#export-backup-btn')?.addEventListener('click', () => {
    const blob = new Blob([exportBackupJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'deepbac-ge-backup.json'; a.click(); URL.revokeObjectURL(url);
    toast('تم تصدير النسخة الاحتياطية');
  });
  root.querySelector('#import-backup-input')?.addEventListener('change', (e) => {
    const f = e.target.files?.[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => { try { importBackupJson(String(rd.result)); toast('تم استيراد البيانات'); rerender(); } catch { toast('ملف غير صالح'); } };
    rd.readAsText(f);
  });
  root.querySelector('#reset-all-btn')?.addEventListener('click', () => {
    if (confirm('حذف جميع البيانات المحلية؟')) { resetAllData(); toast('تمت إعادة التعيين'); rerender(); }
  });
}
