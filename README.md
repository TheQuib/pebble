# Pebble

A shared look for web apps: colors, text, corners and base styles in plain CSS, a helper that keeps any accent color readable, and [the rules](DESIGN.md). It works with any framework.

See the rules and every part at **[quibtech.com/pebble](https://quibtech.com/pebble/)**. To run the site on your computer, use `npm install`, then `npm run site`, and open http://localhost:5180.

## Install it

For an app built with a bundler, such as Vite:

```bash
npm install github:TheQuib/pebble#v0.6.1
```

Import the styles once, before the app's own:

```js
import 'pebble/fonts.css';
import 'pebble/pebble.css';
```

To keep the app's own styles and use only Pebble's values, import `pebble/tokens.css` instead of `pebble/pebble.css`.

## Copy it

For an app without a build step, or one that needs only some of it:

1. Copy `tokens.css` and `pebble.css` into the same folder. Add `theme.js` if the app has an accent color of its own, and `tabs.js` if its tabs should move.
2. Link `pebble.css` before the app's own styles. It brings in `tokens.css` itself.
3. Load the Instrument Sans typeface. Without it, text uses the device's own font.

Copies don't update themselves, so note which version they came from.

## Set the theme and accent

Without this, Pebble follows the device's light or dark setting and uses its own blue. To change either, run this when the app starts:

```js
import { applyTheme, readStoredPreference } from 'pebble/theme';

const paint = () => applyTheme(readStoredPreference('myapp.theme'), '#2f4a86');
paint();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
```

If you copied the files, import from your copy of `theme.js`. When someone picks a theme, save it with `storePreference('myapp.theme', 'dark')` and call `paint()` again.

To avoid a flash of the wrong theme, put this in the page's `<head>`, with the same key:

```html
<script>
  try {
    var t = localStorage.getItem('myapp.theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
</script>
```

The save bar sits above Pebble's bottom bar on a phone. An app with a bottom bar of its own sets `--bottom-bar` to its height.

## Move the tabs

To make the line glide from one tab to the next, run this once when the app starts:

```js
import { animateTabs } from 'pebble/tabs';

animateTabs();
```

It follows `aria-current="page"`, so it works with any router that changes tabs without loading a new page.

## Use it with coding agents

`DESIGN.md` says which part to use and when. Point an agent at it by adding this to its instructions, such as `AGENTS.md` or `CLAUDE.md`:

```md
## Look
The app uses Pebble. Read `node_modules/pebble/DESIGN.md` before changing how anything looks.
```

If you copied the files, copy `DESIGN.md` too and use its path.

## Change it

- A look every app should have goes here. A part only one app needs stays in that app until a second one wants it.
- `npm test` checks that both themes match, that text can be read, and that `pebble.css` takes its colors and text sizes from the tokens.
- After changing `theme.js` or `tabs.js`, run `npm run types`.
- Say when to use anything new in `DESIGN.md`, and show it in `site/pages.js`. The site takes its words from `DESIGN.md` and this file, so don't write them twice.
- `npm run build` writes the site to `dist/`, for any static host.
- To release, raise the version in `package.json`, commit, and push a tag with the same number. Each app moves to it by installing the new tag.

## License

[MIT](LICENSE). The Instrument Sans typeface has its own license, the SIL Open Font License.
