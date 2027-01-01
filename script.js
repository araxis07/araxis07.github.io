const root = document.documentElement;
root.classList.add('js-ready');
const navToggle = document.querySelector('[data-nav-toggle]');
const navMenu = document.querySelector('[data-nav-menu]');
const navLinks = [...document.querySelectorAll('.nav-menu a')];
const sections = [...document.querySelectorAll('.hero, .section, .contact-section')];
const motionToggle = document.querySelector('[data-motion-toggle]');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

navToggle.hidden = false;
const closeNavigation = (restoreFocus = false) => {
  const wasOpen = navToggle?.getAttribute('aria-expanded') === 'true';
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open navigation');
  navMenu?.classList.remove('open');
  if (restoreFocus && wasOpen) navToggle?.focus();
};
navToggle?.addEventListener('click', () => {
  if (navToggle.getAttribute('aria-expanded') === 'true') return closeNavigation();
  closeWorldMenu();
  navToggle.setAttribute('aria-expanded', 'true');
  navToggle.setAttribute('aria-label', 'Close navigation');
  navMenu?.classList.add('open');
  navMenu?.querySelector('a')?.focus();
});
navLinks.forEach((link) => link.addEventListener('click', () => closeNavigation()));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeNavigation(true);
    closeWorldMenu(true);
    if (root.classList.contains('scenic')) setScenic(false);
  }
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 760) closeNavigation();
}, { passive: true });

// A heading entering the reading area wins. At the page end the shorter
// Contact section cannot reach the top, so explicitly select it there.
let navFrame = 0;
function queueNavigation() {
  if (navFrame) return;
  navFrame = requestAnimationFrame(() => {
    navFrame = 0;
    const last = scrollY + innerHeight >= root.scrollHeight - 3;
    const line = document.querySelector('.site-header').offsetHeight + 80;
    const chosen = last ? sections.at(-1) : sections.filter(el => el.getBoundingClientRect().top <= line).at(-1);
    for (const link of navLinks) {
      const section = ['skills','education'].includes(chosen?.id) ? 'about' : chosen?.id;
      const active = link.hash === '#' + section;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  });
}
window.addEventListener('scroll', queueNavigation, {passive:true});
window.addEventListener('resize', queueNavigation);
new ResizeObserver(queueNavigation).observe(document.body);
queueNavigation();

let returningFromCase = false;
const dialogOpeners = new WeakMap();
const caseDialogs = [...document.querySelectorAll('.case-study-dialog')];
const caseFromHash = () => {
  if (!location.hash) return null;
  const anchor = document.getElementById(location.hash.slice(1));
  return anchor?.closest('.case-study-dialog');
};
const openCaseStudy = (dialog, opener) => {
  if (dialog.open) return;
  caseDialogs.forEach((other) => { if (other.open) other.close(); });
  closeNavigation();
  if (opener) dialogOpeners.set(dialog, opener);
  else dialogOpeners.delete(dialog);
  root.classList.add('dialog-open');
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector('.dialog-close')?.focus();
};
const syncCaseStudy = () => {
  returningFromCase = false;
  const target = caseFromHash();
  caseDialogs.forEach((dialog) => { if (dialog.open && dialog !== target) dialog.close(); });
  if (target) {
    openCaseStudy(target);
    if (location.hash.slice(1) !== target.id) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center'});
    }
  }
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
    const matching = document.querySelector('.project-case-study[data-case-study-open="' + dialog.id + '"]');
    matching?.closest('article')?.scrollIntoView({block:'center'});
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

// Expand before the browser follows an anchor, including repeated visits
// to the same URL after a panel has been collapsed.
for (const id of ['system-map', 'telemetry']) {
  const panel = document.getElementById(id);
  const trigger = document.querySelector('a[href="#' + id + '"]');
  const summary = panel.querySelector('summary');
  const reveal = () => {
    if (location.hash === '#' + id) panel.open = true;
  };
  trigger.addEventListener('click', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    panel.open = true;
    if (location.hash === trigger.hash) {
      event.preventDefault();
      panel.scrollIntoView();
    }
    summary.focus({preventScroll:true});
  });
  summary.addEventListener('click', event => {
    if (event.defaultPrevented || !panel.open) return;
    // Avoid reopening a dismissed panel on return from a case study.
    if (location.hash === trigger.hash) {
      history.replaceState(null, '', id === 'system-map' ? '#projects' : '#about');
    }
    // The map summary is hidden while collapsed.
    if (id === 'system-map') trigger.focus();
  });
  window.addEventListener('hashchange', reveal);
  reveal();
}

let motionPaused = false;
try { motionPaused = localStorage.getItem('araxis-motion') === 'paused'; } catch {}
function applyMotionPreference() {
  const paused = motionPaused || reducedMotion.matches;
  root.dataset.motion = paused ? 'paused' : 'running';
  motionToggle.hidden = reducedMotion.matches;
  motionToggle.disabled = reducedMotion.matches;
  motionToggle.setAttribute('aria-pressed', String(paused));
  motionToggle.setAttribute('aria-label', reducedMotion.matches ? 'Animations reduced by system setting' : paused ? 'Resume animations' : 'Pause animations');
  motionToggle.title = motionToggle.getAttribute('aria-label');
  document.dispatchEvent(new Event('motionchange'));
}
motionToggle.addEventListener('click', () => {
  motionPaused = !motionPaused;
  try { localStorage.setItem('araxis-motion', motionPaused ? 'paused' : 'running'); } catch {}
  applyMotionPreference();
});
reducedMotion.addEventListener('change', applyMotionPreference);
applyMotionPreference();

document.querySelector('[data-year]').textContent = String(new Date().getFullYear());

// World controls live in one compact popover. Content uses a single layout,
// including visits through the previous ?view=... links.
const worlds = document.getElementById('worlds');
const worldToggle = document.querySelector('.world-toggle');
const worldButtons = [...worlds.querySelectorAll('[data-realm]')];
const sceneTools = document.querySelector('.scene-tools');
const header = document.querySelector('.site-header');
const exitScene = document.querySelector('.leave-scene');
const projects = [...document.querySelectorAll('.project-card')];
const lightToggle = document.querySelector('.light-toggle');
sceneTools.hidden = false;

function closeWorldMenu(restoreFocus = false) {
  if (worlds.hidden) return;
  worldToggle.setAttribute('aria-expanded', 'false');
  worlds.hidden = true;
  if (restoreFocus) worldToggle.focus({ preventScroll: true });
}
worldToggle.addEventListener('click', () => {
  closeNavigation();
  if (!worlds.hidden) return closeWorldMenu();
  worlds.hidden = false;
  worldToggle.setAttribute('aria-expanded', 'true');
  worlds.querySelector('[data-realm][aria-pressed="true"]').focus({ preventScroll: true });
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target) || event.target.closest('.brand')) closeNavigation();
  if (!sceneTools.contains(event.target)) closeWorldMenu();
});
document.addEventListener('focusin', event => {
  if (!sceneTools.contains(event.target)) closeWorldMenu();
  if (!header.contains(event.target)) closeNavigation();
});
function selectWorld(selected) {
  const name = selected.dataset.realm;
  const changed = root.dataset.world !== name;
  root.dataset.world = name;
  lightToggle.hidden = name !== 'overworld';
  for (const button of worldButtons) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  worldToggle.querySelector('span').textContent = selected.textContent;
  worldToggle.setAttribute('aria-label', 'Change world, current world ' + selected.textContent);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--page').trim();
  closeWorldMenu(true);
  if (changed) {
    try { localStorage.setItem('araxis-world', name); } catch {}
    document.dispatchEvent(new Event('worldchange'));
  }
}
for (const button of worldButtons) button.addEventListener('click', () => selectWorld(button));
selectWorld(worldButtons.find(button => button.dataset.realm === root.dataset.world));

function setScenic(enabled) {
  closeWorldMenu();
  root.classList.toggle('scenic', enabled);
  for (const selector of ['.site-header','.intro','.chapters','.contact-section','.skip-link']) {
    document.querySelector(selector).inert = enabled;
  }
  exitScene.hidden = !enabled;
  (enabled ? exitScene : worldToggle).focus({ preventScroll: true });
}
document.querySelector('.scenic-toggle').addEventListener('click', () => setScenic(true));
exitScene.addEventListener('click', () => setScenic(false));
window.addEventListener('hashchange', () => {
  if (root.classList.contains('scenic')) setScenic(false);
});

function sky(night) {
  root.dataset.sky = night ? 'night' : 'day';
  lightToggle.setAttribute('aria-pressed', String(night));
  document.dispatchEvent(new Event('skychange'));
}
lightToggle.onclick = () => {
  sky(root.dataset.sky !== 'night');
  try { localStorage.setItem('araxis-sky',root.dataset.sky); } catch {}
  closeWorldMenu(true);
};
sky(root.dataset.sky === 'night');

for (const button of document.querySelectorAll('.print-action')) {
  button.hidden = false;
  button.onclick = () => window.print();
}
// Build a compact print document from the project index and its full case descriptions.
function preparePrint() {
  document.querySelector('.print-sheet')?.remove();
  const add = (parent,tag,text='') => {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const values = (parent,selector) => [...parent.querySelectorAll(selector)].map(e=>e.textContent.trim());
  const copy = (parent,selector) => parent.querySelector(selector).textContent.trim();
  const sheet = add(document.body,'div');
  sheet.className = 'print-sheet';
  sheet.hidden = true;
  const bio = add(sheet,'article');
  const hero = add(bio,'header');
  add(hero,'h1',copy(document,'.brand span'));
  add(hero,'strong','Full-stack developer · Thailand');
  const contact = add(hero,'p');
  for(const link of document.querySelectorAll('.contact-actions a')) {
    if (contact.childNodes.length) contact.append('  /  ');
    add(contact,'a',link.textContent.trim()).href = link.href;
  }
  add(bio,'h2','Profile');
  add(bio,'p',copy(document,'.hero-lead')+' '+copy(document,'.availability')+'.');
  add(bio,'h2','Experience');
  for(const entry of document.querySelectorAll('.timeline-item')) {
    const row = add(bio,'section');
    add(row,'h3',values(entry,'.timeline-body h3, .timeline-body p').join(' · '));
    add(row,'small',copy(entry,'.timeline-meta span'));
    add(row,'p',values(entry,'li').join(' '));
  }
  add(bio,'h2','Technical skills');
  for (const item of document.querySelectorAll('.skill-group')) {
    const row = add(bio,'p');
    add(row,'strong',copy(item,'h3')+'  /  ');
    row.append(values(item,'p').join(' · '));
  }
  add(bio,'h2','Education & languages');
  for (const entry of document.querySelectorAll('.education-card')) add(bio,'p',values(entry,'.education-year,h3,p,.education-note strong,.education-note span').join(' · '));
  add(bio,'p',[...document.querySelectorAll('.language-row')].map(el=>values(el,'span,strong').join(' — ')).join('   /   '));
  add(bio,'h2','Selected credentials');
  add(bio,'strong','Saylor University · December 2026');
  for (const link of document.querySelectorAll('.course-certificates a')) {
    add(add(bio,'p'),'a',link.textContent.trim()).href=link.href;
  }
  const work = add(sheet,'article');
  const top = add(work,'header');
  add(top,'h1','Selected projects');
  add(top,'a','Pavornprat Mokarat · araxis07.github.io').href='https://araxis07.github.io/';
  for(const card of projects) {
    const row = add(work,'section');
    const detail = document.getElementById(card.querySelector('.project-case-study').dataset.caseStudyOpen);
    const line = add(row,'h2');
    add(line,'a',copy(card,'h3')).href='https://araxis07.github.io/'+card.querySelector('.project-case-study').hash;
    add(row,'p',copy(detail,'.project-overview'));
    add(row,'small',values(detail,'.tags span').join(' · ')+'   /   ');
    add(row,'a','Source').href=card.querySelector('.project-source').href;
    add(row,'small','   /   '+copy(detail,'.project-statusline'));
  }
}
window.addEventListener('beforeprint',preparePrint);
window.addEventListener('afterprint',()=>document.querySelector('.print-sheet')?.remove());
