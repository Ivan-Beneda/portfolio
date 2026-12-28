const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { gunzipSync } = require('node:zlib');
const sharp = require('sharp');
const root = path.resolve(__dirname, '..', 'assets');
const sha = (b) => createHash('sha256').update(b).digest('hex');
async function collect() {
  const records = (await fs.readFile(path.join(root, 'SHA256SUMS'), 'utf8')).trim().split(/\r?\n/);
  assert.equal(records.length, 36);
  const files = {};
  for (const line of records) {
    const [key, name] = line.split('  ');
    assert.match(name, /^(?:art|type|still)\/[a-zA-Z0-9.-]+$/);
    const payload = await fs.readFile(path.join(root, name));
    const bytes = name.endsWith('.txt')
      ? Buffer.from(payload.toString().replace(/\r\n/g, '\n'))
      : payload;
    assert.equal(sha(bytes), key, 'Integrity of ' + name);
    assert.ok(!files[name]);
    if (name.endsWith('.webp') || name.endsWith('.png')) {
      const img = await sharp(bytes).metadata();
      assert.ok(!img.xmp && !img.exif && !img.iptc);
      if (name.startsWith('still/')) {
        assert.match(
          name,
          /^still\/(trail|front|porch|window)-(sunset|blue|night)-(wide|portrait)\.webp$/
        );
        assert.deepEqual(
          [img.width, img.height],
          name.includes('wide') ? [1344, 840] : [900, 1440]
        );
      }
    }
    files[name] = bytes;
  }
  const source = gunzipSync(files['art/lodge.glb.gz']);
  assert.equal(source.toString('ascii', 0, 4), 'glTF');
  const doc = JSON.parse(source.subarray(20, 20 + source.readUInt32LE(12)).toString());
  assert.equal(doc.meshes.length, 39);
  assert.ok(!doc.images && !doc.cameras && doc.buffers.every((b) => !b.uri));
  assert.doesNotMatch(JSON.stringify(doc), /[A-Z]:[\\/]|\/Users\/|\.blend|@(gmail|ucm)\./i);
  return files;
}
module.exports = { collect, sha };
if (require.main === module)
  collect()
    .then((files) => console.log(Object.keys(files).length, 'assets verified'))
    .catch((e) => {
      console.error(e.message);
      process.exitCode = 1;
    });
