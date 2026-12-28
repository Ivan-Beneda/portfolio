import test from 'node:test';
import assert from 'node:assert/strict';
import {
  begin,
  preset,
  views,
  tiers,
  crops,
  times,
  closest,
  setTour,
  selectView,
  setTime,
  align,
  attached,
  reattach,
  setZoom,
  setEV,
  photoPath,
  framing,
  motion,
  toggleClock,
  pickQuality,
  pixelSize,
  captureSize,
  renderState,
} from '../src/state.mjs';
import { cameraPose, tourSeconds, hourAt } from '../src/camera.mjs';
import { word, shortcuts } from '../src/words.mjs';

test('URL options never interpolate paths or enable autoplay', () => {
  const bad = begin('?view=../bad&time=invalid&quality=../a&lang=xx&tour=play&save=1', true);
  assert.equal(bad.en, false);
  assert.equal(bad.quality, 'auto');
  assert.equal(bad.view, 0);
  assert.equal(bad.hour, preset[1]);
  assert.equal(bad.touring, false);
  assert.equal(bad.paused, true);
  assert.equal(bad.drift, false);
  for (const quality of tiers)
    for (const view of views)
      for (const time of times) {
        const state = begin(
          '?quality=' + quality + '&view=' + view + '&time=' + time + '&lang=en',
          false
        );
        assert.equal(state.en, true);
        assert.equal(state.quality, quality);
        for (const [ratio, orientation] of [
          [0.55, 'portrait'],
          [1.4, 'wide'],
        ]) {
          assert.equal(
            photoPath(state, ratio),
            'still/' + view + '-' + time + '-' + orientation + '.webp'
          );
        }
      }
});
test('fictional two-hour clock uses an exact minute dial and reversible playback', () => {
  assert.deepEqual(preset.map(hourAt), ['15:38', '16:55', '17:42']);
  assert.deepEqual(preset.map(closest), [0, 1, 2]);
  const s = begin('?time=sunset', true);
  toggleClock(s);
  for (let frame = 0; frame < 1920; frame++) motion(s, 0.05);
  assert.equal(hourAt(s.hour), '17:42');
  for (let frame = 0; frame < 1920; frame++) motion(s, 0.05);
  assert.equal(hourAt(s.hour), '15:38');
  setTime(s, 1.12);
  assert.equal(s.hour, 1);
  assert.equal(s.drift, false);
  toggleClock(s);
  motion(s, 100);
  assert.ok(s.hour > 0.999 && s.hour < 1);
  setTime(s, -0.25);
  assert.equal(s.hour, 0);
});
test('the 104-second walk visits every pose, returns smoothly and respects pause', () => {
  const s = begin('', true);
  setTour(s);
  assert.equal(s.paused, false);
  assert.equal(s.tour, 0);
  for (const ratio of [0.37, 0.65, 1, 1.776, 2.4]) {
    for (const v of [0, 1, 2, 3]) {
      selectView(s, v);
      const before = cameraPose(s, ratio);
      setTour(s);
      assert.deepEqual(cameraPose(s, ratio), before);
    }
    selectView(s, 0);
    setTour(s);
    const first = cameraPose(s, ratio);
    let prev = first,
      speed = null;
    for (let n = 0; n < tourSeconds * 20; n++) {
      motion(s, 0.05);
      const now = cameraPose(s, ratio);
      assert.ok(Object.values(now).every(Number.isFinite));
      const value = 20 * Math.hypot(now.x - prev.x, now.y - prev.y, now.z - prev.z);
      assert.ok(value < 1.6, 'the portrait pullback stays below walking speed');
      if (speed !== null) assert.ok(Math.abs(value - speed) < 0.08, 'no sudden acceleration');
      speed = value;
      prev = now;
    }
    assert.ok(Math.hypot(prev.x - first.x, prev.y - first.y, prev.z - first.z) < 1e-8);
  }
  s.paused = true;
  const stopped = { ...s };
  motion(s, 0.02);
  assert.deepEqual(s, stopped);
  align(s, 25, -20);
  assert.equal(s.touring, false);
  assert.equal(s.yaw, 21);
  assert.equal(s.pitch, -7.2);
  selectView(s, -9);
  assert.equal(s.view, 3);
  assert.equal(s.tour, -1);
});
test('stills preserve framing and exposure through a loss without restarting motion', () => {
  const s = begin('?view=porch', false);
  s.engine = 'high';
  setTour(s);
  motion(s, 0.028);
  align(s, -10, 5);
  setZoom(s, 1.4);
  setTime(s, 0.713);
  setEV(s, -0.3);
  s.crop = '9:16';
  const before = cameraPose(s, 9 / 16);
  attached(s);
  assert.equal(s.hour, preset[1]);
  assert.equal(s.paused, true);
  assert.equal(s.still, true);
  toggleClock(s);
  setTour(s);
  assert.equal(s.touring, false);
  assert.equal(s.drift, false);
  reattach(s);
  assert.deepEqual(before, cameraPose(s, 9 / 16));
  assert.equal(s.hour, 0.713);
  assert.equal(s.crop, '9:16');
  assert.equal(s.ev, -0.3);
  assert.equal(s.zoom, 1.4);
  attached(s);
  selectView(s, 1);
  setTime(s, 0);
  reattach(s);
  assert.equal(s.view, 1);
  assert.equal(s.hour, 0);
  assert.equal(s.yaw, 0);
});
test('quality controls, limits and exposure are clamped', () => {
  assert.equal(pickQuality(375, 'auto', false), 'low');
  assert.equal(pickQuality(1450, 'auto', true), 'balanced');
  assert.equal(pickQuality(1450, 'auto', false), 'high');
  assert.equal(pickQuality(1450, 'auto', false, true), 'low');
  for (const tier of tiers.slice(1)) assert.equal(pickQuality(320, tier, true, true), tier);
  const s = begin('', false);
  setZoom(s, 2);
  setEV(s, 4);
  assert.equal(renderState(s).exposure, 2 ** 1.5);
  assert.equal(s.zoom, 1.83);
  setZoom(s, 0.7);
  setEV(s, -2);
  assert.equal(s.zoom, 1);
  assert.equal(s.ev, -1.5);
});
test('photo preview fits all screens, export is uncapped by panel width and keeps exact standard ratios', () => {
  for (const [w, h] of [
    [320, 568],
    [433, 947],
    [1920, 1080],
    [3200, 1750],
    [980, 315],
    [4400, 600],
  ]) {
    const [ww, hh] = pixelSize(w, h, 3, 690000);
    assert.ok(ww * hh <= 692500);
    for (const crop of crops) {
      const [u, v] = framing(w * 0.72, h * 0.45, crop, [w, h]);
      const [a, b] = crop === 'live' ? [w, h] : crop.split(':').map(Number);
      assert.ok(u <= w * 0.72 + 0.001 && v <= h * 0.45 + 0.001);
      assert.ok(Math.abs(u / v - a / b) < 0.00001);
      for (const mode of ['high', 'low', 'balanced', 'still']) {
        const [width, height] = captureSize(u, v, crop, mode);
        if (crop !== 'live') assert.equal(width * b, height * a);
        assert.ok(Math.max(width, height) <= 2560);
      }
    }
  }
  assert.deepEqual(captureSize(160, 90, '16:9', 'high'), [2304, 1296]);
  assert.deepEqual(captureSize(90, 160, '9:16', 'low'), [720, 1280]);
  assert.deepEqual(captureSize(800, 450, '16:9', 'balanced'), [1920, 1080]);
});
test('both languages cover controls and shortcuts', () => {
  for (const en of [true, false]) {
    for (const id of [...views, ...tiers, ...times, 'title', 'photo', 'save', 'shoot', 'gesture'])
      assert.ok(word(en, id).length);
    assert.ok(shortcuts(en, false, true).length > shortcuts(en, true, false).length);
  }
});
