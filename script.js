const root = document.documentElement;
root.classList.add('js-ready');
const navToggle = document.querySelector('[data-nav-toggle]');
const navMenu = document.querySelector('[data-nav-menu]');
const navLinks = [...document.querySelectorAll('.nav-menu a')];
const sections = [...document.querySelectorAll('.hero, .section, .contact-section')];
const motionToggle = document.querySelector('[data-motion-toggle]');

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
  if (window.innerWidth > 960) closeNavigation();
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
      const active = link.hash === '#' + chosen?.id;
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
const caseFromHash = () => caseDialogs.find((dialog) => `#${dialog.id}` === window.location.hash);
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
    const matching = document.querySelector('.project-case-study[data-case-study-open="' + dialog.id + '"]');
    if (matching?.closest('[hidden]')) document.querySelector('[data-filter=all]').click();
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

const systemMap = document.getElementById('system-map');
const revealMapFromLink = () => {
  if (systemMap && location.hash === '#system-map') systemMap.open = true;
};
document.querySelector('.map-link').addEventListener('click', event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  systemMap.open = true;
  if (location.hash === '#system-map') {
    event.preventDefault();
    systemMap.scrollIntoView();
  }
  systemMap.querySelector('summary').focus({preventScroll:true});
});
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

// Keep the hero's height stable when the compact selector becomes available.
const dock = document.getElementById('worlds');
const worlds = dock.cloneNode(true);
worlds.id = 'world-options';
document.querySelector('.nav-tools').append(worlds);
dock.hidden = false;
const worldToggle = document.querySelector('.world-toggle');
const worldButtons = [...document.querySelectorAll('[data-realm]')];
const navTools = document.querySelector('.nav-tools');
const header = document.querySelector('.site-header');
const scenicToggle = document.querySelector('.scenic-toggle');
const filters = document.querySelector('.project-filters');
const projects = [...document.querySelectorAll('.project-card')];

function closeWorldMenu(restoreFocus = false) {
  if (worldToggle.getAttribute('aria-expanded') !== 'true') return;
  worldToggle.setAttribute('aria-expanded', 'false');
  worlds.hidden = true;
  if (restoreFocus) worldToggle.focus({ preventScroll: true });
}
worldToggle.addEventListener('click', () => {
  closeNavigation();
  if (!worlds.hidden) return closeWorldMenu();
  worlds.hidden = false;
  worldToggle.setAttribute('aria-expanded', 'true');
  worlds.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target) || event.target.closest('.brand')) closeNavigation();
  if (!navTools.contains(event.target)) closeWorldMenu();
});
header.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !navTools.contains(event.relatedTarget)) closeWorldMenu();
  if (event.relatedTarget && !header.contains(event.relatedTarget)) closeNavigation();
});
function selectWorld(selected) {
  const name = selected.dataset.realm;
  const changed = root.dataset.world !== name;
  root.dataset.world = name;
  document.querySelector('.light-toggle').hidden = name !== 'overworld';
  for (const button of worldButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.realm === name));
  }
  worldToggle.title = 'Choose world · ' + selected.textContent;
  worldToggle.setAttribute('aria-label', 'Choose world, current world ' + selected.textContent);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--page').trim();
  closeWorldMenu(true);
  if (!changed) return;
  try { localStorage.setItem('araxis-world', name); } catch {}
  document.dispatchEvent(new Event('worldchange'));
}
for (const button of worldButtons) {
  button.addEventListener('click', () => selectWorld(button));
}
selectWorld(worldButtons.find(button => button.dataset.realm === root.dataset.world));

function setScenic(enabled) {
  root.classList.toggle('scenic', enabled);
  const label = enabled ? 'Exit landscape' : 'View landscape';
  scenicToggle.title = label;
  scenicToggle.setAttribute('aria-label', label);
  scenicToggle.setAttribute('aria-pressed', String(enabled));
  header.inert = enabled;
  document.querySelector('.chapters').inert = enabled;
  document.querySelector('.contact-section').inert = enabled;
  document.querySelector('.skip-link').inert = enabled;
  scenicToggle.focus({ preventScroll: true });
}
scenicToggle.hidden = false;
scenicToggle.addEventListener('click', () => setScenic(!root.classList.contains('scenic')));
window.addEventListener('hashchange', () => {
  if (root.classList.contains('scenic')) setScenic(false);
});

filters.hidden = false;
for (const button of filters.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    for (const option of filters.querySelectorAll('button')) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    let count = 0;
    for (const card of projects) {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) count++;
    }
    document.querySelector('[data-filter-status]').textContent = count + (count === 1 ? ' project' : ' projects');
  });
}

const lightToggle = document.querySelector('.light-toggle');
const viewToggle = document.querySelector('.view-toggle');
function remember(key, value) {
  try { localStorage.setItem('araxis-' + key, value); } catch {}
}
function sky(night) {
  root.dataset.sky = night ? 'night' : 'day';
  lightToggle.setAttribute('aria-pressed', String(night));
  lightToggle.title = night ? 'Switch to day' : 'Switch to night';
  lightToggle.querySelector('path').setAttribute('d',night
    ? 'M10 1h4v4h-4zM10 19h4v4h-4zM1 10h4v4H1zM19 10h4v4h-4zM7 7h10v10H7zM4 4h2v2H4zM18 4h2v2h-2zM4 18h2v2H4zM18 18h2v2h-2z'
    : 'M10 2a10 10 0 1 0 12 12A9 9 0 0 1 10 2');
  document.dispatchEvent(new Event('skychange'));
}
lightToggle.onclick = () => {
  sky(root.dataset.sky !== 'night');
  remember('sky',root.dataset.sky);
};
sky(root.dataset.sky === 'night');
function setView(plain) {
  closeWorldMenu();
  closeNavigation();
  root.dataset.view = plain ? 'professional' : 'explore';
  document.querySelector('.map-link span').textContent = plain ? 'Project index' : 'World map';
  document.querySelector('#system-map summary span').textContent = plain ? 'Project index' : 'Project atlas';
  viewToggle.hidden = false;
  viewToggle.title = plain ? 'Return to the world view' : 'Switch to professional mode';
  viewToggle.setAttribute('aria-label', plain ? 'Explore the worlds' : 'Professional mode');
  viewToggle.querySelector('span').textContent = plain ? 'Explore' : 'Professional';
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--page').trim();
  document.dispatchEvent(new Event('viewchange'));
}
viewToggle.onclick = () => {
  const active = sections.find(section=>section.getBoundingClientRect().bottom>header.offsetHeight+5);
  const before = active?.getBoundingClientRect().top;
  setView(root.dataset.view !== 'professional');
  if (active && active.id!=='top') window.scrollBy({top:active.getBoundingClientRect().top-before,behavior:'instant'});
  else if (active) window.scrollTo({top:0,behavior:'instant'});
  remember('view',root.dataset.view);
  const url = new URL(location.href);
  if (url.searchParams.has('view')) {
    url.searchParams.set('view',root.dataset.view);
    history.replaceState(history.state, '', url);
  }
};
setView(root.dataset.view === 'professional');
for (const button of document.querySelectorAll('.print-action')) {
  button.hidden = false;
  button.onclick = () => window.print();
}
// Build a compact print document from the visible portfolio data, including filtered work.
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
    const line = add(row,'h2');
    add(line,'a',copy(card,'h3')).href='https://araxis07.github.io/'+card.querySelector('.project-case-study').hash;
    add(row,'p',copy(card,'.project-copy > p:not(.work-category)'));
    add(row,'small',values(card,'.tags span').join(' · ')+'   /   ');
    add(row,'a','Source').href=card.querySelector('.project-source').href;
    add(row,'small','   /   '+copy(card,'.project-statusline'));
  }
}
window.addEventListener('beforeprint',preparePrint);
window.addEventListener('afterprint',()=>document.querySelector('.print-sheet')?.remove());
