// Turns the rules, the styles and pages.js into the site: a map from each
// address to what is served there. build.js writes it out, serve.js serves it.
//
// The rules are read from DESIGN.md and the setup steps from README.md, so the
// site can't say something they don't.

import { readdirSync, readFileSync } from 'node:fs';
import { marked } from 'marked';
import { groups } from './pages.js';

const at = (file) => new URL(`../${file}`, import.meta.url);
const read = (file) => readFileSync(at(file), 'utf8');
const FONTS = 'node_modules/@fontsource-variable/instrument-sans';

export const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The parts of a Markdown file by their ## heading. What comes before the first is under ''.
 *  A ## inside a block of code is part of the code. */
export function sections(file) {
  let code = false;
  const chunks = [[]];
  for (const line of read(file).split('\n')) {
    if (line.startsWith('```')) code = !code;
    if (!code && line.startsWith('## ')) chunks.push([line.slice(3)]);
    else chunks.at(-1).push(line);
  }
  const [intro, ...rest] = chunks.map((lines) => lines.join('\n') + '\n');
  const parts = { '': intro.replace(/^# .*\n/, '').trim() };
  for (const part of rest) {
    const end = part.indexOf('\n');
    parts[part.slice(0, end).trim()] = part.slice(end + 1).trim();
  }
  return parts;
}

const markdown = (text) => `<div class="prose">${marked.parse(text)
  .replace(/<table>/g, '<div class="card table-card"><table class="data">')
  .replace(/<\/table>/g, '</table></div>')}</div>`;

/** The values in the first block of tokens.css after `selector`. */
export function tokens(selector) {
  const css = read('tokens.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const from = css.indexOf(selector);
  const block = css.slice(css.indexOf('{', from) + 1, css.indexOf('}', from));
  return Object.fromEntries([...block.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
}

/** What pages.js builds its pages from. */
function helpers(root) {
  const from = (file) => {
    const parts = sections(file);
    return (name) => {
      if (!(name in parts)) throw new Error(`${file} has no section called "${name}"`);
      return markdown(parts[name]);
    };
  };
  return {
    root,
    escape,
    tokens,
    rules: from('DESIGN.md'),
    readme: from('README.md'),
    h2: (text) => `<h2 id="${slug(text)}">${text}</h2>`,
    /** Something live, with the code that made it. */
    example: (html, { plain = false } = {}) => {
      const code = html.trim();
      return `<div class="example card"><div class="example-view${plain ? ' plain' : ''}">${code}</div>
<details class="example-code"><summary>Code</summary><div class="code"><button class="copy">Copy</button><pre tabindex="0"><code>${escape(code)}</code></pre></div></details></div>`;
    },
    /** A page of its own: as wide as there is room for, at the size of a phone,
     *  or a computer's window made smaller to fit. */
    frame: (name, title, { phone = false, wide = false, height = 560 } = {}) =>
      `<iframe class="frame${phone ? ' phone' : wide ? ' wide' : ''}" src="${root}frames/${name}/" title="${title}" height="${height}" loading="lazy"></iframe>`,
    /** The right way beside the wrong one. */
    compare: (yes, no) => `<div class="compare">${[['ok', 'Do', yes], ['error', 'Don’t', no]].map(([tone, word, [html, why]]) =>
      `<figure class="card"><div class="compare-view">${html}</div><figcaption><span class="status ${tone}">${word}</span> ${why}</figcaption></figure>`).join('')}</div>`,
  };
}

const MARK = '<svg class="mark" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><ellipse cx="12" cy="13" rx="10" ry="7.5"/></svg>';
const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cellipse cx='12' cy='13' rx='10' ry='7.5' fill='%232f4a86'/%3E%3C/svg%3E";

const head = (root, title) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<link rel="icon" href="${ICON}">
<script>
  try {
    var t = localStorage.getItem('pebble.site.theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
</script>
<link rel="stylesheet" href="${root}assets/fonts/wght.css">
<link rel="stylesheet" href="${root}assets/pebble.css">
<link rel="stylesheet" href="${root}assets/site.css">
<script type="module" src="${root}assets/site.js"></script>
</head>`;

const nav = (root, current) => groups.map((group) => `<div class="nav-group"><h2>${group.name}</h2><ul>${group.pages.map((page) =>
  `<li><a href="${root}${page.path}"${page === current ? ' aria-current="page"' : ''}>${page.title}</a></li>`).join('')}</ul></div>`).join('');

const shell = (root, page, version) => `${head(root, page.path ? `${page.title} · Pebble` : 'Pebble')}
<body class="site">
<a class="skip" href="#content">Skip to content</a>
<header class="side">
  <div class="side-head"><a class="home" href="${root}">${MARK}<span>Pebble</span></a><span class="version">${version}</span>
    <button class="nav-toggle" aria-expanded="false" aria-controls="side-body">Menu</button></div>
  <div class="side-body" id="side-body">
    <nav aria-label="Pages">${nav(root, page)}</nav>
    <div class="look">
      <label class="look-accent"><span>Accent</span><input type="color" data-accent value="#2f4a86"></label>
      <div class="chips" role="group" aria-label="Theme">${['System', 'Light', 'Dark'].map((t) =>
        `<button class="chip" data-set-theme="${t.toLowerCase()}" aria-pressed="false">${t}</button>`).join('')}</div>
    </div>
  </div>
</header>
<main id="content" tabindex="-1">
${page.path ? `<h1>${page.title}</h1>` : ''}
${page.body(helpers(root))}
</main>
</body>
</html>
`;

const up = (path) => '../'.repeat(path.split('/').length - 1) || './';

/** @returns {Map<string, string | Buffer>} */
export function render() {
  const out = new Map();
  const { version } = JSON.parse(read('package.json'));

  for (const { pages } of groups) {
    for (const page of pages) {
      out.set(`${page.path}index.html`, shell(up(page.path), page, version));
      for (const [name, frame] of Object.entries(page.frames ?? {})) {
        const path = `frames/${name}/`;
        out.set(`${path}index.html`, `${head(up(path), frame.title)}\n<body>\n${frame.html}\n</body>\n</html>\n`);
      }
    }
  }

  for (const file of ['tokens.css', 'pebble.css', 'theme.js', 'tabs.js', 'site/site.css', 'site/site.js']) {
    out.set(`assets/${file.split('/').pop()}`, read(file));
  }
  out.set('assets/fonts/wght.css', read(`${FONTS}/wght.css`));
  // The typeface's license has to travel with it.
  out.set('assets/fonts/LICENSE.txt', read(`${FONTS}/LICENSE`));
  for (const file of readdirSync(at(`${FONTS}/files`)).filter((f) => f.endsWith('wght-normal.woff2'))) {
    out.set(`assets/fonts/files/${file}`, readFileSync(at(`${FONTS}/files/${file}`)));
  }
  return out;
}
