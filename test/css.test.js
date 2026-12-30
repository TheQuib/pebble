// Keeps the stylesheets honest: values live in tokens.css and nowhere else.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { brandFor, contrastRatio, DARK_BG, DEFAULT_BRAND, LIGHT_BG, parseHex } from '../theme.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const tokens = read('tokens.css');
const styles = read('pebble.css');
const sheets = { 'pebble.css': styles, 'site.css': read('site/site.css') };

/** The custom properties in the first block after `selector`. */
function values(selector) {
  const from = tokens.indexOf(selector);
  assert.notEqual(from, -1, `${selector} is in tokens.css`);
  const block = tokens.slice(tokens.indexOf('{', from) + 1, tokens.indexOf('}', from));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+|color-scheme):\s*([^;]+);/g)].map((m) => [m[1], m[2]]));
}

const light = values(':root, .theme-light');
const dark = values(':root[data-theme="dark"], .theme-dark');

test('dark is the same for a dark device and a chosen Dark', () => {
  assert.deepEqual(values(':root:not([data-theme="light"])'), dark);
});

test('dark gives every light value a dark one', () => {
  assert.deepEqual(Object.keys(dark).sort(), Object.keys(light).sort());
});

for (const [file, css] of Object.entries(sheets)) test(`${file} names no color`, () => {
  const found = css.match(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|:\s*(?:white|black)\b|[\s,](?:white|black)(?=[;,)])/gi);
  assert.equal(found, null);
});

test('pebble.css writes no text size', () => {
  const sizes = [...styles.matchAll(/font-size:\s*([^;}]+)/g)].map((m) => m[1].trim());
  assert.ok(sizes.length > 0);
  assert.deepEqual(sizes.filter((s) => !/^var\(--type-[a-z]+\)$/.test(s)), []);
  assert.deepEqual([...styles.matchAll(/font:\s*([^;}]*\d+px[^;}]*)/g)].map((m) => m[1]), []);
});

test('the styles use only values tokens.css has', () => {
  // Set by the app: the first two while a sheet or a page is dragged, the next two on loaders,
  // then two on a carousel and vertical tabs, and the rest by tabs.js.
  const known = new Set(['--sheet-shade', '--swipe', '--pick-name', '--at', '--since', '--edge', '--tall',
    '--way', '--line-from', '--line-size', '--line-tail', '--front', '--lit', '--rest', '--name', ...[...tokens.matchAll(/(--[\w-]+):/g)].map((m) => m[1])]);
  const used = new Set([...Object.values(sheets).join('').matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]));
  assert.deepEqual([...used].filter((name) => !known.has(name)), []);
});

test('nothing is in all caps', () => {
  assert.doesNotMatch(styles, /text-transform:\s*uppercase/);
});

test('theme.js measures against the real backgrounds', () => {
  assert.equal(light['--bg'], LIGHT_BG);
  assert.equal(dark['--surface'], DARK_BG);
});

for (const [name, theme] of [['light', light], ['dark', dark]]) {
  test(`the default accent on ${name} matches theme.js`, () => {
    assert.deepEqual(brandFor(name, DEFAULT_BRAND), {
      brand: theme['--brand'], ink: theme['--on-brand'], brandLine: theme['--brand-line'], brandInk: theme['--brand-ink'],
    });
  });

  const ratio = (a, b) => contrastRatio(parseHex(theme[a]), parseHex(theme[b]));
  test(`text can be read on ${name}`, () => {
    for (const ink of ['--text', '--muted', '--brand-ink', '--info', '--ok', '--warn', '--danger']) {
      for (const ground of ['--bg', '--surface']) {
        assert.ok(ratio(ink, ground) >= 4.5, `${ink} on ${ground}: ${ratio(ink, ground).toFixed(2)}`);
      }
    }
    for (const tone of ['info', 'ok', 'warn', 'danger']) {
      assert.ok(ratio(`--${tone}`, `--${tone}-bg`) >= 4.5, `--${tone} on its own ground`);
    }
  });
  test(`the edge of a control shows on ${name}`, () => {
    for (const ground of ['--bg', '--surface']) assert.ok(ratio('--border-control', ground) >= 3, ground);
  });
}
