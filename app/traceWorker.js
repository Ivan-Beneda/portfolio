// Files are passed as local Blob objects. No fetch, storage or filename is used.
import { decodeTrace, maxBytes, TraceError } from '../lib/trace-data.ts';
self.onmessage = async ({ data }) => {
  let index = 0;
  try {
    const traces = [];
    for (const file of data) {
      if (!file.size || file.size > maxBytes) throw new TraceError('size');
      traces.push(decodeTrace(await file.text()));
      index++;
    }
    self.postMessage({ traces });
  } catch (e) {
    self.postMessage({ error: { code: e.code || 'read', index, line: e.line || 0 } });
  }
};
