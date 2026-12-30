// The pages, in the order they are listed. The words about when to use a part
// are in DESIGN.md: a page brings them in with rules(), and adds examples.

const CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

const dialog = `<button aria-haspopup="dialog" aria-controls="edit">Edit person</button>

<dialog class="dialog" id="edit" aria-labelledby="edit-title">
  <div class="dialog-head">
    <div class="dialog-title"><h2 id="edit-title">Edit person</h2></div>
    <button class="dialog-close" aria-label="Close">${CLOSE}</button>
  </div>
  <div class="dialog-body">
    <div class="field"><label for="edit-name">Name</label><input type="text" id="edit-name" value="Ada Park"></div>
    <div class="field"><label for="edit-role">Role</label><select id="edit-role"><option>Member</option><option>Administrator</option></select></div>
    <div class="dialog-actions">
      <button class="danger">Remove</button>
      <button class="push">Cancel</button>
      <button class="primary">Save</button>
    </div>
  </div>
</dialog>`;

const splash = `<div class="splash" role="status" aria-label="Loading">
  <svg viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" fill="var(--brand)"/><ellipse cx="36" cy="36" rx="19" ry="14" fill="var(--on-brand)"/></svg>
  <span class="splash-bar"><i></i></span>
</div>`;

const ARROW = '<svg class="pick-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const BACK = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>';

const REQUIRED = '<span class="pick-required">Choose (required)</span>';
const PICKS = [
  ['Status', 'In progress', ['Open', 'In progress', 'On hold', 'Finished']],
  ['Owner', 'Ada Park', ['Ada Park', 'Ben Cole', 'Chris Diaz', 'Dana Fox', 'Eli Grant', 'Finn Hale', 'Gia Ito', 'Hana Jones', 'Sam Ortiz']],
  ['Category', null, ['Design', 'Research', 'Support']],
];

const choices = (name, chosen, options, indent) => `<div class="pick-list" role="listbox" aria-label="${name}" tabindex="0">${options.map((o) =>
  `\n${indent}  <div role="option" aria-selected="${o === chosen}">${o}</div>`).join('')}\n${indent}</div>`;

const pickRow = (name, chosen, attributes) => `<button class="pick-row" ${attributes}>
    <span class="pick-name">${name}</span>
    <span class="pick-value">${chosen ?? REQUIRED}</span>
    ${ARROW}
  </button>`;

const picks = (list) => list.map(([name, chosen, options]) => `<div class="pick">
  ${pickRow(name, chosen, 'aria-haspopup="listbox" aria-expanded="false"')}
  <div class="pick-fold" hidden><div><div class="pick-choices">${options.length > 8 ? `
    <input type="text" placeholder="Filter" aria-label="Filter ${name.toLowerCase()}" autocomplete="off">` : ''}
    ${choices(name, chosen, options, '    ')}
  </div></div></div>
</div>`).join('\n');

const pushes = `<div class="pushes">
<div class="push-from">
<div class="card"><div class="card-body" style="padding:6px">
${PICKS.map(([name, chosen]) => `<div class="pick">
  ${pickRow(name, chosen, `aria-controls="page-${name.toLowerCase()}" aria-expanded="false"`)}
</div>`).join('\n')}
</div></div>
</div>
${PICKS.map(([name, chosen, options]) => `<div class="push-page" id="page-${name.toLowerCase()}" role="dialog" aria-label="${name}" hidden>
  <div class="push-head"><button aria-label="Back">${BACK}</button><h2>${name}</h2></div>
  ${choices(name, chosen, options, '  ')}
</div>`).join('\n')}
</div>`;

const row = (name, initials, owner, tone, status, updated) => `
    <tr>
      <td><strong>${name}</strong></td>
      <td data-label="Owner"><span class="with-avatar"><span class="avatar" aria-hidden="true">${initials}</span><span>${owner}</span></span></td>
      <td data-label="Status"><span class="status${tone && ` ${tone}`}">${status}</span></td>
      <td class="right nowrap" data-label="Updated">${updated}</td>
    </tr>`;

const table = `<div class="card">
<table class="data phone-list">
  <thead><tr><th>Project</th><th>Owner</th><th>Status</th><th class="right">Updated</th></tr></thead>
  <tbody>${row('Website refresh', 'AP', 'Ada Park', 'info', 'In progress', '10:42 AM')}${row('Annual report', 'SO', 'Sam Ortiz', 'warn', 'Due today', '9:15 AM')}${row('Photo library', 'KR', 'Kit Rowe', '', 'On hold', 'Dec 22')}${row('Welcome guide', 'JL', 'Jo Lane', 'ok', 'Finished', 'Dec 20')}
  </tbody>
</table>
</div>`;

const icon = (paths, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const HOME = '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>';
const FOLDER = '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>';
const INBOX = '<path d="M4 13l2.5-8h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1.5 2.5h4l1.5-2.5H20"/>';
const SLIDERS = '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>';
const PERSON = '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>';
const LEAVE = '<path d="M10 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4M16 16l4-4-4-4M20 12H10"/>';

const navigation = `<div class="shell">
  <aside class="rail">
    <a class="rail-brand" href="#" aria-label="Your app"><svg viewBox="0 0 24 24" width="32" aria-hidden="true"><ellipse cx="12" cy="12" rx="10" ry="7.5" fill="var(--brand)" stroke="var(--brand-line)"/></svg></a>
    <nav aria-label="Main">
      <div class="rail-item">
        <a class="rail-icon" href="#">${icon(HOME)}<span class="rail-label">Home</span></a>
        <a class="rail-panel rail-name" href="#" tabindex="-1" aria-hidden="true" hidden>Home</a>
      </div>
      <div class="rail-item">
        <a class="rail-icon" href="#" aria-current="page">${icon(FOLDER)}<span class="rail-label">Projects</span></a>
        <div class="rail-panel" hidden>
          <div class="rail-list">
            <div class="rail-title">Projects</div>
            <div class="rail-group">
              <a href="#" aria-current="page">Open <span class="count">4</span></a>
              <a href="#">Mine <span class="count">2</span></a>
              <a href="#">Finished <span class="count">1</span></a>
            </div>
            <div class="rail-group"><a href="#">Archive</a></div>
          </div>
        </div>
      </div>
      <div class="rail-item">
        <a class="rail-icon" href="#" aria-label="Inbox, 3 to answer today">${icon(INBOX)}<span class="rail-label">Inbox</span><span class="badge warn">3</span></a>
        <a class="rail-panel rail-name" href="#" tabindex="-1" aria-hidden="true" hidden>Inbox</a>
      </div>
    </nav>
    <nav class="rail-foot" aria-label="Settings and account">
      <div class="rail-item">
        <a class="rail-icon" href="#">${icon(SLIDERS)}<span class="rail-label">Settings</span></a>
        <div class="rail-panel" hidden>
          <div class="rail-list">
            <div class="rail-title">Settings</div>
            <div class="rail-group">
              <div class="rail-group-name">Workspace</div>
              <a href="#">General</a>
              <a href="#">Look</a>
            </div>
            <div class="rail-group">
              <div class="rail-group-name">People</div>
              <a href="#">Members</a>
              <a href="#">Signing in</a>
            </div>
          </div>
        </div>
      </div>
      <div class="rail-item">
        <button class="rail-icon" aria-expanded="false" aria-label="Your account"><span class="avatar" aria-hidden="true">AP</span></button>
        <div class="rail-panel" hidden>
          <div class="rail-list">
            <div class="rail-person"><strong>Ada Park</strong>ada@example.com</div>
            <div class="rail-group">
              <a href="#">${icon(PERSON, 18)}Account</a>
              <button>${icon(LEAVE, 18)}Sign out</button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  </aside>

  <main class="frame-page">
    <div class="page-head"><h1>Projects</h1><span class="spacer"></span><button class="primary">New project</button></div>
    ${table.replaceAll('\n', '\n    ')}
  </main>

  <nav class="bottom-bar" aria-label="Main">
    <a href="#">${icon(HOME, 22)}<span>Home</span></a>
    <a href="#" aria-current="page">${icon(FOLDER, 22)}<span>Projects</span></a>
    <a href="#" aria-label="Inbox, 3 to answer today">${icon(INBOX, 22)}<span>Inbox</span><span class="badge warn">3</span></a>
    <a href="#">${icon(SLIDERS, 22)}<span>Settings</span></a>
  </nav>
</div>`;

const SHOWN = [
  ['Due dates', 'Every project has a day it should be done. It turns amber the day it’s due.',
    `<div class="card"><div class="setting inline"><div class="setting-text"><span class="setting-label">Annual report</span></div><div class="setting-value"><span class="status warn">Due today</span></div></div>
<div class="setting inline"><div class="setting-text"><span class="setting-label">Website refresh</span></div><div class="setting-value"><span class="status info">In progress</span></div></div></div>`],
  ['Owners', 'One person looks after each project, so nobody has to ask who has it.',
    `<div class="card"><div class="setting inline"><div class="setting-text"><span class="setting-label">Photo library</span></div><div class="setting-value"><span class="with-avatar"><span class="avatar" aria-hidden="true">KR</span><span>Kit Rowe</span></span></div></div></div>`],
  ['Updates by email', 'Hear about a change when it happens, or once a day.',
    `<div class="card"><div class="card-body"><strong>Sam finished Welcome guide</strong><p>It’s ready for you to look at.</p></div></div>`],
  ['Archive', 'Finished projects move out of the way by themselves, and you can always bring one back.',
    `<div class="card"><div class="setting inline"><div class="setting-text"><span class="setting-label">Archive finished projects</span><p class="hint">After 14 days without a change.</p></div><div class="setting-value"><span class="status ok">On</span></div></div></div>`],
];

const dots = `<div class="carousel-dots">${SHOWN.map(([name], i) => `
  <button aria-label="${name}"${i ? '' : ' aria-current="true"'}></button>`).join('')}
</div>`;

const carousel = `<div class="carousel" role="group" aria-label="What it does" tabindex="0">${SHOWN.map(([name, text, sample]) => `
  <article class="carousel-card">
    <div class="carousel-text"><h3>${name}</h3><p>${text}</p></div>
    <div class="carousel-panel">${sample}</div>
  </article>`).join('')}
</div>
${dots}`;

const vtabs = `<div class="vtabs playing">${SHOWN.map(([name, text, sample], i) => `
  <details name="what-it-does"${i ? '' : ' open'}>
    <summary><h3>${name}</h3></summary>
    <p>${text}</p>
    <div class="vtabs-panel">${sample}</div>
  </details>`).join('')}
</div>
${dots}`;

const signIn = `<main class="auth-page">
  <div class="auth-panel">
    <div class="auth-brand">
      <span class="auth-logo" aria-hidden="true"><svg viewBox="0 0 24 24" width="36" height="36"><ellipse cx="12" cy="12" rx="10" ry="7.5" fill="var(--brand-line)"/></svg></span>
      <div><h1>Your app</h1><p>Sign in to continue.</p></div>
    </div>
    <div class="auth-form">
      <form>
        <div class="field"><label for="email">Email</label><input type="email" id="email" autocomplete="off"></div>
        <div class="field"><label for="password">Password</label><input type="password" id="password" autocomplete="off"></div>
        <button class="primary">Sign in</button>
      </form>
    </div>
  </div>
</main>`;

const ACCENTS = [['Navy', '#2f4a86'], ['Yellow', '#f5d90a'], ['Green', '#1f7a4d'], ['Red', '#c0392b'], ['Black', '#111111'], ['Pale pink', '#f7c6d4']];

const accents = `<div class="accents" role="group" aria-label="Accent">${ACCENTS.map(([name, hex]) =>
  `<button data-set-accent="${hex}" aria-pressed="false" aria-label="${name}" title="${name}" style="background:${hex}"></button>`).join('')}</div>`;

const both = (inside) => `<div class="both">${['light', 'dark'].map((theme) => `<div class="theme-${theme}">${inside(theme)}</div>`).join('')}</div>`;

const ratios = `<dl class="ratios"><dt>Text on the fill</dt><dd data-ratio="fill"></dd><dt>Outline on the page</dt><dd data-ratio="line"></dd><dt>Accent text on the page</dt><dd data-ratio="ink"></dd></dl>`;

const specimen = (theme) => `<div class="section-head"><div><h2>${theme === 'light' ? 'Light' : 'Dark'}</h2></div><a href="#">View all</a></div>
<div class="card">
  <div class="setting inline"><div class="setting-text"><label class="setting-label" for="on-${theme}">Email me about changes</label></div><div class="setting-value"><input type="checkbox" class="switch" id="on-${theme}" checked></div></div>
  <div class="setting inline"><div class="setting-text"><span class="setting-label">Website refresh</span></div><div class="setting-value"><span class="status info">In progress</span></div></div>
</div>
<div class="actions"><button class="primary">Save changes</button><button>Cancel</button></div>`;

const swatch = (value) => `<span class="value"><i style="background:${value}"></i><code>${value}</code></span>`;

/** Every color token in both themes. */
function colors(tokens) {
  const light = tokens(':root, .theme-light');
  const dark = tokens(':root[data-theme="dark"], .theme-dark');
  return `<div class="card table-card"><table class="data phone-list"><thead><tr><th>Token</th><th>Light</th><th>Dark</th></tr></thead><tbody>${
    Object.keys(light).filter((name) => /^#/.test(light[name])).map((name) =>
      `<tr><td><code>${name}</code></td><td data-label="Light">${swatch(light[name])}</td><td data-label="Dark">${swatch(dark[name])}</td></tr>`).join('')
  }</tbody></table></div>`;
}

const TYPE = {
  '--type-display': 'Front page name', '--type-title': 'Page name', '--type-heading': 'Heading in a page', '--type-lead': 'Dialog title',
  '--type-body': 'Body text and group names', '--type-row': 'Tables, settings and tabs', '--type-label': 'Labels and hints', '--type-small': 'Fine print', '--type-count': '12',
};

export const groups = [
  {
    name: 'Start here',
    pages: [
      {
        path: '', title: 'Overview',
        body: ({ root }) => `<div class="intro"><h1>Pebble</h1><p>A design system for web apps, in plain CSS. Neutral grays, soft corners and one accent color make your content stand out.</p></div>
${accents}
${both(specimen)}
<div class="doors">
  <a class="card" href="${root}start/"><strong>Get started</strong><span>Install it, or copy what you need</span></a>
  <a class="card" href="${root}rules/"><strong>Rules</strong><span>What every page follows</span></a>
  <a class="card" href="${root}components/buttons/"><strong>Components</strong><span>Each part, live, with its code</span></a>
</div>`,
      },
      {
        path: 'start/', title: 'Get started',
        body: ({ h2, readme }) => ['Install it', 'Copy it', 'Set the theme and accent', 'Move the tabs', 'Use it with coding agents'].map((name) => h2(name) + readme(name)).join('\n'),
      },
      { path: 'rules/', title: 'Rules', body: ({ rules }) => rules('Rules') },
      { path: 'contributing/', title: 'Change Pebble', body: ({ readme }) => readme('Change it') },
    ],
  },
  {
    name: 'Foundations',
    pages: [
      {
        path: 'color/', title: 'Color',
        body: ({ rules, h2, tokens }) => `${rules('Color')}
${h2('Any accent can be read')}
<p>An app picks one color. <code>brandFor()</code> in <code>theme.js</code> works out the rest for each theme, and changes it no more than it has to. Try the yellow or the pale pink.</p>
${accents}
${both((theme) => `${specimen(theme)}${ratios}`)}
<p style="margin-top:14px">These are contrast ratios. Text needs 4.5, and an outline needs 3.</p>
${h2('Values')}
${colors(tokens)}`,
      },
      {
        path: 'text/', title: 'Text',
        body: ({ rules }) => `<div class="card"><div class="card-body">${Object.entries(TYPE).map(([name, sample]) =>
          `<div class="type-line"><code>${name}</code><span style="font-size:var(${name})">${sample}</span></div>`).join('')}</div></div>
<div style="margin-top:28px">${rules('Text')}</div>`,
      },
      {
        path: 'corners/', title: 'Corners',
        body: ({ rules, tokens }) => `${rules('Corners')}
<div class="card" style="margin-top:20px"><div class="card-body corners">${Object.entries(tokens(':root {')).filter(([name]) => name.startsWith('--radius')).map(([name, value]) =>
          `<div><i style="border-radius:var(${name})"></i><code>${name}<br>${value}</code></div>`).join('')}</div></div>`,
      },
      {
        path: 'motion/', title: 'Motion',
        body: ({ rules, h2, tokens }) => `${rules('Motion')}
${h2('Speeds')}
<p>Press one to see it.</p>
<div class="card"><div class="card-body"><div class="chips speeds">${Object.entries(tokens(':root {')).filter(([name]) => /^--t(-fast|-move)?$/.test(name)).map(([name, value]) =>
          `<button data-speed="${name}">${name} ${value}</button>`).join('')}</div><div class="speed-track"><i></i></div></div></div>`,
      },
      {
        path: 'pages/', title: 'Pages',
        body: ({ rules, example }) => `${example(`<div class="page-head">
  <div>
    <h1>Private notes</h1>
    <p>Only you can see these.</p>
  </div>
  <span class="spacer"></span>
  <button class="primary">New note</button>
</div>`, { plain: true }).replace(/(<div class="example-view plain">[\s\S]*?)<h1>(.*?)<\/h1>/, '$1<h1 role="presentation">$2</h1>')}
${rules('Pages')}`,
      },
    ],
  },
  {
    name: 'Components',
    pages: [
      {
        path: 'components/buttons/', title: 'Buttons',
        body: ({ rules, h2, example, compare }) => `${example(`<div class="actions">
  <button class="primary">Save changes</button>
  <button>Cancel</button>
  <button class="danger">Delete form</button>
  <button class="link">Edit</button>
  <button disabled>Not yet</button>
</div>`)}
${rules('Buttons')}
${compare(['<div class="actions"><button class="primary">Save changes</button><button>Preview</button></div>', 'Give the page one main button.'],
          ['<div class="actions"><button class="primary">Save changes</button><button class="primary">Preview</button></div>', 'Make people work out which one matters.'])}
${compare(['<div class="actions"><button class="danger">Delete form</button><button>Keep it</button></div>', 'Say what the button does.'],
          ['<div class="actions"><button>OK</button><button>Cancel</button></div>', 'Leave people to read the question again.'])}
${h2('Icon button')}
${example(`<button class="icon-btn" aria-label="Move up">↑</button>
<button class="icon-btn" aria-label="Move down">↓</button>`)}
${h2('Pick one from a few')}
${example(`<div class="chips" role="group" aria-label="How often">
  <button class="chip" aria-pressed="true">Every day</button>
  <button class="chip" aria-pressed="false">Weekdays</button>
  <button class="chip" aria-pressed="false">Never</button>
</div>`)}`,
      },
      {
        path: 'components/cards/', title: 'Cards',
        body: ({ rules, example, compare }) => `${example(`<div class="stack">
  <section class="section">
    <div class="section-head"><div><h2>Storage</h2></div><button>Clean up</button></div>
    <div class="card"><div class="card-body">4.2 GB of 10 GB used.</div></div>
  </section>
  <section class="section">
    <div class="section-head"><div><h2>Backups</h2></div></div>
    <div class="card"><div class="empty">No backups yet</div></div>
  </section>
</div>`, { plain: true })}
${rules('Cards')}
${compare(['<div class="section-head"><div><h2>Backups</h2></div></div><div class="card"><div class="card-body">Every night at 2 AM</div></div>', 'Put the name above the card.'],
          ['<div class="card"><div class="card-body"><strong>Backups</strong><div class="card" style="margin-top:10px"><div class="card-body">Every night at 2 AM</div></div></div></div>', 'Put a card in a card.'])}`,
      },
      {
        path: 'components/carousel/', title: 'Carousel',
        frames: { carousel: { title: 'A carousel on a phone', html: `<main class="frame-page" style="--edge:16px">${carousel}</main>` } },
        body: ({ rules, h2, frame, escape }) => `${frame('carousel', 'A carousel on a phone', { phone: true, height: 420 })}
<p>Swipe it, or press a dot.</p>
${rules('Carousel')}
${h2('Code')}
<div class="prose"><pre class="tall" tabindex="0"><code>${escape(carousel)}</code></pre></div>`,
      },
      {
        path: 'components/dialogs/', title: 'Dialogs',
        frames: { dialog: { title: 'A dialog on a phone', html: `<main class="frame-page">${dialog}</main>` } },
        body: ({ rules, h2, example, frame }) => `${example(dialog)}
<p>Open it with <code>showModal()</code>, which keeps the keyboard inside and lets Escape close it. Add <code>.wide</code> for one that needs the room.</p>
${rules('Dialogs')}
${h2('On a phone')}
${frame('dialog', 'A dialog on a phone', { phone: true, height: 520 })}`,
      },
      {
        path: 'components/lists/', title: 'Lists to choose from',
        frames: { list: { title: 'A list on a phone', html: `<main>${pushes}</main>` } },
        body: ({ rules, h2, example, compare, frame }) => `${example(`<div style="max-width:320px">
${picks(PICKS)}
</div>`)}
${rules('Lists to choose from')}
${compare([`<div>${pickRow('Category', null, 'type="button"')}</div>`, 'Say that something has to be chosen.'],
          [`<div>${pickRow('Category', '<span class="pick-required missing">Choose (required)</span>', 'type="button"')}</div>`, 'Start in red, before anyone has done anything wrong.'])}
${h2('On a phone')}
<p>Press a row, then go back with the arrow, or by swiping on a touch screen.</p>
${frame('list', 'A list on a phone', { phone: true, height: 460 })}`,
      },
      {
        path: 'components/loading/', title: 'Loading',
        frames: { splash: { title: 'An app starting', html: splash } },
        body: ({ rules, h2, example, compare, frame }) => `${example(`<div class="card">
  <div class="bones" role="status" aria-label="Loading people">
${[[46, 68], [34, 58], [54, 44]].map(([a, b], i) => `    <div class="bone-row">
      <span>
        <span class="bone" style="width:${a}%;--at:${i}"></span>
        <span class="bone" style="width:${b}%;--at:${i}"></span>
      </span>
      <span class="bone" style="width:56px;--at:${i}"></span>
    </div>`).join('\n')}
  </div>
</div>`, { plain: true })}
${rules('Loading')}
${compare([`<table class="data"><thead><tr><th>Name</th><th>Role</th></tr></thead><tbody class="bones">${[0, 1].map((i) => `<tr><td><span class="bone" style="width:${70 - i * 20}%;--at:${i}"></span></td><td><span class="bone" style="width:60%;--at:${i}"></span></td></tr>`).join('')}</tbody></table>`, 'Show a table’s headings from the start.'],
          ['<div class="loading"><span class="spinner"></span>Loading…</div>', 'Leave the page empty when its shape is known.'])}
${h2('A spinner')}
${example(`<div class="loading" role="status"><span class="spinner"></span>Loading preview…</div>
<div class="loading line" role="status"><span class="spinner"></span>Loading email…</div>`)}
${h2('The app')}
${frame('splash', 'An app starting', { phone: true, height: 360 })}`,
      },
      {
        path: 'components/menus/', title: 'Menus',
        body: ({ rules, example }) => `${example(`<div class="menu-spot">
  <button aria-haspopup="menu" aria-expanded="false">More actions</button>
  <div class="menu" hidden>
    <button>Copy link</button>
    <button>Print</button>
    <button class="danger">Delete</button>
  </div>
</div>`)}
<p>The button's parent needs <code>position: relative</code>, which is what <code>.menu-spot</code> does here. Add <code>.above</code> to open upward, and <code>.leaving</code> for 100ms before hiding it.</p>
${rules('Menus')}`,
      },
      {
        path: 'components/messages/', title: 'Messages',
        body: ({ rules, h2, example }) => `${example(`<div class="alert ok" role="status">Your changes are saved.</div>
<div class="alert info">An update is being installed.</div>
<div class="alert warn">This address is not confirmed yet.</div>
<div class="alert error" role="alert">The email could not be sent. Check the address and try again.</div>`)}
${rules('Messages')}
${h2('Nothing to show')}
${example('<div class="empty">Nothing here yet</div>')}`,
      },
      {
        path: 'components/people/', title: 'People',
        body: ({ rules, h2, example }) => `${example(`<span class="with-avatar">
  <span class="avatar" aria-hidden="true">AP</span>
  <span>Ada Park</span>
</span>`)}
${rules('People')}
${h2('Something new')}
${example(`<span class="with-avatar">
  <span class="avatar" aria-hidden="true">SO</span>
  <span>Sam Ortiz</span>
  <span class="dot" role="img" aria-label="New"></span>
</span>`)}`,
      },
      {
        path: 'components/settings/', title: 'Settings and forms',
        body: ({ rules, h2, example, compare }) => `${example(`<div class="card">
  <div class="setting inline">
    <div class="setting-text"><label class="setting-label" for="emails">Email me about changes</label></div>
    <div class="setting-value"><input type="checkbox" class="switch" id="emails" checked></div>
  </div>
  <div class="setting inline">
    <div class="setting-text">
      <label class="setting-label" for="archive">Archive finished projects</label>
      <p class="hint">After 14 days without a change.</p>
    </div>
    <div class="setting-value"><input type="checkbox" class="switch" id="archive"></div>
  </div>
  <div class="setting">
    <div class="setting-text"><label class="setting-label" for="zone">Time zone</label></div>
    <div class="setting-value"><select id="zone"><option>Eastern</option><option>Central</option></select></div>
  </div>
</div>`, { plain: true })}
${rules('Settings and forms')}
${compare(['<div class="setting inline"><div class="setting-text"><span class="setting-label">Archive finished projects</span><p class="hint">After 14 days without a change.</p></div></div>', 'Add what the name can’t say.'],
          ['<div class="setting inline"><div class="setting-text"><span class="setting-label">Archive finished projects</span><p class="hint">Turn this on to archive finished projects.</p></div></div>', 'Say the name again.'])}
${h2('Fields')}
${example(`<div class="field">
  <label for="name">Name</label>
  <input type="text" id="name" value="Ada Park">
</div>
<div class="field">
  <label for="reply">Reply address</label>
  <input type="email" id="reply" placeholder="name@example.com">
  <p class="hint">Replies go here instead of the sender.</p>
</div>
<div class="field">
  <label for="notes">Notes</label>
  <textarea id="notes"></textarea>
</div>
<div class="check">
  <input type="checkbox" id="copy">
  <label for="copy">Send a copy to me</label>
</div>`)}
${h2('Save bar')}
<p>Change the name to see it.</p>
${example(`<form>
  <div class="field"><label for="project">Project name</label><input type="text" id="project" value="Website refresh"></div>
  <div class="savebar">
    <span class="savebar-text">Unsaved changes</span>
    <button type="button">Discard</button>
    <button type="button" class="primary">Save</button>
  </div>
</form>`)}
<p>It sits above Pebble's bottom bar on a phone. An app with a bottom bar of its own sets <code>--bottom-bar</code> to its height.</p>`,
      },
      {
        path: 'components/navigation/', title: 'Sidebar and bottom bar',
        frames: { navigation: { title: 'An app with a sidebar', html: navigation } },
        body: ({ rules, h2, example, frame, root, escape }) => `${frame('navigation', 'An app with a sidebar', { wide: true, height: 560 })}
<p>Point at an icon, or press Tab. <a href="${root}frames/navigation/">Open it as a page</a></p>
${rules('Sidebar and bottom bar')}
${h2('On a phone')}
<p>The same page. Only one of the two bars shows.</p>
${frame('navigation', 'An app with a bottom bar', { phone: true, height: 640 })}
${h2('Counts')}
${example(`<span class="badge">4</span>
<span class="badge warn">3</span>
<span class="badge error">12</span>`)}
${h2('Code')}
<div class="prose"><pre class="tall" tabindex="0"><code>${escape(navigation)}</code></pre></div>`,
      },
      {
        path: 'components/sign-in/', title: 'Signing in',
        frames: { 'sign-in': { title: 'Sign in', html: signIn } },
        body: ({ rules, h2, frame, root, escape }) => `${frame('sign-in', 'A sign-in page', { height: 560 })}
<p><a href="${root}frames/sign-in/">Open it as a page</a></p>
${rules('Signing in')}
${h2('On a phone')}
${frame('sign-in', 'A sign-in page on a phone', { phone: true, height: 700 })}
${h2('Code')}
<div class="prose"><pre tabindex="0"><code>${escape(signIn)}</code></pre></div>`,
      },
      {
        path: 'components/status/', title: 'Status',
        body: ({ rules, example, compare }) => `${example(`<span class="status">On hold</span> ·
<span class="status info">In progress</span> ·
<span class="status ok">Finished</span> ·
<span class="status warn">Due today</span> ·
<span class="status error">Overdue</span>`)}
${rules('Status')}
${compare(['<div class="stack"><span class="status info">In progress</span><span class="status warn">Due today</span><span class="status">On hold</span></div>', 'Color the text.'],
          ['<div class="stack" style="align-items:flex-start"><span class="pill info">In progress</span><span class="pill warn">Due today</span><span class="pill ok">Finished</span></div>', 'Put every status in a pill.'])}`,
      },
      {
        path: 'components/tables/', title: 'Tables',
        frames: { table: { title: 'A table on a phone', html: `<main class="frame-page">${table}</main>` } },
        body: ({ rules, h2, example, frame }) => `${example(table, { plain: true })}
${rules('Tables')}
${h2('On a phone')}
${frame('table', 'A table on a phone', { phone: true, height: 560 })}`,
      },
      {
        path: 'components/tabs/', title: 'Tabs and views',
        body: ({ rules, h2, example }) => `${h2('Tabs')}
${example(`<nav class="tabs" aria-label="Sections">
  <a href="#" aria-current="page">General</a>
  <a href="#">People</a>
  <a href="#">Notifications</a>
  <a href="#">Billing</a>
</nav>`)}
${h2('Views')}
${example(`<div class="views" role="group" aria-label="Views">
  <button aria-pressed="true">Open <span class="count">4</span></button>
  <button aria-pressed="false">Mine <span class="count">2</span></button>
  <button aria-pressed="false">Finished <span class="count">1</span></button>
</div>`)}
${h2('Which to use')}
${rules('Tabs and views')}`,
      },
      {
        path: 'components/vertical-tabs/', title: 'Vertical tabs',
        frames: { 'vertical-tabs': { title: 'Vertical tabs', html: `<main class="frame-page" style="--edge:16px">${vtabs}</main>` } },
        body: ({ rules, h2, frame, root, escape }) => `${frame('vertical-tabs', 'Vertical tabs on a timer', { wide: true, height: 360 })}
<p>They move by themselves until you press one. <a href="${root}frames/vertical-tabs/">Open it as a page</a></p>
${rules('Vertical tabs')}
${h2('On a phone')}
<p>There's no room for the list, so the same page shows a <a href="${root}components/carousel/">carousel</a>, with the same cards and dots.</p>
${frame('vertical-tabs', 'Vertical tabs as a carousel on a phone', { phone: true, height: 420 })}
${h2('Code')}
<div class="prose"><pre class="tall" tabindex="0"><code>${escape(vtabs)}</code></pre></div>`,
      },
    ],
  },
];
