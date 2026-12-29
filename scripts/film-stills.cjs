'use strict';
// Capture the two posters and eight chapter previews from the finished films.
// The 80-pixel title strip sits outside the gameplay. Preserve the full picture.
// node scripts/film-stills.cjs PUBLIC FRESH_OUTPUT
const { timeline } = require('./film-plan.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const sharp = require('sharp');
const { execFileSync } = require('node:child_process');
const root = path.resolve(process.argv[2] || path.join(__dirname, '../public'));
const dir = path.resolve(process.argv[3] || root);
const ff = process.env.FFMPEG || 'ffmpeg';
sharp.concurrency(1);
function capture(movie, t) {
  const b = execFileSync(
    ff,
    [
      '-v',
      'error',
      '-nostdin',
      '-threads',
      '2',
      '-filter_threads',
      '1',
      '-ss',
      (Math.round(t * 30) / 30).toFixed(6),
      '-i',
      path.join(root, movie),
      '-an',
      '-vf',
      'crop=1280:720:0:0,format=rgb24',
      '-frames:v',
      '1',
      '-threads',
      '1',
      '-c:v',
      'rawvideo',
      '-pix_fmt',
      'rgb24',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { windowsHide: true, maxBuffer: 4000000 },
  );
  assert.equal(b.length, 1280 * 720 * 3);
  return sharp(b, { raw: { width: 1280, height: 720, channels: 3 } });
}
async function picture(surface, rel, w, quality, limit) {
  const filename = path.join(dir, rel);
  const reduced = surface.resize({ width: w, height: (w * 9) / 16, kernel: 'lanczos3' });
  let bytes;
  for (let q = quality; q >= 55; q -= 3) {
    bytes = await reduced.clone().webp({ quality: q, effort: 6, smartSubsample: true }).toBuffer();
    if (bytes.length <= limit) break;
  }
  assert.ok(bytes.length <= limit);
  assert.equal(bytes.readUInt32LE(4), bytes.length - 8);
  const meta = await sharp(bytes).metadata();
  assert.ok(meta.width === w && meta.height === (w * 9) / 16 && !meta.exif && !meta.xmp);
  if (!fs.existsSync(filename)) {
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, bytes, { flag: 'wx' });
  }
  assert.ok(fs.readFileSync(filename).equals(bytes), 'Choose an empty output folder');
  console.log(rel, bytes.length, 'bytes');
}
(async () => {
  for (const name of ['studio', 'portfolio']) {
    const { cut } = timeline(name);
    const studio = name === 'studio';
    const movie = studio ? 'studio/ivan-beneda-games.mp4' : 'showreel.mp4';
    const poster = studio ? 'studio/poster.webp' : 'showreel.webp';
    await picture(capture(movie, cut.scenes[0].proof), poster, 1200, 86, 118000);
    if (!studio) continue;
    for (const { at, proof, id } of cut.scenes) {
      assert.match(id, /^[a-z0-9-]+$/);
      await picture(capture(movie, at + proof), 'studio/thumbs/' + id + '.webp', 224, 82, 9700);
    }
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
