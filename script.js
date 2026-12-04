const root = document.documentElement;
root.classList.add('js-ready');
const navToggle = document.querySelector('[data-nav-toggle]');
const navMenu = document.querySelector('[data-nav-menu]');
const navLinks = [...document.querySelectorAll('.nav-menu a[href^="#"]')];
const sections = [...document.querySelectorAll('main > section[id]')];
const motionToggle = document.querySelector('[data-motion-toggle]');
const motionSymbol = document.querySelector('[data-motion-symbol]');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const closeNavigation = (restoreFocus = false) => {
  const wasOpen = navToggle?.getAttribute('aria-expanded') === 'true';
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open navigation');
  navMenu?.classList.remove('open');
  if (restoreFocus && wasOpen) navToggle?.focus();
};
navToggle?.addEventListener('click', () => {
  if (navToggle.getAttribute('aria-expanded') === 'true') return closeNavigation();
  navToggle.setAttribute('aria-expanded', 'true');
  navToggle.setAttribute('aria-label', 'Close navigation');
  navMenu?.classList.add('open');
  navMenu?.querySelector('a')?.focus();
});
navLinks.forEach((link) => link.addEventListener('click', () => closeNavigation()));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNavigation(true);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeNavigation();
}, { passive: true });

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        const active = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-20% 0px -60% 0px', threshold: 0 });
  sections.forEach((section) => sectionObserver.observe(section));
}

let returningFromCase = false;
const dialogOpeners = new WeakMap();
const caseDialogs = [...document.querySelectorAll('.case-study-dialog')];
const caseFromHash = () => caseDialogs.find((dialog) => `#${dialog.id}` === window.location.hash);
const openCaseStudy = (dialog, opener) => {
  if (dialog.open) return;
  caseDialogs.forEach((other) => { if (other.open) other.close(); });
  closeNavigation();
  if (opener) dialogOpeners.set(dialog, opener);
  root.classList.add('dialog-open');
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.dialog-close')?.focus();
};
const syncCaseStudy = () => {
  returningFromCase = false;
  const target = caseFromHash();
  caseDialogs.forEach((dialog) => { if (dialog.open && dialog !== target) dialog.close(); });
  if (target) openCaseStudy(target);
};
document.querySelectorAll('[data-case-study-open]').forEach((button) => {
  button.addEventListener('click', (event) => {
    const dialog = document.getElementById(button.dataset.caseStudyOpen);
    if (!(dialog instanceof HTMLDialogElement) || dialog.open) return;
    // Keep normal link actions such as opening a new tab available.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({ portfolioCase: dialog.id, returnHash: location.hash }, '', `#${dialog.id}`);
    openCaseStudy(dialog, button);
  });
});
// Keep the modal open until the URL changes. A rapid second click must not
// create a new history entry while the previous case is still going back.
function dismissCase(dialog) {
  if (returningFromCase) return;
  if (history.state?.portfolioCase === dialog.id) {
    returningFromCase = true;
    history.back();
  } else {
    history.replaceState(null, '', '#projects');
    syncCaseStudy();
    document.getElementById('projects')?.scrollIntoView();
  }
}
caseDialogs.forEach((dialog) => {
  dialog.querySelector('form[method="dialog"]').addEventListener('submit', (event) => {
    event.preventDefault();
    dismissCase(dialog);
  });
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    dismissCase(dialog);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dismissCase(dialog);
  });
  dialog.addEventListener('close', () => {
    if (caseDialogs.some((other) => other.open)) return;
    root.classList.remove('dialog-open');
    const opener = dialogOpeners.get(dialog) || document.querySelector(`.project-case-study[data-case-study-open="${dialog.id}"]`);
    opener?.focus({ preventScroll: true });
  });
});
window.addEventListener('popstate', syncCaseStudy);
window.addEventListener('hashchange', syncCaseStudy);
syncCaseStudy();

const systemMap = document.getElementById('system-map');
const revealMapFromLink = () => {
  if (systemMap && location.hash === '#system-map') systemMap.open = true;
};
window.addEventListener('hashchange', revealMapFromLink);
revealMapFromLink();

let motionPaused = false;
try { motionPaused = localStorage.getItem('araxis-motion') === 'paused'; } catch {}
function applyMotionPreference() {
  const paused = motionPaused || reducedMotion.matches;
  root.dataset.motion = paused ? 'paused' : 'running';
  motionToggle.hidden = false;
  motionToggle.disabled = reducedMotion.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.setAttribute('aria-label', reducedMotion.matches ? 'Animations reduced by system setting' : paused ? 'Resume animations' : 'Pause animations');
  motionSymbol.textContent = paused ? '▷' : 'Ⅱ';
}
motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  try { localStorage.setItem('araxis-motion', motionPaused ? 'paused' : 'running'); } catch {}
  applyMotionPreference();
});
reducedMotion.addEventListener('change', applyMotionPreference);
applyMotionPreference();

const preview = document.querySelector('.roam-preview');
const previewControls = preview.querySelector('.preview-controls');
const screenButtons = [...previewControls.querySelectorAll('button[aria-controls]')];
function selectScreen(selected) {
  for (const button of screenButtons) {
    const active = button === selected;
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
    button.setAttribute('aria-pressed', String(active));
  }
}
for (const button of screenButtons) {
  button.addEventListener('click', () => selectScreen(button));
}
selectScreen(screenButtons[0]);
preview.dataset.interactive = '';
previewControls.hidden = false;

document.querySelector('[data-year]').textContent = String(new Date().getFullYear());
