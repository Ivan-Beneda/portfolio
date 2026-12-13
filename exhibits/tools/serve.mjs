import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dist } from './paths.mjs';

const types = {
  '.html': 'text/html; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary', '.webp': 'image/webp',
};

export async function server(port = 0) {
  const app = createServer(async (req, res) => {
    const path = req.url.split('?')[0];
    const file = path === '/models/' || path === '/' ? 'index.html'
      : path.match(/^\/(?:models\/)?([\w-]+\.[a-z0-9]+)$/i)?.[1];
    if (file && types[extname(file)] && ['GET', 'HEAD'].includes(req.method)) {
      const bytes = await readFile(join(dist, file)).catch(() => null);
      if (bytes) {
        res.writeHead(200, {
          'Content-Type': types[extname(file)],
          'Content-Length': bytes.length,
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
        });
        res.end(req.method === 'HEAD' ? undefined : bytes);
        return;
      }
    }
    res.writeHead(404).end();
  });
  await new Promise((ok, fail) => app.once('error', fail).listen(port, '127.0.0.1', ok));
  const origin = 'http://127.0.0.1:' + app.address().port;
  return { origin, close: () => app.close() };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { origin } = await server(Number(process.env.PORT || 4192));
  console.log(origin + '/models/?model=pip&lang=sk');
}
