// Static loopback test server. Its root must be a generated distribution.
const path = require('node:path');
const http = require('node:http');
const fs = require('node:fs/promises');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.ttf': 'font/ttf',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.gz': 'application/octet-stream',
};
const base = '/play/blue-hour/';
const fixture =
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>Embedded viewer</title><body style="margin:0;padding:72px 0 220px"><script>addEventListener("message",e=>{if(e.origin===location.origin&&e.data.kind==="lab-height"){const f=document.querySelector("iframe");f.height=e.data.value;document.body.dataset.height=e.data.value}})</script><iframe height="460" style="border:0;width:100%;display:block" title="Cabin" allow="fullscreen"></iframe><script>document.querySelector("iframe").src="/play/blue-hour/"+location.search</script>';
async function serve(folder = path.join(__dirname, '..', 'dist'), port = 0) {
  const root = await fs.realpath(folder);
  await fs.access(path.join(root, 'blue.js'));
  const server = http.createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    const stop = (code) => {
      res.writeHead(code);
      res.end();
    };
    try {
      if (!['GET', 'HEAD'].includes(req.method)) return stop(405);
      const url = new URL(req.url, 'http://127.0.0.1/');
      const file = url.pathname;
      if (file === '/frame') {
        res.setHeader('Content-Type', types['.html']);
        res.end(fixture);
        return;
      }
      if (file === base.slice(0, -1)) {
        res.writeHead(308, { Location: base + url.search });
        res.end();
        return;
      }
      const part =
        (file.startsWith(base) ? file.slice(base.length) : file.slice(1)) || 'index.html';
      if (
        !/^(?:index\.html|blue\.js|part-[A-Za-z0-9-]+\.js|ui\.css|notices\.txt|(?:art|still|type)\/[A-Za-z0-9-]+(?:\.glb)?\.(?:webp|png|gz|ttf|txt))$/.test(
          part
        )
      )
        return stop(404);
      const target = await fs.realpath(path.join(root, part));
      if (!target.startsWith(root + path.sep)) return stop(404);
      const body = await fs.readFile(target);
      res.writeHead(200, {
        'Content-Type': types[path.extname(target)],
        'Content-Length': body.length,
      });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      stop(404);
    }
  });
  await new Promise((ok, fail) => server.once('error', fail).listen(port, '127.0.0.1', ok));
  return { server, origin: 'http://127.0.0.1:' + server.address().port, base };
}
module.exports = { serve };
if (require.main === module) {
  serve(process.argv[2], Number(process.env.PORT) || 8088)
    .then(({ origin, base }) => console.log(origin + base))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
}
