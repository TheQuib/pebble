// Light, dark and the accent color.
//
// The theme itself is the values in tokens.css. The accent is the one thing a
// theme can't restate, because each app or client sets its own, so it is
// adjusted to stay readable: see brandFor().
//
// Plain JavaScript, so an app can install this straight from git with nothing
// to build. The types in theme.d.ts come from these comments: npm run types.

/** @typedef {'system' | 'light' | 'dark'} ThemePreference */
/** @typedef {'light' | 'dark'} Theme */
/** @typedef {[number, number, number]} Rgb */
/** @typedef {{ brand: string, ink: string, brandLine: string, brandInk: string }} Accent */

/** The backgrounds brandFor() measures against, matching tokens.css.
 *  Each is the harder of its theme's two: a dark color has less contrast on a
 *  dark card than on the page behind it, and a pale one less on the light page
 *  than on a white card. */
export const DARK_BG = '#1b1c1c';
export const LIGHT_BG = '#f3f3f2';

/** The accent of an app that hasn't set one. Its dark forms are chosen rather
 *  than calculated, and match the dark values in tokens.css. */
export const DEFAULT_BRAND = '#2f4a86';
const DEFAULT_BRAND_DARK = { brand: '#4a68ad', ink: '#ffffff', brandLine: '#4a68ad', brandInk: '#a4b8ea' };

/**
 * An accent color does three jobs and they want different things.
 *
 * As INK — links, the active nav item — it is small text, so WCAG asks 4.5:1
 * against the page. As a LINE — a focus ring, a switch, the edge of a button —
 * it is a shape, where 3:1 is the bar.
 *
 * As a FILL — the primary button, the logo mark — it is what people recognize
 * as the app's color. In light mode it is left exactly as typed, because
 * the line around it is what makes it stand out: darkening a yellow until it
 * does so on its own turns it olive. In dark mode it is lifted to 3:1 and no
 * further, or the only legible ink on it would be black.
 */
const MIN_INK_CONTRAST = 4.5;
const MIN_LINE_CONTRAST = 3;

/**
 * @param {unknown} value
 * @returns {value is ThemePreference}
 */
export function isThemePreference(value) {
  return value === 'system' || value === 'light' || value === 'dark';
}

/**
 * What to actually paint. `system` defers to the device.
 *
 * @param {ThemePreference} preference
 * @param {boolean} systemDark
 * @returns {Theme}
 */
export function resolveTheme(preference, systemDark) {
  if (preference === 'light') return 'light';
  if (preference === 'dark') return 'dark';
  return systemDark ? 'dark' : 'light';
}

// --- color ------------------------------------------------------------------

/**
 * #abc and #aabbcc, with or without the hash. Null for anything else.
 *
 * @param {string} value
 * @returns {Rgb | null}
 */
export function parseHex(value) {
  const hex = value.trim().replace(/^#/, '');
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

/** @param {Rgb} rgb */
function toHex([r, g, b]) {
  const pair = (/** @type {number} */ n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
  return `#${pair(r)}${pair(g)}${pair(b)}`;
}

/**
 * The color as #rrggbb, which is the only form a color picker accepts. Null for
 * anything parseHex rejects.
 *
 * @param {string} value
 * @returns {string | null}
 */
export function normalizeHex(value) {
  const rgb = parseHex(value);
  return rgb ? toHex(rgb) : null;
}

/**
 * WCAG relative luminance.
 *
 * @param {Rgb} rgb
 * @returns {number}
 */
export function relativeLuminance([r, g, b]) {
  const channel = (/** @type {number} */ v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * WCAG contrast ratio, 1 to 21. Order of the arguments does not matter.
 *
 * @param {Rgb} a
 * @param {Rgb} b
 * @returns {number}
 */
export function contrastRatio(a, b) {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The same hue and saturation at another lightness (0 to 1).
 *
 * @param {Rgb} rgb
 * @param {number} lightness
 * @returns {Rgb}
 */
function withLightness(rgb, lightness) {
  const [r, g, b] = rgb.map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const spread = max - min;
  if (spread === 0) return [lightness * 255, lightness * 255, lightness * 255];

  const saturation = spread / (1 - Math.abs(max + min - 1));
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const low = lightness - chroma / 2;
  return /** @type {Rgb} */ ([r, g, b].map((v) => (low + ((v - min) / spread) * chroma) * 255));
}

/**
 * Move a color away from the page until it clears `target`, and no further.
 *
 * Lighter on a dark page, darker on a light one, a hundredth at a time. Only
 * the lightness moves, so a navy becomes a brighter blue: mixing it with white
 * made it gray. A color that already clears the bar is returned untouched.
 *
 * @param {Rgb} rgb
 * @param {Rgb} page
 * @param {number} target
 * @param {boolean} lighter
 * @returns {Rgb}
 */
function adjust(rgb, page, target, lighter) {
  const start = (Math.max(...rgb) + Math.min(...rgb)) / 510;
  let out = rgb;
  for (let step = 1; step <= 100 && contrastRatio(out, page) < target; step++) {
    out = withLightness(rgb, start + ((lighter ? 1 : 0) - start) * (step / 100));
    // What is returned is a hex, so that is what has to clear the bar.
    out = /** @type {Rgb} */ (out.map(Math.round));
  }
  return out;
}

/**
 * The accent in its four forms: the fill, the ink that goes on the fill, the
 * line around it, and the ink the accent itself becomes when it is text on the
 * page.
 *
 * People pick one color, usually against a white page, so dark mode cannot
 * simply use it, but must not replace it either. Each form is the least
 * adjustment that makes that particular use legible.
 *
 * A color that can't be read is handed back untouched, so a typo looks like a
 * typo rather than like a color nobody chose.
 *
 * @param {Theme} theme
 * @param {string} value
 * @returns {Accent}
 */
export function brandFor(theme, value) {
  const rgb = parseHex(value);
  if (!rgb) return { brand: value, ink: '#ffffff', brandLine: value, brandInk: value };

  const dark = theme === 'dark';
  if (dark && toHex(rgb) === DEFAULT_BRAND) return DEFAULT_BRAND_DARK;
  const page = /** @type {Rgb} */ (parseHex(dark ? DARK_BG : LIGHT_BG));

  const line = adjust(rgb, page, MIN_LINE_CONTRAST, dark);
  const brand = dark ? line : rgb;
  const brandInk = adjust(rgb, page, MIN_INK_CONTRAST, dark);

  /** @type {Rgb} */
  const white = [255, 255, 255];
  /** @type {Rgb} */
  const black = [17, 17, 17];
  const ink = contrastRatio(brand, white) >= contrastRatio(brand, black) ? white : black;

  return { brand: toHex(brand), ink: toHex(ink), brandLine: toHex(line), brandInk: toHex(brandInk) };
}

// --- the document ------------------------------------------------------------

/**
 * The choice kept on this device under `key`, such as 'myapp.theme'. Guarded,
 * because blocked storage throws.
 *
 * @param {string} key
 * @returns {ThemePreference}
 */
export function readStoredPreference(key) {
  try {
    const stored = localStorage.getItem(key);
    return isThemePreference(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

/**
 * @param {string} key
 * @param {ThemePreference} preference
 */
export function storePreference(key, preference) {
  try {
    localStorage.setItem(key, preference);
  } catch {
    // The choice lasts until the page is closed.
  }
}

export function systemPrefersDark() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
}

/**
 * Put a theme on the page, and with it an accent that can be read against it.
 * Call it when the app starts, when either changes, and when the device goes
 * dark or light.
 *
 * `data-theme` is only set for a choice; `system` leaves it to the media query
 * in tokens.css.
 *
 * @param {ThemePreference} preference
 * @param {string} [accent]
 * @returns {Theme}
 */
export function applyTheme(preference, accent = DEFAULT_BRAND) {
  const theme = resolveTheme(preference, systemPrefersDark());
  const root = document.documentElement;

  if (preference === 'system') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', preference);

  const { brand, ink, brandLine, brandInk } = brandFor(theme, accent);
  root.style.setProperty('--brand', brand);
  root.style.setProperty('--on-brand', ink);
  root.style.setProperty('--brand-line', brandLine);
  root.style.setProperty('--brand-ink', brandInk);

  return theme;
}
