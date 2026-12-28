// Internal writer for small, fixed-layout downloads. No input from a form
// or a filename is used for the archive paths.
const utf8 = new TextEncoder();
const table = Uint32Array.from({ length: 256 }, (_, i) => {
  let v = i;
  for (let n = 0; n < 8; n++) v = (v >>> 1) ^ (v & 1 ? 0xedb88320 : 0);
  return v >>> 0;
});
function checksum(data: Uint8Array) {
  let v = 0xffffffff;
  for (const byte of data) v = table[(v ^ byte) & 255] ^ (v >>> 8);
  return (v ^ 0xffffffff) >>> 0;
}

// Stored ZIP entries, with UTF-8 filenames and no data descriptors.
// The small source projects and aligned audio files can be stored verbatim.
export function archive(entries: Map<string, Uint8Array>, date: Date, limit: 4 | 8 = 4) {
  if (!Number.isFinite(date.getTime()) || !entries.size) throw Error('Empty or undated package');
  for (const [key, data] of entries) {
    if (
      !/^[a-zA-Z0-9][a-zA-Z0-9_.-]*(?:\/[a-zA-Z0-9][a-zA-Z0-9_.-]*)*$/.test(key) ||
      key.length > 190 ||
      !(data instanceof Uint8Array)
    )
      throw Error('Invalid entry');
  }
  const members = [...entries].map(([key, data]) => ({
    name: utf8.encode(key),
    data,
    crc: checksum(data),
  }));
  const size = members.reduce((n, f) => n + 76 + 2 * f.name.length + f.data.length, 22);
  if ((limit !== 4 && limit !== 8) || size > limit * 1024 * 1024 || members.length > 256)
    throw Error('Large package');
  const bytes = new Uint8Array(size);
  const buffer = new DataView(bytes.buffer);
  const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const day =
    ((Math.max(1980, Math.min(2107, date.getFullYear())) - 1980) << 9) |
    ((date.getMonth() + 1) << 5) |
    date.getDate();
  let at = 0;
  const word = (v: number) => {
    buffer.setUint16(at, v, true);
    at += 2;
  };
  const dword = (v: number) => {
    buffer.setUint32(at, v, true);
    at += 4;
  };
  function put(input: Uint8Array) {
    bytes.set(input, at);
    at += input.length;
  }
  function info(f: (typeof members)[number]) {
    word(20);
    word(0x0800);
    word(0);
    word(time);
    word(day);
    dword(f.crc);
    dword(f.data.length);
    dword(f.data.length);
    word(f.name.length);
    word(0);
  }
  const offsets = members.map((member) => {
    const start = at;
    dword(0x04034b50);
    info(member);
    put(member.name);
    put(member.data);
    return start;
  });
  const start = at;
  members.forEach((f, i) => {
    dword(0x02014b50);
    word(20);
    info(f);
    word(0);
    word(0);
    word(0);
    dword(0);
    dword(offsets[i]);
    put(f.name);
  });
  const directory = at - start;
  dword(0x06054b50);
  word(0);
  word(0);
  word(members.length);
  word(members.length);
  dword(directory);
  dword(start);
  word(0);
  if (at !== size) throw Error('Package length');
  return bytes;
}
