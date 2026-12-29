# Pebble

The shared look of my apps: colors, text, corners and base styles in plain CSS, a helper that keeps any accent color readable, and [the rules](DESIGN.md). It works with any framework.

`npm install`, then `npm run sample` to see every part at http://localhost:5180.

## Use it in an app

Install a fixed version:

```bash
npm install github:TheQuib/pebble#v0.1.0
```

The repo is private, so anything that builds the app, such as GitHub Actions or a host, needs read access to it.

Import the styles once, before the app's own:

```js
import 'pebble/fonts.css';
import 'pebble/pebble.css';
```

`pebble/tokens.css` is the values alone, for an app that keeps its own styles.

Set the theme and accent when the app starts, and again when either changes:

```js
import { applyTheme, readStoredPreference } from 'pebble/theme';

const paint = () => applyTheme(readStoredPreference('myapp.theme'), '#2f4a86');
paint();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', paint);
```

To avoid a flash of the wrong theme, put this in the page's `<head>`, with the same key:

```html
<script>
  try {
    var t = localStorage.getItem('myapp.theme');
    if (t === 'light' || t === 'dark') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
</script>
```

Then point the app's `CLAUDE.md` at the rules:

```md
## Look
The app uses Pebble. Read `node_modules/pebble/DESIGN.md` before changing how anything looks.
```

An app with a bar fixed to the bottom of a phone sets `--bottom-bar` to its height, so the save bar sits above it.

## Change it

- A look every app should have goes here. A part only one app needs stays in that app until a second one wants it.
- `npm test` checks that both themes match, that text can be read, and that `pebble.css` takes its colors and text sizes from the tokens.
- After changing `theme.js`, run `npm run types`.
- Show anything new on the sample page, and say when to use it in `DESIGN.md`.
- To release, raise the version in `package.json`, commit, and push a tag with the same number. Each app moves to it by installing the new tag.
