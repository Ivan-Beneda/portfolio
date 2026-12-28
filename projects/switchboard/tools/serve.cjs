'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const content = {
  'index.html': 'text/html',
  'panel.css': 'text/css',
  'service.js': 'application/javascript',
  'three-license.txt': 'text/plain',
};
function start(port = 0) {
  const server = http.createServer((request, reply) => {
    const requested = request.url.split('?')[0];
    const file = requested.endsWith('/') ? 'index.html' : requested.split('/').pop();
    if (!Object.hasOwn(content, file)) {
      reply.writeHead(404);
      reply.end();
      return;
    }
    const full = path.resolve(__dirname, '..', 'dist', file);
    if (!fs.existsSync(full)) {
      reply.writeHead(503);
      reply.end('Build first.');
      return;
    }
    reply.writeHead(200, {
      'Content-Type': content[file] + '; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(full).pipe(reply);
  });
  return new Promise((ok, fail) => {
    server.once('error', fail);
    server.listen(port, '127.0.0.1', () =>
      ok({ server, url: 'http://127.0.0.1:' + server.address().port + '/play/switchboard/' }),
    );
  });
}
if (require.main === module) start(Number(process.env.PORT) || 5177).then(({ url }) => console.log(url));
module.exports = start;
