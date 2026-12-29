import { applyTheme, readStoredPreference, storePreference } from '../theme.js';

const KEY = 'pebble.sample.theme';
let accent = '#2f4a86';
const paint = () => applyTheme(readStoredPreference(KEY), accent);

const themes = document.querySelectorAll('[data-set-theme]');
const press = () => themes.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === readStoredPreference(KEY))));
themes.forEach((b) => b.addEventListener('click', () => { storePreference(KEY, b.dataset.setTheme); press(); paint(); }));
document.querySelector('#accent')?.addEventListener('input', (e) => { accent = e.target.value; paint(); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
press();
paint();

// One of a group is pressed at a time.
document.querySelectorAll('[data-pick]').forEach((group) => group.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (button) group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
}));

const dialog = document.querySelector('.dialog');
document.querySelector('#open-dialog')?.addEventListener('click', () => dialog.showModal());
dialog?.addEventListener('click', (e) => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); });

const menu = document.querySelector('.menu');
const opener = document.querySelector('#open-menu');
const setMenu = (open) => { if (menu) { menu.hidden = !open; opener.setAttribute('aria-expanded', String(open)); } };
opener?.addEventListener('click', (e) => { e.stopPropagation(); setMenu(menu.hidden); });
document.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
