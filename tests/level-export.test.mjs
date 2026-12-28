import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { crc32 } from 'node:zlib';
import { decode } from '../lib/crates.ts';
import { toXSB, trace } from '../lib/trails.ts';
import { exercises, alternatives } from '../lib/level-options.ts';
import { godotPackage } from '../lib/level-export.ts';

const load = async (path) => readFile(new URL('../public/' + path, import.meta.url));
const map = exercises[0].map;
const board = decode(map);
const paths = alternatives(board).routes.map((r) => trace(board, r.path).solution);
const when = new Date(2026, 11, 28, 12, 30, 0);

test('An ordinary ZIP of editable scripts, art and replayable levels has matching paths and CRCs', async () => {
  const sk = Buffer.from(await godotPackage(map, paths, 3, false, load, when));
  const entries = new Map();
  let i = 0;
  while (sk.readUInt32LE(i) === 0x04034b50) {
    const len = sk.readUInt32LE(i + 18);
    const n = sk.readUInt16LE(i + 26);
    const path = sk.toString('utf8', i + 30, i + 30 + n);
    const data = sk.subarray(i + 30 + n, i + 30 + n + len);
    assert.equal(crc32(data), sk.readUInt32LE(i + 14), path);
    assert.equal(sk.readUInt16LE(i + 8), 0);
    entries.set(path, { offset: i, data });
    i += 30 + n + len;
  }
  const start = i;
  let m = 0;
  while (sk.readUInt32LE(i) === 0x02014b50) {
    const n = sk.readUInt16LE(i + 28);
    const path = sk.toString('utf8', i + 46, i + 46 + n);
    assert.equal(entries.get(path).offset, sk.readUInt32LE(i + 42));
    assert.equal(crc32(entries.get(path).data), sk.readUInt32LE(i + 16));
    i += 46 + n;
    m++;
  }
  assert.equal(m, 13);
  assert.equal(sk.readUInt32LE(i), 0x06054b50);
  assert.equal(sk.readUInt16LE(i + 10), m);
  assert.equal(sk.readUInt32LE(i + 12), i - start);
  assert.equal(sk.readUInt32LE(i + 16), start);
  assert.equal(i + 22, sk.length);
  const text = (path) => entries.get(path).data.toString('utf8');
  assert.match(text('Main.tscn'), /selected = 3\nenglish = false/);
  assert.equal(text('selected.lurd'), paths[3] + '\n');
  assert.equal(text('level.xsb'), toXSB(map));
  const crlf = async (n) =>
    n.endsWith('.gd') ? Buffer.from((await load(n)).toString().replace(/\r?\n/g, '\r\n')) : load(n);
  assert.deepEqual(Buffer.from(await godotPackage(map, paths, 3, false, crlf, when)), sk);
  assert.match(
    Buffer.from(await godotPackage(map, paths, 0, true, load, when)).toString(),
    /selected = 0\nenglish = true/,
  );
});
test('Reject a stale solution, invalid index, malformed symbols, or a mismatched template', async () => {
  let reads = 0;
  const damaged = async (n) => {
    reads++;
    const bytes = await load(n);
    bytes[1] = 65;
    return bytes;
  };
  for (const [grid, set, index] of [
    [map, [paths[0].toLowerCase()], 0],
    [map, [paths[0] + '"'], 0],
    [map, [], 0],
    [map, paths, 5],
    [map, paths, 2.1],
    ['"' + map, paths, 1],
  ]) {
    await assert.rejects(godotPackage(grid, set, index, false, damaged), /Invalid map/);
  }
  assert.equal(reads, 0);
  await assert.rejects(godotPackage(map, paths, 0, true, damaged), /checksum/);
});
