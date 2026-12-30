// Writes the site to dist/, ready for any static host, at any path.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { render } from './render.js';

const dist = new URL('../dist/', import.meta.url);
const files = render();
rmSync(dist, { recursive: true, force: true });
for (const [path, content] of files) {
  const file = new URL(path, dist);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, content);
}
console.log(`dist/: ${files.size} files`);
