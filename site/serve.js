// The site, on this computer only. Rendered again for each page, so a change
// to the rules or the styles shows on reload.
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { render } from './render.js';

const port = Number(process.env.PORT) || 5180;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };
let files = render();

createServer((req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const path = pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : '');
  try {
    if (path.endsWith('.html')) files = render();
  } catch (error) {
    console.error(error);
    return res.writeHead(500, { 'content-type': 'text/plain' }).end(String(error));
  }
  const content = files.get(path);
  if (content !== undefined) return res.writeHead(200, { 'content-type': types[extname(path)], 'cache-control': 'no-store' }).end(content);
  if (files.has(`${path}/index.html`)) return res.writeHead(302, { location: `/${path}/` }).end();
  res.writeHead(404).end('Not found');
}).listen(port, '127.0.0.1', () => console.log(`Pebble: http://localhost:${port}`));
