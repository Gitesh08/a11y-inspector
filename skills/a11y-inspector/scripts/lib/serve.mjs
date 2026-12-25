// Tiny static server so local HTML files are audited the way a browser would load them.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
const TYPES = { '.html': 'text/html; charset=utf-8', '.htm': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4' };
export async function serve(root) {
  root = resolve(root);
  const server = createServer(async (req, res) => {
    try {
      let p = resolve(join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
      if (p !== root && !p.startsWith(root + sep)) { res.writeHead(403).end(); return; }
      let s = await stat(p).catch(() => null);
      if (s?.isDirectory()) p = join(p, 'index.html'); else if (!s && !extname(p)) p += '.html';
      const body = await readFile(p); res.writeHead(200, { 'content-type': TYPES[extname(p).toLowerCase()] ?? 'application/octet-stream' }).end(body);
    } catch { res.writeHead(404, { 'content-type': 'text/html' }).end('<title>Not found</title>'); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
