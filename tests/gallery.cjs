const test = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { screenshots, screenshotUrl, thumbnailUrl } = require('../lib/screens.js');
const base = (process.env.QA_BASE || 'http://127.0.0.1:5173/').replace(/\/$/, '');
const channel = process.env.CHANNEL || 'msedge';
const widthList = [
  [320, 640],
  [390, 844],
  [412, 915],
  [768, 1024],
  [844, 390],
  [568, 320],
  [1024, 768],
  [1440, 900],
  [2560, 1440],
];
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel });
});
test.after(async () => {
  await browser?.close();
});
async function pageFor(t, width, height, mobile = false) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  return page;
}
async function ready(page, id, en = false) {
  const res = await page.goto(base + '/?' + (en ? 'lang=en&' : '') + 'p=' + id, {
    waitUntil: 'domcontentloaded',
  });
  assert.equal(res.status(), 200, id);
  await page.waitForSelector('[data-ready=yes]', { timeout: 35000 }).catch((error) => {
    throw new Error(id + ' – ' + error.message);
  });
  await page.evaluate(() => document.fonts.ready);
  const head = page.locator('.proofJump');
  assert.equal(await head.textContent(), en ? 'Gallery' : 'Galéria', id);
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
    id + ' page width',
  );
  return head;
}
async function check(p, id, i, en = false, scale = 1) {
  const [key, sk, english] = screenshots[id][i],
    label = en ? english : sk,
    src = screenshotUrl(id, key, en);
  const img = p.locator('.proofSurface[aria-busy=false] .proofImage img[src="' + src + '"]');
  await img.waitFor();
  await img.evaluate((i) => i.decode());
  await p.waitForFunction(
    (scale) => document.querySelector('.proofScale')?.textContent === scale + '×',
    scale,
  );
  assert.equal(await img.getAttribute('alt'), label);
  const metric = await p.locator('.proofViewer').evaluate((d) => {
    const surface = d.querySelector('.proofSurface'),
      img = d.querySelector('.proofImage img');
    const rect = img.getBoundingClientRect();
    const fit = Math.min(
      surface.clientWidth / img.naturalWidth,
      surface.clientHeight / img.naturalHeight,
    );
    const targets = Array.from(d.querySelectorAll('button:not(.proofImage)'))
      .filter((b) => b.getClientRects().length)
      .map((b) => b.getBoundingClientRect());
    return {
      counter: d.querySelector('.proofButtons span').textContent,
      label: d.querySelector('[aria-live]').textContent,
      inner: d.contains(document.activeElement),
      focused: document.activeElement?.className,
      box: [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight],
      visible: targets.every(
        (b) =>
          b.width >= 43.9 &&
          b.height >= 43.9 &&
          b.x >= -0.5 &&
          b.y >= -0.5 &&
          b.right <= innerWidth + 0.5 &&
          b.bottom <= innerHeight + 0.5,
      ),
      zoom: rect.width / (img.naturalWidth * fit),
      ratio: (rect.height * img.naturalWidth) / (rect.width * img.naturalHeight),
      scroll: [
        surface.scrollWidth - surface.clientWidth,
        surface.scrollHeight - surface.clientHeight,
      ],
      size: [rect.width, rect.height],
    };
  });
  const title = [id, i, JSON.stringify(p.viewportSize()), JSON.stringify(metric)].join(' ');
  assert.equal(metric.counter, i + 1 + ' / ' + screenshots[id].length, title);
  assert.ok(metric.label.endsWith(label) && metric.inner && metric.visible, title);
  assert.ok(Math.max(...metric.box) < 2 && Math.min(...metric.size) > 30, title);
  assert.ok(Math.abs(metric.zoom - scale) < 0.04 && Math.abs(metric.ratio - 1) < 0.01, title);
  if (scale === 1) assert.ok(Math.max(...metric.scroll) < 2, title);
  return metric;
}
async function close(p, trigger) {
  await p.keyboard.press('Escape');
  await p.locator('.proofViewer').waitFor({ state: 'hidden' });
  await p.waitForFunction(() => !document.querySelector('dialog.proofViewer img'));
  assert.ok(
    await trigger.evaluate((b) => b === document.activeElement),
    'return focus to actual opener',
  );
}
for (const en of [false, true])
  test('All gallery images, thumbnails and captions ' + (en ? 'EN' : 'SK'), async (t) => {
    const page = await pageFor(t, 1280, 800);
    let count = 0,
      n = 0;
    for (const [id, frames] of Object.entries(screenshots)) {
      const [width, height] = widthList[(n++ + (en ? 4 : 0)) % widthList.length];
      await page.setViewportSize({ width, height });
      const head = await ready(page, id, en);
      assert.equal(await page.locator('.proofViewer img').count(), 0);
      const thumbs = page.locator('.proofSample img');
      assert.deepEqual(
        await thumbs.evaluateAll((nodes) => nodes.map((i) => i.getAttribute('src'))),
        frames.slice(0, 3).map(([k]) => thumbnailUrl(id, k, en)),
      );
      await thumbs.evaluateAll((nodes) =>
        Promise.all(
          nodes.map((img) => {
            img.loading = 'eager';
            return img.decode();
          }),
        ),
      );
      // A game frame may still be navigating while this local button opens a dialog.
      // Wait for the actual viewer and image instead of the iframe navigation.
      await head.click({ noWaitAfter: true, timeout: 60000 }).catch((error) => {
        throw new Error(id + ' at ' + width + '×' + height + ' – ' + error.message);
      });
      await page.locator('dialog.proofViewer[open]').waitFor();
      for (let i = 0; i < frames.length; i++) {
        await check(page, id, i, en);
        await page.keyboard.press('z');
        await check(page, id, i, en, 2);
        await page.keyboard.press('ArrowRight');
        count++;
      }
      await check(page, id, 0, en);
      await close(page, head);
    }
    t.diagnostic(n + ' projects · ' + count + ' captures');
  });
test('The longest filmstrip keeps its caption and all thumbnails inside the viewer', async (t) => {
  const page = await pageFor(t, 1060, 560);
  const [id, frames] = Object.entries(screenshots).sort((a, b) => b[1].length - a[1].length)[0];
  const open = await ready(page, id);
  await open.click({ noWaitAfter: true });
  for (const [width, height] of [
    [1060, 560],
    [1280, 720],
    [1920, 1080],
    [2560, 1440],
  ]) {
    await page.setViewportSize({ width, height });
    await page.locator('.proofRail button').last().click();
    await check(page, id, frames.length - 1);
    await page.keyboard.press('ArrowRight');
    await check(page, id, 0);
  }
  await close(page, open);
});

test('Tab, arrow wraparound, pointer zoom and panning without a keyboard trap', async (t) => {
  const p = await pageFor(t, 1440, 900);
  const id = 'tideglass';
  const last = screenshots[id].length - 1;
  const head = await ready(p, id);
  await head.focus();
  await p.keyboard.press('Enter');
  await check(p, id, 0);
  assert.ok(await p.locator('.proofClose').evaluate((b) => b === document.activeElement));
  await p.keyboard.press('Shift+Tab');
  assert.ok(
    await p.locator('.proofZoom button:last-child').evaluate((b) => b === document.activeElement),
  );
  await p.keyboard.press('Space');
  await check(p, id, 0, false, 2);
  await p.keyboard.press('=');
  await p.keyboard.press('+');
  await check(p, id, 0, false, 4);
  await p.keyboard.press('-');
  await check(p, id, 0, false, 3);
  for (let i = 0; i < 6; i++) await p.keyboard.press('=');
  await check(p, id, 0, false, 8);
  assert.equal(
    await p.locator('.proofZoom button:last-child').getAttribute('aria-disabled'),
    'true',
  );
  await p.keyboard.press('0');
  await p.keyboard.press('=');
  await p.keyboard.press('=');
  await check(p, id, 0, false, 3);
  const pos = () => p.locator('.proofSurface').evaluate((s) => [s.scrollLeft, s.scrollTop]);
  const start = await pos();
  await p.keyboard.press('Shift+ArrowLeft');
  await p.keyboard.press('Shift+ArrowDown');
  const end = await pos();
  assert.ok(start[0] > end[0] && start[1] < end[1]);
  await p.keyboard.press('0');
  await check(p, id, 0);
  await p.keyboard.press('ArrowLeft');
  await check(p, id, last);
  await p.keyboard.press('Home');
  await check(p, id, 0);
  await p.keyboard.press('End');
  await check(p, id, last);
  const shot = p.locator('.proofImage'),
    box = await shot.boundingBox();
  await p.mouse.click(box.x + box.width * 0.68, box.y + box.height * 0.65);
  await check(p, id, last, false, 2);
  const scroll = await pos();
  const after = await shot.boundingBox();
  // A second row of thumbnails changes fitted height. The selected pixel
  // centres when possible and stops at the image edge if the pan runs out.
  const [left, view, limit] = await p
    .locator('.proofSurface')
    .evaluate((area) => [
      area.getBoundingClientRect().left,
      area.clientWidth,
      area.scrollWidth - area.clientWidth,
    ]);
  const expected = Math.min(limit, Math.max(0, after.width * 0.68 - view / 2));
  assert.ok(Math.abs(scroll[0] - expected) < 3, JSON.stringify({ scroll, expected }));
  assert.ok(Math.abs(after.x - (left - expected)) < 3);
  await p.mouse.move(720, 440);
  await p.mouse.down();
  await p.mouse.move(875, 570, { steps: 8 });
  await p.mouse.up();
  await check(p, id, last, false, 2);
  const pan = await pos();
  assert.ok(pan[0] < scroll[0] - 100 && pan[1] < scroll[1] - 100);
  await p.keyboard.press('ArrowRight');
  await check(p, id, 0);
  await close(p, head);
  const trigger = p.locator('.proofSample button').nth(2);
  await trigger.click();
  await check(p, id, 2);
  await close(p, trigger);
  const all = p.locator('.proofLaunch');
  await all.click();
  await check(p, id, 0);
  const strip = p.locator('.proofRail button');
  assert.equal(await strip.count(), screenshots[id].length);
  await strip.locator('img').evaluateAll((imgs) => Promise.all(imgs.map((i) => i.decode())));
  assert.equal(await p.locator('.proofRail button[aria-current="true"]').count(), 1);
  await strip.nth(1).click();
  await check(p, id, 1);
  assert.equal(await strip.nth(1).getAttribute('aria-current'), 'true');
  await p.keyboard.press('ArrowLeft');
  await check(p, id, 0);
  assert.equal(await strip.first().getAttribute('aria-current'), 'true');
  await p.mouse.click(4, 4);
  await p.locator('.proofViewer').waitFor({ state: 'hidden' });
  assert.ok(await all.evaluate((b) => b === document.activeElement));
});

async function swipe(session, from, to, y) {
  const touch = (type, x) =>
    session.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }],
    });
  await touch('touchStart', from);
  for (let i = 1; i <= 8; i++) await touch('touchMove', from + ((to - from) * i) / 8);
  await touch('touchEnd', to);
}
test('Mobile tap, horizontal swipe, scroll inside zoom and landscape', async (t) => {
  const p = await pageFor(t, 390, 844, true);
  const cdp = await p.context().newCDPSession(p);
  const id = 'minitrnava-lab';
  const trigger = await ready(p, id);
  await trigger.tap();
  await check(p, id, 0);
  await swipe(cdp, 333, 63, 375);
  await check(p, id, 1);
  await swipe(cdp, 43, 288, 370);
  await check(p, id, 0);
  await p.touchscreen.tap(155, 377);
  await check(p, id, 0, false, 2);
  const x = await p.locator('.proofSurface').evaluate((s) => s.scrollLeft);
  await swipe(cdp, 305, 76, 377);
  await check(p, id, 0, false, 2);
  await p.waitForFunction((x) => document.querySelector('.proofSurface').scrollLeft > x + 40, x);
  await p.locator('.proofScale').tap();
  await check(p, id, 0);
  await p.locator('.proofButtons button').first().tap();
  await check(p, id, screenshots[id].length - 1);
  await p.setViewportSize({ width: 844, height: 390 });
  await check(p, id, screenshots[id].length - 1);
  await p.locator('.proofZoom button:last-child').tap();
  await check(p, id, screenshots[id].length - 1, false, 2);
  await p.setViewportSize({ width: 320, height: 640 });
  await check(p, id, screenshots[id].length - 1, false, 2);
  await p.locator('.proofClose').tap();
  await p.locator('.proofViewer').waitFor({ state: 'hidden' });
  assert.ok(await trigger.evaluate((b) => b === document.activeElement));
});
test('Fast taps still activate one control when a fling suppresses the browser click', async (t) => {
  const page = await pageFor(t, 390, 844, true);
  const cdp = await page.context().newCDPSession(page);
  const id = 'vetrisko';
  const trigger = await ready(page, id);
  await trigger.tap();
  await check(page, id, 0);
  const scale = page.locator('.proofScale');
  await scale.tap();
  await check(page, id, 0, false, 2);
  const control = await scale.boundingBox();
  // Reproduce the dropped compatibility click even on a slow browser where
  // scrolling happens to settle before the automation can tap the button.
  await page.evaluate(() => {
    window.controlCount = 0;
    document.addEventListener(
      'click',
      (e) => {
        if (!e.target.closest('.proofTop button, .proofButtons button, .proofRail button')) return;
        if (e.isTrusted && e.detail > 0) {
          e.preventDefault();
          e.stopImmediatePropagation();
        } else window.controlCount++;
      },
      true,
    );
  });
  const drag = (type, x) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x, y: 385, id: 1 }],
    });
  await drag('touchStart', 303);
  for (const x of [261, 219, 177]) await drag('touchMove', x);
  await drag('touchEnd', 0);
  await page.touchscreen.tap(control.x + control.width / 2, control.y + control.height / 2);
  await check(page, id, 0);
  await page.locator('.proofButtons button').last().tap();
  await check(page, id, 1);
  await page.setViewportSize({ width: 1180, height: 820 });
  await check(page, id, 1);
  await page.locator('.proofRail button').nth(2).tap();
  await check(page, id, 2);
  assert.equal(await page.evaluate(() => window.controlCount), 3);
  await page.locator('.proofClose').tap();
  await page.locator('.proofViewer').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => window.controlCount), 4);
  assert.ok(await trigger.evaluate((b) => b === document.activeElement));
});

test('A damaged transfer can be retried and does not block navigation', async (t) => {
  const p = await pageFor(t, 360, 760);
  const id = 'harbor-shift';
  const url = screenshotUrl(id, screenshots[id][0][0]);
  let requests = 0;
  await p.route('**' + url, (r) => {
    requests++;
    return requests === 1 ? r.abort('failed') : r.continue();
  });
  const open = await ready(p, id, true);
  assert.equal(requests, 0);
  await open.click();
  const fail = p.locator('.proofError');
  await fail.waitFor();
  const fallback = fail.locator('img');
  await fallback.evaluate((img) => img.decode());
  assert.equal(await fallback.getAttribute('src'), thumbnailUrl(id, screenshots[id][0][0], true));
  assert.ok(await fallback.isVisible());
  assert.equal(requests, 1);
  await fail.getByRole('button', { name: 'Try again' }).click();
  await check(p, id, 0, true);
  assert.equal(requests, 2);
  await p.keyboard.press('ArrowLeft');
  await check(p, id, screenshots[id].length - 1, true);
  await close(p, open);
});

test('Opening the gallery cancels an in-flight film without starting audio behind it', async (t) => {
  const page = await pageFor(t, 1140, 800);
  const id = 'copperwake';
  let release, notify;
  const gate = new Promise((resolve) => (release = resolve));
  const requested = new Promise((resolve) => (notify = resolve));
  await page.route('**/copperwake.mp4', async (route) => {
    notify();
    await gate;
    await route.continue().catch(() => {});
  });
  const button = await ready(page, id);
  await page.locator('.filmStart').click();
  await requested;
  try {
    await button.click();
    await check(page, id, 0);
    assert.equal(await page.locator('.filmStart').getAttribute('aria-busy'), 'false');
    assert.ok(await page.locator('.playback video').evaluate((v) => v.paused));
  } finally {
    release();
  }
  await close(page, button);
  await page.locator('.filmStart').click();
  await page.waitForFunction(() => document.querySelector('.playback video')?.currentTime > 0.08);
  await button.click();
  await check(page, id, 0);
  assert.ok(await page.locator('.playback video').evaluate((v) => v.paused && v.currentTime > 0));
  await close(page, button);
});

test('A zoom request is kept when the next image is still in transit', async (t) => {
  const page = await pageFor(t, 1024, 800);
  const id = 'vetrisko';
  const url = screenshotUrl(id, screenshots[id][1][0]);
  let resume;
  const gate = new Promise((resolve) => (resume = resolve));
  await page.route('**' + url, async (route) => {
    await gate;
    await route.continue().catch(() => {});
  });
  const button = await ready(page, id);
  await button.click({ noWaitAfter: true });
  await check(page, id, 0);
  try {
    await page.keyboard.press('ArrowRight');
    await page.locator('.proofSurface[aria-busy=true]').waitFor();
    await page.locator('.proofLoading img').evaluate((img) => img.decode());
    await page.keyboard.press('z');
    assert.equal(await page.locator('.proofScale').textContent(), '2×');
  } finally {
    resume();
  }
  await check(page, id, 1, false, 2);
  await page.keyboard.press('ArrowRight');
  await check(page, id, 2);
  await close(page, button);
});
