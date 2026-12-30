import { applyTheme, brandFor, contrastRatio, DEFAULT_BRAND, parseHex, readStoredPreference, storePreference } from './theme.js';

const THEME = 'pebble.site.theme';
const ACCENT = 'pebble.site.accent';
const all = (selector, from = document) => [...from.querySelectorAll(selector)];

// --- theme and accent ---------------------------------------------------------

let accent = DEFAULT_BRAND;
const readAccent = () => {
  try {
    const stored = localStorage.getItem(ACCENT);
    if (stored && parseHex(stored)) accent = stored;
  } catch { /* It lasts until the page is closed. */ }
};

function paint() {
  const preference = readStoredPreference(THEME);
  applyTheme(preference, accent);

  // Panels that show one theme whichever the page is in.
  for (const theme of ['light', 'dark']) {
    const { brand, ink, brandLine, brandInk } = brandFor(theme, accent);
    for (const panel of all(`.theme-${theme}`)) {
      const values = { '--brand': brand, '--on-brand': ink, '--brand-line': brandLine, '--brand-ink': brandInk };
      for (const [name, value] of Object.entries(values)) panel.style.setProperty(name, value);
      const page = getComputedStyle(panel).getPropertyValue('--bg').trim();
      const ratios = { fill: [ink, brand], line: [brandLine, page], ink: [brandInk, page] };
      for (const out of all('[data-ratio]', panel)) {
        const [a, b] = ratios[out.dataset.ratio];
        out.textContent = contrastRatio(parseHex(a), parseHex(b)).toFixed(1);
      }
    }
  }

  all('[data-set-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === preference)));
  all('[data-accent]').forEach((input) => { input.value = accent; });
  all('[data-set-accent]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setAccent === accent)));
}

function setAccent(value) {
  accent = value;
  try { localStorage.setItem(ACCENT, value); } catch { /* As above. */ }
  paint();
}

all('[data-set-theme]').forEach((b) => b.addEventListener('click', () => { storePreference(THEME, b.dataset.setTheme); paint(); }));
all('[data-accent]').forEach((input) => input.addEventListener('input', () => setAccent(input.value)));
all('[data-set-accent]').forEach((b) => b.addEventListener('click', () => setAccent(b.dataset.setAccent)));
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
// The examples in frames, and other tabs, follow along.
addEventListener('storage', () => { readAccent(); paint(); });
readAccent();
paint();

// --- the site -------------------------------------------------------------------

const toggle = document.querySelector('.nav-toggle');
const setNav = (open) => {
  toggle?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('nav-open', open);
};
// Keep the page's own link in sight in a long list.
const list = document.querySelector('.side nav');
const here = list?.querySelector('[aria-current]');
if (here && here.offsetTop + here.offsetHeight > list.offsetTop + list.clientHeight) list.scrollTop = here.offsetTop - list.offsetTop - list.clientHeight / 2;
toggle?.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));

all('.copy').forEach((button) => button.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(button.parentElement.querySelector('code').textContent);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Couldn’t copy';
  }
  setTimeout(() => { button.textContent = 'Copy'; }, 1500);
}));

// --- what the examples do ----------------------------------------------------------

// An example's links and forms go nowhere.
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href="#"]');
  if (!link) return;
  e.preventDefault();
  if (link.closest('.tabs')) {
    all('a', link.parentElement).forEach((a) => a.removeAttribute('aria-current'));
    link.setAttribute('aria-current', 'page');
  }
});
document.addEventListener('submit', (e) => e.preventDefault());

// One of a group is pressed at a time.
all('.example .chips, .example .views').forEach((group) => group.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (button) all('button', group).forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
}));

all('button[aria-haspopup="dialog"]').forEach((opener) => {
  const dialog = document.getElementById(opener.getAttribute('aria-controls'));
  opener.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.closest('.dialog-close, .dialog-actions button')) dialog.close();
  });
});

const menus = all('button[aria-haspopup="menu"]').map((opener) => {
  const menu = opener.parentElement.querySelector('.menu');
  return {
    opener,
    set(open) {
      if (open === !menu.hidden) return;
      opener.setAttribute('aria-expanded', String(open));
      if (open) {
        menu.classList.remove('leaving');
        menu.hidden = false;
      } else {
        menu.classList.add('leaving');
        setTimeout(() => { if (menu.classList.contains('leaving')) { menu.hidden = true; menu.classList.remove('leaving'); } }, 100);
      }
    },
  };
});
document.addEventListener('click', (e) => menus.forEach(({ opener, set }) =>
  set(opener.contains(e.target) && opener.getAttribute('aria-expanded') !== 'true')));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  setNav(false);
  menus.forEach(({ opener, set }) => {
    if (opener.getAttribute('aria-expanded') === 'true') { set(false); opener.focus(); }
  });
});

// The save bar is only there when there is something to save.
all('form:has(.savebar)').forEach((form) => {
  const bar = form.querySelector('.savebar');
  bar.hidden = true;
  form.addEventListener('input', () => { bar.classList.remove('leaving'); bar.hidden = false; });
  bar.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    if (!button.classList.contains('primary')) form.reset();
    bar.classList.add('leaving');
    setTimeout(() => { if (bar.classList.contains('leaving')) { bar.hidden = true; bar.classList.remove('leaving'); } }, 200);
  });
});

const mover = document.querySelector('.speed-track i');
all('[data-speed]').forEach((button) => button.addEventListener('click', () => {
  const style = getComputedStyle(button);
  const duration = parseFloat(style.getPropertyValue(button.dataset.speed));
  const far = mover.parentElement.clientWidth - mover.offsetWidth;
  const back = mover.dataset.far === 'true';
  mover.dataset.far = String(!back);
  mover.animate({ transform: [`translateX(${back ? far : 0}px)`, `translateX(${back ? 0 : far}px)`] },
    { duration, easing: style.getPropertyValue('--ease'), fill: 'forwards' });
}));
