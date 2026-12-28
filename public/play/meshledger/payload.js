// Only for our same-origin engine and allowlisted examples. Local File
// objects go straight to the parser and are never treated as compressed.
async function bounded(body, limit) {
  if (!body) throw Error('missing');
  const reader = body.getReader();
  let output = new Uint8Array(Math.min(limit, 64 * 1024)),
    length = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      if (value.byteLength > limit - length) {
        // A transform may still have queued output. Cancel upstream promptly.
        await reader.cancel().catch(() => {});
        throw Error('size');
      }
      const next = length + value.byteLength;
      if (next > output.length) {
        const larger = new Uint8Array(Math.min(limit, Math.max(next, 2 * output.length)));
        larger.set(output);
        output = larger;
      }
      output.set(value, length);
      length = next;
    }
  } finally {
    reader.releaseLock();
  }
  if (length === 0) throw Error('missing');
  return length === output.length ? output : output.slice(0, length);
}

export async function readPayload(response, limit) {
  if (!Number.isSafeInteger(limit) || limit <= 0) throw Error('size');
  if (!response.ok || Number(response.headers.get('content-length')) > limit) {
    await response.body?.cancel().catch(() => {});
    throw Error(response.ok ? 'size' : 'missing');
  }
  // Fetch already removes standard HTTP Content-Encoding. Inspect the
  // resulting magic so that plain files and correctly encoded replies work
  // unchanged even on browsers without DecompressionStream.
  const raw = await bounded(response.body, limit);
  if (raw[0] !== 0x1f || raw[1] !== 0x8b) return raw.buffer;
  if (typeof DecompressionStream !== 'function') throw Error('gzip');
  let offset = 0;
  const source = new ReadableStream({
    pull(controller) {
      if (offset === raw.length) {
        controller.close();
        return;
      }
      // Feed small blocks to limit the maximum pending output of the decoder.
      const end = Math.min(raw.length, offset + 4096);
      controller.enqueue(raw.subarray(offset, end));
      offset = end;
    },
  });
  try {
    const result = await bounded(source.pipeThrough(new DecompressionStream('gzip')), limit);
    return result.buffer;
  } catch (error) {
    if (error.message === 'size') throw error;
    throw Error('gzip');
  }
}
export async function internalBytes(url, limit) {
  const response = await fetch(url, {
    mode: 'same-origin',
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout?.(30000),
  });
  return readPayload(response, limit);
}
