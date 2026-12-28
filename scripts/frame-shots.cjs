// Make copies of reviewed in-game screenshots only. Run after visual QA, from the public repo root.
// node scripts/frame-shots.cjs OUTPUT_DIRECTORY PATH_TO_A PATH_TO_B PATH_TO_C
const fs = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const names = [
  'Quick_Title',
  'Quick_Mode',
  'Quick_Chapter1',
  'Quick_Pause',
  'Quick_Plan',
  'Quick_1_Entry',
  'Quick_1_Mirror',
  'Quick_1_Bank',
  'Quick_1_Action',
  'Quick_1_Door',
  'Quick_Chapter2',
  'Quick_2_Entry',
  'Quick_2_Action',
  'Quick_2_Mirror',
  'Quick_2_Bank',
  'Quick_2_Door',
  'Quick_Chapter3',
  'Quick_3_Entry',
  'Quick_3_Action',
  'Quick_3_Mirror',
  'Quick_3_Bank',
  'Quick_3_Door',
  'Quick_Chapter4',
  'Quick_4_Entry',
  'Quick_4_Action',
  'Quick_4_Mirror',
  'Quick_4_Bank',
  'Quick_4_Door',
  'Quick_Chapter5',
  'Quick_5_Entry',
  'Quick_5_Action',
  'Quick_5_Mirror',
  'Quick_5_Bank',
  'Quick_5_Door',
  'Quick_Chapter6',
  'Quick_6_Entry',
  'Quick_6_Action',
  'Quick_6_Umbra',
  'Quick_6_Mirror',
  'Quick_6_Bank',
  'Quick_6_Door',
];
async function set(folder, source, trial) {
  const csv = fs
    .readFileSync(join('public', 'timings', 'image-' + trial + '.csv'), 'ascii')
    .trim()
    .split(/\r?\n/);
  const fields = csv.shift().split(',');
  const step = fields.indexOf('V6Step'),
    marked = fields.indexOf('V6Marker');
  assert.ok(step >= 0 && marked >= 0);
  const keys = csv
    .map((x) => x.split(','))
    .filter((r) => r[marked] === '1')
    .map((r) => Number(r[step]));
  assert.equal(keys.length, names.length);
  let stamp = 0,
    size = 0;
  for (let i = 0; i < names.length; i++) {
    const file = join(source, names[i] + '.png');
    const info = fs.statSync(file);
    assert.ok(
      info.isFile() && info.mtimeMs > stamp,
      'Use the original capture folder in write order',
    );
    stamp = info.mtimeMs;
    const frame = sharp(file);
    const meta = await frame.metadata();
    assert.deepEqual([meta.width, meta.height], [1600, 900]);
    const compressed = await frame
      .removeAlpha()
      .resize(640, 360)
      .webp({ quality: 82, effort: 5 })
      .toBuffer();
    const m = await sharp(compressed).metadata();
    assert.equal(m.width, 640);
    assert.equal(m.height, 360);
    assert.ok(!m.xmp && !m.exif && !m.icc);
    fs.writeFileSync(join(folder, trial + '-' + keys[i] + '.webp'), compressed, { flag: 'wx' });
    size += compressed.length;
  }
  console.log(trial, names.length, size);
}
(async () => {
  const [dest, ...sources] = process.argv.slice(2);
  assert.equal(sources.length, 3);
  assert.ok(!fs.existsSync(dest));
  fs.mkdirSync(dest);
  for (let i = 0; i < 3; i++) await set(dest, sources[i], 'abc'[i]);
})().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
