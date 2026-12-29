import { mirrored, revision } from '../lib/mirrored-captures.js';

const root = 'https://raw.githubusercontent.com/Ivan-Beneda/portfolio/' + revision + '/public';

// Limit reads by bytes actually received, even if an intermediary drops the
// length header. Do not share a stream between requests or cache partial data.
async function verifiedBytes(response, length, sha) {
  if (response.status !== 200 || !response.body) throw Error('missing image');
  const bytes = new Uint8Array(length);
  const reader = response.body.getReader();
  let end = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (end + value.byteLength > length) throw Error('oversize image');
      bytes.set(value, end);
      end += value.byteLength;
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
  if (end !== length) throw Error('incomplete image');
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const actual = Array.from(hash, (n) => n.toString(16).padStart(2, '0')).join('');
  if (actual !== sha) throw Error('unexpected image');
  return bytes;
}

// No viewer query, host, cookies, referrer or request headers go to the archive.
export async function serveCapture(request, get = fetch) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  const path = new URL(request.url).pathname;
  if (!Object.hasOwn(mirrored, path)) return null;
  const [length, sha] = mirrored[path];
  const tag = '"' + sha + '"';
  const headers = {
    'Content-Type': 'image/webp',
    'Cache-Control': 'public, max-age=3600, stale-if-error=86400',
    'X-Content-Type-Options': 'nosniff',
    ETag: tag,
  };
  const filter = request.headers.get('If-None-Match');
  if (
    filter === '*' ||
    (filter && filter.split(',').some((key) => key.trim().replace(/^W\//, '') === tag))
  )
    return new Response(null, { status: 304, headers });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const source = await get(root + path, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      cf: { cacheEverything: true, cacheTtlByStatus: { 200: 86400, '300-599': -1 } },
    });
    const data = await verifiedBytes(source, length, sha);
    return new Response(request.method === 'HEAD' ? null : data, {
      headers: { ...headers, 'Content-Length': String(length) },
    });
  } catch {
    return new Response(null, {
      status: 503,
      headers: { 'Cache-Control': 'no-store', 'Retry-After': '10' },
    });
  } finally {
    clearTimeout(timer);
  }
}
