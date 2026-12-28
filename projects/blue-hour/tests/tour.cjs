// An optional wall-clock check. Read the visible playback counter, never app state.
const { withServer, pageAt } = require('./session.cjs');
const assert = require('node:assert/strict');
const quality = 'high';
async function inspect(env) {
  const { p, visit, requests, finish } = await pageAt(env, {
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'no-preference',
  });
  await visit('?quality=' + quality + '&view=trail&time=sunset&lang=sk');
  await p.locator('#tour').click();
  await p.locator('#timePlay').click();
  await p.mouse.move(0, 200);
  await p.evaluate(() => {
    const text = document.querySelector('#counter');
    const current = () => {
      const [m, s] = text.textContent.split('/')[0].split(':');
      return +m * 60 + Number(s);
    };
    const marks = [[performance.now(), current()]];
    window.check = marks;
    new MutationObserver(() => {
      const n = current();
      if (marks.at(-1)[1] !== n) marks.push([performance.now(), n]);
    }).observe(text, { characterData: true, childList: true, subtree: true });
  });
  const shots = [];
  const start = Date.now();
  for (let point = 0; point < 104; point += 4) {
    await p.waitForFunction((n) => window.check.at(-1)[1] >= n, point);
    if (point === 12) await p.setViewportSize({ width: 393, height: 852 });
    if (point === 28) await p.setViewportSize({ width: 1280, height: 720 });
    if (point === 44) await p.setViewportSize({ width: 360, height: 720 });
    if (point === 56) await p.setViewportSize({ width: 1280, height: 720 });
    if (point === 76) await p.setViewportSize({ width: 480, height: 840 });
    if (point === 88) await p.setViewportSize({ width: 1280, height: 720 });
    await p.waitForTimeout(140);
    const frame = await p.screenshot();
    assert.ok(frame.length > 12000);
    const info = await p.evaluate(() => [
      document.body.dataset.render,
      document.querySelector('#digits').textContent,
      document.querySelector('#counter').textContent,
      innerWidth,
      innerHeight,
    ]);
    shots.push(info);
    console.log(point, ...info);
    assert.notEqual(info[0], 'still');
  }
  await p.waitForFunction(() => window.check.at(-1)[1] === 0);
  const dt = Date.now() - start;
  const marks = await p.evaluate(() => window.check);
  assert.ok(marks.length >= 105);
  assert.ok(!requests.some((r) => r.includes('/still/')));
  assert.equal(shots.length, 26);
  assert.deepEqual(
    marks.slice(0, 105).map((m) => m[1]),
    [...Array.from({ length: 104 }, (_, n) => n), 0]
  );
  await finish();
  console.log('Full cycle', dt, 'ms', marks.length, 'live time marks');
}
withServer(inspect).catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
