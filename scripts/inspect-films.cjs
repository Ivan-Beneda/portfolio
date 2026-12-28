const { execFileSync } = require('node:child_process'),
  sharp = require('sharp'),
  qr = require('jsqr'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const ff = process.env.FFMPEG || 'ffmpeg';
function at(name, t, opts) {
  return execFileSync(
    ff,
    [
      '-nostdin',
      '-v',
      'error',
      '-ss',
      String(t),
      '-i',
      name,
      '-vf',
      opts,
      '-frames:v',
      '1',
      '-c:v',
      'png',
      '-f',
      'image2pipe',
      'pipe:1',
    ],
    { maxBuffer: 8000000, windowsHide: true },
  );
}
async function small(q, w) {
  const v = await sharp(q).resize(w).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return (
    qr(new Uint8ClampedArray(v.data), v.info.width, v.info.height, {
      inversionAttempts: 'dontInvert',
    })?.data || ''
  );
}
const series = process.argv.slice(2);
assert.ok(series.length, 'Pass the export folders to inspect');
(async () => {
  for (let folder of series) {
    const game = fs.existsSync(folder + '/ivan-beneda-games.mp4');
    const times = game
      ? [0, 6, 12, 18, 24, 30, 36, 40, 44.5]
      : [0, 6, 12, 18, 24, 30, 36, 42, 48, 52, 56];
    for (let name of game ? ['ivan-beneda-games.mp4', 'compact.mp4'] : ['showreel.mp4']) {
      const file = folder + '/' + name,
        expect = 'https://ivan-beneda.vezen.chatgpt.site/' + (game ? 'studio/' : '');
      const label = at(file, times.at(-1) + 1.2, 'setsar=1');
      const decoded = [];
      for (let w of [1280, 960, 640, 520, 400, 320]) {
        const u = await small(label, w);
        if (u) {
          assert.equal(u, expect);
          decoded.push(w);
        }
      }
      console.log(name, 'QR', decoded);
      assert.ok(decoded.includes(960) && decoded.includes(640));
      const dim = name === 'compact.mp4' ? 960 : 1280,
        h = dim * 0.625;
      const result = execFileSync(
        ff,
        [
          '-v',
          'error',
          '-nostdin',
          '-i',
          file,
          '-an',
          '-vf',
          'crop=' + dim + ':' + h / 10 + ':0:' + h * 0.9 + ',scale=256:16:flags=area,format=gray',
          '-pix_fmt',
          'gray',
          '-f',
          'rawvideo',
          'pipe:1',
        ],
        { maxBuffer: 10000000, windowsHide: true },
      );
      const f = (i) => result.subarray(i * 4096, (i + 1) * 4096);
      const diff = (i) => {
        const a = f(i - 1),
          b = f(i);
        let d = 0;
        for (let j = 0; j < a.length; j++) d += Math.abs(a[j] - b[j]);
        return d / 4096;
      };
      const worst = [],
        peaks = [];
      for (let t of times.slice(1)) {
        const samples = [];
        for (let i = -3; i <= 3; i++) samples.push(diff(t * 30 + i));
        worst.push(+Math.max(...samples).toFixed(2));
        peaks.push(samples.indexOf(Math.max(...samples)) - 3);
      }
      console.log('Transitions', peaks, 'jumps', worst.join(' '));
      assert.ok(peaks.every((p) => p === 0));
      const qrFrames = [];
      for (let t of [times.at(-1) + 0.15, times.at(-1) + 2.35, (game ? 48 : 60) - 0.12])
        qrFrames.push((await small(at(file, t, 'setsar=1'), dim)) === expect);
      assert.ok(qrFrames.every(Boolean));
    }
  }
})().catch((err) => {
  console.warn(err);
  process.exitCode = 1;
});
