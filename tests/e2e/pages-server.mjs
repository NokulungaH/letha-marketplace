// A small copy of how GitHub Pages behaves: the site lives under /<repository>/,
// and unknown paths return 404.html with a 404 status.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const base = process.env.BASE_PATH ?? '/demo-repo';
const port = Number(process.env.PORT ?? 4173);
const root = 'dist';
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain' };

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const send = async (file, status) => {
    const body = await readFile(join(root, normalize(file)));
    res.writeHead(status, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  };
  if (path !== base && !path.startsWith(`${base}/`)) return res.writeHead(404).end('Outside the site');
  const file = path.slice(base.length).replace(/^\/$|^$/, '/index.html');
  await send(file, 200).catch(() => send('/404.html', 404));
}).listen(port, () => console.log(`http://localhost:${port}${base}/`));
