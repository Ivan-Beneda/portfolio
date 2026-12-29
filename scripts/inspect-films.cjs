const { execFileSync } = require('node:child_process'),
  sharp = require('sharp'),
  qr = require('jsqr'),
  fs = require('node:fs'),
  assert = require('node:assert/strict');
const ff = process.env.FFMPEG || 'ffmpeg';
const { timeline } = require('./film-plan.cjs');
const probe = process.env.FFPROBE || 'ffprobe';
const path = require('node:path');
const byteHash = (data) => require('node:crypto').createHash('sha256').update(data).digest('hex');
sharp.concurrency(1);
function mediaInfo(filename, seconds, width, starts) {
  const { streams, format, packets } = JSON.parse(
    execFileSync(
      probe,
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames,pix_fmt,sample_rate,channels:packet=stream_index,flags,pts_time:format=duration,size',
        '-of',
        'json',
        filename,
      ],
      { windowsHide: true, maxBuffer: 6000000 },
    ),
  );
  assert.equal(streams.length, 2);
  const [video, audio] = streams;
  assert.equal(video.codec_name, 'h264');
  assert.equal(video.pix_fmt, 'yuv420p');
  assert.equal(video.width, width);
  assert.equal(video.height, (width * 5) / 8);
  assert.equal(video.avg_frame_rate, '30/1');
  assert.equal(Number(video.nb_frames), seconds * 30);
  assert.ok(Math.abs(Number(format.duration) - seconds) < 0.003);
  assert.equal(audio.codec_name, 'aac');
  assert.equal(Number(audio.sample_rate), 48000);
  assert.equal(audio.channels, 2);
  const keyframes = packets
    .filter((p) => p.stream_index === 0 && p.flags.includes('K'))
    .map((p) => Number(p.pts_time));
  for (const t of starts) assert.ok(keyframes.includes(t), 'Missing keyframe at ' + t);
  const mp4 = fs.readFileSync(filename);
  assert.equal(mp4.byteLength, Number(format.size));
  assert.ok(mp4.indexOf('moov') > 0 && mp4.indexOf('moov') < mp4.indexOf('mdat'));
  console.log(
    path.basename(filename),
    video.nb_frames,
    'frames',
    format.size,
    'bytes',
    byteHash(mp4),
  );
}
function bed(file, pcm) {
  return execFileSync(
    ff,
    [
      '-v',
      'error',
      '-nostdin',
      '-threads',
      '1',
      '-i',
      file,
      '-map',
      '0:a:0',
      '-vn',
      '-threads',
      '1',
      '-c:a',
      pcm ? 'pcm_s16le' : 'copy',
      '-f',
      pcm ? 's16le' : 'adts',
      'pipe:1',
    ],
    { windowsHide: true, maxBuffer: 16000000 },
  );
}
function sameScore(file, game) {
  if (!process.env.FILM_PRIOR_PUBLIC) return;
  const old = path.join(process.env.FILM_PRIOR_PUBLIC, game ? 'studio' : '', path.basename(file));
  for (const pcm of [false, true]) {
    const data = bed(file, pcm);
    assert.ok(data.length && bed(old, pcm).equals(data), 'Different ' + (pcm ? 'PCM' : 'AAC'));
    console.log(pcm ? 'PCM' : 'AAC', byteHash(data));
  }
}

function at(name, t, opts) {
  return execFileSync(
    ff,
    [
      '-nostdin',
      '-v',
      'error',
      '-threads',
      '2',
      '-filter_threads',
      '1',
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
      '-threads',
      '1',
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
    const { cut } = timeline(game ? 'studio' : 'portfolio');
    assert.deepEqual([...cut.scenes.map((s) => s.at), cut.end.at], times);
    for (let name of game ? ['ivan-beneda-games.mp4', 'compact.mp4'] : ['showreel.mp4']) {
      const file = folder + '/' + name,
        expect = 'https://ivan-beneda.vezen.chatgpt.site/' + (game ? 'studio/' : '');
      mediaInfo(file, cut.duration, name === 'compact.mp4' ? 960 : 1280, times);
      sameScore(file, game);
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
      assert.deepEqual(decoded, [1280, 960, 640, 520, 400, 320]);
      const dim = name === 'compact.mp4' ? 960 : 1280,
        h = dim * 0.625;
      const result = execFileSync(
        ff,
        [
          '-v',
          'error',
          '-nostdin',
          '-threads',
          '2',
          '-filter_threads',
          '1',
          '-i',
          file,
          '-an',
          '-threads',
          '1',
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
      assert.equal(result.length, cut.duration * 30 * 4096);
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
      for (let t of [times.at(-1) + 0.15, times.at(-1) + 2.35, (game ? 48 : 60) - 0.12]) {
        const frame = at(file, t, 'setsar=1');
        for (const w of [dim, 640, 320]) qrFrames.push((await small(frame, w)) === expect);
      }
      assert.ok(qrFrames.every(Boolean));
    }
  }
})().catch((err) => {
  console.warn(err);
  process.exitCode = 1;
});
