// An incomplete year or missing municipality would change group membership.
// Apply identical structural and reconciliation checks to API and static data.
import { capital, east, cities } from './model.js';

const targets = { country: 1, region: 8, district: 79, city: 2, local: 2927 };
const length = { 3: 'country', 5: 'region', 6: 'district', 12: 'local' };
const fail = () => {
  throw Error('Incomplete or inconsistent Atlas data');
};

export function snapshot(data) {
  if (
    !Array.isArray(data?.years) ||
    data.years.length !== 15 ||
    data.years.some((v, i) => v !== 2011 + i) ||
    !data.rows
  )
    fail();
  const totals = new Map(),
    locals = [],
    counts = { ...targets };
  for (const [id, row] of Object.entries(data.rows)) {
    const kind =
      id === capital || id === east ? 'city' : /^SK0[A-Z0-9]*$/.test(id) ? length[id.length] : null;
    if (
      !kind ||
      row?.kind !== kind ||
      typeof row.name !== 'string' ||
      !row.name.trim() ||
      !Array.isArray(row.values) ||
      row.values.length !== 15
    )
      fail();
    counts[kind]--;
    if (kind === 'local') locals.push([id, row]);
    else totals.set(id, new Array(15).fill(0));
    for (const v of row.values) {
      if (!Array.isArray(v) || v.length !== 5 || !Number.isSafeInteger(v[0]) || v[0] < 0) fail();
      const [n, a, b, c, m] = v;
      if (n === 0) {
        if (v.slice(1).some((x) => x !== null)) fail();
      } else if (
        ![a, b, c, m].every(Number.isSafeInteger) ||
        Math.min(a, b, c, m) < 0 ||
        Math.max(a, b, c) > 10000 ||
        Math.abs(a + b + c - 10000) > 1 ||
        m > 12000
      )
        fail();
    }
  }
  if (Object.values(counts).some((n) => n !== 0)) fail();
  for (const [id, row] of locals) {
    const district = id.slice(0, 6);
    const parents = ['SK0', id.slice(0, 5), district];
    if (cities[capital].includes(district)) parents.push(capital);
    if (cities[east].includes(district)) parents.push(east);
    for (const key of parents) {
      const sum = totals.get(key);
      if (!sum) fail();
      for (let i = 0; i < 15; i++) sum[i] += row.values[i][0];
    }
  }
  for (const [key, annual] of totals) {
    if (annual.some((n, i) => n !== data.rows[key].values[i][0])) fail();
  }
  if (data.rows.SK0?.values[14][0] !== 5409407) fail();
  return data;
}

// The standalone server uses atlas.json. The smaller portfolio distribution
// ships the very same bytes behind atlas.bin. Some HTTP stacks may already
// have expanded a gzip response. Detect the payload, not the file extension.
export const rawLength = 1383836;
export const rawDigest = '4950eda7505b32997ac097d9e2cedd6f3b5eaa789d8760194e9d3f298c0d06e8';

export async function decodeSnapshot(input, Decompress = globalThis.DecompressionStream) {
  let bytes = new Uint8Array(input);
  if (!bytes.length || bytes.length > rawLength) fail();
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    let decoder;
    try {
      decoder = new Decompress('gzip');
    } catch {
      throw Error('gzip-unavailable');
    }
    const reader = new Blob([bytes]).stream().pipeThrough(decoder).getReader();
    const result = new Uint8Array(rawLength);
    let offset = 0;
    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (offset + value.length > result.length) {
          await reader.cancel();
          fail();
        }
        result.set(value, offset);
        offset += value.length;
      }
    } finally {
      reader.releaseLock();
    }
    if (offset !== rawLength) fail();
    bytes = result;
  }
  if (bytes.byteLength !== rawLength) fail();
  if (!globalThis.crypto?.subtle) throw Error('secure-unavailable');
  const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  const digest = Array.from(new Uint8Array(hash), (n) => n.toString(16).padStart(2, '0')).join('');
  if (digest !== rawDigest) fail();
  return snapshot(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
}
