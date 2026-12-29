// The accent has to stay legible in both themes without turning into a
// different color: one that already works is not touched, and one that doesn't
// is changed only as far as it has to be.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  brandFor, contrastRatio, DARK_BG, LIGHT_BG, parseHex, relativeLuminance, resolveTheme,
  isThemePreference,
} from '../theme.js';

const check = (name, cond, detail = '') => test(name, () => assert.ok(cond, detail));

const rgb = (hex) => parseHex(hex);

// --- which theme ---------------------------------------------------------------

check('light is light', resolveTheme('light', true) === 'light');
check('dark is dark', resolveTheme('dark', false) === 'dark');
check('system follows a dark device', resolveTheme('system', true) === 'dark');
check('system follows a light device', resolveTheme('system', false) === 'light');

check('a known preference is accepted', isThemePreference('dark'));
check('nonsense is not a preference', !isThemePreference('darkish'));
check('null is not a preference', !isThemePreference(null));

// --- color ---------------------------------------------------------------------

check('reads #aabbcc', String(parseHex('#2563eb')) === '37,99,235');
check('reads a short hex', String(parseHex('#abc')) === '170,187,204');
check('reads one without the hash', String(parseHex('2563eb')) === '37,99,235');
check('refuses a word', parseHex('blue') === null);
check('refuses a half-written hex', parseHex('#25') === null);

check('black is darkest', relativeLuminance(rgb('#000000')) === 0);
check('white is brightest', Math.round(relativeLuminance(rgb('#ffffff'))) === 1);
check('black on white is 21:1', Math.round(contrastRatio(rgb('#000000'), rgb('#ffffff'))) === 21);
check('contrast does not care about order',
  contrastRatio(rgb('#2563eb'), rgb('#ffffff')) === contrastRatio(rgb('#ffffff'), rgb('#2563eb')));

// --- the brand, adjusted ---------------------------------------------------------

const page = rgb(DARK_BG);

// The default brand against the dark page. As a fill it is already dark
// enough to carry white writing, so the button keeps looking like a button;
// as ink it is not, so links get a lifted version of the same color.
const dark = brandFor('dark', '#2563eb');
check('the fill clears the bar for a large shape',
  contrastRatio(rgb(dark.brand), page) >= 3, contrastRatio(rgb(dark.brand), page).toFixed(2));
check('the ink clears the bar for text',
  contrastRatio(rgb(dark.brandInk), page) >= 4.5, contrastRatio(rgb(dark.brandInk), page).toFixed(2));
check('text is lifted further than the fill',
  relativeLuminance(rgb(dark.brandInk)) > relativeLuminance(rgb(dark.brand)));
check('a primary button keeps white writing on dark', dark.ink === '#ffffff');
check('and that writing is legible on the fill',
  contrastRatio(rgb(dark.brand), rgb(dark.ink)) >= 4.5,
  contrastRatio(rgb(dark.brand), rgb(dark.ink)).toFixed(2));

// Light mode shows the color exactly as typed.
const light = brandFor('light', '#2563eb');
check('light leaves the fill alone', light.brand === '#2563eb');
check('light leaves the ink alone', light.brandInk === '#2563eb');
check('light keeps white on the button', light.ink === '#ffffff');

// A brand already light enough for a dark page is not touched either.
check('a light brand is left alone on dark', brandFor('dark', '#7aa2f7').brand === '#7aa2f7');

// The worst case: nearly the page color itself. It cannot stay as it is, but
// it has to end up readable rather than give up.
const nearlyBlack = brandFor('dark', '#0b0f1a');
check('a near-black brand is rescued as a fill',
  contrastRatio(rgb(nearlyBlack.brand), page) >= 3, contrastRatio(rgb(nearlyBlack.brand), page).toFixed(2));
check('and as ink',
  contrastRatio(rgb(nearlyBlack.brandInk), page) >= 4.5,
  contrastRatio(rgb(nearlyBlack.brandInk), page).toFixed(2));

// A client's color has to still look like theirs once adjusted.
const hue = (hex) => {
  const [r, g, b] = rgb(hex);
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = max === r ? (g - b) / d : max === g ? 2 + (b - r) / d : 4 + (r - g) / d;
  return (h * 60 + 360) % 360;
};
const navy = brandFor('dark', '#0b1f3f');
check('a navy brand stays blue on dark', Math.abs(hue(navy.brand) - hue('#0b1f3f')) < 3, navy.brand);
check('and does not turn gray',
  Math.max(...rgb(navy.brand)) - Math.min(...rgb(navy.brand)) > 100, navy.brand);

const yellow = brandFor('light', '#ffd93b');
check('a yellow brand is the fill as typed on light', yellow.brand === '#ffd93b');
check('and its outline stands out from the page',
  contrastRatio(rgb(yellow.brandLine), rgb(LIGHT_BG)) >= 3, yellow.brandLine);

for (const hex of ['#2f4a86', '#2563eb', '#ffd93b', '#0b1f3f', '#d3202a', '#000000', '#ffffff', '#808080']) {
  for (const [theme, bg] of [['light', LIGHT_BG], ['dark', DARK_BG]]) {
    const c = brandFor(theme, hex);
    check(`${hex} can be read on ${theme}`,
      contrastRatio(rgb(c.brandInk), rgb(bg)) >= 4.5
      && contrastRatio(rgb(c.brandLine), rgb(bg)) >= 3
      && contrastRatio(rgb(c.brand), rgb(c.ink)) >= 4.5, JSON.stringify(c));
  }
}

// tokens.css writes the default accent out, for the moment before this module runs.
check('the default brand is untouched on light', brandFor('light', '#2f4a86').brandInk === '#2f4a86');

// Ink on the fill. A yellow brand takes black writing, which is the bug light
// mode has always had on a primary button.
check('dark ink on a yellow brand', brandFor('light', '#f5d90a').ink === '#111111');
check('a pale brand is darkened so it can still be read on white',
  contrastRatio(rgb(brandFor('light', '#fdfdf0').brandInk), rgb('#ffffff')) >= 4.5);

check('a brand nobody can parse is handed back as typed', brandFor('dark', 'octarine').brand === 'octarine');
