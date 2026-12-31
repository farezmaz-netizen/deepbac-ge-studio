/* =====================================================================
   DeepBac — شعبة تسيير واقتصاد | التطبيق الرئيسي (الإصدار 10.0)
   يشمل: المساعد الذكي · المراجعة الذكية · الدروس · التمارين 1:1 · البكالوريات
   ===================================================================== */

import { state } from './state.js';
import { renderDashboard, bindDashboard } from './views/dashboard.js?v=10.0';
import { renderSubjectsList, bindSubjectsList, renderSubjectDetail, bindSubjectDetail } from './views/subjects.js?v=10.0';
import { renderExercises, bindExercises, setExercisesTab } from './views/exercises.js?v=10.0';
import { renderExams, bindExams } from './views/exams.js?v=10.0';
import { renderAssistant, bindAssistant, setAssistantContext } from './views/assistant.js?v=10.0';
import { renderSmartReview, bindSmartReview, setSmartReviewLesson } from './views/smart-review.js?v=10.0';
import { renderLibrary, bindLibrary } from './views/library.js?v=10.0';
import { renderMemory, bindMemory, setMemoryTab, stopMemoryTimers } from './views/memory.js?v=10.0';
import { renderTools, bindTools } from './views/tools.js?v=10.0';
import { renderWellness, bindWellness } from './views/wellness.js?v=10.0';
import { renderTutor, bindTutor, setTutorTab, setTutorSubject } from './views/tutor.js?v=10.0';

const TOP_NAV = [
  { route: 'home', label: 'الرئيسية' },
  { route: 'assistant', match: 'assistant', label: 'المساعد' },
  { route: 'smart-review', match: 'smart-review', label: 'المراجعة' },
  { route: 'subjects', match: 'subjects', label: 'الدروس' },
  { route: 'exercises', match: 'exercises', label: 'التمارين' },
  { route: 'exams', match: 'exams', label: 'البكالوريات' },
  { route: 'tutor', match: 'tutor', label: 'الأستاذ' },
  { route: 'memory', match: 'memory', label: 'الذاكرة' },
  { route: 'library', match: 'library', label: 'ملفاتي' },
  { route: 'wellness', match: 'wellness', label: 'نصائح' }
];

let toastTimer = null;

function toast(msg) {
  const el = document.querySelector('#app-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-show'), 2500);
}

function openModal(html, onBind) {
  const backdrop = document.querySelector('#modal-backdrop');
  const panel = document.querySelector('#modal-panel');
  panel.classList.remove('is-doc', 'is-pdf');
  panel.innerHTML = html;
  backdrop.classList.add('is-open');
  const close = () => {
    backdrop.classList.remove('is-open');
    panel.classList.remove('is-doc', 'is-pdf');
  };
  panel.querySelectorAll('[data-close-modal]').forEach(b => b.addEventListener('click', close));
  if (onBind) onBind(panel, close);
}

function getRoute() {
  const hash = (location.hash || '#home').replace(/^#\/?/, '');
  const [rawSection = 'home', param = '', param2 = ''] = hash.split('/');
  const section = rawSection === 'dashboard' ? 'home' : rawSection;
  return { section, param, param2 };
}

function navigate(path) {
  location.hash = `#${path}`;
  document.querySelector('#mobile-drawer')?.classList.remove('is-open');
}

function updateChrome(section, param) {
  const activeKey =
    section === 'subject' ? 'subjects' :
    section === 'exercises' && param === 'cards' ? 'exercises' :
    section;

  document.querySelectorAll('[data-nav-key]').forEach(el => {
    el.classList.toggle('is-active', el.getAttribute('data-nav-key') === activeKey);
  });

  const xpBtn = document.querySelector('#btn-nav-xp');
  if (xpBtn) xpBtn.textContent = `${state.xp} XP`;
}

function render() {
  const { section, param, param2 } = getRoute();
  const root = document.querySelector('#page-root');
  if (!root) return;

  if (section !== 'memory') stopMemoryTimers();

  if (section === 'exercises') {
    if (param === 'lesson' && param2) setExercisesTab('lesson', param2);
    else if (param === 'cards') setExercisesTab('cards');
    else if (param === 'quiz') setExercisesTab('quiz');
    else if (param === 'bank') setExercisesTab('bank');
  }
  if (section === 'tutor') {
    if (param) setTutorTab(param);
    if (param2) setTutorSubject(param2);
  }
  if (section === 'memory' && param) setMemoryTab(param);
  if (section === 'assistant' && param) setAssistantContext(param, param2 || null);
  if (section === 'smart-review' && param) setSmartReviewLesson(param);

  updateChrome(section, param);

  const ctx = { rerender: render, toast, openModal, navigate };

  switch (section) {
    case 'assistant':
      root.innerHTML = renderAssistant();
      bindAssistant(root, ctx);
      break;
    case 'smart-review':
      root.innerHTML = renderSmartReview();
      bindSmartReview(root, ctx);
      break;
    case 'tutor':
      root.innerHTML = renderTutor();
      bindTutor(root, ctx);
      break;
    case 'subjects':
      root.innerHTML = renderSubjectsList();
      bindSubjectsList(root, ctx);
      break;
    case 'subject':
      root.innerHTML = renderSubjectDetail(param || 'accounting');
      bindSubjectDetail(root, ctx);
      break;
    case 'exercises':
      root.innerHTML = renderExercises();
      bindExercises(root, ctx);
      break;
    case 'exams':
      root.innerHTML = renderExams();
      bindExams(root, ctx);
      break;
    case 'memory':
      root.innerHTML = renderMemory();
      bindMemory(root, ctx);
      break;
    case 'library':
      root.innerHTML = renderLibrary();
      bindLibrary(root, ctx);
      break;
    case 'tools':
      root.innerHTML = renderTools();
      bindTools(root, ctx);
      break;
    case 'wellness':
      root.innerHTML = renderWellness();
      bindWellness(root, ctx);
      break;
    default:
      root.innerHTML = renderDashboard(ctx);
      bindDashboard(root, ctx);
  }

  root.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', () => navigate(el.getAttribute('data-nav')));
  });
}

function initShell() {
  const desktopNav = document.querySelector('#desktop-nav');
  const mobileDrawer = document.querySelector('#mobile-drawer');
  const navHtml = TOP_NAV.map(item => `
    <button class="db-nav-link" data-nav-key="${item.match || item.route}" data-go="${item.route}">${item.label}</button>
  `).join('');

  if (desktopNav) desktopNav.innerHTML = navHtml;
  if (mobileDrawer) mobileDrawer.innerHTML = navHtml;

  document.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.getAttribute('data-go')));
  });

  document.querySelector('#menu-toggle-btn')?.addEventListener('click', () => {
    mobileDrawer?.classList.toggle('is-open');
  });

  document.querySelector('#modal-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') {
      e.target.classList.remove('is-open');
      document.querySelector('#modal-panel')?.classList.remove('is-doc', 'is-pdf');
    }
  });

  window.addEventListener('hashchange', () => {
    render();
    window.scrollTo({ top: 0, behavior: 'instant' });
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !sessionStorage.getItem('deepbac_sw_reloaded_v16')) {
        sessionStorage.setItem('deepbac_sw_reloaded_v16', '1');
        location.reload();
      }
    });
    navigator.serviceWorker.register('./sw.js?v=16').then(reg => reg.update()).catch(() => {});
  }

  render();
}

document.addEventListener('DOMContentLoaded', initShell);
