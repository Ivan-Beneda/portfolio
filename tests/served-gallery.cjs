// Read-only check for the packaged Worker, not Vite's unfiltered dev directory.
const test = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { mirrored } = require('../lib/mirrored-captures.js');

test('Published secondary gallery views retain their exact WebP bytes', async (t) => {
  const base = new URL(process.env.QA_BASE || 'http://127.0.0.1:8793/');
  const list = Object.entries(mirrored);
  const seen = new Set(),
    problems = [];
  let bytes = 0,
    index = 0;
  async function check() {
    while (index < list.length) {
      const [path, [length, digest]] = list[index++];
      try {
        const response = await fetch(new URL(path, base), {
          redirect: 'error',
          signal: AbortSignal.timeout(20000),
        });
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('content-type').split(';')[0], 'image/webp');
        // The hosting edge can add its own bot-management cookie to any
        // response, including local static files. Never record header values.
        const cookies = response.headers.getSetCookie().map((value) => value.split('=', 1)[0]);
        const allowed = base.origin === 'https://ivan-beneda.vezen.chatgpt.site';
        assert.ok(cookies.every((name) => allowed && name === '__cf_bm'), 'unexpected cookie');
        assert.ok(response.headers.get('etag')?.includes(digest), 'missing gallery revision');
        const data = Buffer.from(await response.arrayBuffer());
        assert.equal(data.length, length);
        assert.equal(createHash('sha256').update(data).digest('hex'), digest);
        seen.add(path);
        bytes += data.length;
      } catch (error) {
        problems.push([path, error.message.slice(0, 120)]);
        if (problems.length >= 6) break;
      }
    }
  }
  await Promise.all([check(), check(), check()]);
  t.diagnostic(seen.size + ' verified gallery originals, ' + bytes + ' bytes');
  assert.deepEqual(problems, []);
  assert.equal(seen.size, list.length);
  const [path, [length]] = list[0];
  const head = await fetch(new URL(path, base), {
    method: 'HEAD',
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(head.status, 200);
  assert.equal(head.body, null);
  if (head.headers.has('content-length'))
    assert.equal(Number(head.headers.get('content-length')), length);
  const tag = head.headers.get('etag');
  if (tag) {
    const next = await fetch(new URL(path, base), {
      headers: { 'If-None-Match': tag },
      redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    assert.equal(next.status, 304);
    assert.equal(next.body, null);
  }
});
