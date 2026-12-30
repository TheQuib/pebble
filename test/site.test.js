// The site shows all of Pebble: every rule and every part, with no dead links.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { test } from 'node:test';
import { render, sections } from '../site/render.js';

const files = render();
const pages = [...files].filter(([path]) => path.endsWith('.html'));
const html = pages.map(([, content]) => content).join('\n');

test('every rule in DESIGN.md is on the site', () => {
  const plain = (s) => s.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
  const words = plain(html);
  for (const [name, text] of Object.entries(sections('DESIGN.md'))) {
    if (!name) continue;
    const line = text.split('\n').at(-1).replace(/^[-\d.]+ |[`*|]/g, '').trim().split('  ')[0];
    assert.ok(words.includes(line), `${name}: ${line}`);
  }
});

test('code in README.md reaches the site whole', () => {
  const text = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const start = text(files.get('start/index.html'));
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
  const blocks = [...readme.matchAll(/^```\w*\n([\s\S]*?)^```/gm)].map((m) => m[1]);
  assert.ok(blocks.length > 0);
  for (const code of blocks) assert.ok(start.includes(code.trim()), code);
});

test('every class in pebble.css is shown', () => {
  const css = readFileSync(new URL('../pebble.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/@import[^;]+;/g, '');
  const used = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)));
  // For a moment, another way round, or another tag for the same thing.
  const known = ['leaving', 'away', 'measuring', 'moving', 'above', 'wide', 'btn', 'center'];
  const missing = [...new Set([...css.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]))].filter((c) => !used.has(c) && !known.includes(c));
  assert.deepEqual(missing, []);
});

test('every link and file on the site is there', () => {
  for (const [path, content] of pages) {
    for (const [, url] of content.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^(#|data:|https?:)/.test(url)) continue;
      const target = posix.join(posix.dirname(path), url);
      const file = target === './' || target === '.' ? 'index.html' : target.endsWith('/') ? `${target}index.html` : target;
      assert.ok(files.has(file), `${path} links to ${url}`);
    }
  }
});

test('no page uses an id twice', () => {
  for (const [path, content] of pages) {
    const ids = [...content.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], path);
  }
});
