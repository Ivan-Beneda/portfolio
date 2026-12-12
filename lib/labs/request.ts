// The three replay services accept inputs, never a claimed result.
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
export async function validate(req: Request, check: (data: unknown) => unknown) {
  const fail = (error: string, status = 400) => reply({ error }, status);
  if (req.headers.get('sec-fetch-site') === 'cross-site') return fail('same_origin', 403);
  if (req.headers.get('content-type')?.split(';')[0].trim() !== 'application/json')
    return fail('json_only', 415);
  if (!req.body) return fail('empty_body');
  const limit = 32768;
  if (Number(req.headers.get('content-length')) > limit) return fail('body_too_large', 413);
  const stream = req.body.getReader(),
    decoder = new TextDecoder('utf-8', { fatal: true });
  let length = 0,
    source = '';
  try {
    for (;;) {
      const { value, done } = await stream.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await stream.cancel();
        return fail('body_too_large', 413);
      }
      source += decoder.decode(value, { stream: true });
    }
    const data = JSON.parse(source + decoder.decode());
    if (!data || typeof data !== 'object' || Array.isArray(data)) return fail('invalid_request');
    return reply(check(data));
  } catch {
    return fail('invalid_request');
  } finally {
    stream.releaseLock();
  }
}
