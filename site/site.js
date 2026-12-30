import { applyTheme, brandFor, contrastRatio, DEFAULT_BRAND, parseHex, readStoredPreference, storePreference } from './theme.js';
import { animateTabs } from './tabs.js';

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

animateTabs();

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

/** What a list to choose from does: clicks, keys and the filter box. */
function chooser(root, pick, close) {
  const list = root.querySelector('.pick-list');
  const box = root.querySelector('input');
  const shown = () => all('[role="option"]', list).filter((o) => !o.hidden);
  const mark = (option) => {
    all('[data-at]', list).forEach((o) => o.removeAttribute('data-at'));
    if (!option) return;
    option.setAttribute('data-at', '');
    const { offsetTop: top, offsetHeight: height } = option;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + height > list.scrollTop + list.clientHeight) list.scrollTop = top + height - list.clientHeight;
  };
  const choose = (option) => {
    all('[role="option"]', list).forEach((o) => o.setAttribute('aria-selected', String(o === option)));
    pick(option.textContent);
    close();
  };
  list.addEventListener('click', (e) => { const option = e.target.closest('[role="option"]'); if (option) choose(option); });
  box?.addEventListener('input', () => {
    all('[role="option"]', list).forEach((o) => {
      o.hidden = !o.textContent.toLowerCase().includes(box.value.trim().toLowerCase());
      o.style.display = o.hidden ? 'none' : '';
    });
    mark(shown()[0]);
  });
  root.addEventListener('keydown', (e) => {
    const options = shown();
    const at = options.findIndex((o) => o.hasAttribute('data-at'));
    const from = at < 0 ? options.findIndex((o) => o.getAttribute('aria-selected') === 'true') : at;
    const n = options.length;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown' && n) mark(options[(from + 1) % n]);
    else if (e.key === 'ArrowUp' && n) mark(options[(Math.max(from, 0) - 1 + n) % n]);
    else if (e.key === 'Enter' && e.target.matches('input, .pick-list')) { if (options[from]) choose(options[from]); }
    else if (e.key.length === 1 && e.target === list && !e.metaKey && !e.ctrlKey && !e.altKey) {
      mark([...options.slice(from + 1), ...options.slice(0, from + 1)].find((o) => o.textContent.toLowerCase().startsWith(e.key.toLowerCase())));
    } else return;
    e.preventDefault();
    e.stopPropagation();
  });
  return {
    focus(preventScroll = true) { (box ?? list).focus({ preventScroll }); },
    reset() {
      if (box) { box.value = ''; box.dispatchEvent(new Event('input')); }
      mark(null);
    },
  };
}

// Under its row.
all('.pick:has(> .pick-fold)').forEach((spot) => {
  const row = spot.querySelector('.pick-row');
  const fold = spot.querySelector('.pick-fold');
  const set = (open) => {
    if (open === (row.getAttribute('aria-expanded') === 'true')) return;
    row.setAttribute('aria-expanded', String(open));
    fold.classList.toggle('leaving', !open);
    if (open) { list.reset(); fold.hidden = false; list.focus(); } else {
      setTimeout(() => { if (fold.classList.contains('leaving')) { fold.hidden = true; fold.classList.remove('leaving'); } }, 200);
    }
  };
  const list = chooser(fold, (text) => { row.querySelector('.pick-value').textContent = text; }, () => { set(false); row.focus(); });
  row.addEventListener('click', () => set(row.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', (e) => { if (!spot.contains(e.target)) set(false); });
});

// As a page, on a phone.
all('.pushes').forEach((sheet) => {
  const from = sheet.querySelector('.push-from');
  all('.pick-row', sheet).forEach((row) => {
    const page = document.getElementById(row.getAttribute('aria-controls'));
    const close = () => {
      sheet.dataset.push = 'out';
      row.setAttribute('aria-expanded', 'false');
      from.inert = false;
      row.focus({ preventScroll: true });
      setTimeout(() => { page.hidden = true; delete sheet.dataset.push; sheet.style.removeProperty('--swipe'); }, 200);
    };
    const list = chooser(page, (text) => { row.querySelector('.pick-value').textContent = text; }, close);
    row.addEventListener('click', () => {
      if (sheet.dataset.push) return;
      list.reset();
      page.hidden = false;
      sheet.dataset.push = 'in';
      row.setAttribute('aria-expanded', 'true');
      from.inert = true;
      list.focus();
    });
    page.querySelector('.push-head button').addEventListener('click', close);

    // Past a third of the way, or flicked, it goes back.
    let start = null;
    let far = 0;
    let last = null;
    let speed = 0;
    page.addEventListener('touchstart', (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      start = e.touches.length === 1 && sheet.dataset.push !== 'out' ? { x, y } : null;
      last = { x, t: e.timeStamp };
      far = 0;
    }, { passive: true });
    page.addEventListener('touchmove', (e) => {
      if (!start) return;
      const { clientX: x, clientY: y } = e.touches[0];
      if (!far) {
        if (Math.hypot(x - start.x, y - start.y) < 8) return;
        if (x - start.x <= Math.abs(y - start.y)) { start = null; return; }
      }
      if (e.cancelable) e.preventDefault();
      speed = (x - last.x) / Math.max(1, e.timeStamp - last.t);
      last = { x, t: e.timeStamp };
      far = Math.max(1, x - start.x - 8);
      sheet.dataset.push = 'drag';
      sheet.style.setProperty('--swipe', `${far}px`);
    }, { passive: false });
    const end = (e) => {
      if (!start || !far) return;
      start = null;
      const flicked = e.timeStamp - last.t < 80 && speed > 0.5 && far > 24;
      if (e.type === 'touchend' && (far > page.offsetWidth / 3 || flicked)) return close();
      sheet.dataset.push = 'settle';
      sheet.style.setProperty('--swipe', '0px');
    };
    page.addEventListener('touchend', end);
    page.addEventListener('touchcancel', end);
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

// --- a sidebar ----------------------------------------------------------------------

const railItems = all('.rail-item').map((item) => ({
  item, icon: item.querySelector('.rail-icon'), panel: item.querySelector('.rail-panel'),
}));
let railTimer;
const showPanel = (item, delay = 0) => {
  clearTimeout(railTimer);
  const show = () => railItems.forEach((other) => {
    other.panel.hidden = other.item !== item;
    if (other.icon.hasAttribute('aria-expanded')) other.icon.setAttribute('aria-expanded', String(other.item === item));
  });
  if (delay) railTimer = setTimeout(show, delay);
  else show();
};
railItems.forEach(({ item, icon, panel }) => {
  // The account opens by a press, not by pointing at it.
  if (icon.tagName === 'BUTTON') {
    icon.addEventListener('click', () => showPanel(panel.hidden ? item : null));
  } else {
    item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showPanel(item, 80); });
    item.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') showPanel(null, 120); });
    icon.addEventListener('focus', () => { if (icon.matches(':focus-visible')) showPanel(item); });
  }
  item.addEventListener('focusout', (e) => {
    if (!panel.hidden && e.relatedTarget && !item.contains(e.relatedTarget)) showPanel(null);
  });
  // Going somewhere puts it away.
  item.addEventListener('click', (e) => { if (e.target.closest('a, .rail-list button')) showPanel(null); });
});
if (railItems.length) {
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.rail-item')) showPanel(null); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const inside = railItems.find(({ panel }) => panel.contains(document.activeElement));
    inside?.icon.focus();
    showPanel(null);
  });
}

// --- a carousel and vertical tabs -----------------------------------------------------

all('.carousel-dots').forEach((row) => {
  const cards = row.previousElementSibling;
  const buttons = all('button', row);
  const at = (i) => cards.children[i].offsetLeft - cards.children[0].offsetLeft;
  const mark = () => {
    const far = cards.scrollWidth - cards.clientWidth;
    // The last card stops at the right edge, before it reaches the left one.
    const end = cards.scrollLeft > 0 && cards.scrollLeft >= far - 2;
    const now = end ? buttons.length - 1 : Math.round(cards.scrollLeft / (at(1) || 1));
    buttons.forEach((b, i) => { if (i === now) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => cards.scrollTo({
    left: at(i), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })));
  cards.addEventListener('scroll', mark, { passive: true });
});

all('.vtabs').forEach((list) => {
  const items = [...list.children];
  const group = items[0].getAttribute('name');
  const beside = matchMedia('(min-width: 768px)');
  const arrange = () => {
    const open = items.find((d) => d.open) ?? items[0];
    items.forEach((d) => {
      const name = d.querySelector('summary');
      if (beside.matches) {
        d.open = d === open;
        d.setAttribute('name', group);
        name.removeAttribute('tabindex');
        name.removeAttribute('role');
      } else {
        d.removeAttribute('name');
        d.open = true;
        name.tabIndex = -1;
        name.setAttribute('role', 'presentation');
      }
    });
  };
  arrange();
  beside.addEventListener('change', arrange);
  // As tall as the longest one makes it, or the tallest sample.
  const measure = () => {
    if (!beside.matches) return;
    const open = items.find((d) => d.open);
    list.classList.add('measuring');
    for (const d of items) { d.removeAttribute('name'); d.open = true; }
    const opened = items.map((d) => d.offsetHeight);
    const samples = items.map((d) => {
      const panel = d.querySelector('.vtabs-panel');
      const { paddingTop, paddingBottom } = getComputedStyle(panel);
      return panel.firstElementChild.offsetHeight + parseFloat(paddingTop) + parseFloat(paddingBottom);
    });
    for (const d of items) d.open = false;
    const closed = items.map((d) => d.offsetHeight);
    const words = Math.max(...opened.map((h, i) => h - closed[i]));
    list.style.setProperty('--tall', `${Math.ceil(Math.max(closed.reduce((a, b) => a + b) + words, ...samples))}px`);
    open.open = true;
    for (const d of items) d.setAttribute('name', group);
    list.getBoundingClientRect(); // The browser has to see it without the animations first.
    list.classList.remove('measuring');
  };
  let width = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === width) return;
    width = entry.contentRect.width;
    measure();
  }).observe(list);
  document.fonts.ready.then(measure);
  list.addEventListener('click', (e) => {
    const picked = e.target.closest('summary')?.parentElement;
    if (!picked) return;
    if (picked.open) e.preventDefault();
    if (beside.matches) list.classList.remove('playing');
  });
  list.addEventListener('animationend', (e) => {
    if (e.animationName !== 'vtabs-fill') return;
    e.target.open = false;
    items[(items.indexOf(e.target) + 1) % items.length].open = true;
  });
  new IntersectionObserver(([seen]) => list.classList.toggle('away', !seen.isIntersecting), { threshold: 0.6 }).observe(list);
});

// A computer's window, made smaller where there isn't room for it.
all('.frame.wide').forEach((frame) => {
  const height = Number(frame.height);
  new ResizeObserver(([entry]) => {
    const scale = Math.min(1, entry.contentRect.width / 880);
    frame.style.transform = scale < 1 ? `scale(${scale})` : '';
    frame.style.marginBottom = scale < 1 ? `${18 - height * (1 - scale)}px` : '';
  }).observe(frame.parentElement);
});
